// ============================================================
//  FIX-CHIFFRES 16.12.2026 — LA SOURCE UNIQUE DES CHIFFRES DE LA CHAÎNE (audit 4 point 4 ; audit 1 G4, G7, G8 ;
//  pour le Planspiel : B2/B3, branchés par la session PLANSPIEL-KORREKTUR). Clé `hotfix:eine_quelle_1216` (AUS par défaut).
//
//  LE CHOIX (tranché) : la mesure du LEITSTAND — leitstandRechnen (leitstandPremium/modell.js) = ketteVoll avec la
//  « Wahrheit » (`wahr`), l'historique, l'ajustement des pertes (chiffresV), le Soll (sollJeGliederVoll), le goulot du Soll
//  (ketteMitSollEngpass, décision Z1 « goulot = écart au Soll ») et les poids des profils (profilSollAusGesamt). Les deux
//  autres moteurs (stundenKette.wocheMessen, kettePremium/wahrheit.ketteBerechnen) deviennent des vues : sous la clé, les
//  écrans qui affichent un Ist, un goulot ou un poids les lisent ICI.
//
//  UNE SEULE DÉFINITION :
//   · Ist d'un maillon = heures PROUVÉES (wirksam − offen) ; « offen » à part ; jamais les heures encore offen dans l'Ist ;
//   · goulot = le maillon mesuré (jamais estimé) le plus loin SOUS son Soll, en Std. (engpassNachSoll) ; sans aucun Soll
//     mesurable : le maillon qui perd le plus d'heures — la règle est toujours nommée (`engpass.regel`) ;
//   · poids d'un profil = sa part de la Lücke (verlust + blockiert au-delà du Soll admis) / Σ, sur la MÊME fenêtre que le
//     Leitstand, affiché par `anteil()` (1 décimale) ;
//   · une semaine close = celle du Leitstand « Vorwoche » ; l'historique (zwilling_kette_woche) en est la copie écrite.
//
//  Pur : ni React, ni réseau, ni horloge implicite. AUS : aucun écran ne vient ici (l'app d'aujourd'hui, à l'octet).
// ============================================================
import { GLIEDER } from "../stundenKette.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { anteil } from "../premium/zahlen.js";

export { EINE_QUELLE_SCHALTER, eineQuelleAn, ENGPASS_REGEL, engpassEinheitlich } from "./engpassRegel1216.js";
import { engpassEinheitlich } from "./engpassRegel1216.js";

const R1 = (x) => Math.round(x * 10) / 10;
const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const kwVon = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`); const t = new Date(d); t.setUTCDate(t.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
};
const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Un maillon tel que tous les écrans le disent : Ist prouvé, offen, perte, part de Beauftragt. */
export function gliedZahl(g, basis) {
  if (!g) return null;
  const offen = g.gemessen && num(g.offen) > 0 ? R1(g.offen) : 0;
  const ist = !g.gemessen ? null : offen ? R1(num(g.ist) != null ? g.ist : Math.max(0, (g.wirksam || 0) - offen)) : R1(g.wirksam || 0);
  return { nr: g.nr, key: g.key, label: g.label, profil: g.profil, gemessen: !!g.gemessen, geschaetzt: g.geschaetzt === true,
    ist, offen, verlust: g.gemessen ? R1(g.verlust || 0) : null, anteil: ist != null && basis > 0 ? Math.min(1, ist / basis) : null };
}

/** Le poids d'un profil tel qu'affiché partout : { wert (0..1), text } | null. */
export function gewichtAnzeige(gewichte, profil) {
  const g = gewichte && gewichte[profil];
  if (!g || !(num(g.gewicht) > 0)) return null;
  return { wert: g.gewicht, text: anteil(g.gewicht), geschaetzt: g.geschaetzt === true, soll_h: g.soll_h || 0 };
}

/**
 * LA SOURCE : les chiffres d'une semaine, pour tous les écrans.
 * @param daten    la lecture du Leitstand (leitstand/laden.js : weeks, lnState, istState, wahr, projekte, soll, historie…)
 * @param faelle   la file (Kompass)
 * @param heute    AAAA-MM-JJ (Berlin)
 * @param zeitraum "woche" | "vorwoche" | "naechste" | "w:N"
 * @param opt      { gemerkt } : voir leitstandRechnen (leitstandPremium/modell.js)
 * @returns { zeitraum, kw, fenster, text, basis, luecke, glieder[7], engpass, gewichte, soll, modell } | null (plan pas lu)
 */
export function wocheQuelle(daten, faelle = [], heute, zeitraum = "woche", opt = {}) {
  const r = leitstandRechnen(daten, faelle, heute, zeitraum, opt);
  if (!r) return null;
  const k = r.kette;
  const basis = k.glieder[0] && k.glieder[0].gemessen ? num(k.glieder[0].wirksam) : null;
  const f = r.fenster;
  const ende = f.bis && f.bis >= f.montag ? f.bis : f.vorschau ? plusTage(f.montag, 6) : f.montag;   // la semaine suivante : jusqu'au dimanche ; le lundi sans jour clos : le lundi seul (jamais une plage inversée)
  return {
    zeitraum, fenster: f, kw: kwVon(f.montag),
    text: `KW ${kwVon(f.montag)} · ${dm(f.montag)}${ende !== f.montag ? `–${dm(ende)}` : ""}${f.vorschau ? " · Vorschau" : ""}`,
    basis, luecke: k.luecke != null ? R1(k.luecke) : null,
    glieder: k.glieder.map((g) => gliedZahl(g, basis)),
    engpass: engpassEinheitlich(k, r.soll),
    gewichte: r.gewichte, soll: r.soll, modell: r,
  };
}

/**
 * G7 — les parts d'UNE semaine close pour tous les maillons (Regler › Glieder) : la dernière semaine de l'historique où le
 * maillon 1 est mesuré. → { montag, kw, anteile: { [nr]: part|null } } | null. Un maillon null de CETTE semaine reste null
 * (jamais la part d'une autre semaine sous « letzte Woche »).
 */
export function letzteWocheAnteile(zeilen = []) {
  const je = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    if (!z || !/^\d{4}-\d{2}-\d{2}$/.test(String(z.montag))) continue;
    const w = je.get(z.montag) || {}; w[Number(z.glied)] = num(z.stunden); je.set(z.montag, w);
  }
  const wochen = [...je.entries()].filter(([, w]) => num(w[1]) > 0).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  if (!wochen.length) return null;
  const [montag, w] = wochen[wochen.length - 1];
  const anteile = {};
  for (const g of GLIEDER) if (g.nr > 1) anteile[g.nr] = w[g.nr] == null ? null : Math.min(1, w[g.nr] / w[1]);
  return { montag, kw: kwVon(montag), text: `KW ${kwVon(montag)}`, anteile };
}
