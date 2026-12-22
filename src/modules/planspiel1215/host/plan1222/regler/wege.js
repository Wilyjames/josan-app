// ============================================================
//  PLAN 1222 · REGLER — LE CHEMIN INVERSE : un but → tous les réglages qui agissent dessus, classés, et la meilleure combinaison.
//  N'écrit rien. Les heures viennent de reglerWirkung ; ce qui ne se calcule pas reste dans la liste, sans chiffre, à la fin.
//  Une Frist : on essaie des valeurs plus courtes. On garde la moins stricte qui fait remarquer au moins 80 % des heures (ou des
//  cas) que la plus stricte ferait remarquer. Une valeur qui dirait « zu spät » pour plus de la moitié des cas est écartée :
//  une alerte partout n'aide personne.
// ============================================================
import { GLIED, BED_ZIEL } from "./namen.js";
import { reglerWirkung } from "./wirkung.js";
import { profilName } from "./katalog.js";

const R1 = (x) => Math.round(x * 10) / 10;
const liste = (x) => (Array.isArray(x) ? x : []);
const fin = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

/** Les buts, l'écart le plus lourd d'abord ; un écart pas lu : à la fin, dit « nicht gelesen ». */
export function zieleListe({ stand = null } = {}) {
  const aus = [], g = liste(stand && stand.glieder), b = liste(stand && stand.bedingungen);
  const dazu = (id, ort, satz, m, wer) => { const a = m ? fin(m.abstandStunden) : null; aus.push({ id, ort, satz, profil: wer || null, profilText: wer ? profilName(wer) : "", abstandStunden: a, ...(a == null ? { nichtGelesen: (m && m.nichtGelesen) || "Wochenplan" } : {}) }); };
  for (const nr of [2, 3, 4, 5, 7]) { const x = g.find((y) => y.nr === nr); dazu(`ziel.g${nr}`, `g${nr}`, GLIED[nr].ziel, x && x.messung, x && x.profil); }
  for (const key of Object.keys(BED_ZIEL)) { const x = b.find((y) => y.key === key); dazu(`ziel.bed.${key}`, `bed.${key}`, BED_ZIEL[key], x && x.messung, x && x.profil); }
  return aus.map((x, i) => ({ x, i })).sort((p, q) => (q.x.abstandStunden ?? -Infinity) - (p.x.abstandStunden ?? -Infinity) || p.i - q.i).map((y) => y.x);
}

/** « So viele Tage VOR … » : plus grand = prévenu plus tôt. Partout ailleurs (« so lange darf … ») : plus petit = plus strict. */
export const vorher = (r) => !!r.frist && (r.frist.art === "vorwarnung" || r.frist.element === "plan_bestaetigt");
const strenger = (r) => { const h = fin(Number(r.heute.wert)), g = r.grenzen, s = g.schritt || 1; if (r.heute.wert == null || h == null) return [];
  if (vorher(r)) return [...new Set([h + s, h + 2 * s, Math.round((h * 1.5) / s) * s])].filter((w) => w > h && (g.max == null || w <= g.max)).sort((a, b) => a - b);
  return [...new Set([h - s, h - 2 * s, Math.round(h / 2 / s) * s])].filter((w) => w >= g.min && w >= s && w < h).sort((a, b) => b - a); };
const bemerkt = (w) => (w && w.berechenbar && w.stunden && w.stunden.sinn === "frueher_bemerkt" ? w.stunden.differenz : null);
const mehrFaelle = (w) => (w && w.berechenbar && w.faelle ? w.faelle.nachher.spaet - w.faelle.vorher.spaet : 0);
const zuViel = (w) => !!(w.faelle && w.faelle.nachher.spaet * 2 > w.faelle.nachher.anzahl);

