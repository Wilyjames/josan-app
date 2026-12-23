// ============================================================
//  PROJEKTIERUNG · TOUT CE QUI SE PLANIFIE EN PLUS DE L'ATWS ET DES Lf
//  (calcul pur : ni réseau, ni écran, ni PDF)
//
//  Demande du propriétaire (16.11.2026) : « le module doit être complet…
//  toute autre chose qu'on peut projektieren ». Les systèmes ATWS et la
//  signalisation Lf ont leurs fichiers ; celui-ci porte le RESTE de ce qu'une
//  entreprise de Sicherung arrête pour un chantier :
//    1. le plan de postes (Außen-, Zwischen-, Innen-, Überwachungsposten) ;
//    2. les Absperrposten (nombre selon les Versicherten) ;
//    3. la Feste Absperrung (distance à l'axe, exigences, ouvertures) ;
//    4. les signaux d'une voie fermée (Sh 2, Wärterhaltscheibe) ;
//    5. la caténaire (Schutzabstand, El 6, Bahnerdung) ;
//    6. Gefahrenbereich et Sicherheitsraum contre les valeurs de 2.9 ;
//    7. tunnels, lignes à plus de 200 km/h, jusqu'à 3 Versicherte,
//       traversée de voies, chemin vers le chantier.
//
//  RIEN N'EST DEVINÉ. Chaque nombre vient d'un texte LU le 16.11.2026 :
//   [R]  DGUV Regel 101-024 « Sicherungsmaßnahmen bei Arbeiten im
//        Gleisbereich von Eisenbahnen », Juli 1999, aktualisierte Fassung
//        Januar 2008 — publikationen.dguv.de/widgets/pdf/download/article/1363
//        (2.6, 2.7, 2.9, 3.3.26, 3.3.27, 4.1.3, 4.1.9, 4.3, 5.3.1, 5.6, 5.7,
//        5.8, 5.10, 5.13, Anhang 1).
//   [I]  DGUV Information 201-021 « Sicherheitshinweise für Arbeiten im
//        Gleisbereich von Eisenbahnen », Mai 2013, 2.4 et 2.5 —
//        publikationen.dguv.de/widgets/pdf/download/article/811.
//        C'est une INFORMATION (usage décrit), pas une règle.
//   [V]  Vordruck 132.0118V10 Sicherungsplan (Muster), DB Netz AG, gültig ab
//        16.01.2023 : catalogue 2.2, tableau 2.9, 3.5, 3.7 — dbinfrago.com
//        /resource/blob/11161716/…/132-0118V10-Sicherungsplan-Muster-4-data.pdf
//   [L]  « Lastenheft für Feste Absperrung (FA) », DB Netz AG, I.NVS 3,
//        Version 1.1, Stand 01.03.2020 — dbinfrago.com/resource/blob/11161726
//        /…/Lastenheft-FA-data.pdf (2.1.2.1, 2.2.1.1, 2.2.2.1, 2.2.3).
//   [B]  BahnPraxis B 1/2016 (uv-bund-bahn.de, Archiv) : « Neuer Anhang 06
//        Feste Absperrung » et « Neuregelungen zum Einsatz von Absperrposten »
//        — deux articles qui CITENT le Modul 132.0118 de la DB (édition
//        du 01.01.2016). Source de seconde main : le texte de la RRil
//        132.0118 elle-même n'est pas public.
//   [E]  Einführungsschreiben « Aktualisierung 5.0 der RRil 132.0118 –
//        gültig ab 01.05.2026 », DB InfraGO, 29.01.2026 — dbinfrago.com
//        /resource/blob/12613360/… (mobile Absperrung : trois champs).
//   [S]  Signalbuch, Ril 301 de la DB InfraGO, éditions « INB 2026 » (en
//        vigueur) et « INB 2027 » (gültig ab 13.12.2026), identiques sur ces
//        points : 301.0002 Abschn. 2 (3), 301.0601 Abschn. 4 (Sh 2),
//        301.1001 Abschn. 1 et 10 (El 6), 301.1301 Abschn. 5 (Ro 4) —
//        dbinfrago.com/resource/blob/13699534/…/Ril-301-INB-2027-data.pdf
//   [F]  Fahrdienstvorschrift, Ril 408.4851 (gültig ab 13.12.2026),
//        Abschn. 1 (2) : abriegeln ; Abschn. 3 : Oberleitung ausgeschaltet —
//        dbinfrago.com/resource/blob/13699598/…/Ril-408-48-INB-2027-data.pdf
//   [C]  BG BAU, Bausteine C 439 « Gleisbauarbeiten im Eisenbahntunnel » et
//        C 441 « Ingenieurbauarbeiten in Gleisnähe », 07/2021 — bgbau.de
//        /fileadmin/Medien-Objekte/Medien/Bausteine/c_439/c_439.pdf.
//
//  CE QUI N'EST PAS PUBLIC, et que ce fichier ne remplace donc pas par un
//  nombre : la distance de vue et d'ouïe entre deux postes (elle se constate
//  sur place) ; le nombre d'Überwachungsposten ; le nombre et l'emplacement
//  des Erdungsgarnituren et des signaux El 6 d'une section coupée (Ril
//  132.0123 et 462 de la DB) ; les annexes de la RRil 132.0118 (A06 Sperren
//  von Gleisen, A07 Feste Absperrung). Ces valeurs se SAISISSENT : paramètre
//  sans défaut, ou option du dossier.
//
//  Forme commune : chaque calcul prend une voie (ou une feuille de planen())
//  et des options, et rend `{ …résultat, hinweise: [codes] }` ou `{ fehler }`.
//  Les codes sont en minuscules ; leur phrase d'écran vit hors de ce fichier.
// ============================================================
import { annaeherungsstrecke, kmZahl } from "./regeln.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";
import { festeAbsperrung } from "./festeAbsperrung.js";
import { hausregelnWirkenAn } from "./schalter.js";

// ── Les libellés de source (affichés à côté d'un réglage) ──────────────
const Q_ANHANG1 = "DGUV Regel 101-024 (Fassung Januar 2008), Anhang 1 und 2.7";
const Q_419 = "DGUV Regel 101-024, 4.1.9";
const Q_58 = "DGUV Regel 101-024, 5.8";
const Q_FA_190 = "Vordruck 132.0118V10 (16.01.2023), 2.2 Nr. 3: 1,90 – 2,50 m; BahnPraxis B 1/2016: 1,90 m wegen Regellichtraum";
const Q_FA_HOLM = "Lastenheft Feste Absperrung, DB Netz AG, Version 1.1 (01.03.2020), 2.2.2.1";
const Q_FA_GBM = "Vordruck 132.0118V10 (16.01.2023), 2.2 Nr. 2 und 3, Ausschlusskriterium Gleisabstand";
const Q_FA_MOBIL = "RRil 132.0118, Aktualisierung 5.0 (gültig ab 01.05.2026), Einführungsschreiben vom 29.01.2026";
const Q_FA_V = "Vordruck 132.0118V10 (16.01.2023), 2.2 Nr. 2 (max. 120 km/h) und Nr. 3 (max. 160 km/h); DGUV Regel 101-024, 5.5";
const Q_43 = "DGUV Regel 101-024, 4.3";
const Q_ASP_JE = "Vordruck 132.0118V10, 3.7; RRil 132.0118 Abschnitt 9 (4) nach BahnPraxis B 1/2016; höchstens 3 nach DGUV Regel 101-024, 4.3";
const Q_531 = "DGUV Regel 101-024, 5.3.1";
const Q_INNEN_PRAXIS = "DGUV Information 201-021 (Mai 2013), 2.4: in der Praxis ca. 20 m bis 30 m (Erfahrungswert, keine Regel)";
const Q_SH2 = "Signalbuch (Ril 301), 301.0601 Abschnitt 4 (6)";
const Q_572 = "DGUV Regel 101-024, 5.7.2 und 5.10.2";
const Q_56 = "DGUV Regel 101-024, 5.6";
const Q_5134 = "DGUV Regel 101-024, 5.13.4; BG BAU Baustein C 439 (07/2021)";
const Q_573 = "DGUV Regel 101-024, 5.7.3";
const Q_571 = "DGUV Regel 101-024, 5.7.1";
const Q_OL_KV = "BG BAU Bausteine C 439 und C 441 (07/2021): Schutzabstand bei 15 kV mind. 1,5 m";
const Q_OFFEN = "keine öffentliche Quelle: örtliche Feststellung bzw. Vorgabe der Betra";
const Q_OFFEN_OL = "keine öffentliche Quelle: Ril 132.0123 der DB bzw. Vorgabe der Betra";

