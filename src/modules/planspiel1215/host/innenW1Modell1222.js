// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — L'ACCROCHE des lieux Baustelle(n), Wochenplan, Berichte, Mitarbeiter, Projekte et Sakra : la sortie
//  d'aujourd'hui (host/innen.js) reste ; clé planspiel:innen_modell_1222 AN, elle porte en plus `modell1222` (le bâtiment du lieu : pièces, objets,
//  portes, sortie, contenus d'aujourd'hui), la même forme que host/innenW3Modell1222.js. AUS, refus, autre lieu, échec : le modèle reçu lui-même.
//  Le Sakra n'avait pas d'intérieur (« kein Inneres ») : sous la clé, son élément « prof.sakra » s'ouvre avec ses vrais objets.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { innenModellAn, innenW1Quellen } from "./innenW1Lesen1222.js";
import { planStandQuellen } from "./planStand1222.js";   // C2-NICHT-GELESEN P11 (fix:planspiel_plan_stand_1222, AUS : le même objet)
import { uhrVon } from "../lesen/innen/modell1222/schichtZeit1223.js";
import { darfInnen, verweigert } from "../lesen/innen/_innen.js";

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

/** `modell` (la sortie d'aujourd'hui) avec `modell1222`, ou `modell` lui-même. */
export async function innenW1Modell1222(e, modell, quellen, { rechte = null, profil = null, heute = null, kw = null, selbst = null, an = schalterAn, lesen, darf, jetzt, planLesen, herkunftLesen, uhr } = {}) {
  const ort = e && e.domaene;
  if (!Object.prototype.hasOwnProperty.call(W1_MODELLE, ort) || !innenModellAn(an) || !modell || modell.verweigert === true) return modell;
  try {
    const [m, gelesen] = await Promise.all([W1_MODELLE[ort](), innenW1Quellen(ort, quellen, { rechte, profil, an, ...(lesen ? { lesen } : {}), ...(darf ? { darf } : {}), ...(jetzt ? { jetzt } : {}) }).then((b) => planStandQuellen(ort, b, { rechte, an, ...(planLesen ? { lesen: planLesen } : {}), ...(herkunftLesen ? { herkunftLesen } : {}) }))]);
    const M = m.modell({ gelesen, alt: ort === SAKRA_DOMAENE ? null : modell, heute, uhr: uhr === undefined ? uhrVon(heute) : uhr, kw, rechte, profil, selbst, ziel: e.ziel });
    if (M.verweigert) return modell;
    if (ort !== SAKRA_DOMAENE) return { ...modell, modell1222: M };
    const objekte = M.objekte.map((o) => ({ id: o.id, art: o.art, titel: o.name, zustand: o.zustand, zustandText: o.grund || ZU[o.zustand], stand: "nicht gelesen", werte: {}, innen: null }));
    return { ...modell, objekte, nichtGelesen: M.nichtGelesen.map((n) => ({ id: n, text: `${n}: nicht gelesen.` })), modell1222: M };
  } catch { return modell; }
}
