// ============================================================
//  PR-verw-c-03 (M2.p-verw-c, 11.11.2026) — banc du profil, VERT depuis m2/zero-pr-verw-c-03-1111 (M2.ouv-profils). Prio haute : fichier dédoublé.
//  Baustellen-Postfach › photos : B supprime la photo X du Kasten K1 PENDANT que A la déplace vers K2.
//
//  ① B « löschen » X (K1) : le geste écrit d'abord la corbeille (state:baustellenfotos_papierkorb), réussi.
//  ② Entre les deux écritures de B, A a déplacé X de K1 vers K2 (fotoVerschieben).
//  ③ L'écriture de state:baustellenfotos de B tombe en collision ; sSeriell rejoue le geste ; X n'est
//     plus dans K1 → `if (!weg) return S` : aucune erreur, et la corbeille écrite en ① n'est pas reprise.
//  Obtenu : X vivante dans K2 ET en corbeille de K1 (1 entrée fantôme) ; puis « Wiederherstellen »
//  passe (sa garde ne regarde que K1) → la même photo (même id) dans K1 ET K2 : 1 photo comptée 2 fois.
//  Attendu : corbeille vide après le rejeu (la photo vit dans K2), et jamais le même id dans deux Kästen.
//
//  Cause : src/modules/dateien/repository.js:470 (`if (!weg) return S;`) et :482-483 (deux sSet sur deux
//  clés, corbeille d'abord, sans reprise au rejeu). Restauration : :583 (garde limitée au Kasten d'origine).
//  À verdir : au rejeu sans `weg`, retirer de la corbeille l'entrée `id + baustelleKey` que CE geste vient
//  d'y poser (ou n'écrire la corbeille qu'après la liste) ; et dans fotoWiederherstellen, refuser si l'id
//  vit déjà dans N'IMPORTE QUEL Kasten (« Foto ist bereits im Dossier <Kasten> »), en retirant l'entrée fantôme.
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

describe("PR-verw-c-03 · photo supprimée pendant qu'un autre la déplace", () => {
  it("la corbeille ne garde pas d'entrée fantôme, et la restauration ne dédouble pas la photo", async () => {
    const repo = await lade();
    const X = { id: "foto-x", fileId: "x", name: "X.jpg", von: "A", ts: "2026-11-01T00:00:00Z" };
    tabelle.set(F, { value: JSON.stringify({ K1: [X], K2: [] }), version: 1 });
    tabelle.set(K, { value: "[]", version: 1 });
    let einmal = false;   // ② l'autre poste déplace X juste après l'écriture de la corbeille de B
    hook = async (key) => { if (key === K && !einmal) { einmal = true; fremd(F, () => ({ K1: [], K2: [{ ...X, herkunftKasten: "K1" }] })); } };
    await repo.fotoLoeschen("K1", "foto-x", "B", "", "falsches Foto").catch(() => {});
    hook = null;
    expect(lies(F).K2.map((f) => f.id), "témoin : la photo déplacée par A vit dans K2").toEqual(["foto-x"]);
    const fantome = lies(K).filter((e) => e.id === "foto-x").length;
    await repo.fotoWiederherstellen("K1", "foto-x", { wer: "B", grund: "zurück" }).catch(() => {});
    const orte = Object.entries(lies(F)).filter(([, l]) => l.some((f) => f.id === "foto-x")).map(([k]) => k);
    expect({ fantome, orte }, "mesuré aujourd'hui : fantome 1, orte [K1, K2]").toEqual({ fantome: 0, orte: ["K2"] });
  });
});
