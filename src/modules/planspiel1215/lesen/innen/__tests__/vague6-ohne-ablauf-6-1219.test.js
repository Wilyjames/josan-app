// RELECTURE-VAGUE6 / C2-V6-QUALIFIER (compte 2, I88, 19.12.2026) · V6-1 : les 6 types sans Ablauf que la pose n ajoute au catalogue
// (stammdaten_unvollstaendig, quelle_veraltet, v2_pilot_anhalten, v2_freigabe_neu_pruefen, ressource_zurueck, lektion_revision)
// ont leur lecteur, CHACUN SOUS SA CLÉ (signalPlan `schalter` + concept:signale_v2_1216) :
//   clé AUS → la définition seule, aucune Glocke, aucun lien vers une personne ; clé AN → les Glocken du type, gardes de n° 47.
//   v2_pilot_anhalten : décision de la GF → ses Glocken pour la chefin seulement (comme kv_spiegel_fehler pour l'Admin).
//   Les 5 de n° 47 (sans clé) ne changent pas. Jamais Lohn, jamais titel/text/details.
import { describe, it, expect } from "vitest";
import * as SIG from "../signale.js";
import { SIGNALE as PLAN } from "../../../../signale1216/signalPlan.js";
import { OHNE_ABLAUF, LESER_JE_TYP, schalterAus } from "../signalOhneAblauf.js";

const SECHS = ["stammdaten_unvollstaendig", "quelle_veraltet", "v2_pilot_anhalten", "v2_freigabe_neu_pruefen", "ressource_zurueck", "lektion_revision"];
const FUENF = ["bg_anzeige_frist", "push_fehlt", "kv_spiegel_fehler", "dauerauftrag", "nachricht"];
const plan = (t) => PLAN.find((s) => s.typ === t);
const RECHTE = ["lage", "cockpit", "koord", "entscheidungen"];
const M = (id, typ, an) => ({ id, typ, an, created_at: "2026-12-17T09:00:00Z", gelesen_am: null, bestaetigt_am: null, titel: "GEHEIMER TITEL", text: "GEHEIMER TEXT", details: { betrag: 999 } });
const meldungen = SECHS.map((t, i) => M(`s${i}`, t, `dispo:${plan(t).an.find((a) => a !== "traeger") || "einsatzleiter"}`));
const karteAn = (t) => ({ "concept:signale_v2_1216": "an", [plan(t).schalter]: "an" });
const opt = (profil = "chefin") => ({ profil, heute: "2026-12-18", rechte: RECHTE });
const lies = (t, karte, profil) => SIG[LESER_JE_TYP[t]]({ karte, mitarbeiter: [{ id: "m1", name: "Test Person" }], meldungen }, opt(profil));

describe("V6-1 · les 6 types sans Ablauf de la pose n", () => {
  it("le catalogue : 11 types sans Ablauf = 11 lecteurs exportés par signale.js ; les 6 portent une clé, les 5 non", () => {
    expect([...OHNE_ABLAUF].sort()).toEqual([...FUENF, ...SECHS].sort());
    for (const t of OHNE_ABLAUF) expect(typeof SIG[LESER_JE_TYP[t]], t).toBe("function");
    for (const t of SECHS) expect(plan(t).schalter, t).toBeTruthy();
    for (const t of FUENF) expect(schalterAus(t, {})).toBe(false);
    for (const t of SECHS) expect(plan(t).an).not.toContain("lohn");
  });

  for (const t of SECHS) {
    it(`${t} · clé AUS (absente, « aus », « AN », signale_v2 seule) : définition seule, aucune Glocke`, () => {
      for (const k of [{}, { [plan(t).schalter]: "aus" }, { "concept:signale_v2_1216": "an", [plan(t).schalter]: "AN" }, { "concept:signale_v2_1216": "an" }, { [plan(t).schalter]: "an" }]) {
        expect(schalterAus(t, k)).toBe(true);
        const r = lies(t, k);
        expect(r.signal.code).toBe(t);
        expect(r.signal.hinweis).toBe("Dieses Signal ist aus: keine Meldungen.");
        expect(r.signale[0].objekte).toEqual([]);
        expect(r.objekte.filter((o) => o.art === "meldung")).toEqual([]);
        expect(r.links.filter((l) => /^mitarbeiter:/.test(l.nach))).toEqual([]);
      }
    });
    it(`${t} · clé AN : ses Glocken, sans titel/text/details`, () => {
      const r = lies(t, karteAn(t), t === "v2_pilot_anhalten" ? "chefin" : "chefin");
      expect(schalterAus(t, karteAn(t))).toBe(false);
      expect(r.signale[0].objekte.length).toBe(1);
      expect(JSON.stringify(r)).not.toMatch(/GEHEIM|999/);
    });
  }

  it("v2_pilot_anhalten · clé AN : Glocken pour la GF seulement", () => {
    const t = "v2_pilot_anhalten";
    expect(lies(t, karteAn(t), "einsatzleiter").signale[0].objekte).toEqual([]);
    expect(lies(t, karteAn(t), "einsatzleiter").signal.hinweis).toBe("Nur die Geschäftsführung sieht diese Meldungen.");
    expect(lies(t, karteAn(t), "chefin").signale[0].objekte.length).toBe(1);
  });
});
