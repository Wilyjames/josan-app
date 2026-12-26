// ============================================================
//  PLANSPIEL-FASSUNG · JOSAN ANTWORTET IN DER STADT — la réponse (compte 2, C2-ANTWORTEN, ligne 15, 23.12.2026).
//  Le cerveau est celui du compte 4 (../josan/ : frage, antwort, rechenwerk), repris tel quel. Ici seulement : LA lecture que la page montre déjà (host/buehne.js),
//  au lieu d'une deuxième lecture de 6 à 11 s ; et la source avec son heure. « Was liegt bei mir? » reste à l'assistant (la liste commune n'est pas dans la ville).
// ============================================================
import { frageLesen } from "../josan/frage.js";
import { antwortAus } from "../josan/antwort.js";
import { FRAGEN } from "../josan/zahlen.js";
import { mitOffen } from "../josan/offen1226.js";
import { formen } from "./vertrag.js";
import { stadtSprechenAn } from "../stadtSprechen/schalter.js";
import { lesenMit } from "../stadtSprechen/frage.js";
import { schirmVonSelbst } from "../../../lib/assistent/antwortZuerst1225.js"; import { motorNamenAn, motorFrage, motorAntwort } from "../josan/motorNamen1225.js";

const L = (x) => (Array.isArray(x) ? x : []), berlin = (ms) => new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const auf = async (t, entpacken) => { if (typeof t !== "string") return t || null; try { return JSON.parse(/^\s*\{/.test(t) ? t : await entpacken(t)); } catch { return null; } };

/** La lecture à l'écran → les blocs que Josan lit. Une seule fois par lecture : les textes pèsent des mégaoctets. */
export function bloeckeNeu({ entpacken = async (t) => (await import("../host/letzte.js")).entpacken(t) } = {}) {
  let von = null, b = null;
  return async (stand, k) => {
    if (!stand || !stand.d1) return null;
    if (von !== stand || !b || b.k !== k) {
      const [D1, D2, d3] = await Promise.all([auf(stand.d1, entpacken), auf(stand.d2, entpacken), auf(stand.d3, entpacken)]), g = typeof stand.gelesen === "number" ? stand.gelesen : Date.parse(stand.gelesen), x = d3 || {};
      b = { D1, D2, kern: x.kern && !x.kern.ohne ? x.kern : null, ged: x.ged || null, entschieden: x.entschieden || null, liste: L(x.profil && x.profil.liste), k, gelesen: Number.isFinite(g) ? g : null, nichtGelesen: L(stand.nichtGelesen), quelle: stand.quelle }; von = stand;
    }
    return b;
  };
}
/** Ce que ce profil ne lit pas et qui agrandirait le nombre : la même réserve que la tête de la ville (D2.kz, direkt/kopf/rechnen.js). */
function reserve(q, b) {
  const ng = q.art === "zahl" && q.id === "stunden_gefahr" ? L(((b.D2 || {}).kz || {}).luecke && b.D2.kz.luecke.ng) : [];
  return ng.length ? [`Mindestens: ${ng.map((x) => x.name).join(", ")} nicht gelesen. Es kann mehr sein.`] : [];
}
/**
 * @param frage { text, fall } (vertrag.js#frageRein) ; `b` : les blocs ; `rechne` : (f) => la question au fichier de calcul de la ville
 * @returns ANTWORT (vertrag.js), ou null : l'assistant répond.
 */
export async function stadtAntwort({ text, fall = null }, b, rechne, { jetzt = Date.now } = {}) {
  const mo = motorNamenAn() ? motorFrage(text) : null; if (mo) { const z = formen(motorAntwort(mo), { quelle: { art: "motor" }, gelesen: (b && b.gelesen) || null }); if (z && mo.art === "auf") z.zeig = { motor: mo.nr }; return z; }   // « Öffne die Fristenvorschau » : la ville y va elle-même
  const echt0 = berlin(jetzt()), q = lesenMit(frageLesen, stadtSprechenAn, () => (b && b.kern && b.kern.heute) || echt0)(text); if (!q || q.art === "liegt" || q.art === "genehmigen" || q.nurOffen || !b || !b.D1) return null;
  b = await mitOffen(q, b, rechne);
  const echt = berlin(jetzt()), f = await (q.art === 'gefahr' ? (await import('../stadtSprechen/antwort.js')).gefahrAntwort : antwortAus)(q.art === 'wenn' ? { satz: text, ...q } : q, b, rechne, { heute: (b.kern && b.kern.heute) || echt, echt, fallOffen: fall }); if (!f) return null;
  const g = L(f.gesten).map((x) => x && x.ziel).find((z) => z && z.haus), haus = g ? g.haus : (q.id && FRAGEN[q.id] && FRAGEN[q.id].haus) || null;
  const quelle = q.art === "zahl" ? { art: "zahl", ...(haus ? { haus } : {}), ...(g && g.raum ? { raum: g.raum } : {}) } : { art: q.art };
  const dazu = reserve(q, b), z = formen(f, { quelle, gelesen: b.gelesen, alt: b.quelle === "letzte", dazu });
  // la réserve est dans la phrase elle-même : une somme partielle ne se lit jamais comme une somme entière
  if (z && dazu.length) z.titel = /^In Gefahr/.test(z.titel) ? z.titel.replace(/^In Gefahr/, "Mindestens in Gefahr") : "Gelesen ist nur ein Teil. " + z.titel;
  // MIT DER STADT SPRECHEN (T1) : « zeig mir » → la page va elle-même au cas ou à la maison ; la forme est celle d'un bouton ({ fall } | { haus })
  if (z && f.zeig && (typeof f.zeig.fall === "string" || typeof f.zeig.haus === "string")) z.zeig = f.zeig.fall ? { fall: f.zeig.fall } : { haus: f.zeig.haus };
  // « Was wäre, wenn … fehlt? » EST la demande de jouer : la ville pose la panne elle-même dans « Was wäre wenn? » (une simulation, rien n'est écrit). Clé éteinte : le bouton d'hier, rien de plus.
  const aus = q.art === "wenn" && stadtSprechenAn() ? L(z && z.knoepfe).map((k) => k.ziel && k.ziel.ausfall).find(Boolean) : null; if (aus) z.zeig = { ausfall: { wie: aus.wie, name: aus.name } };
  if (z && z.zeig && !/(?:^|\s)zeig/iu.test(text) && !schirmVonSelbst(text)) delete z.zeig;   // Chef 25.12 : auf eine Frage geht die Stadt nirgends von selbst hin ; der Knopf steht unter der Antwort
  return z;
}
