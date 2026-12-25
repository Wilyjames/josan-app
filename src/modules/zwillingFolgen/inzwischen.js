// ============================================================
//  25.12.2026 · ZWILLING-SMART-4 (défaut vu par Z4, ordre de COORD) — « INZWISCHEN ». L'appui n'a rien écrit : quelqu'un a-t-il changé le plan entre-temps ?
//  Avant : « Die App findet dafür keinen eindeutigen Platz im Wochenplan. », le même bouton restait, rien ne se recalculait. Maintenant : le plan se relit au serveur, l'écran suit,
//  la phrase dit qui tient la place, et la solution suivante est prête sur le bouton (un appui). Rien n'a changé dans le plan : la raison d'origine reste, rien n'est inventé.
// ============================================================
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim(), klein = (x) => txt(x).toLowerCase().replace(/\s+/g, " ");
const namen = (l) => (l.length < 2 ? l[0] || "" : l.length < 4 ? `${l.slice(0, -1).join(", ")} und ${l.at(-1)}` : `${l[0]} und ${l.length - 1} weitere`);
export const VOLL = "Alle Zeilen dieser Schicht sind jetzt besetzt.";
/** Le moteur peut encore chercher quelqu'un (une personne écrite à la main, sans fiche) alors qu'aucune ligne n'est libre : le bouton referait la même erreur. */
const ohneZeile = (x) => (x && x.voll && L(x.wege).length ? { ...x, wege: [], grund: VOLL } : x);
const flach = (da) => JSON.stringify(Object.entries(da || {}).map(([k, l]) => [k, L(l).map(klein).sort()]).sort((a, b) => (a[0] < b[0] ? -1 : 1)));

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], tagWort = (iso) => `${TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()]}. ${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
/** Où quelqu'un est venu : la ligne peut avoir quitté l'écran quand on lit la phrase, « dort » ne désignerait plus rien. Un seul chantier, un seul jour : nommés ; sinon « dort ». */
const woWort = (wo, ids) => { const l = ids.map((id) => (wo || {})[id]).filter(Boolean), b = new Set(l.map((x) => x[0])), t = new Set(l.map((x) => x[1])); return l.length !== ids.length || b.size !== 1 ? "dort" : `${t.size === 1 && l[0][1] ? `am ${tagWort(l[0][1])} ` : ""}in ${l[0][0]}`; };
/** Avant et après, une chose : { da: { [schichtId]: [noms] }, wege, grund }. → la phrase, ou "" : rien n'a bougé dans le plan. PUR. */
export function inzwischenSatz(vor, nach) {
  if (!vor || !vor.da || !nach || !nach.da || flach(vor.da) === flach(nach.da)) return "";
  const je = Object.entries(nach.da).map(([id, l]) => { const alt = new Set(L(vor.da[id]).map(klein)); return [id, L(l).filter((n) => !alt.has(klein(n)))]; }).filter(([, l]) => l.length), neu = [...new Set(je.flatMap(([, l]) => l))], w = L(nach.wege)[0], ort = woWort(nach.wo, je.map(([id]) => id));
  const wer = neu.length ? `Inzwischen ${neu.length === 1 ? "ist" : "sind"} ${namen(neu)} ${ort} eingeteilt.` : "Der Plan hat sich inzwischen geändert.";
  const jetzt = w ? `${namen(L(w.namen))} ${L(w.namen).length === 1 ? "ist" : "sind"} frei, ein Druck genügt.` : txt(nach.grund).replace(/^Hier /, "Dort ") || "Es ist noch nicht gerechnet.";
  return `${wer} Es wurde nichts überschrieben. Neu gerechnet: ${jetzt}`;
}

/** L'app vient de relire ces semaines et le plan n'est plus le même : elle le dit dans la maison (la sonnette de la base a pu manquer). La ville l'entend (planspielFassung/host/horchen.js) et recalcule ses lignes tout de suite. */
export const GELESEN = "josan:plan-gelesen";
const sagen = (wochen) => { try { window.dispatchEvent(new CustomEvent(GELESEN, { detail: { keys: wochen.map((t) => `plan:week:${t}`) } })); } catch { /* sans fenêtre : personne n'écoute */ } };
const WARTEN_MS = 4000;
/** Le plan relu au serveur, puis dans l'écran ; l'état de l'app suit en quelques instants, jamais plus de 4 secondes d'attente. */
async function hausLesen(wochen) {
  const [{ zustandNeuLesen }, { planungRepository }, AS, { wocheEntpacken }, { wocheBild }] = await Promise.all([import("../../lib/leseFehler.js"), import("../../data/repositories/planung.js"), import("../v2/anschluss/appStand.js"), import("../v2/ziel/lesen/wocheEntpacken.js"), import("../zielPlan1224/uebernehmen.js")]);
  const soll = new Map(); for (const tag of wochen) { const w = await planungRepository.readWeek(tag, { basis: false }).catch(() => null); if (w) soll.set(tag, wocheBild(w)); }
  await zustandNeuLesen(wochen.map((t) => `plan:week:${t}`));
  const gleich = () => { const s = AS.appStand(); return [...soll].every(([tag, bild]) => { const w = L(s && s.weeks).find((x) => x && txt(x.tag) === tag); return !w || wocheBild(wocheEntpacken(w)) === bild; }); };
  for (const bis = Date.now() + WARTEN_MS; Date.now() < bis && !gleich();) await new Promise((ok) => setTimeout(ok, 150));
}
/**
 * @param nicht [[ding.id, raison]] ; vor : ce que les boutons savaient ({ [ding.id]: { da, wege, grund } }) ; rechnen() → { je } | null : le calcul refait, sans mémoire
 * @returns { nicht, je } | null   null : rien n'a bougé, ou pas relu : la raison d'origine vaut
 */
export async function inzwischen({ nicht, vor, rechnen, lesen = hausLesen }) {
  try {
    const wochen = [...new Set(nicht.flatMap(([id]) => Object.keys((vor[id] && vor[id].da) || {})).map((s) => s.split("|")[0]))]; if (!wochen.length) return null;
    await lesen(wochen); const r0 = await rechnen(); if (!r0) return null; const r = { je: Object.fromEntries(Object.entries(r0.je).map(([id, x]) => [id, vor[id] && inzwischenSatz(vor[id], x) ? ohneZeile(x) : x])) }; let anders = false;
    const neu = nicht.map(([id, grund]) => { const s = inzwischenSatz(vor[id], r.je[id]); if (s) anders = true; return [id, s || grund]; }); if (anders) sagen(wochen); return anders ? { nicht: neu, je: r.je } : null;
  } catch (e) { console.warn("[ersatz] nicht neu gerechnet", e && e.message); return null; }
}
