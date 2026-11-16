// Tests du module bestaetigung (P2) : mapping des statuts tri-état,
// rétrocompatibilité de l'ancien format state:conf, détection de
// changement de version (règle verte), projections & bilans.
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze, packWeek, unpackWeek, gleicherFingerprint } from "../../../lib/woche.js";
import { netMinutes } from "../../../lib/lohn.js";
import {
  sKey, wKey, schnappschuss, fingerprint, fingerprintVon, vergleicheSchnappschuss,
  leseLegacyConf, statusFuer, wochenStatus, farbeFuer,
  legacyProjektion, offeneVon, geaenderteVon, abgelehnteVon, wochenBilanz,
} from "../logic.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine de test : 2 blocs, 3 MA — Anna 2 Einsätze, Ben 1, Cem 1 storniert. */
function mkWeek() {
  const b1 = emptyBlock();
  b1.titles[0] = "Kaiserslautern Hbf";
  b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo", tp: "Gleis 1" };
  b1.days[1] = { ...b1.days[1], uhrzeit: "07:00-17:00", kunde: "InfraGo" };
  b1.pers = [mkPers(), mkPers()];
  b1.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b1.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
  b1.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  const b2 = emptyBlock();
  b2.titles[2] = "Homburg";
  b2.days[2] = { ...b2.days[2], uhrzeit: "08:00-16:00", kunde: "Fwd", status: "Storniert" };
  b2.pers = [mkPers()];
  b2.pers[0].perDay[2] = { funktion: "200 ARB", gemeldet: "Cem", abgerechnet: "", auto: "" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b1, b2] };
}
const eVon = (week, name, tag) => weekEinsaetze(week).find((e) => e.name === name && e.tag === tag);

describe("clés & fingerprint (version KV)", () => {
  it("sKey identifie le Schicht comme e.id (block/tag/pers)", () => {
    const w = mkWeek();
    const e = eVon(w, "Anna", 0);
    expect(e.id).toBe(`${w.tag}_0_0_0`);
    expect(sKey(e)).toBe("b0:t0:p0");
    expect(wKey(w.tag, "Anna"), "n°345 (Wortlaut 169) : la part nom est abaissée").toBe(`${w.tag}_anna`);
  });
  it("le fingerprint couvre date, heure, lieu ET fonction — stable si rien ne change", () => {
    const w = mkWeek();
    const e = eVon(w, "Anna", 0);
    const snap = schnappschuss(e, w.monday);
    expect(snap).toEqual({ d: "2026-07-13", u: "07:00-19:00", b: "Kaiserslautern Hbf",
      t: "Gleis 1", f: "100 SI" });
    expect(fingerprintVon(e, w.monday)).toBe(fingerprint(snap));
  });
  // §3.4 — changer la fonction change le travail, la PSA et la responsabilité :
  // ça se re-confirme. C'était le trou : l'empreinte ne portait pas la fonction.
  it("§3.4 · un changement de FONCTION change l'empreinte", () => {
    const w = mkWeek();
    const alt = fingerprintVon(eVon(w, "Anna", 0), w.monday);
    w.blocks[0].pers[0].perDay[0].funktion = "160 BÜP";
    expect(fingerprintVon(eVon(w, "Anna", 0), w.monday)).not.toBe(alt);
  });
  // §3.4, l'autre moitié : redemander une confirmation pour un espace en trop
  // apprend au Mitarbeiter à cliquer sans lire.
  it("§3.4 · une correction cosmétique ne change PAS la Schicht", () => {
    const w = mkWeek();
    const alt = fingerprintVon(eVon(w, "Anna", 0), w.monday);
    w.blocks[0].days[0].uhrzeit = "7:00 - 19:00";     // même horaire, autre écriture
    w.blocks[0].titles[0] = "  Kaiserslautern   Hbf ";
    const neu = fingerprintVon(eVon(w, "Anna", 0), w.monday);
    expect(neu).not.toBe(alt);                        // la chaîne diffère…
    expect(gleicherFingerprint(neu, alt)).toBe(true); // …la Schicht, non
  });
  // Rétrocompat : les empreintes à quatre champs enregistrées avant le
  // 08.08 restent valables — déployer n'invalide pas le parc.
  it("§3.4 · une empreinte sans fonction reste valable", () => {
    const w = mkWeek();
    const neu = fingerprintVon(eVon(w, "Anna", 0), w.monday);
    expect(gleicherFingerprint(neu.split("|").slice(0, 4).join("|"), neu)).toBe(true);
  });
  it("vergleicheSchnappschuss liste ce qui a changé (l'Uhrzeit n'y est plus : ordre de Proprietaire du 22.10, 15 h 12)", () => {
    const alt = { d: "2026-07-13", u: "06:00-14:00", b: "KL Hbf", t: "" };
    const neu = { d: "2026-07-14", u: "07:00-19:00", b: "KL Hbf", t: "" };
    // L'Uhrzeit a bougé mais ne figure plus dans les motifs de re-confirmation
    // (famille clause 553) : seule la date reste à re-signer ici.
    expect(vergleicheSchnappschuss(alt, neu).map((a) => a.feld)).toEqual(["Datum"]);
    expect(vergleicheSchnappschuss({ ...alt, u: neu.u, d: neu.d, t: "Tor 3" }, neu))
      .toEqual([{ feld: "Treffpunkt", alt: "Tor 3", neu: "" }]);
    // Ce que la confirmation n'a jamais enregistré ne peut pas avoir changé.
    expect(vergleicheSchnappschuss(alt, { ...neu, f: "100 SI" }).map((a) => a.feld))
      .toEqual(["Datum"]);
  });
});

