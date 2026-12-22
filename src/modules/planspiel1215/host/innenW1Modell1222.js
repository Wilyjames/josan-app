// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — L'ACCROCHE des lieux Baustelle(n), Wochenplan, Berichte, Mitarbeiter, Projekte et Sakra : la sortie
//  d'aujourd'hui (host/innen.js) reste ; clé planspiel:innen_modell_1222 AN, elle porte en plus `modell1222` (le bâtiment du lieu : pièces, objets,
//  portes, sortie, contenus d'aujourd'hui), la même forme que host/innenW3Modell1222.js. AUS, refus, autre lieu, échec : le modèle reçu lui-même.
//  Le Sakra n'avait pas d'intérieur (« kein Inneres ») : sous la clé, son élément « prof.sakra » s'ouvre avec ses vrais objets.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { innenModellAn, innenW1Quellen } from "./innenW1Lesen1222.js";
import { darfInnen, verweigert } from "../lesen/innen/_innen.js";
import { nachbarn, ortSchluessel } from "../lesen/innen/modell1222/register.js";

export const SAKRA_DOMAENE = "sakra", SAKRA_ELEMENT = "prof.sakra";
export const W1_MODELLE = Object.freeze({
  baustelle: () => import("../lesen/innen/modell1222/domaenen/baustelle.js"), berichte: () => import("../lesen/innen/modell1222/domaenen/berichte.js"),
  mitarbeiter: () => import("../lesen/innen/modell1222/domaenen/mitarbeiter.js"), projekte: () => import("../lesen/innen/modell1222/domaenen/projekte.js"),
  sakra: () => import("../lesen/innen/modell1222/domaenen/sakra.js"), wochenplan: () => import("../lesen/innen/modell1222/domaenen/wochenplan.js"),
});
const ZU = { ok: "steht", offen: "offen", blockiert: "blockiert", ohne: "nicht gelesen" };

/** Le squelette de l'intérieur du Sakra dans la forme d'aujourd'hui ; ses objets viennent du modèle (innenW1Modell1222). */
export function sakraInnen(_quellen, { rechte = null } = {}) {
  if (!darfInnen(rechte, ["plan", "ln"])) return verweigert(SAKRA_DOMAENE);
  return { domaene: SAKRA_DOMAENE, titel: "Sakra vor Ort", stand: {}, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [] };
}

/** Le nom du bâtiment et ses portes vers la ville : le registre du socle, sinon les voisins que le modèle nomme. */
export function bauOrt1222(e, modell) {
  const M = modell.modell1222, R = nachbarn(e.domaene, e.ziel), tor = (v) => (v && v.domaene && v.name ? { titel: v.name, ziel: v.domaene.includes("/") ? v.domaene.replace("/", ":") : `innen:${v.domaene}` } : null);
  const eine = e.ziel && (e.domaene === "baustelle" || e.domaene === "mitarbeiter");
  return { schluessel: `${ortSchluessel(e.domaene, e.ziel)}${eine ? `:${e.ziel}` : ""}`, titel: M.titel || modell.titel || "Innenraum", von: R.von || tor(M.eingang), nach: R.nach || tor(M.ausgang) };
}

/** `modell` (la sortie d'aujourd'hui) avec `modell1222`, ou `modell` lui-même. */
export async function innenW1Modell1222(e, modell, quellen, { rechte = null, profil = null, heute = null, kw = null, selbst = null, an = schalterAn, lesen, darf, jetzt } = {}) {
  const ort = e && e.domaene;
  if (!Object.prototype.hasOwnProperty.call(W1_MODELLE, ort) || !innenModellAn(an) || !modell || modell.verweigert === true) return modell;
  try {
    const [m, gelesen] = await Promise.all([W1_MODELLE[ort](), innenW1Quellen(ort, quellen, { rechte, profil, an, ...(lesen ? { lesen } : {}), ...(darf ? { darf } : {}), ...(jetzt ? { jetzt } : {}) })]);
    const M = m.modell({ gelesen, alt: ort === SAKRA_DOMAENE ? null : modell, heute, kw, rechte, profil, selbst, ziel: e.ziel });
    if (M.verweigert) return modell;
    if (ort !== SAKRA_DOMAENE) return { ...modell, modell1222: M };
    const objekte = M.objekte.map((o) => ({ id: o.id, art: o.art, titel: o.name, zustand: o.zustand, zustandText: o.grund || ZU[o.zustand], stand: "nicht gelesen", werte: {}, innen: null }));
    return { ...modell, objekte, nichtGelesen: M.nichtGelesen.map((n) => ({ id: n, text: `${n}: nicht gelesen.` })), modell1222: M };
  } catch { return modell; }
}
