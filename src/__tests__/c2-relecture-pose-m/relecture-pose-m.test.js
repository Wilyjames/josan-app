// ============================================================
//  B6 CORRIGÉ (fenêtre DOSSIER, 19.12, patch C2-PATCHS-SQL 01, speicher.js) : B6 « attendu » en `it`, « constat » en `it.fails`.
//  B1, B2, B4 CORRIGÉS (RACCORD 19.12, raccord-c2-patchs-js) : « attendu » en `it`. B3 CORRIGÉ dans la pose n (planspiel3-f43 + 03b) : « attendu » en `it`. B5 reste un constat.
//  C2-RELECTURE-C1-POSE-M (lot F40, compte 2, 19.12.2026) — bancs des bugs CONFIRMÉS dans la pose m (JS pur).
//  Chaque bug : un `it` « constat » (vert : il décrit le comportement fautif d'aujourd'hui) et un `it.fails` « attendu »
//  (vert tant que le bug existe ; il passera ROUGE le jour du correctif — retirer alors `.fails`).
//  Version rouge : remplacer `it.fails(` par `it(` dans les blocs « attendu ».
//  Rapport : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md. Données inventées. Aucun fichier de paie importé.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtenAusWeeks } from "../../modules/planspiel1215/lesen/innen/_schichten.js";
import { lesenInnenWochenplan } from "../../modules/planspiel1215/lesen/innen/wochenplan.js";
import { lesenInnenMitarbeiter } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";
import { lesenInnenKommunikation, ANSICHTEN as KOMM_ANSICHTEN } from "../../modules/planspiel1215/lesen/innen/kommunikation.js";
import { lesenQuartiere } from "../../modules/planspiel1215/lesen/quartiere.js";
import { verboteneSchluessel, zumSpeichern } from "../../modules/v2/dossier/speicher.js";

// Le lundi 14.12.2026 tel que l'app le range : minuit de Berlin passé par toISOString (lib/dates.js, kette.js lit dayDate).
const MO_KW51 = "2026-12-13T23:00:00.000Z";
const MO_KW52 = "2026-12-20T23:00:00.000Z";
const woche = (monday, titel, pers = []) => ({ tag: titel, monday, blocks: [{ titles: [titel, "", "", "", "", "", ""], days: [{ uhrzeit: "07:00" }], pers }] });

describe("B1 · planspiel1215/lesen/innen/_schichten.js:33 — le lundi lu en UTC : les Schichten datées une semaine trop tôt", () => {
  const s = () => schichtenAusWeeks([woche(MO_KW51, "Bau A", [{ perDay: [{ maId: "m1" }] }])],
    { sperren: null, baustellen: [{ id: "bau a", name: "Bau A" }], mitarbeiter: [] });
  it.fails("constat : la Schicht du lundi 14.12 (Berlin) sort datée du 07.12", () => {
    expect(s().map((x) => x.datum)).toEqual(["2026-12-07"]);
  });
  it("attendu : datée du 14.12 (jour de Berlin, comme host/baustellenQuelle.js montagVon)", () => {
    expect(s().map((x) => x.datum)).toEqual(["2026-12-14"]);
  });
});

describe("B2 · planspiel1215/lesen/innen/wochenplan.js:71 — même cause : l'intérieur Wochenplan ouvre la semaine SUIVANTE", () => {
  const r = () => lesenInnenWochenplan({ weeks: [woche(MO_KW51, "KW51-Bau"), woche(MO_KW52, "KW52-Bau")] },
    { profil: "chefin", heute: "2026-12-18", rechte: ["plan", "wochenplan", "einsatzsteuerung", "bestaetigungen"] });
  const kaesten = (x) => x.objekte.filter((o) => o.art === "kasten").map((o) => o.titel);
  it.fails("constat : le 18.12 (KW51), c'est le Kasten de la KW52 qui est montré", () => {
    expect(kaesten(r())).toEqual(["KW52-Bau"]);
  });
  it("attendu : le Kasten de la KW51", () => {
    expect(kaesten(r())).toEqual(["KW51-Bau"]);
  });
});

