// ============================================================
//  Logic Materialwirtschaft — fonctions PURES (testées).
//  P5 (Wortlaut 17.07/18.07 : « le suivi du matériel doit être amélioré …
//   Bestand & radar doivent être mieux programmés … le Verlauf par jour,
//   semaine et mois »  ·  correction 18.07 : « le bestant radar ds materiel
//   doit etre rempli ds l application … ca doit etre l inventaire de tout
//   les materiel du laga … il doit pouvoir suivre tt ces materiel en temps
//   reel »).
//
//  Le Materialwirtschaft NE CRÉE PAS le matériel de chantier — c'est
//  l'Einsatzleiter qui le programme dans l'Einsatz-Tabelle (mosaïque, jour
//  par jour). Ce module dérive de la planification le VERLAUF des mouvements ;
//  et il tient un VRAI INVENTAIRE du Lager (articles + quantités, saisi/édité
//  dans l'app), suivi en TEMPS RÉEL : chaque sortie vers un chantier / retour
//  (Verlauf) recalcule le stock disponible → Nachbestell-Radar (verfügbar
//  sous le seuil min) et RÜCKGABEN OFFEN (`offeneRueckgaben`, le seul
//  « Rückgabe-Radar » de l'app depuis le n°309 / Wortlaut 164). À côté, et
//  volontairement à part : `planDraussenVorwochen`, la liste du PLAN.
//
//  NB — Les Kraftstoffkosten N'ONT PLUS RIEN À FAIRE ici (correction N1,
//  Wortlaut 18.07 : « le krafstoßkosten n a rien a faire ds material ca doit
//  etre uniquement au krafstoß ») : le suivi des coûts carburant vit dans le
//  profil Kraftstoff. Et la Bestellung/gestion des PSA/Kleidung/Warnwesten
//  relève de la VERWALTUNG, pas d'ici. Material = matériel de chantier + Lager.
// ============================================================
import { tagGeplant } from "../../lib/tagMarken.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js";
import { revDate, dayDate, isoDay, berlinTeile, berlinInstant, monthKey, monthLabel } from "../../lib/dates.js";
import { clean } from "../../lib/format.js"; import { artikelPreis } from "../standardwerte/katalog.js"; import { standardJetzt } from "../standardwerte/jetzt.js";   // C2-EINSTELLEN W8 (standardwerte:rechnen_1223)
import { MAT_STATUS, niemandVorOrt } from "../../lib/woche.js";
import { statusWirkung } from "../../lib/lohn.js";
import { periodenKey, periodenLabel } from "../kraftstoff/logic.js";
// 01.10.2026 · décision 38 — la règle du Verbrauch par article (fichier pur, sans import).
import { verbrauchSaldo, verbrauchsartVon, verbrauchSoldiert, VERBRAUCH_SALDO_FELD } from "./verbrauchsart.js"; import { lagerPositionen, lagerVerteilen, engpassZeilen } from "./lagerBedarf.js"; import { artikelFuerName, gleichesMaterial, einheitFamilie, einheitWort, artikelEinheit, stueckGanzFehlerEinheit, STUECK_NICHT_GANZ, stueckFamilienAn } from "./materialName.js"; import { tt } from "../../i18n.js"; import { ersterGesperrterMonat } from "../../lib/bugs947/monatsgarde.js"; import { uebergabeWort } from "./ausgabeArtWort.js";   // SIM5 ABW-X04 : la cloture du mois, demandee a l autorite unique
export { periodenKey, periodenLabel };
export { MAT_STATUS };

// Statuts où le matériel est « draußen » (pas rentré) → listes de retour.
export const DRAUSSEN_STATUS = ["auf Baustelle", "bei Mitarbeiter"];
import { RADAR_TAGE } from "../../lib/warnFristen1225.js"; export { RADAR_TAGE };

// ============================================================
//  R11 · A12 (03.09.2026) — LE TEMPS DU MAGASIN EST CELUI DE BERLIN,
//  ET UN JOUR N'EST PAS 86 400 000 MILLISECONDES.
//
//  MESURÉ le 03.09 (dossier R11, VII, A12) et NON RÉPARÉ ce tick-là : deux
//  défauts jumeaux, tous deux dans ce fichier.
//   ① `baustelleEnde` posait la fin du dernier jour d'Einsatz à 23:59:59
//      avec `setHours` — c'est-à-dire dans le fuseau du RUNTIME. Un
//      navigateur (ou un serveur de rendu) hors d'Europe/Berlin déclarait
//      l'Einsatz fini plusieurs heures trop tôt ou trop tard, et le
//      matériel passait « überfällig » — donc le Mitarbeiter notifié
//      « Rückgabe fällig » — pendant que l'équipe travaillait encore.
//      Étalon n°252 : Berlin, jamais UTC, jamais le fuseau du lecteur.
//   ② les 7 jours de l'union (Wortlaut 160 ①) se comptaient en
//      `RADAR_TAGE * 86400000`. Or les deux nuits de bascule d'heure font
//      des journées de 23 h et de 25 h : un cône sorti le 22.10 à 08:00 et
//      regardé le 29.10 à 08:00 (heure de Berlin) est dehors depuis SEPT
//      jours calendaires, mais depuis 169 heures — le radar tirait un jour
//      trop tôt, chaque automne, sur tout le matériel de la maison.
//
//  `src/lib/dates.js` est L'AUTORITÉ DES JOURS, et depuis BUGS-947 (lot L04,
//  16.10.2026) elle expose aussi L'HEURE MURALE : `berlinTeile` lit les six
//  nombres de l'horloge de Berlin, `berlinInstant` rend l'instant qu'une
//  heure murale désigne. Les trois lecteurs qui vivaient ICI — le formateur
//  `Intl`, le décalage, et l'inverse à deux passes — ont été SUPPRIMÉS au
//  profit de ces deux portes : c'était la même règle de fuseau écrite une
//  deuxième fois. `berlinPlusTage` et `berlinTagEnde` ci-dessous ne changent
//  pas d'un caractère ; le banc `bugs947/l04/berlinInstant.test.js` ③ mesure
//  l'égalité des deux écritures, instant pour instant, sur les deux nuits de
//  bascule — c'est lui qui a autorisé la substitution.
//
//  « älter als 7 Tage » garde exactement la frontière que la maison mesure
//  déjà (n°305 ⑤ : sept jours pile ne sont pas « plus vieux que sept
//  jours », une milliseconde plus tôt oui) : on ne compare pas des numéros
//  de jour, on avance l'horodatage de sortie de N jours CALENDAIRES à
//  Berlin — même heure au mur — et on regarde s'il est déjà passé.
// ============================================================
/** `x` avancé de `n` jours CALENDAIRES de Berlin, à la même heure murale.
 *  C'est la différence avec `+ n * 86400000` : la nuit de bascule compte
 *  pour un jour, qu'elle dure 23 h ou 25 h. */
export function berlinPlusTage(x, n) {
  const d = revDate(x);
  if (!d || isNaN(d)) return null;
  const t = berlinTeile(d);
  return berlinInstant(t.jahr, t.monat, t.tag + n, t.stunde, t.minute, t.sekunde,
    d.getTime() - Math.floor(d.getTime() / 1000) * 1000);
}
/** Dernier instant (23:59:59) du jour de Berlin auquel `x` appartient. */
export function berlinTagEnde(x) {
  const d = revDate(x);
  if (!d || isNaN(d)) return null;
  const t = berlinTeile(d);
  return berlinInstant(t.jahr, t.monat, t.tag, 23, 59, 59);
}
/** « plus vieux que `tage` jours » — la question exacte du Wortlaut 160 ①. */
export function aelterAlsTage(seit, now, tage) {
  const grenze = berlinPlusTage(seit, tage);
  const jetzt = revDate(now);
  return !!(grenze && jetzt && !isNaN(jetzt) && grenze.getTime() < jetzt.getTime());
}

/** BUGS-947 · S175-3 — LE POINT DES MILLIERS N'EST PAS UNE VIRGULE DECIMALE.
 *
 *  `replace(",", ".")` ne remplacait que la PREMIERE virgule et gardait les
 *  points : « 1.250 » rendait 1,25 et « 1.250,5 » rendait 1,25 lui aussi. Un
 *  millier saisi au clavier allemand etait donc lu mille fois trop petit, en
 *  silence — et ce lecteur est celui de toutes les quantites ET des prix
 *  (`repository.js#zahl`).
 *
 *  La regle est STRICTE, pour ne pas voler sa decimale a « 2.5 » : le point
 *  ne tombe que devant un groupe de TROIS chiffres qui n'est pas suivi d'un
 *  quatrieme. « 2.5 », « 14.50 » et « 1.2500 » gardent leur ancienne lecture.
 *  C'est la meme regle que `bewegung.js#deZahlText`, qui lit la forme STRICTE
 *  de la meme maison : une seule facon de lire un nombre allemand. */
const DE_TAUSENDERPUNKT = /(\d)\.(?=\d{3}(?!\d))/g;

/** Nombre en tête d'une quantité libre (« 2 Rollen » → 2 ; « » → null). */
export function mengeZahl(menge) {
  if (menge == null || menge === "") return null;
  const m = String(menge).replace(DE_TAUSENDERPUNKT, "$1").replace(/,/g, ".")
    .match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
} /** P084-04 : le juge STRICT d'un champ numérique — tout le texte doit être UN nombre (« 2-3 », « 1e3 », « 5 bis 7 » : NaN ; « −5 » se lit −5). `mengeZahl` reste pour les textes libres. */ export function zahlStreng(v) { if (v == null || String(v).trim() === "") return null; const s = String(v).trim().replace(/\s*€$/, "").replace(/^[−–]/, "-"); return /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(s) || /^-?\d+\.\d+$/.test(s) ? mengeZahl(s) : NaN; }

/** Clé de rapprochement d'un nom d'article (Verlauf ↔ inventaire) :
 *  minuscules, trim, espaces compactés. */
export function normName(s) {
  const roh = String(s == null ? "" : s);
  if (roh.length > 256) return normNameRoh(roh);
  let r = NORM_NAME_PUFFER.get(roh);
  if (r === undefined) { r = normNameRoh(roh); if (NORM_NAME_PUFFER.size >= 20000) NORM_NAME_PUFFER.clear(); NORM_NAME_PUFFER.set(roh, r); }
  return r;
}
// r3638 TEMPO-MAT (Deploy-Profil 01:29Z, material/logic.js:127) : normName läuft in den
// Schleifen der Kette je Bewegung × Paar. Eine reine Funktion der Zeichenkette — dasselbe
// Ergebnis, aus dem Puffer (Muster funktionen.js:27 GROSS_PUFFER).
const NORM_NAME_PUFFER = new Map();
function normNameRoh(roh) { return roh.trim().toLowerCase().replace(/\s+/g, " "); }
/** 16.10.2026 (ordre de Proprietaire) — l'unité se compare par sa famille, pas
 *  par sa lettre : « m », « Meter », « meter » sont UNE unité ; « Stk »,
 *  « Stück » aussi. Tout le reste se compare tel quel, en minuscules. */
export function normEinheit(s) {
  const e = String(s == null ? "" : s).trim().toLowerCase();
  if (!e) return "";
  if (["m", "meter", "mtr", "lfm"].includes(e)) return "meter";
  if (["stk", "stück", "stueck", "st"].includes(e)) return "stück";
  return e;
} /** P034-02 : une unité comptée à la pièce (Stück, Paar, Satz, Set) ne se coupe pas — Meter, Kilo, Liter gardent leurs décimales. Même phrase que P004-01. Un article SANS unité n'est pas jugé (n394 ③ ; tout article créé par l'app porte une unité, logic.js neuerArtikel). */ export function mengeGanzFehler(einheit, menge) { const m = mengeZahl(menge); if (stueckFamilienAn()) return m != null && Number.isFinite(m) && clean(einheit) && stueckGanzFehlerEinheit(einheit, Math.abs(m)) ? STUECK_NICHT_GANZ : null; /* 37 (ba-21, tid4) : sous l'interrupteur, le MÊME juge que les cinq portes (table des familles : Stck, pcs, Stücke…) ; l'article sans unité reste non jugé (n394 ③). AUS = ci-dessous, la prod. */ return m != null && Number.isFinite(m) && !Number.isInteger(m) && ["stück", "paar", "satz", "set"].includes(normEinheit(einheit)) ? STUECK_NICHT_GANZ : null; }

// ============================================================
//  05.09.2026 · S33, CONFIRMATION KONF2 — QUI EST « EINGEPLANT » SUR CE
//  CHANTIER : une seule autorité, au lieu d'une lecture écrite en clair.
//
//  La liste vivait dans `MaterialVerfolgung` (bloc 20, `geplanteAuf`) et ne
//  lisait QUE le texte de la cellule (`abgerechnet` || `gemeldet`). Or une
//  cellule du plan porte AUSSI l'identifiant de l'homme (`maId` / `abMaId`,
//  `woche.js` l.275) — et c'est LUI qui fait foi partout ailleurs
//  (`personDerZelle`, einsatzsteuerung/logic.js : « le repli sur le nom
//  rendrait un homonyme »). Ici, l'identifiant n'était pas même regardé.
//
//  CE QUE CE SILENCE COÛTE — mesuré à l'écran le 05.09 (KONF2, voie 1,
//  troisième construction) : un homme RÉELLEMENT planifié sur la Baustelle
//  retombait dans le groupe « Andere (Grund Pflicht) ». Deux conséquences,
//  pas une :
//    · l'écran réclame un Grund pour une sortie parfaitement normale — le
//      mesureur n'a jamais pu poser la précondition du scénario ;
//    · surtout, l'`<option>` porte alors l'orthographe DU PLAN, que
//      `MaterialAktionSheet` cherche ensuite dans les Stammdaten pour en
//      tirer `empfaengerId`. Il ne la trouve pas → `empfaengerId` reste
//      `null` → l'Ausgabe est écrite au nom de PERSONNE : pas de cloche au
//      destinataire, et la marque du S33 (`mitarbeiterEntfernt`) ne peut
//      plus jamais la voir.
//
//  Le nom rendu est donc celui des STAMMDATEN dès que l'identifiant de la
//  cellule désigne quelqu'un — c'est exactement le nom que la liste des
//  `<option>` compare, et celui qui rattache l'Ausgabe à un homme.
// ============================================================
export function geplanteNamenAuf(weeks, baustelle, mitarbeiter = []) {
  if (!normName(baustelle)) return [];
  const nachId = new Map((mitarbeiter || [])
    .filter((m) => m && clean(m.id)).map((m) => [String(clean(m.id)), m]));
  const s = new Set();
  for (const w of weeks || []) {
    for (const b of (w && w.blocks) || []) {
      if (!(((b && b.titles) || []).some((t) => normName(t) === normName(baustelle)))) continue;
      for (const p of (b && b.pers) || []) {
        for (const pd of (p && p.perDay) || []) {
          if (!pd) continue;
          // Même ordre que `NAMENSFELDER` (einsatzsteuerung) : abgerechnet d'abord.
          const feld = clean(pd.abgerechnet) ? "abgerechnet" : (clean(pd.gemeldet) ? "gemeldet" : "");
          if (!feld) continue;
          const id = clean(feld === "abgerechnet" ? pd.abMaId : pd.maId);
          const ma = id ? nachId.get(String(id)) : null;
          const n = clean(ma && ma.name) || clean(pd[feld]);
          if (n) s.add(n);
        }
      }
    }
  }
  return [...s].sort((a, b) => a.localeCompare(b, "de"));
}

// Catégories d'articles du Lager (matériel de CHANTIER — pas de PSA/Kleidung,
// qui relèvent de la Verwaltung ; pas de carburant, qui relève de Kraftstoff).
// 23.07 : + catégories BÜRO (2e Lager « Büro & Firmen-Inventar » — ordis,
// chaises, tables… tout le matériel de l'entreprise, avec QR comme le reste).
export const MAT_KATEGORIEN = [
  "erdungsgarnitur",
  "atws_komponenten",
  "sh2_scheiben",
  "el6_signale",
  "lf_signale",
  "feste_absperrung",
  "buep",
  "atws",
  "absperrung",
  "signalmittel",
  "werkzeug",
  "verbrauch",
  "buero_it",
  "buero_moebel",
  "sonstiges",
];

// ---------- 2 Lager : Baustellen-Material et Büro/Firmen-Inventar ----------
export const MAT_LAGER = [["baustelle", "Baustellen-Lager"], ["buero", "Büro & Firmen-Inventar"]];
/** Lager d'un article : champ explicite sinon dérivé de la catégorie. */
export function artikelLager(a) {
  if (a && (a.lager === "buero" || a.lager === "baustelle")) return a.lager;
  return a && String(a.kategorie || "").startsWith("buero_") ? "buero" : "baustelle";
}
export function matLagerLabel(l) { return l === "buero" ? "Büro & Firmen-Inventar" : "Baustellen-Lager"; }
export function matLagerIcon(l) { return l === "buero" ? "🏢" : "🏗"; }
// Feste Material-Stammdaten. Sie werden beim ersten Laden in den Bestand
// übernommen und können anschließend wie jeder andere Artikel ergänzt werden.
export const MATERIAL_STAMMDATEN = [
  ["std-erdungsgarnitur", "Erdungsgarnitur", "signalmittel", "Erdung"],
  ["std-atws-zollner", "ATWS Zollner", "atws", "ATWS", "Meter"],
  ["std-atws-zollner-td", "ATWS Zollner TD", "atws", "ATWS", "Meter"],
  ["std-atws-se", "ATWS SE", "atws", "ATWS", "Meter"],
  ["std-atws-se-td", "ATWS SE TD", "atws", "ATWS", "Meter"],
  ["std-fa-normal", "FA Normal", "absperrung", "FA", "Meter"],
  ["std-fa-magnet", "FA Magnet", "absperrung", "FA", "Meter"],
  ["std-fa-weiche", "FA Weiche", "absperrung", "FA", "Meter"],
  ["std-gleismagnet", "Gleismagnet bis 1000 Hz", "signalmittel", "Signalisierung"],
  ["std-el6-signal", "EL6 Signal", "signalmittel", "Signalisierung"],
  ["std-sh2-scheibe", "SH2 Scheibe", "signalmittel", "Signalisierung"],
  ["std-lf-set", "Set Lf-Signalisierung", "signalmittel", "Signalisierung"],
  ["std-gmsr", "GMSR", "signalmittel", "Signalisierung"],
  ["std-mehrklangsignalhorn", "Mehrklangsignalhorn", "signalmittel", "Signalisierung"],
  ["std-box", "Box", "sonstiges", "Boxen"],
  // ---- 2. Lager : Büro & Firmen-Inventar (23.07) ----
  ["std-buero-computer", "Computer / Laptop", "buero_it", "IT"],
  ["std-buero-monitor", "Monitor", "buero_it", "IT"],
  ["std-buero-drucker", "Drucker", "buero_it", "IT"],
  ["std-buero-handy", "Diensthandy", "buero_it", "IT"],
  ["std-buero-schreibtisch", "Schreibtisch", "buero_moebel", "Möbel"],
  ["std-buero-stuhl", "Bürostuhl", "buero_moebel", "Möbel"],
  ["std-buero-tisch", "Besprechungstisch", "buero_moebel", "Möbel"],
  ["std-buero-schrank", "Aktenschrank", "buero_moebel", "Möbel"],
].map(([id, name, kategorie, gruppe, einheit]) => ({
  //  16.10.2026 (ordre de Proprietaire) : « les mêmes Einheiten doivent être dans
  //  le Lager » — l'ATWS et la FA se planifient en METER (« FA 100 M »,
  //  « ATWS 130 m »), leurs articles d'usine parlent donc Meter aussi.
  id, name, kategorie, gruppe, einheit: einheit || "Stück", bestand: 0, mindest: 0,
  preis: 0, standort: kategorie.startsWith("buero_") ? "Büro" : "Lager", notiz: null, stammdatum: true,
}));
export function matKategorieLabel(k) {
  switch (k) {
    case "erdungsgarnitur": return "A. Erdungsgarnitur";
    case "atws_komponenten": return "B. ATWS inkl. Komponenten";
    case "sh2_scheiben": return "C. Sh2-Scheiben";
    case "el6_signale":  return "D. El6-Signale";
    case "lf_signale":   return "E. Lf";
    case "feste_absperrung": return "F. Feste Absperrung (FA)";
    case "buep":         return "G. BÜP";
    case "atws":        return "ATWS / Warnsysteme";
    case "absperrung":  return "Absperrung";
    case "signalmittel": return "Signalmittel";
    case "werkzeug":    return "Werkzeug & Geräte";
    case "verbrauch":   return "Verbrauchsmaterial";
    case "buero_it":    return "IT & Technik";
    case "buero_moebel": return "Büromöbel & Ausstattung";
    case "sonstiges":
    default:            return "Sonstiges";
  }
}
/** Icône (emoji) d'une catégorie — badge central des QR + puces de liste. */
export function matKategorieIcon(k) {
  switch (k) {
    case "erdungsgarnitur": return "⚡";
    case "atws_komponenten": return "🚨";
    case "sh2_scheiben": return "⛔";
    case "el6_signale":  return "🚩";
    case "lf_signale":   return "🚩";
    case "feste_absperrung": return "🚧";
    case "buep":         return "🚦";
    case "atws":        return "🚨";
    case "absperrung":  return "🚧";
    case "signalmittel": return "🚩";
    case "werkzeug":    return "🔧";
    case "verbrauch":   return "📦";
    case "buero_it":    return "💻";
    case "buero_moebel": return "🪑";
    default:            return "📦";
  }
}

// ---------- Verlauf : tous les mouvements de matériel (toutes les semaines) ----------
/** Aplati le matériel programmé dans la mosaïque en lignes de mouvement,
 *  enrichies (Baustelle, date du jour, statut du jour). Plus récentes d'abord. */
export function materialVerlauf(weeks, { inventar = [], bewegungen = [], rueckgaben = [] } = {}) {
  const teilVon = bewegungenJeArtikel(bewegungen), zuName = new Map(), staende = new Map();   // r3638 TEMPO-MAT : je Artikel EINMAL die Teilliste (bewegungenJeArtikel) und der Stand ; je (Name, Id) einmal die Zuordnung
  const bewVon = (m) => { const n = m && m.name, i = m && m.artikelId, k = `${typeof n}:${n}\u0001${typeof i}:${i}`; if (!zuName.has(k)) zuName.set(k, artikelFuerName(n, inventar, i)); const a = zuName.get(k); if (!a || a.id == null) return bewegungen; return teilVon(a.id); };
  const standVon = (a, bew) => { const s0 = staende.get(a); if (s0 && s0.bew === bew) return s0.st; const st = artikelStand(a, bew); staende.set(a, { bew, st }); return st; };
  const out = []; const statusJe = new Map(); // K4-PERF-MATERIAL 30.10 : materialPlanStatus ne lit de `m` que `name` et `artikelId` — un calcul par (artikelId, nom, Baustelle), pas par ligne (la chaîne était quadratique)
  (weeks || []).forEach((w, wi) => {
    // AUDIT G16 — UN BLOC NULL NE DOIT PAS ÉTEINDRE TOUT LE MATÉRIEL.
    // Le reste de la chaîne (weekEinsaetze, packWeek, les boucles LN, le
    // registre, la facture, le projet) a déjà été blindé contre les vieux
    // KV : celui-ci était le dernier à lire `b.titles` sans regarder si `b`
    // existe. Un seul bloc null dans une semaine — et tout ce qui appelle
    // materialVerlauf tombe : la mosaïque, la tuile du cockpit, la sortie
    // prévue, la liste des jours annulés, l'alerte de pénurie. L'écran du
    // matériel devenait blanc pour une donnée qui ne le concernait même pas.
    if (!w) return;
    (w.blocks || []).forEach((b, bi) => {
      if (!b) return;
      const titel = (d) => clean((b.titles || [])[d]) || (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1)); // ABW-MATERIAL-LAGERABGLEICH-GMSR-CROSS-BAUSTELLE-01 : `titles` est un titre PAR JOUR (`emptyBlock`, woche.js:654) et l idiome de la maison lit celui DU JOUR d abord (woche.js:819) — le premier titre du bloc comptait le materiel de mercredi sur la Baustelle de lundi
      (b.mat || []).forEach((m, mi) => {
        if (!clean(m && m.name)) return; // keine leeren Platzhalter im Verlauf
        const dtag = m.tag ?? 0;
        const date = dayDate(w.monday, dtag);
        const sk = `${typeof (m && m.artikelId)}:${m && m.artikelId}\u0001${typeof (m && m.name)}:${m && m.name}\u0001${titel(dtag)}`; if (!statusJe.has(sk)) statusJe.set(sk, materialPlanStatus(m, titel(dtag), inventar, bewVon(m), rueckgaben, standVon)); const ableitung = statusJe.get(sk);
        out.push({
          wi, bi, mi, tag: w.tag, monday: revDate(w.monday), baustelle: titel(dtag),
          dtag, date, dateIso: date ? isoDay(date) : null,
          artikelId: m.artikelId || ableitung.artikelId || null,
          // AUDIT 06.08 (JOSAN-P1-027) — n°109(b) : « chaque ligne de materiel
          // porte son UNITE a cote de la Menge et s'affiche PARTOUT ou la Menge
          // se montre ». L'unite est saisie et serialisee, mais elle s'arretait
          // au Kasten : le Materialwirt lisait « 250 » sans savoir 250 quoi.
          name: m.name || "", menge: m.menge, einheit: clean(m.einheit) || "",
          //  16.10.2026 (ordre de Proprietaire) : la regle de la ligne voyage —
          //  « taeglich » fera compter la semaine par jour au lieu du sejour.
          regel: m.regel === "taeglich" ? "taeglich" : "",
          status: m.status || ableitung.status,
          statusAutomatisch: ableitung.status,
          standort: m.standort || ableitung.standort,
          dayStatus: (b.days && b.days[dtag] && b.days[dtag].status) || "",
        });
      });
    });
  });
  // Neueste Einsatztage zuerst; innerhalb desselben Tages bleibt die Reihenfolge
  // der Baustellenkästen und Materialzeilen exakt wie im Einsatzplan.
  return out.sort((a, b) => ((b.date && b.date.getTime()) || 0) - ((a.date && a.date.getTime()) || 0)
    || a.bi - b.bi || a.mi - b.mi || a.wi - b.wi);
}

/**
 * Vollständiger, chronologischer Material-Verlauf für die Oberfläche.
 *
 * Die Einsatzplanung bleibt die fachliche Planung. QR-Bewegungen und
 * Rückgabe-Prüfungen werden zusätzlich als unveränderliche Ereignisse
 * eingeblendet, damit Foto, Zustand, Nachricht, Prüfer und Entscheidung auch
 * nach Abschluss der Prüfung nachvollziehbar bleiben.
 */
export function materialDokumentVerlauf(weeks, {
  inventar = [], bewegungen = [], rueckgaben = [], audit = [], plan: planGerechnet = null,   // K4-PERF-MATERIAL : `plan` = le `materialVerlauf` des MÊMES entrées, déjà calculé par l'appelant
} = {}) {
  const artikel = new Map((inventar || []).map((a) => [a.id, a]));
  const plan = (Array.isArray(planGerechnet) ? planGerechnet : materialVerlauf(weeks, { inventar, bewegungen, rueckgaben })).map((v) => ({
    ...v, id: `plan:${v.wi}:${v.bi}:${v.mi}`, quelle: "planung", aktion: "Planung",
    ts: v.date ? v.date.toISOString() : v.monday ? v.monday.toISOString() : null,
    dokumentation: null, fotoId: null, fotoName: null,
  }));

  const qr = (bewegungen || []).map((b) => {
    const a = artikel.get(b.artikelId);
    const d = b.ts ? new Date(b.ts) : null;
    const istRueckgabe = b.typ === "rueckgabe";
    // n°258 — BALAYAGE DE FAMILLE, MÊME MOTIF, AUTRE ÉCRAN.
    //
    // Le Verlauf portait la même lecture trop courte que `materialPlanStatus`
    // et affichait « Ausgabe in Prüfung » sur des Übergaben CLOSES. Mesuré en
    // production, deux lignes du même tableau : le 14.08 11:17 (fehlgeschlagen,
    // rebooké 11:44) et le 14.08 10:06 (annahme abgelehnt, rendu 10:07).
    //
    // On ne renomme rien : le mot de chaque issue est celui que le REPOSITORY
    // écrit déjà dans son audit et dans `logEreignis` (`nachher:`) —
    // « storniert » (l. 561), « Ausgabe fehlgeschlagen » (l. 419),
    // « abgelehnt » (l. 365). Ils sont dans MAT_STATUS, l'écran les peint déjà
    // en rouge (MaterialVerfolgung l. 496) et ils sont traduits en 6 langues.
    // La seule chose qui manquait, c'est que quelqu'un les dise ici.
    const status = istRueckgabe
      ? (b.zustand === "defekt" ? "defekt" : "im Lager")
      : b.storniert ? "storniert"
        : b.fehlgeschlagen ? "Ausgabe fehlgeschlagen"
          : b.annahme === "abgelehnt" ? "abgelehnt"
            : (b.uebergabeArt === "depot" && !b.empfangBestaetigt && !b.annahme ? "Ausgabe in Prüfung"
              : (clean(b.empfaenger) ? "bei Mitarbeiter" : "auf Baustelle"));
    return {
      id: b.id, quelle: b.quelle || "qr", aktion: istRueckgabe
        ? (b.quelle === "rueckgabe_pruefung" ? "Rückgabe freigegeben" : "Rückgabe")
        : (uebergabeWort(b) ? "Ausgabe · " + uebergabeWort(b) : "Ausgabe"),   // HOTFIX ausgabe-art (13.11., nav37 …eqa0) : la colonne « Aktion » se voit à 390 ; les lignes d'avant gardent « Ausgabe »
      ts: b.ts || null, date: d && !isNaN(d) ? d : null,
      dateIso: d && !isNaN(d) ? isoDay(d) : null, tag: "QR", dtag: null,
      baustelle: b.baustelle || "—", artikelId: b.artikelId,
      name: (a && a.name) || b.artikelId, menge: b.menge, status,
      standort: istRueckgabe ? ((a && a.standort) || "Lager") : (b.empfaenger || b.baustelle || "—"),
      zustand: b.zustand || "einsatzbereit", notiz: b.notiz || null,
      wer: b.wer || null, empfaenger: b.empfaenger || null,
      pruefer: b.freigegebenVon || b.pruefer || null,
      pruefNotiz: b.pruefNotiz || null, pruefTs: b.pruefTs || null,
      rueckgabeId: b.rueckgabeId || null, fotoId: b.fotoId || null,
      fotoName: b.fotoName || null,
      dokumentation: b.quelle === "rueckgabe_pruefung"
        ? `Rückgabe geprüft${b.freigegebenVon ? ` von ${b.freigegebenVon}` : ""}`
        : null,
    };
  });

  const pruefungen = [];
  for (const r of rueckgaben || []) {
    const a = artikel.get(r.artikelId);
    const erstellt = r.createdAt ? new Date(r.createdAt) : null;
    pruefungen.push({
      id: `rueckgabe:${r.id}:eingereicht`, quelle: "rueckgabe_pruefung", aktion: "Rückgabe eingereicht",
      ts: r.createdAt || null, date: erstellt && !isNaN(erstellt) ? erstellt : null,
      dateIso: erstellt && !isNaN(erstellt) ? isoDay(erstellt) : null, tag: "QR", dtag: null,
      baustelle: r.baustelle || "—", artikelId: r.artikelId,
      name: (a && a.name) || r.artikelId, menge: r.menge,
      status: "Rückgabe in Prüfung",
      standort: r.baustelle || "—",
      zustand: r.zustand || "einsatzbereit", notiz: r.notiz || null,
      wer: r.maName || null, pruefer: r.pruefer || null,
      pruefNotiz: r.pruefNotiz || null, pruefTs: r.pruefTs || null,
      fotoId: r.fotoId || null, fotoName: r.fotoName || null,
      dokumentation: "Foto und Angaben zur Prüfung eingereicht",
    });
    // Eine Ablehnung erzeugt bewusst keine Bestandsbewegung. Deshalb braucht
    // sie ein eigenes Entscheidungsereignis im Verlauf.
    if (r.status === "abgelehnt" && r.pruefTs) {
      const entschieden = new Date(r.pruefTs);
      pruefungen.push({
        ...pruefungen[pruefungen.length - 1], id: `rueckgabe:${r.id}:abgelehnt`,
        aktion: "Rückgabe abgelehnt", ts: r.pruefTs,
        date: !isNaN(entschieden) ? entschieden : null,
        dateIso: !isNaN(entschieden) ? isoDay(entschieden) : null,
        status: "Rückgabe abgelehnt",
      });
    }
  }

  const adminAudit = (audit || []).filter((a) => a && a.ts &&
    ["bewegung_geloescht", "material_dashboard_zurueckgesetzt"].includes(a.aktion)).map((a) => {
      const d = new Date(a.ts);
      const daten = a.daten || {};
      const art = artikel.get(daten.artikelId);
      return {
        id: `audit:${a.id}`, quelle: "audit", aktion: a.aktion === "bewegung_geloescht"
          ? "Verlaufszeile gelöscht" : "Material-Dashboard zurückgesetzt",
        ts: a.ts, date: !isNaN(d) ? d : null, dateIso: !isNaN(d) ? isoDay(d) : null,
        tag: "AUDIT", dtag: null, baustelle: daten.baustelle || "—",
        artikelId: daten.artikelId || null, name: (art && art.name) || daten.artikelId || "Material",
        menge: daten.menge || a.anzahl || "—", status: "—", standort: "—",
        wer: a.wer || null, notiz: a.grund || null,
        dokumentation: `${a.wer || "Administrator"}${a.grund ? ` · ${a.grund}` : ""}`,
      };
    });

  return [...plan, ...qr, ...pruefungen, ...adminAudit]
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")) || String(a.id).localeCompare(String(b.id)));
}

