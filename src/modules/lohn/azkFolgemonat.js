// ============================================================
//  04.11.2026 · LN-ABGLEICH — DAS AZK DER LOHNNACHWEISE, MIT DEN ENTSCHEIDEN DES INHABERS.
//
//  Die Lohnnachweise der Firma (Stundenzettel-Zusammenstellung) : Soll fest je Vertrag
//  (Vollzeit 168, Werkstudent 80, Minijob 40/36) ; Ist = Arbeit + bezahlte Abwesenheiten ;
//   · über dem Soll → « AZK Aufbau (-) » : die Stunden gehen ins Konto, ihr Grundlohn wird im
//     Monat EINBEHALTEN (Lohnkosten − Aufbau × Grundlohn) ;
//   · unter dem Soll → « AZK Abbau (+) » : aus dem Konto, zum Grundlohn bezahlt, höchstens bis
//     zum Saldo ; NEU = Vormonat + Aufbau − Abbau.
//  Inhaber, 04.11.2026 : « 1 les azk sont payer le mois suivant. 2 bloquer a 0. » ·
//  « tte les regle c est ab 01.09 ».
//   ① Der Aufbau des Monats M wird in M+1 AUSGEZAHLT (Stunden × Grundlohn) — soweit er dann noch
//     im Konto liegt : ein Abbau in M+1 verbraucht ihn zuerst (er ist dann als Abbau bezahlt).
//     Ausgezahlt verlässt er das Konto.
//   ② Abbau nur aus dem Saldo (Vormonat + Korrekturen des Monats) ; NEU nie < 0 — ein alter
//     negativer Saldo wird auf 0 ausgeglichen (`ausgleich`, im Journal sichtbar).
//
//  KEINE STUNDE ZWEIMAL BEZAHLT. Vor dem Stichtag (`sd.azkFolgemonatAb`, sonst sd.lnAbgleichAb,
//  Standard 01.09.2026) zahlte der Einsatzlohn JEDE Stunde — auch die, die ins Konto gingen. Ein
//  Saldo aus jenen Monaten ist schon bezahlt : sein Abbau senkt das Konto, bringt aber kein Geld.
//  Bezahlbar (`bezahlbar`, Stunden) ist nur, was einbehalten wurde (Aufbau ab dem Stichtag) oder
//  was ein Mensch gesetzt hat (Vormonat von Hand, Startsaldo, Korrekturzeile — wie B-13).
//  Geld nur für das Baustellen-Personal (B-13 Folge-3) ; das Büro hat seinen festen Lohn.
//
//  ③ BRUTTO NIE < 0 (Koordination 04.11.2026, Befund in den echten Daten : ein Oktober mit
//     585,29 € Brutto und 1.303,50 € Einbehalt → −721,87 €). Der Einbehalt des Monats ist
//     GEDECKELT am Brutto des Monats OHNE den Einbehalt (`deckel` : Grundlohn + Zuschläge +
//     Abwesenheiten + Aufstockung, + Abbau und Vormonats-Aufbau, die der Monat auszahlt).
//     Einbehalten werden ganze Hundertstel-Stunden (`einbehalten`, h), deren Grundlohn den Deckel
//     nicht übersteigt ; der Rest (`nichtEinbehalten`) bleibt mit dem Einsatzlohn DIESES Monats
//     bezahlt — er wird in M+1 NICHT noch einmal ausgezahlt (nur `einbehalten` wandert als
//     `vormonatAufbau` in die Kette), bleibt aber als Stunde im Konto (NEU unverändert), als
//     « schon bezahlt » (nicht `bezahlbar`) — wie ein Saldo von vor dem Stichtag.
//  Rein : weder Magazin noch Netz.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";

const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Das Konto des Monats nach den Entscheiden ① ② (Stunden). `azk` : aufbau/abbau/vormonat/korrektur.
 *  `bezahlbar` : der bezahlbare Teil des Saldos VOR dem Monat (null = nur der Aufbau des Vormonats). */
export function azkFolgemonat(azk, { vormonatAufbau = 0, zahlt = true, bezahlbar = null, grundlohn = 0, deckel = null } = {}) {
  const korr = +(azk && azk.korrektur) || 0;
  const saldoVor = R2((+(azk && azk.vormonat) || 0) + korr);
  const roh = R2(+(azk && azk.abbau) || 0);
  const abbau = R2(Math.min(roh, Math.max(0, saldoVor)));
  const auf = R2(Math.max(0, +vormonatAufbau || 0));
  const bezVor = R2(Math.min(Math.max(0, saldoVor), Math.max(0, (bezahlbar == null ? auf : +bezahlbar || 0) + korr)));
  const abbauBezahlt = zahlt ? R2(Math.min(abbau, bezVor)) : 0;
  const ausgezahlt = zahlt ? R2(Math.min(auf, Math.max(0, saldoVor - abbau), Math.max(0, bezVor - abbauBezahlt))) : 0;
  let neu = R2(saldoVor + (+(azk && azk.aufbau) || 0) - abbau - ausgezahlt);
  const ausgleich = neu < 0 ? R2(-neu) : 0;
  if (ausgleich) neu = 0;
  const aufbau = R2(Math.max(0, +(azk && azk.aufbau) || 0));
  const einbehalten = zahlt ? azkEinbehaltGedeckelt(aufbau, grundlohn, deckel == null ? null : geldLinie(+deckel + geldLinie(abbauBezahlt * grundlohn) + geldLinie(ausgezahlt * grundlohn))) : aufbau;   // ③ Brutto nie < 0
  const bezNeu = R2(Math.max(0, Math.min(neu, bezVor - abbauBezahlt - ausgezahlt + einbehalten)));
  return { abbau, abbauOhneSaldo: R2(roh - abbau), abbauBezahlt, abbauSchonBezahlt: R2(abbau - abbauBezahlt),
    vormonatAufbau: auf, ausgezahlt, ausgleich, neu, bezahlbar: bezNeu, einbehalten, nichtEinbehalten: R2(aufbau - einbehalten), unterdeckung: false, folgemonat: true };
}

