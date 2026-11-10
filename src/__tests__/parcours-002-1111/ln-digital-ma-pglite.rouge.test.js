// ROUGE VOULU : le bouton « digital erfasst ✓ » offert au Mitarbeiter (Plan, carte et feuille de Schicht) écrit st « digital » dans state:ln ; la garde serveur 20261107192500 (app_state_ln_ma_inhalt_garde) n'admet que « hochgeladen » → refus 403 à CHAQUE tap, toast « „Leistungsnachweise“: Keine Berechtigung — das Mitarbeiterkonto reicht ein (hochgeladen), es prüft nicht (…|0|1) » — à verdir par la correction dans src/modules/maDesign2/plan/planGesten.js (lnDigital, l. 98-103) + Plan.jsx l. 454-455 et 727 (bouton), ou par une migration NEUVE qui admet « digital » pour le Mitarbeiter — DÉCISION du propriétaire
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Leistungsnachweis, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : Plan → Schicht passée du
//  20.10 → « Nach der Schicht » → Leistungsnachweis « fehlt » → tap sur
//  « digital erfasst ✓ » : la ligne reste « fehlt », un bandeau rouge dit
//  « Keine Berechtigung — das Mitarbeiterkonto reicht ein (hochgeladen), es
//  prüft nicht (19.10-25.10.26|0|1) ». Le même bouton existe dans l'ancien
//  MaPlan (App.jsx l. 21082). Le geste est donc PROPOSÉ et TOUJOURS refusé.
//
//  Le banc joue le VRAI geste client (lnDigital) puis l'écrit comme la
//  session Mitarbeiter, contre PGlite + toutes les migrations.
//  Données inventées (monde du helper w4/_ma-schreiben.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, lesen } from "../w4/_ma-schreiben.js";
import { setDemo } from "../../lib/storage.js";
import { lnDigital } from "../../modules/maDesign2/plan/planGesten.js";

let db;
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: "2026-10-19T00:00:00.000Z",
  blocks: [
    { a: "Baustelle P002", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
      p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()]] },
  ],
};
const K = "state:ln";
const KEY = "KW43|0|1";

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, K, {});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

/** Ce que le bouton produit : la valeur que `setLnState` reçoit (Plan.jsx → planGesten.lnDigital). */
async function wasDerKnopfSchreibt() {
  setDemo(true);
  let fn = null; const toasts = [];
  await lnDigital({ key: KEY, dd: new Date(2026, 9, 20), name: "Anna Arndt", setLnState: (f) => { fn = f; }, toast: (t) => toasts.push(t) });
  setDemo(false);
  return fn;
}

describe("Parcours 002 · « digital erfasst ✓ » du Mitarbeiter passe la porte state:ln", () => {
  it("contrôle : le dépôt « hochgeladen » du même Mitarbeiter sur la même case passe", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), [KEY]: { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-1", quelle: "mitarbeiter" } }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
    await setzen(db, K, {});
  });

  it("le geste « digital erfasst ✓ » tel que l'écran l'écrit est accepté (ou le bouton n'est pas offert)", async () => {
    const fn = await wasDerKnopfSchreibt();
    expect(typeof fn, "le bouton écrit via setLnState").toBe("function");
    const r = await aendern(db, "anna", K, (m) => fn(m || {}), {});
    const nachher = (await lesen(db, K)).value || {};
    expect(r.ok, `refus serveur d'un geste proposé au Mitarbeiter : ${JSON.stringify(r)}`).toBe(true);
    expect(nachher[KEY] && nachher[KEY].st).toBe("digital");
  });
});