/** Filtre le Verlauf par période (tag/woche/monat/jahr) + recherche + statut. */
export function verlaufFiltern(verlauf, { periode, ankerIso, suche, status } = {}) {
  const key = periode && periode !== "alle" && ankerIso ? periodenKey(ankerIso, periode) : null;
  const q = (suche || "").toLowerCase();
  return (verlauf || []).filter((v) =>
    (key == null || (v.dateIso && periodenKey(v.dateIso, periode) === key)) &&
    (!q || `${v.name} ${v.baustelle} ${v.standort} ${v.status} ${v.aktion} ${v.zustand} ${v.wer} ${v.empfaenger} ${v.pruefer} ${v.notiz} ${v.pruefNotiz} ${v.dokumentation}`.toLowerCase().includes(q)) &&
    (!status || v.status === status));
}

// ---------- Bestand : dernier état connu par matériel ----------
/** Chronologique (plus ancien → plus récent), on garde la dernière buchung
 *  par nom de matériel ; retour trié par nom. */
export function materialBestand(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.name] = v; });
  return Object.values(m).sort((a, b) => a.name.localeCompare(b.name));
}

// ---------- Plan : encore dehors, sur une semaine passée ----------
/** n°309 — DEUX LISTES PORTAIENT LE MÊME NOM.
 *
 *  WORTLAUT 164 (21.08.2026 — Q9, déléguée par Proprietaire : « q9 et q8 choisi
 *  ce qui est optimal ») : « ① le nom “Rückgabe-Radar” appartient au SEUL
 *  calcul défini par l'entrée 160 : `offeneRueckgaben` sur l'inventaire QR.
 *  ② la tuile de la Geschäftsführung est RENOMMÉE pour dire ce qu'elle
 *  compte […] la POPULATION ne change pas. »
 *
 *  CE QUE CETTE LISTE COMPTE, ET RIEN D'AUTRE : du matériel PLANIFIÉ (une
 *  ligne du Einsatzplan), encore « auf Baustelle » / « bei Mitarbeiter »,
 *  dont le LUNDI DE LA SEMAINE PLANIFIÉE est plus vieux que `RADAR_TAGE`.
 *  Ce n'est pas l'âge d'un mouvement, c'est l'âge d'une semaine de plan —
 *  et cette liste voit du matériel que l'inventaire du Lager ne connaît
 *  pas (donc invisible du QR), tandis qu'elle est aveugle à toute Baustelle
 *  écrasée par `materialBestand` (une seule ligne par NOM) et à toute
 *  semaine de plan future. Les deux populations divergent par nature : ce
 *  qui était un défaut, c'est qu'elles partageaient un nom.
 *
 *  MESURÉ LE 21.08 EN PRODUCTION (RETEST P2 l.165) : semis `P-N307-PLANRADAR`
 *  → la tuile GF alarmait à 1 pendant que `Material ▸ Bestand & Radar` — le
 *  seul écran vers lequel le digest renvoie — affichait « (0) · alles
 *  zurück ». Un seul écran se contredisait.
 *
 *  Le libellé rendu à l'écran vit chez son afficheur
 *  (`koordination/logic.js`), pas ici : ce module calcule, il ne nomme pas. */
export function planDraussenVorwochen(bestand, now = new Date(), tage = RADAR_TAGE) {
  // 03.09.2026 (R11 A12) — même règle des jours que le radar QR : jours
  // CALENDAIRES de Berlin, pas `tage * 86400000` (bloc `aelterAlsTage`).
  return (bestand || []).filter((v) =>
    DRAUSSEN_STATUS.includes(v.status) && v.monday && aelterAlsTage(v.monday, now, tage));
}

// `radarWert` (valeur € de cette liste-là) est RETIRÉ — Wortlaut 164 ④,
// « une valeur que personne ne lit ne reste pas sans verdict ». MOTIF :
// aucun lecteur en production (mesuré le 21.08 : exporté, appelé nulle part
// hors de son propre test) ; la seule valeur € affichée à l'écran est celle
// du radar QR, calculée sur le PRIX DE L'ARTICLE de l'inventaire — source
// unique du stock, Wortlaut 18.07 — et non sur la table `fin.matpreise`,
// que plus aucun écran ne remplit. Garder un second calcul d'euros sous un
// nom qui s'en va aurait recréé la collision que ce défaut supprime.

// ---------- Nachbestell-Radar : quantité connue sous le seuil minimum ----------
/** Compare la dernière quantité connue au Mindestbestand (matmin[name]).
 *  Ne remonte que les matériels avec un seuil défini ET une quantité
 *  numérique en dessous. */
export function nachbestellRadar(bestand, matmin = {}) {
  return (bestand || [])
    .map((v) => {
      const min = mengeZahl((matmin || {})[v.name]);
      const ist = mengeZahl(v.menge);
      if (min == null || ist == null) return null;
      if (ist >= min) return null;
      return { name: v.name, menge: ist, min, fehlt: Math.round((min - ist) * 100) / 100,
        baustelle: v.baustelle, status: v.status, standort: v.standort };
    })
    .filter(Boolean)
    .sort((a, b) => b.fehlt - a.fehlt);
}

// ============================================================
//  INVENTAIRE DU LAGER — vrai stock, suivi en TEMPS RÉEL
//  (Wortlaut 18.07 : « ca doit etre l inventaire de tout les materiel du
//   laga … il doit pouvoir suivre tt ces materiel en temps reel »).
//
//  Modèle : chaque article porte son Gesamtbestand (bestand, physiquement
//  possédé), son Mindestbestand (mindest, seuil de réappro) et son prix
//  unitaire (preis). Le stock DISPONIBLE au Lager (verfügbar) se recalcule
//  en continu = bestand − (quantités actuellement DRAUSSEN, dérivées du
//  Verlauf). Ainsi chaque mouvement de la planification (sortie/retour)
//  met à jour le disponible et déclenche le Nachbestell-Radar.
// ============================================================

/** Dernier état connu du matériel PAR (Baustelle + nom) — garde la
 *  granularité chantier (contrairement à materialBestand, global par nom).
 *  Sert à sommer les quantités « draußen » par article. */
export function bestandJeBaustelle(verlauf) {
  const m = {};
  [...(verlauf || [])]
    .sort((a, b) => (a.monday || 0) - (b.monday || 0) || a.dtag - b.dtag)
    .forEach((v) => { if (v.name) m[v.baustelle + "|" + normName(v.name)] = v; });
  return Object.values(m);
}

/** Quantité actuellement DRAUSSEN par article (clé normName) — somme, sur
 *  toutes les Baustellen, de la dernière buchung en statut draußen. */
export function mengeDraussen(verlauf) {
  const out = {};
  bestandJeBaustelle(verlauf).forEach((v) => {
    if (!DRAUSSEN_STATUS.includes(v.status)) return;
    const key = normName(v.name);
    out[key] = (out[key] || 0) + (mengeZahl(v.menge) || 0);
  });
  return out;
}

/** Inventaire enrichi en TEMPS RÉEL : pour chaque article, quantité draußen
 *  (dérivée du Verlauf), disponible au Lager (bestand − draußen), passage
 *  sous le seuil et valeur. Trié : sous-seuil d'abord, puis par nom. */
export function lagerInventar(inventar, verlauf, { bewegungen = null, verbrauch = null } = {}) {
  // 09.08 : cette fonction recalculait `verfuegbar` de son cote —
  // `bestand - draussen` — au lieu de lire `imLager` d'`artikelStand`. Deux
  // calculs paralleles pour la meme notion : la casse retiree du disponible
  // dans l'un n'atteignait ni ce tableau ni le Nachbestell-Radar. On prend
  // desormais le stand complet, une seule fois, et on s'y tient.
  // BUGS-947 · S175-8 — DEUX ARTICLES DU MEME NOM NE SE PARTAGENT PAS UN
  // STAND. La table etait indexee par `normName(a.name)` : deux articles
  // homonymes — le cas courant d'un doublon de catalogue — s'ecrasaient l'un
  // l'autre, et les DEUX lignes affichaient le stand du DERNIER. L'id est
  // unique par construction ; le nom ne l'est pas, et ne l'a jamais ete.
  const teilVon = bewegungenJeArtikel(bewegungen);   // r3638 TEMPO-MAT : die Bewegungen einmal gelesen, nicht je Artikel
  const stand = Array.isArray(bewegungen)
    ? Object.fromEntries((inventar || []).map((a) => [String(a.id), artikelStand(a, teilVon(a.id), { verbrauch })]))
    : null;
  const draussen = stand ? null : mengeDraussen(verlauf), satz = standardJetzt();   // W8 : null = clé éteinte
  return (inventar || [])
    .map((a) => {
      const bestand = +a.bestand || 0;
      const st = stand ? stand[String(a.id)] : null;
      const d = st ? st.draussen : (draussen[normName(a.name)] || 0);
      const defekt = st ? st.defekt || 0 : 0;
      // 02.09.2026 — decision de Proprietaire, les 245 : le disponible de ce
      // tableau ne descend plus sous zero. L'ANCIENNE REGLE que cela
      // remplace est le choix rendu a l'ecran — `src/legacy/App.jsx`,
      // colonne « Verfügbar » du tableau « INVENTAR — LAGERBESTAND » :
      // `a.verfuegbar<0 ? C.amber : undefined`, un negatif volontairement
      // peint en ambre pour signaler « il y en a plus dehors que possede ».
      // Mesure : bestand repris a 2 alors que 8 sont dehors — le comptoir
      // (`artikelStand.imLager`, l'autorite que `bewegungBuchen` interroge
      // pour refuser une sortie) dit 0, ce tableau disait −6, et
      // `unterMindest` puis `inventarRadar` heritaient du −6
      // (fehlt = mindest − (−6)). Un depot n'a pas de stock negatif : on LIT
      // `imLager` au lieu de refaire la soustraction — ce que la promesse du
      // 09.08, en tete de cette fonction, annoncait deja. Le chemin sans
      // `bewegungen` applique le meme plancher : UNE notion, UN nombre.
      const verfuegbar = st
        ? st.imLager
        : Math.round(Math.max(0, bestand - d - defekt) * 100) / 100;
      const mindest = a.mindest == null || a.mindest === "" ? null : +a.mindest;
      const preis = +a.preis || 0;
      const P = artikelPreis(a, satz), M = mindest == null && satz ? satz.mindest.wert : null;   // W8 : ce qui sert au calcul ; `preis` et `mindest` restent ce que l'on a saisi
      const unterMindest = mindest != null ? verfuegbar < mindest : M != null && verfuegbar < M;
      // 01.10.2026 · DÉCISION 38 — `bestand` reste la valeur SAISIE (celle que
      // l'édition rapide de la table réécrit) ; ce qu'un consommable a perdu
      // par Verbrauch confirmé se lit à côté, nommé, et la valeur du stock se
      // compte sur ce qui reste. Réécrire `bestand` ici ferait éditer à
      // l'humain un nombre qui n'est pas celui qu'il a saisi.
      const ausgebucht = st ? st.verbrauchAusgebucht || 0 : 0;
      const bestandNachVerbrauch = Math.round(Math.max(0, bestand - ausgebucht) * 100) / 100;
      return {
        ...a, bestand, mindest, preis, draussen: d, defekt, verfuegbar, unterMindest,
        verbrauchsart: verbrauchsartVon(a), verbrauchAusgebucht: ausgebucht, bestandNachVerbrauch,
        wertBestand: Math.round(bestandNachVerbrauch * P.preis * 100) / 100,
        wertVerfuegbar: Math.round(Math.max(0, verfuegbar) * P.preis * 100) / 100, ...(P.standard ? { preisStandard: P.preis } : null), ...(M != null ? { mindestStandard: M } : null),
      };
    })
    .sort((a, b) => (b.unterMindest ? 1 : 0) - (a.unterMindest ? 1 : 0)
      || String(a.name).localeCompare(String(b.name), "de"));
}

/** Nachbestell-Radar SUR L'INVENTAIRE réel : articles dont le disponible
 *  est passé sous le Mindestbestand — avec la quantité manquante. */
export function inventarRadar(inventarAngereichert) {
  return (inventarAngereichert || [])
    .filter((a) => a.unterMindest)
    .map((a) => ({ ...a, ...(a.mindest == null && a.mindestStandard != null ? { mindest: a.mindestStandard } : null), fehlt: Math.round(((a.mindest ?? a.mindestStandard) - a.verfuegbar) * 100) / 100 }))
    .sort((a, b) => b.fehlt - a.fehlt);
}

/** Kennzahlen d'inventaire (cockpit / badge) : nb d'articles, total draußen,
 *  nb sous seuil, valeur totale du stock. */
export function inventarKennzahlen(inventarAngereichert) {
  const list = inventarAngereichert || [];
  return {
    artikel: list.length,
    draussen: Math.round(list.reduce((s, a) => s + (a.draussen || 0), 0) * 100) / 100,
    unterMindest: list.filter((a) => a.unterMindest).length,
    wert: Math.round(list.reduce((s, a) => s + (a.wertBestand || 0), 0) * 100) / 100,
  };
}

/** Le libellé allemand de chacun des trois nombres de l'article — le refus le
 *  nomme, l'écran l'affiche. */
const INVENTAR_ZAHL_LABEL = { bestand: "Bestand", mindest: "Mindestbestand",
  preis: "Preis", qrAnzahl: "QR-Anzahl" };

/** Q57 — « le refus du formulaire ment sur son motif » (02.09.2026, agents).
 *  `!(+x.preis >= 0)` attrapait le NÉGATIF et le MAL FORMÉ, et n'accusait que
 *  le signe : « 12,50 » (la seule virgule qu'un clavier DE produise) renvoyait
 *  le magasinier chercher un moins qui n'existe pas. Proprietaire a tranché « bug
 *  franc » : la virgule allemande se LIT, comme `mengeZahl` la lit déjà partout
 *  ailleurs dans le module, et ce qui n'est pas un nombre est refusé en nommant
 *  le FORMAT — un refus dit POURQUOI (doctrine du 09.08, n°289, n°317).
 *  UNE SEULE FOIS LA RÈGLE : la porte discrète de la table (`inventarFeld`,
 *  repository) juge avec cette même fonction. */
export function inventarZahlFehler(feld, wert) {
  const label = INVENTAR_ZAHL_LABEL[feld] || feld;
  if (wert == null || String(wert).trim() === "") return null;
  const n = zahlStreng(wert);
  if (n == null || !Number.isFinite(n)) return `${label} ist keine gültige Zahl`;
  if (n < 0) return `${label} darf nicht negativ sein`;
  return null;
}

/** Validation d'un article d'inventaire (miroir des règles du repository). */
export function inventarArtikelFehler(a) {
  const x = a || {};
  if (!String(x.name || "").trim()) return "Bezeichnung ist Pflicht";
  return inventarZahlFehler("bestand", x.bestand)
    || inventarZahlFehler("mindest", x.mindest)
    || inventarZahlFehler("preis", x.preis)
    // Q56 : `qrAnzahl` n'était validé NULLE PART — ni son signe, ni son
    // format — alors qu'il commande une planche d'étiquettes.
    || inventarZahlFehler("qrAnzahl", x.qrAnzahl);
}

// ============================================================
//  Suivi QR du matériel (Lager ↔ Baustelle) — Wortlaut 19.07.
//  Chaque article du Bestand porte un QR (deep-link ?mat=<id>, scanné par
//  l'appareil photo natif iPhone/Android). On enregistre des BEWEGUNGEN
//  (ausgabe = sortie vers un chantier / rueckgabe = retour au Lager) → état
//  dérivé : combien au Lager, combien sur quelle Baustelle, depuis quand ;
//  et on signale ce qui n'est pas revenu (surtout si le chantier est fini).
// ============================================================
export const MAT_BEWEGUNG_TYP = ["ausgabe", "rueckgabe"];

/** Code court lisible (étiquette + saisie manuelle si pas de scan). */
export function matArtikelCode(artikel) {
  const k = matQrKennung(artikel);   // K4-QR-NEU : un QR renouvelé porte son propre code
  if (k) return "M-" + k;
  const id = String((artikel && artikel.id) || "").replace(/[^a-zA-Z0-9]/g, "");
  return "M-" + (id.slice(-6).toUpperCase() || "000000");
}

// ------------------------------------------------------------------
//  DETTE n°299 — LE TEXTE DE L'ÉTIQUETTE AVAIT TROIS PRODUCTEURS.
//
//  « M-XXXXXX-007 » est le seul texte que l'homme lit sur l'objet et
//  retape quand le scan échoue. Il s'écrivait à la main dans TROIS
//  écrans — l'imprimeuse (`MaterialVerfolgung`), la fiche rouverte
//  après lecture (`MaterialAktionSheet`) et la vue du salarié
//  (`MaterialMaBereich`, que la ligne de file n'avait pas vue.)
//
//  Les trois disaient la même chose le 20.08 : la planche rendait
//  `M-DAFD86-002`, la fiche rouvrait `📦M-DAFD86-002`. Ce n'était donc
//  pas un défaut — c'était la FORME dont le n°287 est né : « l'étiquette
//  et le lecteur parlaient différemment ». Trois copies d'une règle
//  peuvent re-diverger sans qu'un banc l'aperçoive, parce qu'aucun banc
//  ne les compare l'une à l'autre.
//
//  Une seule autorité, donc, et les trois surfaces la lisent. Le lecteur
//  (`scanArtikel`, suffixe `\d{1,4}`) reste plus tolérant que
//  l'imprimeuse : il doit accepter ce qui est imprimé, jamais l'inverse.
// ------------------------------------------------------------------

/** Le texte porté par une étiquette : code d'article, plus le numéro
 *  d'unité sur 3 chiffres quand l'article a des QR par unité.
 *  Autorité UNIQUE — aucune surface ne réécrit cette règle. */
export function matEinheitCode(artikel, nr) {
  const code = matArtikelCode(artikel);
  const n = Math.floor(mengeZahl(nr) || 0);
  return n > 0 ? `${code}-${String(n).padStart(3, "0")}` : code;
}

// ------------------------------------------------------------------
//  DÉFAUT n°287 — L'ÉTIQUETTE ET LE LECTEUR NE PARLAIENT PAS LA MÊME LANGUE.
//
//  `matArtikelCode` réduit l'id à ses 6 derniers caractères. Personne ne
//  vérifiait que le résultat désignait UN SEUL article — et les Stammdaten
//  livrées en portent déjà deux : `std-fa-magnet` et `std-gleismagnet`
//  donnent tous deux « M-MAGNET ». Mesuré en production le 20.08 : la saisie
//  manuelle de « M-MAGNET » — le code imprimé sur les DEUX étiquettes —
//  ouvrait « FA Magnet », en silence. L'homme qui tient le Gleismagnet
//  bookait sur l'autre article, et son étiquette à lui n'ouvrait rien.
//
//  Deuxième bouche du même défaut : quand un article a des QR par unité,
//  l'app imprime « M-XXXXXX-007 » sous le QR, et le champ dit lui-même
//  « steht unter dem QR ». Or `scanArtikel` ne connaissait pas ce suffixe :
//  il répondait « Kein Artikel zu diesem Code gefunden » au code qu'il
//  venait d'imprimer.
//
//  Deux corrections, une seule racine : ① le suffixe imprimé est LU ;
//  ② un code qui désigne plusieurs articles est REFUSÉ EN LE NOMMANT,
//  jamais tranché en silence (un refus exige son motif, 09.08).
// ------------------------------------------------------------------

/** Les articles qui partagent le code court d'`artikel` — vide si unique. */
export function matCodeMehrdeutig(artikel, inventar = []) {
  if (!artikel) return [];
  const code = matArtikelCode(artikel);
  return (inventar || [])
    .filter((a) => a && a.id !== artikel.id && matArtikelCode(a) === code)
    .map((a) => clean(a.name) || a.id);
}

/** r35 M1 (27.10.2026, Écran-Tester) — le motif d'un article dont le code
 *  court est DÉJÀ porté par un autre, "" sinon. La porte d'écriture le pose à
 *  la création ; le serveur tient la même règle (trg_18, 20261029180200). */
export function matCodeVergebenFehler(artikel, inventar = []) {
  // Les Stammdaten livrées portent elles-mêmes une collision connue (M-MAGNET) :
  // la règle juge l'article qu'on CRÉE, jamais le réensemencement.
  const zw = matCodeMehrdeutig(artikel, inventar);
  return zw.length ? `Artikel-Code ${matArtikelCode(artikel)} ist schon vergeben (${zw.join(" / ")}) — ein Artikel-Code muss eindeutig sein.` : "";
}

/** Toutes les collisions de l'inventaire : code court → articles. */
export function matCodeKollisionen(inventar = []) {
  const je = new Map();
  for (const a of inventar || []) {
    if (!a) continue;
    const c = matArtikelCode(a);
    if (!je.has(c)) je.set(c, []);
    je.get(c).push(a);
  }
  const doppelt = new Map();
  for (const [c, arr] of je) if (arr.length > 1) doppelt.set(c, arr);
  return doppelt;
}

/** Trois portes, dans l'ordre — et chacune rend TOUS ses candidats, pas le
 *  premier. C'est le second candidat que `find` jetait. */
function matTrefferListe(t, list) {
  const exakt = (list || []).filter((a) => a && a.id === t);
  if (exakt.length) return exakt;
  const up = String(t).toUpperCase();
  const kurz = (list || []).filter((a) => a && matArtikelCode(a) === up);
  if (kurz.length) return kurz;
  const suf = String(t).replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  if (suf.length >= 4) {
    // K4-QR-NEU : un article au QR renouvelé ne se lit plus par la fin de son id.
    const endet = (list || []).filter((a) => a && !matQrKennung(a) && String(a.id).toLowerCase().endsWith(suf));
    if (endet.length) return endet;
  }
  return [];
}

// ------------------------------------------------------------------
//  DÉFAUT n°300 — LA LOUPE REFUSAIT LE CODE QUE L'IMPRIMEUSE VENAIT
//  D'ÉCRIRE.
//
//  Mesuré en production le 20.08 : « M-DAFD86 » → 1 résultat ;
//  « M-DAFD86-002 » — le texte que l'app a imprimé ELLE-MÊME sous le QR,
//  et que le champ de scan accepte sans broncher — → « Nichts gefunden. ».
//  Famille (ii), une valeur que personne ne lit : le suffixe d'unité,
//  écrit par `matEinheitCode` (n°299), lu par `scanArtikel` (n°287),
//  n'entrait dans AUCUNE des trois surfaces de recherche de l'app.
//
//  La résolution d'un code a UNE autorité, et deux métiers en ont besoin
//  différemment : le LECTEUR tranche — un seul article, sinon il refuse en
//  nommant (n°287) ; la LOUPE liste — montrer les deux candidats, c'est
//  déjà les nommer. `scanTreffer` rend donc la matière brute, et
//  `scanArtikel` n'est plus que le JUGE qui la lit. Une recherche qui
//  recopierait la règle de lecture re-divergerait le jour où celle-ci
//  change : c'est exactement la dette que le n°299 vient de payer.
// ------------------------------------------------------------------

/** Tous les articles qu'un texte désigne (deep-link ?mat=…, id complet,
 *  code court ou code d'unité « M-XXXXXX-007 »), plus le numéro d'unité lu.
 *  Rien n'est tranché ici : `{ artikel: [], ids: Set(), einheitNr: null }`
 *  quand le texte ne résout rien. */
export function scanTreffer(text, inventar = []) {
  const leer = { artikel: [], ids: new Set(), einheitNr: null, ersetzt: [] };
  let t = String(text == null ? "" : text).trim();
  const unitMatch = t.match(/[?&]unit=(\d+)/i);
  let einheitNr = unitMatch ? Math.max(1, parseInt(unitMatch[1], 10)) : null;
  const m = t.match(/[?&]mat=([^&\s]+)/i);
  let linkKennung = null;
  if (m) { let roh; try { roh = decodeURIComponent(m[1]); } catch { roh = m[1]; } const lt = matLinkTeile(roh); t = lt.id; linkKennung = lt.kennung; }
  if (!t) return leer;
  const list = inventar || [];
  let treffer = matTrefferListe(t, list);
  // K4-QR-NEU : un QR qui n'est plus celui de l'article est NOMMÉ « ersetzt »,
  // jamais ouvert — un seul QR valable par article.
  if (linkKennung !== null && treffer.length) {
    const ersetzt = treffer.filter((a) => !matLinkGilt(a, linkKennung));
    treffer = treffer.filter((a) => matLinkGilt(a, linkKennung));
    if (!treffer.length) return { ...leer, ersetzt: ersetzt.map((a) => clean(a.name) || a.id) };
  }
  if (!treffer.length) {
    // Le suffixe d'unité n'est essayé qu'EN DERNIER : un id qui finirait
    // vraiment par « -007 » garde la priorité sur cette lecture.
    const mitNr = t.match(/^(.*[^-_])[-_](\d{1,4})$/);
    if (mitNr) {
      treffer = matTrefferListe(mitNr[1], list);
      if (treffer.length && einheitNr == null) einheitNr = Math.max(1, parseInt(mitNr[2], 10));
    }
  }
  if (!treffer.length) return leer;
  return { artikel: treffer, ids: new Set(treffer.map((a) => a.id)), einheitNr, ersetzt: [] };
}

/** Résout un texte scanné/saisi vers l'id d'un SEUL article — le verdict du
 *  lecteur, lu sur `scanTreffer`.
 *  · null                                → aucun article ;
 *  · { artikelId, einheitNr, mehrdeutig:[] } → un seul, résolu ;
 *  · { artikelId: null, mehrdeutig:[noms] }  → PLUSIEURS : à refuser en les
 *    nommant. L'appelant ne doit JAMAIS en choisir un. */
export function scanArtikel(text, inventar = []) {
  const { artikel, einheitNr, ersetzt } = scanTreffer(text, inventar);
  if (!artikel.length) return ersetzt && ersetzt.length ? { artikelId: null, einheitNr, mehrdeutig: [], ersetzt } : null;
  if (artikel.length > 1)
    return { artikelId: null, einheitNr, mehrdeutig: artikel.map((a) => clean(a.name) || a.id) };
  return { artikelId: artikel[0].id, einheitNr, mehrdeutig: [] };
}

export function scanArtikelId(text, inventar = []) {
  const hit = scanArtikel(text, inventar);
  return hit && hit.artikelId ? hit.artikelId : null;
}

/** Étiquettes physiques : une seule par article, ou une par unité pour les
 * catégories explicitement activées par l'administrateur. */
export function qrEinheiten(artikel, qrEinzelKategorien = {}) {
  if (!artikel) return [null];
  const n = Math.max(0, Math.floor(mengeZahl(artikel.bestand) || 0));
  // 23.07 : nombre d'Einzel-QR CHOISI par article (qrAnzahl) — prime sur le
  // switch de catégorie. « 10 ordis → 10 étiquettes Nr. 1-10 auf einmal ».
  // Q56 — « l'imprimeuse produit des numéros d'unité que le comptoir refusera
  // toujours » (02.09.2026, agents) : `bestand: 3 · qrAnzahl: 10` imprimait
  // Nr. 1-10, et sept objets partaient avec une étiquette qu'AUCUNE Ausgabe
  // ne pouvait booker (le plafond du Bestand, repository.js / `einheitFehler`).
  // Proprietaire a tranché « bug franc » : le Bestand est le PLAFOND des DEUX
  // branches. `qrAnzahl` choisit toujours COMBIEN d'étiquettes on tire — mais
  // jamais au-dessus de ce que le magasin possède, exactement comme la branche
  // de catégorie le fait depuis le n°289 (« 0 Bestand → 0 étiquette »).
  const eigen = Math.max(0, Math.floor(mengeZahl(artikel.qrAnzahl) || 0));
  if (eigen > 0) return Array.from({ length: Math.min(eigen, n) }, (_, i) => i + 1);
  if (!qrEinzelKategorien[artikel.kategorie]) return [null];
  return Array.from({ length: n }, (_, i) => i + 1);
}

