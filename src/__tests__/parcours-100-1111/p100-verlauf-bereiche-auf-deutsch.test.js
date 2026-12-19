// P100-05 — repris par rev-verlauf, vert (sans .rouge).
// ROUGE VOULU : le Verlauf affiche des domaines bruts (« plan », « stammdaten », « notifications », « smart » …) et sépare « plan » de « Einsatzplanung » dans le filtre Bereich — à verdir par la correction dans src/modules/verlauf/components/VerlaufView.jsx:60-75 (étiquettes sorties dans un module pur src/modules/verlauf/domaenen.js)
//
// PARCOURS 100 (11.11.2026, Administrator, Protokoll & Archiv › Verlauf,
// téléphone et bureau). Mesuré à l'écran local : les lignes « Mitteilungen
// gesendet » portent « • NOTIFICATIONS » et « Momentaufnahme der
// Aufgabenliste » « • SMART » — mot anglais / clé interne, sans icône —
// à côté de « 📎 DATEIEN » et « 🏠 UNTERKUNFT ». Le CSV sort la même clé brute
// dans la colonne « Bereich ». Cause : `DOMAENE_LABEL` (VerlaufView.jsx:60)
// connaît 20 domaines ; le code en ÉCRIT au moins 31 par `logEreignis`
// (recompté ici sur les sources). Le plus fréquent, `plan` (30 appels),
// n'a pas d'étiquette, alors que `planung` en a une : le filtre « Bereich »
// (VerlaufView.jsx:346, clés brutes) propose « Einsatzplanung » ET « plan »,
// et choisir « Einsatzplanung » cache les changements du Wochenplan.
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.join(process.cwd(), "src");
function dateien(dir, out = []) {
  for (const n of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, n.name);
    if (n.isDirectory()) { if (n.name !== "__tests__") dateien(p, out); }
    else if (/\.(js|jsx)$/.test(n.name)) out.push(p);
  }
  return out;
}
/** Les domaines que l'app ÉCRIT au Verlauf (appels directs `logEreignis({ domaene: "…" })`). */
const GESCHRIEBEN = [...new Set(dateien(SRC).flatMap((f) =>
  [...fs.readFileSync(f, "utf8").matchAll(/logEreignis\(\{ ?domaene: ?"([a-z_]+)"/g)].map((m) => m[1])))].sort();

// rev-verlauf : la porte pure existait déjà sous le nom `modules/verlauf/bereiche.js` (V1, P070-03) ;
// ce banc l'appelle sous les noms que le parcours attendait — mêmes assertions, aussi strict.
async function etiketten() {
  const b = await import("../../modules/verlauf/bereiche.js");
  return { verlaufDomaeneLabel: (d) => b.bereichName(d), verlaufDomaeneIcon: (d) => b.bereichIcon(d), ...b };
}

describe("P100-05 · chaque domaine du Verlauf a un nom allemand", () => {
  it("le recompte trouve bien les domaines écrits (garde du banc)", () => {
    expect(GESCHRIEBEN.length).toBeGreaterThan(25);
    for (const d of ["plan", "planung", "lohn", "stammdaten", "notifications"]) expect(GESCHRIEBEN).toContain(d);
  });
  it("une porte pure rend le nom d'un domaine", async () => {
    const m = await etiketten();
    expect(typeof m.verlaufDomaeneLabel, "src/modules/verlauf/bereiche.js#bereichName").toBe("function");
  });
  it("aucun domaine écrit ne s'affiche sous sa clé brute", async () => {
    const m = await etiketten();
    const label = typeof m.verlaufDomaeneLabel === "function" ? m.verlaufDomaeneLabel : (d) => d;
    const roh = [...GESCHRIEBEN, "smart"].filter((d) => { const l = String(label(d) || ""); return !l || l === d; });   // un nom allemand commence par une majuscule : « Material » n'est pas la clé « material »
    expect(roh, "domaines sans nom allemand").toEqual([]);
  });
  it("« plan » et « planung » se lisent sous le MÊME Bereich (le filtre ne coupe pas le Wochenplan en deux)", async () => {
    const m = await etiketten();
    const label = typeof m.verlaufDomaeneLabel === "function" ? m.verlaufDomaeneLabel : (d) => d;
    expect(label("plan")).toBe(label("planung"));
  });
  it("le filtre « Einsatzplanung » garde les lignes de plan ET de planung, la liste n'offre qu'une entrée", async () => {
    const m = await etiketten();
    const zeilen = [{ id: 1, domaene: "plan" }, { id: 2, domaene: "planung" }, { id: 3, domaene: "lohn" }];
    expect(m.bereichsAuswahl(zeilen.map((e) => e.domaene))).toEqual(["lohn", "planung"]);
    expect(m.bereichFiltern(zeilen, "planung").map((e) => e.id)).toEqual([1, 2]);
    expect(m.bereichFiltern(zeilen, "plan").map((e) => e.id)).toEqual([1, 2]);
    expect(m.bereichFiltern(zeilen, "").map((e) => e.id)).toEqual([1, 2, 3]);
  });
  it("chaque domaine écrit a aussi une icône (pas « • »)", async () => {
    const m = await etiketten();
    const ohne = GESCHRIEBEN.filter((d) => m.verlaufDomaeneIcon(d) === "•" && d !== "app");
    expect(ohne, "domaines sans icône").toEqual([]);
  });
});
