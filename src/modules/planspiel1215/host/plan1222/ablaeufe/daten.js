// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE LIEN AVEC LA VILLE : le modèle calculé UNE fois par lecture, partagé par la scène, la tête, les
//  trajets et la fiche. Les deux lectures en plus (laden.js) partent quand la ville a relu, au plus une fois par minute.
// ============================================================
import { ablaeufeLesen } from "./index.js";
import { ablaeufeQuellen } from "./laden.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { drahtQuelleText } from "../../../../tagesbericht/netzVorschlaege.js";

const JE_APP = new WeakMap();
const zu = (app) => { let z = JE_APP.get(app); if (!z) { z = { extra: null, geladenVon: undefined, am: 0, wert: null, q: undefined, stand: undefined, extraWert: undefined, heute: null }; JE_APP.set(app, z); } return z; };

/** Le modèle du moment ; le même objet tant que ni la lecture, ni l'état commun, ni les lectures en plus n'ont changé. */
export function ablaeufeAus(k) {
  const app = (k && k.app) || {}, z = zu(app), q = app._q || null, stand = (k && k.stand) || null, heute = app._heute || null;
  if (z.wert && z.q === q && z.stand === stand && z.extraWert === z.extra && z.heute === heute) return z.wert;
  const voll = stand && Array.isArray(stand.schichten) && Array.isArray(stand.glieder) && Array.isArray(stand.bedingungen) ? stand : null;
  const wert = ablaeufeLesen({ ...(q || {}), ...(z.extra || {}) }, voll, { heute, profil: (k && k.profil) || app._profil || null, quelleText: drahtQuelleText });
  Object.assign(z, { wert, q, stand, extraWert: z.extra, heute });
  return wert;
}

/** Un geste vient d'être fait : la prochaine lecture de la ville relit aussi les Ketten, sans attendre la minute. */
export const gleichNachladen = (app) => { const z = zu(app); z.am = 0; z.geladenVon = undefined; };

/** Lire ce qui manque ; `fertig` est appelé si quelque chose a été lu. Rend false si rien n'est à lire. */
export function nachladen(app, fertig, { jetzt = Date.now, laden = ablaeufeQuellen } = {}) {
  if (!app || !app._q) return false;
  const z = zu(app);
  if (z.geladenVon === app._q || (z.am && jetzt() - z.am < 60000)) return false;
  z.geladenVon = app._q; z.am = jetzt();
  laden({ leitung: rechtOderListe1219("sonder.vollzugriff", app._profil, PLANSPIEL_LEITUNG) }).then((r) => { z.extra = r; fertig(); }, () => {});
  return true;
}

const ZUSTAND = Object.freeze({ gruen: "gut", orange: "achtung", rot: "rot" });
const anVon = (o) => (!o ? null : o.glied ? `g${o.glied}` : `bed.${o.bedingung}`);
/** Ce que le socle dessine : chaque Vorgang à son Glied ou à sa Bedingung ; les Ketten en cours, d'un endroit au suivant. */
export function szenenModell(m) {
  const punkte = (m.punkte || []).filter((p) => p.ort).map((p) => ({ id: `vorgang.${p.id}`, an: anVon(p.ort), titel: p.name, zustand: ZUSTAND[p.zustand], stunden: p.stunden.wert, ziel: `vorgang.${p.id}`,
    text: p.motive.length ? `${p.motive[0].titel}: ${p.motive[0].text}` : `Schritt ${p.schritt.nr} von ${p.schritt.von} bei ${p.traeger.name}` }));
  const linien = [], ketten = new Map(m.ketten.map((k) => [k.code, k]));
  for (const p of m.punkte || []) {
    const k = p.kettenCode && ketten.get(p.kettenCode);
    if (!k) continue;
    const orte = k.schritte.slice(p.schritt.position - 1).map((s) => anVon(s.ort)).filter((o, i, l) => o && o !== l[i - 1]);
    orte.slice(1).forEach((nach, i) => linien.push({ von: orte[i], nach, text: `Kette ${k.name}`, art: "kette", gestrichelt: true }));
  }
  return { punkte, linien };
}
