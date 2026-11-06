// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R5 — COUSIN DE R1 (soupçon de B.r1) :
//  « Kasten duplizieren » au MILIEU de la semaine (dupB non final).
//
//  src/legacy/App.jsx:8538 duplikatAnlegen(week, bi, bi+1, …) insère la copie à
//  bi+1 : les Kästen > bi descendent d'un cran. La réindexation qui suit
//  (App.jsx:8595) ne passe que state:hinweise + DUPLIKATION_PIPE_SPEICHER
//  (lib/baustelleCascade.js:586) + state:durchfuehrung (+ conf2 par
//  bestaetigungRepository.bloeckeVerschieben) à nachDuplikationReindexieren.
//  `state:ist` (clé `${tag}_${bi}_${d}_${pi}`) n'y est pas : le Kasten qui
//  descend de bi+1 à bi+2 lit l'Ist d'une autre clé.
//  Attendu : dupliquer le Kasten de A ne change pas les minutes payées de B.
//  Données inventées. TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER } from "../../lib/baustelleCascade.js";

const SD = normSd({ mitarbeiter: [{ id: "x-a", name: "Testa Alpha", vertrag: "vollzeit_168" }, { id: "x-b", name: "Testb Beta", vertrag: "vollzeit_168" }],
  loehne: { "x-a": { std: 20 }, "x-b": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const kasten = (titel, name) => ({ titles: [titel], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
  pers: name ? [{ perDay: [{ gemeldet: name, status: "Erfolgreich" }] }] : [{ perDay: [{}] }] });
const woche = (blocks) => ({ tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks });
// B (Kasten 1) a pointé 06:00–16:00 ; A (Kasten 0) n'a pas d'Ist.
const IST = { [`${TAG}_1_0_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-07T16:00:00Z" } };
const minutenVon = (weeks, ist, name) => {
  const einsaetze = allEinsaetze({ weeks }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
  const r = berechneLohnMonat({ einsaetze, sd: SD, konfig: { nurBestaetigt: false }, ist, monat: "2026-09" });
  return (r.rows.find((A) => A.name === name) || {}).netMin || 0;
};

describe("R5 · Kasten dupliqué au milieu : l'Ist reste à son homme", () => {
  it("avant : B est payé sur son pointage (10 h bruts)", () => {
    expect(minutenVon([woche([kasten("AUD-K0", "Testa Alpha"), kasten("AUD-K1", "Testb Beta")])], IST, "Testb Beta")).toBe(540);
  });
  it("après dupB(0) (copie à l'index 1, réindexation de l'App) : B garde 540 min", () => {
    const namen = ["state:hinweise", ...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2")];
    expect(namen, "state:ist n'est pas dans la liste réindexée par dupB").not.toContain("state:ist");
    const speicher = Object.fromEntries(namen.map((k) => [k, {}]));
    const neu = nachDuplikationReindexieren({ weekTag: TAG, wi: 0, speicher }, 0);
    expect(Object.keys(neu)).not.toContain("state:ist");
    // La copie (personne refusée par la porte : poste ouvert) s'insère à l'index 1.
    const nachher = woche([kasten("AUD-K0", "Testa Alpha"), kasten("AUD-K0 (Kopie)", null), kasten("AUD-K1", "Testb Beta")]);
    expect(minutenVon([nachher], IST, "Testb Beta"), "B payé sans son pointage ?").toBe(540);
  });
});
