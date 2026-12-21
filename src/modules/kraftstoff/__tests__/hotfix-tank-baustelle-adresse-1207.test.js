// ============================================================
//  HOTFIX TANK · 07.12.2026 — propriétaire : « l'adresse ne marche pas
//  lorsqu'on met l'adresse du Baustelle ».
//
//  Rejoué : le MA tape une adresse introuvable dans « Ziel-Adresse », puis
//  clique « Adresse der Baustelle übernehmen ». Le clic quitte le champ
//  (onBlur → vérification de l'ANCIENNE saisie), puis pose l'adresse de la
//  Baustelle. Avant : la réponse tardive « nicht gefunden » de l'ancienne
//  saisie restait affichée sous l'adresse de la Baustelle, et celle-ci
//  n'était jamais vérifiée. Netz gemockt ; adresses de test inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lade = async (p) => { try { return await import(/* @vite-ignore */ p); } catch { return {}; } };
const SRC = readFileSync(fileURLToPath(new URL("../components/KraftstoffAnfrage.jsx", import.meta.url)), "utf8");

const EIGEN = "Falschweg 99, 00000 Nirgendwo";
const BAU = "Werkstr. 1, 67346 Speyer";

// un setState minimal : applique les mises à jour, garde l'état
const zustand = () => { let s = {}; const set = (f) => { s = typeof f === "function" ? f(s) : f; }; return { set, get: () => s }; };
// une vérification dont on choisit l'ordre des réponses
const verzoegert = () => {
  const offen = new Map();
  const pruefen = (adr) => new Promise((res) => offen.set(adr, res));
  return { pruefen, antworte: (adr, r) => offen.get(adr)(r) };
};
const blockiert = (r) => !!r && r.status === "unbekannt";

