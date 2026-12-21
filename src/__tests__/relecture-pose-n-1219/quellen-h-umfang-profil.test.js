// ============================================================
//  C2-RELECTURE-POSE-N (F49) — candidat QUELLEN H @1b718d10dc (src/modules/v2/ansicht/umfang/LageUmfang.jsx useLageUmfang).
//  BUG : le choix « Umfang » est lu du stockage UNE SEULE FOIS, par l'initialiseur de useState, au premier rendu. Si le
//  profil change pendant la vie de la Lage (lecteur pas encore posé → profil connu ; ou un autre profil dans le même
//  onglet), le choix mémorisé du nouveau profil n'est jamais relu : la Lage montre « alle Baustellen » au lieu de son choix,
//  ou le choix du profil PRÉCÉDENT, et un clic l'écrit alors sous la clé du nouveau profil. « mémorisé par profil » (10.2)
//  n'est pas tenu.
//  Le banc fait tourner le hook avec un useState fidèle à React (l'initialiseur ne vaut qu'au premier rendu ; l'état reste
//  d'un rendu à l'autre), sans DOM.
//  CORRIGÉ (fenêtre DOSSIER, 18.12) : les deux bancs du bug sont des `it` verts, sur le fichier de l'arbre ; + un clic écrit
//  sous la clé du profil courant.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, vi } from "vitest";

const IT = it;   // CORRIGÉ dans LageUmfang.jsx (fenêtre DOSSIER, 18.12) : it.fails → it ; le banc lit le fichier de L'ARBRE
// un useState comme React : un emplacement par appel, l'initialiseur seulement au premier rendu
const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => ({ ...(await orig()), useState: (init) => {
  const k = H.i++;
  if (!(k in H.slots)) H.slots[k] = typeof init === "function" ? init() : init;
  return [H.slots[k], (v) => { H.slots[k] = typeof v === "function" ? v(H.slots[k]) : v; }];
} }));
const montieren = () => { H.slots = []; H.i = 0; };
const rendern = (f) => { H.i = 0; return f(); };

let U;
beforeAll(async () => {
  U = await import("../../modules/v2/ansicht/umfang/LageUmfang.jsx");
}, 120_000);

const speicher = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
const SICHTBAR = ["A", "B", "C"];

describe("QUELLEN H · useLageUmfang · le choix suit le profil", () => {
  it("le décor : monté avec le profil, le choix mémorisé est lu", () => {
    const s = speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: ["A"] }) });
    montieren();
    const u = rendern(() => U.useLageUmfang("chefin", SICHTBAR, { an: () => true, speicher: () => s }));
    expect([u.an, u.wirksam.alle, u.wirksam.orte]).toEqual([true, false, ["A"]]);
  });
  IT("profil d'abord inconnu, puis connu : le choix mémorisé de ce profil doit être lu", () => {
    const s = speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: ["A"] }) });
    montieren();
    expect(rendern(() => U.useLageUmfang(null, SICHTBAR, { an: () => true, speicher: () => s }))).toEqual({ an: false });
    const u = rendern(() => U.useLageUmfang("chefin", SICHTBAR, { an: () => true, speicher: () => s }));
    expect(u.wirksam.orte).toEqual(["A"]);   // candidat : [] (« alle Baustellen »)
  });
  IT("changement de profil : le choix du profil précédent ne doit ni s'afficher ni s'écrire sous la clé du nouveau", () => {
    const s = speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: ["A"] }), "v2:lage_umfang_1218:teamleiter": JSON.stringify({ orte: ["B"] }) });
    montieren();
    rendern(() => U.useLageUmfang("chefin", SICHTBAR, { an: () => true, speicher: () => s }));
    const u = rendern(() => U.useLageUmfang("teamleiter", SICHTBAR, { an: () => true, speicher: () => s }));
    expect(u.wirksam.orte).toEqual(["B"]);   // candidat : ["A"], le choix de chefin
  });
  it("après le changement de profil, un clic écrit sous la clé du NOUVEAU profil seulement", () => {
    const s = speicher({ "v2:lage_umfang_1218:chefin": JSON.stringify({ orte: ["A"] }), "v2:lage_umfang_1218:teamleiter": JSON.stringify({ orte: ["B"] }) });
    montieren();
    rendern(() => U.useLageUmfang("chefin", SICHTBAR, { an: () => true, speicher: () => s }));
    const u = rendern(() => U.useLageUmfang("teamleiter", SICHTBAR, { an: () => true, speicher: () => s }));
    u.setzen(["C"]);
    expect(rendern(() => U.useLageUmfang("teamleiter", SICHTBAR, { an: () => true, speicher: () => s })).wirksam.orte).toEqual(["C"]);
    expect(s.getItem("v2:lage_umfang_1218:chefin")).toBe(JSON.stringify({ orte: ["A"] }));
  });
  it("clé AUS : { an: false }, rien lu", () => {
    const s = speicher(); const lies = vi.spyOn(s, "getItem");
    montieren();
    expect(rendern(() => U.useLageUmfang("chefin", SICHTBAR, { an: () => false, speicher: () => s }))).toEqual({ an: false });
    expect(lies).not.toHaveBeenCalled();
  });
});
