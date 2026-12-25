// 25.12.2026 · ZWILLING-SMART-2 — la réponse de dossierMachbarkeit1225.js en une ligne, pour la ville. À part et léger : Smart et les boutons l'emportent sans le juge.
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), und = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`), einmal = (l) => [...new Set(l)];
const MITTEL = new Set(["fahrzeug", "unterkunft", "material"]);
/** Une ligne pour un écran qui ne montre pas les Schichten une à une (la ville) : le compte AVEC ses motifs, ou avec la source qui manque (Z4, essais 4 et 5 : « 2 gesperrt », sans un mot de plus). Le même motif de plusieurs Schichten : une fois, avec son plus grand nombre. PUR. */
export function machbarSatz(m) {
  if (!m) return ""; const l = Object.values(m.je || {}); if (l.length < 2) return txt(m.satz); const punkt = (t) => txt(t).replace(/\.$/, ""), teil = (a, wort, dazu) => { const x = l.filter((y) => y.antwort === a); if (!x.length) return ""; const d = dazu(x); return `${x.length} ${wort}${d.length ? `: ${und(d)}` : ""}`; };
  const gruende = (x) => { const je = new Map(); for (const g of x.flatMap((y) => L(y.gruende))) { const da = je.get(g.grund); if (!da || g.anzahl > da.anzahl) je.set(g.grund, g); } const alle = [...je.values()], mittel = alle.filter((g) => MITTEL.has(g.grund)), leute = alle.filter((g) => !MITTEL.has(g.grund)); return einmal([...leute.slice(0, 2), ...mittel].map((g) => punkt(g.text))).slice(0, 4); };
  const teile = [teil("gesperrt", "gesperrt", gruende), teil("ungeprueft", "nicht geprüft", (x) => { const q = einmal(x.flatMap((y) => L(y.quellen))); return q.length ? [`${und(q)} nicht gelesen`] : einmal(x.map((y) => punkt(y.satz)).filter(Boolean)).slice(0, 2); }), teil("bedingung", "mit Bedingung", () => []), teil("bereit", "bereit", () => [])].filter(Boolean);
  return teile.join(" · ");
}