describe("HOTFIX TANK 07.12 — adresse de la Baustelle", () => {
  it("① le geste rejoué : l'ancienne saisie répond APRÈS le clic → le statut reste celui de la Baustelle", async () => {
    const { adressPruefer, zielUebernehmen } = await lade("../adressPruefung.js");
    expect(typeof adressPruefer, "adressPruefer fehlt").toBe("function");
    expect(typeof zielUebernehmen, "zielUebernehmen fehlt").toBe("function");
    const st = zustand(); const netz = verzoegert();
    const pruefer = adressPruefer({ pruefen: netz.pruefen, blockiert, setStatus: st.set });
    const entwurf = { zielAdresse: EIGEN, zielQuelle: "manuell" };
    const patch = vi.fn((p) => Object.assign(entwurf, p));
    const alt = pruefer.pruefen("ziel", EIGEN);   // onBlur du champ, au moment du clic
    zielUebernehmen({ patch, pruefer }, { zielAdresse: BAU, zielQuelle: "baustelle", zielBehalten: false });
    expect(patch).toHaveBeenCalledWith({ zielAdresse: BAU, zielQuelle: "baustelle", zielBehalten: false });
    expect(st.get().ziel, "la Baustelle est en cours de vérification").toBe("prueft");
    netz.antworte(BAU, { status: "geprueft" });
    netz.antworte(EIGEN, { status: "unbekannt" });   // la réponse tardive de l'ancienne saisie
    await alt; await new Promise((r) => setTimeout(r, 0));
    expect(st.get().ziel, "l'ancienne réponse « nicht gefunden » n'écrase pas la Baustelle").toBe("geprueft");
  });

  it("② une Baustelle introuvable est dite telle quelle (pas masquée)", async () => {
    const { adressPruefer, zielUebernehmen } = await lade("../adressPruefung.js");
    const st = zustand();
    const pruefer = adressPruefer({ pruefen: async () => ({ status: "unbekannt" }), blockiert, setStatus: st.set });
    zielUebernehmen({ patch: () => {}, pruefer }, { zielAdresse: "Musterbaustelle", zielQuelle: "baustelle" });
    await new Promise((r) => setTimeout(r, 0));
    expect(st.get().ziel).toBe("unbekannt");
  });

  it("③ taper après une vérification en cours l'annule ; source muette = « ungeprueft », vide = « leer »", async () => {
    const { adressPruefer } = await lade("../adressPruefung.js");
    const st = zustand(); const netz = verzoegert();
    const p = adressPruefer({ pruefen: netz.pruefen, blockiert, setStatus: st.set });
    const lauf = p.pruefen("ziel", EIGEN);
    p.zuruecksetzen("ziel");
    netz.antworte(EIGEN, { status: "unbekannt" }); await lauf;
    expect(st.get().ziel).toBe(null);
    const q = adressPruefer({ pruefen: async () => ({ status: "fehler" }), blockiert, setStatus: st.set });
    await q.pruefen("start", BAU); expect(st.get().start).toBe("ungeprueft");
    await q.pruefen("start", "  "); expect(st.get().start).toBe("leer");
  });

  it("④ l'écran : les QUATRE gestes qui posent l'arrivée passent par zielGeste", () => {
    expect(SRC).toMatch(/<ZielBehaltenHinweis[\s\S]{0,200}onUebernehmen=\{\(v\) => zielGeste\(\{ \.\.\.v, zielBehalten: false \}\)\}/);
    expect(SRC).toMatch(/onUebernehmen=\{\(a\) => zielGeste\(\{ zielAdresse: a, zielQuelle: ZIEL_QUELLE\.treffpunkt \}\)\}/);
    expect((SRC.match(/onUebernehmen=\{\(a\) => zielGeste\(\{ zielAdresse: a, zielQuelle: ZIEL_QUELLE\.manuell \}\)\}/g) || []).length).toBe(2);
    expect(SRC, "plus aucun geste qui pose l'arrivée sans revérifier").not.toMatch(/onUebernehmen=\{\([av]\) => patch\(\{[^}]*zielAdresse/);
    expect(SRC).not.toMatch(/onUebernehmen=\{\(v\) => patch\(\{ \.\.\.v/);
    expect(SRC, "feldPruefen passe par le pruefer (dernière vérification seule)").toMatch(/const feldPruefen = \(key, adresse\) => pruefer\.pruefen\(key, adresse\);/);
  });

  // ── LA CAUSE DU SIGNALEMENT : le NOM du chantier servi comme adresse ──
  it("⑤ Baustelle SANS adresse (ni Kasten ni carnet) : on ne propose plus le nom, que l'étape ② refusait", async () => {
    const { zielAdresseVon } = await lade("../hooks.js");
    const tp = await lade("../treffpunkt.js");
    const { schrittFehler } = await lade("../logic.js");
    const week = { blocks: { b1: { addr: "" } } };
    const e = { block: "b1", baustelle: "T12-C" };
    const schichtZiel = zielAdresseVon(week, e, { baustellenAdr: {} });
    expect(schichtZiel, "le hook rend le nom en dernier ressort (inchangé)").toBe("T12-C");
    expect(schrittFehler(2, { startAdresse: "Lindenweg 7, 31135 Hildesheim", zielAdresse: schichtZiel }),
      "le nom est refusé à l'étape ②").toMatch(/Ziel-Adresse/);
    const schicht = { schichtId: "s2", baustelle: "T12-C", tp: "", zielAdresse: schichtZiel };
    // au choix de la Schicht : champ vide (l'écran le dit), pas le nom
    expect(tp.zielBeiSchichtwahl({ schicht, entwurf: {} })).toEqual({ zielAdresse: "", zielQuelle: "baustelle" });
    // et le bouton « Adresse der Baustelle übernehmen » ne propose pas une impasse
    expect(tp.zielBehaltenVorschlag({ schichtId: "s2", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true }, schicht)).toBe(null);
  });

  it("⑥ adresse de Kasten incomplète (sans numéro/ville) : même règle ; adresse complète : à l'identique", async () => {
    const tp = await lade("../treffpunkt.js");
    const s = (z) => ({ schichtId: "s2", baustelle: "X", tp: "", zielAdresse: z });
    expect(tp.zielBeiSchichtwahl({ schicht: s("Mannheim Hauptbahnhof"), entwurf: {} }).zielAdresse).toBe("");
    expect(tp.zielBeiSchichtwahl({ schicht: s(BAU), entwurf: {} })).toEqual({ zielAdresse: BAU, zielQuelle: "baustelle" });
    expect(tp.zielBehaltenVorschlag({ schichtId: "s2", zielAdresse: EIGEN, zielQuelle: "manuell", zielBehalten: true }, s(BAU)))
      .toEqual({ zielAdresse: BAU, zielQuelle: "baustelle" });
    // un Treffpunkt-adresse passe toujours avant la Baustelle
    expect(tp.zielBeiSchichtwahl({ schicht: { ...s("T12-C"), tp: "Musterweg 5, 67346 Speyer" }, entwurf: {} }))
      .toEqual({ zielAdresse: "Musterweg 5, 67346 Speyer", zielQuelle: "treffpunkt" });
  });

  it("⑦ l'écran dit quand la Baustelle n'a pas d'adresse complète", () => {
    expect(SRC).toMatch(/data-anker="kraftstoff\.baustelle-ohne-adresse"/);
    expect(SRC).toMatch(/Für diese Baustelle ist keine vollständige Adresse hinterlegt/);
  });
});
