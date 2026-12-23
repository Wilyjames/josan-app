// ============================================================
//  TB C2 · 26.11.2026 — les règles neuves de la file (C2_REGELN), chacune sous SA clé ; leurs sources pures.
//   ① toutes clés AUS : la file, les pastilles, l'abgleich d'hier, même avec les sources C2 dans le monde
//   ② une clé AN n'allume QUE sa famille ; source absente → silence ; null → « nicht gemessen » ; jamais au menu
//   ③ paie (P3) : aucun code C2 n'est une règle de paie (liste fermée et fragments de tagesbericht/vorrat.js) ;
//      chaque code passe la regex de l'op « signal » ; un code = une règle
//   ④ propriétaire : le rôle `besitzer` atteint l'écran `ziel` ; `uebernahmeAufgabe` en fait une tâche
//   ⑤ les producteurs (c2Quellen.js) : un cas par famille
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { entscheidungen, entscheidungenFuer, zaehlerFuerMenue, zaehlerUnvollstaendig, entscheidungAbgleich, regelVon,
  uebernahmeAufgabe, C2_REGELN, C2_SCHALTER, C2_ANFORDERUNG_FLUSS, ENTSCHEIDUNG_REGELN, SCHALTER_REGELN } from "../entscheidungen.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { anforderungQuellen, tauschOffenQuelle, lvAlarmQuelle, bestandNiedrigQuelle, fahrzeugBedarfQuelle, rechnungFehltQuelle } from "../c2Quellen.js";
import { istLohnRegel } from "../../modules/tagesbericht/vorrat.js";
import { ansichtenVon } from "../roles.js";
import { rechnungOffenListe } from "../../modules/todo/logic.js";

afterEach(() => F._readFromFuerBank({}));
const JETZT = "2026-11-25T09:00:00.000Z";
const C2_WELT = {
  jetzt: JETZT,
  anforderungUeberfaelligLn: [{ id: "a1", frist: "2026-11-24" }], anforderungUeberfaelligBestaetigung: [{ id: "a2" }],
  anforderungUeberfaelligKraftstoff: [], anforderungUeberfaelligVerfuegbarkeit: [], anforderungUeberfaelligAnschlaege: [],
  anforderungUeberfaelligCheckliste: [],
  tauschOffen: [{ id: "t1" }], lvAlarm: [{ id: "lv-alarm:p1:l1:nachtrag", name: "Projekt · Los 1" }],
  bestandNiedrig: [{ id: "art1" }], fahrzeugBedarf: [{ id: "b1", tag: "2026-11-26" }], rechnungFehlt: [{ id: "48|0", baustelle: "Nord" }],
};
const BASIS = { jetzt: JETZT, problemSchichten: [{ sid: "s1", title: "Nord" }], bestaetigungOffen: 2, lnFehlt: 0 };
const ALLE = Object.values(C2_SCHALTER);

describe("① toutes clés C2 AUS : la file d'hier", () => {
  it("le monde avec ou sans sources C2 donne la même file, les mêmes pastilles, le même abgleich", () => {
    F._readFromFuerBank({});
    const mit = { ...BASIS, ...C2_WELT };
    expect(entscheidungen(mit)).toEqual(entscheidungen(BASIS));
    for (const p of ["chefin", "einsatzleiter", "lnb", "material", "fuhrpark", "projektmanager"]) {
      expect(entscheidungenFuer(p, mit)).toEqual(entscheidungenFuer(p, BASIS));
      expect(zaehlerFuerMenue(p, mit, { abStichtag: true })).toEqual(zaehlerFuerMenue(p, BASIS, { abStichtag: true }));
      expect(zaehlerUnvollstaendig(p, mit)).toEqual(zaehlerUnvollstaendig(p, BASIS));
    }
    expect(entscheidungen(mit).some((e) => C2_REGELN.some((r) => r.regel === e.regel))).toBe(false);
  });
  it("une autre valeur que « an » (aus, true, An) = AUS", () => {
    for (const v of ["aus", true, "An", 1]) {
      F._readFromFuerBank(Object.fromEntries(ALLE.map((k) => [k, v])));
      expect(entscheidungen({ ...BASIS, ...C2_WELT })).toEqual(entscheidungen(BASIS));
    }
  });
  it("les tables d'avant ne changent pas : 33 règles, SCHALTER_REGELN à 2", () => {
    expect(ENTSCHEIDUNG_REGELN).toHaveLength(33);
    expect(SCHALTER_REGELN.map((r) => r.regel)).toEqual(["kette_schritt_wartet", "nk_bewertung_offen"]);
  });
});