async function fristWeg(r, o) {
  const versuche = [], wort = vorher(r) ? "Früher" : "Kürzer";
  for (const wert of strenger(r)) { const wirkung = await reglerWirkung(r, wert, o); if (!wirkung.berechenbar) return { regler: r, wert: null, wirkung, stunden: null }; versuche.push({ regler: r, wert, wirkung, stunden: bemerkt(wirkung) }); }
  const ok = versuche.filter((v) => !zuViel(v.wirkung) && ((v.stunden || 0) > 0 || mehrFaelle(v.wirkung) > 0));
  if (!ok.length) return versuche.length ? { ...versuche[0], wert: null, stunden: null, hinweis: versuche.some((v) => zuViel(v.wirkung)) ? `${wort} hilft nicht: Dann wäre mehr als die Hälfte der Fälle zu spät.` : `${wort} ändert nichts.` } : { regler: r, wert: null, wirkung: null, stunden: null, hinweis: `${wort} geht es nicht.` };
  const mass = (v) => (v.stunden != null ? v.stunden : mehrFaelle(v.wirkung)), beste = Math.max(...ok.map(mass));
  return ok.find((v) => mass(v) >= beste * 0.8);
}

/** → { ziel, wege, beste } ; beste null : rien ne se calcule, on le dit (aucune combinaison inventée). */
export async function wegeZumZiel(zielId, { katalog, quellen = {}, stand = null, porten = {}, jetzt } = {}) {
  const ziel = zieleListe({ stand }).find((z) => z.id === zielId);
  if (!ziel || !katalog) return { ziel: ziel || null, wege: [], beste: null };
  const o = { quellen, stand, porten, ...(jetzt ? { jetzt } : {}) };
  const alle = katalog.regler.filter((r) => !r.fest && r.wirktAuf.includes(ziel.ort) && !(r.art === "frist" && r.frist.portee !== "firma"));
  const wege = await Promise.all(alle.map(async (r) => {
    if (r.art === "frist") return fristWeg(r, o);
    if (!r.empfohlen) return { regler: r, wert: null, wirkung: null, stunden: null };
    return { regler: r, wert: r.empfohlen.wert, wirkung: await reglerWirkung(r, r.empfohlen.wert, o), stunden: null };
  }));
  const punkt = (w) => (w.stunden > 0 ? 0 : w.wert != null && mehrFaelle(w.wirkung) > 0 ? 1 : w.wert != null && w.wirkung && w.wirkung.berechenbar ? 2 : w.wert != null ? 3 : 4);
  const s = wege.map((w, i) => ({ w, i })).sort((a, b) => punkt(a.w) - punkt(b.w) || (b.w.stunden || 0) - (a.w.stunden || 0) || mehrFaelle(b.w.wirkung) - mehrFaelle(a.w.wirkung) || a.w.regler.rang - b.w.regler.rang || a.i - b.i).map((x) => x.w);
  return { ziel, wege: s, beste: besteKombination(s) };
}

/** La combinaison : les réglages qui font vraiment remarquer plus tôt (3 au plus) et que ce compte peut poser. */
function besteKombination(wege) {
  const gut = wege.filter((w) => w.wert != null && w.regler.darf.ja && (w.stunden > 0 || mehrFaelle(w.wirkung) > 0)).slice(0, 3);
  if (!gut.length) return null;
  const mit = gut.filter((w) => w.stunden > 0);
  // Une même Schicht peut être en retard à deux endroits : la somme la compterait deux fois. On ne promet donc que le plus grand.
  const stunden = mit.length ? R1(Math.max(...mit.map((w) => w.stunden))) : null, namen = gut.map((w) => `„${w.regler.name}“`).join(" und ");
  return { schritte: gut.map((w) => ({ reglerId: w.regler.id, wert: w.wert })), stunden, mindestens: mit.length > 1,
    satz: stunden != null ? `${namen}: ${mit.length > 1 ? "mindestens " : ""}${String(stunden).replace(".", ",")} Std. in vier Wochen früher bemerkt.` : `${namen}: mehr Fälle früher bemerkt. Stunden: nicht berechenbar.` };
}