describe("rétrocompat — l'ancien format state:conf reste lisible", () => {
  it("chaîne v1 « iso » et « iso|whatsapp » → bestätigt sans version", () => {
    expect(leseLegacyConf("2026-07-16T10:00:00Z")).toMatchObject({ st: "bestaetigt", ts: "2026-07-16T10:00:00Z", v: null, quelle: "app" });
    expect(leseLegacyConf("2026-07-16T10:00:00Z|whatsapp").quelle).toBe("whatsapp");
    expect(leseLegacyConf(undefined)).toBeNull();
  });
  it("une entrée v1 seule rend TOUS les Einsätze du MA verts, sans détection de changement (comportement v1 exact)", () => {
    const w = mkWeek();
    const map = wochenStatus(w, { [wKey(w.tag, "Anna")]: "2026-07-16T10:00:00Z" }, {});
    expect(map.get(`${w.tag}_0_0_0`).st).toBe("bestaetigt");
    expect(map.get(`${w.tag}_0_1_0`).st).toBe("bestaetigt");
    // même après modification du plan : pas de snapshot v1 → pas de « geändert »
    w.blocks[0].days[0].uhrzeit = "09:00-17:00";
    const map2 = wochenStatus(w, { [wKey(w.tag, "Anna")]: "2026-07-16T10:00:00Z" }, {});
    expect(map2.get(`${w.tag}_0_0_0`).st).toBe("bestaetigt");
  });
});