/** n°289 — COMBIEN D'ÉTIQUETTES CETTE SÉLECTION PRODUIT-ELLE VRAIMENT ?
 *
 *  La question que les boutons d'impression ne posaient pas : ils comptaient
 *  les ARTICLES choisis, jamais les ÉTIQUETTES produites. Un article en
 *  Einzel-QR à Bestand 0 en produit ZÉRO — mesuré en production le 20.08 sur
 *  `Box` (unitaire) et sur les quatre articles ATWS (groupé) : quatre articles
 *  sélectionnés, zéro étiquette, une page blanche et pas un mot.
 *  L'écran interroge cette règle AVANT de promettre quoi que ce soit. */
export function etikettenAnzahl(artikelListe, qrEinzelKategorien = {}) {
  return (Array.isArray(artikelListe) ? artikelListe : [artikelListe])
    .filter(Boolean)
    .reduce((n, a) => n + qrEinheiten(a, qrEinzelKategorien).length, 0);
}

/** Première affectation planifiée d'un article, utilisée pour préremplir
 * Baustelle et Menge dans la procédure QR. */
export function geplanteAusgabe(artikel, weeks = [], bewegungen = [], now = new Date()) {
  if (!artikel) return null;
  const lignes = materialVerlauf(weeks).filter((v) => ((v.artikelId && v.artikelId === artikel.id)
    || gleichesMaterial(v.name, artikel.name))
    // Bloc 23 : un jour storniert/Ausfall ne pré-remplit aucune Ausgabe.
    && !(v.dayStatus && (() => { const w = statusWirkung(v.dayStatus);
      return !w.zaehlt || /Ausfall/.test(w.label || ""); })()));
  const ord = lignes.sort((a, b) => String(a.dateIso || "9999").localeCompare(String(b.dateIso || "9999")) || a.bi - b.bi || a.mi - b.mi);
  const heute = isoDay(now);
  const futur = ord.find((v) => !v.dateIso || v.dateIso >= heute) || ord[0];
  if (!futur) return null;
  const stand = artikelStand(artikel, bewegungen);
  const bs = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(futur.baustelle));
  const geplant = mengeZahl(futur.menge) || 0;
  // BUGS-947 · S176-1 — ZERO RESTANT N'EST PAS « RIEN DE CALCULE ».
  // Le repli `|| geplant` jouait sur la valeur 0 : les 8 pieces planifiees
  // etaient DEJA dehors sur ce chantier, le reste valait 0, et le formulaire
  // QR reproposait 8 — une seconde sortie entiere, en silence. Le repli ne
  // sert plus que quand la Baustelle ne porte rien du tout.
  return { ...futur, menge: bs
    ? Math.max(0, Math.round((geplant - stand.jeBaustelle[bs]) * 100) / 100)
    : geplant,
    planMenge: geplant }; // BA-05 · E1 : `menge` est le RESTE ; le TOTAL de la ligne du plan voyage à côté
}

// BA-05 · E1 : le nouveau TOTAL de la ligne du plan après une Ausgabe faite depuis la vorgabe, ou `null` (ne rien réécrire).
// La vorgabe porte le RESTE (plan − dehors) : sortir plus que ce reste élève le total d'autant ; sortir moins laisse le plan
// tel quel (le reste attend encore). Jamais la quantité sortie comme total : plan 10, 8 dehors, 3 de plus → 11, pas 3.
export function planMengeNachAusgabe(vorgabe, menge) {
  const rest = Number(vorgabe && vorgabe.menge), m = Number(menge);
  const total = Number(vorgabe && vorgabe.planMenge);
  if (!Number.isFinite(rest) || !Number.isFinite(m) || !Number.isFinite(total) || m <= rest) return null;
  return Math.round((total + (m - rest)) * 100) / 100;
}

/** État courant d'un article d'après ses bewegungen : combien au Lager, dehors,
 *  et la répartition par Baustelle (jamais négatif par chantier). */
/** 04.09.2026, constructeur B — les trois types qui SOLDENT une sortie.
 *  Une seule autorité, lue par les deux comptes de ce fichier : le jour où
 *  un quatrième type naîtra, il n'y aura pas deux endroits à corriger. */
export const MAT_ABGANG = new Set(["rueckgabe", "verlust", "schaden"]);
/** Les deux types NOMMÉS de la perte — libellés à l'écran, pas des chaînes
 *  libres : `verlust` (disparu) et `schaden` (détruit sur place). */
export const MAT_VERLUST_ARTEN = ["verlust", "schaden"];
/** r35 M2 (27.10.2026, Écran-Tester) — LE LAGER SE DIT DÈS LE PLAN.
 *  Le Kasten proposait « FA Normal × 2 » sur un Lager à 0 et ne disait que
 *  « FEHLT 2 » : seul le gestionnaire du matériel le voyait. Un avertissement,
 *  jamais un blocage : `null` quand le Lager suffit (ou qu'on ne sait rien),
 *  sinon { text, n } — `text` en morceaux de `tt()` déjà assemblés par l'appelant. */
export function lagerHinweis(imLager, menge) {
  const lager = Number(imLager);
  const bedarf = Number(menge);
  if (!Number.isFinite(lager) || !Number.isFinite(bedarf) || bedarf <= 0 || lager >= bedarf) return null;
  const rund = (x) => Math.round(x * 100) / 100;
  return lager <= 0
    ? { lager: rund(Math.max(0, lager)), fehlt: rund(bedarf), art: "leer" }
    : { lager: rund(lager), fehlt: rund(bedarf - lager), art: "knapp" };
}
/** Le texte allemand (clé de `tt()` par morceaux) du même fait. */
export function lagerHinweisText(h, tt = (x) => x) {
  if (!h) return "";
  return h.art === "leer"
    ? `${tt("Lager")}: 0 — ${tt("nicht verfügbar")}`
    : `${tt("Lager")}: ${h.lager} — ${tt("fehlt")} ${h.fehlt}`;
}

export function artikelStand(artikel, bewegungen = [], { verbrauch = null } = {}) {
  const id = artikel && artikel.id;
  const bestandRoh = mengeZahl(artikel && artikel.bestand) || 0;
  const je = {};
  const kleNorm = {}; // BA-05 · D1 : une Baustelle = sa clé `normName` (« T12-C » = « t12-c »), comme les portes ; le premier texte vu reste l'affichage
  for (const b of bewegungen || []) {
    if (!b || b.artikelId !== id) continue;
    // 01.10.2026 · DÉCISION 38 — un `verbrauch` égaré dans `bewegungen` n'est
    // JAMAIS une sortie de plus. Il passe par la règle de l'article, plus bas,
    // comme ceux du tiroir `verbrauch`.
    if (b.typ === "verbrauch" || b.typ === "defekt_erledigt") continue; // 27.10.2026 · audit n°12 — réparer ou jeter une pièce defekt n'est ni une sortie ni un retour
    const roh = clean(b.baustelle) || "—";
    const k = kleNorm[normName(roh)] || (kleNorm[normName(roh)] = roh);
    // 04.09.2026, constructeur B — VERLUST et SCHADEN sont deux types de
    // mouvement NOMMÉS. Comme une Rückgabe ils SOLDENT ce qui est dehors
    // (l'homme n'en est plus comptable). Sans cette ligne, un outil perdu
    // resterait « draußen » pour l'éternité.
    // 05.09.2026, S43 — mais ils ne finissent pas au même endroit : le
    // VERLUST sort du `bestand` (`verlustBuchen`), le SCHADEN entre au
    // `defekt` juste en dessous. Le premier a disparu, le second est sur
    // l'étagère et attend qu'on le répare ou qu'on le jette.
    je[k] = (je[k] || 0) + (MAT_ABGANG.has(b.typ) ? -1 : 1) * (mengeZahl(b.menge) || 0);
  }
  // ------------------------------------------------------------------
  //  01.10.2026 · DÉCISION 38 (agent D-MATERIAL) — LE VERBRAUCH SOLDE-T-IL
  //  CE QUI EST DEHORS ? PAR ARTICLE, ET LE DÉFAUT EST NON.
  //
  //  La règle vit dans `verbrauchsart.js` (une colonne du catalogue). Pour un
  //  consommable RENSEIGNÉ, le Verbrauch confirmé de chaque Baustelle solde ce
  //  qui y est dehors ET sort du patrimoine compté : 8 Sh2 sortis, 6 posés et
  //  laissés sur la voie, il en reste 2 dehors et le Lager n'attend plus les
  //  6. Pour un durable, ou pour un article que personne n'a renseigné : rien
  //  ne bouge, la pièce reste dehors jusqu'à sa Rückgabe.
  //
  //  LE SOLDE NE DÉPASSE PAS CE QUI EST DEHORS. Un Verbrauch sur une Baustelle
  //  où rien n'est sorti ne fait pas disparaître du stock ce qui dort au
  //  Lager : l'excédent est rendu NOMMÉ (`verbrauchUeberDraussen`), pas
  //  absorbé en silence.
  //
  //  `verbrauch` ABSENT (`null`) = le lecteur ne l'a pas fourni : le compte
  //  reste celui d'avant, c'est-à-dire le défaut de la décision.
  // ------------------------------------------------------------------
  //
  //  D'OÙ VIENNENT LES LIGNES. Les `verbrauch` fournis (les portes du
  //  repository) ou égarés dans `bewegungen` priment ; à défaut, le solde
  //  que la lecture du magasin a attaché à la fiche (`verbrauchSaldo`,
  //  `verbrauchsart.js#inventarMitVerbrauch`) — c'est par lui que les écrans
  //  qui ne reçoivent que les `bewegungen` comptent comme la porte. Jamais
  //  les deux : un même Verbrauch ne se solde pas deux fois.
  const egare = (bewegungen || []).filter((b) => b && b.typ === "verbrauch");
  const ausZeilen = Array.isArray(verbrauch) || egare.length > 0;
  const getragen = artikel && artikel[VERBRAUCH_SALDO_FELD];
  const saldoJe = ausZeilen
    ? verbrauchSaldo(artikel, [...(Array.isArray(verbrauch) ? verbrauch : []), ...egare]).jeBaustelle
    : (verbrauchSoldiert(artikel) && getragen && getragen.jeBaustelle) ? getragen.jeBaustelle : {};
  let ausgebucht = 0;
  const verbrauchUeberDraussen = {};
  for (const [roh, m] of Object.entries(saldoJe)) {
    // La Baustelle du Verbrauch (son texte de Schicht) et celle du mouvement
    // s'écrivent parfois à la casse près : elles se rapprochent par
    // `normName`, la règle de tout le module, jamais par ressemblance.
    const k = Object.prototype.hasOwnProperty.call(je, roh) ? roh
      : (Object.keys(je).find((x) => normName(x) === normName(roh)) || roh);
    const dehors = Math.max(0, je[k] || 0);
    const eff = Math.min(m, dehors);
    if (eff > 0) { je[k] = (je[k] || 0) - eff; ausgebucht += eff; }
    if (m > eff) verbrauchUeberDraussen[k] = Math.round((m - eff) * 100) / 100;
  }
  ausgebucht = Math.round(ausgebucht * 100) / 100;
  const bestand = Math.round(Math.max(0, bestandRoh - ausgebucht) * 100) / 100;
  const jeBaustelle = {}; let draussen = 0;
  // AUD-D09-302 (04.11.2026) — UN SOLDE NÉGATIF EST UNE ANOMALIE, PAS UN ZÉRO.
  // Plus de retours que de sorties sur un couple article/Baustelle (une
  // Rückgabe sans Ausgabe, un transfert mal saisi) était ramené à 0 en silence
  // par le `Math.max` ci-dessous. Le compteur « draußen » reste juste (une
  // pièce n'est pas « dehors » en négatif), mais l'excédent est désormais
  // RENDU, nommé, par Baustelle : `ruecklaufOhneAusgabe`.
  const ruecklaufOhneAusgabe = {};
  for (const [k, v] of Object.entries(je)) {
    const out = Math.round(Math.max(0, v) * 100) / 100;
    if (out > 0) { jeBaustelle[k] = out; draussen += out; }
    else if (v < -0.004) ruecklaufOhneAusgabe[k] = Math.round(-v * 100) / 100;
  }
  draussen = Math.round(draussen * 100) / 100;
  // ------------------------------------------------------------------
  //  09.08 — CE QUI EST CASSÉ N'EST PAS DISPONIBLE.
  //
  //  Mesuré en production : une radio rendue `defekt`, photographiée, motivée
  //  (« Gehäuse gebrochen, Antenne ab ») et validée par le gestionnaire,
  //  remontait dans le stock comme n'importe quel retour. Verfügbar 5, alors
  //  qu'il y en avait 4 en état de servir. Conséquences en chaîne : le radar
  //  de réapprovisionnement ne se déclenche pas, on peut la ressortir sur un
  //  chantier, et la valeur du stock ne bouge pas d'un centime.
  //
  //  Le retour portait pourtant son `zustand` depuis le début — personne ne le
  //  lisait ici. Encore une règle qui ne pouvait pas se déclencher faute de
  //  recevoir ce qu'on lui envoyait déjà.
  //
  //  L'objet EXISTE encore : on ne le fait pas disparaître de `bestand`, il est
  //  physiquement au dépôt et quelqu'un doit décider de le réparer ou de le
  //  jeter. Il sort du DISPONIBLE, c'est tout.
  //
  //  Strictement `defekt`. `beschaedigt` et `unvollstaendig` restent
  //  disponibles : une caisse éraflée sert encore, et trancher l'inverse
  //  reviendrait à immobiliser du matériel utile sans que personne l'ait
  //  demandé.
  // ------------------------------------------------------------------
  //  05.09.2026, S43 — LA MÊME LOI POUR LA CASSE DÉCLARÉE DEPUIS LE CHANTIER.
  //  Ce compteur ne lisait que la remise `defekt` passée au dépôt. Le mouvement
  //  `schaden` (`verlustBuchen`), qui dit exactement la même chose depuis le
  //  chantier — l'unité est cassée, elle ne repart pas —, n'y entrait pas :
  //  mesuré à l'écran, la pièce cassée disparaissait de tout compteur. Les deux
  //  chemins portent déjà `zustand: "defekt"` ; on lit le ZUSTAND, pas le type.
  let defekt = 0;
  for (const b of bewegungen || []) {
    if (!b || b.artikelId !== id) continue;
    // BA-05 · D2 : la jambe de départ d'un transfert (`rueckgabe`, `quelle: "transfer"`) ne revient pas au Lager — la pièce repart dehors sur B, elle n'est pas defekt sur l'étagère
    if ((b.typ === "rueckgabe" || b.typ === "schaden") && b.zustand === "defekt" && !(b.typ === "rueckgabe" && b.quelle === "transfer"))
      defekt += mengeZahl(b.menge) || 0; else if (b.typ === "defekt_erledigt") defekt -= mengeZahl(b.menge) || 0; // 27.10.2026 · audit n°12 — réparée ou mise au rebut (`defektErledigen`), elle quitte defekt
  }
  defekt = Math.round(Math.min(Math.max(0, defekt), bestand) * 100) / 100;
  return { bestand, draussen, defekt, ruecklaufOhneAusgabe,
    imLager: Math.round(Math.max(0, bestand - draussen - defekt) * 100) / 100, jeBaustelle,
    // DÉCISION 38 — ce que la règle a fait, lisible par l'écran : la valeur
    // renseignée (`null` = nicht angegeben), ce qui a été ausgebucht, et ce
    // qui dépassait ce qui était dehors.
    verbrauchsart: verbrauchsartVon(artikel),
    verbrauchAusgebucht: ausgebucht,
    verbrauchUeberDraussen };
}

// ============================================================
//  n°391 (29.08) — LA PORTÉE D'UNE SUPPRESSION D'ARTICLE D'INVENTAIRE.
//
//  La corbeille de « INVENTAR – LAGERBESTAND » ouvrait une boîte qui ne
//  disait QUE « Artikel wirklich aus dem Inventar entfernen? » : vingt-cinq
//  lignes, vingt-cinq corbeilles identiques, et rien pour dire LAQUELLE.
//
//  Or le geste n'emporte pas que l'article : `inventarLoeschen` efface AUSSI
//  toutes ses `bewegungen` et toutes ses `rueckgaben` — et, pour un article
//  de Stammdaten, pose une pierre tombale qui l'empêche d'être re-semé. Rien
//  de tout cela n'était annoncé, et une partie du stock peut être DEHORS,
//  entre les mains d'une équipe, au moment du clic.
//
//  La règle du n°261 vaut ici mot pour mot : ce qui décide se calcule AVANT
//  la confirmation, et se montre à qui décide. Fonction PURE — la boîte n'a
//  plus qu'à la lire.
// ============================================================
export function artikelLoeschreichweite(artikel, { bewegungen = [], rueckgaben = [] } = {}) {
  const a = artikel || {};
  const id = a.id;
  const stand = artikelStand(a, bewegungen);
  const meine = (bewegungen || []).filter((b) => b && id != null && b.artikelId === id);
  const meineR = (rueckgaben || []).filter((r) => r && id != null && r.artikelId === id);
  return {
    id: id == null ? null : id,
    name: clean(a.name),
    einheit: clean(a.einheit),
    kategorie: clean(a.kategorie),
    standort: clean(a.standort),
    bestand: stand.bestand,
    draussen: stand.draussen,
    defekt: stand.defekt,
    // Ce qui est dehors, chantier par chantier — le plus gros d'abord : c'est
    // le vrai coût du geste, jamais un total anonyme.
    baustellen: Object.entries(stand.jeBaustelle || {})
      .map(([baustelle, menge]) => ({ baustelle, menge }))
      .sort((x, y) => y.menge - x.menge
        || String(x.baustelle).localeCompare(String(y.baustelle), "de")),
    bewegungen: meine.length,
    rueckgaben: meineR.length,
    // Les retours que la porte de contrôle n'a pas encore tranchés partent
    // avec le reste : personne ne pourra plus les décider.
    offeneRueckgaben: meineR.filter((r) => r.status === "pruefung").length,
    // Miroir EXACT de la pierre tombale du magasin (`inventarLoeschen`) :
    // un article de Stammdaten ne sera plus jamais re-semé.
    stammdatum: !!(a.stammdatum || String(id == null ? "" : id).startsWith("std-")),
  };
}

// ============================================================
//  UNE UNITÉ QR — le sort d'UN objet physique numéroté.
//
//  DÉCISION DU 08.08 : un QR scanné deux fois est REFUSÉ. La règle existait
//  déjà, mais au fond du repository : le porteur du téléphone remplissait
//  tout le formulaire avant d'apprendre que l'unité n° 7 était déjà sortie.
//  Elle devient pure, et l'écran la fait valoir AVANT le formulaire.
//
//  Elle raisonne par UNITÉ, jamais par article : tenir le cône n° 7 n'a
//  jamais empêché de prendre le n° 8 — l'écran, lui, le croyait.
// ============================================================
/** > 0 : l'unité est dehors · ≤ 0 : elle est au Lager. */
export function einheitSaldo(artikelId, einheitNr, bewegungen = []) {
  if (artikelId == null || einheitNr == null) return 0;
  const unit = Number(einheitNr);
  if (!(unit > 0)) return 0;
  // BUGS-947 · S175-1 — TROIS TYPES SOLDENT UNE SORTIE, PAS UN SEUL.
  //
  // Le compte ajoutait +1 pour TOUT type autre que `rueckgabe` : un `verlust`
  // et un `schaden` — qui sont les deux autres facons de SOLDER une sortie,
  // nommees par `MAT_ABGANG` et lues ainsi par `artikelStand` juste en
  // dessous — comptaient comme une seconde SORTIE. L'unite n° 7 perdue puis
  // declaree perdue passait a +2 : l'ecran la disait « dehors » pour
  // toujours, et aucune Rueckgabe ne pouvait plus la rendre.
  //
  // Et un mouvement STORNIERT ou FEHLGESCHLAGEN ne compte pas du tout : le
  // reste du module l'ecarte partout, ce juge etait le seul a le compter.
  return (bewegungen || []).reduce((s, b) => (b && b.artikelId === artikelId
    && Number(b.einheitNr) === unit && !b.storniert && !b.fehlgeschlagen && !gegenbuchungRaus(b, bewegungen)) // 27.10.2026 · audit n°5 — et la contre-écriture d'une sortie écartée s'écarte avec elle
    ? s + (MAT_ABGANG.has(b.typ) ? -1 : 1) : s, 0);
}
export const einheitDraussen = (artikelId, einheitNr, bewegungen = []) =>
  einheitSaldo(artikelId, einheitNr, bewegungen) > 0;

// ------------------------------------------------------------------
//  n°293 (20.08) — L'UNITÉ RENTRE AU LAGER, ET LE MITARBEITER LA TIENT
//  TOUJOURS.
//
//  Mesuré en production : l'unité n° 3 de `P-TEST40-Kegel` (`M-DAFD86-003`)
//  remise à T4-MA-STORNO sur `T12-C` à 10:41, reprise par le LAGER à 10:45.
//  Côté entrepôt tout est juste — `4 im Lager · 6 draußen`, et le juge
//  d'unité dit « bereits im Lager ». Côté personne, rien n'a bougé :
//  « NOCH BEI MIR (1) … seit 10:41 », badge d'onglet à 1, et l'aperçu du
//  suivi donnait `1` à T4-MA-STORNO et `5` à Mitarbeiter 67 — qui en portait
//  SIX. La même unité est `im Lager` pour l'entrepôt et `bei mir` pour
//  l'homme : invariants STATUS et IDENTITY.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Les soldes
//  personnels (`meinMaterial`, `traegerAnteile`) nettent par ARTICLE ×
//  Baustelle et ne décomptent une Rückgabe qu'au nom de son `wer` — or une
//  reprise par le Lager porte le `wer` de l'OPÉRATEUR. Le garde-fou de
//  réconciliation existait déjà mais il est article-level :
//  `min(1 chez lui, 6 réellement dehors) = 1`, donc six pièces NON
//  numérotées masquent le retour de l'unité 3. L'`einheitNr` est écrit sur
//  le mouvement depuis le n°287 et AUCUN de ces lecteurs ne le lisait.
//
//  LA RÈGLE : une unité numérotée est un OBJET, pas une quantité. Elle est
//  chez le destinataire de sa DERNIÈRE Ausgabe, et chez PERSONNE dès qu'une
//  Rückgabe la ramène — quel que soit l'auteur de l'écriture. C'est la même
//  doctrine que le n°288 (« tenir le cône n° 7 n'a jamais empêché de prendre
//  le n° 8 »), appliquée cette fois au solde des personnes.
//
//  UNE SEULE AUTORITÉ ICI, TROIS LECTEURS : `meinMaterial` (l'écran du MA,
//  son KPI, le badge d'onglet, et le garde de `rueckgabeEinreichen`),
//  `traegerAnteile` (l'aperçu du suivi, la relance « Rückgabe fällig », la
//  survie de « Material übernommen ») et `meinVerlauf` (le registre
//  personnel). Trois calculs séparés du même fait finissent par diverger —
//  DATA-LINEAGE.
// ------------------------------------------------------------------
/** La dernière Ausgabe de CETTE unité (≤ `bis` quand on remonte au moment
 *  d'un mouvement) — le mouvement lui-même, pour que l'appelant y lise
 *  `empfaenger`, `empfaengerId`, `baustelle`, `ts`. `null` si jamais sortie. */
export function einheitTraeger(artikelId, einheitNr, bewegungen = [], bis = null) {
  if (artikelId == null || einheitNr == null) return null;
  const unit = Number(einheitNr);
  if (!(unit > 0)) return null;
  const grenze = bis == null ? null : String(bis);
  return (bewegungen || [])
    .filter((b) => b && b.artikelId === artikelId && Number(b.einheitNr) === unit
      && b.typ === "ausgabe" && b.ts && (!grenze || String(b.ts) <= grenze))
    .sort((x, y) => String(y.ts).localeCompare(String(x.ts)))[0] || null;
}

/** Qui la TIENT maintenant : le mouvement de sa dernière Ausgabe, ou `null`
 *  si elle est rentrée (`einheitSaldo ≤ 0`) — chez personne, donc. */
export function einheitHalter(artikelId, einheitNr, bewegungen = []) {
  return einheitDraussen(artikelId, einheitNr, bewegungen)
    ? einheitTraeger(artikelId, einheitNr, bewegungen) : null;
}

/** Le refus nommé, ou null si le geste est possible. Le repository refuse
 *  l'écriture avec, l'écran grise le bouton avec : UNE SEULE FOIS LA RÈGLE. */
// « Le juge de l'écran ignore le plafond du comptoir sur le numéro d'unité
// QR » (02.09.2026, agents) : le comptoir portait une SECONDE porte que ce
// juge ne connaissait pas — l'unité dont le NUMÉRO dépasse le Bestand
// (repository.js). L'unité n° 10 d'un article à 3 pièces passait donc l'écran
// en vert, formulaire entier rempli, et tombait au dernier clic : mot pour mot
// la forme fermée par le n°288, puis par le n°394 pour le plafond de la
// Rückgabe. Le juge reçoit désormais l'ARTICLE et porte les DEUX règles ;
// sans `artikel` il juge comme avant — le solde de l'unité, rien d'autre.
export function einheitFehler({ artikel, artikelId, einheitNr, typ, baustelle = null }, bewegungen = []) {
  if (einheitNr == null) return null;
  const id = artikelId != null ? artikelId : (artikel && artikel.id);
  const nr = Math.floor(Number(einheitNr));
  // BUGS-947 · S175-2 — LE PLAFOND SE LIT AVEC LE LECTEUR DE LA MAISON.
  // `Number("5,0")` est NaN, `NaN || 0` vaut 0 : un Bestand saisi a la
  // virgule faisait tomber le plafond a ZERO et l'ecran refusait TOUTES les
  // unites de l'article (« liegt außerhalb des Bestands » pour la n° 1 d'un
  // article a cinq pieces). `mengeZahl` est le lecteur de nombres du module.
  if (artikel && nr > 0 && nr > Math.floor(mengeZahl(artikel.bestand) || 0) && !(typ === "rueckgabe" && einheitDraussen(id, einheitNr, bewegungen))) // 27.10.2026 · audit n°8 ② — le plafond vaut pour SORTIR ; une unité dehors rentre toujours
    return "QR-Einheit liegt außerhalb des Bestands";
  const draussen = einheitDraussen(id, einheitNr, bewegungen);
  if (typ === "ausgabe" && draussen) return "Diese QR-Einheit ist bereits ausgegeben";
  if (typ === "rueckgabe" && !draussen) return "Diese QR-Einheit ist bereits im Lager"; if (typ === "rueckgabe" && clean(baustelle) && einheitAnderswo(id, einheitNr, bewegungen, baustelle)) return "Auf dieser Baustelle liegt nicht so viel"; // 27.10.2026 · audit n°8 ① (fin de fichier)
  return null;
}

// ------------------------------------------------------------------
//  n°394 (29.08) — LE PLAFOND DU RETOUR NE SE VOYAIT QU'APRÈS LE CLIC.
//
//  Le plafond d'une Rückgabe directe existait depuis toujours, mais il
//  ne vivait qu'à l'écriture, écrit en clair au milieu de
//  `bewegungBuchen`. L'écran du comptoir refusait donc une Ausgabe
//  impossible AVANT le geste (bandeau + bouton gris) et laissait passer
//  une Rückgabe impossible jusqu'au clic, où le refus tombait en toast
//  éphémère. Mesuré en production le 28.08 : Menge 999 pour 1 pièce
//  dehors — aucun bandeau, bouton actif, rien d'écrit au magasin.
//
//  La règle devient donc pure, et un SEUL juge sert les deux bouts,
//  exactement comme `einheitFehler` depuis n°288. Le plafond LUI-MÊME
//  ne bouge pas : ce qui est dehors sur CETTE Baustelle, moins ce qu'une
//  Rückgabe déjà soumise à la Prüfung (photo du MA) réserve — sinon la
//  même pièce rentrerait deux fois.
// ------------------------------------------------------------------
/** Ce qu'une Rückgabe DIRECTE peut encore rendre depuis cette Baustelle.
 *  Le nom de la Baustelle se rapproche par `normName`, comme au magasin :
 *  un accès direct à `jeBaustelle[baustelle]` raterait « t12-c ». */
export function rueckgabeStand(artikel, baustelle, bewegungen = [], rueckgaben = [], { verbrauch = null } = {}) {
  const stand = artikelStand(artikel, bewegungen, { verbrauch });   // BA-05 · A1 : le Verbrauch soldé n'est plus dehors
  const key = Object.keys(stand.jeBaustelle).find((k) => normName(k) === normName(baustelle));
  const draussen = key ? stand.jeBaustelle[key] : 0;
  const inPruefung = offeneRueckgabeMenge(rueckgaben, { artikelId: artikel && artikel.id, baustelle });
  const frei = Math.max(0, draussen - inPruefung);
  return { draussen, inPruefung, frei, freiAnzeige: Math.round(frei * 100) / 100 };
}

/** Le refus nommé du plafond de retour, ou `null` si le geste est possible.
 *  Le repository refuse l'écriture avec, l'écran grise le bouton avec :
 *  UNE SEULE FOIS LA RÈGLE. Une Menge vide ou nulle ne dit rien encore —
 *  l'avertissement naît de la saisie, pas de l'ouverture du formulaire. */
export function rueckgabeFehler({ artikel, baustelle, menge }, bewegungen = [], rueckgaben = [], opt = {}) {
  const m = mengeZahl(menge) || 0;
  if (!(m > 0)) return null;
  // §17.22 (11.11) — P004-01 AUSSI ICI, ET DANS LE MÊME ORDRE QUE LA PORTE.
  // n°394 exige un seul juge, de l'écran jusqu'au magasin : `bewegungBuchen`
  // refuse la demi-pièce AVANT de peser le plafond (le nombre est fautif par
  // lui-même, le plafond parle du monde). Si ce juge-ci l'ignorait, l'écran
  // nommerait le plafond là où le magasin nomme la pièce — deux mots pour un
  // seul refus, exactement ce que n°394 a fermé.
  // Verdict A (bus …2zfy, train 33) : §17.22 + P034-02 ENSEMBLE. Une demi-pièce
  // NEUVE est refusée ; le reste EXACT d'une ANCIENNE demi-pièce (écrite avant
  // la règle) se rend tel quel, en une fois — sinon il resterait dehors pour
  // toujours. Un seul juge : `stueckRestFehler`.
  const { inPruefung, frei } = rueckgabeStand(artikel, baustelle, bewegungen, rueckgaben, opt);   // BA-05 · A1 : le Verbrauch soldé n'est plus dehors
  const ganz = stueckRestFehler(artikel, m, frei);
  if (ganz) return ganz;
  if (m <= frei) return null;
  return inPruefung > 0
    ? "Für diese Menge läuft bereits eine Rückgabe-Prüfung"
    : "Rückgabemenge ist höher als die ausgegebene Menge";
}