/** ③ Die einbehaltenen Stunden : der ganze Aufbau, außer sein Grundlohn überstiege `verfuegbar` (das Brutto
 *  des Monats ohne den Einbehalt, €) — dann die meisten Hundertstel-Stunden, deren Grundlohn (eine Linie,
 *  geldLinie) `verfuegbar` nicht übersteigt. `verfuegbar` null / kein Grundlohn : keine Deckelung. */
export function azkEinbehaltGedeckelt(aufbau, grundlohn, verfuegbar) {
  const h = R2(Math.max(0, +aufbau || 0)), g = +grundlohn > 0 ? +grundlohn : 0;
  if (!h || !g || verfuegbar == null || !Number.isFinite(+verfuegbar)) return h;
  const v = Math.max(0, +verfuegbar);
  if (geldLinie(h * g) <= v) return h;
  let x = Math.floor((v / g) * 100 + 1e-9) / 100;
  while (x > 0 && geldLinie(x * g) > v) x = R2(x - 0.01);
  return R2(Math.max(0, Math.min(h, x)));
}

/** Das Geld des Kontos (Baustelle) : − Aufbau (einbehalten) + Abbau (bezahlt) + Aufbau des
 *  Vormonats (ausgezahlt), je Stunden × Grundlohn ; jede Linie einmal gerundet (n°230). */
export function azkFolgemonatGeld(azk, grundlohn) {
  const g = +grundlohn > 0 ? +grundlohn : 0;
  const aufbauStunden = R2(azk && (azk.einbehalten != null ? azk.einbehalten : azk.aufbau)), vormonatStunden = R2(azk && azk.ausgezahlt);   // ③ nur der einbehaltene Teil (gedeckelt)
  const abbauStunden = R2(azk && (azk.abbauBezahlt != null ? azk.abbauBezahlt : azk.abbau));
  const aufbauEuro = geldLinie(aufbauStunden * g), abbauEuro = geldLinie(abbauStunden * g), vormonatEuro = geldLinie(vormonatStunden * g);
  const ohne = R2(azk && azk.abbauSchonBezahlt);
  return { art: "folgemonat", grundlohn: g, aufbauStunden, aufbauEuro, abbauStunden, abbauEuro, vormonatStunden, vormonatEuro,
    abbauUnbezahlt: ohne, grund: ohne ? "Saldo aus Monaten vor dem Stichtag — dort schon mit dem Einsatzlohn bezahlt" : null,
    aufbauNichtImKonto: 0, nichtEinbehaltenStunden: R2(azk && azk.nichtEinbehalten),
    nichtEinbehaltenGrund: R2(azk && azk.nichtEinbehalten) ? "Einbehalt gedeckelt am Brutto des Monats (Brutto nie < 0) — diese Stunden sind mit dem Einsatzlohn des Monats bezahlt" : null,
    betrag: geldLinie(abbauEuro + vormonatEuro - aufbauEuro) };
}

/** 06.11.2026 · AUDIT L-M17 (réserve de C.aud-lohn sur lohn-buero ; Wortlaut muet, tranché par l'esprit :
 *  « une heure travaillée se paie ») — LE SOLDE DU COMPTE SE PAIE À LA SORTIE (Schlussauszahlung).
 *  Le mois de l'Austritt, tout ce qui reste BEZAHLBAR (retenu et pas encore versé : Aufbau du mois,
 *  Aufbau gardé par un Monatsentscheid, Startsaldo ou correction posés à la main) sort du compte comme
 *  un Abbau payé au Grundlohn — mêmes lignes de paie, de DATEV et de Nachweis qu'un Abbau. Les heures
 *  « schon bezahlt » (avant le Stichtag, ou non retenues au plafond ③) ne se paient pas une 2e fois.
 *  Mute `azk` (heures) et rend `{ stunden }` ou null. Rien le mois suivant : le compte est à 0. */
export function azkSchlussauszahlung(azk) {
  const h = R2(Math.max(0, Math.min(+(azk && azk.bezahlbar) || 0, +(azk && azk.neu) || 0)));
  if (!azk || !h) return null;
  azk.abbau = R2((+azk.abbau || 0) + h);
  azk.abbauBezahlt = R2((+azk.abbauBezahlt || 0) + h);
  azk.neu = R2((+azk.neu || 0) - h);
  azk.bezahlbar = 0;
  azk.schlussauszahlung = { stunden: h, grund: "Austritt im Monat — der bezahlbare AZK-Saldo wird mit dem letzten Lohn ausgezahlt" };
  return azk.schlussauszahlung;
}