/**
 * Les paramètres neufs, même forme que `regelwerk.js`. Sans source publique,
 * `wert` vaut `null` : la valeur se saisit.
 */
export const PARAMETER_WEITERE = Object.freeze({
  // ── Sicherheitsraum ─────────────────────────────────────────────────
  sicherheitsraumNebenGleisM: { wert: 0.5, einheit: "m", min: 0.5, quelle: Q_ANHANG1 },
  sicherheitsraumZwischenGleisenM: { wert: 0.8, einheit: "m", min: 0.8, quelle: Q_ANHANG1 },
  sicherheitsraumHoeheM: { wert: 2, einheit: "m", min: 2, quelle: Q_ANHANG1 },
  /** Plus près de l'axe que cela : mesures contre les Lü-Sendungen. */
  sicherheitsraumLueGrenzeM: { wert: 2.5, einheit: "m", min: 2.5, quelle: Q_419 },

  // ── Feste Absperrung ────────────────────────────────────────────────
  faReduzierungM: { wert: 0.2, einheit: "m", min: 0, max: 0.2, quelle: Q_58 },
  faAbstandMinM: { wert: 1.9, einheit: "m", min: 1.9, quelle: Q_FA_190 },
  faHolmMaxM: { wert: 3.2, einheit: "m", max: 3.2, quelle: Q_FA_HOLM },
  faVMaxOhneWarnungKmh: { wert: 120, einheit: "km/h", max: 120, quelle: Q_FA_V },
  faVMaxKmh: { wert: 160, einheit: "km/h", max: 160, quelle: Q_FA_V },
  faGleisabstandMinGbmM: { wert: 5, einheit: "m", min: 5, quelle: Q_FA_GBM },
  faMobilFelderMin: { wert: 3, min: 3, quelle: Q_FA_MOBIL },

  // ── Absperrposten ───────────────────────────────────────────────────
  absperrpostenGleisbereichM: { wert: 2.5, einheit: "m", min: 2.5, quelle: Q_43 },
  absperrpostenVersicherteJePosten: { wert: 1, min: 1, max: 3, quelle: Q_ASP_JE },

  // ── Sicherungsposten ────────────────────────────────────────────────
  zwischenpostenMaxNichtGesperrt: { wert: 1, min: 0, max: 1, quelle: Q_531 },
  innenpostenMaxNichtGesperrt: { wert: 1, min: 1, max: 1, quelle: Q_531 },
  innenpostenLaengePraxisM: { wert: 30, einheit: "m", min: 1, max: 30, quelle: Q_INNEN_PRAXIS },
  /** Distance sur laquelle deux postes se voient ET s'entendent : constatée sur place. */
  postenVerbindungM: { wert: null, einheit: "m", min: 1, max: 5000, quelle: Q_OFFEN },

  // ── Signaux d'une voie fermée ───────────────────────────────────────
  sh2SicherheitsabstandM: { wert: 50, einheit: "m", min: 50, max: 2000, quelle: Q_SH2 },

  // ── Traversée de voies, petits groupes ──────────────────────────────
  querungFristMinS: { wert: 20, einheit: "s", min: 20, quelle: Q_572 },
  kleingruppeMax: { wert: 3, min: 1, max: 3, quelle: Q_56 },
  kleingruppeFristMinS: { wert: 20, einheit: "s", min: 20, quelle: Q_56 },
  kleingruppeRaeumzeitMaxS: { wert: 5, einheit: "s", min: 0, max: 5, quelle: Q_56 },
  kleingruppeVMaxKmh: { wert: 200, einheit: "km/h", max: 200, quelle: Q_56 },

  // ── Tunnels et lignes à plus de 200 km/h ────────────────────────────
  tunnelVMaxNglKmh: { wert: 120, einheit: "km/h", max: 120, quelle: Q_5134 },
  tunnelSfsVMaxNglKmh: { wert: 160, einheit: "km/h", max: 160, quelle: Q_573 },
  sfsGrenzeKmh: { wert: 200, einheit: "km/h", max: 200, quelle: Q_571 },
  sfsNglOhneUnterbrechungMaxKmh: { wert: 160, einheit: "km/h", max: 160, quelle: Q_571 },

  // ── Caténaire ───────────────────────────────────────────────────────
  oberleitungNennspannungKV: { wert: 15, einheit: "kV", min: 0.1, max: 110, quelle: Q_OL_KV },
  erdungsgarniturenAnzahl: { wert: null, min: 0, max: 200, quelle: Q_OFFEN_OL },
});

/** Les réglages effectifs des paramètres de CE fichier ; même logique que `regelwerk()`. */
export function regelwerkWeitere(...schichten) {
  const werte = {};
  const herkunft = {};
  const verstoesse = [];
  for (const [k, p] of Object.entries(PARAMETER_WEITERE)) { werte[k] = p.wert; herkunft[k] = 0; }
  schichten.forEach((schicht, i) => {
    for (const [k, v] of Object.entries(schicht || {})) {
      const p = PARAMETER_WEITERE[k];
      if (!p || v == null) continue;
      const fehler = typeof v !== "number" || !Number.isFinite(v) || (p.min != null && v < p.min) || (p.max != null && v > p.max);
      if (fehler) { verstoesse.push({ code: "parameter_ausserhalb_regel", parameter: k, wert: v }); continue; }
      werte[k] = v;
      herkunft[k] = i + 1;
    }
  });
  return { werte, herkunft, verstoesse };
}

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const rund2 = (x) => Math.round(x * 100) / 100;
const rund3 = (x) => Math.round(x * 1000) / 1000;
const EPS = 1e-9;

/** `optionen.weitereWerte` déjà résolus, sinon la maison puis le dossier. */
function werteVon(optionen = {}) {
  return optionen.weitereWerte || regelwerkWeitere(optionen.haus, optionen).werte;
}

function bereich(kmVon, kmBis) {
  const a = kmZahl(kmVon);
  const b = kmZahl(kmBis);
  if (a == null || b == null) return null;
  return a <= b ? [a, b] : [b, a];
}

/** La vitesse des circulations pendant les travaux (2.9), ou `null`. */
const fahrtenV = (gleis) => (gleis && istZahl(gleis.vArbeitKmh) && gleis.vArbeitKmh > 0 ? gleis.vArbeitKmh : null);

// ─────────────────────────────────────────────────────────────────────
//  6. Gefahrenbereich et Sicherheitsraum
// ─────────────────────────────────────────────────────────────────────

/**
 * Le tableau de l'Anhang 1 [R], recopié : demi-largeur b du Gefahrenbereich,
 * mesurée depuis l'axe de la voie, selon la vitesse. La première colonne
 * (1,85 m jusqu'à 40 km/h) n'est admise que pour les travaux de 3 Versicherte
 * au plus (5.6) ; sans cela, 40 km/h se lit dans la colonne « ≤ 50 ».
 */