// ------------------------------------------------------------------
//  n°311 (21.08) — « EN ROUTE » NE DEMANDAIT PAS SI LA MARCHANDISE
//  ÉTAIT DÉJÀ RENTRÉE.
//
//  Mesuré en production sur `P-TEST40-Kegel` (6 im Lager · 4 draußen,
//  gesamt 10) : l'Echtzeit-Übersicht rendait SIX lignes QR totalisant
//  **14** pièces — 6 im Lager + 1 + 3 zugewiesen + **1 + 1 + 2 unterwegs**.
//  Les quatre pièces de trop sont trois remises `depot` sans réponse dont
//  le journal montre le retour au Lager : T6-BAU-AUSFALL (sortie 05:11,
//  rentrée 05:15), T8-BAU-KASKADE (05:15 → 05:19) et T12-B (20.08 12:26
//  → 12:44). La même pièce était comptée deux fois : une fois dans
//  `im Lager`, une fois « en route ».
//
//  LA QUESTION POSÉE N'ÉTAIT PAS LA BONNE. Les quatre conditions écrites
//  partout — `!empfangBestaetigt && !annahme && !storniert &&
//  !fehlgeschlagen` — répondent à « QUELQU'UN A-T-IL RÉPONDU ? ». Elles
//  ne disent rien de l'endroit où est la marchandise. Une remise peut
//  rester sans réponse ET voir son matériel revenir : par un Umbuchung
//  (le transfert rend sur le chantier source), par une reprise ordinaire
//  au comptoir. C'est mot pour mot la leçon du n°306, écrite quinze
//  lignes plus bas pour le repli de `materialPlanStatus` — « la question
//  n'est pas quelle est la dernière ligne mais QUI DÉTIENT ENCORE » — et
//  jamais appliquée aux quatre autres lecteurs.
//
//  CE QUE CELA COÛTAIT, ET CE N'ÉTAIT PAS DE L'AFFICHAGE. Le bouton
//  « ⚠ Nicht angekommen » et la veille automatique des 14 jours appellent
//  tous deux `fehlschlagVerbuchen`, qui rembourse `menge` SANS plafond
//  `draussen`. Les TROIS boutons offerts ce jour-là portaient les TROIS
//  remises fantômes — aucune légitime — et la veille les aurait bookées
//  seule, signées « System (automatisch) », le 03.09 et le 04.09.2026 :
//  +4 pièces créées de rien, stock 10 → 14. Invariant MATERIAL.
//
//  DÉCISION : la règle est SCINDÉE en deux questions distinctes, chacune
//  exportée une fois — « a-t-on répondu ? » (`uebergabeUnbeantwortet`) et
//  « reste-t-il de la marchandise dehors ? » (`unterwegsAnteile`). Le
//  MOTIF : la première est un fait du registre, la seconde un fait du
//  stock ; les confondre est le défaut lui-même.
//
//  La quantité réellement en route sur une Baustelle ne peut pas dépasser
//  ce qui y est réellement dehors (`artikelStand().jeBaustelle`, l'autorité
//  déjà lue par tout le module). On la répartit sur les remises sans
//  réponse **de la plus récente à la plus ancienne** — la règle de service
//  déjà écrite dans `stornoReichweite` et `traegerAnteile` (« ce sont les
//  derniers servis qui ont déposé ce qui est dehors maintenant »). Une
//  remise qui n'obtient rien n'est plus en route : sa marchandise est
//  rentrée. Le total, lui, est exact dans tous les cas — c'est l'invariant.
// ------------------------------------------------------------------
/** « Quelqu'un a-t-il répondu à cette remise ? » — la question du REGISTRE.
 *  Elle ne dit RIEN de l'endroit où est la marchandise (n°311). */
export function uebergabeUnbeantwortet(b) {
  return !!b && b.typ === "ausgabe" && b.uebergabeArt === "depot"
    && !b.empfangBestaetigt && !b.annahme && !b.storniert && !b.fehlgeschlagen;
}

/** « Que reste-t-il réellement en route sur cette Baustelle ? » — la question
 *  du STOCK. Les remises sans réponse, de la plus récente à la plus ancienne,
 *  servies dans la limite de ce qui est vraiment dehors. Une remise ABSENTE du
 *  résultat a vu sa marchandise rentrer : elle n'est plus en route (n°311). */
export function unterwegsAnteile(bewegungen = [], { artikelId, baustelle, draussen } = {}) {
  // `draussen` est un RACCOURCI de calcul, jamais une deuxième vérité :
  // l'appelant qui tient déjà `artikelStand` évite de le refaire par
  // Baustelle. Absent, on lit l'autorité ici même.
  const offene = (bewegungen || [])
    .filter((b) => uebergabeUnbeantwortet(b) && b.artikelId === artikelId
      && normName(clean(b.baustelle) || "—") === normName(baustelle))
    .sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
  if (!offene.length) return [];   // r3638 TEMPO-MAT : keine offene Übergabe → kein Anteil ; Bestand und Träger (reine Lesungen) werden dann nicht gerechnet
  let rest = draussen;
  if (rest == null) {
    const st = artikelStand({ id: artikelId }, bewegungen);
    const key = Object.keys(st.jeBaustelle).find((k) => normName(k) === normName(baustelle));
    rest = key ? st.jeBaustelle[key] : 0;
  }
  const anteile = []; const traegerRest = unterwegsTraegerRest(bewegungen, { artikelId, baustelle, draussen: rest }); // 27.10.2026 · audit n°2 — et ce que SON destinataire porte encore (fin de fichier)
  for (const b of offene) {
    if (rest <= 0) break;
    const teil = Math.round(Math.min(mengeZahl(b.menge) || 0, rest, traegerRest(b)) * 100) / 100;
    if (teil <= 0) continue;
    rest = Math.round((rest - teil) * 100) / 100; traegerRest.nimm(b, teil);
    anteile.push({ bewegung: b, menge: teil });
  }
  return anteile;
}

/** COMBIEN cette remise-ci a-t-elle encore dehors ? — n°312.
 *  Le n°311 n'avait pris de cette part que sa réponse par oui ou par non,
 *  et les deux gestes qui REMBOURSENT (`uebergabeBestaetigen`,
 *  `fehlschlagVerbuchen`) bookaient `menge`, la quantité de l'écriture
 *  d'origine. Une remise de 4 dont 2 sont déjà rentrées au comptoir en
 *  rendait donc 4 : deux pièces créées de rien. La règle est un PLAFOND,
 *  et le plafond est ce nombre-ci. */
export function uebergabeUnterwegsMenge(bewegung, bewegungen = []) {
  if (!uebergabeUnbeantwortet(bewegung)) return 0;
  const teil = unterwegsAnteile(bewegungen, { artikelId: bewegung.artikelId,
    baustelle: clean(bewegung.baustelle) || "—" })
    .find((t) => t.bewegung && t.bewegung.id === bewegung.id);
  return teil ? teil.menge : 0;
}

/** Cette remise-ci a-t-elle ENCORE de la marchandise dehors ? La seule
 *  question qui autorise à la rembourser au Lager (n°311). Elle LIT la
 *  part (n°312) — une seule autorité, jamais deux calculs. */
export function uebergabeNochUnterwegs(bewegung, bewegungen = []) {
  return uebergabeUnterwegsMenge(bewegung, bewegungen) > 0;
}

// ============================================================
//  05.09.2026 · S42, PASSAGE DE CONFIRMATION — D'OÙ VIENT LA MARCHANDISE.
//
//  La question a UNE réponse et elle vivait DEUX FOIS : une fois dans
//  `repository.js` (fonction locale `transferQuelle`, posée ce matin pour
//  `uebergabeBestaetigen` et `fehlschlagVerbuchen`), et pas du tout à
//  l'écran — qui continuait donc à PROMETTRE « das Material kehrt ins Lager
//  zurück » sur des portes dont la réponse était devenue « strittig zurück
//  auf A ». Deux fabricants d'une même réponse divergent toujours : elle est
//  écrite UNE FOIS, ici, en amont, et les portes COMME les feuilles de
//  confirmation la lisent.
//
//  Rend "" pour tout ce qui n'est pas un transfert — c'est-à-dire pour une
//  sortie DU LAGER, dont le reliquat revient bel et bien au Lager (Bloc 21),
//  et dont les phrases d'écran restent donc vraies, mot pour mot.
//
//  Deux sources, dans cet ordre : le champ `vonBaustelle` que `transferBuchen`
//  pose sur l'écriture d'arrivée ; à défaut (transferts déjà en base avant la
//  correction de ce matin), la contre-écriture jumelle du même `transferId`.
// ============================================================
export function transferQuelle(bewegung, bewegungen = []) {
  if (!bewegung || bewegung.quelle !== "transfer") return "";
  return clean(bewegung.vonBaustelle)
    || clean(((bewegungen || []).find((b) => b.transferId && b.transferId === bewegung.transferId
      && b.typ === "rueckgabe" && b.quelle === "transfer") || {}).baustelle);
}

// ============================================================
//  Bloc 22 : les Übergaben JAMAIS répondues — candidates au retour
//  AUTOMATIQUE au Lager (« nicht geliefert / fehlgeschlagen »). Pure.
//  n°311 : « jamais répondue » ne suffit pas — la veille rembourse le
//  matériel, elle ne doit voir que celui qui est encore dehors.
// ============================================================
export function fehlgeschlageneKandidaten(bewegungen = [], now = new Date(), tage = 14) {
  // 03.09.2026 (R11 A12) — un seul juge du temps dans le module : les jours
  // de la veille se comptent comme ceux du radar, en jours CALENDAIRES de
  // Berlin (bloc `aelterAlsTage`), jamais en millisecondes fixes.
  return (bewegungen || []).filter((b) => uebergabeUnbeantwortet(b)
    && b.quelle !== "transfer_strittig"   // BA-05 · B1 : la ligne en litige se solde par une personne, pas par la veille
    && b.ts && aelterAlsTage(b.ts, now, tage)
    && uebergabeNochUnterwegs(b, bewegungen));
}

// ============================================================
//  Bloc 18 : L'APERÇU ECHTZEIT DU MATÉRIEL — une table, huit colonnes :
//  Material · Menge · Standort · Baustelle · Empfänger · letzte Bewegung ·
//  Datum · Status. Une ligne LAGER par artikel, une ligne par présence
//  draußen (Baustelle/Mitarbeiter/unterwegs), plus les positions du plan
//  (mosaïque). Pur — l'Echtzeit vient des invalidations existantes.
// ============================================================
export function echtzeitUebersicht({ inventar = [], bewegungen = [], weeks = [], rueckgaben = [] } = {}) {
  const rows = [];
  const bewegungLabel = (b) => !b ? "—"
    : (b.typ === "ausgabe" ? "Ausgabe" : b.typ === "rueckgabe" ? "Rückgabe"
      // 05.09.2026, S43 : les deux types nommés du 04.09 tombaient dans le
      // `clean(b.typ)` de secours — la table affichait « schaden » en minuscule.
      : b.typ === "schaden" ? "Schaden" : b.typ === "verlust" ? "Verlust" : clean(b.typ) || "—")
      + (b.uebergabeArt === "depot" ? " (Depot)" : "");
  for (const a of inventar || []) {
    const st = artikelStand(a, bewegungen);
    const meine = [...(bewegungen || [])].filter((b) => b && b.artikelId === a.id)
      .sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
    // ------------------------------------------------------------------
    //  n°263 (19.08) — LA LIGNE LAGER NOMMAIT « DEFEKT » CE QUI NE L'EST PAS.
    //
    //  Mesuré en production, aux deux états d'un différentiel : sur 10 cônes
    //  dont 5 dehors et 1 rendu cassé, la ligne disait `4 · … · DEFEKT`
    //  pendant que `Bestand & Radar` disait `DEFEKT 1 · VERFÜGBAR 4`. Les 4
    //  nommés « defekt » étaient EXACTEMENT les 4 qui ne le sont pas, et la
    //  cassée n'apparaissait nulle part. Une remise saine de plus, et le mot
    //  disparaissait tout entier (`5 · ZURÜCK IM LAGER`) alors qu'une pièce
    //  est toujours cassée : le statut suivait le DERNIER mouvement.
    //
    //  Les deux moitiés de la même ligne se contredisaient par construction :
    //  `imLager` = bestand − draußen − defekt EXCLUT la casse, et on lui
    //  collait le mot de la casse. Un chef de dépôt lisait « 4 cassés » là où
    //  il y en avait 1, et le filtre `defekt` du sélecteur rendait cette ligne.
    //
    //  `st.defekt` existe, il est exact, et l'inventaire l'affiche déjà dans
    //  sa propre colonne (App.jsx l. 6463) — ce lecteur-ci ne le lisait pas :
    //  famille (ii), une valeur que personne ne lit.
    //
    //  DÉCISION : la ligne se DÉDOUBLE, comme partout ailleurs dans le module
    //  (`lagerInventar` a sa colonne DEFEKT, `bestandsLage` son état `defekt`
    //  parmi les neuf). Une ligne pour le disponible, une ligne pour la casse,
    //  chacune portant SA quantité, SON dernier mouvement et SON mot. Le
    //  disponible cesse de parler de la casse ; la casse cesse de dépendre de
    //  ce qui a bougé en dernier.
    // ------------------------------------------------------------------
    // 05.09.2026, S43 : la casse déclarée depuis le chantier (`schaden`) porte
    // le même `zustand` et le même sens qu'une remise cassée — elle appartient
    // à la ligne DEFEKT, pas à celle du disponible.
    const istDefektRueckgabe = (b) => !!b && (b.typ === "rueckgabe" || b.typ === "schaden")
      && b.zustand === "defekt";
    // Le dernier mouvement qui a touché le DISPONIBLE : un retour cassé n'y
    // change rien (il déplace la pièce de `draußen` vers `defekt`).
    const letzteVerfuegbar = meine.find((b) => !istDefektRueckgabe(b)) || null;
    const letzteDefekt = meine.find(istDefektRueckgabe) || null;
    // ---- la ligne LAGER (le stock réel, même à zéro) ----
    rows.push({
      material: a.name, menge: st.imLager, standort: clean(a.standort) || "Lager",
      baustelle: "—", empfaenger: "—",
      letzteBewegung: bewegungLabel(letzteVerfuegbar), datum: (letzteVerfuegbar && letzteVerfuegbar.ts) || null,
      status: letzteVerfuegbar && letzteVerfuegbar.typ === "rueckgabe" ? "zurück im Lager" : "im Lager",
    });
    // ---- la ligne DEFEKT : au dépôt, et hors du disponible ----
    if (st.defekt > 0) rows.push({
      material: a.name, menge: st.defekt, standort: clean(a.standort) || "Lager",
      baustelle: "—", empfaenger: "—",
      letzteBewegung: bewegungLabel(letzteDefekt), datum: (letzteDefekt && letzteDefekt.ts) || null,
      status: "defekt",
    });
    // ---- unterwegs : Depot-Ausgaben pas encore bestätigt (Bloc 22 : les
    //      répondues/storniert/fehlgeschlagen ne sont plus « en route ») ----
    //
    // AUDIT G07 — UNE PIÈCE NE PEUT PAS ÊTRE EN ROUTE **ET** ARRIVÉE.
    // Ces mêmes Ausgaben comptent aussi dans `artikelStand`, qui alimente la
    // boucle « draußen » juste en dessous. Les deux Handlampen déposées et
    // jamais réceptionnées apparaissaient donc DEUX FOIS : une ligne
    // « unterwegs » et une ligne « zugewiesen ». La table s'appelle
    // « Echtzeit-Übersicht » et affichait 4 + 2 + 2 = 8 lampes pour un
    // article qui en compte 6. On retient ce qui est en route, et on le
    // retranche de ce qui est déjà là-bas.
    //
    // n°311 — ... ET ELLE NE PEUT PAS NON PLUS ÊTRE EN ROUTE **ET** RENTRÉE.
    // Le G07 retranchait ce qui est en route de ce qui est déjà là-bas, mais
    // ne demandait jamais si la marchandise de la remise était revenue au
    // Lager. Trois remises sans réponse dont le journal montre le retour
    // ajoutaient 4 pièces à un article qui en compte 10 : la table en
    // affichait 14. On prend donc la quantité RÉELLEMENT en route
    // (`unterwegsAnteile`, plafonnée par ce qui est dehors sur la Baustelle),
    // et le reste de la boucle est inchangé.
    const unterwegsJeBaustelle = {};
    const unterwegs = new Set();
    const offeneBaustellen = [...new Set(meine.filter(uebergabeUnbeantwortet)
      .map((x) => clean(x.baustelle) || "—"))];
    for (const bs of offeneBaustellen) {
      const key = Object.keys(st.jeBaustelle).find((k) => normName(k) === normName(bs));
      for (const t of unterwegsAnteile(bewegungen, { artikelId: a.id, baustelle: bs,
        draussen: key ? st.jeBaustelle[key] : 0 })) {
        const b = t.bewegung;
        unterwegs.add(b);
        unterwegsJeBaustelle[bs] = (unterwegsJeBaustelle[bs] || 0) + t.menge;
        rows.push({ material: a.name, menge: t.menge,
          standort: clean(b.empfaenger) || bs,
          baustelle: bs, empfaenger: clean(b.empfaenger) || "—",
          letzteBewegung: bewegungLabel(b), datum: b.ts || null, status: "unterwegs" });
      }
    }
    // ------------------------------------------------------------------
    //  ---- draußen : une ligne par PORTEUR (n°264) ----
    //
    //  n°264 (19.08) — UNE LIGNE NOMMAIT UN PORTEUR, ET COMPTAIT POUR DEUX.
    //
    //  Mesuré en production le 18.08 (semis du n°261, article jetable) : deux
    //  Mitarbeiter portaient du matériel sur la MÊME Baustelle `T12-B` —
    //  2 pièces chez Mitarbeiter 71, 1 chez Mitarbeiter 117 — et l'aperçu rendait
    //  UNE ligne : `FINALTEST Funkgerät · 3 · Mitarbeiter 117 · T12-B`. Le total des
    //  deux, au nom du DERNIER servi. Celui qui en portait le plus n'était nommé
    //  sur aucun écran de suivi, et celui qui était nommé s'en voyait attribuer
    //  trois fois sa part : qui réclame son matériel appelle la mauvaise
    //  personne. Invariant IDENTITY — un même homme, une même vérité partout.
    //
    //  La vérité par personne EXISTE et elle est exacte : `meinMaterial`
    //  (l. 1016) la calcule déjà, avec la même attribution — on PREND comme
    //  `empfaenger`, on REND comme `wer` (sur une Rückgabe, `empfaenger` est
    //  null par construction). Ce lecteur-ci ne la lisait pas : famille (ii),
    //  une valeur que personne ne lit — la même que le n°263, un écran plus
    //  haut, dans la même fonction.
    //
    //  DÉCISION : la ligne se DÉDOUBLE, par porteur — la convention du module,
    //  écrite trois fois (le n°263 vient de dédoubler la ligne LAGER par état ;
    //  `lagerInventar` donne à la casse sa colonne ; `bestandsLage` son état).
    //  L'autre branche possible, « nommer le dernier + “+1 weitere” », a été
    //  écartée : la colonne s'appelle `Empfänger`, pas « zuletzt bei », et elle
    //  laisserait la QUANTITÉ des deux sous le nom d'un seul — c'est-à-dire le
    //  défaut lui-même, abrégé. (La ligne de `RÜCKGABEN OFFEN`, elle, DIT son
    //  mot — « 👤 zuletzt bei … » — et reste donc juste.)
    //
    //  L'AUTORITÉ DU TOTAL NE CHANGE PAS : la somme des lignes vaut toujours
    //  `angekommen` (invariant MATERIAL). Les soldes par personne ne sont
    //  qu'une RÉPARTITION de ce qui est réellement dehors — un retour booké par
    //  le Lager porte le `wer` de l'opérateur et non celui du porteur, et
    //  `meinMaterial` se plafonne déjà pour la même raison (l. 1037-1047). On
    //  sert donc les porteurs les PLUS RÉCEMMENT servis d'abord : ce sont eux
    //  qui ont déposé ce qui est dehors maintenant, exactement la règle déjà
    //  écrite dans `stornoReichweite` (l. 894). Ce qu'aucun porteur ne réclame
    //  reste sur la ligne sans nom, « auf Baustelle angekommen », telle qu'elle
    //  était.
    // ------------------------------------------------------------------
    for (const [bs, menge] of Object.entries(st.jeBaustelle)) {
      const angekommen = Math.round((menge - (unterwegsJeBaustelle[bs] || 0)) * 100) / 100;
      if (angekommen <= 0) continue;      // tout est encore en route
      const aufBs = meine.filter((x) => normName(x.baustelle) === normName(bs));
      // Le solde par porteur est une RÈGLE DU MODULE, plus un calcul local :
      // `traegerAnteile` (n°265). Elle exclut ce qui est encore EN ROUTE (ces
      // Übergaben ont leur propre ligne « unterwegs » juste au-dessus — audit
      // G07, jamais deux fois) ainsi que les remises STORNIERT/FEHLGESCHLAGEN.
      // La notification « Rückgabe fällig » lit désormais la MÊME règle.
      const { anteile, rest } = traegerAnteile(bewegungen, { artikelId: a.id, baustelle: bs,
        menge: angekommen }, (b) => unterwegs.has(b));
      // AUD-D09-305 (04.11.2026) — la pièce dont la Rückgabe attend la Prüfung
      // n'est plus « ZUGEWIESEN » : le même écran comptait « 5 Rückgaben prüfen ».
      // La part en Prüfung (par porteur, plafonnée à sa part) devient sa ligne.
      const pruefRest = new Map();
      for (const t of anteile) {
        const b = t.bewegung;
        const bei = t.name;
        const pk = clean(bei).toLowerCase();
        if (!pruefRest.has(pk)) pruefRest.set(pk, bei ? offeneRueckgabeMenge(rueckgaben, { artikelId: a.id, baustelle: bs, maName: bei }) : 0);
        const inPruef = Math.min(t.menge, pruefRest.get(pk));
        pruefRest.set(pk, Math.round((pruefRest.get(pk) - inPruef) * 100) / 100);
        const basis = { material: a.name, standort: bei || bs, baustelle: bs, empfaenger: bei || "—",
          letzteBewegung: bewegungLabel(b), datum: b.ts || null };
        if (inPruef > 0) rows.push({ ...basis, menge: inPruef, status: "Rückgabe in Prüfung" });
        const zu = Math.round((t.menge - inPruef) * 100) / 100;
        // Mission Bloc 18 : chez un Mitarbeiter = ZUGEWIESEN ;
        // sur le chantier = AUF BAUSTELLE ANGEKOMMEN.
        if (zu > 0) rows.push({ ...basis, menge: zu, status: "zugewiesen" });
      }
      // Ce qu'aucun porteur ne réclame : arrivé sur le chantier, sans nom.
      if (rest > 0) {
        const ohne = aufBs.find((x) => x.typ === "ausgabe" && !clean(x.empfaenger))
          || aufBs.find((x) => x.typ === "ausgabe") || null;
        rows.push({ material: a.name, menge: rest, standort: bs,
          baustelle: bs, empfaenger: "—",
          letzteBewegung: bewegungLabel(ohne), datum: (ohne && ohne.ts) || null,
          status: "auf Baustelle angekommen" });
      }
    }
  }
  // ------------------------------------------------------------------
  //  ---- les positions du PLAN (mosaïque Material des Kästen) ----
  //
  //  n°257 (18.08) — CETTE TABLE S'APPELLE « ECHTZEIT » ET DISAIT
  //  « AUSGABE GEPLANT » À TOUT LE MONDE.
  //
  //  Mesuré en production : trois positions au plan, trois statuts réels
  //  différents — « nicht im Bestand » (l'article n'existe pas à
  //  l'inventaire), « im Lager », « Ausgabe in Prüfung » — et les trois
  //  lignes de l'aperçu affichaient AUSGABE GEPLANT. Le tableau ne lisait
  //  que `m.status`, qui n'est PAS le statut : c'est la surcharge MANUELLE,
  //  vide tant que personne ne l'a forcée (l'Einsatztabelle l'écrit
  //  elle-même : « Automatisch: … »). Vide → on inventait un défaut.
  //
  //  La règle existe et n'a jamais bougé : `materialPlanStatus` dérive le
  //  statut des mouvements QR, et `materialVerlauf` la lit déjà pour tout
  //  le reste (`m.status || ableitung.status`, idem pour le Standort). Un
  //  écran de plus qui recalculait à côté de l'autorité au lieu de la lire.
  //  On ne remarche plus la mosaïque ici : on prend le Verlauf, qui la
  //  parcourt AVEC l'autorité — et la Baustelle devient la même que celle
  //  sur laquelle le statut a été calculé (elle ne l'était pas : cette
  //  boucle prenait `titles[m.tag]`, l'autorité `titles.find(Boolean)`).
  // ------------------------------------------------------------------
  for (const v of materialVerlauf(weeks, { inventar, bewegungen, rueckgaben })) {
    rows.push({ material: clean(v.name), menge: mengeZahl(v.menge) || 0,
      standort: clean(v.standort) || v.baustelle, baustelle: v.baustelle, empfaenger: "—",
      letzteBewegung: "Plan (Mosaik)", datum: v.date ? v.date.toISOString() : null,
      status: clean(v.status) || "Ausgabe geplant" });
  }
  return rows.sort((x, y) => String(y.datum || "").localeCompare(String(x.datum || "")));
}

/** BA-05 · RETEST-QUEUE l.218 — le filtre de l'Echtzeit propose « storniert » /
 *  « fehlgeschlagen » (MAT_STATUS) mais `echtzeitUebersicht` ne les produit pas :
 *  une Ausgabe annulée y était introuvable. Ce sont des lignes d'HISTOIRE, hors
 *  stock (ce qui est rentré est déjà au Lager par la contre-écriture) : elles
 *  vivent ICI, à part, pour que la somme de l'aperçu reste « draußen » (R11 a6). */
export function echtzeitHistorie({ inventar = [], bewegungen = [] } = {}) {
  const artName = new Map((inventar || []).map((a) => [a && a.id, a && a.name]));
  const rows = [];
  for (const b of bewegungen || []) {
    if (!b || b.typ !== "ausgabe" || !(b.storniert || b.fehlgeschlagen)) continue;
    rows.push({ material: artName.get(b.artikelId) || b.artikelId || "—", menge: mengeZahl(b.menge) || 0,
      standort: clean(b.baustelle) || "—", baustelle: clean(b.baustelle) || "—", empfaenger: clean(b.empfaenger) || "—",
      letzteBewegung: "Ausgabe" + (b.uebergabeArt === "depot" ? " (Depot)" : ""),
      datum: b.storniertTs || b.fehlgeschlagenTs || b.ts || null,
      status: b.storniert ? "storniert" : "fehlgeschlagen", historisch: true });
  }
  return rows.sort((x, y) => String(y.datum || "").localeCompare(String(x.datum || "")));
}

/** Bereits zur Prüfung eingereichte, aber noch nicht freigegebene Rückgabemenge. */
export function offeneRueckgabeMenge(rueckgaben = [], { artikelId, baustelle, maId, maName } = {}) {
  const n = clean(maName).toLowerCase();
  return Math.round((rueckgaben || []).filter((r) => r && r.status === "pruefung"
    && (!artikelId || r.artikelId === artikelId)
    && (!baustelle || normName(r.baustelle) === normName(baustelle))
    && (!maId || r.maId === maId)
    && (!n || clean(r.maName).toLowerCase() === n))
    .reduce((s, r) => s + (mengeZahl(r.menge) || 0), 0) * 100) / 100;
}

// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : DIE BEWEGUNGEN EINES ARTIKELS.
//
//  Prod (master/Material) : längste JS-Task 8,6 s bei 2–4 Requests. Gemessen
//  (Node, 6000 Planzeilen, 4000 Bewegungen) : `materialVerlauf` 12,8 s, fast
//  alles in `materialPlanStatus` → `unterwegsAnteile`/`traegerAnteile`/
//  `artikelStand`, die je (Artikel, Baustelle) die GANZE Liste lesen.
//
//  Die Kette eines Artikels liest von fremden Artikeln nur drei Dinge, und
//  genau diese bleiben in der Teilliste, in der Originalreihenfolge :
//   · seine eigenen Bewegungen (`b.artikelId === id`) ;
//   · ALLE `verbrauch`-Zeilen (`artikelStand` fragt « gibt es irgendwo
//     einen verirrten Verbrauch ? » über die ganze Liste) ;
//   · jede Bewegung, deren Id eine eigene über `stornoVon`/`fehlschlagVon`/
//     `annahmeVon` nennt (`verteilungRejeu` schlägt sie über `jeId` nach).
//  Alles andere filtert jede Funktion der Kette selbst nach `artikelId`.
//  Die Teilliste einer Teilliste ist dieselbe Liste (idempotent) : wer schon
//  geteilt hat (`materialVerlauf`), zahlt hier nur noch die kurze Liste.
// ============================================================
export function artikelBewegungen(bewegungen, id) {
  if (!Array.isArray(bewegungen) || id == null) return bewegungen;
  const bezug = new Set();
  for (const b of bewegungen) {
    if (!b || b.artikelId !== id) continue;
    if (b.stornoVon) bezug.add(b.stornoVon);
    if (b.fehlschlagVon) bezug.add(b.fehlschlagVon);
    if (b.annahmeVon) bezug.add(b.annahmeVon);
  }
  return bewegungen.filter((b) => b && (b.artikelId === id || b.typ === "verbrauch" || bezug.has(b.id)));
}

/** r3638 TEMPO-MAT — dieselben Teillisten wie `artikelBewegungen(bewegungen, id)`,
 *  aber die Liste wird EINMAL gelesen (ein Index je Artikel, je Id, und die
 *  `verbrauch`-Zeilen), nicht einmal je Artikel. Rückgabe : (id) => Teilliste,
 *  je Id gemerkt (dieselbe Liste bei derselben Id ; niemand in der Kette
 *  schreibt in sie). Für einen Aufruf gebaut, nicht über ihn hinaus gehalten. */