describe("statusFuer — fusion v1 + tri-état, l'horodatage le plus récent fait foi", () => {
  const w = mkWeek();
  const e = eVon(w, "Anna", 0);
  const eintragBest = () => ({ st: "bestaetigt", ts: "2026-07-16T12:00:00Z", quelle: "app",
    v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) });

  it("bestätigt à la version courante → bestätigt (vert)", () => {
    expect(statusFuer(e, w.monday, undefined, eintragBest()).st).toBe("bestaetigt");
  });
  it("abgelehnt (avec motif) et pendeln passent tels quels", () => {
    expect(statusFuer(e, w.monday, undefined, { st: "abgelehnt", ts: "2026-07-16T12:00:00Z", grund: "krank" }))
      .toMatchObject({ st: "abgelehnt", grund: "krank" });
    expect(statusFuer(e, w.monday, undefined, { st: "pendeln", ts: "2026-07-16T12:00:00Z" }).st).toBe("pendeln");
  });
  it("aucune entrée → offen", () => {
    expect(statusFuer(e, w.monday, undefined, null).st).toBe("offen");
  });
  it("marquage v1 (dispo/WhatsApp) PLUS RÉCENT qu'un refus → bestätigt", () => {
    const st = statusFuer(e, w.monday, "2026-07-16T15:00:00Z|whatsapp",
      { st: "abgelehnt", ts: "2026-07-16T12:00:00Z" });
    expect(st).toMatchObject({ st: "bestaetigt", quelle: "whatsapp" });
  });
  it("refus PLUS RÉCENT que le marquage v1 → abgelehnt", () => {
    const st = statusFuer(e, w.monday, "2026-07-16T10:00:00Z",
      { st: "abgelehnt", ts: "2026-07-16T12:00:00Z", grund: "Termin" });
    expect(st.st).toBe("abgelehnt");
  });

  // Test final 09.08 · S-005. Chaque confirmation écrit l'entrée tri-état,
  // PUIS sa projection v1 — donc avec un horodatage plus récent. Le v1 ne
  // porte aucune empreinte. Sans le rattrapage, le LWW choisissait le v1 et
  // « la Schicht a-t-elle bougé ? » ne s'exécutait jamais : on déplaçait une
  // Schicht de 20:00 à 22:00 et tout le monde restait vert.
  it("un marquage v1 plus récent ne DÉSARME pas la version : la Schicht déplacée repasse orange", () => {
    const eintrag = eintragBest();                       // empreinte de KL Hbf
    // 22.10, ordre de Proprietaire : l'Uhrzeit ne périme plus — la Schicht se
    // déplace donc ici par sa Baustelle, et la règle verte garde son sens.
    const deplace = { ...e, baustelle: "Worms Hbf" };    // l'Einsatzleitung déplace
    // le v1 arrive une demi-seconde après la décision qu'il projette
    const v1PlusRecent = "2026-07-16T12:00:00.500Z";
    const st = statusFuer(deplace, w.monday, v1PlusRecent, eintrag);
    expect(st.st, "déplacée → il faut re-confirmer").toBe("geaendert");
  });
  it("et quand rien n'a bougé, ce même rattrapage laisse le vert tranquille", () => {
    const st = statusFuer(e, w.monday, "2026-07-16T12:00:00.500Z", eintragBest());
    expect(st.st).toBe("bestaetigt");
  });
  it("le LWW garde tout son sens quand les deux sources DIVERGENT", () => {
    // v1 plus récent qu'un refus : c'est une vraie décision concurrente,
    // elle doit continuer de l'emporter.
    expect(statusFuer(e, w.monday, "2026-07-16T15:00:00Z",
      { st: "abgelehnt", ts: "2026-07-16T12:00:00Z" }).st).toBe("bestaetigt");
  });
});

describe("détection de changement de version (règle verte)", () => {
  it("Uhrzeit modifiée après confirmation → reste bestätigt (ordre de Proprietaire du 22.10, 15 h 12) ; la Baustelle, elle, fait geaendert", () => {
    const w = mkWeek();
    const e = eVon(w, "Anna", 0);
    const eintrag = { st: "bestaetigt", ts: "2026-07-16T12:00:00Z",
      v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) };
    // Avant le 22.10 une heure déplacée repassait orange. L'ordre de Proprietaire
    // (famille clause 553) : rien à re-signer, le Mitarbeiter voit le nouvel
    // horaire sur son plan.
    w.blocks[0].days[0].uhrzeit = "22:00-06:00";
    const e2 = eVon(w, "Anna", 0);
    expect(statusFuer(e2, w.monday, undefined, eintrag).st).toBe("bestaetigt");
    // La règle verte garde tout son mordant sur les autres champs :
    w.blocks[0].titles[0] = "Worms Hbf";
    const e3 = eVon(w, "Anna", 0);
    const st = statusFuer(e3, w.monday, undefined, eintrag);
    expect(st.st).toBe("geaendert");
    expect(st.aenderungen.map((a) => a.feld)).toContain("Baustelle");
    expect(farbeFuer(st.st)).toBe("orange");
  });
  it("backend tables : bestaetigte_version ≠ version courante → geaendert", () => {
    const w = mkWeek();
    const e = eVon(w, "Ben", 0);
    const st = statusFuer(e, w.monday, undefined,
      { st: "bestaetigt", ts: "2026-07-16T12:00:00Z", v: 2, aktuelleVersion: 3 });
    expect(st.st).toBe("geaendert");
  });
  it("couleurs : vert seulement bestätigt@courant ; pendeln/geaendert/offen orange ; abgelehnt rouge (QCM K07.12)", () => {
    expect(farbeFuer("bestaetigt")).toBe("gruen");
    expect(farbeFuer("pendeln")).toBe("orange");
    expect(farbeFuer("geaendert")).toBe("orange");
    expect(farbeFuer("abgelehnt")).toBe("rot");
    expect(farbeFuer("offen")).toBe("orange");   // QCM K07.12 : « orange, comme la description »
  });
});