export const GEFAHRENBEREICH = Object.freeze([
  Object.freeze({ bisKmh: 40, bM: 1.85, nurBisDreiVersicherte: true }),
  Object.freeze({ bisKmh: 50, bM: 2 }),
  Object.freeze({ bisKmh: 70, bM: 2.1 }),
  Object.freeze({ bisKmh: 90, bM: 2.2 }),
  Object.freeze({ bisKmh: 120, bM: 2.3 }),
  Object.freeze({ bisKmh: 140, bM: 2.4 }),
  Object.freeze({ bisKmh: 160, bM: 2.5 }),
  Object.freeze({ bisKmh: 280, bM: 3 }),
]);

/**
 * @param {number} vKmh  vitesse des circulations dans la voie
 * @param {{bisDreiVersicherte?:boolean}} optionen
 * @returns {{bM:number, bisKmh:number, quelle:string} | {fehler:string}}
 */
export function gefahrenbereich(vKmh, optionen = {}) {
  if (!istZahl(vKmh) || vKmh <= 0) return { fehler: "geschwindigkeit_fehlt" };
  const zeile = GEFAHRENBEREICH.find((z) => vKmh <= z.bisKmh + EPS && (!z.nurBisDreiVersicherte || optionen.bisDreiVersicherte === true));
  if (!zeile) return { fehler: "geschwindigkeit_ueber_280" };
  return { bM: zeile.bM, bisKmh: zeile.bisKmh, quelle: Q_ANHANG1 };
}

/**
 * Deux voies et leur entraxe : ce qui reste entre les deux Gefahrenbereiche.
 * Moins de 0,8 m : ce sont des Nachbargleise (2.9 [R]) et l'on ne se tient pas
 * entre elles (2.7 [R]).
 */
export function gleisabstandPruefung(gleisabstandM, vEinsKmh, vZweiKmh, optionen = {}) {
  if (!istZahl(gleisabstandM) || gleisabstandM <= 0) return { fehler: "gleisabstand_fehlt" };
  const w = werteVon(optionen);
  const eins = gefahrenbereich(vEinsKmh);
  const zwei = gefahrenbereich(vZweiKmh);
  if (eins.fehler) return { fehler: eins.fehler };
  if (zwei.fehler) return { fehler: zwei.fehler };
  const zwischenraumM = rund2(gleisabstandM - eins.bM - zwei.bM);
  const aufenthalt = zwischenraumM >= w.sicherheitsraumZwischenGleisenM - EPS;
  return { gleisabstandM, bEinsM: eins.bM, bZweiM: zwei.bM, zwischenraumM, nachbargleise: !aufenthalt, aufenthaltZwischenGleisen: aufenthalt, hinweise: [] };
}

/**
 * Une voie où l'on circule, contrôlée contre ce que la BzS a écrit en 2.9.
 * Les lignes « seitlicher Gleisbereich », « minimaler Gleisabstand »,
 * « Mindestabstand des Sicherheitsraumes » et « Arbeitsbreite » viennent de la
 * voie si le lecteur les y a posées (lecture élargie du 17.11.2026, clé
 * `projektierung:lesung_erweitert`), sinon des options ; une option saisie
 * l'emporte toujours sur la valeur lue. Sans valeur, le contrôle reste ouvert (`ok: null`)
 * et ne lève aucune alerte : on ne compare pas à une valeur supposée.
 *
 * @param {object} gleis  { art, vArbeitKmh, seitlicherGleisbereichM?, gleisabstandM?, sicherheitsraumAbstandM?, arbeitsbreiteM?, lueAusgeschlossen? }
 * @param {object} optionen  les mêmes champs, plus `verfahren`, `faMitReduzierung`, `bisDreiVersicherte`
 */
export function raumPruefung(gleis, optionen = {}) {
  const w = werteVon(optionen);
  const v = fahrtenV(gleis);
  if (v == null) return { fehler: "geschwindigkeit_fehlt" };
  const g = gefahrenbereich(v, optionen);
  if (g.fehler) return { fehler: g.fehler };
  const lies = (k) => (istZahl(optionen[k]) ? optionen[k] : istZahl(gleis[k]) ? gleis[k] : null);
  const hinweise = [];
  const verfahren = String(optionen.verfahren || "");
  const mitFa = verfahren.startsWith("feste_absperrung");
  const reduzierung = mitFa && (optionen.faMitReduzierung ?? gleis.faMitReduzierung) === true ? w.faReduzierungM : 0;
  // Avec des Absperrposten, la règle pose 2,50 m au moins (4.3 [R]).
  const sollM = rund2(verfahren === "absperrposten" ? Math.max(g.bM, w.absperrpostenGleisbereichM) : g.bM - reduzierung);

  const ist = lies("seitlicherGleisbereichM");
  const seitlich = { istM: ist, sollM, ok: ist == null ? null : ist >= sollM - EPS };
  if (seitlich.ok === false) hinweise.push(verfahren === "absperrposten" ? "absperrposten_gleisbereich_unter_2_50" : "seitlicher_gleisbereich_zu_klein");

  // De l'axe de l'Arbeitsgleis jusqu'au bord du Gleisbereich de la voie voisine.
  const abstand = lies("gleisabstandM");
  const breite = lies("arbeitsbreiteM");
  const platzM = abstand == null ? null : rund2(abstand - sollM);
  const arbeitsbreite = { istM: breite, platzM, ok: breite == null || platzM == null ? null : breite <= platzM + EPS };
  if (arbeitsbreite.ok === false) hinweise.push("arbeitsbreite_im_gleisbereich");

  // Le Sicherheitsraum commence au bord du Gefahrenbereich (2.7 [R]).
  const raum = lies("sicherheitsraumAbstandM");
  const lue = optionen.lueAusgeschlossen ?? gleis.lueAusgeschlossen ?? null;
  const sicherheitsraum = {
    istM: raum, mindestabstandGleismitteM: g.bM, ok: raum == null ? null : raum >= g.bM - EPS,
    nebenGleisM: w.sicherheitsraumNebenGleisM, zwischenGleisenM: w.sicherheitsraumZwischenGleisenM, hoeheM: w.sicherheitsraumHoeheM,
  };
  if (sicherheitsraum.ok === false) hinweise.push("sicherheitsraum_im_gefahrenbereich");
  if (raum != null && raum < w.sicherheitsraumLueGrenzeM - EPS && lue !== true) hinweise.push("sicherheitsraum_unter_2_50_lue_pruefen");

  return { vKmh: v, gefahrenbereichM: g.bM, gefahrenbereichBisKmh: g.bisKmh, reduzierungM: reduzierung, seitlich, arbeitsbreite, sicherheitsraum, hinweise };
}

// ─────────────────────────────────────────────────────────────────────
//  1. Le plan de postes
// ─────────────────────────────────────────────────────────────────────

