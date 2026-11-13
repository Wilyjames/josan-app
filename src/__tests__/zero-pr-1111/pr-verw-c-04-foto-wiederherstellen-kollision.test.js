// ============================================================
//  PR-verw-c-04 (M2.p-verw-c, 11.11.2026) — banc du profil, VERT depuis m2/zero-pr-verw-c-04-1111 (M2.ouv-profils).
//  Baustellen-Postfach › Papierkorb des photos : B restaure X pendant qu'un autre supprime une AUTRE photo.
//
//  ① B « Wiederherstellen » X : écrit state:baustellenfotos (X revient dans K1), réussi.
//  ② Entre les deux écritures, un autre poste supprime une photo Y d'un autre Kasten (la corbeille est UNE liste).
//  ③ L'écriture de la corbeille de B tombe en collision ; le geste est rejoué ; la garde lève
//     « Foto ist bereits im Dossier » (ce n'est pas une collision : plus d'essai).
//  Obtenu : erreur affichée pour un geste réussi ; X au dossier ET encore en corbeille ; chaque nouveau
//  clic relève la même erreur (l'entrée de corbeille ne part plus jamais).
//  Attendu : pas d'erreur, X au dossier, X sortie de la corbeille.
//
//  Cause : src/modules/dateien/repository.js:583 (`throw new Error("Foto ist bereits im Dossier")`) et
//  :588-590 (deux sSet sur deux clés). À verdir : si la photo est déjà au dossier ET encore en corbeille,
//  finir le geste (retirer l'entrée de corbeille, tracer) au lieu de lever.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

let tabelle, alt, hook;
function serveur() {
  return {
    async get(key) { const r = tabelle.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value, erw) {
      const r = tabelle.get(key);
      if (erw && erw.v != null && erw.da && (!r || r.version !== erw.v)) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
      const v = (r ? r.version : 0) + 1; tabelle.set(key, { value, version: v });
      if (hook) await hook(key);
      return { version: v };
    },
  };
}
const lies = (k) => JSON.parse(tabelle.get(k).value);
const fremd = (k, fn) => { const r = tabelle.get(k); tabelle.set(k, { value: JSON.stringify(fn(JSON.parse(r.value))), version: r.version + 1 }); };
const F = "state:baustellenfotos", K = "state:baustellenfotos_papierkorb";
beforeEach(() => { tabelle = new Map(); alt = globalThis.window; hook = null; globalThis.window = { storage: serveur() }; });
afterEach(() => { globalThis.window = alt; });
async function lade() {
  const s = await import("../../lib/storage.js"); s.setDemo(false);
  return (await import("../../modules/dateien/repository.js")).dateienRepository;
}

describe("PR-verw-c-04 · restauration d'une photo pendant qu'un autre remplit la corbeille", () => {
  it("le geste réussit sans erreur et la photo quitte la corbeille", async () => {
    const repo = await lade();
    const X = { id: "foto-x", fileId: "x", name: "X.jpg", von: "A", ts: "2026-11-01T00:00:00Z", baustelleKey: "K1", geloescht: true };
    tabelle.set(F, { value: JSON.stringify({ K1: [] }), version: 1 });
    tabelle.set(K, { value: JSON.stringify([X]), version: 1 });
    let einmal = false;   // ② l'autre poste met Y à la corbeille juste après la première écriture de B
    hook = async (key) => { if (key === F && !einmal) { einmal = true; fremd(K, (l) => [...l, { id: "foto-y", baustelleKey: "K9", geloescht: true }]); } };
    let fehler = null;
    try { await repo.fotoWiederherstellen("K1", "foto-x", { wer: "B", grund: "zurück" }); } catch (e) { fehler = e; }
    hook = null;
    expect(lies(F).K1.map((f) => f.id), "témoin : la photo est revenue au dossier").toEqual(["foto-x"]);
    expect({ fehler: fehler ? fehler.message : null, nochImKorb: lies(K).some((e) => e.id === "foto-x") },
      "mesuré aujourd'hui : « Foto ist bereits im Dossier », encore en corbeille").toEqual({ fehler: null, nochImKorb: false });
  });
});
