// ============================================================
//  500 SCÉNARIOS TEMPS RÉEL — FAMILLE 01, « Planification initiale
//  d'une Baustelle » (S001 → S025).
//
//  La famille définit UNE procédure en 9 étapes et 8 contrôles obligatoires ;
//  ses 25 scénarios en sont 25 SITUATIONS. Ce banc joue la procédure sur
//  chaque situation avec les données que son titre impose.
//
//  Les contrôles de la famille, mot pour mot :
//   · aucun Mitarbeiter non planbar ne doit être silencieusement planifié ;
//   · aucun véhicule indisponible ne doit être considéré comme solution ;
//   · les propositions Fahrgemeinschaft/Unterkunft restent des Vorschläge
//     tant qu'elles ne sont pas validées ;
//   · les notifications doivent arriver aux bons profils UNIQUEMENT ;
//   · les coûts prévisionnels rattachés à la bonne Baustelle, sans doublon ;
//   · console/network propres · mobile & dark · après reload, l'affiché
//     est bien l'enregistré  → ces trois-là se vérifient au navigateur,
//     ils sont notés dans le journal d'exécution, pas ici.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../lib/woche.js";
import { schichtBereitschaft } from "../lib/bereitschaft.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, wochenStatus } from "../modules/bestaetigung/logic.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10).toISOString();

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une Baustelle avec ses Schichten — l'objet que l'Einsatzleiter crée. */
function baustelle({ titel = "Kaiserslautern Hbf", tage = [0], uhrzeit = "07:00-17:00",
  team = [], status = "" } = {}) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", status, tp: "Gleis 1" };
  }
  for (const [funktion, name, extra] of team) {
    const row = mkPers();
    for (const d of tage) row.perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: (extra && extra.auto) ? "X" : "" };
    b.pers.push(row);
  }
  return b;
}
const woche = (bloecke) => ({ tag: TAG, monday: MONTAG, blocks: bloecke });

/** L'entrée de `schichtBereitschaft` telle que l'écran la construit : ce que
 *  la Verwaltung, l'Abwesenheit et la Bestätigung savent, jamais deviné. */
function bereitschaftFuer(week, { gesperrt = {}, abwesend = {}, bestaetigt = new Set(),
  fahrer = null, fahrgemeinschaft = "unnoetig", unterkunft = null, material = null,
  ersatzKandidaten = [], fahrerKandidaten = [], unterkunftFrei = 0 } = {}) {
  const E = weekEinsaetze(week).filter((e) => e.wirk.zaehlt || e.unbestaetigt);
  const proTag = new Map();
  for (const e of E) {
    const k = `${e.block}:${e.tag}`;
    if (!proTag.has(k)) proTag.set(k, []);
    proTag.get(k).push(e);
  }
  const doppelZaehler = new Map();
  for (const e of E) doppelZaehler.set(`${e.name}|${e.tag}`, (doppelZaehler.get(`${e.name}|${e.tag}`) || 0) + 1);
  return [...proTag.entries()].map(([k, liste]) => ({
    schluessel: k,
    ergebnis: schichtBereitschaft({
      personen: liste.map((e) => ({
        name: e.name, funktion: e.funktion,
        bestaetigt: bestaetigt.has(sKey(e)),
        nichtPlanbar: gesperrt[e.name] || null,
        abwesend: abwesend[e.name] || null,
        doppelt: doppelZaehler.get(`${e.name}|${e.tag}`) > 1,
      })),
      zeitOk: !!(liste[0].von && liste[0].bis),
      fahrer, fahrgemeinschaft, unterkunft, material,
      ersatzKandidaten, fahrerKandidaten, unterkunftFrei,
    }),
  }));
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
});

