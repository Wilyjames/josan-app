// ============================================================
//  AUDIT M2.a2-plan (13.11.2026) — bancs ROUGES, porte ArbZG côté client.
//  Ces bancs PROUVENT une faute ; ils sont rouges tant qu'elle existe.
//  Cas inventés, noms fictifs. Aucune correction dans src/.
//
//  FAUTE-A2-plan-01 : l'exception GF n'est jamais « vormerkt » par l'app ;
//    l'écran laisse passer la GF, la porte la refuse ensuite.
//  FAUTE-A2-plan-04 : deux services le même jour (service coupé, 1 h
//    d'interruption) sont refusés comme « repos < 11 h ».
//  FAUTE-A2-plan-05 : l'assistant classe premier un candidat que la porte
//    ArbZG refusera (le score ne lit que les avertissements déjà posés).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { emptyBlock } from "../../lib/woche.js";
import * as T37 from "../../lib/arbzgSchreiben.js";
import * as ZELLE from "../../modules/assistent/arbzgZelle.js";
const { arbzgSchreibTor, arbzgSchreibPruefung, _arbzgAusnahmenLeeren, ARBZG_STRENG } = T37;
const { arbzgZelle, wocheMitZelle } = ZELLE;
import { setJosanSchalterLeser, JOSAN_SCHALTER } from "../../modules/assistent/josanSchalter.js";
import { arbzgMap, freieKandidaten } from "../../lib/planungsAssistent.js";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] && n ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = name ? [zeile(name), zeile("")] : [zeile("")];
  return b;
}
const MONTAG = new Date(2026, 11, 7).toISOString();   // lundi 07.12.2026
const A = "Person Alpha"; const B = "Person Beta";

beforeEach(() => { setJosanSchalterLeser(() => ({ [JOSAN_SCHALTER.ARBZG_TOR]: "ein" })); _arbzgAusnahmenLeeren(); });

describe("FAUTE-A2-plan-01 — l'exception GF : l'écran laisse passer, la porte refuse", () => {
  // A travaille lundi 07–15 ; la GF le pose mercredi 05–18 (plus de dix heures).
  const woche = () => ({ tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "07:00-15:00" }, A), kasten({ 2: "05:00-18:00" })] });
  const an = (cle) => cle === ARBZG_STRENG;
  const gfRecht = () => true;   // la GF porte le droit sonder.arbzg_ausnahme

  it("ce que l'écran laisse passer pour la GF, l'écran sait le faire exister : il demande l'exception, la pose, et la porte écrit", async () => {
    const week = woche();
    const z = arbzgZelle({ week, bi: 1, pi: 0, d: 2, feld: "gemeldet", wert: A, drole: "chefin", schalter: an, recht: gfRecht });
    expect(z.erlaubt).toBe(true);   // l'écran : « l'exception se pose à la porte de T37 »
    // ROUGE sur ee18deeb2c : `arbzgAusnahmeOffen` n'existe pas — l'écran ne sait pas qu'il faut demander.
    expect(typeof ZELLE.arbzgAusnahmeOffen).toBe("function");
    const offen = ZELLE.arbzgAusnahmeOffen({ week, bi: 1, pi: 0, d: 2, feld: "gemeldet", wert: A, drole: "chefin", schalter: an, recht: gfRecht });
    expect(offen.map((v) => [v.name, v.tag])).toEqual([[A, 2]]);
    // le geste de l'écran (App.jsx setP) : base légale + motif, liés à la semaine
    for (const v of offen) T37.arbzgAusnahmeVormerken({ name: v.name, tag: v.tag, woche: "KW50", rechtsgrundlage: "Notfall", grund: "Gleisbruch" });
    expect(ZELLE.arbzgAusnahmeOffen({ week, bi: 1, pi: 0, d: 2, feld: "gemeldet", wert: A, drole: "chefin", schalter: an, recht: gfRecht })).toEqual([]);
    const neu = wocheMitZelle(week, 1, 0, 2, "gemeldet", A);
    const refus = await arbzgSchreibTor({ tag: "KW50", alt: week, neu, akteur: { name: "GF", drole: "chefin" },
      schalter: an, recht: gfRecht, protokoll: async () => {} });
    expect(refus).toBe(null);
  });

  it("FAUTE-A2-plan-07 — l'exception posée pour une semaine ne sert pas à une autre", async () => {
    const week = woche();
    T37.arbzgAusnahmeVormerken({ name: A, tag: 2, woche: "KW49", rechtsgrundlage: "Notfall", grund: "Gleisbruch" });
    const neu = wocheMitZelle(week, 1, 0, 2, "gemeldet", A);
    const refus = await arbzgSchreibTor({ tag: "KW50", alt: week, neu, akteur: { name: "GF", drole: "chefin" },
      schalter: an, recht: gfRecht, protokoll: async () => {} });
    expect(String(refus)).toContain("ArbZG: Speichern verweigert");
  });

  it("au moins un chemin de l'app (hors bancs) pose l'exception (arbzgAusnahmeVormerken)", () => {
    const racine = path.resolve(__dirname, "../..");
    const treffer = [];
    const gehen = (d) => {
      for (const n of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, n.name);
        if (n.isDirectory()) { if (n.name === "__tests__" || n.name === "node_modules") continue; gehen(p); continue; }
        if (!/\.(js|jsx)$/.test(n.name) || /\.test\./.test(n.name)) continue;
        if (p.endsWith(path.join("lib", "arbzgSchreiben.js"))) continue;   // la définition elle-même
        if (fs.readFileSync(p, "utf8").includes("arbzgAusnahmeVormerken(")) treffer.push(p);
      }
    };
    gehen(racine);
    // ROUGE : 0 appelant — l'exception de la GF est inatteignable dans l'app.
    expect(treffer.length).toBeGreaterThan(0);
  });
});