describe("② une clé AN n'allume que sa famille, jamais au menu", () => {
  const FAMILIE = {
    anforderung_ueberfaellig: ["anforderung_ueberfaellig_ln", "anforderung_ueberfaellig_bestaetigung"],
    tausch_offen: ["tausch_offen"], lv_alarm: ["lv_alarm"], bestand_niedrig: ["bestand_niedrig"],
    fahrzeug_bedarf: ["fahrzeug_bedarf"], rechnung_fehlt: ["rechnung_fehlt"],
  };
  for (const [k, regeln] of Object.entries(FAMILIE)) {
    it(`${C2_SCHALTER[k]} = an → ${regeln.join(", ")} seulement`, () => {
      F._readFromFuerBank({ [C2_SCHALTER[k]]: "an" });
      const f = entscheidungen({ ...BASIS, ...C2_WELT });
      const neu = f.filter((e) => e.regel.startsWith("anforderung_") || ["tausch_offen", "lv_alarm", "bestand_niedrig", "fahrzeug_bedarf", "rechnung_fehlt"].includes(e.regel));
      expect([...new Set(neu.map((e) => e.regel))].sort()).toEqual([...regeln].sort());
      expect(neu.every((e) => !e.nichtGemessen && e.anzahl === 1)).toBe(true);
      expect(f.filter((e) => !neu.includes(e))).toEqual(entscheidungen(BASIS));
    });
  }
  it("toutes AN : aucune pastille neuve (zaehlerFuerMenue et zaehlerUnvollstaendig d'hier, profil GF)", () => {
    F._readFromFuerBank(Object.fromEntries(ALLE.map((k) => [k, "an"])));
    const mit = { ...BASIS, ...C2_WELT };
    expect(entscheidungenFuer("chefin", mit).length).toBeGreaterThan(entscheidungenFuer("chefin", BASIS).length);
    expect(zaehlerFuerMenue("chefin", mit, { abStichtag: true })).toEqual(zaehlerFuerMenue("chefin", BASIS, { abStichtag: true }));
    expect(zaehlerFuerMenue("chefin", { ...BASIS, tauschOffen: null })).toEqual(zaehlerFuerMenue("chefin", BASIS));
    expect(zaehlerUnvollstaendig("chefin", { ...BASIS, tauschOffen: null })).toEqual(zaehlerUnvollstaendig("chefin", BASIS));
  });
  it("source absente → la règle se tait ; null → « nicht gemessen » (un inconnu, jamais un zéro)", () => {
    F._readFromFuerBank({ [C2_SCHALTER.tausch_offen]: "an" });
    expect(entscheidungen(BASIS).some((e) => e.regel === "tausch_offen")).toBe(false);
    const ng = entscheidungen({ ...BASIS, tauschOffen: null }).filter((e) => e.regel === "tausch_offen");
    expect(ng).toHaveLength(1);
    expect(ng[0].nichtGemessen).toBe(true);
    expect(entscheidungen({ ...BASIS, tauschOffen: [] }).some((e) => e.regel === "tausch_offen")).toBe(false);
  });
  it("fermeture = celle de la file : le fait disparu, source qui a répondu → erledigt ; source muette → unklar", () => {
    F._readFromFuerBank({ [C2_SCHALTER.bestand_niedrig]: "an" });
    expect(entscheidungAbgleich(["bestand_niedrig:art1"], { ...BASIS, bestandNiedrig: [] })["bestand_niedrig:art1"]).toBe("erledigt");
    expect(entscheidungAbgleich(["bestand_niedrig:art1"], { ...BASIS, bestandNiedrig: null })["bestand_niedrig:art1"]).toBe("unklar");
  });
});