/**
 * Sicherungsposten sans système d'avertissement.
 *
 * Ce que la règle fixe ([R] 4.1.3, 5.3.1) :
 *   · le poste au chantier (Innenposten) doit reconnaître sûrement la
 *     circulation au Beginn der Annäherungsstrecke ; sinon un Außenposten
 *     s'ajoute ;
 *   · sans liaison de vue ou d'ouïe entre l'Außenposten et le poste du
 *     chantier, des Zwischenposten la rétablissent ;
 *   · dans une voie de travail NON fermée : un seul poste au chantier, et un
 *     seul Zwischenposten par sens — sinon la Postensicherung n'est pas admise.
 * Ce qu'elle ne fixe pas : jusqu'où un poste voit, jusqu'où deux postes se
 * voient et s'entendent. Ces deux distances se constatent sur place et se
 * saisissent (`sichtLinksM`, `sichtRechtsM`, `postenVerbindungM`). Sans la
 * première, l'Außenposten est posé (le côté sûr) ; sans la seconde, le nombre
 * de Zwischenposten reste inconnu (`null`) et l'alerte le dit.
 *
 * La place des Zwischenposten (à intervalles égaux) est une PROPOSITION du
 * module, marquée `vorschlag` : la Sicherungsaufsicht fixe les Standorte.
 *
 * @param {object} blatt  une feuille de planen() (links, rechts, kmKlein, kmGross, schutzgleisArt, wanderndeBaustelle)
 * @param {object} optionen  { sichtLinksM, sichtRechtsM, postenVerbindungM, innenpostenAnzahl,
 *   ueberwachungspostenAnzahl, richtungen: "beide"|"links"|"rechts", nichtGesperrtesAgl, arbeitsstelleLaengeM, nacht }
 */
export function postenplan(blatt, optionen = {}) {
  const L = blatt && blatt.links;
  const R = blatt && blatt.rechts;
  if (!L || !R || !istZahl(L.km) || !istZahl(R.km) || !istZahl(L.beginnKm) || !istZahl(R.beginnKm)) return { fehler: "km_fehlt" };
  if (!istZahl(L.annaeherungsstreckeM) || !istZahl(R.annaeherungsstreckeM)) return { fehler: "annaeherungsstrecke_fehlt" };
  const w = werteVon(optionen);
  const hinweise = [];
  const nichtGesperrt = optionen.nichtGesperrtesAgl ?? blatt.schutzgleisArt === "agl";
  const richtungen = optionen.richtungen || "beide";
  const verbindung = w.postenVerbindungM;
  const posten = [];
  const seiten = {};

  for (const [name, s, sicht] of [["links", L, optionen.sichtLinksM], ["rechts", R, optionen.sichtRechtsM]]) {
    if (richtungen !== "beide" && richtungen !== name) { seiten[name] = { fahrten: false, aussenposten: 0, zwischenposten: 0 }; continue; }
    const as = s.annaeherungsstreckeM;
    if (!istZahl(sicht)) hinweise.push("posten_sicht_fehlt");
    // Le poste du chantier voit lui-même le Beginn der Annäherungsstrecke.
    if (istZahl(sicht) && sicht >= as - EPS) { seiten[name] = { fahrten: true, annaeherungsstreckeM: as, sichtM: sicht, aussenposten: 0, zwischenposten: 0 }; continue; }
    posten.push({ funktion: "aussenposten", seite: name, km: s.beginnKm, vorschlag: false });
    let zwischen = null;
    if (!istZahl(verbindung)) hinweise.push("posten_verbindung_fehlt");
    else {
      zwischen = Math.max(0, Math.ceil(as / verbindung - EPS) - 1);
      for (let i = 1; i <= zwischen; i += 1) {
        posten.push({ funktion: "zwischenposten", seite: name, km: rund3(s.beginnKm + ((s.km - s.beginnKm) * i) / (zwischen + 1)), vorschlag: true });
      }
      if (nichtGesperrt && zwischen > w.zwischenpostenMaxNichtGesperrt) hinweise.push("zwischenposten_mehr_als_einer");
    }
    seiten[name] = { fahrten: true, annaeherungsstreckeM: as, sichtM: istZahl(sicht) ? sicht : null, aussenposten: 1, zwischenposten: zwischen };
  }

  const innen = istZahl(optionen.innenpostenAnzahl) && optionen.innenpostenAnzahl >= 1 ? Math.floor(optionen.innenpostenAnzahl) : 1;
  const mitte = rund3((L.km + R.km) / 2);
  for (let i = 0; i < innen; i += 1) posten.push({ funktion: "innenposten", seite: null, km: mitte, vorschlag: true });
  if (nichtGesperrt && innen > w.innenpostenMaxNichtGesperrt) hinweise.push("innenposten_mehr_als_einer");
  const laenge = istZahl(optionen.arbeitsstelleLaengeM) ? optionen.arbeitsstelleLaengeM : null;
  // Usage décrit par la DGUV Information 201-021, pas une règle : le dire, sans bloquer.
  if (nichtGesperrt && laenge != null && laenge > w.innenpostenLaengePraxisM) hinweise.push("innenposten_laenge_pruefen");

  const ueberwachung = istZahl(optionen.ueberwachungspostenAnzahl) && optionen.ueberwachungspostenAnzahl > 0 ? Math.floor(optionen.ueberwachungspostenAnzahl) : 0;
  for (let i = 0; i < ueberwachung; i += 1) posten.push({ funktion: "ueberwachungsposten", seite: null, km: mitte, vorschlag: true });

  if (blatt.wanderndeBaustelle) hinweise.push("posten_wandern_mit");
  if (optionen.nacht === true) hinweise.push("postenkette_bei_dunkelheit_pruefen");

  const zaehle = (f) => posten.filter((p) => p.funktion === f).length;
  const offen = Object.values(seiten).some((s) => s.zwischenposten == null);
  return {
    posten, seiten, nichtGesperrtesAgl: Boolean(nichtGesperrt), verbindungM: istZahl(verbindung) ? verbindung : null,
    anzahl: {
      aussenposten: zaehle("aussenposten"), zwischenposten: offen ? null : zaehle("zwischenposten"),
      innenposten: innen, ueberwachungsposten: ueberwachung, gesamt: offen ? null : posten.length,
    },
    kmKlein: Math.min(L.km, R.km), kmGross: Math.max(L.km, R.km),
    hinweise: [...new Set(hinweise)],
  };
}

// ─────────────────────────────────────────────────────────────────────
//  2. Les Absperrposten
// ─────────────────────────────────────────────────────────────────────

/** « 2 » → 2 ; « 2 Ma / 1 Trupp » → null (le texte ne se devine pas). */
export function versicherteZahl(wert) {
  if (istZahl(wert)) return wert >= 0 ? Math.floor(wert) : null;
  const t = String(wert ?? "").trim();
  return /^\d+$/.test(t) ? Number(t) : null;
}

/**
 * Nombre d'Absperrposten.
 *
 * [R] 4.3 : voie de travail fermée ; 160 km/h au plus ; Gleisbereich latéral
 * d'au moins 2,50 m ; en règle, 3 Versicherte au plus par Absperrposten.
 * DB ([V] 3.7 et [B]) : EN PRINCIPE un Versicherter par Absperrposten ; deux
 * ou trois se justifient par écrit (3.7). Le défaut est donc 1 par poste ; le
 * réglage `absperrpostenVersicherteJePosten` va jusqu'à 3 et lève l'alerte
 * « à justifier ».
 *
 * @param {object} gleis  la voie voisine { vArbeitKmh, seitlicherGleisbereichM? }
 * @param {object} optionen  { versicherte, aglGesperrt, seitlicherGleisbereichM, faOeffnungen }
 */
