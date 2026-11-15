// ============================================================
//  P12 (train 40, couloir paie) — « Abgelegte Abrechnungen » : le groupement
//  des Lohnabrechnungen sort d'App.jsx dans une fonction PURE,
//  `lohnabrechnungenGruppen(lohn, mitarbeiter, suche)` (modules/lohn/lohnabrechnungen.js).
//  Source : m2/zero-p098-3-lohn-gruppe-1111 @a3f63c7349, RÉÉCRITE pour suivre à
//  l'identique le code d'App.jsx du gel 39 (056-1 / P098-3, l.13880–13926) :
//    · clé du groupe = `l.maId || l.name` ;
//    · titre ET filtre = le nom de la fiche Stammdaten (`m.id === clé`), sinon le nom porté
//      par la première fiche de paie, sinon la clé ;
//    · groupes triés par titre (localeCompare), fiches du mois le plus récent au plus ancien.
//  L'appel App.jsx reste (il viendra au 41 par une ligne remplacée). Monde inventé, aucun nom
//  de personne réel, aucun montant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnabrechnungenGruppen } from "../lohnabrechnungen.js";

// La logique EN LIGNE d'App.jsx (gel 39), recopiée telle quelle comme référence.
function ausAppJsx(lohn, mas, q) {
  const kopfName = (k, list) => (mas.find((m) => m.id === k) || {}).name || (list[0] && list[0].name) || k;
  const grouped = {}; lohn.forEach((l) => { const k = l.maId || l.name; (grouped[k] = grouped[k] || []).push(l); });
  const passt = (n) => !q || String(n || "").toLowerCase().includes(q.toLowerCase());
  return Object.entries(grouped).filter(([k, list]) => passt(kopfName(k, list)))
    .sort(([a, la], [b, lb]) => kopfName(a, la).localeCompare(kopfName(b, lb)))
    .map(([name, list]) => ({ key: name, titel: kopfName(name, list), liste: [...list].sort((a, b) => b.monat.localeCompare(a.monat)).map((l) => l.id) }));
}
const flach = (g) => g.map((x) => ({ key: x.key, titel: x.titel, liste: x.liste.map((l) => l.id) }));

const MAS = [{ id: "ma-a", name: "Anna Probe" }, { id: "ma-b", name: "Bert Beispiel" }, { id: "ma-c", name: "Cora Test" }];
const LOHN = [
  { id: "l1", maId: "ma-b", name: "ma-b", monat: "2026-09" },
  { id: "l2", maId: "ma-b", name: "ma-b", monat: "2026-10" },
  { id: "l3", maId: "ma-a", monat: "2026-10" },
  { id: "l4", name: "Dora Ohnefiche", monat: "2026-08" },          // sans maId : la clé est le nom porté
  { id: "l5", maId: "ma-x", name: "Ehem Kraft", monat: "2026-07" }, // maId inconnu des Stammdaten : repli sur le nom porté
  { id: "l6", maId: "ma-y", monat: "2026-06" },                     // ni fiche ni nom : la clé
];

describe("P12 · lohnabrechnungenGruppen", () => {
  it("la clé reste l'identifiant ; le titre est le NOM de la fiche Stammdaten", () => {
    const g = lohnabrechnungenGruppen(LOHN, MAS, "");
    const b = g.find((x) => x.key === "ma-b");
    expect(b.titel).toBe("Bert Beispiel");
    expect(b.liste.map((l) => l.id)).toEqual(["l2", "l1"]);   // le plus récent d'abord
  });
  it("la recherche par nom complet (avec l'espace) trouve la fiche", () => {
    expect(flach(lohnabrechnungenGruppen(LOHN, MAS, "Bert Beispiel")).map((x) => x.key)).toEqual(["ma-b"]);
    expect(flach(lohnabrechnungenGruppen(LOHN, MAS, "bert")).map((x) => x.key)).toEqual(["ma-b"]);
    expect(lohnabrechnungenGruppen(LOHN, MAS, "ma-b")).toEqual([]);   // l'identifiant n'est pas un nom
  });
  it("replis : nom porté par la fiche de paie, puis la clé", () => {
    const g = lohnabrechnungenGruppen(LOHN, MAS, "");
    expect(g.find((x) => x.key === "Dora Ohnefiche").titel).toBe("Dora Ohnefiche");
    expect(g.find((x) => x.key === "ma-x").titel).toBe("Ehem Kraft");
    expect(g.find((x) => x.key === "ma-y").titel).toBe("ma-y");
  });
  it("même résultat que la logique en ligne d'App.jsx, recherche vide ou non", () => {
    for (const q of ["", "a", "bert", "BEISPIEL", "ohne", "ma-y", "zzz", " "])
      expect(flach(lohnabrechnungenGruppen(LOHN, MAS, q)), JSON.stringify(q)).toEqual(ausAppJsx(LOHN, MAS, q));
  });
  it("pure : ni la liste ni ses fiches ne sont modifiées ; entrées vides tolérées", () => {
    const avant = JSON.stringify(LOHN);
    lohnabrechnungenGruppen(LOHN, MAS, "");
    expect(JSON.stringify(LOHN)).toBe(avant);
    expect(lohnabrechnungenGruppen([], MAS, "")).toEqual([]);
    expect(lohnabrechnungenGruppen(null, null, undefined)).toEqual([]);
  });
  it("App.jsx : soit la logique en ligne du gel 39 (train 40), soit l'appel de la fonction (train 41) — jamais les deux, jamais aucun", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("const kopfName=(k,list)=>(mas.find(m=>m.id===k)||{}).name||(list[0]&&list[0].name)||k;");   // le titre de l'en-tête, des deux côtés
    const enLigne = app.includes("lohn.forEach(l=>{const k=l.maId||l.name;(grouped[k]=grouped[k]||[]).push(l);});")
      && app.includes("Object.entries(grouped).filter(([k,list])=>passt(kopfName(k,list))).sort(([a,la],[b,lb])=>kopfName(a,la).localeCompare(kopfName(b,lb)))");
    const appel = app.includes("{lohn.length?lohnabrechnungenGruppen(lohn,mas,q).map(({key:name,liste:list})=>(")
      && app.includes('import { lohnabrechnungenGruppen } from "../modules/lohn/lohnabrechnungen.js";');
    expect(enLigne !== appel, `en ligne=${enLigne} appel=${appel}`).toBe(true);
  });
});