describe("③ paie (P3) et op « signal »", () => {
  it("aucun code C2 n'est une règle de paie ; chacun passe la regex de l'op signal ; un code = une règle", () => {
    const codes = C2_REGELN.map((r) => r.regel);
    expect(codes).toEqual(["anforderung_ueberfaellig_bestaetigung", "anforderung_ueberfaellig_ln", "anforderung_ueberfaellig_kraftstoff",
      "anforderung_ueberfaellig_verfuegbarkeit", "anforderung_ueberfaellig_anschlaege", "anforderung_ueberfaellig_checkliste",
      "tausch_offen", "lv_alarm", "bestand_niedrig", "fahrzeug_bedarf", "rechnung_fehlt"]);
    for (const c of codes) {
      expect(istLohnRegel(c), c).toBe(false);
      expect(c).toMatch(/^[a-z0-9_]{2,60}$/);
    }
    const alt = [...ENTSCHEIDUNG_REGELN, ...SCHALTER_REGELN].map((r) => r.regel);
    expect(new Set([...alt, ...codes]).size).toBe(alt.length + codes.length);
    expect(JSON.stringify(C2_REGELN)).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel|vorschuss/i);
  });
});

describe("④ propriétaire et fermeture par tâche", () => {
  it("le rôle propriétaire atteint l'écran cible ; une entrée → une tâche (refId = id du fait)", () => {
    for (const r of C2_REGELN) {
      expect(ansichtenVon(r.besitzer), `${r.regel} → ${r.besitzer}/${r.ziel}`).toContain(r.ziel);
      expect(regelVon(r.regel)).toBe(r);
      expect(r.abschluss).toBeTruthy();
    }
    F._readFromFuerBank({ [C2_SCHALTER.rechnung_fehlt]: "an" });
    const e = entscheidungen({ ...BASIS, ...C2_WELT }).find((x) => x.regel === "rechnung_fehlt");
    const t = uebernahmeAufgabe(e, "chefin");
    expect(t).toMatchObject({ refTabelle: "entscheidungen", refId: "rechnung_fehlt:48|0", clientRequestId: "rechnung_fehlt:48|0", besitzerRolle: "lnb" });
    expect(Object.keys(C2_ANFORDERUNG_FLUSS).sort()).toEqual(["anschlaege", "bestaetigung", "checkliste", "kraftstoff", "ln", "verfuegbarkeit"]);
  });
});