export function absperrposten(gleis, optionen = {}) {
  const w = werteVon(optionen);
  const n = versicherteZahl(optionen.versicherte);
  if (n == null || n < 1) return { fehler: "versicherte_fehlen" };
  const je = w.absperrpostenVersicherteJePosten;
  const hinweise = [];
  if (je > 1) hinweise.push("absperrposten_zuordnung_begruenden");
  const v = fahrtenV(gleis);
  if (v != null && v > (hausregelnWirkenAn() ? (optionen.werte || regelwerk(optionen.haus, optionen).werte).vMaxAbsperrpostenKmh ?? PARAMETER.vMaxAbsperrpostenKmh.wert : PARAMETER.vMaxAbsperrpostenKmh.wert)) hinweise.push("absperrposten_ueber_160");
  if (optionen.aglGesperrt === false) hinweise.push("absperrposten_agl_nicht_gesperrt");
  const seitlich = istZahl(optionen.seitlicherGleisbereichM) ? optionen.seitlicherGleisbereichM : istZahl(gleis.seitlicherGleisbereichM) ? gleis.seitlicherGleisbereichM : null;
  if (seitlich != null && seitlich < w.absperrpostenGleisbereichM - EPS) hinweise.push("absperrposten_gleisbereich_unter_2_50");
  return {
    versicherte: n, versicherteJePosten: je, anzahl: Math.ceil(n / je - EPS),
    gleisbereichMinM: w.absperrpostenGleisbereichM, seitlicherGleisbereichM: seitlich, vKmh: v, hinweise,
  };
}

// ─────────────────────────────────────────────────────────────────────
//  3. La Feste Absperrung : où elle se pose, ce qu'elle doit tenir
// ─────────────────────────────────────────────────────────────────────

/** Les exigences imprimées sur la feuille ; leur Wortlaut vit dans blattWeitereWortlaut.js. */
export const FA_ANFORDERUNGEN = Object.freeze(["hoehe", "durchbiegung", "durchschlupf", "kennzeichnung", "abstand", "holm", "erdung", "freigabe", "montage"]);

/**
 * Longueur et quantités (festeAbsperrung.js), plus ce que les sources
 * publiques fixent de la pose :
 *   · distance à l'axe de la voie en service = bord du Gefahrenbereich
 *     ([R] Anhang 1), moins 0,2 m quand la BzS a coché « mit Reduzierung »
 *     ([R] 5.8), jamais sous 1,90 m ([V] 2.2 Nr. 3, [B]) ;
 *   · jusqu'à 120 km/h : cas de règle, sans avertissement ; de 121 à
 *     160 km/h : sur le bord du Gefahrenbereich avec avertissement et
 *     interruption du travail, ou plus près avec ATWS et évacuation ([V], [B]) ;
 *   · un Holm ne dépasse pas 3,20 m ([L]) : le nombre de champs a donc un
 *     MINIMUM, même sans connaître le système ;
 *   · moins de trois champs : Absperrung mobile, à homologuer pour cela ([E]) ;
 *   · une ouverture se garde ([B] : un Absperrposten par ouverture étroite ;
 *     [V] 2.14 : la BzS l'arrête).
 *
 * @param {object} gleis  { kmVon, kmBis, vArbeitKmh }
 * @param {object} optionen  regelwerk.js + { verfahren, faMitReduzierung, faAbstandGleismitteM,
 *   gleisabstandM, gbm, faOeffnungen:[{km, breiteM}] }
 */
export function festeAbsperrungPlanung(gleis, optionen = {}) {
  const basis = festeAbsperrung(gleis, { werte: optionen.werte || regelwerk(optionen.haus, optionen).werte });
  if (basis.fehler) return { fehler: basis.fehler };
  const w = werteVon(optionen);
  const hinweise = [...basis.hinweise];
  const v = fahrtenV(gleis);
  if (v == null) return { fehler: "geschwindigkeit_fehlt" };
  const g = gefahrenbereich(v);
  if (g.fehler) return { fehler: g.fehler };

  const mitAtws = String(optionen.verfahren || "") === "feste_absperrung_atws";
  const einsatzfall = v > w.faVMaxKmh ? "nicht_zulaessig" : v > w.faVMaxOhneWarnungKmh ? "ueber_120" : "regelfall";
  // La saisie du planificateur, sinon ce que le Sicherungsplan a coché (lecture élargie : `gleis.faMitReduzierung`).
  const mitReduzierung = optionen.faMitReduzierung ?? gleis.faMitReduzierung ?? null;
  const reduzierung = einsatzfall === "regelfall" && mitReduzierung === true ? w.faReduzierungM : 0;
  const abstandRegelM = rund2(Math.max(w.faAbstandMinM, g.bM - reduzierung));
  if (einsatzfall === "regelfall" && mitReduzierung == null) hinweise.push("fa_reduzierung_angabe_fehlt");

  const ist = istZahl(optionen.faAbstandGleismitteM) ? optionen.faAbstandGleismitteM : null;
  let dichter = null;
  if (ist != null) {
    if (ist < w.faAbstandMinM - EPS) hinweise.push("fa_abstand_unter_1_90");
    dichter = ist < abstandRegelM - EPS;
    // Plus près que le bord du Gefahrenbereich : seulement avec ATWS et évacuation.
    if (dichter && !mitAtws) hinweise.push("fa_dichter_als_gefahrenbereich");
  }

  const holm = optionen.werte ? optionen.werte.faElementLaengeM : regelwerk(optionen.haus, optionen).werte.faElementLaengeM;
  if (istZahl(holm) && holm > w.faHolmMaxM + EPS) hinweise.push("fa_holm_ueber_3_20");
  const felderMin = Math.ceil(basis.gesamtM / w.faHolmMaxM - EPS);
  if ((basis.elemente ?? felderMin) < w.faMobilFelderMin) hinweise.push("fa_unter_drei_feldern");

  const abstand = istZahl(optionen.gleisabstandM) ? optionen.gleisabstandM : istZahl(gleis.gleisabstandM) ? gleis.gleisabstandM : null;
  if (optionen.gbm === true && abstand != null && abstand < w.faGleisabstandMinGbmM - EPS) hinweise.push("fa_gbm_gleisabstand_unter_5");

  const oeffnungen = [];
  for (const o of optionen.faOeffnungen || []) {
    const km = kmZahl(o && o.km);
    if (km == null) { hinweise.push("fa_oeffnung_km_fehlt"); continue; }
    const innen = km >= basis.kmVon - EPS && km <= basis.kmBis + EPS;
    if (!innen) hinweise.push("fa_oeffnung_ausserhalb");
    oeffnungen.push({ km, breiteM: istZahl(o.breiteM) ? o.breiteM : null, innerhalb: innen });
  }
  if (oeffnungen.length) hinweise.push("fa_oeffnung_sichern");

  return {
    ...basis, hinweise: [...new Set(hinweise)],
    vKmh: v, einsatzfall, mitAtws,
    gefahrenbereichM: g.bM, reduzierungM: reduzierung, abstandRegelM, abstandMinM: w.faAbstandMinM,
    abstandIstM: ist, dichterAlsGefahrenbereich: dichter,
    holmMaxM: w.faHolmMaxM, felderMin, oeffnungen, anforderungen: FA_ANFORDERUNGEN,
  };
}

// ─────────────────────────────────────────────────────────────────────
//  4. Les signaux d'une voie fermée (Sh 2)
// ─────────────────────────────────────────────────────────────────────

/**
 * Les Wärterhaltscheiben (Signal Sh 2) aux deux bouts d'une voie fermée.
 *
 * [S] 301.0601 Abschn. 4 : la Wärterhaltscheibe marque une Gleisstelle qui ne
 * doit provisoirement pas être franchie ; en pleine voie elle se pose à 50 m
 * AU MOINS avant le point à protéger ; pour un tunnel, hors du tunnel ; elle
 * se tient à droite de la voie (301.0002 Abschn. 2 (3)), dans la voie quand
 * c'est impossible. [F] 408.4851 Abschn. 1 (2) : une voie fermée s'abrite
 * d'abord par les aiguilles et les signaux ; les Wärterhaltscheiben viennent
 * là où cela ne se peut pas, posées par celui qui ferme la voie ou sur son
 * ordre. Le module ne décide donc PAS qu'il en faut : il dit où elles
 * tomberaient, et l'alerte renvoie à la Betra.
 *
 * En gare, le Signalbuch ne fixe aucune distance : la limite de la fermeture
 * (Grenzzeichen, signal) vient de la Betra ; le signal est rendu à la limite.
 *
 * @param {object} gleis  { kmVon, kmBis }
 * @param {object} optionen  { ort: "freie_strecke"|"bahnhof", sperrKmVon, sperrKmBis, tunnel:[{kmVon,kmBis}] }
 */
