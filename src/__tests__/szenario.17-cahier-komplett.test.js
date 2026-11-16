// ============================================================
//  SZENARIO 17 — LE CAHIER AU COMPLET (Wortlaut 43, Bloc 6.3)
//
//  « des tests ultra puissants pour tous les scenarios possibles..tu testes
//    toute l app..ce qui est defaillant tu completes »
//
//  Les 1733 tests précédents prouvent chaque pièce ISOLÉMENT. Celui-ci
//  prouve que les pièces S'EMBOÎTENT : une semaine réelle traverse le
//  catalogue codé, la porte de confirmation, la composition de paie, la
//  chaîne AZK, le Nachweis, l'Unterkunft, les statistiques, la trace
//  universelle — et à la fin, les deux interrupteurs du master.
// ============================================================
import { wKey } from "../modules/bestaetigung/logic.js"; // n°345
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sSet, sGet, setGlobalDemo } from "../lib/storage.js";
import {
  emptyBlock, weekEinsaetze, computeWeek, setBestaetigungsTor, setDurchfuehrung,
  schnappschuss, fingerprint,
} from "../lib/woche.js";
import { normSd, lohnVoll, rateFor } from "../lib/lohn.js";
import { azkMonat } from "../lib/vertrag.js";
import { nachweisMonat, kategorienAusDaten } from "../modules/lohn/nachweis.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { kostenAusUnterkunft } from "../modules/statistik/sammler.js";
import { klaerungRepository } from "../modules/ln/klaerung.js";
import { verlaufListe } from "../lib/verlauf.js";
import { werksReset } from "../modules/demo/global.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // après le Stichtag
const TAG = "10.08-16.08";

const sd = normSd({
  mitarbeiter: [
    { id: "m-anna", name: "Anna Muster", vertrag: "teilzeit_80" },
    { id: "m-bernd", name: "Bernd Klein", vertrag: "teilzeit_80_oz" },
  ],
  loehne: { "m-anna": { std: 15 }, "m-bernd": { std: 15 } },
  funktionsZusaetze: { "250": 1 },
});

function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  // dimanche 16.08 pour éprouver les Zuschläge
  b.days[6] = { ...b.days[6], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-1" };
  const pd = () => Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: pd() }, { perDay: pd() }];
  // L'ancienne graphie ENTRE encore par une vieille donnée — elle doit
  // ressortir codée (Wortlaut 35).
  b.pers[0].perDay[6] = { funktion: "250 BAE", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
  b.pers[1].perDay[6] = { funktion: "ATWS-BED", gemeldet: "Bernd Klein", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setDurchfuehrung({}); setBestaetigungsTor(null);
});
afterEach(() => { setBestaetigungsTor(null); setGlobalDemo(false); });

describe("17A — du catalogue codé à la paie, porte comprise", () => {
  it("la chaîne complète : code · porte · composition · contrat", () => {
    const w = mkWeek();
    // ① Le catalogue : la vieille graphie ressort codée.
    setBestaetigungsTor(null);
    const vorher = weekEinsaetze(w);
    expect(vorher.find((e) => e.name === "Bernd Klein").funktion).toBe("400 ATWS BED");

    // ② La porte : personne n'a confirmé — RIEN ne compte.
    setBestaetigungsTor({ conf: {}, conf2: {} });
    expect(computeWeek(w).net, "porte fermée : zéro minute").toBe(0);

    // ③ Anna confirme (version courante) — Bernd non.
    const eAnna = vorher.find((e) => e.name === "Anna Muster");
    const snap = schnappschuss(eAnna, w.monday);
    setBestaetigungsTor({ conf: {}, conf2: { [wKey(TAG, "Anna Muster")]: { ts: "x", schichten: {
      [`b0:t6:p0`]: { st: "bestaetigt", ts: "x", v: fingerprint(snap), snap } } } } });
    const eins = weekEinsaetze(w);
    expect(eins.find((e) => e.name === "Anna Muster").wirk.zaehlt, "Anna compte").toBe(true);
    expect(eins.find((e) => e.name === "Bernd Klein").wirk.zaehlt, "Bernd pas encore").toBe(false);
    expect(eins.find((e) => e.name === "Bernd Klein").wirk.fuel, "…ni pour le carburant").toBe(false);

    // ④ La composition : Bahnerder = 15 + 1 ; le dimanche majore (contrat normal).
    const anna = eins.find((e) => e.name === "Anna Muster");
    expect(rateFor(sd, "m-anna", anna.funktion)).toBe(16);
    const L = lohnVoll(sd, anna, new Date("2026-08-16"), null);
    expect(L.zu.sum, "Sonntagszuschlag pour Anna").toBeGreaterThan(0);

    // ⑤ Le contrat « ohne Zuschläge » de Bernd, s'il avait confirmé :
    const bernd = { ...eins.find((e) => e.name === "Bernd Klein"), wirk: { zaehlt: true, lohn: true, zuschl: true, fuel: true } };
    expect(lohnVoll(sd, bernd, new Date("2026-08-16"), null).zu.sum, "Bernd : jamais de majoration").toBe(0);
  });
});

