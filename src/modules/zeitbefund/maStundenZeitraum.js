// ============================================================
//  W1-i (Audit 30.10.2026, 03-H1 + 03-M4) — LES HEURES DU MITARBEITER,
//  JUSQU'À MAINTENANT, SUR UN ZEITRAUM DIT.
//
//  03-H1 : l'écran « Stunden » comptait chaque Einsatz du plan, futur
//  compris. Une Schicht confirmée du 28 figurait dès le 5 dans « NETTO-
//  ARBEITSSTUNDEN », dans « Gesamt » et dans le Stundenkonto, sous un
//  sous-titre qui promet « Deine Ist-Zeiten ». Ici : GELEISTET = la Schicht
//  est finie (fin de la plage retenue, nuit comprise) ; le reste est GEPLANT
//  et se montre à part.
//
//  03-M4 : « Gesamt », la liste des semaines et le Stundenkonto sommaient ce
//  que `data.weeks` contenait — la fenêtre de démarrage (−240/+420 j), puis
//  TOUT après un rechargement complet. Le chiffre sautait sans travail
//  nouveau. Ici : un Zeitraum FIXE, les 12 semaines closes plus la semaine
//  courante (≤ 91 j, toujours dans la fenêtre de démarrage), et ses libellés
//  sont rendus pour que l'écran le NOMME.
//
//  PUR : aucun magasin, aucun React. `jetzt` est donné par l'appelant.
// ============================================================
import { alsBerlin, isoDay, dateLabel, revDate } from "../../lib/dates.js";

export const MA_STUNDEN_WOCHEN = 12;

const HHMM = /^(\d{1,2}):(\d{2})$/;
const minuten = (s) => {
  const m = HHMM.exec(String(s || "").trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** La fin d'une Schicht : jour + `bis` de la plage retenue (le reflet
 *  `sp` d'abord, le plan sinon) ; `bis` ≤ `von` = nuit, fin le lendemain.
 *  Sans heure de fin lisible, la Schicht finit à minuit de son jour. */
export function schichtEnde(e) {
  if (!e || !(e.date instanceof Date) || isNaN(e.date)) return null;
  const sp = e.sp || {};
  const von = minuten(sp.von || e.von), bis = minuten(sp.bis || e.bis);
  const d = new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate());
  if (bis == null) { d.setDate(d.getDate() + 1); return alsBerlin(d); }
  d.setMinutes(bis + (von != null && bis <= von ? 24 * 60 : 0));
  return alsBerlin(d);
}

/** Vrai quand la Schicht est finie à `jetzt`. */
export function istGeleistet(e, jetzt) {
  const ende = schichtEnde(e);
  return !!ende && ende.getTime() <= jetzt.getTime();
}

/** Le Zeitraum fixe : les `wochen` semaines CLOSES avant la semaine
 *  courante, plus la semaine courante jusqu'à `jetzt`. `kontoBis` = lundi de
 *  la semaine courante : le Stundenkonto ne compte que des semaines closes
 *  (une semaine entamée aurait tout son Soll pour une partie de son Ist). */
export function maStundenZeitraum(jetzt, wochen = MA_STUNDEN_WOCHEN) {
  const kontoBis = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate());
  kontoBis.setDate(kontoBis.getDate() - ((kontoBis.getDay() + 6) % 7));
  const von = new Date(kontoBis);
  von.setDate(von.getDate() - wochen * 7);
  const kontoEnde = new Date(kontoBis);
  kontoEnde.setDate(kontoEnde.getDate() - 1);
  return { von, bis: jetzt, kontoBis, wochen,
    label: `seit ${dateLabel(von)}`,
    kontoLabel: `${wochen} abgeschlossene Wochen (${dateLabel(von)}–${dateLabel(kontoEnde)})` };
}

/** Partage les Einsätze (avec `date`, et `sp` si le reflet est posé) :
 *  `geleistet` (finis), `geplant` (à venir), `imZeitraum` (finis ET dans le
 *  Zeitraum fixe), `konto` (finis, dans les semaines closes du Zeitraum) et
 *  `zeitraum`. */
export function maStundenTeilen(einsaetze, jetzt, wochen = MA_STUNDEN_WOCHEN) {
  const zeitraum = maStundenZeitraum(jetzt, wochen);
  const geleistet = [], geplant = [];
  for (const e of einsaetze || []) (istGeleistet(e, jetzt) ? geleistet : geplant).push(e);
  const imZeitraum = geleistet.filter((e) => e.date.getTime() >= zeitraum.von.getTime());
  const konto = imZeitraum.filter((e) => e.date.getTime() < zeitraum.kontoBis.getTime());
  return { geleistet, geplant, imZeitraum, konto, zeitraum };
}

/** La semaine (lundi ISO « AAAA-MM-JJ ») est-elle dans le Zeitraum ? */
export function wocheImZeitraum(montag, zeitraum) {
  const m = revDate(montag);
  if (!m) return false;
  return isoDay(m) >= isoDay(zeitraum.von) && m.getTime() <= zeitraum.bis.getTime();
}