export function sperrsignale(gleis, optionen = {}) {
  const w = werteVon(optionen);
  const hinweise = ["sh2_aufstellung_nach_betra"];
  const ausBetra = bereich(optionen.sperrKmVon, optionen.sperrKmBis);
  const b = ausBetra || bereich(gleis.kmVon, gleis.kmBis);
  // Sans km (voie en gare bornée par des signaux) : rien à placer, la Betra place les Sh 2.
  // Ce n'est pas une erreur du plan : le dossier ne se bloque pas pour cela.
  if (!b) return { fehler: "sh2_km_fehlt" };
  if (!ausBetra) hinweise.push("sh2_sperrgrenzen_aus_betra");
  const ort = optionen.ort;
  if (ort !== "freie_strecke" && ort !== "bahnhof") return { fehler: "ort_fehlt" };
  const abstand = ort === "freie_strecke" ? w.sh2SicherheitsabstandM : null;
  if (ort === "bahnhof") hinweise.push("sh2_bahnhof_grenze_festlegen");
  const tunnel = (Array.isArray(optionen.tunnel) ? optionen.tunnel : optionen.tunnel ? [optionen.tunnel] : [])
    .map((t) => bereich(t.kmVon, t.kmBis)).filter(Boolean);

  const signale = [["klein", b[0], -1], ["gross", b[1], 1]].map(([ende, grenze, richtung]) => {
    let km = rund3(grenze + (richtung * (abstand ?? 0)) / 1000);
    let vorPortal = false;
    // « Zur Abriegelung eines Gleises im Tunnel oder in dessen Nähe » : hors du tunnel.
    for (const [t0, t1] of tunnel) {
      if (km > t0 - EPS && km < t1 + EPS) { km = richtung < 0 ? t0 : t1; vorPortal = true; }
    }
    if (vorPortal) hinweise.push("sh2_ausserhalb_tunnel");
    return { signal: "Sh 2", ende, grenzeKm: grenze, km, sicherheitsabstandM: abstand, abstandIstM: Math.round(Math.abs(km - grenze) * 1000), vorPortal };
  });
  return { signale, anzahl: signale.length, kmVon: b[0], kmBis: b[1], ort, grenzenAusBetra: Boolean(ausBetra), hinweise: [...new Set(hinweise)] };
}

// ─────────────────────────────────────────────────────────────────────
//  5. La caténaire
// ─────────────────────────────────────────────────────────────────────

/** [R] 3.3.27 : distance minimale aux parties sous tension, selon la tension nominale. */
export function schutzabstand(nennspannungKV) {
  if (!istZahl(nennspannungKV) || nennspannungKV <= 0) return { fehler: "nennspannung_fehlt" };
  if (nennspannungKV > 110) return { fehler: "nennspannung_ueber_110" };
  const m = nennspannungKV <= 1.5 ? 1 : nennspannungKV <= 30 ? 1.5 : 2;
  // Machine reliée à la Bahnerde ET bridée par un dispositif technique.
  const maschineM = nennspannungKV <= 15 ? 0.3 : nennspannungKV <= 30 ? 0.5 : null;
  return { abstandM: m, maschineGeerdetBegrenztM: maschineM };
}

/**
 * Ce que les sources publiques fixent près d'une caténaire :
 *   · [R] 3.3.26 : en principe on met hors tension, on vérifie, on sécurise ;
 *   · [R] 3.3.27 : sinon le Schutzabstand (1,5 m de 1 à 30 kV) ;
 *   · [S] 301.1001 : les Fahrleitungssignale marquent aussi les sections
 *     coupées ; El 6 = « Halt für Fahrzeuge mit gehobenen Stromabnehmern » ;
 *   · [F] 408.4851 Abschn. 3 : une voie à caténaire coupée ne se ferme pas,
 *     mais n'est pas parcourue pantographe levé.
 * Le nombre et la place des Erdungsgarnituren et des signaux El 6 relèvent
 * de règles de la DB qui ne sont pas publiques (Ril 132.0123, 462) et de la
 * Betra : ils se SAISISSENT. Sans saisie, le module propose El 6 aux deux
 * bouts de la section coupée, marqué `vorschlag`, et ne propose aucune terre.
 *
 * @param {object} zone  { kmVon, kmBis } du chantier
 * @param {object} optionen  { ausgeschaltet, schaltKmVon, schaltKmBis, el6:[km], erdungen:[km], erdungsgarniturenAnzahl }
 */
export function oberleitung(zone, optionen = {}) {
  const w = werteVon(optionen);
  const s = schutzabstand(w.oberleitungNennspannungKV);
  if (s.fehler) return { fehler: s.fehler };
  const kopf = { nennspannungKV: w.oberleitungNennspannungKV, schutzabstandM: s.abstandM, maschineGeerdetBegrenztM: s.maschineGeerdetBegrenztM };
  if (optionen.ausgeschaltet !== true) return { ...kopf, ausgeschaltet: false, signale: [], erdungen: [], hinweise: ["oberleitung_unter_spannung"] };

  const schalt = bereich(optionen.schaltKmVon, optionen.schaltKmBis);
  if (!schalt) return { fehler: "schaltabschnitt_fehlt" };
  const hinweise = [];
  const arbeit = bereich(zone && zone.kmVon, zone && zone.kmBis);
  if (arbeit && (arbeit[0] < schalt[0] - EPS || arbeit[1] > schalt[1] + EPS)) hinweise.push("arbeitsstelle_ausserhalb_schaltabschnitt");

  const eingetragen = (optionen.el6 || []).map(kmZahl).filter((k) => k != null);
  const signale = (eingetragen.length ? eingetragen : schalt).map((km) => ({ signal: "El 6", km, vorschlag: !eingetragen.length }));
  if (!eingetragen.length) hinweise.push("el6_standort_nach_betra");

  const erdungen = (optionen.erdungen || []).map(kmZahl).filter((k) => k != null).map((km) => ({ km, innerhalb: km >= schalt[0] - EPS && km <= schalt[1] + EPS }));
  if (erdungen.some((e) => !e.innerhalb)) hinweise.push("erdung_ausserhalb_schaltabschnitt");
  const anzahl = erdungen.length || (istZahl(w.erdungsgarniturenAnzahl) ? w.erdungsgarniturenAnzahl : null);
  if (anzahl == null) hinweise.push("bahnerdung_angaben_fehlen");

  return {
    ...kopf, ausgeschaltet: true, schaltKmVon: schalt[0], schaltKmBis: schalt[1], laengeM: Math.round((schalt[1] - schalt[0]) * 1000),
    signale, erdungen, erdungsgarniturenAnzahl: anzahl, hinweise,
  };
}

// ─────────────────────────────────────────────────────────────────────
//  7. Tunnels, plus de 200 km/h, petits groupes, traversée, chemin
// ─────────────────────────────────────────────────────────────────────

/**
 * [R] 5.13 (tout tunnel) et 5.7.3 (lignes à plus de 200 km/h), [C] C 439.
 * @param {Array} gleise  les voies du plan { art, kmVon, kmBis, vArbeitKmh, vZulKmh }
 * @param {object} optionen  { tunnel:{kmVon,kmBis,nischen}, aglGesperrt }
 */
