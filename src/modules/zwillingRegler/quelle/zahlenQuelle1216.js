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
import { schalterAn } from "../../../lib/schalterKarte.js";
import { GLIEDER } from "../stundenKette.js";
import { leitstandRechnen } from "../leitstandPremium/modell.js";
import { engpassNachSoll } from "../q1Konzept/q1Konzept.js";
import { anteil } from "../premium/zahlen.js";

export const EINE_QUELLE_SCHALTER = "hotfix:eine_quelle_1216";
export function eineQuelleAn() {
  try { return schalterAn(EINE_QUELLE_SCHALTER) === true; } catch { return false; }
}

const R1 = (x) => Math.round(x * 10) / 10;
const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const kwVon = (iso) => {
  const d = new Date(`${iso}T12:00:00Z`); const t = new Date(d); t.setUTCDate(t.getUTCDate() + 3 - ((d.getUTCDay() + 6) % 7));
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
};
const dm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

export const ENGPASS_REGEL = Object.freeze({
  unter_soll: "am weitesten unter seinem Soll (Std.)",
  verlust: "verliert die meisten Stunden (kein Soll messbar)",
});

/**
 * LE goulot (une seule définition pour Leitstand, Lage, Regler, Planspiel).
 * @returns { nr, label, profil, regel: "unter_soll"|"verlust", stunden, satz } | null
 */
export function engpassEinheitlich(kette, soll = {}) {
  if (!kette || !Array.isArray(kette.glieder)) return null;
  const s = engpassNachSoll(kette, soll || {});
  let nr = s.engpass, regel = "unter_soll", stunden = s.luecke_h;
  if (nr == null) {
    const hatSoll = kette.glieder.some((g) => g && g.nr > 1 && g.gemessen && !g.geschaetzt && soll && soll[g.nr] && num(soll[g.nr].wert) > 0);
    if (hatSoll) return null;   // un Soll existe et tout le tient : aucun goulot
    let best = null;
    for (const g of kette.glieder) if (g && g.nr > 1 && g.gemessen && !g.geschaetzt && num(g.verlust) > 0 && (!best || g.verlust > best.verlust)) best = g;
    if (!best) return null;
    nr = best.nr; regel = "verlust"; stunden = R1(best.verlust);
  }
  const g = GLIEDER[nr - 1];
  return { nr, label: g.label, profil: g.profil, regel, stunden, satz: `„${g.label}“ ${ENGPASS_REGEL[regel]}` };
}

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
 * @returns { zeitraum, kw, fenster, text, basis, luecke, glieder[7], engpass, gewichte, soll, modell } | null (plan pas lu)
 */
export function wocheQuelle(daten, faelle = [], heute, zeitraum = "woche") {
  const r = leitstandRechnen(daten, faelle, heute, zeitraum);
  if (!r) return null;
  const k = r.kette;
  const basis = k.glieder[0] && k.glieder[0].gemessen ? num(k.glieder[0].wirksam) : null;
  const f = r.fenster;
  const ende = f.bis || null;
  return {
    zeitraum, fenster: f, kw: kwVon(f.montag),
    text: `KW ${kwVon(f.montag)} · ${dm(f.montag)}–${ende ? dm(ende) : dm(f.montag)}${f.vorschau ? " · Vorschau" : ""}`,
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