export function bewegungenJeArtikel(bewegungen) {
  if (!Array.isArray(bewegungen)) return () => bewegungen;
  let eigen = null, verbrauchIdx = null, jeId = null;
  const indexieren = () => {
    eigen = new Map(); verbrauchIdx = []; jeId = new Map();
    bewegungen.forEach((b, i) => {
      if (!b) return;
      if (b.typ === "verbrauch") verbrauchIdx.push(i);
      let l = eigen.get(b.artikelId); if (!l) { l = []; eigen.set(b.artikelId, l); } l.push(i);
      let k = jeId.get(b.id); if (!k) { k = []; jeId.set(b.id, k); } k.push(i);
    });
  };
  const fertig = new Map();
  return (id) => {
    if (id == null || Number.isNaN(id)) return artikelBewegungen(bewegungen, id);
    if (fertig.has(id)) return fertig.get(id);
    if (!eigen) indexieren();
    const nimm = new Set(eigen.get(id) || []);
    for (const i of eigen.get(id) || []) {
      const b = bewegungen[i];
      for (const ref of [b.stornoVon, b.fehlschlagVon, b.annahmeVon]) if (ref) for (const j of jeId.get(ref) || []) nimm.add(j);
    }
    for (const i of verbrauchIdx) nimm.add(i);
    const teil = [...nimm].sort((x, y) => x - y).map((i) => bewegungen[i]);
    fertig.set(id, teil);
    return teil;
  };
}

/** Automatischer Status einer Einsatzplan-Position. QR-Bewegungen sind die
 * Quelle; `m.status` bleibt nur ein expliziter manueller Override in der UI. */
export function materialPlanStatus(m, baustelle, inventar = [], bewegungen = [], rueckgaben = [], standVon = null) {   // r3638 TEMPO-MAT : `standVon(artikel, bewegungen)` = derselbe artikelStand, vom Aufrufer gemerkt (materialVerlauf)
  // 21.10.2026 · Wortlaut 555 : l'identifiant d'abord, puis le nom par sa clé (« Sh2 Scheiben » = « SH2 Scheibe »), un seul article.
  const artikel = artikelFuerName(m && m.name, inventar, m && m.artikelId); if (istLagerUngelesen(inventar)) return { artikelId: null, status: "nicht gelesen", standort: "—", mengeDraussen: 0 };
  if (!artikel) return { artikelId: null, status: "nicht im Bestand", standort: "—", mengeDraussen: 0 };
  const bs = clean(baustelle) || "—";
  bewegungen = artikelBewegungen(bewegungen, artikel.id);   // r3638 TEMPO-MAT : die Bewegungen DIESES Artikels (samt allem, was die Kette sonst noch liest), einmal statt sechsmal die ganze Liste
  const pending = offeneRueckgabeMenge(rueckgaben, { artikelId: artikel.id, baustelle: bs });
  if (pending > 0) return { artikelId: artikel.id, status: "Rückgabe in Prüfung", standort: bs, mengeDraussen: pending };
  // ------------------------------------------------------------------
  //  n°258 (18.08) — UNE LIVRAISON RATÉE RESTAIT « EN PRÜFUNG » POUR
  //  TOUJOURS.
  //
  //  Mesuré en production sur `P-TEST40-Kegel · T12-C · 17.02.2027` :
  //  l'Einsatztabelle disait « Automatisch: Ausgabe in Prüfung » alors que
  //  l'Übergabe qui la mettait dans cet état — celle du 14.08 11:17 — est
  //  marquée FEHLGESCHLAGEN et son matériel a été rebooké au Lager à 11:44
  //  (`fehlschlagVerbuchen`, mouvement compensatoire). Six pièces étaient
  //  réellement dehors, chez Mitarbeiter 67, et l'écran l'ignorait.
  //
  //  `empfangBestaetigt` ne suffit pas à dire « on attend encore » : une
  //  Übergabe se ferme de QUATRE façons, et TROIS d'entre elles laissent ce
  //  drapeau à false —
  //    · `annahme: "abgelehnt"`  (repository l. 347 : `empfangBestaetigt`
  //      vaut `annahme !== "abgelehnt"`, donc false sur un refus) ;
  //    · `storniert: true`       (l'Ausgabe est annulée, matériel rendu) ;
  //    · `fehlgeschlagen: true`  (elle n'est jamais arrivée, matériel rendu).
  //
  //  La convention de l'app était DÉJÀ écrite — à un seul endroit : son
  //  frère `echtzeitUebersicht` (l. 622-623) applique les trois conditions
  //  pour sa ligne « unterwegs ». Famille (ii) : la valeur existe sur le
  //  mouvement, le repository l'écrit, et ce lecteur-ci ne la lisait pas.
  // ------------------------------------------------------------------
  //  n°311 (21.08) — et ce court-circuit posait la MÊME question trop courte
  //  que le repli qu'il précède : « personne n'a répondu » n'est pas « la
  //  marchandise est encore là-bas ». Une remise dont le matériel est rentré
  //  au Lager retenait la position en « Ausgabe in Prüfung » pour toujours.
  //  On lit l'autorité, qui rend les remises ENCORE en route, de la plus
  //  récente à la plus ancienne, avec la quantité réellement dehors.
  const pendingUebergabe = unterwegsAnteile(bewegungen,
    { artikelId: artikel.id, baustelle: bs })[0];
  if (pendingUebergabe) return { artikelId: artikel.id, status: "Ausgabe in Prüfung",
    standort: clean(pendingUebergabe.bewegung.empfaenger) || bs,
    mengeDraussen: pendingUebergabe.menge };
  const st = standVon ? standVon(artikel, bewegungen) : artikelStand(artikel, bewegungen);
  const key = Object.keys(st.jeBaustelle).find((k) => normName(k) === normName(bs));
  const draussen = key ? st.jeBaustelle[key] : 0;
  if (draussen > 0) {
    // ------------------------------------------------------------------
    //  n°306 (21.08) — LE STANDORT NOMMAIT UN HOMME QUI AVAIT TOUT RENDU.
    //
    //  Mesuré en production sur `P-TEST40-Kegel · T12-C` : le repli prenait
    //  la DERNIÈRE `ausgabe` du couple article × Baustelle et affichait son
    //  `empfaenger` — `T14-MA-B`, servi le 20.08 à 15:35 d'UNE pièce et
    //  déchargé à 15:39 par la Rückgabe de la même unité (`e#3`). Les quatre
    //  pièces réellement dehors sont chez Mitarbeiter 67, et son propre écran
    //  le dit. Quatre surfaces répétaient le faux nom : la ligne « Plan
    //  (Mosaik) » de l'Echtzeit-Übersicht, la colonne STANDORT de
    //  l'Einsatztabelle, le placeholder du Wochenplan et le Material-Dossier
    //  du Baustellen-Postfach.
    //
    //  Ce n'est PAS la lecture que le n°258 a réparée une ligne plus haut :
    //  cette Ausgabe-là n'a été ni stornée, ni refusée, ni fehlgeschlagen —
    //  elle a été RENDUE par un mouvement compensatoire. Recopier ses trois
    //  conditions n'aurait rien changé. La question n'est pas « quelle est la
    //  dernière ligne » mais « QUI DÉTIENT ENCORE ».
    //
    //  Et ce fait a UNE autorité, `traegerAnteile` (n°265), qui rejoue la
    //  position dans l'ordre chronologique et ne garde que les soldes > 0.
    //  Elle est déjà lue par l'aperçu du magasin (`echtzeitUebersicht`), par
    //  la relance « Rückgabe fällig » (`MaterialWaechter`), par la ligne
    //  RÜCKGABEN OFFEN et le Vorschlag (`positionsTraeger`, n°294) et par la
    //  vue personnelle (`meinMaterial`, n°295). Ce lecteur-ci était le
    //  DERNIER à répondre à côté : famille (ii), une valeur que personne ne
    //  lit ici. Cinq lecteurs, une seule vérité — SINGLE_SOURCE, IDENTITY.
    //
    //  Un seul nom pour un champ qui n'en porte qu'un : le PORTEUR DE TÊTE,
    //  celui qui a été servi le plus récemment parmi ceux qui détiennent
    //  encore. Ce n'est pas une règle neuve — c'est mot pour mot la
    //  convention que le module s'est déjà donnée pour l'`empfaenger` du
    //  Vorschlag `rueckgabe_faellig` (l. 1526-1529). Et si personne ne
    //  détient plus rien nommément, la position reste « auf Baustelle » :
    //  la branche existait déjà, elle dit vrai.
    //
    //  Aucune exclusion à passer : la branche `pendingUebergabe` ci-dessus a
    //  déjà renvoyé s'il existe une remise `depot` ouverte sur ce couple —
    //  exactement ce que l'aperçu écarte avec son `unterwegs`. Les deux
    //  lecteurs partent donc du MÊME `menge`.
    // ------------------------------------------------------------------
    const { anteile } = traegerAnteile(bewegungen,
      { artikelId: artikel.id, baustelle: bs, menge: draussen });
    const bei = anteile.length ? clean(anteile[0].name) : "";
    return { artikelId: artikel.id, status: bei ? "bei Mitarbeiter" : "auf Baustelle", standort: bei || bs, mengeDraussen: draussen };
  }
  // Sobald die vollständige Rückgabe freigegeben wurde, muss auch die
  // Einsatztabelle den Abschluss zeigen. Ohne diese Prüfung fiel der Status
  // fälschlich wieder auf „Ausgabe geplant“ zurück.
  const letzteBewegung = [...(bewegungen || [])].filter((b) => b && b.artikelId === artikel.id
    && normName(b.baustelle) === normName(bs))
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")))[0];
  if (letzteBewegung && letzteBewegung.typ === "rueckgabe") {
    return { artikelId: artikel.id,
      status: letzteBewegung.zustand === "defekt" ? "defekt" : "im Lager",
      standort: clean(artikel.standort) || "Lager", mengeDraussen: 0,
      letzteBewegungId: letzteBewegung.id };
  }
  return { artikelId: artikel.id, status: "Ausgabe geplant", standort: bs, mengeDraussen: 0 };
}

// BA-05 · D3 : `titles` porte un titre PAR JOUR ; la fin d'un Einsatz lit celui du jour, à défaut le premier du bloc — la règle de `materialVerlauf` (`titel(d)`)
function titelDesTages(b, d) { return clean((b.titles || [])[d]) || (b.titles || []).find(Boolean) || ""; }

/** r3638 TEMPO-MAT (Deploy-Profil 01:29Z, material/logic.js:1795) — DIESELBE
 *  Antwort wie `baustelleEnde(weeks, name)`, aber der Plan wird EINMAL gelesen :
 *  `baustelleEnde` lief je (Artikel × Baustelle) über alle Wochen und Kästen.
 *  Rückgabe : (name) => Date|null, jedes Mal ein neues Date (wie das Original). */
export function baustelleEnden(weeks) {
  let je = null;
  const aufbauen = () => {
    je = new Map();
    for (const w of weeks || []) {
      const monday = w && w.monday ? revDate(w.monday) : null;
      if (!monday || isNaN(monday)) continue;
      for (const b of w.blocks || []) { if (!b) continue;
        for (let d = 0; d < 7; d++) {
          const D = (b.days || [])[d];
          if (!D || !(tagGeplant(D))) continue;
          const k = normName(titelDesTages(b, d)); // BA-05 · D3
          const dd = dayDate(monday, d);
          const alt = je.get(k);
          if (dd && (!alt || dd > alt)) je.set(k, dd);
        }
      }
    }
  };
  return (baustelleName) => {
    const ziel = normName(baustelleName);
    if (!ziel || ziel === "—") return null;
    if (!je) aufbauen();
    const ende = je.get(ziel);
    return ende ? berlinTagEnde(ende) : null;
  };
}

/** Dernier jour planifié d'une Baustelle dans le plan (pour repérer un matériel
 *  non rendu alors que le chantier est terminé). Date ou null. */
export function baustelleEnde(weeks, baustelleName) {
  const ziel = normName(baustelleName);
  if (!ziel || ziel === "—") return null;
  let ende = null;
  for (const w of weeks || []) {
    const monday = w && w.monday ? revDate(w.monday) : null;
    if (!monday || isNaN(monday)) continue;
    for (const b of w.blocks || []) { if (!b) continue;   // K4-FIX-ENGPASS-NULL (AUDIT G16) : un bloc null se saute, comme dans materialVerlauf
      for (let d = 0; d < 7; d++) {
        const D = (b.days || [])[d];
        if (!D || !(tagGeplant(D))) continue;
        if (normName(titelDesTages(b, d)) !== ziel) continue; // BA-05 · D3
        const dd = dayDate(monday, d);
        if (dd && (!ende || dd > ende)) ende = dd;
      }
    }
  }
  // FIN du dernier jour (23:59:59, même jour calendaire) — pas le début :
  // sinon le matériel passait « überfällig » (et le MA était notifié
  // « Rückgabe fällig ») dès le matin du dernier jour d'Einsatz, pendant que
  // l'équipe travaille encore ; et « ausgeben geplant » se coupait ce jour-là.
  // 03.09.2026 (R11 A12) — ce 23:59:59 était celui du fuseau du RUNTIME
  // (`setHours`). L'Einsatz d'une entreprise de Berlin finit à l'heure de
  // Berlin : voir le bloc `berlinTagEnde` en tête de fichier (étalon n°252).
  if (!ende) return null;
  return berlinTagEnde(ende);
}

// ------------------------------------------------------------------
//  n°290 — « SEIT » DATAIT UNE MARCHANDISE QUI N'ÉTAIT PLUS LÀ.
//
//  `seit` répondait « la plus ancienne sortie JAMAIS faite sur ce couple
//  article × Baustelle », pendant que `menge` disait « ce qui est dehors
//  MAINTENANT ». Deux populations, une seule phrase : mesuré le 20.08 au
//  TEST 61, la position « P-TEST40-Kegel · T12-A · 2 draußen » — arrivée par
//  Umbuchung à 07:35 ce jour-là — s'affichait « seit 14.08.2026 », date d'une
//  sortie de 4 pièces qui avaient QUITTÉ T12-A le 14.08 à 09:04. Même forme
//  côté Mitarbeiter (`meinMaterial`) : « NOCH BEI MIR … seit 14.08.2026,
//  08:48 » pour du matériel remis six jours plus tard.
//
//  Ce n'est pas cosmétique : cette date TRIE la liste des retours ouverts
//  (l. 1003) — une position neuve passe devant les vraiment vieilles — et
//  c'est elle que cinq écrans montrent au Lager comme au porteur avant
//  d'écrire « Bei Nichtrückgabe direkt den letzten Träger anschreiben ».
//
//  LA RÈGLE : la date d'une position est celle de la plus ancienne sortie
//  ENCORE COUVERTE par ce qui est dehors aujourd'hui. Les sorties déjà
//  rentrées — ou transférées ailleurs — ne datent plus rien : elles ont
//  quitté la position. On consomme donc les sorties du plus RÉCENT au plus
//  ancien jusqu'à couvrir la quantité, exactement la doctrine déjà écrite
//  pour les porteurs (`traegerAnteile`, n°265) : ceux qui ont déposé ce qui
//  est dehors maintenant sont les derniers servis.
//
//  Une seule autorité, deux lecteurs (`offeneRueckgaben` et `meinMaterial`),
//  cinq écrans — SINGLE_SOURCE.
// ------------------------------------------------------------------
export function seitFuerMenge(ausgaben = [], menge = 0) {
  const liste = [...(ausgaben || [])]
    .filter((b) => b && b.ts && !b.storniert && !b.fehlgeschlagen)
    .sort((x, y) => String(y.ts).localeCompare(String(x.ts)));
  if (!liste.length) return null;
  let rest = Math.round((Number(menge) || 0) * 100) / 100;
  if (!(rest > 0)) return null;
  let seit = null;
  for (const b of liste) {
    seit = b.ts;
    rest = Math.round((rest - (mengeZahl(b.menge) || 0)) * 100) / 100;
    if (rest <= 0) break;
  }
  // Moins de sorties tracées que de matériel dehors (retour booké par le Lager
  // sur une autre écriture, reprise d'inventaire) : la plus ancienne reste la
  // réponse la plus honnête — jamais `null` quand une sortie existe.
  return seit;
}

/** Motif d'un « überfällig » — UNE seule formulation pour tous les écrans.
 *  Un écran qui dit « überfällig » doit pouvoir dire POURQUOI : depuis le
 *  Wortlaut 160 la réponse n'est plus unique, donc elle se lit ici. */
export const RUECKGABE_GRUND = { alter: "alter", einsatz: "einsatz", beides: "beides",
  // 05.09.2026 · S77 — le quatrième motif : LA BAUSTELLE N'EXISTE PLUS. Ce
  // n'est ni « trop vieux » (le matériel peut être sorti d'hier) ni « Einsatz
  // laut Plan vorbei » (il n'y a plus de plan à lire — le Kasten est
  // supprimé) : c'est un fait de cascade, et le radar doit pouvoir le NOMMER.
  entfallen: "entfallen" };

/** n°308 — LE MOTIF QUE LA RELANCE DE LA DISPOSITION AFFICHE.
 *
 *  WORTLAUT 163 ② (21.08.2026, réponse à Q8 choisie par délégation) :
 *  « le Vorschlag `rueckgabe_faellig` (côté Disposition) lit l'UNION du
 *    Wortlaut 160, et son détail NOMME le motif exact du cas : “Einsatz laut
 *    Plan beendet” OU “seit über 7 Tagen draußen (Einsatz läuft noch)” —
 *    plus jamais un motif faux à l'écran. »
 *
 *  MÊME AUTORITÉ que `ueberfaelligGrundLabel` — le `grund` calculé une seule
 *  fois par `offeneRueckgaben` —, AUTRES MOTS : le Wortlaut dicte ceux-ci
 *  pour la relance, ceux-là pour le radar. Les deux vivent volontairement
 *  côte à côte : on ne peut pas en corriger un sans voir l'autre.
 *
 *  « (Einsatz läuft noch) » n'est écrit QUE sur la branche `alter`, jamais
 *  sur `beides` — sinon la parenthèse redeviendrait le mensonge que ce
 *  défaut corrige, à l'envers. Le seuil vient de `RADAR_TAGE`, jamais d'un 7
 *  recopié (leçon du n°304 : huit copies d'une même réponse). */
export function vorschlagGrundText(grund, ende = null) {
  const beendet = "Einsatz laut Plan beendet"
    + (ende ? " (" + String(ende).slice(0, 10) + ")" : "");
  const alt = `seit über ${RADAR_TAGE} Tagen draußen`;
  // S77 : la Baustelle supprimée se dit avec SA date d'échéance, jamais avec
  // le mot « laut Plan » — il n'y a plus de plan.
  if (grund === RUECKGABE_GRUND.entfallen)
    return "Baustelle gelöscht — Rückgabe fällig"
      + (ende ? " (" + String(ende).slice(0, 10) + ")" : "");
  if (grund === RUECKGABE_GRUND.beides) return `${beendet} · ${alt}`;
  if (grund === RUECKGABE_GRUND.alter) return `${alt} (Einsatz läuft noch)`;
  return beendet;
}

export function ueberfaelligGrundLabel(grund) {
  if (grund === RUECKGABE_GRUND.entfallen) return "Baustelle gelöscht — Rückgabe fällig";
  if (grund === RUECKGABE_GRUND.beides) return "letzter Stand älter als 7 Tage · Einsatz laut Plan vorbei";
  if (grund === RUECKGABE_GRUND.alter) return "letzter Stand älter als 7 Tage";
  if (grund === RUECKGABE_GRUND.einsatz) return "Einsatz laut Plan vorbei";
  return "";
}

/** Rückgaben offen : chaque (article × Baustelle) encore dehors, depuis quand,
 *  et POURQUOI il est überfällig. Tri : urgents d'abord, puis les plus anciens.
 *
 *  WORTLAUT 160 (21.08.2026 — réponse de Proprietaire à Q5, « corrige le 1 ») :
 *  le radar montre TOUT matériel jamais rendu qui remplit L'UNE OU L'AUTRE
 *  condition — ① dernier Stand plus vieux que `RADAR_TAGE` jours, encore
 *  « auf Baustelle » ou « bei Mitarbeiter » (ce que le texte du radar promet
 *  depuis toujours) ; ② Einsatz terminé selon le plan (ce que le code faisait
 *  déjà). L'UNION, jamais un remplacement : « corriger ne peut pas faire taire
 *  une alerte existante ».
 *
 *  ① SE MESURE SUR `seit`, ET C'EST UNE DÉCISION. `seit` est la sortie la plus
 *  ANCIENNE qui couvre encore ce qui est dehors — c'est aussi la date que la
 *  ligne AFFICHE. La règle et la ligne parlent donc du même jour, et le cône
 *  oublié trente jours reste visible même si trois autres sont sortis hier
 *  (c'est l'exemple que le Wortlaut donne lui-même pour justifier l'union ;
 *  lire « le dernier mouvement » le ferait disparaître).
 *
 *  `ueberfaellig` = l'union. `einsatzVorbei` reste nommé à part : les DEUX
 *  producteurs de relance (Vorschlag `rueckgabe_faellig`, notification
 *  « bitte zurückbringen ») continuent de le lire seul — voir leur commentaire. */
// r3638 TEMPO-MAT : `offeneRueckgaben` liest den Plan einmal (baustelleEnden) und die Bewegungen
// einmal (bewegungenJeArtikel), nicht je (Artikel × Baustelle) ; die Ausgaben eines Artikels
// einmal, je Baustelle nur noch diese. Eine Lücke (null) in der Liste wirft wie bisher.
export function offeneRueckgaben(inventar = [], bewegungen = [], weeks = [], now = new Date(), rueckgaben = []) {
  const out = []; const endeVon = baustelleEnden(weeks), teilVon = bewegungenJeArtikel(bewegungen); let luecke;   // r3638 TEMPO-MAT
  for (const a of inventar || []) {
    const st = artikelStand(a, teilVon(a && a.id)); let eigene = null;
    for (const [baustelle, menge] of Object.entries(st.jeBaustelle)) {
      if (luecke === undefined) luecke = (bewegungen || []).some((b) => !b);
      if (!eigene) eigene = (luecke ? (bewegungen || []) : teilVon(a.id)).filter((b) => b.artikelId === a.id && b.typ === "ausgabe");
      // BUGS-947 · S175-4 — SEULE UNE AUSGABE DATE UNE SORTIE.
      // Le filtre n'ecartait que `rueckgabe` : un `verlust` et un `schaden`
      // entraient dans `seitFuerMenge` comme des sorties et consommaient le
      // `rest`. La date « dehors depuis » pouvait donc etre celle d'une PERTE
      // — et le radar des sept jours partait de la mauvaise date, voire se
      // taisait. `verbrauch` non plus n'est pas une sortie de Lager.
      const ausg = eigene
        .filter((b) => normName(clean(b.baustelle) || "—") === normName(baustelle) && b.ts); // BA-05 · D1 : par `normName`
      const ende = endeVon(baustelle);
      // Rückgaben déjà soumises à la Prüfung (photo envoyée, en attente de
      // Freigabe) : elles ne comptent plus comme « à réclamer » à 100 %.
      const inPruefung = Math.min(menge, offeneRueckgabeMenge(rueckgaben, { artikelId: a.id, baustelle }));
      const seit = seitFuerMenge(ausg, menge);
      const einsatzVorbei = !!(ende && ende < now);
      // 03.09.2026 (R11 A12) — les 7 jours étaient `RADAR_TAGE * 86400000`.
      // Une nuit de bascule d'heure dure 23 h ou 25 h : le radar tirait un
      // jour trop tôt chaque automne. Jours CALENDAIRES de Berlin, frontière
      // inchangée (n°305 ⑤) — voir `aelterAlsTage` en tête de fichier.
      const zuLangeDraussen = !!seit && aelterAlsTage(seit, now, RADAR_TAGE);
      // ------------------------------------------------------------------
      //  05.09.2026 · S77 — LE CHANTIER SUPPRIMÉ ARME LE RADAR SEPT JOURS.
      //
      //  Depuis ce matin, la cascade de suppression d'un Kasten ne fait plus
      //  disparaître le matériel encore dehors : elle le MARQUE
      //  (`baustelleEntfallen`, `baustelleEntfallenAm` — lib/baustelleCascade.js).
      //  Le radar, lui, ne savait rien lire de ce drapeau, et les deux règles
      //  d'hier ne suffisent pas à ce cas : `einsatzVorbei` lit le PLAN, et le
      //  Kasten n'y est plus (`baustelleEnde` rend `null`) ; `zuLangeDraussen`
      //  compte depuis la SORTIE, qui peut dater d'hier. Une position pouvait
      //  donc rester dehors sans chantier et sans une seule alerte.
      //
      //  Le tableau d'impact S77 chiffre l'échéance : chantier supprimé le
      //  14.09, radar « 7 jours » armé, échéance 21.09. C'est donc
      //  `entfallenAm + RADAR_TAGE`, en jours CALENDAIRES de Berlin comme
      //  partout ici (n°305 ⑤), et la position devient `überfällig` une fois
      //  cette date passée — pas avant : le magasin doit avoir le temps
      //  d'aller chercher ses casques.
      //
      //  UNION, JAMAIS REMPLACEMENT (Wortlaut 160) : une position déjà
      //  `überfällig` pour une autre raison le reste, et son motif compose.
      //  On lit la date la PLUS ANCIENNE des marques de la position — deux
      //  cascades sur le même article ne repoussent pas l'échéance.
      // ------------------------------------------------------------------
      const entfallenAm = ausg.map((b) => clean(b.baustelleEntfallenAm))
        .filter(Boolean).sort()[0] || null;
      const entfallenFrist = entfallenAm ? berlinPlusTage(entfallenAm, RADAR_TAGE) : null;
      const entfallenFaellig = !!entfallenAm && aelterAlsTage(entfallenAm, now, RADAR_TAGE);
      out.push({ artikelId: a.id, name: a.name, code: matArtikelCode(a),
        baustelle, menge, inPruefung, seit, ende: ende ? ende.toISOString() : null,
        einsatzVorbei, zuLangeDraussen,
        // S77 : le fait, sa date, son échéance — l'écran n'a rien à recalculer.
        baustelleEntfallen: !!entfallenAm, entfallenAm,
        entfallenFrist: entfallenFrist ? entfallenFrist.toISOString() : null,
        ueberfaellig: einsatzVorbei || zuLangeDraussen || entfallenFaellig,
        // 10.09.2026 : un chantier SUPPRIMÉ est le motif le plus utile à
        // l'écran — il dit pourquoi le retour est dû maintenant. Il passe
        // donc devant « älter als 7 Tage » quand les deux tiennent (le banc
        // S77 ③ l'attendait, et ne verdissait que tant que sa sortie datée
        // du 11.09 était encore dans le futur). `ueberfaellig` reste l'union.
        grund: einsatzVorbei
          ? (zuLangeDraussen ? RUECKGABE_GRUND.beides : RUECKGABE_GRUND.einsatz)
          : (entfallenFaellig ? RUECKGABE_GRUND.entfallen
            : (zuLangeDraussen ? RUECKGABE_GRUND.alter : null)) });
    }
  }
  return out.sort((x, y) => (y.ueberfaellig - x.ueberfaellig) || String(x.seit || "").localeCompare(String(y.seit || "")));
}

// ============================================================
//  05.09.2026 · S33, CONFIRMATION KONF2 (2ᵉ passe) — LE CHIP DU DÉPART
//  DEVIENT UNE AUTORITÉ, AU LIEU D'UNE RÈGLE ÉCRITE EN CLAIR DANS L'ÉCRAN.
//
//  La condition du chip « 🚪 Empfänger entfernt » vivait inline dans
//  `MaterialVerfolgung` — un `some()` sur `austrittOffen && artikelId &&
//  baustelle`. Deux conséquences, la même famille que le bloc 20 réparé ce
//  matin (`geplanteNamenAuf`) :
//    · aucun banc ne pouvait mesurer CE QUE L'ÉCRAN LIT — il ne pouvait que
//      réécrire la règle à côté, et une règle recopiée diverge au premier
//      champ ajouté (n°97) ;
//    · elle ne regardait pas si la marque valait encore. Une Ausgabe marquée
//      puis STORNIERT ou verbuchée FEHLGESCHLAGEN n'est plus dehors : le
//      chip continuait pourtant de l'annoncer, sur une position que tient
//      peut-être un collègue resté dans la maison.
//
//  La porte (`materialRepository.mitarbeiterEntfernt`) ne pose plus la marque
//  sur ce qui est déjà rentré ; ici on refuse de la LIRE quand elle a été
//  annulée depuis. Les deux bouts de la chaîne, jamais un seul.
// ============================================================
/** Le couple article+chantier porte-t-il encore une sortie marquée par le
 *  départ d'un Empfänger ? C'est la question EXACTE que pose le chip
 *  « 🚪 Empfänger entfernt » de `MaterialVerfolgung`. */
export function empfaengerEntferntAuf(bewegungen, { artikelId = "", baustelle = "" } = {}) {
  if (!artikelId) return false;
  return (bewegungen || []).some((b) => b && b.austrittOffen
    && b.artikelId === artikelId
    && (clean(b.baustelle) || "—") === (clean(baustelle) || "—")
    && !b.storniert && !b.fehlgeschlagen);
}

/** AUD-D09-302 (04.11.2026) — les couples article/Baustelle où il est revenu
 *  PLUS qu'il n'est sorti : [{ artikelId, name, baustelle, menge }]. Vide quand
 *  tout se rapproche. C'est l'anomalie que `artikelStand` masquait à 0. */
export function rueckgabenOhneAusgabe(inventar = [], bewegungen = []) {
  const out = [];
  for (const a of inventar || []) {
    if (!a) continue;
    const s = artikelStand(a, bewegungen);
    for (const [baustelle, menge] of Object.entries(s.ruecklaufOhneAusgabe || {}))
      out.push({ artikelId: a.id, name: a.name || "", baustelle, menge });
  }
  return out;
}

/** BA-05 · DÉCISION M1 A2 (12.11.2026) — un Verbrauch PLUS GRAND que ce qui
 *  était dehors est ACCEPTÉ (le chantier consomme parfois sans sortie saisie),
 *  mais le Lager le VOIT : [{ artikelId, name, baustelle, menge }]. Affichage seul. */
export function verbrauchOhneAusgabe(inventar = [], bewegungen = []) {
  const out = [];
  for (const a of inventar || []) {
    if (!a) continue;
    for (const [baustelle, menge] of Object.entries(artikelStand(a, bewegungen).verbrauchUeberDraussen || {}))
      out.push({ artikelId: a.id, name: a.name || "", baustelle, menge });
  }
  return out;
}