describe("⑤ les producteurs", () => {
  it("Anforderungen : en retard seulement (statut du serveur), par flux ; illisible → null ; pas demandé → rien", () => {
    const a = (id, typ, x) => ({ id, typ, gesamt: 2, erledigt: 0, ueberfaellig: 0, ...x });
    const q = anforderungQuellen({ anforderungen: [a("1", "ln_anfordern", { ueberfaellig: 1, frist: "2026-11-24T10:00:00Z" }), a("2", "ln_anfordern"),
      a("3", "tankbeleg_anfordern", { ueberfaellig: 1, zurueckgezogen_am: "2026-11-24" }), a("4", "schicht_bestaetigen", { ueberfaellig: 2, erledigt: 2 }),
      a("5", "wochenplan_senden", { ueberfaellig: 1 }), a("6", "erinnerung", { ueberfaellig: 1 })] });
    expect(q.anforderungUeberfaelligLn).toEqual([{ id: "1", frist: "2026-11-24" }]);
    expect(q.anforderungUeberfaelligKraftstoff).toEqual([]);
    expect(q.anforderungUeberfaelligBestaetigung).toEqual([{ id: "5", frist: "" }]);
    expect(Object.values(anforderungQuellen(null))).toEqual(Array(6).fill(null));
    expect(anforderungQuellen(undefined)).toEqual({});
  });
  it("Tausch : seulement les Schichttausch qui attendent une décision ; jamais un Vorschuss", () => {
    expect(tauschOffenQuelle([{ id: "1", typ: "tausch", status: "eingereicht" }, { id: "2", typ: "vorschuss", status: "eingereicht" },
      { id: "3", typ: "tausch", status: "genehmigt" }, { id: "4", typ: "tausch", status: "eingereicht", deletedAt: "x" }]).map((x) => x.id)).toEqual(["1"]);
    expect(tauschOffenQuelle(null)).toBe(null);
    expect(tauschOffenQuelle(undefined)).toBe(undefined);
  });
  it("LV : un fait par Los, pas un par destinataire ; aucun montant", () => {
    const m = [{ id: "lv-alarm:p1:l1:nachtrag:projektmanager", an: "dispo:projektmanager", titel: "Brücke · Los 7: ≤ 25 % Rest", text: "Rest 1.000,00 €" },
      { id: "lv-alarm:p1:l1:nachtrag:chefin", an: "dispo:chefin", titel: "Brücke · Los 7: ≤ 25 % Rest", text: "Rest 1.000,00 €" }];
    expect(lvAlarmQuelle(m)).toEqual([{ id: "lv-alarm:p1:l1:nachtrag", name: "Brücke · Los 7" }]);
    expect(JSON.stringify(lvAlarmQuelle(m))).not.toMatch(/€/);
  });
  it("Bestand, Fahrzeugbedarf (offen seulement), Rechnung (la fonction du Vorschlag)", () => {
    expect(bestandNiedrigQuelle([{ id: "material-bestand:a1" }], "material-bestand:")).toEqual([{ id: "a1" }]);
    const w = [{ id: "material-bestand:a1", text: "Handlampe: Bestand 1, Mindestbestand 4 — bitte nachbestellen." }];   // Z0 23.12 : le nom, seulement sous la clé
    expect(bestandNiedrigQuelle(w, "material-bestand:")).toEqual([{ id: "a1" }]); schalterLeserSetzen(() => ({ "zwilling:nach_planspiel_1223": "an" })); try { expect(bestandNiedrigQuelle(w, "material-bestand:")).toEqual([{ id: "a1", name: "Handlampe" }]); } finally { schalterLeserSetzen(null); }
    expect(fahrzeugBedarfQuelle([{ schluessel: "k1", status: "offen", von: "2026-11-26", tage: [{ baustelle: "Nord" }] }, { schluessel: "k2", status: "gedeckt", von: "x" }]))
      .toEqual([{ id: "k1", tag: "2026-11-26", baustelle: "Nord" }]);
    const week = { tag: "48", monday: "2026-11-23", blocks: [{ titles: ["Nord"], days: [{ uhrzeit: "07:00" }, { uhrzeit: "07:00" }] },
      { titles: ["Süd"], rechnr: "R-1", days: [{ uhrzeit: "07:00" }] }, { titles: ["Ost"], days: [{ uhrzeit: "07:00", re: "X" }] }] };
    expect(rechnungOffenListe(week).map((x) => x.baustelle)).toEqual(["Nord"]);
    expect(rechnungFehltQuelle(rechnungOffenListe(week))).toEqual([{ id: "48|0", baustelle: "Nord", tag: "2026-11-24" }]);
    expect(rechnungOffenListe(null)).toEqual([]);
  });
});

describe("⑥ rechnungOffenListe = le bloc de TodoEcke, mot pour mot (une seule règle, deux lecteurs)", () => {
  it("le corps (hors commentaires et blancs) est le même texte", async () => {
    const fs = await import("node:fs");
    const ohne = (t) => t.split("\n").map((z) => z.replace(/\/\/.*$/, "").trim()).filter(Boolean).join("\n");
    const ecke = fs.readFileSync("src/modules/todo/components/TodoEcke.jsx", "utf8");
    const a = ecke.indexOf("    if (week) (week.blocks || []).forEach((b, bi) => {"), e = ecke.indexOf("    // Anfrage Kraftstoff eingereicht");
    const logik = fs.readFileSync("src/modules/todo/logic.js", "utf8");
    const la = logik.indexOf("  if (week) (week.blocks || []).forEach((b, bi) => {", logik.indexOf("export function rechnungOffenListe")), le = logik.indexOf("  return rechnungOffen;", la);
    expect(a > 0 && e > a && la > 0 && le > la).toBe(true);
    expect(ohne(logik.slice(la, le))).toBe(ohne(ecke.slice(a, e)));
  });
});