export function tunnelPruefung(gleise, optionen = {}) {
  const w = werteVon(optionen);
  const t = optionen.tunnel && bereich(optionen.tunnel.kmVon, optionen.tunnel.kmBis);
  if (!t) return { fehler: "tunnel_km_fehlt" };
  const betroffen = (gleise || []).filter((g) => { const b = bereich(g.kmVon, g.kmBis); return b && b[0] < t[1] && b[1] > t[0]; });
  if (!betroffen.length) return { betroffen: false, kmVon: t[0], kmBis: t[1], hinweise: [] };
  const hinweise = [];
  const nischen = optionen.tunnel.nischen;
  const vNgl = Math.max(0, ...betroffen.filter((g) => g.art === "ngl").map((g) => fahrtenV(g) || 0));
  const sfs = (gleise || []).some((g) => (g.vZulKmh || 0) > w.sfsGrenzeKmh);
  const gesperrt = optionen.aglGesperrt;
  if (nischen == null) hinweise.push("tunnel_nischen_angabe_fehlt");
  if (nischen === false) {
    if (gesperrt === false) hinweise.push("tunnel_ohne_nischen_agl_sperren");
    if (vNgl > w.tunnelVMaxNglKmh) hinweise.push("tunnel_ohne_nischen_ngl_ueber_120");
  }
  let arbeitsunterbrechung = null;
  if (sfs) {
    if (gesperrt === false) hinweise.push("tunnel_sfs_agl_sperren");
    if (vNgl > w.tunnelSfsVMaxNglKmh) hinweise.push("tunnel_sfs_ngl_ueber_160");
    arbeitsunterbrechung = vNgl > w.tunnelVMaxNglKmh;
  }
  // Le signal Sh 2 ne se pose pas dans le tunnel ([S] 301.0601 Abschn. 4 (7)).
  hinweise.push("sh2_ausserhalb_tunnel");
  return { betroffen: true, kmVon: t[0], kmBis: t[1], nischen: nischen ?? null, schnellfahrstrecke: sfs, vNglKmh: vNgl || null, arbeitsunterbrechung, hinweise };
}

/**
 * [R] 5.7.1 : au-delà de 200 km/h (hors tunnel) la voie de travail se ferme ;
 * jusqu'à 280 km/h dans la voie voisine, son Gleisbereich ne s'approche pas et
 * se balise ; le travail s'interrompt à chaque circulation, sinon 160 km/h au
 * plus. Le tableau de l'Anhang 1 s'arrête à 280 km/h.
 */
export function hochgeschwindigkeit(gleise, optionen = {}) {
  const w = werteVon(optionen);
  const liste = gleise || [];
  const vMax = Math.max(0, ...liste.map((g) => Math.max(g.vZulKmh || 0, g.vArbeitKmh || 0)));
  if (vMax <= w.sfsGrenzeKmh) return { betroffen: false, vMaxKmh: vMax || null, hinweise: [] };
  const hinweise = [];
  if (optionen.aglGesperrt === false) hinweise.push("agl_ueber_200_sperren");
  const vNgl = Math.max(0, ...liste.filter((g) => g.art === "ngl").map((g) => fahrtenV(g) || 0));
  if (vNgl > 280) hinweise.push("geschwindigkeit_ueber_280");
  if (vNgl > 0) hinweise.push("ngl_gleisbereich_kennzeichnen");
  if (vNgl > w.sfsNglOhneUnterbrechungMaxKmh) hinweise.push("ngl_ueber_160_arbeit_unterbrechen");
  return { betroffen: true, vMaxKmh: vMax, vNglKmh: vNgl || null, arbeitsunterbrechung: vNgl > 0, hinweise };
}

/**
 * [R] 5.6 : jusqu'à 3 Versicherte, dont l'un sécurise, pour des travaux courts
 * et de faible ampleur. Frist de 20 s au moins, Räumzeit de 5 s au plus
 * incluse, 200 km/h au plus, et le Beginn der Annäherungsstrecke doit se voir.
 * @param {object} eingabe  { versicherte, vKmh, raeumzeitS, sichtweiteM }
 */
export function selbstsicherung(eingabe = {}, optionen = {}) {
  const w = werteVon(optionen);
  const n = versicherteZahl(eingabe.versicherte);
  if (n == null || n < 1) return { fehler: "versicherte_fehlen" };
  if (!istZahl(eingabe.raeumzeitS) || eingabe.raeumzeitS < 0) return { fehler: "raeumzeit_fehlt" };
  const regeln = optionen.werte || regelwerk(optionen.haus, optionen).werte;
  const zuschlag = regeln.sicherheitszuschlagS;
  const fristS = Math.max(w.kleingruppeFristMinS, hausregelnWirkenAn() ? regeln.fristMinBisDreiVersicherteS || 0 : 0, eingabe.raeumzeitS + zuschlag);
  const as = annaeherungsstrecke(eingabe.vKmh, fristS);
  if (as.fehler) return { fehler: as.fehler };
  const hinweise = [];
  if (n > w.kleingruppeMax) hinweise.push("kleingruppe_mehr_als_drei");
  if (eingabe.raeumzeitS > w.kleingruppeRaeumzeitMaxS) hinweise.push("kleingruppe_raeumzeit_ueber_5");
  if (eingabe.vKmh > w.kleingruppeVMaxKmh) hinweise.push("kleingruppe_ueber_200");
  if (!istZahl(eingabe.sichtweiteM)) hinweise.push("sichtweite_fehlt");
  else if (eingabe.sichtweiteM < as.meter) hinweise.push("sichtweite_reicht_nicht");
  const g = gefahrenbereich(eingabe.vKmh, { bisDreiVersicherte: n <= w.kleingruppeMax });
  return { versicherte: n, fristS, raeumzeitS: eingabe.raeumzeitS, zuschlagS: zuschlag, annaeherungsstreckeM: as.meter, gefahrenbereichM: g.fehler ? null : g.bM, hinweise };
}

/**
 * [R] 5.10.2 avec 5.7.2 : une voie ne se traverse qu'après s'être assuré
 * qu'aucune circulation n'approche ; la Frist est de 20 s au moins. La
 * distance de vue qu'il faut est donc l'Annäherungsstrecke de 20 s.
 * @param {object} eingabe  { vKmh, sichtweiteM }
 */
export function gleisquerung(eingabe = {}, optionen = {}) {
  const w = werteVon(optionen);
  const as = annaeherungsstrecke(eingabe.vKmh, w.querungFristMinS);
  if (as.fehler) return { fehler: as.fehler };
  const hinweise = [];
  if (!istZahl(eingabe.sichtweiteM)) hinweise.push("sichtweite_fehlt");
  else if (eingabe.sichtweiteM < as.meter) hinweise.push("sichtweite_reicht_nicht");
  return { fristS: w.querungFristMinS, sichtweiteErforderlichM: as.meter, sichtweiteM: istZahl(eingabe.sichtweiteM) ? eingabe.sichtweiteM : null, abstandStehendeFahrzeugeM: 2, hinweise };
}

/**
 * [R] 5.10.1 : le chemin se fait hors du Gleisbereich ; sinon il se sécurise.
 * La BzS l'écrit en 2.11 ; ce contrôle relève seulement qu'une traversée y
 * est prévue, pour rappeler la Frist de 20 s.
 */
export function wegZurArbeitsstelle(modell) {
  const text = (modell && modell.texte && modell.texte["2.11"]) || "";
  const leer = !text.trim() || /^entfällt\.?$/i.test(text.trim());
  const querung = !leer && /überquer|überschreit|\bqueren|querung/i.test(text);
  return { vorgabe: leer ? null : text, querung, hinweise: querung ? ["weg_gleisquerung_frist_20"] : [] };
}

// ─────────────────────────────────────────────────────────────────────
//  L'ensemble : pour un plan lu, ce qui s'applique et ce que cela donne
// ─────────────────────────────────────────────────────────────────────