// RACCORD (19.12) : B3 n'est PAS corrigé sur cette branche (pose m + 02) : le cas MA est corrigé par reprise/planspiel3-f43-1218
// (POSE-N #17, e862459bef) et le cas « bureau + ma choisi » par 03b (branche reprise/raccord-c2-patchs-js-03b-1218) — ici B3 reste un constat.
describe("B3 · planspiel1215/lesen/innen/mitarbeiter.js:176/197/198 — un compte MA reçoit les compteurs de TOUTE l'équipe", () => {
  const q = { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bert" }],
    schichten: [{ ma: "m2", datum: "2026-12-15", abwesend: true }, { ma: "m2", datum: "2026-12-16", abwesend: true }, { ma: "m1", datum: "2026-12-15", abwesend: false, baustelle: "X" }],
    antraege: [{ ma: "m2", art: "Urlaub", datum: "2026-12-17" }], tankanfragen: [{ ma: "m2", datum: "2026-12-15" }] };
  const r = () => lesenInnenMitarbeiter(q, { profil: "mitarbeiter", selbst: "m1", heute: "2026-12-18" });
  it.fails("constat : m1 ne se voit que lui (« Du »), mais abwesendTage, antraege, tankanfragen, schichten sont ceux de m2 aussi", () => {
    const x = r();
    expect(x.objekte.map((o) => o.anzeige)).toEqual(["Du"]);
    expect([x.stand.abwesendTage, x.stand.zahlen.schichten, x.stand.zahlen.antraege, x.stand.zahlen.tankanfragen]).toEqual([2, 3, 1, 1]);
  });
  it("attendu : seulement les comptes de m1 (0 absence, 1 Schicht, 0 Antrag, 0 Tankanfrage)", () => {
    const x = r();
    expect([x.stand.abwesendTage, x.stand.zahlen.schichten, x.stand.zahlen.antraege, x.stand.zahlen.tankanfragen]).toEqual([0, 1, 0, 0]);
  });
});

describe("B4 · planspiel1215/lesen/innen/kommunikation.js:60 — les messages rangés par jour UTC", () => {
  // lundi 21.12 00:30 Berlin = KW52 ; le 18.12 est en KW51 : ce message n'est PAS de la semaine.
  const r = () => lesenInnenKommunikation({ nachrichten: [{ faden: "team", ts: "2026-12-20T23:30:00.000Z", art: "text" }], faeden: [{ id: "team", art: "gruppe", name: "Team" }] },
    { profil: "chefin", heute: "2026-12-18", rechte: KOMM_ANSICHTEN });
  const n = (x) => x.objekte.map((o) => o.werte.nachrichtenInKw);
  it.fails("constat : un message du lundi 21.12 00:30 (Berlin, KW52) est compté dans la KW51", () => { expect(n(r())).toEqual([1]); });
  it("attendu : 0 message dans la KW51 (le fil sans message de la KW n'est pas listé : somme 0)", () => { expect(n(r()).reduce((a, b) => a + b, 0)).toBe(0); });
});

describe("B5 · planspiel1215/lesen/quartiere.js:169-172 — Lager : « reserviert: 0 » et « verfügbar » sans réservations lues", () => {
  const r = () => lesenQuartiere({ lauf: { a: { stand: [{ quelle: "Material", stand: "gelesen" }], welt: { material: { artikel: [{ id: "a1", name: "Schaufel", imLager: 2 }] } } }, g: {} } },
    { profil: "material", heute: "2026-12-18", rechte: ["material"] }).quartiere.find((x) => x.schluessel === "material").innen.objekte[0];
  it("constat : reserviert 0, zustand verfügbar, alors que rien des réservations n'est lu", () => {
    const o = r();
    expect([o.werte.reserviert, o.zustand]).toEqual([0, "verfügbar"]);
  });
  it.fails("attendu : reserviert « nicht gelesen » (règle « nicht gemessen / nicht gelesen » au lieu de 0)", () => {
    expect(r().werte.reserviert).toBe("nicht gelesen");
  });
});

describe("B6 · v2/dossier/speicher.js:25 (et SQL v2_dossier_verbotene_schluessel) — un motif d'absence sous la clé « grund » passe", () => {
  const d = { id: "ent-00112233aabbccdd", mandat: { objekt: "Baustelle B-7" }, varianten: [{ id: "var-a", name: "A" }],
    ausgang: { quellen: { abwesenheit: { "anna-a": { grund: "Krankheit" } } } } };
  it.fails("constat : verboteneSchluessel ne voit rien ; zumSpeichern accepte et range « Krankheit » dans le diagnostic", () => {
    expect(verboteneSchluessel({ abwesenheit: { "anna-a": { grund: "Krankheit" } } }, false)).toBe(false);
    const z = zumSpeichern(d);
    expect(z.ok).toBe(true);
    expect(JSON.stringify(z.zeile.p_diagnose)).toContain("Krankheit");
  });
  it("attendu : refusé (« Lohn, Abwesenheitsgrund oder Wohnort ist tabu »)", () => {
    expect(zumSpeichern(d).ok).toBe(false);
  });
});