describe("FAUTE-A2-plan-04 — un service coupé n'est pas un repos manquant", () => {
  it("lundi 06–10 puis 11–15 (8 h en tout) : la porte ne refuse pas", () => {
    const alt = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "06:00-10:00" }, A), kasten({ 0: "11:00-15:00" })] };
    const neu = wocheMitZelle(alt, 1, 0, 0, "gemeldet", A);
    const { verstoesse } = arbzgSchreibPruefung({ alt, neu });
    // ROUGE : verstoesse = [{ name: A, tag: 0, regeln: ["ruhe"] }] — une interruption de 1 h dans la
    // même journée est jugée comme un repos journalier de 1 h.
    expect(verstoesse.map((v) => v.regeln).flat()).toEqual([]);
  });
});

describe("FAUTE-A2-plan-05 — l'assistant propose en tête ce que la porte refusera", () => {
  it("le premier candidat proposé pour mardi 06–14 passe la porte ArbZG", () => {
    // A finit lundi à 22:00 (8 h de repos avant mardi 06:00) ; B est libre mais plus chargé cette semaine.
    const week = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "14:00-22:00" }, A), kasten({ 1: "06:00-14:00" })] };
    const sd = { mitarbeiter: [{ id: "ma-a", name: A }, { id: "ma-b", name: B }] };
    const ctx = { sd, arbzg: arbzgMap(week), wochenMinuten: { "person beta": 2400 } };
    expect(freieKandidaten(week, 1, ctx, {})[0]).toBe(A);   // sans Kasten visé : la liste d'aujourd'hui
    const liste = freieKandidaten(week, 1, { ...ctx, arbzgSchalter: (k) => k === ARBZG_STRENG }, { ziel: { bi: 1 } });
    const neu = wocheMitZelle(week, 1, 0, 1, "gemeldet", liste[0]);
    // ROUGE sur ee18deeb2c : A reste premier et la porte refuse le premier choix de l'assistant (repos < 11 h).
    expect(arbzgSchreibPruefung({ alt: week, neu }).verstoesse).toEqual([]);
    expect(liste).toContain(A);   // personne ne disparaît : A passe derrière (n°409)
  });
  it("clés AUS : avec Kasten visé, la liste d'aujourd'hui, au rang près", () => {
    setJosanSchalterLeser(() => ({}));
    const week = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "14:00-22:00" }, A), kasten({ 1: "06:00-14:00" })] };
    const ctx = { sd: { mitarbeiter: [{ id: "ma-a", name: A }, { id: "ma-b", name: B }] }, arbzg: arbzgMap(week), wochenMinuten: { "person beta": 2400 } };
    expect(freieKandidaten(week, 1, ctx, { ziel: { bi: 1 } })).toEqual(freieKandidaten(week, 1, ctx, {}));
  });
});