/**
 * @param {object} modell   rendu par siplaModell()
 * @param {object} plan     rendu par planen(modell, …)
 * @param {object} optionen le dossier : paramètres de ce fichier et de regelwerk.js, plus
 *   { gleisWerte: { ngl1: {seitlicherGleisbereichM, gleisabstandM, …} }, versicherte, tunnel,
 *     oberleitung, sperrung: { agl1: {sperrKmVon, sperrKmBis} }, posten: {…}, faOeffnungen, … }
 * @returns {{anwendbar:string[], postenplaene:Array, ueberwachung:Array, absperrposten:Array,
 *   festeAbsperrungen:Array, sperrsignale:Array, oberleitung:object|null, raum:Array,
 *   tunnel:object|null, hochgeschwindigkeit:object, weg:object, hinweise:Array}}
 */
export function weitereVon(modell, plan, optionen = {}) {
  const rw = regelwerkWeitere(optionen.haus, optionen);
  const opt = { ...optionen, weitereWerte: rw.werte, werte: (plan && plan.regelwerk && plan.regelwerk.werte) || regelwerk(optionen.haus, optionen).werte };
  const hinweise = rw.verstoesse.map((v) => ({ code: v.code, name: v.parameter, typ: "regelwerk" }));
  const gleise = (modell && modell.gleise) || [];
  const schluessel = (g) => `${g.art}${g.nr}`;
  const rechnung = (g) => ((plan && plan.rechnungen) || []).find((r) => r.gleis === schluessel(g)) || {};
  const jeGleis = (g) => (optionen.gleisWerte && optionen.gleisWerte[schluessel(g)]) || {};
  const erstes = (modell && modell.abschnitte1 && modell.abschnitte1[0]) || {};
  const melde = (typ, gleis, r) => {
    if (r.fehler) hinweise.push({ code: r.fehler, gleis, typ });
    for (const code of r.hinweise || []) hinweise.push({ code, gleis, typ });
  };

  // La voie de travail est-elle fermée ? `null` : pas de voie de travail.
  const agl = gleise.filter((g) => g.art === "agl");
  const aglGesperrt = !agl.length ? null
    : agl.every((g) => String(rechnung(g).verfahren || "").startsWith("sperrung")) && !gleise.some((g) => g.lage === "im_nicht_gesperrten_agl");
  const versicherte = optionen.versicherte ?? (modell.abschnitte1 || []).map((a) => versicherteZahl(a.beschaeftigte)).reduce((s, n) => (s == null || n == null ? null : s + n), 0);
  const ort = arbeitsortVon(plan, erstes);

  const postenplaene = ((plan && plan.blaetter) || []).filter((b) => b.blattArt === "postenplan").map((b) => {
    const r = postenplan(b, { ...opt, ...(optionen.posten || {}), nichtGesperrtesAgl: b.schutzgleisArt === "agl", arbeitsstelleLaengeM: ort.laengeM });
    melde("postenplan", (b.schutzgleise || []).join(" / "), r);
    return { blatt: b, ...r };
  });

  // Un Überwachungsposten fait partie de la mesure : son nombre se saisit.
  const ueberwachung = gleise.filter((g) => String(rechnung(g).verfahren || "").endsWith("_ueberwachung")).map((g) => {
    const n = istZahl((optionen.posten || {}).ueberwachungspostenAnzahl) ? optionen.posten.ueberwachungspostenAnzahl : null;
    const r = { gleis: schluessel(g), name: g.name, anzahl: n, hinweise: n == null ? ["ueberwachungsposten_anzahl_fehlt"] : [] };
    melde("ueberwachung", r.gleis, r);
    return r;
  });

  const mit = (praefix) => gleise.filter((g) => String(rechnung(g).verfahren || "").startsWith(praefix));

  const asp = mit("absperrposten").map((g) => {
    const r = absperrposten({ ...g, ...jeGleis(g) }, { ...opt, versicherte, aglGesperrt });
    melde("absperrposten", schluessel(g), r);
    return { gleis: schluessel(g), name: g.name, ...r };
  });

  const fa = mit("feste_absperrung").map((g) => {
    const r = festeAbsperrungPlanung({ ...g, ...jeGleis(g) }, { ...opt, ...jeGleis(g), verfahren: rechnung(g).verfahren });
    // Les alertes de longueur sortent déjà de planen() : seules les neuves remontent ici.
    const schon = new Set(((plan.festeAbsperrungen || []).find((f) => f.gleis === schluessel(g)) || {}).hinweise || []);
    melde("feste_absperrung", schluessel(g), { ...r, hinweise: (r.hinweise || []).filter((c) => !schon.has(c)) });
    return { gleis: schluessel(g), name: g.name, ...r };
  });

  const sh2 = mit("sperrung").map((g) => {
    const r = sperrsignale(g, { ...opt, ort: optionen.ort ?? erstes.ort, tunnel: optionen.tunnel, ...((optionen.sperrung || {})[schluessel(g)] || {}) });
    melde("sperrsignale", schluessel(g), r);
    return { gleis: schluessel(g), name: g.name, ...r };
  });

  const raum = gleise.filter((g) => fahrtenV(g) != null && g.fahrten !== false).map((g) => {
    const r = raumPruefung({ ...g, ...jeGleis(g) }, { ...opt, ...jeGleis(g), verfahren: rechnung(g).verfahren });
    melde("raum", schluessel(g), r);
    return { gleis: schluessel(g), name: g.name, ...r };
  });

  let ol = null;
  if (optionen.oberleitung) {
    const zonen = gleise.map((g) => bereich(g.kmVon, g.kmBis)).filter(Boolean);
    const zone = zonen.length ? { kmVon: Math.min(...zonen.map((z) => z[0])), kmBis: Math.max(...zonen.map((z) => z[1])) } : null;
    ol = oberleitung(zone, { ...opt, ...optionen.oberleitung });
    melde("oberleitung", null, ol);
  }

  let tunnel = null;
  if (optionen.tunnel) {
    tunnel = tunnelPruefung(gleise, { ...opt, aglGesperrt });
    melde("tunnel", null, { ...tunnel, hinweise: (tunnel.hinweise || []).filter((c) => c !== "sh2_ausserhalb_tunnel" || !sh2.length) });
  }
  const hg = hochgeschwindigkeit(gleise, { ...opt, aglGesperrt });
  melde("hochgeschwindigkeit", null, hg);
  const weg = wegZurArbeitsstelle(modell);
  melde("weg", null, weg);

  const anwendbar = [
    postenplaene.length && "postenplan", ueberwachung.length && "ueberwachung", asp.length && "absperrposten",
    fa.length && "feste_absperrung", sh2.length && "sperrsignale", ol && "oberleitung", raum.length && "raum",
    tunnel && tunnel.betroffen && "tunnel", hg.betroffen && "hochgeschwindigkeit", weg.vorgabe && "weg",
  ].filter(Boolean);

  return {
    anwendbar, aglGesperrt, versicherte: versicherte ?? null,
    postenplaene, ueberwachung, absperrposten: asp, festeAbsperrungen: fa, sperrsignale: sh2,
    oberleitung: ol, raum, tunnel, hochgeschwindigkeit: hg, weg, hinweise,
    regelwerk: { werte: rw.werte, herkunft: rw.herkunft },
  };
}

/** La longueur du chantier telle que planen() l'a lue (Abschnitt 1.3). */
function arbeitsortVon(plan, erstes) {
  const a = (plan && plan.arbeitsstelle) || {};
  return { laengeM: istZahl(a.laengeM) ? a.laengeM : istZahl(erstes.laengeM) ? erstes.laengeM : null };
}