/** Bilan global du suivi (KPIs). */
export function verfolgungKennzahlen(inventar = [], bewegungen = [], weeks = [], now = new Date(), rueckgaben = []) {
  const offen = offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben);
  return {
    artikelDraussen: new Set(offen.map((o) => o.artikelId)).size,
    baustellenMitMaterial: new Set(offen.map((o) => o.baustelle)).size,
    mengeDraussen: Math.round(offen.reduce((s, o) => s + (o.menge || 0), 0) * 100) / 100,
    // 11.11.2026 · BUGS-947 · S169-4/6 (fenêtre c-material) : la somme ci-dessus
    // traverse les unités. Elle reste lisible, mais elle ne suffit plus à un
    // écran : voici les mêmes quantités, chaque unité pour elle-même.
    mengenJeEinheit: mengenJeEinheit(offen, inventar),
    ueberfaellig: offen.filter((o) => o.ueberfaellig).length,
    inPruefung: offen.filter((o) => (o.inPruefung || 0) > 0).length,
    // AUD-D09-302 (04.11.2026) : l'excédent de retours, compté à part (jamais soustrait de « draußen »).
    ohneAusgabe: rueckgabenOhneAusgabe(inventar, bewegungen),
    verbrauchOhneAusgabe: verbrauchOhneAusgabe(inventar, bewegungen),
  };
}

/** LES QUANTITÉS DEHORS, UNE UNITÉ À LA FOIS (11.11.2026 · BUGS-947 · S169-4/6).
 *
 *  « Des unités mélangées ne font pas un nombre. » 20 Stück + 50 Meter + 7
 *  Rollen ne font pas « 77 Stück » : le mot signerait un fait inventé. Les
 *  quantités se regroupent donc par FAMILLE d'unité (`einheitFamilie`, la même
 *  autorité que le plan et le radar), la plus grande d'abord, et chaque part
 *  porte son mot d'écran. Une position sans unité écrite compte comme « Stück »,
 *  comme le catalogue (`artikelEinheit`). Rien n'est jeté : `mengeDraussen`
 *  garde la somme brute pour qui la lit en connaissance.
 *
 *  @returns [{ familie, einheit, menge }] — vide s'il n'y a rien dehors.
 */
export function mengenJeEinheit(posten = [], inventar = []) {
  const art = new Map((inventar || []).map((a) => [a && a.id, a]));
  const je = new Map();
  for (const o of posten || []) {
    // L'unité de la position quand elle la porte (les vues du module l'écrivent
    // déjà, depuis l'article), sinon celle de l'article au Lager.
    const wort = clean(o && o.einheit) || artikelEinheit(art.get(o && o.artikelId) || {});
    const familie = einheitFamilie(wort) || wort;
    const v = je.get(familie) || { familie, einheit: einheitWort(familie) || wort, menge: 0 };
    v.menge = Math.round((v.menge + (Number(o && o.menge) || 0)) * 100) / 100;
    je.set(familie, v);
  }
  return [...je.values()].sort((a, b) => b.menge - a.menge || a.einheit.localeCompare(b.einheit, "de"));
}

/** n°261 — LA PORTÉE D'UN STORNO DE POSITION, CALCULÉE AVANT LE GESTE.
 *
 *  Une ligne de « RÜCKGABEN OFFEN » AGRÈGE (clé artikel|baustelle) : un seul
 *  « Stornieren » ferme TOUTES les Ausgaben encore dehors de cette position —
 *  y compris celles d'un porteur que la ligne n'aurait pas montré (elle ne
 *  nommait alors que le dernier servi ; depuis le n°294 elle nomme TOUS les
 *  porteurs, `positionsTraeger` — la boîte reste néanmoins la seule à annoncer
 *  la portée du geste, parce qu'elle compte les REMISES, pas les gens).
 *
 *  Mesuré en production le 18.08 sur un article jetable : la boîte disait
 *  « FINALTEST Funkgerät · 3 · T12-B », et le geste a storné DEUX remises —
 *  dont les 2 pièces de Mitarbeiter 71, nom absent de la boîte comme de la
 *  ligne. La cible se calculait APRÈS la confirmation : famille (ii), une
 *  valeur que personne ne lit. Elle se calcule maintenant AVANT, et l'écran
 *  l'écrit.
 *
 *  `kandidaten` — ce que la boucle parcourra, dans son ordre (les PLUS
 *  RÉCENTES d'abord : ce sont elles qui ont déposé ce qui est dehors
 *  maintenant ; l'inverse a marqué un transfert du TEST 42, voir n°147).
 *  `ausgaben` — le préfixe réellement atteint pour couvrir ce qui est dehors :
 *  c'est CE QUE LE GESTE VA TOUCHER, donc ce qui doit être annoncé.
 *  Le magasin plafonne ensuite chaque appel à ce qui reste dehors ; on
 *  n'annonce donc jamais plus que ce que la boucle visitera.
 */
export function stornoReichweite(bewegungen, position) {
  const p = position || {};
  const menge = Math.max(0, (Number(p.menge) || 0) - (Number(p.inPruefung) || 0));
  const kandidaten = (bewegungen || [])
    .filter((b) => b.typ === "ausgabe" && b.artikelId === p.artikelId
      && normName(b.baustelle) === normName(p.baustelle)
      && !b.storniert && !b.fehlgeschlagen)
    .sort((x, y) => String(y.ts || "").localeCompare(String(x.ts || "")));
  const ausgaben = [];
  let rest = menge;
  for (const b of kandidaten) {
    if (rest <= 0) break;
    ausgaben.push(b);
    // BUGS-947 · S175-6 — LA MENGE EST UN TEXTE LIBRE, PAS UN `Number`.
    // `menge` accepte « 2 Rollen » et « 1,5 » : `Number()` rendait NaN, donc
    // 0, donc l'Ausgabe ne couvrait RIEN et la boucle annoncait des
    // candidates supplementaires qu'elle n'allait jamais toucher. Le module a
    // un lecteur pour ces quantites, et c'est `mengeZahl`.
    rest -= Math.max(0, mengeZahl(b.menge) || 0);
  }
  return { menge, ausgaben, kandidaten };
}

// ------------------------------------------------------------------
//  n°265 — QUI PORTE QUOI, SOUS UNE SEULE AUTORITÉ.
//
//  Le n°264 a dédoublé la ligne de l'aperçu par porteur ; sa règle de
//  répartition vivait à l'intérieur de `echtzeitUebersicht`. La notification
//  « Rückgabe fällig », elle, n'avait pas accès à cette vérité et repartait de
//  `letzterEmpfaenger` — UN seul nom, celui du dernier servi, avec la quantité
//  de TOUTE la position. Mesuré en production le 19.08 : T14-MA-B portait 2
//  pièces sur 3 et n'a reçu AUCUNE demande de retour ; T14-MA-C, qui en portait
//  1, s'est vu réclamer 3 — dans la même cloche que son « Material übernommen ·
//  1 Stück ». Deux calculs pour le même fait métier : la règle sort donc ici,
//  et les DEUX lecteurs la lisent (DATA-LINEAGE, autorité unique).
//
//  `menge` est le plafond à répartir — ce qui est réellement dû à cet instant :
//  `angekommen` pour l'aperçu (ce qui est arrivé), `fällig` pour la relance (ce
//  qui n'est pas déjà en Prüfung). `istAusgeschlossen` retire les Übergaben qui
//  ont déjà leur propre ligne ailleurs (« unterwegs », audit G07).
//
//  Deux exclusions valent partout, et sont écrites trois fois dans ce fichier
//  (`fehlgeschlageneKandidaten` l. 595, boucle « unterwegs », `stornoReichweite`) :
//  ce qui est STORNIERT ou FEHLGESCHLAGEN n'est chez personne — les
//  Rückbuchungen correspondantes sont bookées par le LAGER (`wer` = l'opérateur,
//  jamais le porteur), donc le solde du chantier retombe juste pendant que le
//  solde PERSONNEL garderait un fantôme.
//
//  On sert les porteurs les PLUS RÉCEMMENT servis d'abord : ce sont eux qui ont
//  déposé ce qui est dehors maintenant. `rest` = ce qu'aucun porteur ne réclame.
//
//  n°295 — LE RETOUR AU COMPTOIR NE DÉCHARGEAIT PERSONNE.
//
//  Le n°293 avait déjà nommé la maladie pour les unités NUMÉROTÉES : « une
//  reprise par le Lager porte le `wer` de l'opérateur, qui n'a jamais rien
//  porté ». Pour les pièces SANS numéro, rien n'avait été fait : le débit
//  tombait sur l'opérateur, dont le solde négatif était ensuite jeté par le
//  filtre `> 0`. Un retour rentré au comptoir ne retirait donc RIEN à personne,
//  et le porteur gardait sa part pour toujours — la répartition n'était plus
//  qu'un plafonnement de soldes fantômes, où l'ORDRE décidait qui existait.
//
//  Mesuré en production le 20.08 sur `P-TEST40-Kegel × T12-C` (6 dehors) :
//  l'écran du magasin donnait « T4-MA-STORNO · 1 » + « Mitarbeiter 67 · 5 »,
//  la carte d'Alex disait « 6 Teile bei dir ». Les mouvements tranchent, et
//  c'est la RÉPARTITION qui avait tort : l'Ausgabe de 11:09:05 à T4-MA-STORNO
//  porte la note `P-n294-20260820-001 Kampagne Beleg`, et la Rückgabe de
//  11:13:00 — bookée par le Lager — porte `P-n294-20260820-001 Rueckgabe des
//  Kampagne-Belegs`. Même pièce, rendue quatre minutes plus tard. T4-MA-STORNO
//  ne porte RIEN ; les six sont chez Alex. (La somme brute des soldes valait 15
//  pour une position qui en tient 6 : la dérive était de neuf pièces.)
//
//  DEUX RÈGLES, AUCUNE INVENTÉE :
//  ① Un retour qui DÉFAIT une remise écartée est écarté lui aussi. Le lien est
//     dans la donnée (`stornoVon` / `fehlschlagVon` / `annahmeVon`, écrits par
//     `ausgabeStornieren` / `#ausgabeFehlgeschlagen` / `#uebergabeBestaetigen`,
//     et déjà lus par `meinVerlauf`). C'est la SYMÉTRIE de l'exclusion que ce
//     bloc revendiquait déjà : on écartait la remise et on gardait sa
//     contre-écriture, ce qui creusait le trou au lieu de le fermer.
//  ② Un retour booké par quelqu'un qui n'a jamais porté ICI décharge les
//     PORTEURS, du plus récemment servi au plus ancien — la règle de service de
//     ce bloc, appliquée dans l'autre sens. FIFO est réfuté par la production
//     (il aurait déchargé Alex et laissé T4-MA-STORNO à 1) ; LIFO reproduit
//     exactement la vérité des mouvements, à chacun des vingt-quatre pas.
//
//  CONSÉQUENCE, ET C'EST L'INVARIANT MATERIAL : la somme des soldes vaut
//  désormais ce que `artikelStand` compte dehors sur la position (une paire
//  storno/fehlschlag y vaut +n −n = 0 des deux côtés). Les parts ne peuvent
//  plus totaliser plus que le tout, ni contredire la vue personnelle.
// ------------------------------------------------------------------
// ------------------------------------------------------------------
//  n°296 — LE REJEU RENDAIT UNE MOITIÉ ET JETAIT L'AUTRE.
//
//  Ce rejeu chronologique connaît DEUX faits : qui porte encore (le solde),
//  et QUI CHAQUE RETOUR A DÉCHARGÉ. Il ne rendait que le premier. Faute de
//  pouvoir demander le second, l'historique personnel (`meinVerlauf`) s'est
//  écrit sa propre règle, plus courte — et il a manqué la reprise ORDINAIRE
//  au comptoir (l.150 de la file, mesurée le 20.08 : 13 retours sur 40 sont
//  muets chez celui qu'ils déchargent). Un fait, une autorité : le rejeu est
//  extrait ici et rend les deux moitiés à ses deux lecteurs.
//
//  `aufBs` arrive DÉJÀ filtré sur le couple article × Baustelle et trié du
//  plus ancien au plus récent ; `jeId` est construit une seule fois par
//  l'appelant, pour qu'un lecteur qui parcourt tous les couples reste en
//  O(n log n) et non en O(couples × n).
// ------------------------------------------------------------------
function verteilungRejeu(aufBs, { bewegungen = [], jeId = new Map(), istAusgeschlossen = () => false } = {}) {
  const raus = (b) => !!b && !!(b.storniert || b.fehlgeschlagen || istAusgeschlossen(b));
  const r2 = (n) => Math.round(n * 100) / 100;
  const saldo = new Map(); const letzteJe = new Map(); const entlastetJe = new Map();
  // Décharger `m` pièces : d'abord celui qui a booké s'il porte vraiment, puis
  // les porteurs du dernier servi au premier. On ne descend jamais sous zéro :
  // un solde négatif serait un fantôme de plus, et c'est ce fantôme le défaut.
  const entlasten = (b, k0, m) => {
    let rest = m;
    const reihe = [...letzteJe.keys()]
      .sort((x, y) => String(letzteJe.get(y).ts || "").localeCompare(String(letzteJe.get(x).ts || "")));
    for (const k of (k0 ? [k0, ...reihe.filter((x) => x !== k0)] : reihe)) {
      if (rest <= 0) break;
      const s = saldo.get(k) || 0;
      if (s <= 0) continue;
      const ab = Math.min(s, rest);
      saldo.set(k, r2(s - ab)); rest = r2(rest - ab);
      // La moitié qu'on jetait : ce retour-ci vient de décharger `k` de `ab`.
      const je = entlastetJe.get(b) || new Map();
      je.set(k, r2((je.get(k) || 0) + ab)); entlastetJe.set(b, je);
    }
  };
  for (const b of aufBs) {
    if (raus(b)) continue;
    const m = mengeZahl(b.menge) || 0;
    if (!MAT_ABGANG.has(b.typ)) {
      const wer = clean(b.empfaenger);
      if (!wer) continue;
      const k = wer.toLowerCase();
      saldo.set(k, r2((saldo.get(k) || 0) + m));
      // Chronologique : la dernière écriture vue est la plus récente.
      if (b.typ === "ausgabe") letzteJe.set(k, b);
      continue;
    }
    // ------------------------------------------------------------------
    //  05.09.2026, S43 — LE VERLUST ET LE SCHADEN DÉCHARGENT, ILS NE SERVENT PAS.
    //
    //  Ce rejeu ne connaissait que deux gestes : « sortir » (tout ce qui n'est
    //  pas une Rückgabe) et « rendre ». Depuis le 04.09 il en existe deux
    //  autres, `verlust` et `schaden`, que `MAT_ABGANG` et `artikelStand`
    //  comptent DÉJÀ comme des soldes — mais ici ils tombaient dans la branche
    //  « sortir » : un `empfaenger` posé sur une perte AURAIT AJOUTÉ la
    //  marchandise perdue au solde de l'homme qui venait de la perdre.
    //
    //  Mesuré au banc, deux porteurs sur la même position (Kowalski 2 servi en
    //  premier, Müller 3 servi ensuite, Verlust de 2) : la somme des soldes
    //  valait 5 pour une position qui en tient 3, et la répartition rendait
    //  « Müller 3 · Kowalski 0 » — c'est-à-dire qu'elle déchargeait le dernier
    //  servi, quel que soit celui qui avait réellement perdu. L'invariant du
    //  n°295 (« la somme des soldes vaut ce qui est dehors ») ne tenait pas
    //  pour ces deux types-là.
    //
    //  RÈGLE, ET C'EST CELLE DES RÜCKGABEN, PAS UNE NOUVELLE : une perte
    //  décharge d'abord CELUI QU'ELLE NOMME (`empfaenger`, posé depuis
    //  aujourd'hui par `verlustBuchen`) ; sans nom, les porteurs du dernier
    //  servi au premier — exactement `entlasten`.
    // ------------------------------------------------------------------
    if (b.typ !== "rueckgabe") {
      entlasten(b, clean(b.empfaenger).toLowerCase(), m);
      continue;
    }
    // ① la contre-écriture d'une remise écartée s'écarte avec elle. Le lien
    //   explicite d'abord ; à défaut la `quelle`, que le magasin écrit dans le
    //   MÊME geste (`ausgabeStornieren`, `#ausgabeFehlgeschlagen`) — mesuré en
    //   production le 20.08 : 15 storno et 1 fehlschlag, 16 liens sur 16, aucun
    //   orphelin ; la `quelle` couvre l'écriture d'un jour où il manquerait.
    const ref = b.stornoVon || b.fehlschlagVon || b.annahmeVon;
    if (ref ? raus(jeId.get(ref)) : (b.quelle === "storno" || b.quelle === "fehlschlag")) continue;
    // n°293 — UNE UNITÉ NUMÉROTÉE DÉCHARGE CELUI QUI LA TENAIT, pas l'auteur
    // de l'écriture : le registre de l'unité est l'autorité.
    const halterBei = b.einheitNr != null
      ? einheitTraeger(b.artikelId, b.einheitNr, bewegungen, b.ts) : null;
    const wer = clean(halterBei ? halterBei.empfaenger : b.wer);
    // ② personne n'est nommé, ou le nommé ne porte rien ici : ce sont les
    //    porteurs qui rendent, pas l'opérateur qui tient le stylo.
    entlasten(b, wer ? wer.toLowerCase() : "", m);
  }
  return { saldo, letzteJe, entlastetJe };
}

export function traegerAnteile(bewegungen, { artikelId, baustelle, menge, aufBs: vorAufBs = null, jeId: vorJeId = null } = {},   // PR-verw-l-05 : index préparé une fois par l'appelant (facultatif)
  istAusgeschlossen = () => false) {
  // n°295 : la lecture est désormais CHRONOLOGIQUE (du plus ancien au plus
  // récent) — un retour ne peut décharger que des porteurs déjà servis.
  const aufBs = vorAufBs || [...(bewegungen || [])]
    .filter((x) => x && x.artikelId === artikelId && normName(x.baustelle) === normName(baustelle))
    .sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || "")));
  const jeId = vorJeId || new Map((bewegungen || []).map((b) => [b && b.id, b]));
  const { saldo, letzteJe } = verteilungRejeu(aufBs, { bewegungen, jeId, istAusgeschlossen });
  const traeger = [...letzteJe.keys()].filter((k) => (saldo.get(k) || 0) > 0)
    .sort((x, y) => String(letzteJe.get(y).ts || "").localeCompare(String(letzteJe.get(x).ts || "")));
  const anteile = [];
  let rest = Math.round((Number(menge) || 0) * 100) / 100;
  for (const k of traeger) {
    if (rest <= 0) break;
    const b = letzteJe.get(k);
    const teil = Math.round(Math.min(saldo.get(k), rest) * 100) / 100;
    if (teil <= 0) continue;
    rest = Math.round((rest - teil) * 100) / 100;
    anteile.push({ name: clean(b.empfaenger), menge: teil, bewegung: b });
  }
  return { anteile, rest };
}

// ------------------------------------------------------------------
//  n°296 — LES RETOURS QUI ME DÉCHARGENT, QUEL QUE SOIT L'AUTEUR.
//
//  L'autre moitié du rejeu, offerte à l'historique personnel. On parcourt
//  chaque couple article × Baustelle une seule fois et on retient les
//  Rückgaben dont la part déchargée à mon nom est > 0. Retour : les
//  MOUVEMENTS eux-mêmes, avec la quantité qui m'a été retirée (`meinAnteil`),
//  parce qu'un registre doit dire combien, pas seulement que.
// ------------------------------------------------------------------
export function entlastendeRueckgaben(bewegungen, { maName = "" } = {},
  istAusgeschlossen = () => false) {
  const name = clean(maName).toLowerCase();
  if (!name) return [];
  const jeId = new Map((bewegungen || []).map((b) => [b && b.id, b]));
  const koppel = new Map();
  for (const b of bewegungen || []) {
    if (!b || !b.artikelId) continue;
    const k = `${b.artikelId}|${normName(b.baustelle)}`;
    if (!koppel.has(k)) koppel.set(k, []);
    koppel.get(k).push(b);
  }
  const out = [];
  for (const gruppe of koppel.values()) {
    const aufBs = [...gruppe].sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || "")));
    const { entlastetJe } = verteilungRejeu(aufBs, { bewegungen, jeId, istAusgeschlossen });
    for (const [b, je] of entlastetJe) {
      const teil = je.get(name) || 0;
      if (teil > 0) out.push({ bewegung: b, meinAnteil: teil });
    }
  }
  return out;
}

// ------------------------------------------------------------------
//  n°294 — « ZULETZT BEI » NOMMAIT UN HOMME QUI AVAIT TOUT RENDU.
//
//  `letzterEmpfaenger` vivait ici : le destinataire de la dernière sortie
//  du couple article × Baustelle, filtre `typ !== "rueckgabe"`. Aucun retour
//  ne pouvait donc lui faire changer d'avis — et il ne regardait ni
//  `storniert` ni `fehlgeschlagen`, les deux exclusions que ce fichier écrit
//  partout ailleurs (`fehlgeschlageneKandidaten`, boucle « unterwegs »,
//  `stornoReichweite`, `traegerAnteile`, `seitFuerMenge`). Un nom sur cinq
//  lecteurs, le seul à ignorer ce qui est rentré.
//
//  Mesuré en production le 20.08 (11:53 puis rejoué à 13:13) : « 📦
//  P-TEST40-Kegel · 🚧 T12-C · 6 draußen · 👤 zuletzt bei T4-MA-STORNO »,
//  alors que sa pièce était rentrée au Lager et que les six étaient chez
//  Mitarbeiter 67. Ce n'est pas une étiquette : la consigne du bloc dit
//  « Bei Nichtrückgabe direkt den Träger anschreiben » et c'est CE nom que
//  l'écran résout en contact. On écrivait à qui a rendu, pendant que celui
//  qui détient n'était pas nommé — et, T4-MA-STORNO n'ayant ni téléphone ni
//  e-mail, l'écran répondait « 📵 Keine Kontaktdaten hinterlegt » en cachant
//  un porteur joignable d'un clic. Invariant IDENTITY.
//
//  LA RÈGLE : qui porte quoi sur une position est un fait du module, et il a
//  UNE autorité — `traegerAnteile` (n°265), déjà lue par l'aperçu
//  (`echtzeitUebersicht`) et par la relance « Rückgabe fällig »
//  (`MaterialWaechter`). Les deux derniers lecteurs qui armaient un contact
//  la lisent à leur tour : quatre lecteurs, une seule vérité (SINGLE_SOURCE).
//  La fonction disparaît plutôt que de rester sous la main d'un cinquième.
// ------------------------------------------------------------------

/** Les porteurs d'une position (article × Baustelle) prêts à être affichés et
 *  contactés : nom, part, et l'id du mouvement de sortie pour retrouver la
 *  fiche du Mitarbeiter sans passer par le nom. `menge` est le plafond à
 *  répartir — ce que l'écran appelant affiche lui-même. */
export function positionsTraeger(bewegungen, { artikelId, baustelle, menge } = {}) {
  const { anteile, rest } = traegerAnteile(bewegungen, { artikelId, baustelle, menge });
  return {
    traeger: anteile.map((t) => ({ name: t.name, menge: t.menge,
      empfaengerId: clean(t.bewegung && t.bewegung.empfaengerId) || null })),
    ohneTraeger: rest,
  };
}

// ============================================================
//  Radar → VORSCHLÄGE (accepter / refuser) — Wortlaut 19.07.
//  Le suivi propose des actions au Einsatzplaner et au Material-Manager :
//    · rueckgabe_faellig — dehors + ÜBERFÄLLIG au sens du Wortlaut 160
//      (Einsatz terminé selon le plan OU dernier Stand plus vieux que
//      `RADAR_TAGE` jours) — à rapatrier ; Wortlaut 163 ②,
//    · nachbestellen     — sous le Mindestbestand (temps réel via bewegungen),
//    · ausgeben_geplant  — le PLAN (Einsatztabelle) prévoit du matériel pour
//      une Baustelle, mais il n'est pas (assez) sorti en QR → proposer l'Ausgabe.
//  Chaque Vorschlag a une clé DÉTERMINISTE : une décision (akzeptiert/abgelehnt)
//  le retire de la liste (pas de nag). `entscheidungen` = { key → décision }.
// ============================================================
export const MAT_VORSCHLAG_TYP = ["rueckgabe_faellig", "nachbestellen", "ausgeben_geplant"];
const VOR_RANG = { hoch: 0, mittel: 1, niedrig: 2 };

/** r3638 · K1-BAU-MATUX — DIE FALTUNG DES PLANS, EINMAL GESCHRIEBEN.
 *  Was der Plan je (Artikel × Baustelle) vorsieht : Vorhaltung = der größte
 *  Tag (dieselben Stücke bleiben), « taeglich » = die Summe der Tage ; die
 *  Einheiten des Plans reisen mit. Ein storniertes/gelöschtes/Ausfall-Datum
 *  und eine Zeile « im Lager » zählen nicht (Bloc 23). Gelesen vom Radar
 *  (`ausgeben_geplant`, unten) und von der Plan-Liste seiner Karte
 *  (radarPlan.js) — eine Regel, zwei Leser.
 *  @returns {{ [k: string]: { name, artikelId, baustelle, menge, jeTag, einheiten: Set, taeglich } }} */
export function planBedarfJeArtikelBaustelle(weeks = [], inventar = []) {
  const geplant = {};
  for (const v of materialVerlauf(weeks)) {
    if (!v.name || !v.baustelle || v.status === "im Lager") continue;
    // Bloc 23 : une Schicht storniert/gelöscht/Ausfall n'a AUCUN besoin
    // actif — le radar ne propose jamais de sortir du matériel pour une
    // prestation qui ne s'exécute pas réellement.
    const w = v.dayStatus ? statusWirkung(v.dayStatus) : null;
    if (w && (!w.zaehlt || /Ausfall/.test(w.label || ""))) continue;
    const k = `${(artikelFuerName(v.name, inventar, v.artikelId) || { id: "n:" + normName(v.name) }).id}|${normName(v.baustelle)}`;
    if (!geplant[k]) geplant[k] = { name: v.name, artikelId: v.artikelId || null, baustelle: v.baustelle, menge: 0, jeTag: {}, einheiten: new Set(), einheitenRoh: new Set(), taeglich: false };
    const tag = v.dateIso || `${v.wi || 0}|${v.d != null ? v.d : v.tag || "?"}`;
    geplant[k].jeTag[tag] = (geplant[k].jeTag[tag] || 0) + (mengeZahl(v.menge) || 0);
    //  16.10.2026, ordre de Proprietaire — « le einsatzleiter doit pouvoir dire que
    //  c'est le meme materiel qui laufen sur le reste du chantier ou pas » :
    //  une ligne marquee « taeglich » fait compter la semaine PAR JOUR (la
    //  somme) ; sans la marque, c'est le sejour (Vorhaltung, le plus gros
    //  jour). Meme hierarchie que planBedarf : la ligne parle, le concept
    //  n'est que le silence.
    if (v.regel === "taeglich") geplant[k].taeglich = true;
    geplant[k].menge = geplant[k].taeglich
      ? Object.values(geplant[k].jeTag).reduce((s, w2) => s + w2, 0)
      : Math.max(...Object.values(geplant[k].jeTag));
    //  16.10.2026 · ORDRE DE PROPRIETAIRE — « les mêmes Einheiten doivent être
    //  dans le Lager : 60 Meter ATWS au plan s'abgleicht avec 60 + Meter ».
    //  L'unité du plan voyage avec la demande ; elle se comparera à celle de
    //  l'article, et un désaccord SE DIT au lieu de comparer deux nombres
    //  qui ne parlent pas de la même chose (doctrine de planBedarf : les
    //  unités ne se mélangent pas).
    const e1 = clean(v.einheit);
    //  11.11.2026 · REVUE (M1.c-material) — `einheiten` est NORMALISÉ, parce
    //  que `radarPlan` s'en sert pour COMPARER à l'unité de la fiche. Mais un
    //  écran qui ÉCRIT l'unité d'un article hors catalogue n'a que ça à
    //  montrer, et « rolle » n'est pas ce que l'Einsatzleiter a tapé.
    //  `einheitenRoh` garde donc l'orthographe du plan, à côté — ajout pur,
    //  aucun lecteur existant ne change de comportement.
    if (e1) { geplant[k].einheiten.add(normEinheit(e1)); geplant[k].einheitenRoh.add(e1); }
  }
  return geplant;
}