describe("projections & bilans", () => {
  const conf2Fuer = (w, name, st) => {
    const schichten = {};
    for (const e of weekEinsaetze(w)) {
      if (e.name !== name || !e.wirk.zaehlt) continue;
      schichten[sKey(e)] = { st, ts: "2026-07-16T12:00:00Z",
        ...(st === "bestaetigt" ? { v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) } : {}) };
    }
    return { ts: "2026-07-16T12:00:00Z", schichten };
  };

  it("legacyProjektion : entrée state:conf ⟺ TOUTES les Schichten vertes", () => {
    const w = mkWeek();
    const c2 = { [wKey(w.tag, "Anna")]: conf2Fuer(w, "Anna", "bestaetigt") };
    expect(legacyProjektion(w, "Anna", wochenStatus(w, {}, c2))).toBe(true);
    // une des deux repasse pendeln → plus de projection
    c2[wKey(w.tag, "Anna")].schichten["b0:t1:p0"] = { st: "pendeln", ts: "2026-07-16T13:00:00Z" };
    expect(legacyProjektion(w, "Anna", wochenStatus(w, {}, c2))).toBe(false);
  });
  it("les Einsätze storniert sont hors périmètre (pas de Bestätigung, pas de projection)", () => {
    const w = mkWeek();
    const map = wochenStatus(w, {}, {});
    expect(map.has(`${w.tag}_1_2_0`)).toBe(false);      // Cem, storniert
    expect(legacyProjektion(w, "Cem", map)).toBe(false); // rien à confirmer → pas d'entrée
  });
  it("offene/geaenderte/abgelehnte listent par statut", () => {
    const w = mkWeek();
    const c2 = { [wKey(w.tag, "Anna")]: conf2Fuer(w, "Anna", "bestaetigt") };
    w.blocks[0].days[0].tp = "Gleis 9"; // Anna tag 0 → geaendert (22.10 : l'Uhrzeit ne périme plus, le Treffpunkt si)
    const map = wochenStatus(w, {}, c2);
    expect(geaenderteVon(w, "Anna", map).map((e) => e.tag)).toEqual([0]);
    expect(offeneVon(w, "Ben", map)).toHaveLength(1);
    expect(abgelehnteVon(w, "Ben", map)).toHaveLength(0);
  });
  it("wochenBilanz : les heures bestätigt ne comptent QUE le vert (computeWeek/Lohn inchangés à côté)", () => {
    const w = mkWeek();
    const c2 = { [wKey(w.tag, "Anna")]: conf2Fuer(w, "Anna", "bestaetigt") };
    const b = wochenBilanz(w, wochenStatus(w, {}, c2));
    // Anna verte sur ses 2 Einsätze ; Ben offen → ses minutes ne comptent pas
    const erwartet = netMinutes("07:00", "19:00") + netMinutes("07:00", "17:00");
    expect(b).toEqual({ gruen: 1, gesamt: 2, minuten: erwartet });
  });
});

describe("Excel round-trip — les statuts vivent HORS de la semaine", () => {
  it("pack/unpack ne change pas les fingerprints : statuts stables après export/import à l'identique", () => {
    const w = mkWeek();
    const e = eVon(w, "Anna", 0);
    const eintrag = { st: "bestaetigt", ts: "2026-07-16T12:00:00Z",
      v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) };
    const w2 = unpackWeek(packWeek(w)); // aller-retour Excel/KV
    const e2 = eVon(w2, "Anna", 0);
    expect(fingerprintVon(e2, w2.monday)).toBe(eintrag.v);
    expect(statusFuer(e2, w2.monday, undefined, eintrag).st).toBe("bestaetigt");
  });
  it("un ré-import qui CHANGE la Schicht fait retomber le vert en geaendert", () => {
    const w = mkWeek();
    const e = eVon(w, "Anna", 0);
    const eintrag = { st: "bestaetigt", ts: "2026-07-16T12:00:00Z",
      v: fingerprintVon(e, w.monday), snap: schnappschuss(e, w.monday) };
    const p = packWeek(w);
    p.blocks[0].d[0][8] = "Gleis 9"; // Treffpunkt modifié dans l'import (22.10 : l'Uhrzeit ne périme plus, le Treffpunkt si)
    const w2 = unpackWeek(p);
    expect(statusFuer(eVon(w2, "Anna", 0), w2.monday, undefined, eintrag).st).toBe("geaendert");
  });
});
