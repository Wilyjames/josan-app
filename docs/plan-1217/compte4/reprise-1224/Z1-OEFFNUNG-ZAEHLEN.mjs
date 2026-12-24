// Z1 · 24.12.2026 — combien l'ouverture charge, par porte. Lecture seule : compte des caractères, n'écrit ni n'affiche aucune valeur, aucune adresse complète.
// À brancher dans l'outil de production qui ouvre déjà l'app avec le compte test (outils/handy/prod-tour.mjs) :
//   import { zaehlen } from "./Z1-OEFFNUNG-ZAEHLEN.mjs"; const fertig = zaehlen(page); await page.reload(); await page.waitForTimeout(12000); console.log(await fertig());
// Au banc, direction, 12 premières secondes : 5,3 Mo avant le train 26, 4,3 à 4,5 Mo après ; avec 272332d2b44 et le lot suivant, moins encore.
export function zaehlen(page) {
  const je = new Map(), offen = new Set();
  const hoeren = (r) => {
    const m = /\/rest\/v1\/(?:rpc\/)?([A-Za-z0-9_]+)/.exec(r.url()); if (!m || r.request().method() === "OPTIONS") return;
    const p = r.text().then((t) => { const z = je.get(m[1]) || { n: 0, ko: 0 }; z.n++; z.ko += t.length / 1024; je.set(m[1], z); }, () => {}).finally(() => offen.delete(p)); offen.add(p);
  };
  page.on("response", hoeren);
  return async () => {
    page.off("response", hoeren); await Promise.all([...offen]);
    const l = [...je].sort((a, b) => b[1].ko - a[1].ko), n = l.reduce((s, [, z]) => s + z.n, 0), mo = l.reduce((s, [, z]) => s + z.ko, 0) / 1024;
    return `${mo.toFixed(2)} Mo, ${n} demandes\n` + l.slice(0, 20).map(([k, z]) => `${String(Math.round(z.ko)).padStart(6)} Ko ${String(z.n).padStart(4)} × ${k}`).join("\n");
  };
}