export function materialVorschlaege(inventar = [], bewegungen = [], weeks = [], { now = new Date(), entscheidungen = {}, rueckgaben = [] } = {}) {
  const vor = [];
  const push = (v) => { if (!entscheidungen[v.key]) vor.push(v); };

  // 1) Rückgabe fällig — matériel dehors que le radar dit ÜBERFÄLLIG.
  //    La part déjà soumise à la Prüfung (photo du MA en attente de Freigabe)
  //    est déduite — sinon le radar pousse le Lager à booker un retour EN DOUBLE.
  //
  //    n°308 / WORTLAUT 163 ② (21.08.2026, Q8 tranchée par délégation) : ce
  //    Vorschlag lit désormais l'UNION `ueberfaellig` du Wortlaut 160, et son
  //    `detail` NOMME le motif exact du cas (`vorschlagGrundText`). Avant, il
  //    lisait `einsatzVorbei` seul : un cône oublié trente jours sur un
  //    chantier qui tourne encore était ÜBERFÄLLIG à l'écran et ne se
  //    proposait à personne. La phrase « Einsatz laut Plan beendet » n'est
  //    plus écrite que quand elle est vraie.
  //
  //    LE CANAL HOMME NE BOUGE PAS (Wortlaut 163 ①) : la notification
  //    « bitte zurückbringen » vit dans `notifications/ereignisse.js`
  //    (`rueckgabeFaelligNotifikationen`) et continue de lire `einsatzVorbei`
  //    SEUL — « un automate n'accuse pas un homme sur une heuristique ».
  //    Décider d'écrire à l'homme pour le cas des 7 jours reste un geste
  //    humain, par les canaux existants (Wortlaut 163 ③).
  //    n°357 (Wortlaut 172, « q10a ») : la cloche de la DISPOSITION, elle,
  //    suit désormais la même union que ce Vorschlag et nomme son motif —
  //    seule la porte du canal homme est restée sur `einsatzVorbei`.
  for (const o of offeneRueckgaben(inventar, bewegungen, weeks, now, rueckgaben)) {
    if (!o.ueberfaellig) continue;
    const faellig = Math.round((o.menge - (o.inPruefung || 0)) * 100) / 100;
    if (faellig <= 0) continue; // tout est déjà en Prüfung → décision, pas relance
    // n°294 — le Vorschlag nomme CEUX QUI PORTENT le dû, plus le dernier
    // servi. `empfaenger` reste le porteur de tête (celui qui a été servi le
    // plus récemment, donc celui qui a déposé ce qui est encore dehors) : la
    // décision écrite au journal garde ainsi un nom, et c'est un vrai.
    const { traeger, ohneTraeger } = positionsTraeger(bewegungen,
      { artikelId: o.artikelId, baustelle: o.baustelle, menge: faellig });
    // ------------------------------------------------------------
    //  n°346 — LA CLÉ PORTE LE FAIT, PAS LA PAIRE À VIE (Wortlaut 166,
    //  décision de Proprietaire du 26.08 : « Q11) b »).
    //
    //  Mesuré le 21.08 : un Vorschlag ACCEPTÉ la veille faisait taire pour
    //  toujours la paire article×Baustelle — la marchandise re-sortie le
    //  lendemain était ÜBERFÄLLIG au radar et « VORSCHLÄGE (0) ». La clé
    //  n'avait aucune composante de temps.
    //
    //  Le FAIT = l'occurrence, identifiée par le JOUR de `seit` (la date de
    //  ce qui est ENCORE dehors, doctrine du n°290). Entièrement rendu puis
    //  re-sorti → nouveau `seit` → nouvelle clé → le Vorschlag REVIENT.
    //  Un refus (ou une acceptation) ne couvre que SON occurrence.
    //  Propriété assumée, dans le sens sûr : un retour PARTIEL peut décaler
    //  `seit` (le plus vieux encore dehors change) — la décision cesse alors
    //  de couvrir et la Dispo re-décide pour ce qui RESTE ; on ne fait
    //  jamais taire trop.
    //
    //  LES DÉCISIONS D'AVANT (clé sans segment de fait) ne migrent pas en
    //  base : elles couvrent l'occurrence COURANTE si et seulement si elles
    //  ont été prises PENDANT elle (`ts >= seit`) — jamais une future.
    // ------------------------------------------------------------
    const seitTag = String(o.seit || "").slice(0, 10) || "ohne-datum";
    const altSchluessel = `rueckgabe_faellig|${o.artikelId}|${normName(o.baustelle)}`;
    const alt = entscheidungen[altSchluessel];
    if (alt && String(alt.ts || "") >= String(o.seit || "")) continue;
    push({
      key: `${altSchluessel}|${seitTag}`,
      typ: "rueckgabe_faellig", prioritaet: "hoch",
      artikelId: o.artikelId, artikelName: o.name, baustelle: o.baustelle, menge: faellig,
      traeger, ohneTraeger, empfaenger: traeger.length ? traeger[0].name : "",
      titel: `${o.name} von „${o.baustelle}“ zurückholen`,
      grund: o.grund,
      detail: `${faellig} noch draußen — ${vorschlagGrundText(o.grund, o.ende)}.`
        + (o.inPruefung ? ` ${o.inPruefung} bereits zur Prüfung eingereicht.` : ""),
      // 06.09 (Proprietaire) — les FAITS a cote de la phrase : l ecran les range en grille, la phrase reste pour les bancs.
      fakten: [["Baustelle", o.baustelle || "—"], ["Menge", faellig], ["Draußen seit", seitTag === "ohne-datum" ? "—" : seitTag],
        ...(o.inPruefung ? [["Zur Prüfung", o.inPruefung]] : [])],
      aktion: { typ: "rueckgabe", artikelId: o.artikelId, baustelle: o.baustelle, menge: faellig },
    });
  }

  // 2) Nachbestellen — im Lager (réel) sous le Mindestbestand.
  for (const a of inventar || []) {
    const mindest = mengeZahl(a.mindest);
    if (!(mindest > 0)) continue;
    const st = artikelStand(a, bewegungen);
    if (st.imLager >= mindest) continue;
    push({
      key: `nachbestellen|${a.id}`,
      typ: "nachbestellen", prioritaet: st.imLager <= 0 ? "hoch" : "mittel",
      artikelId: a.id, artikelName: a.name, menge: Math.round((mindest - st.imLager) * 100) / 100,
      titel: `Nachbestellen: ${a.name}`,
      detail: `Nur ${st.imLager} im Lager (Mindest ${mindest}).`,
      fakten: [["Im Lager", st.imLager], ["Mindestbestand", mindest], ["Fehlmenge", Math.round((mindest - st.imLager) * 100) / 100]],
      aktion: { typ: "nachbestellen", artikelId: a.id },
    });
  }

  // 3) Ausgeben geplant — le plan prévoit du matériel non (assez) sorti en QR,
  //    pour une Baustelle dont l'Einsatz n'est pas encore terminé.
  //  16.10.2026 · ORDRE DE PROPRIETAIRE — « quand un même matériel est dans un même
  //  chantier sur une semaine, le Materialmanager ne doit pas hochzählen :
  //  10 Sh2 Scheibe à Frankfurt de lundi à vendredi, c'est 10, pas 50 —
  //  ce sont les mêmes 10 qui restent au chantier ».
  //  C'est la règle que planBedarf (bewegung.js) tient déjà : VORHALTUNG —
  //  les répétitions d'un séjour ne valent pas sept sorties, la demande est
  //  le MAXIMUM des jours, jamais la somme. Le radar additionnait encore :
  //  on plie désormais PAR JOUR (deux Kästen du même chantier le même jour
  //  s'additionnent — deux équipes, deux lots), puis le besoin de la
  //  Baustelle est le plus gros jour.
  const geplant = planBedarfJeArtikelBaustelle(weeks, inventar);   // r3638 K1-BAU-MATUX : dieselbe Faltung liest die Plan-Liste der Karte (radarPlan.js)
  for (const g of Object.values(geplant)) {
    if (!(g.menge > 0)) continue;
    const art = artikelFuerName(g.name, inventar, g.artikelId);
    if (!art) continue;
    const ende = baustelleEnde(weeks, g.baustelle);
    if (ende && ende < now) continue; // Einsatz fini → pas d'ausgabe
    const st = artikelStand(art, bewegungen);
    const key = Object.keys(st.jeBaustelle).find((bb) => normName(bb) === normName(g.baustelle));
    const draussenHier = key ? st.jeBaustelle[key] : 0;
    const fehlt = Math.round((g.menge - draussenHier) * 100) / 100;
    if (fehlt <= 0) continue;
    //  16.10.2026 (ordre de Proprietaire) : la demande parle avec SON unité, et un
    //  plan qui parle Meter contre un article qui compte Stück ne rend pas un
    //  chiffre nu — il nomme le désaccord, pour que le Lager se corrige
    //  (le champ Einheit de l'article est libre) au lieu de comparer faux.
    const artEinheit = clean(art.einheit) || "Stück";
    const planEinheiten = [...(g.einheiten || [])].filter(Boolean);
    const konflikt = planEinheiten.length > 0 && !planEinheiten.every((e2) => e2 === normEinheit(artEinheit));
    push({
      key: `ausgeben_geplant|${art.id}|${normName(g.baustelle)}`,
      typ: "ausgeben_geplant", prioritaet: "mittel",
      artikelId: art.id, artikelName: art.name, baustelle: g.baustelle, menge: fehlt,
      einheit: artEinheit, einheitKonflikt: konflikt,
      titel: `${art.name} für „${g.baustelle}“ ausgeben`,
      detail: konflikt
        ? `Im Plan ${g.menge} ${planEinheiten.join("/")} vorgesehen — der Artikel führt ${artEinheit}. Einheit angleichen, dann stimmt der Abgleich.`
        : `Im Plan ${g.menge} ${artEinheit} vorgesehen, per QR erst ${draussenHier} ${artEinheit} ausgegeben.`,
      fakten: [["Baustelle", g.baustelle], ["Im Plan", `${g.menge} ${konflikt ? planEinheiten.join("/") : artEinheit}`], ["Regel", g.taeglich ? "Täglich — jeden Tag neu" : "Vorhaltung — bleibt auf der Baustelle"], ["Artikel-Einheit", artEinheit], ["Per QR ausgegeben", draussenHier], ["Noch auszugeben", `${fehlt} ${artEinheit}`]],
      aktion: { typ: "ausgabe", artikelId: art.id, baustelle: g.baustelle, menge: fehlt },
    });
  }

  return vor.sort((a, z) => (VOR_RANG[a.prioritaet] - VOR_RANG[z.prioritaet]) || String(a.titel).localeCompare(String(z.titel)));
}

// ============================================================
//  n°269 — LES CHANTIERS QUI ONT ENCORE UN BESOIN MATÉRIEL OUVERT.
//
//  L'avis « Material geplant — bitte Status & Bestand pflegen » est écrit par
//  le GESTE de planification, et personne ne repassait jamais devant lui.
//  Mesuré en production le 19.08 : `P-TEST13-BAU` n'avait plus AUCUN matériel
//  (« Kein Material erfasst. », 0 Positionen) et gardait TROIS fois l'avis ;
//  `P-TEST17-STORNO` en gardait un alors que son jour est storniert. Le radar
//  qu'ils ouvrent disait, lui, « Keine offenen Vorschläge ».
//
//  La condition de clôture n'est pas inventée ici : c'est celle du module.
//  ① `materialVorschlaege` fait déjà foi — un `ausgeben_geplant` ouvert = du
//     travail qui reste. Elle porte à elle seule les trois lectures possibles
//     de « pflegen » : la quantité prévue est sortie (`fehlt <= 0`), le
//     chantier est fini (`ende < now`), un humain a tranché (`entscheidungen`),
//     plus la loi du n°260 (un jour storniert/Ausfall n'a AUCUN besoin).
//  ② Elle se tait EXPRÈS sur une moitié : `if (!art) continue` — un article
//     que le Lager ne connaît pas ne peut pas être proposé à la sortie.
//     L'écran l'affiche « nicht im Bestand », et c'est LITTÉRALEMENT le
//     « Bestand pflegen » de l'avis. Sortir l'avis là aussi, ce serait
//     réparer un défaut en en écrivant un autre — famille (ii).
//
//  Ce n'est donc pas une seconde autorité sur le même fait : ① délègue à
//  l'autorité, ② couvre la seule branche qu'elle exclut, avec ses propres
//  gardes (jour qui compte, chantier pas fini).
// ============================================================
export function baustellenMitMaterialbedarf(inventar = [], bewegungen = [], weeks = [], opt = {}) {
  const { now = new Date(), entscheidungen = {}, rueckgaben = [] } = opt;
  const raus = new Set();
  for (const v of materialVorschlaege(inventar, bewegungen, weeks, { now, entscheidungen, rueckgaben }))
    if (v.typ === "ausgeben_geplant" && v.baustelle) raus.add(normName(v.baustelle));
  for (const v of materialVerlauf(weeks)) {
    if (!v.name || !v.baustelle || v.status === "im Lager") continue;
    if (raus.has(normName(v.baustelle))) continue;
    const w = v.dayStatus ? statusWirkung(v.dayStatus) : null;
    if (w && (!w.zaehlt || /Ausfall/.test(w.label || ""))) continue; // n°260
    if (!(mengeZahl(v.menge) > 0)) continue;
    if (artikelFuerName(v.name, inventar, v.artikelId)) continue;
    const ende = baustelleEnde(weeks, v.baustelle);
    if (ende && ende < now) continue;
    raus.add(normName(v.baustelle));
  }
  return [...raus];
}

// ---------- Côté Mitarbeiter : « Mein Material » (à rapporter) ----------
//  Ce qu'un MA a pris (ausgabe où il est empfänger) moins ce qu'il a rendu
//  (rueckgabe où il est `wer`), par article × Baustelle, jamais négatif.
//  Chaque MA doit ramener EXACTEMENT ce qu'il a pris — tout est documenté.
export function meinMaterial(inventar, bewegungen, maName) {
  const name = clean(maName).toLowerCase();
  if (!name) return [];
  const invById = new Map((inventar || []).map((a) => [a.id, a]));
  const je = {};
  // n°290 : on garde les SORTIES, pas seulement la plus ancienne date — la
  // date se déduit ensuite de ce qui est ENCORE chez lui (`seitFuerMenge`).
  const ausgJe = {};
  // n°293 : les unités NUMÉROTÉES ne se nettent pas — chacune est un objet, et
  // c'est le registre de l'unité (`einheitHalter`) qui dit chez qui elle est.
  const einheitenJe = {};
  for (const b of bewegungen || []) {
    const mine = (b.typ === "ausgabe" && clean(b.empfaenger).toLowerCase() === name)
      || (b.typ === "rueckgabe" && clean(b.wer).toLowerCase() === name);
    if (!mine) continue;
    const k = `${b.artikelId}|${clean(b.baustelle) || "—"}`;
    if (b.einheitNr != null) {
      // Le RETOUR d'une unité ne se compte pas ici : qu'il soit booké par moi
      // ou par le Lager, c'est le registre de l'unité qui tranche — sinon le
      // même retour serait décompté deux fois, ou pas du tout.
      if (b.typ !== "ausgabe") continue;
      const halter = einheitHalter(b.artikelId, b.einheitNr, bewegungen);
      if (halter !== b) continue;   // rentrée au Lager, ou ressortie chez un autre
      (einheitenJe[k] || (einheitenJe[k] = new Set())).add(Number(b.einheitNr));
      if (b.ts) (ausgJe[k] || (ausgJe[k] = [])).push(b);
      continue;
    }
    je[k] = (je[k] || 0) + (MAT_ABGANG.has(b.typ) ? -1 : 1) * (mengeZahl(b.menge) || 0);
    if (b.typ === "ausgabe" && b.ts) (ausgJe[k] || (ausgJe[k] = [])).push(b);
  }
  const out = [];
  for (const k of new Set([...Object.keys(je), ...Object.keys(einheitenJe)])) {
    // Les pièces sans numéro (solde par article × Baustelle) PLUS les unités
    // qui sont encore nommément chez lui — un mouvement d'unité vaut 1 pièce
    // (le repository force `menge = 1` dès qu'une `einheitNr` est portée).
    const v = Math.max(0, je[k] || 0) + (einheitenJe[k] ? einheitenJe[k].size : 0);
    let menge = Math.round(Math.max(0, v) * 100) / 100;
    if (menge <= 0) continue;
    const idx = k.lastIndexOf("|");
    const artikelId = k.slice(0, idx), baustelle = k.slice(idx + 1);
    const a = invById.get(artikelId);
    // Réconciliation : si le LAGER a repris le matériel directement (rueckgabe
    // bookée par l'opérateur, wer ≠ MA), la part personnelle doit retomber —
    // sinon la carte « Noch bei mir » (et le badge) resteraient affichés pour
    // toujours.
    //
    // n°295 — CE N'EST PLUS UN PLAFOND, C'EST LA MÊME AUTORITÉ. Le plafond
    // valait `min(le mien, tout ce qui est dehors sur ce chantier)` : il ne
    // retranchait pas ce que les AUTRES porteurs détiennent, donc deux hommes
    // pouvaient revendiquer chacun la totalité de la position. Mesuré en
    // production le 20.08 sur `P-TEST40-Kegel × T12-C` : Mitarbeiter 67 y lisait
    // « 6 Teile bei dir » quand la ligne du magasin lui en donnait 5, et
    // T4-MA-STORNO gardait « 1 » alors qu'il l'avait rendue au comptoir à
    // 11:13 — sept pièces revendiquées sur une position qui en tient six.
    // La répartition d'une position est un fait qui a UNE autorité
    // (`traegerAnteile`, n°265) : cette vue-ci la LIT désormais, exactement
    // comme la ligne du magasin (`positionsTraeger`, n°294). Les deux écrans
    // ne peuvent plus se contredire — c'est structurel, plus une coïncidence.
    if (a) {
      const st = artikelStand(a, bewegungen);
      const key = Object.keys(st.jeBaustelle).find((bb) => normName(bb) === normName(baustelle));
      const { anteile } = traegerAnteile(bewegungen,
        { artikelId, baustelle, menge: key ? st.jeBaustelle[key] : 0 });
      const meins = anteile.find((t) => normName(t.name) === normName(maName));
      menge = meins ? Math.round(meins.menge * 100) / 100 : 0;
      if (menge <= 0) continue;
    }
    out.push({ artikelId, name: (a ? a.name : artikelId !== "undefined" && artikelId) || "Artikel ohne Namen", code: a ? matArtikelCode(a) : "",
      kategorie: a ? a.kategorie : "sonstiges", baustelle, menge, einheit: a ? a.einheit : undefined,
      // n°290 : la date de CE qui est encore chez lui — pas celle d'une remise
      // qu'il a déjà rendue ou transférée ailleurs.
      seit: seitFuerMenge(ausgJe[k] || [], menge) });
  }
  return out.sort((x, y) => String(x.name).localeCompare(String(y.name)));
}

// ============================================================
//  meinVerlauf — LE REGISTRE PERSONNEL, DANS LES DEUX SENS (n°157, 15.08).
//
//  `meinMaterial` savait déjà qu'une Rückgabe inscrite par l'opérateur me
//  décharge (la réconciliation ci-dessus). L'HISTORIQUE, lui, ne le savait
//  pas : il ne retenait qu'`empfaenger === moi || wer === moi`. Une Ausgabe
//  annulée par la Disposition écrit une Rückgabe dont `wer` est le Disponent
//  et `empfaenger` est vide — invisible chez la personne qu'elle décharge,
//  alors que le lien vit sur l'écriture (`stornoVon` / `fehlschlagVon` /
//  `annahmeVon`) et pointe l'Ausgabe qui porte son nom.
//
//  Mesuré en production (TEST 4) : 9 lignes « mitgenommen », 30 pièces, zéro
//  décharge — sous un bandeau « ✓ Alles zurückgegeben ». Un registre qui
//  n'inscrit que les dettes n'est pas un historique, c'est une accusation.
// ============================================================
export function meinVerlauf(bewegungen, rueckgaben, { maId = null, maName = "", grenze = 60 } = {}) {
  const name = clean(maName).toLowerCase();
  if (!name && !maId) return [];
  const meins = (b) => clean(b.empfaenger).toLowerCase() === name || clean(b.wer).toLowerCase() === name;
  const scans = (bewegungen || []).filter(meins);
  const meineAusgaben = new Set(scans.filter((b) => b.typ === "ausgabe").map((b) => b.id));
  // Ce qui me DÉCHARGE m'appartient aussi, quel que soit l'auteur de l'écriture.
  // n°293 : le lien explicite (`stornoVon`/`fehlschlagVon`/`annahmeVon`) ne
  // couvre pas la reprise ORDINAIRE d'une unité au comptoir du Lager — elle
  // n'annule rien, elle rend. Mesuré en production le 20.08 : « mitgenommen ·
  // T12-C · 1 · 10:41 » sans le retour de 10:45, alors que l'unité était au
  // Lager. Le registre de l'unité rétablit le lien que l'écriture ne porte pas.
  const meineEinheit = (b) => {
    if (b.einheitNr == null) return false;
    const ausg = einheitTraeger(b.artikelId, b.einheitNr, bewegungen, b.ts);
    // Sans `id` on ne prouve rien : on compare l'objet, jamais un `undefined`.
    return !!ausg && (ausg.id ? meineAusgaben.has(ausg.id) : clean(ausg.empfaenger).toLowerCase() === name);
  };
  // n°296 — LA TROISIÈME PORTE, ET C'EST CELLE DU SOLDE.
  //
  // Les deux premières demandent à l'ÉCRITURE de porter la preuve : un lien
  // explicite, ou un numéro d'unité. Une reprise ORDINAIRE au comptoir n'a ni
  // l'un ni l'autre — elle n'annule rien, elle rend, et la pièce n'est pas
  // numérotée. Le déclencheur ne s'armait donc jamais (famille iii), et le
  // registre affichait « mitgenommen » sans jamais dire « rendu » : mesuré en
  // production le 20.08 sur la carte de T4-MA-STORNO — « MEIN VERLAUF (21) »,
  // dernière ligne « ➡ mitgenommen · T12-C · 1 · 13:09 », aucune décharge en
  // face, sous un bandeau « ✓ Alles zurückgegeben ». C'est exactement l'image
  // que le n°157 existait pour faire disparaître.
  //
  // La réponse n'est pas une quatrième règle : c'est de demander à celui qui
  // SAIT. `traegerAnteile` (n°265, n°295) rejoue déjà la position dans l'ordre
  // et sait qui chaque retour a déchargé ; `meinMaterial` lui délègue le solde
  // depuis le n°295. L'historique lui délègue à son tour — SINGLE_SOURCE : le
  // bandeau et les lignes ne peuvent plus se contredire, par construction.
  const rejeu = new Map(entlastendeRueckgaben(bewegungen, { maName }).map((e) => [e.bewegung, e.meinAnteil]));
  const meinLink = (b) => [b.stornoVon, b.fehlschlagVon, b.annahmeVon]
    .some((ref) => ref && meineAusgaben.has(ref));
  const entlastung = (bewegungen || []).filter((b) => b.typ === "rueckgabe" && !meins(b)
    && (meinLink(b) || meineEinheit(b) || rejeu.has(b)))
    // Un écran personnel dit MA part, pas le total de la position — la norme
    // que le n°295 a déjà écrite pour la cloche (« 1 Stück », pas les 7 de
    // T12-C). Les deux portes historiques gardent leur quantité d'origine :
    // elles décrivent une écriture qui n'a jamais eu qu'un seul destinataire.
    .map((b) => (rejeu.has(b) && !meinLink(b) && !meineEinheit(b)
      ? { ...b, menge: rejeu.get(b) } : b));
  const pruefungen = (rueckgaben || [])
    .filter((r) => (maId && r.maId === maId) || (name && clean(r.maName).toLowerCase() === name))
    .map((r) => ({ ...r, id: `pruefung:${r.id}`, typ: "pruefung", ts: r.pruefTs || r.createdAt }));
  return [...scans, ...entlastung, ...pruefungen]
    .sort((a, b) => String(b.ts).localeCompare(String(a.ts))).slice(0, grenze);
}

// ---------- Alerte Einsatzplaner : matériel planifié absent / insuffisant au Lager ----------
//  « quand l'EZ-Planner programme un matériel qui n'est pas dans le Lager, une
//  alerte lui dit qu'il n'y est pas ». Compare le plan (b.mat) à l'inventaire
//  réel (imLager via bewegungen). Retour : lignes en manque (par Baustelle).
export function materialEngpass(inventar, bewegungen, weeks, { now = new Date(), alle = false } = {}) { if (istLagerUngelesen(inventar)) return [];
  // 21.10.2026 · Wortlaut 555 : le besoin se compte dans `lagerBedarf.js`, par article et par
  // Baustelle, dans l'unité de l'article, Vorhaltung = le plus gros jour ; le nom se rattache par
  // `materialName.js`. Ce qui suit reste la loi du n°182, que `ohneAusgang` porte jusque là-bas.
  // ============================================================
  //  TEST 17 · DÉFAUT n°182 — LE BESOIN D'UNE SCHICHT ANNULÉE
  //  ALARMAIT ENCORE SUR LE STOCK.
  //
  //  Mesuré en production le 16.08, écran Material, KW 34, avec la même
  //  ligne dans les DEUX états de la Schicht `P-TEST17-STORNO` :
  //
  //      Schicht planifiée : « Lagerbestand reicht nicht … »
  //                          P-TEST17-MATERIAL · geplant 3
  //      Schicht STORNIERT : « Lagerbestand reicht nicht … »
  //                          P-TEST17-MATERIAL · geplant 3   ← IDENTIQUE
  //
  //  Seul le compteur voisin bougeait (« MATERIAL-AUSGANG ANNULLIERT »
  //  2 → 3). La pénurie, elle, réclamait du stock pour un chantier qui
  //  n'a pas lieu — et c'est sur cette liste qu'on commande.
  //
  //  CAUSE, famille (ii) — une valeur que personne ne lit. `materialVerlauf`
  //  pose `dayStatus` sur CHAQUE ligne, et la maison a même écrit la
  //  fonction qui la juge : `keinMaterialAusgang` — « vaut pour TOUS les
  //  Ausfall, y compris BEZAHLT : la Schicht est payée, mais personne n'est
  //  allé sur le chantier, donc aucun matériel n'en sort ». Trois lecteurs
  //  l'appliquaient déjà (stornoMaterial, la pré-saisie d'Ausgabe « Bloc
  //  23 », le radar de sortie). Celui-ci, le quatrième, ne la lisait pas.
  //
  //  Troisième fois de la campagne que deux lecteurs de la MÊME donnée
  //  divergent (n°177 ruheVerstoesse/arbzgMap, n°180 maPlanbar/laeuftAbListe).
  // ============================================================
  const positionen = lagerPositionen(materialVerlauf(weeks), inventar, { ohneVergangenes: true,
    weeks, now, ohneAusgang: keinMaterialAusgang, mengeZahl,
    ende: baustelleEnden(weeks),   // r3638 TEMPO-MAT : dieselbe Antwort, der Plan einmal gelesen
  });
  const teilVon = bewegungenJeArtikel(bewegungen);   // r3638 TEMPO-MAT : die Bewegungen einmal gelesen, nicht je Artikel
  const verteilt = lagerVerteilen(positionen, { stand: (art) => artikelStand(art, teilVon(art && art.id)) });
  // `alle` rend chaque position, servie ou non : c'est la matière de l'onglet « Lager-Abgleich ».
  return alle ? verteilt : engpassZeilen(verteilt);
}
// ------------------------------------------------------------
//  21.10.2026 · Wortlaut 555 — CE QUE L'ALERTE A CESSÉ DE FAIRE.
//
//  Jusqu'ici ce corps tenait son propre calcul, et il divergeait de ses
//  deux voisins sur trois points :
//   · il ADDITIONNAIT les jours (`menge += …`) : 130 m de FA en
//     Vorhaltung sur trois jours alarmaient pour 390 m, quand `planBedarf`
//     (clause 220) et le radar `materialVorschlaege` (16.10) disaient 130 ;
//   · il comparait le nombre du plan au stock sans regarder l'unité : des
//     Stück contre un article qui compte en Meter rendaient un manque faux ;
//   · il rattachait l'article par l'égalité exacte du nom : « Sh2 Scheiben »
//     tombait en « nicht im Lagerbestand angelegt » à côté de « SH2 Scheibe ».
//  Les Box d'un ATWS, enfin, ne comptaient sur aucun article.
//
//  La forme rendue ne perd aucun champ (`name`, `baustelle`, `benoetigt`,
//  `imBestand`, `imLager`, `reserviert`, `schonDort`, `fehlt`, `artikelId`,
//  `dateIso`, que la file `material_nicht_bereit` lit) ; elle en gagne :
//  `einheit` (l'unité de l'article), `einheitKonflikt` et `fremd` (ce que
//  le plan écrit dans une autre unité, jamais additionné), `planNamen` (les
//  écritures du plan rangées sous l'article) et `kandidaten` (les articles
//  entre lesquels un nom hésite).
//
//  La réservation garde sa règle : le stock va d'abord au besoin le plus
//  proche (`dateIso`), et ce qui est déjà sur le chantier (`schonDort`,
//  `artikelStand`) n'est pas redemandé. Les mouvements ne sont ni lus
//  autrement ni réécrits : seul le BESOIN change de calcul.
// ------------------------------------------------------------

// ---------- Bericht par chantier & Kalenderwoche (Teamleiter / GF) ----------
//  Regroupe les bewegungen par Baustelle : sorti / rendu / encore dehors sur
//  une période (semaine). `vonIso`/`bisIso` bornes optionnelles (KW).
export function materialWochenBericht(inventar, bewegungen, { vonIso = null, bisIso = null } = {}) {
  const invById = new Map((inventar || []).map((a) => [a.id, a]));
  const jeBaustelle = {};
  for (const b of bewegungen || []) {
    if (vonIso && b.ts < vonIso) continue;
    if (bisIso && b.ts > bisIso) continue;
    // BUGS-947 · S175-7 — TOUT CE QUI N'EST PAS UNE RUECKGABE N'EST PAS UNE
    // SORTIE. `verlust`, `schaden` et `verbrauch` tombaient dans le `else` et
    // GROSSISSAIENT « ausgegeben » : le rapport par chantier comptait une
    // perte comme une SECONDE sortie, et son `offen` heritait du double
    // comptage. Seule une `ausgabe` sort du Lager.
    //
    // Et une PERTE n'est pas un RETOUR : la ranger dans `zurueck` aurait
    // ecrit « rendu » sous un objet detruit. Elle a sa colonne — trois
    // nombres, jamais confondus, comme les cinq de `schichtBilanz` — et
    // `offen` les lit tous les trois. Le `verbrauch` n'est ni l'un ni
    // l'autre : il a sa propre autorite (decision 38) et reste dehors des
    // trois colonnes.
    const sorte = b.typ === "ausgabe" ? "ausgegeben"
      : (b.typ === "rueckgabe" ? "zurueck"
        : (MAT_ABGANG.has(b.typ) ? "verloren" : null));
    if (!sorte) continue;
    const bs = clean(b.baustelle) || "—";
    const g = jeBaustelle[bs] || (jeBaustelle[bs] = { baustelle: bs, ausgegeben: 0, zurueck: 0, verloren: 0, posten: {} });
    const m = mengeZahl(b.menge) || 0;
    g[sorte] += m;
    const a = invById.get(b.artikelId);
    const pk = b.artikelId;
    const p = g.posten[pk] || (g.posten[pk] = { artikelId: b.artikelId, name: a ? a.name : b.artikelId,
      einheit: (a && clean(artikelEinheit(a))) || clean(b.einheit) || "", ausgegeben: 0, zurueck: 0, verloren: 0 });
    p[sorte] += m;
  }
  // `offen` = ce qui est ENCORE dehors : sorti, moins rendu, moins perdu.
  // Jamais negatif — un chantier ne tient pas une quantite negative.
  const offenVon = (x) => Math.max(0, Math.round((x.ausgegeben - x.zurueck - x.verloren) * 100) / 100);
  // 11.11.2026 · revue c-material §17.17 — DES UNITÉS MÉLANGÉES NE FONT PAS
  // UN NOMBRE (BUGS-947 · S169-4/6). Les quatre nombres de ce rapport sont des
  // sommes de TOUS les articles d'un chantier : des Stück avec des Meter et
  // des Rollen. Ils RESTENT (le tri, les seuils et les bancs les lisent), mais
  // le rapport porte désormais, à côté, ce que chaque unité vaut POUR ELLE —
  // c'est cela que l'écran montre. Même autorité que `verfolgungKennzahlen`.
  const jeEinheit = (g, sorte) => mengenJeEinheit(Object.values(g.posten)
    .map((p) => ({ artikelId: p.artikelId, einheit: p.einheit, menge: p[sorte] }))
    .filter((p) => (Number(p.menge) || 0) > 0), inventar || []);
  return Object.values(jeBaustelle).map((g) => ({
    ...g, offen: offenVon(g),
    posten: Object.values(g.posten).map((p) => ({ ...p, offen: offenVon(p) })),
    einheiten: { ausgegeben: jeEinheit(g, "ausgegeben"), zurueck: jeEinheit(g, "zurueck"),
      verloren: jeEinheit(g, "verloren"),
      offen: mengenJeEinheit(Object.values(g.posten)
        .map((p) => ({ artikelId: p.artikelId, einheit: p.einheit, menge: offenVon(p) }))
        .filter((p) => p.menge > 0), inventar || []) },
  })).sort((a, b) => b.offen - a.offen || String(a.baustelle).localeCompare(String(b.baustelle)));
}

