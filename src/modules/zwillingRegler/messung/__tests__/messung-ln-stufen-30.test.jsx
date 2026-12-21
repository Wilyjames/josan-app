// ============================================================
//  MESURE · ligne 30 (clé zwilling:messung_alles_1213) — maillon 5 « LN signé, libéré, envoyé, Rücklauf contrôlé » :
//  les heures arrivées au maillon 5 réparties par l'étape du LN qui couvre leur Schicht (sid), lue côté serveur
//  (public.zwilling_messung_ln_stufen, banc pglite ⑪).
//   ① AUS : l'objet d'hier (étapes fournies ou non), aucun champ `stufen`, l'écran sans « LN-Schritte ».
//   ② AN : somme des étapes = Ist + offen du maillon 5 (aucune heure ajoutée ni retirée) ; sid sans LN → « Ohne LN-Dokument » ;
//      la chaîne (Lücke, pertes) inchangée ; les deux vues disent les étapes et leur Quelle ; aucun nom.
//   ③ la lecture : AUS → aucun appel ; AN → appel avec la période de la chaîne ; refus / panne → pas de champ.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";

vi.setConfig({ testTimeout: 120000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const WAHR = { "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an" };
const MESS = { ...WAHR, "zwilling:messung_alles_1213": "an" };
const PREM = { ...MESS, "zwilling:kette_premium_1213": "an" };

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  (await import("../../../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const woche = await import("../../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor());
  woche.setDurchfuehrung({});
  return { ...(await import("../../components/StundenKette.jsx")), ...(await import("../../kettePremium/wahrheit.js")) };
}
const sid = (w, k, d) => `${w}-${k}-${d}`;
const stufen = () => {
  const s = {};
  for (let d = 0; d <= 4; d++) s[sid(W.W49, "A", d)] = "akzeptiert";
  for (let d = 0; d <= 2; d++) s[sid(W.W49, "B", d)] = "versendet";
  s[sid(W.W49, "B", 3)] = "freigegeben";
  for (let d = 0; d <= 2; d++) s[sid(W.W50, "A", d)] = "unterschrieben";
  s[sid(W.W49, "C", 4)] = "korrektur";
  s["fremd-sid"] = "akzeptiert";   // une Schicht hors du plan lu : ignorée
  return { sids: s, dokumente: 6, stand: "2026-12-13T07:00:00.000Z" };
};
const daten = (extra = {}) => ({ weeks: W.wochen(), lnState: W.lnState(), soll: null, stand: W.JETZT, ...W.erfasst(), zukunft: W.zukunft(), ...extra });
const g5 = (k) => k.kette.glieder.find((x) => x.nr === 5);
const ansicht = (M, d) => r(h(M.StundenKetteAnsicht, { daten: d, faelle: W.faelle(), heute: W.HEUTE, jetzt: new Date(W.JETZT), darf: true }));
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("① AUS", () => {
  it("objet identique, aucun champ stufen, écran sans « LN-Schritte »", async () => {
    const M = await lade(WAHR);
    const a = M.ketteBerechnen(daten(), W.faelle(), W.HEUTE);
    const b = M.ketteBerechnen(daten({ lnStufen: stufen() }), W.faelle(), W.HEUTE);
    expect(b).toEqual(a);
    expect(g5(b)).not.toHaveProperty("stufen");
    expect(ansicht(M, daten({ lnStufen: stufen() }))).toBe(ansicht(M, daten()));
  });
});

describe("② AN : les étapes du maillon 5", () => {
  it("somme = Ist + offen du maillon 5, étapes par sid, reste « Ohne LN-Dokument », chaîne inchangée", async () => {
    const M = await lade(MESS);
    const ohne = M.ketteBerechnen(daten(), W.faelle(), W.HEUTE);
    const mit = M.ketteBerechnen(daten({ lnStufen: stufen() }), W.faelle(), W.HEUTE);
    const st = g5(mit).stufen;
    expect(st.quelle).toBe("LN-Dokumente (Freigabe, Versand, Rücklauf, Prüfung)");
    const je = Object.fromEntries(st.stufen.map((x) => [x.key, x.stunden]));
    expect(je.akzeptiert).toBe(5 * 4 * 8);        // A, KW 49 : 4 personnes × 5 jours × 8 h
    expect(je.versendet).toBe(3 * 3 * 8);         // B, KW 49 lun–mer : 3 × 3 × 8 h
    expect(je.freigegeben).toBe(3 * 8);
    expect(je.unterschrieben).toBe(3 * 4 * 8);
    expect(je).toHaveProperty("ohne");
    const summe = st.stufen.reduce((s, x) => s + x.stunden, 0);
    expect(Math.round(summe * 10)).toBe(Math.round((g5(mit).stunden + g5(mit).offen) * 10));
    expect(st.summe).toBeCloseTo(summe, 5);
    // la chaîne elle-même ne bouge pas
    const ohneSt = { ...mit, kette: { ...mit.kette, glieder: mit.kette.glieder.map(({ stufen: _s, ...g }) => g) } };
    expect(ohneSt).toEqual(ohne);
    // ordre de lecture : du plus avancé au moins avancé, « ohne » en dernier
    expect(st.stufen.map((x) => x.key)).toEqual(["akzeptiert", "unterschrieben", "versendet", "freigegeben", "korrektur", "ohne"]);
  });
  it("aucune étape lue (objet sans sids) : pas de champ", async () => {
    const M = await lade(MESS);
    expect(g5(M.ketteBerechnen(daten({ lnStufen: { fehler: true } }), W.faelle(), W.HEUTE))).not.toHaveProperty("stufen");
  });
  it("le détail premium dit les étapes et leur Quelle, sans nom ; les vues entières restent propres", async () => {
    const M = await lade(PREM);
    const st = g5(M.ketteBerechnen(daten({ lnStufen: stufen() }), W.faelle(), W.HEUTE)).stufen;
    const { LnStufen } = await import("../../kettePremium/KettePremium.jsx");
    const fmt = (x) => `${String(x).replace(".", ",")} h`;
    const t = text(r(h(LnStufen, { st, h: fmt })));
    expect(t).toMatch(/LN-Schritte/);
    expect(t).toMatch(/Rücklauf geprüft 160 h/);
    expect(t).toMatch(/Versendet, Rücklauf ausstehend 72 h/);
    expect(t).toMatch(/Quelle: LN-Dokumente \(Freigabe, Versand, Rücklauf, Prüfung\)/);
    expect(t).not.toMatch(/Mitarbeiter|fremd-sid|undefined|NaN/);
    for (const karte of [MESS, PREM]) {
      const N = await lade(karte);
      expect(text(ansicht(N, daten({ lnStufen: stufen() })))).not.toMatch(/fremd-sid|undefined|NaN/);
    }
  });
});

describe("③ la lecture", () => {
  const stand = async () => ({ wert: null });
  it("AUS : aucun appel ; AN : la période de la chaîne ; refus : pas de champ", async () => {
    await lade(WAHR);
    let L = await import("../../stundenKetteLaden.js");
    const rpc = vi.fn(async () => ({ data: stufen(), error: null }));
    let d = await L.wahrLesen("2026-12-07", W.HEUTE, { stand, rpc });
    expect(rpc).not.toHaveBeenCalled();
    expect("lnStufen" in d).toBe(false);
    await lade(MESS);
    L = await import("../../stundenKetteLaden.js");
    d = await L.wahrLesen("2026-12-07", W.HEUTE, { stand, rpc });
    expect(rpc).toHaveBeenCalledWith("zwilling_messung_ln_stufen", { p_von: "2026-11-30", p_bis: "2026-12-13" });
    expect(d.lnStufen.dokumente).toBe(6);
    d = await L.wahrLesen("2026-12-07", W.HEUTE, { stand, rpc: async () => ({ data: null, error: { code: "42501" } }) });
    expect("lnStufen" in d).toBe(false);
    d = await L.wahrLesen("2026-12-07", W.HEUTE, { stand, rpc: async () => { throw new Error("netz"); } });
    expect("lnStufen" in d).toBe(false);
  });
});
