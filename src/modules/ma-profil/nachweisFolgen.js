// ============================================================
//  Z1 J2 · 13.12.2026 — TABLEAU C, LIGNE 101 : « Profil, Nachweise : prévenu
//  avec les Schichten qu'il perdrait ». Heute le disait (maKette, carte
//  « Dein Stand ») ; le Profil, là où il renouvelle la pièce, ne disait que
//  « noch 12 Tage ». Ce module donne, pièce par pièce, les Schichten du Plan
//  qu'il ne pourrait plus tenir si la pièce n'est pas renouvelée.
//
//  LA MÊME RÈGLE QUE LA VORSCHAU, PAS UNE DEUXIÈME : `vorschauFuerPerson`
//  (lib/smart/vorschauMitarbeiter.js) juge chaque Schicht avec
//  `qualifikationFuer` à la date de la Schicht — c'est ce qu'Heute affiche.
//  On ne recalcule rien : on range ses dossiers par pièce.
//
//  Pur. `null` = pas lu (Plan ou pièces absents) : l'écran se tait, il
//  n'écrit jamais « aucune Schicht en jeu » sans l'avoir mesuré.
//  Clé : ma:zwilling_einfach_1213 (l'écran ne l'appelle que clé allumée).
// ============================================================
import { vorschauFuerPerson } from "../../lib/smart/vorschauMitarbeiter.js";
import { tagKurz } from "../maHeute/maKette.js";
import { schalterAn } from "../../lib/schalterKarte.js";

const txt = (x) => (x == null ? "" : String(x).trim());

/** { [idDeLaPièce]: ["2026-12-14", …] } trié, ou null quand on ne sait pas. */
export function nachweisFolgen({ qualis, weeks, sd = null, name = "", maId = "", jetzt = null } = {}) {
  if (!Array.isArray(qualis) || !Array.isArray(weeks) || (!txt(name) && !txt(maId))) return null;
  let v;
  try {
    v = vorschauFuerPerson({ weeks, sd, qualis, person: { name: txt(name), maId: txt(maId) || null, drole: "mitarbeiter" }, jetzt: jetzt || new Date() });
  } catch { return null; }
  if (!v || !Array.isArray(v.dossiers)) return null;
  const aus = {};
  for (const d of v.dossiers) {
    const id = txt(d && d.stueck && d.stueck.dokumentId);
    if (!id) continue;
    const tage = (d.schichten || []).map((s) => txt(s && (s.tag || s.datum)).slice(0, 10)).filter(Boolean);
    aus[id] = [...new Set([...(aus[id] || []), ...tage])].sort();
  }
  return aus;
}

/** La phrase sous la pièce, ou null quand aucune Schicht n'est en jeu. */
export function nachweisFolgeText(tage, { vorbei = false } = {}) {
  if (!Array.isArray(tage) || !tage.length) return null;
  const n = tage.length - 1;
  const weitere = n > 0 ? ` (und ${n} ${n === 1 ? "weitere Schicht" : "weitere Schichten"})` : "";
  return vorbei
    ? `Deine Schicht am ${tagKurz(tage[0])} fällt weg${weitere} — bitte erneuern.`
    : `Sonst fällt deine Schicht am ${tagKurz(tage[0])} weg${weitere}.`;
}

/** La clé du concept ch. 6 (même lecture que DeinStand.maEinfachAn, sans importer l'écran Heute). */
export function nachweisFolgenAn() {
  try { return schalterAn("ma:zwilling_einfach_1213") === true; } catch { return false; }
}

//  Le Profil se redessine à chaque frappe : on garde le dernier calcul tant que
//  les mêmes objets (pièces, Plan, Stammdaten), la même personne et le même jour
//  reviennent. Pas de hook : le composant a un `return` avant ses Nachweise.
let merk = null;
export function nachweisFolgenGemerkt(args = {}) {
  const tag = (args.jetzt || new Date()).toISOString().slice(0, 10);
  const k = [args.qualis, args.weeks, args.sd, txt(args.name), txt(args.maId), tag];
  if (merk && merk.k.every((x, i) => x === k[i])) return merk.v;
  const v = nachweisFolgen(args);
  merk = { k, v };
  return v;
}