// ---------- Material sur jours stornierten/ausgefallenen ----------
/** n°116 : « lorsqu'un Schicht est Ausfallschicht, la planification de la
 *  sortie du matériel doit être ANNULÉE » — et storniert de même. Le critère
 *  vaut pour TOUS les Ausfall, y compris BEZAHLT : la Schicht est payée, mais
 *  personne n'est allé sur le chantier, donc aucun matériel n'en sort. */
// n°185 — la regle vit desormais dans woche.js sous son nom metier
// (`niemandVorOrt`) : la meme question se pose pour le materiel ET pour les
// lits. Meme comportement, une seule definition.
export const keinMaterialAusgang = (dayStatus) => niemandVorOrt(dayStatus);

export function stornoMaterial(verlauf) {
  return (verlauf || []).filter((v) => keinMaterialAusgang(v.dayStatus));
}

// ---------- Kachel de synthèse (cockpit GF & badge Material) ----------
//  Le Nachbestell provient de l'INVENTAIRE réel du Lager dès qu'il est fourni
//  (source unique du stock, Wortlaut 18.07) ; sans inventaire, repli sur
//  l'ancienne dérivation Verlauf+matmin (rétro-compat).
export function materialKachel(weeks, { matmin = {}, inventar = null, bewegungen = [], verbrauch = null, now = new Date() } = {}) {
  const verlauf = materialVerlauf(weeks);
  const bestand = materialBestand(verlauf);
  const hatInventar = Array.isArray(inventar) && inventar.length > 0;
  // Audit 23.07 : sans les bewegungen QR, la Kachel GF ignorait le stock
  // reellement dehors (draussen/nachbestellen faux).
  const inv = hatInventar ? lagerInventar(inventar, verlauf, { now, bewegungen, verbrauch }) : [];
  return {
    positionen: (weeks || []).reduce((s, w) => s + ((w && w.blocks) || []).reduce((x, b) => x + ((b && b.mat) || []).length, 0), 0),   // K4-FIX-ENGPASS-NULL (AUDIT G16) : semaine ou bloc null = 0
    materialien: hatInventar ? inv.length : bestand.length,
    radar: planDraussenVorwochen(bestand, now).length,
    nachbestellen: hatInventar ? inventarRadar(inv).length : nachbestellRadar(bestand, matmin).length,
  };
}

// ---------- SIM5 · ABW-X04, QUATRIÈME SITE — LA PLANMENGE D'UN MOIS CLOS ----------
//  Routé par O1 : `MaterialMaBereich.jsx:473` (`onPlanMengeAendern`) écrivait
//  `updateWeek(v.wi, …)` sans AUCUNE lecture de la clôture du mois — le fichier
//  entier n'en contenait pas une. C'est littéralement le même callback que les
//  TROIS écritures jumelles de la coque (`App.jsx` l.15444, 15796, 15979), que
//  O1 a fermées à son geste E. Un mois clos se rouvrait donc par la quantité
//  planifiée d'un article, depuis le volet du salarié, en silence.
//
//  CE QUI EST PRIS À LA MAISON, ET CE QUI NE L'EST PAS. La coque a sa porte
//  (`App.jsx:22273` `zentralerMonatsStopp`) et son MOT unique (`App.jsx:22226`
//  `monatsSperrSatz`, doctrine n°326 : « une seule autorité de mot pour un
//  seul fait »). Les deux vivent dans `App.jsx`, qui m'est interdit en écriture
//  et qu'un module ne peut pas importer. Les morceaux, eux, sont les MÊMES :
//  `dayDate` + `monthKey` + `monthLabel` (lib/dates.js), la clef de dictionnaire
//  déjà traduite dans les cinq langues (i18n.auto.js), et `ersterGesperrterMonat`
//  (lib/bugs947/monatsgarde.js) devant `abschlussRepository.istGeschlossen`.
//  Même mot, mêmes pièces — pas une phrase recopiée à la main. Que la PORTE
//  existe en deux endroits est une dette, et elle part au ROUTAGE vers O1 :
//  `monatsSperrSatz` devrait vivre dans une lib que les deux importent.
//
//  Le lecteur de clôture arrive en ARGUMENT : cette logique reste pure, c'est
//  l'écran qui apporte le dépôt (`abschlussRepository`). Et une lecture qui
//  jette ne ferme rien — `ersterGesperrterMonat` avale déjà l'erreur, parce
//  qu'un dossier illisible n'est pas un mois clos.

/** Le mois d'une référence de matériel dans le plan — lu exactement comme la
 *  coque le lit (`App.jsx:22261`). @returns "YYYY-M" ou "". */
export function matMonatVonRef(weeks, wi, bi, mi) {
  const w = Array.isArray(weeks) ? weeks[wi] : null;
  const b = w && Array.isArray(w.blocks) ? w.blocks[bi] : null;
  const z = b && Array.isArray(b.mat) ? b.mat[mi] : null;
  const dd = (w && w.monday && z) ? dayDate(w.monday, z.tag ?? 0) : null;
  return dd ? monthKey(dd) : "";
}

/** La porte d'un geste qui touche la Planmenge d'une semaine QUELCONQUE : elle
 *  demande la clôture à l'autorité unique de la maison et rend le MOTIF du
 *  refus, "" quand rien ne s'y oppose. Le mois y est NOMMÉ en toutes lettres,
 *  jamais sa clef brute. @param ref {wi, bi, mi}. */
export async function materialPlanMonatStopp(weeks, ref, istGeschlossen) {
  const mk = ref ? matMonatVonRef(weeks, ref.wi, ref.bi, ref.mi) : "";
  if (!mk) return "";
  const zu = await ersterGesperrterMonat([mk], istGeschlossen);
  return zu === mk ? monatSatz(`${monthLabel(mk)} — ${tt("Monat abgeschlossen: keine Änderung mehr möglich.")}`) : "";
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°2 — LA PART EN ROUTE D'UNE REMISE EST AUSSI
//  BORNÉE PAR CE QUE SON DESTINATAIRE PORTE ENCORE.
//
//  `unterwegsAnteile` ne plafonnait que par le total dehors du chantier. Une
//  remise `depot` de 3 à Chris, 2 en main propre à Bertil, Chris rapporte ses
//  3 au comptoir : 2 dehors — ceux de Bertil — et la remise de Chris s'en
//  voyait attribuer 2. La veille des 14 jours (`fehlschlagVerbuchen`) et le
//  refus (`uebergabeBestaetigen`) rendaient alors au Lager les pièces de
//  Bertil : du stock créé de rien (banc `audit-mat-02-…`).
//
//  Le solde d'un homme a UNE autorité, le rejeu des porteurs (`traegerAnteile`,
//  n°295). On le lit une fois par chantier, et chaque remise servie y
//  prélève sa part — deux remises au même homme ne comptent pas deux fois son
//  solde. Une remise sans destinataire nommé (sidecars anciens) garde
//  l'ancienne règle : seul le chantier la borne.
// ============================================================
function unterwegsTraegerRest(bewegungen, { artikelId, baustelle, draussen } = {}) {
  const { anteile } = traegerAnteile(bewegungen, { artikelId, baustelle, menge: draussen });
  const rest = new Map();
  for (const t of anteile) {
    const k = clean(t.name).toLowerCase();
    rest.set(k, Math.round(((rest.get(k) || 0) + t.menge) * 100) / 100);
  }
  const schluessel = (b) => clean(b && b.empfaenger).toLowerCase();
  const f = (b) => { const k = schluessel(b); return k ? (rest.get(k) || 0) : Infinity; };
  f.nimm = (b, teil) => {
    const k = schluessel(b);
    if (k && rest.has(k)) rest.set(k, Math.round((rest.get(k) - teil) * 100) / 100);
  };
  return f;
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°1 — CE QU'UN STORNO PEUT RENDRE : LA PART DE
//  CETTE SORTIE, PAS LE CHANTIER.
//
//  `ausgabeStornieren` plafonnait à `min(menge, draußen du chantier)`. Bertil
//  reçoit 3 pièces et les rend LUI-MÊME (Rückgabe à son nom) ; Chris en reçoit
//  ensuite 2 sur le même chantier. Storner l'ancienne ligne de Bertil rendait
//  au Lager les 2 pièces que Chris porte (banc `audit-mat-01-…`).
//
//  POURQUOI CE N'EST PAS LE REJEU LIFO TEL QUEL. Le n°317 épingle exprès
//  (décor T-PAAR) qu'un retour ANONYME — booké par l'opérateur du comptoir,
//  qui n'a rien porté — ne dit pas QUELLE ligne il solde : `verteilungRejeu`
//  l'attribue au dernier servi par CONVENTION, et un storno ne peut pas se
//  fonder sur une convention pour refuser. Ce qui est un FAIT, c'est ce qui
//  NOMME le porteur de cette sortie : une Rückgabe à son nom (`wer`, ou le
//  détenteur de l'unité au moment du retour, n°293), une perte qui le nomme
//  (`empfaenger`, S43). La part de la sortie est donc ce que son porteur a
//  reçu sur la position moins ce qui l'a NOMMÉMENT déchargé — les paires
//  storno/Fehlschlag écartées des deux côtés, comme au rejeu (n°295 ①).
//  Les retours anonymes restent bornés par le chantier, comme avant.
//
//  · une UNITÉ numérotée est un objet : cette ligne n'a quelque chose dehors
//    que si elle est sa dernière sortie et que l'unité n'est pas rentrée ;
//  · une sortie SANS porteur nommé (sidecars anciens) garde l'ancien plafond.
//
//  `stornoStand` rend le stand du chantier VU PAR CETTE sortie : la porte ET
//  l'écran (`MaterialVerfolgung`, boîte du Storno de ligne) le lisent — une
//  seule règle, deux lecteurs.
// ============================================================
export function stornoTeil(bewegung, bewegungen = []) {
  const alt = bewegung;
  if (!alt) return 0;
  if (alt.einheitNr != null)
    return einheitHalter(alt.artikelId, alt.einheitNr, bewegungen) === alt ? 1 : 0;
  const name = clean(alt.empfaenger).toLowerCase();
  if (!name) return Infinity;
  const jeId = new Map((bewegungen || []).map((b) => [b && b.id, b]));
  const raus = (b) => !!b && !!(b.storniert || b.fehlgeschlagen);
  let saldo = 0;
  for (const b of bewegungen || []) {
    if (!b || b.artikelId !== alt.artikelId || normName(b.baustelle) !== normName(alt.baustelle) || raus(b)) continue;
    const m = mengeZahl(b.menge) || 0;
    if (b.typ === "ausgabe") {
      if (clean(b.empfaenger).toLowerCase() === name) saldo += m;
      continue;
    }
    if (!MAT_ABGANG.has(b.typ)) continue;
    const ref = b.stornoVon || b.fehlschlagVon || b.annahmeVon;
    if (ref && raus(jeId.get(ref))) continue;
    const halter = b.typ === "rueckgabe" && b.einheitNr != null
      ? einheitTraeger(b.artikelId, b.einheitNr, bewegungen, b.ts) : null;
    const genannt = b.typ === "rueckgabe" ? (halter ? halter.empfaenger : b.wer) : b.empfaenger;
    if (clean(genannt).toLowerCase() === name) saldo -= m;
  }
  return Math.max(0, Math.round(saldo * 100) / 100);
}
export function stornoStand(stand, bewegung, bewegungen = []) {
  if (!stand || !bewegung) return stand;
  const je = stand.jeBaustelle || {};
  const k = Object.keys(je).find((x) => normName(x) === normName(bewegung.baustelle));
  if (!k) return stand;
  return { ...stand, jeBaustelle: { ...je, [k]: Math.min(je[k], stornoTeil(bewegung, bewegungen)) } };
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°5 (QR) — LA CONTRE-ÉCRITURE D'UNE SORTIE
//  ÉCARTÉE S'ÉCARTE AVEC ELLE, AUSSI POUR L'UNITÉ.
//
//  `einheitSaldo` écartait la sortie stornée ou en Fehlschlag (S175-1), mais
//  comptait sa contre-écriture, qui GARDE l'`einheitNr` (`ausgabeStornieren`,
//  `fehlschlagVerbuchen`) : solde −1, et l'unité ressortie une fois passait
//  pour rentrée — elle pouvait sortir une seconde fois (banc
//  `audit-mat-05-…`). C'est mot pour mot la règle ① du rejeu des porteurs
//  (n°295) : le lien est dans la donnée (`stornoVon` / `fehlschlagVon`), et
//  une contre-écriture dont la sortie est écartée — ou n'existe plus — ne
//  défait rien.
// ============================================================
function gegenbuchungRaus(b, bewegungen = []) {
  if (!b || b.typ !== "rueckgabe") return false;
  const ref = b.stornoVon || b.fehlschlagVon;
  if (!ref) return false;
  const quelle = (bewegungen || []).find((x) => x && x.id === ref);
  return !quelle || !!(quelle.storniert || quelle.fehlgeschlagen);
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°14 — QUI CE RETOUR-CI A-T-IL DÉCHARGÉ ?
//
//  La cloche « Material-Rückgabe akzeptiert » du retour au comptoir
//  (`bewegungBuchen`) partait chez le destinataire de la DERNIÈRE sortie du
//  couple article × chantier. Le rejeu de la maison (`verteilungRejeu`,
//  n°295/296) sait mieux : il dit, retour par retour, QUI il a déchargé et de
//  combien — le porteur nommé d'abord, sinon du dernier servi au premier. On
//  lit cette moitié-là pour UN mouvement (`bewegung`, qui doit être l'objet
//  même présent dans `bewegungen`), avec l'id de chaque porteur tel que sa
//  dernière sortie le porte.
// ============================================================
export function entlasteteTraeger(bewegungen, bewegung) {
  if (!bewegung) return [];
  const aufBs = [...(bewegungen || [])]
    .filter((x) => x && x.artikelId === bewegung.artikelId && normName(x.baustelle) === normName(bewegung.baustelle))
    .sort((x, y) => String(x.ts || "").localeCompare(String(y.ts || "")));
  const jeId = new Map((bewegungen || []).map((b) => [b && b.id, b]));
  const { letzteJe, entlastetJe } = verteilungRejeu(aufBs, { bewegungen, jeId });
  const je = entlastetJe.get(bewegung);
  if (!je) return [];
  return [...je.entries()].filter(([, m]) => m > 0).map(([k, m]) => {
    const b = letzteJe.get(k);
    return { name: clean(b && b.empfaenger) || k, menge: m, empfaengerId: clean(b && b.empfaengerId) || null };
  });
}

// ============================================================
//  27.10.2026 · AUDIT MATERIAL n°8 (QR) ① — UNE UNITÉ RENTRE DEPUIS LE
//  CHANTIER OÙ ELLE EST.
//
//  Le juge d'unité savait si le n° 3 était dehors ; il ne demandait pas OÙ.
//  Le GMSR n° 3 chez Chris sur « Süd », 2 GMSR sans numéro chez Bertil sur
//  « Nord » : la feuille du comptoir présélectionnait « Nord » (la première
//  Baustelle du stand), la porte bookait le retour du n° 3 sur « Nord » —
//  le registre de l'unité la disait rentrée, « Nord » perdait une pièce que
//  Bertil tient, « Süd » gardait pour toujours une pièce que personne ne porte
//  (banc `audit-mat-08-…`). Une unité est un OBJET (n°293) : elle est sur le
//  chantier de sa dernière sortie, et c'est de là qu'elle rentre — ou qu'elle
//  se perd. Sans Baustelle transmise, le juge ne devine rien.
// ============================================================
function einheitAnderswo(artikelId, einheitNr, bewegungen, baustelle) {
  const halter = einheitHalter(artikelId, einheitNr, bewegungen);
  return !!halter && normName(clean(halter.baustelle) || "—") !== normName(clean(baustelle) || "—");
}

// ============================================================
//  K4-QR-NEU · 30.10.2026 (Koordinator #43, Meldung 5) — « Die App muss bei
//  Kollisionen einen neuen QR-Code erzeugen können. »
//
//  Le code d'étiquette dérivait de l'id SEULE (`matArtikelCode`) : deux
//  articles dont l'id finit pareil (M-MAGNET, M-SIGNAL) portaient le même
//  code POUR TOUJOURS — l'id ne change jamais, rien ne pouvait le changer.
//  Le lecteur refusait en nommant (n°287), et l'homme restait planté là.
//
//  `qrKennung` (6 signes) : le code d'un article, tiré à la demande
//  (« Neuen QR-Code erzeugen »). Il REMPLACE le code dérivé de l'id — un seul
//  code valable à la fois. Le QR porte `?mat=<id>~<Kennung>` : l'ancien QR
//  (sans Kennung ou avec une autre) est REFUSÉ et nommé « ersetzt », jamais
//  ouvert en silence. Le tirage est borné (pas de boucle sans fin) et évite
//  tous les codes portés, l'ancien et les anciens de l'article compris.
//  Le serveur tient la même règle (migration 20261031110300, trg_18).
// ============================================================
const MAT_QR_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // ni I/O/0/1 : on les confond à la main
export const MAT_QR_ERSETZT = "Dieser QR-Code wurde ersetzt — bitte das neue Etikett verwenden.";
export const MAT_QR_KEIN_FREIER = "Kein freier QR-Code gefunden — bitte noch einmal versuchen.";

/** La Kennung en vigueur d'un article, "" s'il porte encore le code dérivé de l'id. */
export function matQrKennung(artikel) {
  const k = String((artikel && artikel.qrKennung) || "").toUpperCase();
  return /^[A-Z0-9]{6}$/.test(k) ? k : "";   // regex en ligne : appelée par matArtikelCode, peut-être avant la fin du module
}

/** Tire une Kennung libre pour `artikel` : ni un code porté par un autre
 *  article, ni l'actuel, ni un ancien de l'article. "" après `versuche`
 *  tirages ratés — l'appelant refuse en le disant, il ne boucle pas. */
export function matQrKennungNeu(artikel, inventar = [], zufall = Math.random, versuche = 24) {
  const belegt = new Set((inventar || []).filter((a) => a && (!artikel || a.id !== artikel.id)).map(matArtikelCode));
  for (const a of inventar || []) for (const alt of (a && a.qrKennungAlt) || []) belegt.add("M-" + String(alt).toUpperCase());   // K1-MATERIAL-FIX-2 : ni l'ancien code d'un AUTRE article (son étiquette pend encore)
  if (artikel) {
    belegt.add(matArtikelCode(artikel));
    belegt.add(matArtikelCode({ id: artikel.id }));
    for (const alt of artikel.qrKennungAlt || []) belegt.add("M-" + String(alt).toUpperCase());
  }
  const n = MAT_QR_ALPHABET.length;
  for (let i = 0; i < versuche; i++) {
    let k = "";
    for (let j = 0; j < 6; j++) k += MAT_QR_ALPHABET[Math.min(n - 1, Math.max(0, Math.floor(Number(zufall()) * n) || 0))];
    if (!belegt.has("M-" + k)) return k;
  }
  return "";
}

/** L'article après un nouveau QR : la Kennung neuve, l'ancienne rangée dans
 *  `qrKennungAlt` (elle ne revient jamais). null si aucun code libre. */
export function matQrNeu(artikel, inventar = [], { zufall = Math.random, jetzt = new Date(), wunsch = "" } = {}) {
  const k = wunsch ? (matQrWunschFehler(wunsch, artikel, inventar) ? "" : matQrWunschNorm(wunsch)) : matQrKennungNeu(artikel, inventar, zufall);   // K1-MATERIAL-FIX-2 : ou le code choisi à la main (fin du fichier)
  if (!k) return null;
  const vorher = matQrKennung(artikel) || matArtikelCode({ id: artikel.id }).slice(2);
  const alt = [...(artikel.qrKennungAlt || []), vorher].filter(Boolean).slice(-20);
  return { ...artikel, qrKennung: k, qrKennungAlt: alt, qrNeuAm: new Date(jetzt).toISOString() };
}

/** Sépare la valeur `mat=` d'un lien en { id, kennung } (kennung "" si absente). */
function matLinkTeile(wert) {
  const s = String(wert == null ? "" : wert);
  const m = s.match(/^(.*)~([A-Za-z0-9]{6})$/);
  return m ? { id: m[1], kennung: m[2].toUpperCase() } : { id: s, kennung: "" };
}

/** Le lien est-il le QR EN VIGUEUR de cet article ? */
function matLinkGilt(artikel, kennung) {
  return (kennung || "") === matQrKennung(artikel);
}

/** La cible d'un deep-link `?mat=` déjà extrait de l'URL (App → `openId`) :
 *  { artikel, ersetzt } — `ersetzt` quand l'article existe mais que ce QR
 *  n'est plus le sien. */
export function matDeepZiel(wert, inventar = []) {
  const { id, kennung } = matLinkTeile(wert);
  const a = (inventar || []).find((x) => x && x.id === id) || null;
  if (!a) return { artikel: null, ersetzt: false };
  return matLinkGilt(a, kennung) ? { artikel: a, ersetzt: false } : { artikel: null, ersetzt: true };
}

// ============================================================
//  K1-MATERIAL-FIX-2 · 31.10.2026 (Teil B) — DER QR-CODE GEHÖRT ZUM MATERIAL.
//  Inhaber, 31.10. ~08:45Z : « Le QR code, c'est par matériel. Mais s'il
//  advienne que deux matériels ont le même QR code, il fallait que nous soyons
//  capables de erzeugen nous-mêmes le QR code pour un matériel et le changer
//  nous-mêmes. »
//  Zum Ziehen (matQrNeu, K4-QR-NEU) kommt das SELBST GEWÄHLTE Code-Wort :
//  `matQrWunschFehler` urteilt, `matQrNeu(…, { wunsch })` setzt es. Ein Code ist
//  frei, wenn KEIN Artikel ihn trägt — weder als gültigen Code, noch als den aus
//  der id abgeleiteten, noch als einen früheren (alte Etiketten hängen noch).
//  `matQrVerlauf` liest die früheren Codes eines Artikels, ältester zuerst.
// ============================================================
export const MAT_QR_WUNSCH_FORM = "Der QR-Code hat genau 6 Zeichen: Buchstaben A–Z und Ziffern 0–9.";

/** Le mot-code saisi, normalisé (« m-ab12cd » → « AB12CD »). */
export function matQrWunschNorm(text) {
  return String(text == null ? "" : text).trim().toUpperCase().replace(/^M-/, "").replace(/[\s-]/g, "");
}

/** Le motif d'un code choisi à la main qui ne va pas, "" s'il est libre. */
export function matQrWunschFehler(wunsch, artikel, inventar = []) {
  const k = matQrWunschNorm(wunsch);
  if (!/^[A-Z0-9]{6}$/.test(k)) return MAT_QR_WUNSCH_FORM;
  const code = "M-" + k;
  if (artikel && matArtikelCode(artikel) === code) return "Das ist schon der gültige QR-Code dieses Artikels.";
  if (artikel && (artikel.qrKennungAlt || []).some((x) => String(x).toUpperCase() === k))
    return `M-${k} war früher der QR-Code dieses Artikels — alte Etiketten gelten nicht mehr, bitte einen neuen Code wählen.`;
  for (const a of inventar || []) {
    if (!a || (artikel && a.id === artikel.id)) continue;
    if (matArtikelCode(a) === code || matArtikelCode({ id: a.id }) === code || (a.qrKennungAlt || []).some((x) => String(x).toUpperCase() === k))
      return `QR-Code ${code} ist schon vergeben (${clean(a.name) || a.id}) — ein QR-Code muss eindeutig sein.`;
  }
  return "";
}

/** Les codes antérieurs d'un article (« M-XXXXXX »), le plus ancien d'abord. */
export function matQrVerlauf(artikel) {
  return ((artikel && artikel.qrKennungAlt) || []).map((x) => "M-" + String(x).toUpperCase());
}

// ============================================================
//  11.11.2026 · CORRECTIFS G3 (parcours 004) — DEUX RÈGLES DU MITARBEITER, UNE SEULE FOIS.
//  P004-06 : « Noch bei mir » se comptait deux fois — l'ancien écran (MaterialMaBereich) prenait `meinMaterial` brut
//  (4 Positionen · 11 Teile), le nouveau (maB3/MaterialMa) retranchait les remises pas encore confirmées (3 · 9). TRANCHÉ :
//  la règle du nouvel écran. Une remise sans réponse a sa propre carte « Übergabe » ; elle n'est pas encore « bei mir ».
//  P004-03 : une Übergabe REFUSÉE se lisait « mitgenommen » + « zurückgebracht » ; il n'a rien pris ni rapporté.
// ============================================================
/** `meinMaterial`, moins ce qui lui est remis sans qu'il ait encore répondu ; les positions vidées tombent. */
export function meinMaterialOhneUnterwegs(inventar, bewegungen, maName, maId) {
  const id = clean(maId), name = clean(maName).toLowerCase();
  const mir = (zId, zName) => (!!id && clean(zId) === id) || (!!name && clean(zName).toLowerCase() === name);
  return meinMaterial(inventar, bewegungen, maName).map((m) => {
    const unterwegs = (bewegungen || []).filter((b) => b.artikelId === m.artikelId && (clean(b.baustelle) || "—") === m.baustelle
      && mir(b.empfaengerId, b.empfaenger) && uebergabeNochUnterwegs(b, bewegungen)).reduce((sum, b) => sum + uebergabeUnterwegsMenge(b, bewegungen), 0);
    return unterwegs > 0 ? { ...m, menge: Math.max(0, Math.round((m.menge - unterwegs) * 100) / 100) } : m;
  }).filter((m) => m.menge > 0);
}

/** La contre-écriture d'une Übergabe refusée (repository : `quelle: "annahme_abgelehnt"`) : elle rend la marchandise au
 *  Lager, ce n'est pas une ligne du registre personnel — la sortie refusée le dit déjà (« Übergabe abgelehnt »). */
export const istAblehnungsGegenbuchung = (x) => !!x && x.typ === "rueckgabe" && x.quelle === "annahme_abgelehnt";

/** Le mot d'une ligne de « Mein Verlauf » pour une sortie ou un retour (les Prüfungen gardent leurs mots à l'écran). */
export function maVerlaufWort(x) {
  if (!x) return "";
  if (x.typ === "rueckgabe") return x.quelle === "storno" ? "Ausgabe storniert" : x.quelle === "fehlschlag" ? "Ausgabe fehlgeschlagen" : x.quelle === "teilannahme" ? "nicht angenommen" : "zurückgebracht";
  // A4 23.12 : une perte ou une casse porte aussi le nom du porteur ; elle se lisait « mitgenommen », comme une pièce de plus.
  if (x.typ === "verlust") return "als Verlust gebucht"; if (x.typ === "schaden") return "als Schaden gebucht";
  return x.annahme === "abgelehnt" ? "Übergabe abgelehnt" : "mitgenommen";
}

// ============================================================
//  11.11.2026 · REVUE c-material §17.22 — P004-01 (« une pièce se rend
//  entière ») JUGEAIT AVEC LE JUGE LE PLUS ÉTROIT, ET NE GARDAIT QU'UNE
//  PORTE SUR QUATRE.
//
//  ① LE JUGE. La règle demandait `normEinheit(einheit) === "stück"`.
//  `normEinheit` (l. 142) ne connaît que quatre formes — « stk », « stück »,
//  « stueck », « st » — et elle NE PLIE PAS les accents. La table des
//  familles (`einheitFamilie`, materialName.js), que la maison a elle-même
//  nommée « l'élargissement de `normEinheit` », en connaît huit : « stck »,
//  « stuck » (le mot sans tréma, tel qu'on le tape vite), « stuecke »,
//  « stucke », « pcs ». Un article écrit « Stck » ou « Stuck » échappait donc
//  à la règle : on pouvait rendre 0,5 pièce, et c'était ÉCRIT.
//
//  ② LES PORTES. La règle vivait dans `rueckgabeEinreichen` SEULE — le retour
//  du Mitarbeiter. Le comptoir (`bewegungBuchen`, les deux sens) et la perte
//  (`verlustBuchen`) ne la portaient pas : une demi-pièce pouvait sortir du
//  Lager, y rentrer, ou être déclarée perdue. Même geste, même marchandise,
//  même règle — c'est le balayage de famille de la maison (§17.12).
//  La phrase est celle qui existait déjà : aucune phrase neuve n'entre.
//
//  Le juge est ICI, en un seul endroit, pour que les quatre portes et l'écran
//  du Mitarbeiter lisent la même règle (leçon du n°288 : « une règle, un texte »).
// ============================================================

/** Vrai si l'article se compte en PIÈCES, toutes les formes de la table. */
export const istStueckArtikel = (artikel) => einheitFamilie(artikelEinheit(artikel)) === "stück";

/** Le motif de refus d'une quantité fractionnaire sur un article en pièces,
 *  ou « » quand la quantité est recevable. Une longueur garde ses décimales. */
export function stueckGanzFehler(artikel, menge) {
  // §17.28 : UNE autorité, et elle juge une UNITÉ (materialName.js). Ici, celle
  // de la FICHE ; `bewegung.js` lui passe celle de la LIGNE de Verbrauch.
  return stueckGanzFehlerEinheit(artikelEinheit(artikel), menge);
}
// Verdict A (bus …2zfy) : P034-02 dans le juge de §17.22. Aux portes de RETOUR
// (Rückgabe, Rückgabe-Einreichung, Transfer), le reste exact d'une ancienne
// demi-pièce passe ; toute autre demi-pièce reste refusée avec la même phrase.
export function stueckRestFehler(artikel, menge, rest) {
  const f = stueckGanzFehler(artikel, menge);
  if (!f) return f;
  const m = Number(menge), r = Number(rest);
  return Number.isFinite(r) && r > 0 && Math.abs(m - r) <= 1e-9 ? "" : f;
}

// A4 (23.12) : ist die Lesung des Lagers gefallen, kommt nur der Grundkatalog (hooks.js). Die Liste trägt dann diese Marke :
// weder « nicht im Bestand » noch ein Engpass lässt sich daraus sagen.
const UNGELESEN = new WeakSet();
export const lagerUngelesen = (inventar) => { const l = [...(inventar || [])]; UNGELESEN.add(l); return l; };
export const istLagerUngelesen = (inventar) => !!inventar && typeof inventar === "object" && UNGELESEN.has(inventar);