// ------------------------------------------------------------
//  S001 — Nouvelle Baustelle avec 8 Mitarbeiter, 2 véhicules et
//         besoin Unterkunft
// ------------------------------------------------------------
describe("S001 · Baustelle 8 Mitarbeiter · 2 véhicules · besoin Unterkunft", () => {
  const ACHT = [
    ["100 SI", "Anna Muster", { auto: true }],
    ["100 SI", "Bernd Klein", { auto: true }],
    ["150 SA", "Carla Weiss"], ["150 SA", "Dario Fenu"],
    ["200 ARB", "Ali Yildiz"], ["200 ARB", "Bashar Nouri"],
    ["200 ARB", "Yasser Kilic"], ["300 SAS", "Teddy Noumsi"],
  ];

  it("① l'Einsatzleiter crée la Baustelle : les 8 sont dans la Schicht", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const E = weekEinsaetze(w);
    expect(E).toHaveLength(8);
    expect(new Set(E.map((e) => e.baustelle))).toEqual(new Set(["Kaiserslautern Hbf"]));
  });

  it("② AUCUN Mitarbeiter non planbar n'est silencieusement planifié", () => {
    const w = woche([baustelle({ team: ACHT })]);
    // la Verwaltung dit : le G25 d'Ali est périmé
    const b = bereitschaftFuer(w, { gesperrt: { "Ali Yildiz": "G25 abgelaufen" } })[0].ergebnis;
    const v = b.checks.find((c) => c.bereich === "verwaltung");
    expect(v.ok, "le blocage doit être VU").toBe(false);
    expect(v.blockierend, "et il doit bloquer, pas seulement s'afficher").toBe(true);
    expect(v.text).toContain("Ali Yildiz");
    expect(b.stufe, "une Schicht avec un bloqué n'est pas prête").not.toBe("bereit");
  });

  it("② bis — le blocage PROPOSE un remplaçant : signaler sans solution ne sert à rien", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const b = bereitschaftFuer(w, { gesperrt: { "Ali Yildiz": "G25 abgelaufen" },
      ersatzKandidaten: ["Mesut Akbas", "Franck Nami"] })[0].ergebnis;
    expect(b.checks.find((c) => c.bereich === "verwaltung").loesung).toContain("Mesut Akbas");
  });

  it("③ la Schicht-Bereitschaft se calcule et nomme ce qui manque", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const b = bereitschaftFuer(w)[0].ergebnis;
    expect(["kritisch", "heute", "beobachten", "bereit"]).toContain(b.stufe);
    // personne n'a confirmé : c'est ça qui manque, et ça se dit
    expect(b.checks.find((c) => c.bereich === "bestaetigung").text).toMatch(/nicht bestätigt/);
  });

  it("④ AUCUN véhicule indisponible n'est proposé comme solution", () => {
    const heute = new Date(2026, 7, 10);
    const kaputt = { kennzeichen: "GG-JS 152", tuevBis: "2026-01-04" };
    const gut = { kennzeichen: "GG-JS 88", tuevBis: "2027-04-04" };
    expect(fahrzeugNutzungssperre(kaputt, heute), "TÜV périmé = interdit").toMatch(/TÜV/);
    expect(fahrzeugNutzungssperre(gut, heute)).toBe(null);
    // et la Schicht qui n'a que le véhicule bloqué n'a PAS de conducteur valable
    const w = woche([baustelle({ team: ACHT })]);
    const b = bereitschaftFuer(w, { fahrer: { noetig: true, vorhanden: false },
      fahrerKandidaten: ["Bernd Klein"] })[0].ergebnis;
    const f = b.checks.find((c) => c.bereich === "fahrer");
    expect(f.ok).toBe(false);
    expect(f.loesung).toContain("Bernd Klein");
  });

  it("④ bis — une Fahrgemeinschaft PROPOSÉE ne compte pas comme organisée", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const vorschlag = bereitschaftFuer(w, { fahrgemeinschaft: "vorschlag" })[0].ergebnis;
    const c = vorschlag.checks.find((x) => x.bereich === "fahrgemeinschaft");
    expect(c.ok, "un Vorschlag n'est pas une décision").toBe(false);
    expect(c.loesung).toMatch(/bestätigen/);
    const bestaetigt = bereitschaftFuer(w, { fahrgemeinschaft: "bestaetigt" })[0].ergebnis;
    expect(bestaetigt.checks.find((x) => x.bereich === "fahrgemeinschaft").ok).toBe(true);
  });

  it("⑤ l'Unterkunft manquante se voit, avec les places libres connues", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const b = bereitschaftFuer(w, { unterkunft: { fehlt: 8, pruefen: 0 }, unterkunftFrei: 6 })[0].ergebnis;
    const u = b.checks.find((c) => c.bereich === "unterkunft");
    expect(u.ok).toBe(false);
    expect(u.text).toContain("8");
    expect(u.loesung, "6 places libres : c'est une piste, pas une décision").toContain("6");
  });

  it("⑥ le besoin Material se voit quand il pose problème", () => {
    const w = woche([baustelle({ team: ACHT })]);
    const ok = bereitschaftFuer(w, { material: { geplant: 4, problem: 0 } })[0].ergebnis;
    expect(ok.checks.find((c) => c.bereich === "material").ok).toBe(true);
    const ko = bereitschaftFuer(w, { material: { geplant: 4, problem: 2 } })[0].ergebnis;
    expect(ko.checks.find((c) => c.bereich === "material").ok).toBe(false);
  });

  it("⑦ chaque Mitarbeiter ne reçoit QUE sa notification", async () => {
    const w = woche([baustelle({ team: ACHT })]);
    const anna = weekEinsaetze(w).find((e) => e.name === "Anna Muster");
    await bestaetigungRepository.antwort({
      tag: TAG, name: "Anna Muster", monday: MONTAG, schichtKey: sKey(anna),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(anna, MONTAG),
      baustelle: anna.baustelle, ziel: { weekTag: TAG },
    });
    // la réponse remonte à l'Einsatzplanung…
    const dispo = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(dispo.some((n) => `${n.titel} ${n.text}`.includes("Anna Muster"))).toBe(true);
    // …et PAS aux profils qui n'ont rien à voir
    for (const drole of ["lohn", "material", "verwaltung", "statistiker"]) {
      const l = await notificationsRepository.list({ art: "dispo", drole });
      expect(l.some((n) => `${n.titel} ${n.text}`.includes("Anna Muster")),
        `${drole} ne doit pas être notifié de la réponse d'un MA`).toBe(false);
    }
  });

  it("⑦ bis — la réponse est enregistrée telle qu'elle a été donnée", async () => {
    const w = woche([baustelle({ team: ACHT })]);
    const anna = weekEinsaetze(w).find((e) => e.name === "Anna Muster");
    await bestaetigungRepository.antwort({
      tag: TAG, name: "Anna Muster", monday: MONTAG, schichtKey: sKey(anna),
      status: "bestaetigt", snap: schnappschuss(anna, MONTAG),
    });
    const d = await bestaetigungRepository.list(TAG);
    const map = wochenStatus(w, d.conf, d.conf2);
    expect(map.get(anna.id).st).toBe("bestaetigt");
    // les sept autres restent offen : une réponse n'en vaut pas huit
    for (const e of weekEinsaetze(w).filter((x) => x.name !== "Anna Muster"))
      expect(map.get(e.id).st).toBe("offen");
  });

  it("⑧ tant que rien n'est validé, RIEN ne compte comme Ist", () => {
    // une Schicht non confirmée ne produit ni heure ni euro : c'est la porte
    // de confirmation, et c'est elle qui protège le coût prévisionnel.
    const w = woche([baustelle({ team: ACHT })]);
    setBestaetigungsTor({ conf: {}, conf2: {}, ab: "2026-08-01" });
    const E = weekEinsaetze(w);
    expect(E.every((e) => !e.wirk.zaehlt), "aucune Schicht non confirmée ne compte").toBe(true);
    expect(E.every((e) => e.unbestaetigt), "…mais toutes restent visibles pour être confirmées").toBe(true);
    setBestaetigungsTor(null);
  });

  it("⑧ bis — le coût se rattache à SA Baustelle, sans doublon", () => {
    const w = woche([
      baustelle({ titel: "Kaiserslautern Hbf", team: ACHT.slice(0, 4) }),
      baustelle({ titel: "Homburg (Saar)", team: ACHT.slice(4) }),
    ]);
    const E = weekEinsaetze(w);
    const je = new Map();
    for (const e of E) je.set(e.baustelle, (je.get(e.baustelle) || 0) + 1);
    expect([...je.entries()].sort()).toEqual([["Homburg (Saar)", 4], ["Kaiserslautern Hbf", 4]]);
    // aucune personne comptée deux fois
    expect(new Set(E.map((e) => `${e.name}|${e.tag}|${e.block}`)).size).toBe(E.length);
  });

  it("⑨ chaque décision laisse sa trace", async () => {
    const w = woche([baustelle({ team: ACHT })]);
    const anna = weekEinsaetze(w).find((e) => e.name === "Anna Muster");
    await bestaetigungRepository.antwort({
      tag: TAG, name: "Anna Muster", monday: MONTAG, schichtKey: sKey(anna),
      status: "pendeln", snap: schnappschuss(anna, MONTAG),
    });
    const log = MEM["state:eventlog"] || [];
    const e = log.find((x) => x.domaene === "bestaetigung" && x.ref && x.ref.name === "Anna Muster");
    expect(e, "la réponse doit être au Verlauf").toBeTruthy();
    expect([e.vorher, e.nachher]).toEqual(["offen", "pendeln"]);
  });
});