describe("17B — le Nachweis assemble tout : Einsätze, catégories, AZK", () => {
  it("une semaine + un congé genehmigt + le contrat 80 h → le template se remplit et se contrôle", () => {
    const w = mkWeek();
    setBestaetigungsTor(null); // la porte est éprouvée en 17A ; ici le calcul
    const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, monday: w.monday }));
    const kategorien = kategorienAusDaten({ monat: "2026-08", ma: { id: "m-anna", name: "Anna Muster" },
      antraege: [{ name: "Anna Muster", typ: "urlaub", status: "genehmigt", von: "2026-08-12", bis: "2026-08-12" }] });
    const n = nachweisMonat({ monat: "2026-08", name: "Anna Muster", sd, einsaetze, kategorien, azkVormonat: 3 });
    expect(n.zeilen, "une journée + un jour d'Urlaub").toHaveLength(2);
    expect(n.zaehler.funktionen["250"], "7,5 h en Bahnerder").toBe(7.5);
    expect(n.zaehler.kategorien.urlaub).toBe(8);
    expect(n.lohnkosten.funktionen["250"].summe, "la ligne 250 ne porte QUE le Zusatz").toBe(7.5);
    expect(n.lohnkosten.zuschlaege.sz.stunden, "le dimanche est dans SZ").toBe(7.5);
    // La chaîne AZK du contrat 80 h : 15,5 h faites, 3 h de Vormonat.
    expect(n.azk.soll).toBe(80);
    expect(n.azk.neu).toBe(azkMonat({ soll: 80, ist: n.azk.ist, vormonat: 3 }).neu);
    expect(n.kontrollen.zeilenGleichZaehler && n.kontrollen.azkKette && n.kontrollen.keinZusatzAufKategorien,
      "les trois autocontrôles du template passent").toBe(true);
  });
});

describe("17C — l'Unterkunft nourrit la table, les statistiques et le Verlauf", () => {
  it("colonne → déménagement → loyer aux statistiques → trace", async () => {
    const a = await unterkunftRepository.anlegen({ name: "WG Speyer", baustelle: "Speyer Bf",
      kostenMonat: 1200, vertragsBeginn: "2026-08-01", plaetze: 3 }, "Verwaltung");
    await unterkunftRepository.belegen(a.id, { maId: "m-anna", name: "Anna Muster", von: "2026-08-01" }, "Verwaltung");
    const b = await unterkunftRepository.anlegen({ name: "Pension B" }, "Verwaltung");
    await unterkunftRepository.tagSetzen({ maId: "m-anna", name: "Anna Muster", datum: "2026-08-16", unterkunftId: b.id }, "Einsatzplanung");
    const liste = await unterkunftRepository.liste();
    expect(liste.find((x) => x.id === a.id).belegungen[0].bis, "déménagée : WG bornée à la veille").toBe("2026-08-15");
    const kosten = kostenAusUnterkunft({ unterkuenfte: liste }, { bisMonat: "2026-08" });
    // R3.4 S2 (28.10.2026) : la Belegung d'Anna (01.–15.08) prend SES nuits-
    // places — 15 sur 3 × 31 — rattachées au chantier de la fiche ; le reste
    // est Leerstand visible, non réparti.
    const aug = kosten.filter((k) => k.quelleId === a.id && k.datum === "2026-08-01");
    expect(aug.some((k) => k.belegung && k.baustelle === "Speyer Bf" && k.betrag === 193.55),
      "le loyer d'août remonte, rattaché au chantier").toBe(true);
    expect(Math.round(aug.reduce((s, k) => s + k.betrag, 0) * 100) / 100, "et entier").toBe(1200);
    const v = await verlaufListe("unterkunft");
    expect(v.length, "chaque acte est tracé").toBeGreaterThanOrEqual(3);
  });
});

describe("17D — la clôture : le fil de clarification, puis la sortie d'usine", () => {
  it("une Klärung vit, puis le Werksreset garde la config et efface l'exploitation", async () => {
    // De l'exploitation vivante…
    await sSet("app:stammdaten", sd);
    await sSet("state:material", { inventar: [{ id: "a1", name: "ATWS", bestand: 4 }], bewegungen: [{ id: "b1" }], rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
    await klaerungRepository.fragen({ ref: { weekTag: TAG, bi: 0, tag: 6 }, baustelle: "Speyer Bf", frage: "5 Mann laut LN?" }, "LN-Management");
    expect(await klaerungRepository.liste()).toHaveLength(1);

    // …la sortie d'usine (master seul, backup d'abord).
    const vorher = ((await sGet("app:stammdaten", {})).mitarbeiter || []).length;
    await werksReset("Administrator", "master");
    expect(((await sGet("app:stammdaten", {})).mitarbeiter || []).length,
      "la config vit — pas un Mitarbeiter de moins").toBe(vorher);
    expect((await sGet("state:material", {})).inventar, "le Lager vit").toHaveLength(1);
    expect(await sGet("state:lnklaerung", []), "les fils de test sont partis").toEqual([]);
    expect((await sGet("state:material", {})).bewegungen).toEqual([]);
    const log = await sGet("state:eventlog", []);
    expect(log, "le nouveau journal commence par l'acte fondateur").toHaveLength(1);
    expect(log[0].aktion).toBe("werksreset");
  });
});
