// ============================================================
//  VILLE-FRISTEN 22.12 (AU-8.2 ; depuis le 23.12 sans clé, décision COORD4 : c'est une correction) — LA FENÊTRE AU JOUR DU SERVEUR AVANT D'ÉCRIRE LE PLAN.
//  Mesuré dans l'app montée : un collègue passe la Schicht de 07:00 à 09:00, la carte le montre, nouveau Ja ; le geste écrit juste,
//  puis l'app enregistre sa fenêtre restée à 07:00 et défait le collègue. La carte promettait 09:00.
//  Donc : la semaine relue est d'abord posée dans la fenêtre, par updateWeek (la file de l'app voit « rien de neuf » et n'écrit pas).
//  Une saisie pas encore partie n'est jamais recouverte : on attend, puis on refuse.
// ============================================================
import { ART } from "../hand/_vertrag.js";
import { HandNein } from "../hand/form.js";

const PLAN_GESTEN = new Set([ART.ersatz, ART.besetzen]), RUNDEN = 60, SCHRITT_MS = 150;
const wocheDa = (p, tag) => ((p.fenster() || {}).weeks || []).find((x) => x && x.tag === tag) || null;
const tippt = async (p, tag) => (typeof p.tippt === "function" ? await p.tippt(tag) : false);
const gleich = (a, b) => JSON.stringify(a.blocks || null) === JSON.stringify(b.blocks || null);
async function warten(p, fertig) { for (let i = 0; i < RUNDEN; i += 1) { if (await fertig()) return true; await p.warten(SCHRITT_MS); } return false; }

export async function planFrisch(art, w, p) {
  const f = p.fenster(), tag = w && w.weekTag;
  if (!PLAN_GESTEN.has(art) || !tag || !f || typeof f.updateWeek !== "function" || !wocheDa(p, tag)) return;
  if (!(await warten(p, async () => !(await tippt(p, tag))))) throw new HandNein("Im Wochenplan wird gerade noch etwas gespeichert. Bitte gleich noch einmal.");
  const frisch = await p.woche(tag), alt = wocheDa(p, tag);
  if (!frisch || !Array.isArray(frisch.blocks) || !alt || gleich(alt, frisch)) return;
  if (await tippt(p, tag)) throw new HandNein("Im Wochenplan wird gerade noch etwas gespeichert. Bitte gleich noch einmal.");
  f.updateWeek(tag, (x) => { x.blocks = JSON.parse(JSON.stringify(frisch.blocks)); });
  if (!(await warten(p, async () => wocheDa(p, tag) !== alt && !(await tippt(p, tag))))) throw new HandNein("Der Plan auf diesem Gerät ist nicht der letzte Stand. Bitte neu laden.");
}

/** Avant de dire « schon gesendet » ou « noch zu senden » : l'écran d'un collègue peut être en retard sur le serveur. → true : la fenêtre montre la semaine du serveur ; false : pas sûr. Rien n'est écrit, et on n'attend pas une saisie en route. */
export async function planFrischJetzt(tag, p) {
  try { if (await tippt(p, tag)) return false; await planFrisch(ART.besetzen, { weekTag: tag }, p); return true; } catch (e) { console.warn("[hand] Plan", e && e.message); return false; }
}
