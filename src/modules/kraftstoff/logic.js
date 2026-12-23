// ============================================================
//  Logic Kraftstoff — fonctions PURES (testées) du module P3.
//  PLAN-V2 §2.3 (+ amendement OCR 17.07.2026), cahier §1/§15.
//
//  Le calcul client n'est qu'un VORSCHLAG indicatif — le calcul
//  serveur (RPC kraftstoff_anfrage_einreichen) reste autoritaire :
//  les formules ici REPRODUISENT exactement la formule SQL
//  (km_einfach × (hin_rueck ? 2 : 1) + Σ umweg_km, betrag arrondi
//  au centime) pour que démo/KV et tables affichent pareil.
// ============================================================
import { tagGeplant } from "../../lib/tagMarken.js";
import { startAbweichungText } from "./startAbweichung.js";   // HOTFIX 10.12
import { clean, euro } from "../../lib/format.js"; import { mitVollHinweis } from "./k3Hinweise.js";   // KS-08 · 10-K4 (fichier à part : logic.js est cité par ligne)
import { darfSchreiben, istProfil } from "../../lib/roles.js";
import { herkunftText } from "../../lib/herkunft.js";
import { weekEinsaetze, niemandVorOrt } from "../../lib/woche.js";
import { belegverlustPruefung } from "./plausibilitaet.js";
// 24.09.2026 · n°453 — `berlinDatum` : la relance dit le JOUR du fait, jamais
// son âge. Voir le pavé devant `tankbelegMahnungen`.
import { berlinDatum, berlinTag } from "../../lib/dates.js";
import { tagEnde } from "../../lib/ladeplan.js"; import { doppelBelege } from "./doppelbeleg.js"; import { VERBRAUCH_SCHWELLE_STANDARD } from "./schwelle.js"; // RELECTURE LOT C (23.10) : plusieurs imports neufs sur la meme ligne, aucune ligne existante ne bouge

// 03.09 (17 h 30) : les refus de l'entrée 76 portaient leur ADRESSE D'EXEMPLE
// et leur « Straße + Ort » DANS la chaîne — un littéral d'un seul bloc que le
// catalogue devait recopier cinq fois, exemple allemand compris. Les parties
// FIXES passent maintenant par `tt()` une par une ; l'exemple, lui, reste
// allemand (c'est une adresse allemande). Le rendu allemand est INCHANGÉ, au
// caractère : `tt()` rend l'allemand tel quel quand la langue est « de ».
import { activeLocale, tt } from "../../i18n.js";

// Audit 23.07 : la Zuordnung d'un Tankbeleg peut être MULTI-cibles
// ({ ziele:[{baustelleKey,baustelle}…] }, écrite par le LN-Management —
// Zeitraum/A-Nr) ou legacy mono ({ baustelleKey }). Toujours normaliser,
// sinon un Beleg multi restait « pauschal » (coûts comptés DEUX fois).
// ------------------------------------------------------------
//  BUGS-947 S147-5 — QUI BOUCHE « FEHLENDES GELD », ET QUI LE DECIDE.
//
//  Le bouton de l ecran portait sa propre liste de roles en dur
//  (`drole === "kraftstoff" || drole === "master"`), et la porte du depot
//  aussi : la surcharge SCHREIBRECHTE des Stammdaten — la decision de la
//  maison, lue partout ailleurs par `darfSchreiben` — n etait regardee ni
//  d un cote ni de l autre. Un role a qui l entreprise avait nommement
//  donne le domaine `kraftstoff` voyait la porte lui rester fermee, sans
//  qu aucun ecran puisse le dire.
//
//  CE QUI NE BOUGE PAS : le Wortlaut 34 (« seul le Tank-Manager tranche »).
//  Sans surcharge, la liste reste kraftstoff + master — la liste STANDARD du
//  domaine ajoute `chefin`, et ce n est pas a un releve d audit LOW
//  d ouvrir cette porte-la. La surcharge, elle, est la decision ECRITE de
//  l entreprise : quand elle nomme des roles pour `kraftstoff`, elle est
//  suivie. Une surcharge vide ou sans profil valable n est pas une decision
//  (`schreibRollen` la jette) : on reste alors sur le Tank-Manager.
//
//  Un seul predicat pour les DEUX cotes : l ecran ne montre jamais un
//  bouton que la porte refusera, et ne cache jamais une porte ouverte.
// ------------------------------------------------------------
export function darfFehlendesGeldBuchen(rolle, schreibRechte = null) {
  if (rechtOderStandard("sonder.fehlendes_geld_buchen", rolle, ["kraftstoff", "master"])) return true;   // W4 · 27.10.2026
  const roh = schreibRechte && schreibRechte.kraftstoff;
  if (!Array.isArray(roh) || !roh.filter(istProfil).length) return false;
  return darfSchreiben("kraftstoff", rolle, schreibRechte);
}

export function zuordnungZiele(z) {
  if (!z) return [];
  if (Array.isArray(z.ziele)) return z.ziele.filter((x) => x && x.baustelleKey);
  if (z.baustelleKey) return [{ baustelleKey: z.baustelleKey, baustelle: z.baustelle || "" }];
  return [];
}

/** Wortlaut 25.07 (34) : « tout ce qui se fait automatiquement doit tjrs etre
 *  freigegeben par l'homme … je parle des zuordnung ».
 *
 *  Une attribution FAITE PAR UN HUMAIN est déjà la décision — elle vaut tout
 *  de suite. Une attribution que la machine a PROPOSÉE ne compte nulle part
 *  tant qu'un humain ne l'a pas libérée : elle se voit (sinon personne ne la
 *  libérerait) mais elle ne pèse sur aucun chiffre.
 *
 *  Les enregistrements d'avant n'ont pas de `automatisch` : ils ont tous été
 *  faits à la main, donc ils restent valables — on ne les invalide pas
 *  rétroactivement. */
export function istZuordnungFreigegeben(z) {
  if (!z) return false;
  if (!z.automatisch) return true;              // geste humain (ou héritage)
  return z.status === "freigegeben";
}

/** Les cibles qui COMPTENT réellement — les propositions en attente exclues. */
export function zuordnungZieleFreigegeben(z) {
  return istZuordnungFreigegeben(z) ? zuordnungZiele(z) : [];
}

// ------------------------------------------------------------
//  LA CONSOMMATION RÉELLE — enfin une raison de saisir le km-Stand
//
//  Le Mitarbeiter tape le compteur à chaque plein. Ce chiffre était écrit
//  dans le Beleg et RELU PAR PERSONNE : un geste demandé pour rien, à 6 h du
//  matin, sur un chantier. Or c'est le seul moyen de savoir ce qu'un véhicule
//  boit VRAIMENT — donc de repérer une fuite, un injecteur mort, ou des
//  kilomètres qui ne sont pas ceux de l'entreprise.
//
//  Méthode du plein à plein : entre deux pleins du même véhicule, les litres
//  du second ont servi à faire les kilomètres parcourus depuis le premier.
//  C'est la mesure que fait n'importe quel chauffeur avec un carnet.
// ------------------------------------------------------------

/** La vue du Leitstand (Beleg et Transaktion rattachés à l'Anfrage) rendue sous la forme du magasin. */
function ausLeitstandSicht({ anfragen = [] }) {
  const mit = (anfragen || []).filter((a) => a && a.transaktion && a.beleg);
  return { anfragen, transaktionen: mit.map((a) => ({ ...a.transaktion, anfrageId: a.id })), belege: mit.map((a) => ({ ...a.beleg, transaktionId: a.transaktion.id })) };
}

/** Écart entre deux pleins jugé exploitable. Au-delà, un plein a été oublié
 *  (ou payé en privé) et l'intervalle mentirait — mieux vaut ne rien dire. */
export const VERBRAUCH_MAX_KM = 2500;

export function echterVerbrauch(fuelreq = {}, { preisEurL = null, fahrzeuge = [] } = {}) {
  // A4 (23.12.2026) : le Leitstand et le Zwilling ne reçoivent pas le magasin mais sa vue (`leitstandAus`) — le Beleg et la
  // Transaktion y sont RATTACHÉS à l'Anfrage, sans liste `belege`. On cherchait la liste : zéro véhicule, la section jamais montrée.
  const S = fuelreq && !fuelreq.belege ? ausLeitstandSicht(fuelreq) : fuelreq || {};
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const fzById = new Map((fahrzeuge || []).map((f) => [f.id, f]));

  // ============================================================
  //  BUGS-947 S151-1 — UN PLEIN SANS COMPTEUR N EST PAS DU CARBURANT PERDU.
  //
  //  Les pleins sans `kmStand` etaient ECARTES, et rien d autre. L intervalle
  //  suivant couvrait alors les DEUX distances — celle d avant le plein muet
  //  et celle d apres — mais ne comptait que l argent du DERNIER plein. La
  //  consommation sortait donc trop BASSE, c est-a-dire du bon cote pour que
  //  personne ne la remarque : un vehicule qui fuit passait pour sobre.
  //
  //  La methode du plein a plein ne jette rien : entre deux compteurs connus,
  //  TOUT le carburant achete a fait ces kilometres. L argent des pleins muets
  //  rejoint donc l intervalle qui les contient.
  //
  //  Un plein muet ne se place dans le temps que s il porte une date. Sans
  //  dates completes, la liste se range par compteur (voir plus bas) et un
  //  plein sans compteur n a aucune place : il est alors ecarte comme avant,
  //  mais COMPTE comme ecarte — un chiffre muet mentirait par omission.
  // ============================================================
  const jeFahrzeug = new Map();
  for (const b of S.belege || []) {
    if (!b) continue;
    const tx = txById.get(b.transaktionId);
    const a = tx && anfById.get(tx.anfrageId);
    const fzId = a && a.fahrzeugId;
    if (!fzId) continue;
    const betrag = b.belegBetrag != null ? +b.belegBetrag : null;
    if (!(betrag > 0)) continue;
    const km = b.kmStand != null && +b.kmStand > 0 ? +b.kmStand : null;
    if (!jeFahrzeug.has(fzId)) jeFahrzeug.set(fzId, []);
    jeFahrzeug.get(fzId).push({ km, betrag, datum: b.createdAt || null,
      name: (a && a.name) || null });
  }

  const out = [];
  for (const [fahrzeugId, liste] of jeFahrzeug) {
    // AUDIT G04 — L'ORDRE EST CELUI DU TEMPS, PAS CELUI DU COMPTEUR.
    //
    // Trier par kilométrage rendait la garde du dessous INATTEIGNABLE : après
    // un tri croissant, aucun écart ne peut plus être négatif. Un compteur
    // saisi à l'envers (41 000 tapé 39 000) ne reculait donc jamais — il
    // fabriquait un intervalle de 1 000 km et une consommation de 4,4 L/100
    // publiée comme un fait. On classe par DATE quand toutes les dates sont
    // là ; alors seulement « le compteur recule » veut dire quelque chose.
    const alleDatiert = liste.every((x) => x.datum && !isNaN(new Date(x.datum)));
    let verworfen = 0;
    let reihe;
    if (alleDatiert) reihe = [...liste].sort((x, y) => new Date(x.datum) - new Date(y.datum));
    else {
      // BUGS-947 S151-1 : sans dates completes on ne sait pas OU placer un
      // plein sans compteur. Il est ecarte — et dit comme tel.
      verworfen += liste.filter((x) => x.km == null).length;
      reihe = liste.filter((x) => x.km != null).sort((x, y) => x.km - y.km);
    }
    let kmSumme = 0, literSumme = 0, eurSumme = 0;
    const strecken = [];
    // `zwischen` : l argent des pleins SANS compteur depuis le dernier
    // compteur connu. Il appartient a l intervalle qui va se fermer.
    let vorher = null, zwischen = 0;
    for (const p of reihe) {
      if (p.km == null) { zwischen += p.betrag; continue; }
      if (vorher == null) { vorher = p; zwischen = 0; continue; }
      const km = p.km - vorher.km;
      const betrag = p.betrag + zwischen;
      // Un compteur qui recule, ou un saut absurde : on écarte l'intervalle
      // au lieu de publier un chiffre faux.
      if (!(km > 0) || km > VERBRAUCH_MAX_KM) { verworfen++; vorher = p; zwischen = 0; continue; }
      const liter = preisEurL > 0 ? betrag / preisEurL : null;
      kmSumme += km;
      eurSumme += betrag;
      if (liter != null) literSumme += liter;
      strecken.push({ vonKm: vorher.km, bisKm: p.km, km,
        eur: rund2(betrag), liter: liter == null ? null : rund1(liter),
        lJe100: liter != null && km > 0 ? rund1(liter / km * 100) : null,
        datum: p.datum, name: p.name, datumVon: vorher.datum });
      vorher = p; zwischen = 0;
    }
    const f = fzById.get(fahrzeugId);
    out.push({
      fahrzeugId,
      kennzeichen: (f && f.kennzeichen) || fahrzeugId,
      name: (f && f.name) || "",
      // La consommation configurée sur la fiche — celle qui sert aux devis.
      sollVerbrauch: f && f.verbrauch != null ? +f.verbrauch : null,
      messungen: strecken.length,
      // Combien d'intervalles ont été ÉCARTÉS — un chiffre muet est un
      // chiffre qui ment par omission : l'écran doit pouvoir le dire.
      verworfen,
      km: kmSumme,
      liter: literSumme > 0 ? rund1(literSumme) : null,
      eur: rund2(eurSumme),
      istVerbrauch: literSumme > 0 && kmSumme > 0 ? rund1(literSumme / kmSumme * 100) : null,
      eurJe100: kmSumme > 0 ? rund2(eurSumme / kmSumme * 100) : null,
      strecken,
    });
  }
  // Le plus gourmand d'abord : c'est celui qu'on veut voir en ouvrant l'écran.
  return out.sort((a, b) => (b.istVerbrauch || 0) - (a.istVerbrauch || 0));
}

/** L'écart entre ce que le véhicule boit et ce qu'on a prévu qu'il boive.
 *  Au-delà du seuil, ce n'est plus de la variation de conduite. */
export function verbrauchAbweichung(zeile, schwellePz = 20) {
  if (!zeile || zeile.istVerbrauch == null || !(zeile.sollVerbrauch > 0)) return null;
  const pz = (zeile.istVerbrauch - zeile.sollVerbrauch) / zeile.sollVerbrauch * 100;
  return { prozent: rund1(pz), auffaellig: Math.abs(pz) >= schwellePz,
    richtung: pz > 0 ? "mehr" : "weniger" };
}

/** Les propositions encore à libérer, pour la file de l'humain qui décide. */
export function offeneZuordnungen(zuordnung = {}) {
  return Object.entries(zuordnung || {})
    .filter(([, z]) => z && z.automatisch && z.status !== "freigegeben")
    .map(([belegId, z]) => ({ belegId, ...z }));
}

// ---------- Statuts (miroir de l'enum kraftstoff_status P3) ----------
export const KRAFTSTOFF_STATUS = [
  "eingereicht", "angenommen", "abgelehnt",
  "ausgezahlt", "beleg_erhalten", "abgeschlossen",
];

/** Chip de statut côté MA : couleur (classes .kf-chip.*) + libellé DE (clé tt).
 *
 *  24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : `key` s'ajoute au
 *  même titre que `antraege/logic.js#statusInfo` (même défaut, même jour) —
 *  une recette qui ne lit que `farbe` ne peut pas distinguer deux statuts
 *  qui partagent une couleur. `key` porte le CODE du statut, jamais le mot
 *  traduit ; pour `default` elle échoue le code brut reçu (aucun repli fixe
 *  n'existe ici, contrairement à `antraege`, où `beantragt` en est un). */
export function statusInfo(status) {
  switch (status) {
    case "eingereicht":    return { key: "eingereicht", farbe: "orange", label: "eingereicht" };
    case "angenommen":     return { key: "angenommen", farbe: "gruen",  label: "angenommen" };
    case "ausgezahlt":     return { key: "ausgezahlt", farbe: "gruen",  label: "ausgezahlt" };
    case "beleg_erhalten": return { key: "beleg_erhalten", farbe: "blau",   label: "Beleg erhalten" };
    case "abgeschlossen":  return { key: "abgeschlossen", farbe: "grau",   label: "abgeschlossen" };
    case "abgelehnt":      return { key: "abgelehnt", farbe: "rot",    label: "abgelehnt" };
    default:               return { key: status != null ? String(status) : null, farbe: "grau",   label: String(status || "—") };
  }
}

/** Le Beleg de la transaction manque-t-il encore ? (badge rouge « Tankbeleg fehlt »).
 *  Rappels SANS blocage (§2.3) : le badge n'empêche aucune nouvelle Anfrage. */
// AUD-D11-307 (04.11.2026) — UN BELEG NE « MANQUE » PAS AVANT LA FAHRT.
// Mesuré : « Fr 06.11.26 … ✓ FREIGEGEBEN 23,05 € · 🧾 BELEG FEHLT » en rouge
// le 04.11, et « 1 Beleg(e) fehlen ». Le plein d'une Schicht à venir n'a pas
// encore eu lieu : la pièce est ATTENDUE, pas manquante. Le jour de la Schicht
// (ISO ou « 06.11.26 ») est comparé au jour de Berlin ; sans jour lisible,
// rien ne change.
function schichtTagDerAnfrage(a) {
  const roh = String((a && a.schichtInfo && a.schichtInfo.datum) || "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(roh)) return roh.slice(0, 10);
  const m = roh.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4}|\d{2})(?!\d)/);
  if (!m) return "";
  return `${m[3].length === 2 ? 2000 + +m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}
/** Vrai si la Schicht de la demande est APRÈS aujourd'hui (Berlin). */
export function belegNochNichtFaellig(anfrage, now = new Date()) {
  const t = schichtTagDerAnfrage(anfrage);
  const heute = berlinTag(now);
  return !!t && !!heute && t > heute;
}
/** HOTFIX 11.11 (Proprietaire, capture 14:42) : « joindre le Tankbeleg n est plus accessible ». Une Anfrage angenommen et payée pour
 *  une Schicht À VENIR (on fait le plein la veille) : belegNochNichtFaellig rend belegFehlt faux — juste pour les relances et le badge
 *  (le Beleg n est pas encore EN RETARD), mais l envoi disparaissait avec. Ici : le Beleg peut être ENVOYÉ dès que l argent est parti,
 *  avant la Schicht, avec exactement les autres règles de belegFehlt (montant 0, Belegverlust, Rückzahlung, Beleg déjà là). */
export function belegEinreichbar(anfrage, now = new Date()) {
  if (belegFehlt(anfrage, now)) return true;
  if (!belegNochNichtFaellig(anfrage, now)) return false;
  return belegFehlt(anfrage, new Date(schichtTagDerAnfrage(anfrage) + "T12:00:00Z"));
}
export function belegFehlt(anfrage, now = new Date()) {
  if (!anfrage || !anfrage.transaktion) return false;
  if (belegNochNichtFaellig(anfrage, now)) return false;
  if (belegJagdGeschlossen(anfrage)) return false;
  const b = anfrage.beleg;
  return !b || b.status === "fehlt";
}

/** BA-05 / K-03 (M2.audit-flotte) : les gardes qui CLOSENT la chasse au Beleg, sorties de
 *  `belegFehlt` pour que le récap « mit Auto » (`mitAutoRecap`) juge comme lui. */
export function belegJagdGeschlossen(anfrage) {
  if (!anfrage) return true;
  // AUD-D11-404 (04.11.2026) : « BELEG FEHLT SEIT 27 TAGEN » pour un versement de 0,00 € —
  // sans argent parti (Freigabe à zéro voulue, n°108 Fahrgemeinschaft), aucun plein à justifier.
  const t = anfrage.transaktion;
  const gezahlt = t && t.betrag != null ? +t.betrag : anfrage.betragFreigegeben != null ? +anfrage.betragFreigegeben : null;
  if (gezahlt === 0) return true;   // un montant INCONNU n'est pas zéro : la chasse continue
  // Cahier §7 (Bloc 4.2) : un Belegverlust ENREGISTRÉ par le Tank-Manager
  // clôt la chasse au Beleg — plus de badge, plus de Mahnungen.
  return !!(anfrage.belegVerlust || anfrage.fehlendesGeld || anfrage.rueckzahlungStatus === "offen" || anfrage.rueckzahlungStatus === "erledigt"); // 27.10.2026 (audit, défaut 4) : l'argent réclamé (Rückzahlung ouverte ou soldée) ou posé en fehlendes Geld clôt la chasse de la même façon
}

// ============================================================
//  Q13c (04.11.2026, décision du propriétaire) — « CHAQUE VIREMENT DOIT
//  AVOIR OBLIGATOIREMENT SON TANKBELEG » (AUD-D11-404 / AUD-D11-408).
//
//  LE FLUX, LU DANS LE CODE : `annehmen` envoie l'argent (transaction +
//  Tankbeleg « fehlt ») AVANT le plein — c'est un Vorschuss, le reçu suit.
//  Exiger le Beleg avant la Freigabe casserait le flux ; la forme la plus
//  stricte compatible est donc : un versement SANS Tankbeleg reste « ohne
//  Beleg » tant que la pièce n'est pas là, ne compte jamais comme réglé, et
//  se montre au Leitstand et au Bericht.
//
//  `belegFehlt` reste le juge des RELANCES (badge rouge, Mahnungen 3/7/14) :
//  il se tait pour une Schicht à venir, un Belegverlust enregistré (cahier
//  §7), une Rückforderung. `auszahlungOhneBeleg` est le juge de l'ARGENT :
//  un Belegverlust ne fait pas d'un versement un versement justifié.
//  Sort seulement ce qui n'est plus un versement à justifier :
//   · 0,00 € versé (Freigabe à zéro voulue, n°108) ;
//   · le Beleg est là (eingereicht ou geprüft) ;
//   · l'argent est revenu (Rückzahlung erledigt) ou est devenu une dette au
//     compte du Mitarbeiter (fehlendes Geld, Schicht annulée — cahier §7).
// ============================================================
export function auszahlungOhneBeleg(anfrage) {
  if (!anfrage || !anfrage.transaktion) return false;
  const gezahlt = anfrage.transaktion.betrag != null ? +anfrage.transaktion.betrag : anfrage.betragFreigegeben != null ? +anfrage.betragFreigegeben : null;
  if (gezahlt === 0) return false;
  const b = anfrage.beleg;
  if (b && b.status && b.status !== "fehlt") return false;
  if (anfrage.rueckzahlungStatus === "erledigt" || anfrage.fehlendesGeld) return false;
  return true;
}

/** Les versements sans Tankbeleg, comptés : nombre, somme (au cent), ce qui
 *  n'est pas encore dû (Schicht à venir) et ce dont la relance ne court plus
 *  (Belegverlust, Rückforderung offen). `undefined` tant que la liste n'est
 *  pas lue. */
export function auszahlungenOhneBeleg(anfragen, now = new Date()) {
  if (!Array.isArray(anfragen)) return undefined;
  const liste = anfragen.filter((a) => auszahlungOhneBeleg(a));
  let ct = 0;
  for (const a of liste) {
    const t = a.transaktion && a.transaktion.betrag != null ? +a.transaktion.betrag : +a.betragFreigegeben;
    if (Number.isFinite(t)) ct += Math.round(t * 100);
  }
  return {
    liste, n: liste.length, betrag: ct / 100,
    nichtFaellig: liste.filter((a) => belegNochNichtFaellig(a, now)).length,
    ohneMahnung: liste.filter((a) => !belegNochNichtFaellig(a, now) && !belegFehlt(a, now)),
  };
}

// ------------------------------------------------------------
//  CLAUSE 305 — LES DEUX SOURCES QUE LE MENU LISAIT ET QUE PERSONNE NE
//  PRODUISAIT.
//
//  Proprietaire, clause 305 : « les menus n'ont pas de notification ». Les règles
//  `kraftstoff_offen` et `beleg_fehlt` de la file des décisions lisent
//  `kraftstoffOffen` et `belegeFehlen` ; `menueWelt` (App.jsx) ne les écrivait
//  pas. Une source absente n'est pas zéro pour cette file : elle rend UNE
//  entrée « nicht gemessen » (`roheFile`, entscheidungen.js), et le compteur du
//  menu vaut alors `null`, donc l'entrée Kraftstoff portait un TIRET PERMANENT.
//  Même défaut que `abwesenheitOffen` hier, même famille que « le déclencheur
//  manquant » : la règle est juste, rien ne l'appelle.
//
//  `undefined` TANT QUE LA DONNÉE N'EST PAS LUE, JAMAIS ZÉRO. Zéro veut dire
//  « j'ai regardé et il n'y a rien » ; sur une liste pas encore revenue du
//  dépôt, c'est un mensonge tranquille, et il s'affiche en vert.
//
//  ET UNE SEULE LECTURE PAR NOM. `belegeFehlen` était déjà calculé DEUX fois,
//  avec deux définitions : `GfCockpit` compte `belegFehlt`, `DiagnoseView`
//  compte `belegFehlt` ET `status !== "eingereicht"`. Le texte de la règle dit
//  « Zur Betankung wurde kein Beleg nachgereicht » : c'est la première.
//  `belegFehlt` porte déjà ses deux gardes (il faut une transaction, et un
//  Belegverlust enregistré clôt la chasse) ; ajouter l'état de la demande
//  cacherait un plein sans pièce au motif que sa demande est encore en cours de
//  décision, alors que la pièce manque dans les deux cas.
// ------------------------------------------------------------
/** Combien de demandes de Kraftstoff attendent une décision. `undefined`
 *  quand la liste n'a pas été lue. */
export function kraftstoffOffenZahl(anfragen) {
  if (!Array.isArray(anfragen)) return undefined;
  return anfragen.filter((a) => a && a.status === "eingereicht").length;
}

/** Combien de pleins attendent encore leur Beleg. `undefined` quand la liste
 *  n'a pas été lue. */
export function belegeFehlenZahl(anfragen) {
  if (!Array.isArray(anfragen)) return undefined;
  return anfragen.filter((a) => belegFehlt(a)).length;
}

// ============================================================
//  BELEGVERLUST — cahier §7 : « une fois par mois et par personne,
//  enregistrable par le seul Tank-Manager ».
// ============================================================
// UNE SEULE FOIS LA RÈGLE. Cette fonction et `belegverlustPruefung` (§4.3)
// répondaient à la même question par deux calculs différents : celle-ci
// comparait les identifiants au caractère près et fixait la limite à 1 en
// dur, l'autre normalisait et lisait la limite dans les réglages. Deux
// vocabulaires pour un même objet finissent toujours par diverger — ici la
// divergence aurait laissé passer un second Belegverlust dès qu'un maId
// arrivait avec une espace en trop.
export function belegverlustErlaubt(verluste, maId, monat) {
  return belegverlustPruefung({ maId, monat, verlauf: verluste }).erlaubt;
}

/** OCR multi-tickets (cahier §7 : « OCR multi-tickets et Multitank ») :
 *  chaque ticket est lu séparément, la somme fait le montant du Beleg. */
export function ocrSummeAusTexten(texte) {
  const betraege = (texte || []).map((t) => ocrBetragAusText(t)).filter((x) => x != null);
  if (!betraege.length) return null;
  return Math.round(betraege.reduce((s, x) => s + x, 0) * 100) / 100;
}

// ============================================================
//  BLOC 17 — QUELLES SCHICHTEN LA TANK-ANFRAGE PROPOSE (n°243)
//
//  DEUX questions, longtemps confondues sous le seul `wirk.fuel` :
//
//    1. « cette Schicht déclenche-t-elle des frais de route ? »
//       Storniert, Ausfallschicht (payée ou non) : JAMAIS. Elles n'ont pas
//       à être proposées, et l'écran dit pourquoi (§508/509).
//
//    2. « cette Schicht est-elle DÉJÀ confirmée ? »
//       Non ⇒ la demande est refusée — mais la Schicht doit être VUE, le
//       refus MOTIVÉ, et le chemin vers la confirmation OUVERT (Bloc 17).
//
//  `statusWirkung` répond `fuel:false` aux DEUX (woche.js l. 306 remplace
//  `wirk` par NICHT_BESTAETIGT). Filtrer là-dessus, c'est traiter « pas
//  encore confirmée » comme « n'ouvre aucun droit » : la Schicht disparaît
//  en silence et le Mitarbeiter n'a plus qu'une porte, la Besonderheit —
//  celle qui se passe justement de confirmation.
//
//  Le drapeau `unbestaetigt` sépare les deux : woche.js ne le pose que sur
//  une Schicht qui compterait autrement (`zusagePflicht`), donc jamais sur
//  un Storno ni sur un Ausfall. C'est le seul point de passage de la règle.
// ============================================================
export function schichtWaehlbar(e) {
  if (!e || !e.wirk) return false;
  return !!e.wirk.fuel || !!e.unbestaetigt;
}

// ============================================================
//  14.10.2026 · URGENCE (Proprietaire) — « pour la demande du carburant les
//  Schichten planifiées ne sont pas reconnues automatiquement ; le
//  chargement des Schichten planifiées est un problème dans le compte des
//  Mitarbeiter ».
//
//  DEUX DÉFAUTS MESURÉS DANS `useMeineSchichten` (hooks.js) :
//   ① LA LISTE ÉTAIT COUPÉE PAR LE MAUVAIS BOUT. Triée de la plus ANCIENNE à
//      la plus récente puis réduite aux 15 PREMIÈRES : avec 21 jours de
//      recul, un homme qui travaille tous les jours a déjà ~15 Schichten
//      passées — celle du JOUR et toutes les suivantes tombaient, et
//      `schichtDesTages` (la Schicht du jour proposée, clause 419 ②) ne la
//      trouvait jamais. Désormais : les 10 dernières passées ET les 20
//      prochaines, aujourd'hui compris, dans l'ordre du calendrier.
//   ② ELLE LISAIT TOUTES LES SEMAINES DU PLAN, UNE PAR UNE, pour n'en garder
//      que trois. Sur un téléphone de chantier : des dizaines de lectures en
//      file, et une seule semaine illisible faisait tomber toute la liste
//      (« Keine anstehende Schicht gefunden »). Désormais : seules les
//      semaines qui touchent la fenêtre (fin de semaine ≥ début du recul),
//      lues en parallèle, une semaine illisible ignorée sans emporter les
//      autres. Un tag illisible est LU (prudence, comme `wochenFenster`).
// ============================================================

/** Les tags de semaines qui peuvent porter une Schicht ≥ `ab`. */
export function schichtWochenImFenster(tags = [], ab = null) {
  const grenze = ab instanceof Date && !isNaN(ab) ? ab.getTime() : null;
  return (Array.isArray(tags) ? tags : []).filter((t) => {
    if (grenze == null) return true;
    const e = tagEnde(t);
    return !e || e.getTime() + 86400000 > grenze;
  });
}

/** Ce que la demande montre : les `vorbei` dernières Schichten passées et
 *  les `kommend` prochaines (aujourd'hui compris), dans l'ordre du calendrier. */
export function schichtAuswahl(schichten = [], heute0 = new Date(), { vorbei = 10, kommend = 20 } = {}) {
  const h = heute0 instanceof Date ? heute0.getTime() : Number(heute0);
  const sortiert = (Array.isArray(schichten) ? schichten : [])
    .filter((s) => s && s.datum instanceof Date && !isNaN(s.datum))
    .sort((a, b) => a.datum - b.datum);
  const alt = sortiert.filter((s) => s.datum.getTime() < h);
  const neu = sortiert.filter((s) => s.datum.getTime() >= h);
  return [...alt.slice(Math.max(0, alt.length - vorbei)), ...neu.slice(0, kommend)];
}

// ============================================================
//  ARGENT MANQUANT — cahier §7 : « avance non remboursée sur Schicht
//  annulée = argent manquant ». La machine LISTE les candidats (l'avance
//  est partie, la Schicht ne compte plus, aucun Beleg) ; l'humain TRANCHE
//  (Wortlaut 34) via vorschussFehlend() du repository.
// ============================================================
export function stornoKandidaten(fuelreq = {}, zaehltNoch = null) {
  const belegVon = new Map((fuelreq.belege || []).map((b) => [b.transaktionId, b]));
  const schonGebucht = new Set((fuelreq.bewegungen || [])
    .filter((bw) => bw.grund === "storno_vorschuss").map((bw) => bw.refId));
  const out = [];
  for (const t of fuelreq.transaktionen || []) {
    if (!t || !(+t.betrag > 0) || schonGebucht.has(t.id)) continue;
    const a = (fuelreq.anfragen || []).find((x) => x.id === t.anfrageId);
    if (!a || a.fehlendesGeld) continue;
    const beleg = belegVon.get(t.id);
    if (beleg && beleg.status !== "fehlt") continue;      // remboursé par le Beleg
    if (a.belegVerlust) continue;                          // perte reconnue : autre régime
    // La Schicht ne compte plus ? (le callback vient du plan — storniert/gelöscht)
    if (typeof zaehltNoch === "function" && zaehltNoch(a) !== false) continue;
    out.push({ anfrageId: a.id, transaktionId: t.id, maId: t.maId || a.maId,
      betrag: rund2(t.betrag), baustelle: (a.schichtInfo && a.schichtInfo.baustelle) || null });
  }
  return out;
}

// ---------- Kilomètres & montant (miroir de la formule serveur) ----------
export const rund1 = (x) => Math.round((+x || 0) * 10) / 10;
// n°482 : une seule écriture de l'arrondi dans la maison (`lib/format.js`).
import { rund2 } from "../../lib/format.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";   // W4 · 27.10.2026 : droits nommés (role_permissions)
export { rund2 };

/** Σ km des Umwege (km inconnus = 0 — le serveur recalculera). */
export function umwegKmSumme(umwege) {
  return rund1((umwege || []).reduce((s, u) => s + (+u.km || 0), 0));
}

/** Km TOTAUX comme le serveur : trajet simple ×2 si aller-retour + Umwege. */
export function gesamtKm({ kmEinfach, hinRueck, umwege }) {
  if (kmEinfach == null) return null; // hors-ligne : « Berechnung folgt »
  return rund1((+kmEinfach || 0) * (hinRueck ? 2 : 1) + umwegKmSumme(umwege));
}

/** Consommation l/100 km : fiche véhicule > config (Bus programmable) > défauts serveur. */
export function verbrauchFuer(typ, fahrzeug, cfg = {}) {
  const vf = fahrzeug && +fahrzeug.verbrauch;
  if (vf > 0) return vf;
  if (typ === "bus") return +cfg.bus > 0 ? +cfg.bus : 12;
  return +cfg.auto > 0 ? +cfg.auto : 8;
}

/** Vorschlag € = km × (1 + Weg-Toleranz/100) × verbrauch/100 × preis — arrondi AU CENTIME (comme round(…,2) SQL). Sans 4ᵉ argument : la formule d'hier (0 %). La RÈGLE vit au repository (`verbrauchRegeln().wegToleranzProzent`, wegToleranz.js), jamais en dur ici. */
export function betragVorschlag(km, verbrauchL100, preisEurL, wegToleranzProzent = 0) {
  if (km == null || !(verbrauchL100 > 0) || !(preisEurL > 0)) return null;
  return rund2(km * (1 + (+wegToleranzProzent > 0 ? +wegToleranzProzent : 0) / 100) * verbrauchL100 / 100 * preisEurL);
}

/** Mehr-km d'un détour : (start→umweg) + (umweg→ziel) − trajet direct, jamais négatif. */
export function umwegMehrKm(kmStartUmweg, kmUmwegZiel, kmDirekt) {
  if (kmStartUmweg == null || kmUmwegZiel == null || kmDirekt == null) return null;
  return rund1(Math.max(0, kmStartUmweg + kmUmwegZiel - kmDirekt));
}

// ---------- Validation du Stepper (5 étapes, cahier §1) ----------
export const umwegGueltig = (u) => !!(u && clean(u.adresse) && clean(u.grund));

/** null = étape valide, sinon clé du message d'erreur (tt). */
// n°76 (04.08) : l'adresse doit être GENAU — Straße ET Ort obligatoirement,
// sinon l'Anfrage ne peut pas se faire. Deux formes acceptées :
// « Bahnhofstr. 5, 67346 Speyer » (virgule) ou « Bahnhofstr. 5 67346 Speyer ».
// Q28 — « GENAU laissait passer une adresse sans rue » (02.09.2026, agents).
// La branche « avec virgule » ne demandait qu'UNE LETTRE de chaque côté :
// « Mannheim, Deutschland », « Hallo, Welt », « a, b » traversaient l'étape
// ② du Stepper et la route partait du centre d'une ville entière. Proprietaire a
// tranché : bug franc — on tient l'entrée 76 (« STRASSE + ORT OBLIGATOIRES,
// DÉPART ET ARRIVÉE »). Une rue se reconnaît à son NUMÉRO : les deux
// branches exigent maintenant la même chose, un chiffre du côté de la rue
// (la branche sans virgule le demandait déjà par sa PLZ à 5 chiffres).
export function adresseGenau(s) {
  const t = clean(s);
  if (!t) return false;
  const teile = t.split(",").map((x) => clean(x)).filter(Boolean);
  if (teile.length >= 2 && /[A-Za-zÄÖÜäöüß]/.test(teile[0]) && /\d/.test(teile[0])
    && /[A-Za-zÄÖÜäöüß]/.test(teile[teile.length - 1])) return true;
  // sans virgule : rue (lettres + numéro) + PLZ à 5 chiffres + ville
  const vorPlz = t.split(/\b\d{5}\b/)[0] || "";
  return /[A-Za-zÄÖÜäöüß]/.test(vorPlz) && /\d/.test(vorPlz)
    && /\b\d{5}\b\s+[A-Za-zÄÖÜäöüß]/.test(t);
}

/** R34 · U1 — le MÊME juge, dit au Kasten sans bloquer. « Mannheim
 *  Hauptbahnhof » passait au Kasten sans un mot, puis la demande de carburant
 *  la refusait. Rend "" quand l'adresse est vide ou genau. */
export function adresseHinweis(s) {
  const t = clean(s);
  if (!t || adresseGenau(t)) return "";
  // EXT-12 (28.10) : une PLZ n'est pas un numéro de maison. « 67346 Speyer »
  // (Ort seul) recevait « Ort fehlt » ; seul un chiffre HORS PLZ, dans la
  // première partie, dit qu'une rue est là.
  const hatHausnummer = /\d/.test(t.replace(/\b\d{5}\b/g, " ").split(",")[0] || "");
  return hatHausnummer ? "Adresse unvollständig (Ort fehlt)" : "Adresse unvollständig (Straße fehlt)";
}

// n°76 — l'adresse d'EXEMPLE du refus. C'est une DONNÉE, pas une phrase : une
// adresse allemande reste allemande dans les six langues, donc elle vit à côté
// de la phrase traduite et non dedans.
export const ADRESS_BEISPIEL = "Bahnhofstr. 5, 67346 Speyer";

export function schrittFehler(schritt, e) {
  const x = e || {};
  if (schritt === 1) {
    if (x.besonderheit) return clean(x.besonderheitGrund) ? null : tt("Besonderheit: Grund ist Pflicht");
    return x.schichtId ? null : tt("Bitte Schicht wählen.");
  }
  if (schritt === 2) {
    // n°76 : Straße + Ort — au DÉPART comme à l'ARRIVÉE.
    if (!clean(x.startAdresse)) return tt("Startadresse angeben");
    if (!adresseGenau(x.startAdresse))
      return `${tt("Startadresse muss genau sein")}: ${tt("Straße + Ort")} (${tt("z. B.")} ${ADRESS_BEISPIEL})`;
    if (!clean(x.zielAdresse)) return `${tt("Ziel-Adresse angeben")} (${tt("Straße + Ort")})`;
    if (!adresseGenau(x.zielAdresse)) return `${tt("Ziel-Adresse muss genau sein")}: ${tt("Straße + Ort")}`;
    return null;
  }
  if (schritt === 3) {
    const alle = x.umwege || [];
    return alle.every(umwegGueltig) ? null : tt("Jeder Umweg braucht Adresse und Grund");
  }
  if (schritt === 4) return (x.fahrzeugTyp === "auto" || x.fahrzeugTyp === "bus") ? null : tt("Fahrzeugtyp wählen");
  return null; // ⑤ récap : l'envoi revalide 1–4
}

/** Première étape encore invalide (pour reprendre un brouillon au bon endroit). */
export function ersteOffeneStufe(entwurf) {
  for (let s = 1; s <= 4; s++) if (schrittFehler(s, entwurf)) return s;
  return 5;
}

// ---------- Saldo (dérivé des bewegungen — jamais stocké côté KV) ----------
export function saldoAus(bewegungen) {
  return rund2((bewegungen || []).reduce((s, b) => s + (+b.betrag || 0), 0));
} /** P073-F1 : le serveur retire `betrag` des écritures d'autrui pour certains profils (QM) — un montant ABSENT n'est pas 0 : le solde est inconnu. */ export const betragVerborgen = (bewegungen) => (bewegungen || []).some((b) => b && b.betrag == null);

/** Différence Tankbeleg (sens serveur : beleg − gesendet ; négatif = dette MA). */
export function belegDifferenz(belegBetrag, betragGesendet) {
  return rund2((+belegBetrag || 0) - (+betragGesendet || 0));
}

// ---------- OCR (amendement 17.07.2026) : lecture du montant ----------
//  Un VORSCHLAG, jamais appliqué automatiquement. Heuristique :
//  1) lignes à mot-clé (Summe/Gesamt/Total/Betrag/Zu zahlen/Brutto/EUR),
//  2) sinon le plus grand montant plausible (0,5 € … 500 €) du texte.
// ============================================================
//  BUGS-947 S151-5 — « 1.234,56 » SE LISAIT « 234,56 ».
//
//  L ancienne forme, `(\d{1,4})[.,](\d{2})(?!\d)`, n avait aucune garde a
//  GAUCHE : sur « Summe 1.234,56 EUR » elle ne pouvait pas prendre « 1.234 »
//  (le 4 qui suit casse le `(?!\d)`), alors elle repartait UN CRAN PLUS LOIN
//  et prenait « 234,56 ». Le montant rendu etait plausible, donc il passait —
//  et surtout il passait SOUS la borne de 500 € du Q27, qui existe
//  precisement pour qu un gros plein de Bus rende un champ VIDE plutot qu un
//  faux. Le ticket d un plein a 1 234,56 € entrait a 234,56 €, et l ecart
//  d un millier d euros etait porte au compte de l homme.
//
//  La forme neuve : rien ne colle a gauche, les groupes de milliers sont
//  reconnus comme tels, et leurs points tombent avant la lecture.
// ============================================================
const BETRAG_RE = /(?:^|[^\d.,])(\d{1,3}(?:\.\d{3})*|\d{1,4})[.,](\d{2})(?!\d)/g;   // HF-IOS 30.11 : sans lookbehind (SyntaxError sur iOS < 16.4) — mêmes groupes 1 et 2 (banc hf-ios)
const KEYWORD_RE = /(summe|gesamt|total|betrag|zu zahlen|brutto|zahlen|eur|€)/i;
const ZAHLUNG_RE = /\b(bar|gegeben|r(?:ü|ue)ckgeld|wechselgeld|zur(?:ü|ue)ck)\b/i;   // BA-05 / K-07

// ============================================================
//  BUGS-947 S151-4 — UNE DATE N EST PAS UN MONTANT.
//
//  `ocrBetragAusText("Datum 12.05.2026 Betrag")` rendait 12,05. La ligne
//  porte le mot « Betrag », donc elle etait retenue comme ligne a mot-cle, et
//  « 12.05 » y avait exactement la forme d un montant. Un ticket dont la date
//  voisine le mot « Summe » — c est la mise en page de la moitie des
//  stations — proposait donc le JOUR comme montant du plein, avec l aplomb
//  d une lecture reussie.
//
//  Une date se reconnait a sa forme et s en va AVANT la lecture des montants.
// ============================================================
//  La forme est celle de `DATUM_RE` plus bas (le champ « date » du ticket),
//  separateurs `.` et `/` compris ; elle porte le drapeau global parce qu une
//  ligne peut en contenir deux (date du plein, date d impression).
const DATUM_WEG_RE = /\b[0-3]?\d[./][01]?\d[./](?:20\d{2}|\d{2})\b/g;

function betraegeAus(zeile) {
  const out = [];
  let m;
  const ohneDatum = String(zeile || "").replace(DATUM_WEG_RE, " ");
  BETRAG_RE.lastIndex = 0;
  while ((m = BETRAG_RE.exec(ohneDatum))) out.push(+(m[1].replace(/\./g, "") + "." + m[2]));
  return out;
}

// Q27 — « au-dessus de 500 €, l'OCR rendait la TVA et la donnait pour le
// total » (02.09.2026, agents). La borne était appliquée AVANT le choix du
// maximum : le « Summe 612,45 EUR » d'un plein de Bus était jeté, et
// l'heuristique repartait sur ce qui restait des lignes à mot-clé — la TVA,
// qui porte le même mot « EUR ». Le montant rendu n'était ni bon ni `null` :
// il était FAUX et se présentait comme lu (n°242 : l'incertitude n'atteignait
// pas celui qui décide). Proprietaire a tranché : au-delà de la borne, champ VIDE
// et « à vérifier » — JAMAIS de substitution par un autre montant du ticket.
const ausserhalbGrenze = (liste) => liste.some((x) => x > 500);

export function ocrBetragAusText(text) {
  const zeilen = String(text || "").split(/\r?\n/);
  const plausibel = (x) => x >= 0.5 && x <= 500;
  // 1) lignes à mot-clé — on prend le plus grand montant de ces lignes.
  // BA-05 / K-07 (M2.audit-flotte) : les lignes du PAIEMENT (« BAR 100,00 », « RÜCKGELD 30,55 »,
  // « GEGEBEN ») ne sont pas le montant du plein ; elles ne concourent plus, même si elles portent « EUR ».
  const kandidaten = zeilen.filter((z) => KEYWORD_RE.test(z) && !ZAHLUNG_RE.test(z)).flatMap(betraegeAus);
  if (ausserhalbGrenze(kandidaten)) return null;   // Q27 : rien plutôt qu'un faux
  const mitKeyword = kandidaten.filter(plausibel);
  if (mitKeyword.length) return rund2(Math.max(...mitKeyword));
  // 2) repli : plus grand montant plausible du texte entier.
  const alleRoh = zeilen.flatMap(betraegeAus);
  if (ausserhalbGrenze(alleRoh)) return null;      // Q27 : idem sur le repli
  const alle = alleRoh.filter(plausibel);
  return alle.length ? rund2(Math.max(...alle)) : null;
}

// ---------- Bloc 16 : l'OCR essaie TOUS les champs du ticket ----------
//  « montant ; date ; station ; type de carburant ; quantité ; numéro de
//    ticket ; véhicule ; devise » — chaque champ est un VORSCHLAG ; ce qui
//  n'est pas lu part dans `unsicher` : « une donnée incertaine doit
//  demander une validation manuelle » — la saisie humaine fait toujours foi.
const STATION_RE = /\b(ARAL|SHELL|ESSO|TOTAL(?:ENERGIES)?|JET|AVIA|AGIP|OMV|HEM|STAR|BFT|WESTFALEN|RAIFFEISEN|Q1|ORLEN|EDEKA|SUPERMARKT|TANKSTELLE)\b/i;
const KRAFTSTOFF_RE = /\b(DIESEL|LKW.?DIESEL|SUPER\s?PLUS|SUPER\s?E?10|SUPER\s?E?5|SUPER|E10|E5|BENZIN|AD\s?BLUE|ADBLUE)\b/i;
const MENGE_RE = /(\d{1,3}[.,]\d{1,3})\s?(?:L(?:TR)?|LITER)\b/i;
const TICKET_RE = /(?:BELEG|BON|TICKET|TA|QUITTUNG|RECHN(?:UNG)?)[\s.\-:NRO°]{0,8}(\d{3,12})/i;
const KENNZEICHEN_RE = /\b([A-ZÄÖÜ]{1,3})-([A-Z]{1,2})[\s-]?(\d{1,4})\b/;
const DATUM_RE = /\b([0-3]?\d)[./]([01]?\d)[./](20\d{2}|\d{2})\b/;

/** Extraction complète d'un TEXTE de ticket → Vorschläge + incertitudes.
 *  `betraege` : TOUS les montants des lignes à mot-clé (Multitank :
 *  plusieurs montants différents sur un même document). */
export function ocrFelderAusText(text) {
  const t = String(text || "");
  const zeilen = t.split(/\r?\n/);
  const plausibel = (x) => x >= 0.5 && x <= 500;
  // Q27 (02.09.2026, agents) : hors borne, RIEN n'est proposé — ni montant
  // principal, ni candidat Multitank. `betrag: null` fait tomber « betrag »
  // dans `unsicher` : le décideur lit « à vérifier », pas un faux chiffre.
  const kandidaten = zeilen.filter((z) => KEYWORD_RE.test(z)).flatMap(betraegeAus);
  const betraege = ausserhalbGrenze(kandidaten) ? [] : [...new Set(kandidaten.filter(plausibel))];
  const betrag = ocrBetragAusText(t);

  const dm = t.match(DATUM_RE);
  const datum = dm
    ? `${dm[3].length === 2 ? "20" + dm[3] : dm[3]}-${String(dm[2]).padStart(2, "0")}-${String(dm[1]).padStart(2, "0")}`
    : null;
  const sm = t.match(STATION_RE);
  const station = sm ? sm[1].toUpperCase() : null;
  const km = t.match(KRAFTSTOFF_RE);
  const kraftstoff = km ? km[1].toUpperCase().replace(/\s+/g, " ") : null;
  const mm = t.match(MENGE_RE);
  const menge = mm ? rund2(+mm[1].replace(",", ".")) : null;
  const tm = t.match(TICKET_RE);
  const ticketNr = tm ? tm[1] : null;
  const fz = t.match(KENNZEICHEN_RE);
  const fahrzeug = fz ? `${fz[1]}-${fz[2]} ${fz[3]}` : null;
  // Devise : l'euro se reconnaît au signe/au code ; tout le reste est incertain.
  const waehrung = /€|\bEUR\b/i.test(t) ? "EUR" : /\bCHF\b/i.test(t) ? "CHF" : /\bPLN\b|ZŁ/i.test(t) ? "PLN" : null; const zm = t.match(/(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?(?=\s|$)/m); const uhrzeit = zm ? `${zm[1].padStart(2, "0")}:${zm[2]}` : null;   // 27.10.2026 (R3.2, Doppelbeleg) : l\'heure du ticket, quand elle se lit — deux pleins du même montant le même jour ne sont pas le même ticket

  const felder = { betrag, betraege, datum, station, kraftstoff, menge, ticketNr, fahrzeug, waehrung, uhrzeit };
  const unsicher = ["betrag", "datum", "station", "kraftstoff", "menge", "ticketNr", "fahrzeug", "waehrung"]
    .filter((k) => felder[k] == null);
  return { ...felder, unsicher };
}

// ---------- Récapitulatif itinéraire (étape ⑤ + carte Anfrage) ----------
export function routenPunkte(entwurf) {
  const e = entwurf || {};
  const pts = [];
  if (clean(e.startAdresse)) { const sa = startAbweichungText(e); pts.push(sa ? { art: "start", adresse: clean(e.startAdresse), grund: `${tt("Start ≠ Wohnadresse")}: ${tt(sa)}` } : { art: "start", adresse: clean(e.startAdresse) }); }   // HOTFIX 10.12 : le Grund d'un départ ≠ Wohnadresse (clé kraftstoff:start_abweichung_grund_1210)
  for (const u of e.umwege || [])
    if (umwegGueltig(u)) pts.push({ art: "umweg", adresse: clean(u.adresse), grund: clean(u.grund) });
  if (clean(e.zielAdresse)) pts.push({ art: "ziel", adresse: clean(e.zielAdresse) });
  return pts;
}

// ============================================================
//  Côté GESTIONNAIRE (Leitstand, P3 étape 3) — fonctions pures.
// ============================================================

/** File des Anfragen : les eingereicht d'abord (FIFO — la plus ancienne
 *  en tête), puis le reste (plus récent d'abord). */
export function leitstandSortiert(anfragen) {
  const A = [...(anfragen || [])];
  const t = (x) => String(x.createdAt || "");
  return A.sort((a, b) => {
    const ea = a.status === "eingereicht", eb = b.status === "eingereicht";
    if (ea !== eb) return ea ? -1 : 1;
    return ea ? t(a).localeCompare(t(b)) : t(b).localeCompare(t(a));
  });
}

/** Phase de la file Transaktionen & Belege (cahier §15) :
 *  eingereicht → freigegeben (transaction envoyée, Beleg fehlt)
 *  → beleg_erhalten (à prüfen) → abgeschlossen. abgelehnt à part. */
export function transaktionsPhase(a) {
  if (!a) return null;
  switch (a.status) {
    case "eingereicht":    return "eingereicht";
    case "abgelehnt":      return "abgelehnt";
    case "angenommen":
    case "ausgezahlt":     return "freigegeben";
    case "beleg_erhalten": return "beleg_erhalten";
    case "abgeschlossen":  return "abgeschlossen";
    default:               return null;
  }
}

export const PHASEN = ["eingereicht", "freigegeben", "beleg_erhalten", "abgeschlossen"];

/** Regroupe la file par phase — l'ordre des groupes est celui du cycle. */
export function nachPhasen(anfragen) {
  const out = { eingereicht: [], freigegeben: [], beleg_erhalten: [], abgeschlossen: [] };
  for (const a of leitstandSortiert(anfragen)) {
    const p = transaktionsPhase(a);
    if (out[p]) out[p].push(a);
  }
  return out;
}

/** Jours entiers depuis l'envoi de la transaction sans Beleg (badge
 *  « Beleg fehlt seit X Tagen »). null si pas de transaction en attente. */
/** Les étages de relance du Tankbeleg manquant, du rappel poli au dossier à
 *  traiter. Ils vivent ici, pas dans le composant : une règle de relance est
 *  une règle métier — elle doit être lisible et testable sans monter d'écran. */
export const MAHN_STUFEN = [
  { tage: 3, prioritaet: "normal", titel: "Tankbeleg fehlt noch",
    text: "Bitte lade den Beleg deiner letzten Tankfüllung hoch." },
  { tage: 7, prioritaet: "wichtig", titel: "Tankbeleg seit einer Woche offen",
    text: "Ohne Beleg kann die Tankfüllung nicht abgerechnet werden." },
  { tage: 14, prioritaet: "kritisch", titel: "Tankbeleg seit zwei Wochen offen",
    text: "Bitte umgehend hochladen oder mit dem Kraftstoff-Manager klären." },
];

// ------------------------------------------------------------
//  24.09.2026 · n°453 — LE JOUR DU FAIT, ET LE COMPTE QUI EN DÉCOULE.
//
//  `belegFehltSeitTagen` sert à CHOISIR l'étage de relance (3 / 7 / 14), et
//  l'étage seul entre dans l'identifiant de la cloche
//  (`ks-beleg-mahnung:<belegId>:<stufe>`). Un TEXTE qui porte le compte, lui,
//  change chaque matin sous un identifiant qui, lui, ne bouge pas :
//  `meldungUnveraendert` compare le CONTENU (notifications/repository.js
//  l.295), répond « changé », et `sendeAlle` réécrit toute la liste
//  `state:notifv2` avec un `created_at` NEUF (l.869) plus une ligne
//  `notifications_gesendet` au Verlauf (l.889) — au premier chargement du
//  jour nouveau, avant le moindre geste. Mesuré dans la source, ligne à
//  ligne ; aucun navigateur n'a été ouvert pour l'établir.
//
//  La règle existait déjà, appliquée à la Verwaltung le 03.09 (R07/A12,
//  verwaltung/repository.js l.2240) : « le texte dit la DATE, jamais un
//  compte à rebours ». Elle n'avait jamais été appliquée ici.
//
//  UNE SEULE LECTURE DES DEUX CHAMPS, pour les deux fonctions : le jour
//  montré et le jour compté ne peuvent plus diverger. `belegFehltSeitTagen`
//  garde exactement son comportement — même signature, mêmes gardes, même
//  résultat : c'est le témoin de non-régression de cette réparation.
// ------------------------------------------------------------
// BA-05 / K-06 : `now` descend jusqu'à `belegFehlt` (n°453 : un `jetzt` rejouable).
export function belegFehltSeit(anfrage, now = new Date()) {
  if (!belegFehlt(anfrage, now)) return null;
  const ab = (anfrage.transaktion && anfrage.transaktion.gesendetAm)
    || (anfrage.beleg && anfrage.beleg.createdAt) || null;
  if (!ab) return null;
  const d = new Date(ab);
  return isNaN(d) ? null : d;
}

export function belegFehltSeitTagen(anfrage, now = new Date()) {
  const d = belegFehltSeit(anfrage, now);
  if (!d) return null;
  return Math.max(0, Math.floor((now - d) / 86400000));
}

// ------------------------------------------------------------
//  24.09.2026 · n°453 — LA FABRIQUE DES RELANCES DU TANKBELEG.
//
//  Elle vivait dans le JSX du KraftstoffWaechter. Elle descend ici, au même
//  titre que `MAHN_STUFEN` ci-dessus et pour la même raison : une règle de
//  relance doit être lisible et testable sans monter d'écran. Le dépôt n'a ni
//  jsdom ni testing-library — aucun banc ne peut faire partir un `useEffect`.
//  Sans cette porte, un banc recopierait le gabarit du composant et resterait
//  vert le jour où le composant dérive : un PASS qui commente le désastre.
//
//  `jetzt` EST UN PARAMÈTRE, comme pour `belegFehltSeitTagen` : une preuve
//  qu'on ne peut pas rejouer deux matins de suite n'en est pas une.
//
//  CE QUI A CHANGÉ DANS LE TEXTE (n°453). Il portait « (7 Tage offen) », un
//  compte recalculé sur l'horloge, alors que l'identifiant ne porte que
//  l'ÉTAGE (`ks-beleg-mahnung:<belegId>:3|7|14`). Le même avis restait donc
//  « le même » pour le dépôt et changeait de CONTENU chaque nuit :
//  `meldungUnveraendert` (notifications/repository.js l.295) répond
//  « changé », `sendeAlle` réécrit `state:notifv2` (l.883), l'entrée repart
//  avec un `created_at` NEUF (l.869) — un Tankbeleg ouvert depuis trois
//  semaines s'affichait « gerade eben », indéfiniment — et une ligne
//  `notifications_gesendet` part au Verlauf (l.889) au premier chargement du
//  jour nouveau, sans un geste. C'est mot pour mot le tort que le pavé du
//  08.08 (repository.js l.287-291) croyait fermé : cette garde ne peut rien
//  quand c'est le TEXTE qui bouge.
//
//  CE QUE `sendeAlle` NE FAIT PAS, et qu'il ne faut écrire nulle part : il
//  n'appelle PAS `statusVergessen` — cet appel-là vit dans `sende` (l.822)
//  seulement. L'accusé de lecture n'était donc pas effacé.
//
//  LA RÉPARATION est celle de la Verwaltung, R07/A12 du 03.09
//  (verwaltung/repository.js l.2240) : « le texte dit la DATE, jamais un
//  compte à rebours ». Rien n'est perdu — l'étage est dans le titre, le jour
//  du fait dans le texte, et ce jour ne bouge plus. Franchir un étage change
//  l'identifiant : la cloche NEUVE part comme avant.
//
//  `soll` ignore le cache de session à dessein (n°266) : c'est ce que la
//  règle émettrait MAINTENANT, la seule liste qui autorise un retrait.
// ------------------------------------------------------------
export function tankbelegMahnungen(anfragen = [], jetzt = new Date()) {
  const meldungen = [];
  const soll = [];
  for (const a of anfragen || []) {
    const tage = belegFehltSeitTagen(a, jetzt);
    if (tage == null) continue;
    // L'étage le plus haut atteint — pas tous les étages franchis, sinon le
    // Mitarbeiter recevrait trois messages le quatorzième jour.
    const stufe0 = [...MAHN_STUFEN].reverse().find((s) => tage >= s.tage); const stufe = stufe0 && stufe0.prioritaet === "normal" && ksBadgeAn() ? { ...stufe0, prioritaet: "wichtig" } : stufe0;   // Z1 N3 (13.12) : fix:ks_glocken_badge_1213 — le 1er rappel (J+3) compte (AUS : l'étage d'hier)
    if (!stufe) continue;
    const beleg = a.beleg;
    const belegId = (beleg && beleg.id) || a.id;
    const key = `ks-beleg-mahnung:${belegId}:${stufe.tage}`;
    // n°453 — `tage` CHOISIT l'étage, donc l'identifiant ; il n'entre PLUS
    // dans le message. Le fait, lui, a UN jour, et ce jour ne bouge jamais.
    const seit = belegFehltSeit(a, jetzt);
    const seitWort = seit ? berlinDatum(seit) : null; const abl = beleg && Array.isArray(beleg.ablehnungen) && beleg.ablehnungen.length ? beleg.ablehnungen[beleg.ablehnungen.length - 1] : null; const ablFeld = abl ? { abgelehntAm: abl.am || null } : {};   // 28.11.2026 · M3 audit KV : après un refus (kraftstoff:beleg_ablehnen), la relance du MÊME Beleg porte la date du refus — sinon glocke_senden la jugeait identique à celle retirée au dépôt (glocke:keine_auferstehung_1064) et personne n'était relancé ; sans refus : {} (rien ne change)
    if (a.maId) {
      soll.push(key);
      meldungen.push(mitVollHinweis(beleg, {   // KS-08 · 10-K4 : la Freigabe entièrement compensée se dit
        id: key, an: "ma:" + a.maId, typ: "tankbeleg_mahnung", ...ablFeld,
        prioritaet: stufe.prioritaet,
        titel: stufe.titel,
        text: seitWort ? `${stufe.text} (offen seit ${seitWort})` : stufe.text,
        ziel: { tab: "antr", bereich: "kraftstoff" },
      }));
    }
    // Passé deux semaines, ce n'est plus au Mitarbeiter seul de s'en occuper.
    if (stufe.tage >= 14) {
      soll.push(key + ":kf");
      meldungen.push({
        id: key + ":kf", an: "dispo:kraftstoff", typ: "tankbeleg_mahnung", ...ablFeld,
        prioritaet: "wichtig",
        titel: "Tankbeleg seit zwei Wochen offen",
        text: seitWort
          ? `${a.name || a.maId}: ohne Beleg seit ${seitWort} — bitte klären.`
          : `${a.name || a.maId}: ohne Beleg — bitte klären.`,
        ziel: { view: "fuel" },
      });
    }
  }
  return { meldungen, soll };
}

/** Écart montant saisi MA ↔ montant lu OCR (surligné, jamais arbitré
 *  automatiquement — amendement 17.07.2026). null sans OCR. */
export function ocrAbweichung(beleg) {
  if (!beleg || beleg.ocrBetrag == null || beleg.belegBetrag == null) return null;
  const differenz = rund2(beleg.ocrBetrag - beleg.belegBetrag);
  return { differenz, weicht: Math.abs(differenz) >= 0.01 };
}

/** n°242 — CE QUE L'OCR N'A PAS SU TRANCHER, pour l'écran qui DÉCIDE.
 *  `ungeleseneDateien` et les montants multiples d'un ticket étaient calculés
 *  au dépôt et montrés au SEUL Mitarbeiter — celui qui n'arbitre rien. Le
 *  gestionnaire, lui, voyait « OCR gelesen 7,00 € » avec un bouton pour en
 *  faire le montant payé, sans savoir qu'un fichier n'avait pas été lu ni
 *  qu'une page portait plusieurs montants. Une seule autorité, lue par les
 *  deux écrans.
 *
 *  `dateien` : fichiers sans montant lisible — la mesure du dépôt
 *  (`ocrNichtGelesen`) fait foi ; à défaut (Belege d'avant ce champ) on
 *  déduit des tickets, avec la MÊME règle que `ungeleseneDateien` : un
 *  fichier compte comme lu dès qu'un de ses tickets porte un montant. Un
 *  fichier qui n'a produit AUCUN ticket ne se déduit pas — il ne se mesure
 *  qu'au dépôt, et son silence reste un silence plutôt qu'un faux zéro.
 *  `mehrfach` : les tickets qui portaient PLUSIEURS montants (Multitank). */
export function ocrLuecken(beleg) {
  const b = beleg || {};
  const tickets = Array.isArray(b.ocrTickets) ? b.ocrTickets : [];
  const gemessen = Array.isArray(b.ocrNichtGelesen) ? b.ocrNichtGelesen : null;
  let dateien;
  if (gemessen) {
    dateien = gemessen.map((x) => ({ datei: (x && x.datei) || "", ticket: !!(x && x.ticket) }));
  } else {
    const mitBetrag = new Set(tickets.filter((t) => t && t.betrag != null).map((t) => t.datei));
    dateien = [...new Set(tickets.map((t) => t && t.datei))]
      .filter((d) => !mitBetrag.has(d))
      .map((datei) => ({ datei: datei || "", ticket: true }));
  }
  const mehrfach = tickets
    .filter((t) => t && Array.isArray(t.betraege) && t.betraege.length > 1)
    .map((t) => ({ datei: t.datei || "", seite: t.seite == null ? null : t.seite, betraege: t.betraege }));
  return { dateien, mehrfach };
}

/** Saldi par Mitarbeiter (dérivés des bewegungen — jamais stockés) +
 *  Freischaltung de l'Aufrechnung. Inclut chaque MA qui a une Anfrage,
 *  une bewegung ou un konto. */
export function saldenListe({ anfragen, bewegungen, konten, mitarbeiter } = {}) {
  const namen = new Map();
  for (const a of anfragen || []) if (a.maId && a.name) namen.set(a.maId, a.name);
  // BA-05 · INVARIANTS l.173 : les Stammdaten nomment d'abord ; un id qu'elles
  // ne connaissent pas est un compte ORPHELIN (verwaist). Sans liste : on ne marque rien.
  const sd = Array.isArray(mitarbeiter) && mitarbeiter.length ? new Map(mitarbeiter.filter((m) => m && m.id != null).map((m) => [String(m.id), m.name || ""])) : null;
  if (sd) for (const [id, n] of sd) if (n) namen.set(id, n);
  const ids = new Set([
    ...(anfragen || []).map((a) => a.maId),
    ...(bewegungen || []).map((b) => b.maId),
    ...Object.keys(konten || {}),
  ].filter(Boolean));
  return [...ids].map((maId) => {
    const bew = (bewegungen || []).filter((b) => b.maId === maId)
      .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    return {
      maId,
      name: namen.get(maId) || maId,
      verwaist: !!sd && !sd.has(String(maId)),
      saldo: betragVerborgen(bew) ? null : saldoAus(bew), verborgen: betragVerborgen(bew),
      aufrechnung: !!((konten || {})[maId] || {}).aufrechnungFreigeschaltet,
      bewegungen: bew,
    };
  }).sort((a, b) => (a.saldo || 0) - (b.saldo || 0) || a.name.localeCompare(b.name));
}

// ---------- Bericht : volets Baustellen vs Besonderheiten ----------
//  PeriodSwitch Tag/Woche/Monat/Jahr (PLAN-V2 §1.6) — agrégats au
//  CENTIME (sommes en centimes entiers, jamais de flottant cumulé).
export const PERIODEN = ["tag", "woche", "monat", "jahr"];

const p2 = (x) => String(x).padStart(2, "0");

// ------------------------------------------------------------
//  BUGS-947 · periodenKey (releve du lot L06, 16.10.2026) — LE BERICHT
//  CHANGEAIT DE CHIFFRES SELON LE FUSEAU DU POSTE.
//
//  CE QUI ETAIT MESURE. Toute cette fonction lisait l horloge de la MACHINE :
//  `new Date(iso)` puis `getFullYear`, `getMonth`, `getDate`, `getDay`,
//  `setHours`. Sous TZ=America/Los_Angeles, quatre clauses de `logic.test.js`
//  tombent — et pas parce que les bancs seraient fragiles : le resultat est
//  FAUX. Deux exemples mesures :
//    · `periodenKey("2026-07-01", "monat")` rend « 2026-06 ». Le 1er juillet
//      a minuit UTC est encore le 30 JUIN a Los Angeles, et le Bericht du
//      mois de juillet ne trouve plus une seule Fahrt de juillet.
//    · `periodenKey("2026-07-13", "woche")` rend « 2026-W28 ». Le lundi
//      devient le dimanche d avant, donc la semaine PRECEDENTE : tout le
//      volet « besondere Fahrten » de la semaine se vide.
//  Sous Berlin et sous UTC les memes appels sont justes. Un chiffre
//  d entreprise qui n est juste que si le poste est a Berlin n est pas juste :
//  c est l etalon n°252 — l entreprise decide, pas le navigateur.
//
//  CE QUI EST FAIT. Le jour de Berlin est nomme une fois (`berlinTag`, qui
//  passe par `Intl` avec `timeZone: "Europe/Berlin"`), et les quatre periodes
//  en decoulent. La semaine ISO se calcule ensuite en UTC, ou aucun jour ne
//  dure 23 ni 25 heures : seule la DATE est en jeu, et aucun accesseur local
//  ne subsiste. `kwJahr` a disparu avec eux — l annee ISO est celle du jeudi,
//  et ce jeudi est maintenant calcule en UTC, donc il la porte lui-meme.
//
//  Les bancs qui accusaient cette fonction n ont PAS ete touches : effacer la
//  mesure n aurait pas repare le defaut. Ils sont verts sous les trois
//  fuseaux depuis la correction.
// ------------------------------------------------------------
/** Clé de regroupement triable pour une période donnée — jour de BERLIN. */
export function periodenKey(iso, periode) {
  const tag = berlinTag(iso);
  if (!iso || !tag) return null;
  if (periode === "tag") return tag;
  if (periode === "monat") return tag.slice(0, 7);
  if (periode === "woche") {
    const [y, m, t0] = tag.split("-").map(Number);
    // Le jeudi de la semaine ISO, en UTC : il porte l annee ISO.
    const t = new Date(Date.UTC(y, m - 1, t0));
    t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7));
    const jahr = t.getUTCFullYear();
    const w1 = new Date(Date.UTC(jahr, 0, 4));
    const kw = 1 + Math.round(((t - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
    return `${jahr}-W${p2(kw)}`;
  }
  return tag.slice(0, 4);
}

/** Libellé humain d'une clé de période. */
export function periodenLabel(key, periode) {
  if (!key) return "—";
  if (periode === "tag") {
    const [y, m, t] = key.split("-");
    return `${t}.${m}.${y}`;
  }
  if (periode === "woche") {
    const [y, w] = key.split("-W");
    return `KW ${w}/${y}`;
  }
  if (periode === "monat") {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(activeLocale(), { month: "long", year: "numeric" });
  }
  return key;
}

const leererVolet = () => ({ n: 0, offen: 0, vorschlagCt: 0, freigegebenCt: 0 });
const ct = (x) => Math.round((+x || 0) * 100);

function voletFertig(v) {
  return { n: v.n, offen: v.offen, vorschlag: v.vorschlagCt / 100, freigegeben: v.freigegebenCt / 100 };
}

/** Agrégat du Bericht : par période, volets Baustellen (Anfragen liées à
 *  une Schicht) vs Besonderheiten — montants proposés ET freigegeben
 *  toujours côte à côte ; les abgelehnt ne coûtent rien et sont exclues. */
export function berichtAggregat(anfragen, periode = "woche") {
  const map = new Map();
  const summe = { baustellen: leererVolet(), besonderheiten: leererVolet() };
  for (const a of anfragen || []) {
    if (!a || a.status === "abgelehnt") continue;
    const key = periodenKey(anfrageZeitpunkt(a), periode);   // R3.4 K2 : le jour de la Schicht
    if (!key) continue;
    if (!map.has(key))
      map.set(key, { key, label: periodenLabel(key, periode),
        baustellen: leererVolet(), besonderheiten: leererVolet() });
    const zeile = map.get(key);
    for (const v of [a.besonderheit ? zeile.besonderheiten : zeile.baustellen,
                     a.besonderheit ? summe.besonderheiten : summe.baustellen]) {
      v.n += 1;
      if (a.betragVorschlag != null) v.vorschlagCt += ct(a.betragVorschlag);
      if (a.betragFreigegeben != null) v.freigegebenCt += ct(a.betragFreigegeben);
      else v.offen += 1;
    }
  }
  const zeilen = [...map.values()]
    .sort((a, b) => b.key.localeCompare(a.key))
    .map((z) => ({ key: z.key, label: z.label,
      baustellen: voletFertig(z.baustellen), besonderheiten: voletFertig(z.besonderheiten),
      gesamtFreigegeben: (z.baustellen.freigegebenCt + z.besonderheiten.freigegebenCt) / 100 }));
  return {
    zeilen,
    summe: {
      baustellen: voletFertig(summe.baustellen),
      besonderheiten: voletFertig(summe.besonderheiten),
      gesamtFreigegeben: (summe.baustellen.freigegebenCt + summe.besonderheiten.freigegebenCt) / 100,
    },
  };
}

// ============================================================
//  Wortlaut 17.07 (Ajouts) — le tableau Kraftstoff est DYNAMIQUE :
//  chaque Anfrage GENEHMIGT (avec Umwege, Start- & Endpunkt) modifie
//  les chiffres du volet correspondant — Schichten OU Besondere
//  Fahrten — et le récapitulatif « Mitarbeiter mit Auto » remplace
//  le « Plan der Woche (lesen) » du profil Kraftstoff.
// ============================================================

/** Statuts qui comptent comme « genehmigt » (l'argent est engagé). */
export const GENEHMIGT_STATUS = ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"];
export const istGenehmigt = (status) => GENEHMIGT_STATUS.includes(status);

// ============================================================
//  AUD-D11-401 (04.11.2026, S1) — UNE SCHICHT, UN TANKGELD.
//  Mesuré sur staging : 3 × 1,48 € versés pour la MÊME Schicht du même
//  Mitarbeiter, et quatre Schichten déjà payées (200–500 €) portaient une
//  seconde Anfrage ouverte. `annehmen` contrôlait statut, Notiz, montant et
//  mois — jamais « cette Schicht a-t-elle déjà son argent ? ».
//  Rend l'AUTRE Anfrage déjà genehmigt pour (Mitarbeiter, schichtId), ou null.
//  Une Besonderheit (schichtId absent) n'est jamais un doublon.
// ============================================================
export function schichtBereitsFreigegeben(anfragen = [], anfrage) {
  const sid = anfrage && clean(anfrage.schichtId);
  if (!sid) return null;
  const wer = (x) => clean(x && (x.maId || x.name || x.maName)).toLowerCase();
  const ich = wer(anfrage);
  // cs4n (09.11.2026) : une Anfrage peut couvrir plusieurs jours (`fahrten`).
  // Le doublon se juge sur CHAQUE jour : une Anfrage Mo–Mi déjà payée bloque
  // une seconde Anfrage pour Di. Une Anfrage ancienne = son seul schichtId.
  const meine = new Set(fahrtenDerAnfrage(anfrage).map((f) => f.schichtId));
  meine.add(sid);
  const ueberlappt = (x) => clean(x.schichtId) === sid
    || fahrtenFreigegebenDer(x).some((f) => meine.has(f.schichtId));
  return (anfragen || []).find((x) => x && x.id !== anfrage.id && ueberlappt(x)
    && wer(x) === ich && istGenehmigt(x.status)) || null;
}
// AUD-D11-409 (04.11.2026) — LE JOUR ET LE MOIS À L'ALLEMANDE. L'écran montrait
// « Sonntag 04/10/26 » (barres obliques d'un `schichtInfo.datum` écrit dans une
// autre locale), l'OCR « 2026-10-28 » brut, et « (2026-09) » côté MA.
// « 2026-10-28 » → « 28.10.2026 » ; « 04/10/26 » → « 04.10.26 » ; le reste inchangé.
export function datumDe(s) {
  const t = String(s == null ? "" : s).trim();
  const iso = t.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  const sl = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (sl) return `${sl[1].padStart(2, "0")}.${sl[2].padStart(2, "0")}.${sl[3]}`;
  return t;
}
/** « 2026-09 » → « September 2026 » ; le reste inchangé. */
export function monatDe(s) {
  const m = String(s == null ? "" : s).trim().match(/^(\d{4})-(\d{2})$/);
  if (!m || +m[2] < 1 || +m[2] > 12) return String(s == null ? "" : s);
  return new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(+m[1], +m[2] - 1, 15)));
}
export const DOPPEL_FREIGABE_FEHLER = "Für diese Schicht wurde bereits Tankgeld freigegeben — eine zweite Freigabe braucht einen Grund";

// ------------------------------------------------------------
//  DEFAUT n267 — LE MOIS MAIGRISSAIT QUAND LES JUSTIFICATIFS RENTRAIENT.
//
//  La prévision §4.3 se construisait sur `status === "angenommen"` seul.
//  Or « angenommen » n'est pas l'état de l'argent, c'est une ÉTAPE de la
//  file : dès que le Tankbeleg arrive, l'Anfrage passe `beleg_erhalten`
//  puis `abgeschlossen` — et sortait de la population. Plus les
//  justificatifs rentraient, plus le carburant du mois paraissait petit.
//  Mesuré le 19.08 : 7,00 € réellement versés le 18.08 (Beleg reçu)
//  absents d'un « bisher diesen Monat » qui annonçait 6,98 €.
//
//  Wortlaut 17.07 : « chaque afrage accepter doit avoir son tankbeleg.
//  chaque anfrage accepter change dynamiquement le tableau de carburant
//  correspondant » — le Beleg est la SUITE d'une demande acceptée, pas
//  sa sortie. La liste qui dit déjà cela existe : GENEHMIGT_STATUS.
//  On la lit, on n'en écrit pas une quatrième (leçon S-078).
// ------------------------------------------------------------

/** §4.3 — LA POPULATION de la prévision : ce que le mois a ENGAGÉ.
 *  Une demande sort quand elle est REFUSÉE (elle ne coûte rien), jamais
 *  quand elle AVANCE. `monat` = "YYYY-MM" ; la clé du mois est le
 *  `createdAt` — la même que `berichtAggregat`, pour que les deux
 *  surfaces du module découpent le mois au même endroit. */
// DÉFAUT « le mois se coupait à deux endroits différents » (02.09.2026,
// agents). La promesse ci-dessus n'était pas tenue : la coupe se faisait sur
// le TEXTE de l'horodatage — `String(a.createdAt).slice(0, 7)`, donc en UTC —
// alors que `berichtAggregat` passe par `periodenKey`, qui lit la date LOCALE,
// et que l'écran envoie ici un `monthKey(heute)` lui aussi LOCAL
// (`lib/dates.js` l. 128, `LeitstandAnfragen.jsx` l. 259). À Berlin (+1 h /
// +2 h) la dernière soirée d'un mois basculait donc dans le mois suivant pour
// une seule des deux surfaces — famille du n°267, cette fois par le fuseau.
// Une seule autorité pour la clé du mois : `periodenKey`.
export function genehmigteDesMonats(anfragen = [], monat = "") {
  const m = clean(monat);
  if (!m) return [];
  return (anfragen || []).filter((a) => a && istGenehmigt(a.status)
    && periodenKey(anfrageZeitpunkt(a), "monat") === m);   // R3.4 K2 : même coupe que `berichtAggregat`, au jour de la Schicht
}

/** Anfragen genehmigt liées à une Schicht — par schichtId, optionnellement
 *  restreintes à une semaine (schichtId = `${week.tag}_${bi}_${d}_${pi}`). */
export function genehmigteJeSchicht(anfragen, weekTag) {
  const map = new Map();
  for (const a of anfragen || []) {
    if (!istGenehmigt(a.status) || !a.schichtId) continue;
    if (weekTag && !String(a.schichtId).startsWith(weekTag + "_")) continue;
    map.set(a.schichtId, a);
  }
  return map;
}

/** Volet SCHICHTEN dynamique (Wortlaut a) : les lignes « mit Auto » du plan
 *  fusionnées avec les Anfragen genehmigt — une Anfrage genehmigt OVERRIDE
 *  km/Start/Ziel de sa ligne, et une Anfrage genehmigt sur une Schicht sans
 *  ligne auto AJOUTE sa propre ligne (le tableau suit la réalité). */
export function wocheDynamisch({ autos, anfragen, weekTag }) {
  const je = genehmigteJeSchicht(anfragen, weekTag);
  const zeilen = (autos || []).map((e) => {
    const a = (e && e.id && je.get(e.id)) || null;
    if (a) je.delete(e.id);
    return { einsatz: e, anfrage: a };
  });
  for (const a of je.values()) zeilen.push({ einsatz: null, anfrage: a });
  return zeilen;
}

/** Jour (0–6) d'une schichtId `${tag}_${bi}_${d}_${pi}` — parsé depuis la FIN
 *  (le week.tag contient lui-même des tirets/points). null si inconnu. */
export function schichtTag(schichtId) {
  const teile = String(schichtId || "").split("_");
  if (teile.length < 4) return null;
  const d = +teile[teile.length - 2];
  return Number.isInteger(d) && d >= 0 && d <= 6 ? d : null;
}

// ------------------------------------------------------------
//  R3.4 · K2 (Écran-tester, 27.10.2026) — LE JOUR D'UNE DEMANDE EST CELUI DE
//  SA SCHICHT. Une demande déposée le 27.10 pour la Schicht du 03.11 se
//  rangeait en KW44 / octobre (le jour du DÉPÔT) au lieu de KW45 / novembre.
//  La Schicht se lit d'abord dans son id (`${week.tag}_${bi}_${d}_${pi}`, le
//  week.tag « JJ.MM-JJ.MM.AA » nomme lundi et dimanche), puis dans
//  `schichtInfo.datum` (ISO ou « JJ.MM.AA[AA] ») ; sans Schicht — une
//  Besonderheit — le jour du dépôt reste le seul fait.
//  Rendu : une date ISO à midi (aucun fuseau ne la fait changer de jour), à
//  passer telle quelle à `periodenKey` ; `null` si rien n'est daté.
// ------------------------------------------------------------
const p2z = (n) => String(n).padStart(2, "0");
function schichtTagAusId(schichtId) {
  const teile = String(schichtId || "").split("_");
  if (teile.length < 4) return null;
  const d = schichtTag(schichtId);
  const m = teile.slice(0, teile.length - 3).join("_").match(/^(\d{1,2})\.(\d{1,2})-(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/);
  if (d == null || !m) return null;
  const jahrSo = m[5].length === 2 ? 2000 + +m[5] : +m[5];
  const jahrMo = +m[2] > +m[4] ? jahrSo - 1 : jahrSo;   // semaine à cheval sur l'an
  const t = new Date(Date.UTC(jahrMo, +m[2] - 1, +m[1] + d, 12));
  return isNaN(t) ? null : t.toISOString().slice(0, 10);
}
function tagAusText(roh) {
  const s = String(roh || "").trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})(?!\d)/);
  if (!m) return null;
  const jahr = m[3].length === 2 ? 2000 + +m[3] : +m[3];
  return `${jahr}-${p2z(m[2])}-${p2z(m[1])}`;
}
export function anfrageZeitpunkt(a) {
  if (!a) return null;
  if (!a.besonderheit) {
    const t = schichtTagAusId(a.schichtId) || tagAusText(a.schichtInfo && a.schichtInfo.datum);
    if (t) return t + "T12:00:00";
  }
  return a.createdAt || null;
}

/** Volet BESONDERE FAHRTEN (Wortlaut a) : Anfragen genehmigt SANS Schicht
 *  de la semaine ISO de `ankerIso` — plus récentes d'abord. */
export function besondereFahrten(anfragen, ankerIso) {
  const key = periodenKey(ankerIso, "woche");
  if (!key) return [];
  return (anfragen || [])
    .filter((a) => a.besonderheit && istGenehmigt(a.status)
      && periodenKey(a.createdAt, "woche") === key)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

/** Anfragen (non abgelehnt) d'une période du Bericht — pour le détail
 *  « Fahrten » avec Start-/Endpunkte & Umwege réels. */
export function anfragenImZeitraum(anfragen, periode, key) {
  return (anfragen || [])
    .filter((a) => a.status !== "abgelehnt" && periodenKey(anfrageZeitpunkt(a), periode) === key)   // R3.4 K2
    .sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
}

/** Récapitulatif « MITARBEITER MIT AUTO » (Wortlaut b/c) : tous les Einsätze
 *  mit Auto, filtrables Tag/Woche/Monat, joints à leur Anfrage (et son
 *  Tankbeleg — « chaque anfrage accepter doit avoir son tankbeleg »).
 *  fahrten : [{ schichtId, name, datumIso, baustelle, uhrzeit, funktion,
 *  auto, zaehlt }] — anfragen : liste jointe du leitstand. */
export function mitAutoRecap({ fahrten, anfragen, periode = "woche", ankerIso, jetzt = new Date() }) {
  const heuteBerlin = berlinTag(jetzt);   // AUD-D11-307 (04.11.2026)
  const key = periodenKey(ankerIso, periode);
  const jeSchicht = new Map();
  for (const a of anfragen || []) {
    if (!a.schichtId) continue;
    const alt = jeSchicht.get(a.schichtId);
    // Priorité : genehmigt > autre ; à égalité la plus récente.
    if (!alt || (istGenehmigt(a.status) && !istGenehmigt(alt.status))
      || (istGenehmigt(a.status) === istGenehmigt(alt.status)
        && String(a.createdAt || "").localeCompare(String(alt.createdAt || "")) > 0))
      jeSchicht.set(a.schichtId, a);
  }
  // n°246 : une Anfrage GENEHMIGT est elle-meme une source de ligne — comme
  // dans `wocheDynamisch` (« le tableau suit la realite »). Le Wortlaut veut
  // « un recapitulatif de TOUT les mitarbeiter qui ont la voirture pour aller
  // au schicht » : un homme dont le carburant est libere pour sa Schicht a la
  // voiture, que la case « mit Auto » du plan soit cochee ou non.
  const zeilen = (fahrten || [])
    .map((f) => {
      const anfrage = (f && f.schichtId && jeSchicht.get(f.schichtId)) || null;
      return { ...f, anfrage,
        ausAnfrage: !!(anfrage && istGenehmigt(anfrage.status) && !(f && f.auto)),
        // AUD-D11-307 (04.11.2026) : une Schicht À VENIR n'a pas encore son plein —
        // le Beleg y est attendu, pas manquant (« BELEG FEHLT » rouge le 04.11 pour le 06.11).
        belegFehlt: !!(anfrage && istGenehmigt(anfrage.status)
          && (!anfrage.beleg || anfrage.beleg.status === "fehlt")
          && !belegJagdGeschlossen(anfrage)   // BA-05 / K-03 : 0 €, Belegverlust, fehlendes Geld, Rückzahlung — comme belegFehlt()
          && !(f && f.datumIso && heuteBerlin && String(f.datumIso).slice(0, 10) > heuteBerlin)) };
    })
    .filter((f) => f && (f.auto || f.ausAnfrage) && f.zaehlt !== false && f.datumIso
      && key != null && periodenKey(f.datumIso, "tag") != null
      && periodenKey(f.datumIso, periode) === key)
    .sort((a, b) => a.datumIso.localeCompare(b.datumIso) || a.name.localeCompare(b.name));
  const genehmigt = zeilen.filter((z) => z.anfrage && istGenehmigt(z.anfrage.status));
  return {
    zeilen,
    summe: {
      einsaetze: zeilen.length,
      mitAnfrage: genehmigt.length,
      freigegeben: genehmigt.reduce(
        (s, z) => s + Math.round((+z.anfrage.betragFreigegeben || 0) * 100), 0) / 100,
      belegFehlt: zeilen.filter((z) => z.belegFehlt).length,
    },
  };
}

// ============================================================
//  Wortlaut : « où est-ce que la consommation de carburant et les
//  Tankbelege sont joints au Baustellenkasten ? » → la consommation
//  GENEHMIGT est agrégée PAR Baustellenkasten et affichée EN LECTURE
//  SEULE dans le Kasten (dossier chantier). Fonction PURE (testée).
// ============================================================
const normName = (s) => clean(s).toLowerCase();

/** km d'une Anfrage : kmBerechnet serveur si présent, sinon recalcul client
 *  (trajet simple ×2 si aller-retour + Umwege), sinon null. */
export function kmDerAnfrage(a) {
  if (!a) return null;
  if (a.kmBerechnet != null) return +a.kmBerechnet;
  return gesamtKm({ kmEinfach: a.kmEinfach, hinRueck: a.hinRueck, umwege: a.umwege });
}

/** Montant engagé d'une Anfrage : freigegeben si tranché, sinon le Vorschlag.
 *  C'est CE montant (le freigegeben = effectivement envoyé au MA) qui remonte
 *  dans les Kosten (kraftstoffProBaustelle → Statistiker), JAMAIS le Vorschlag
 *  seul (Wortlaut 19.07). Le Vorschlag n'est qu'une aide au calcul. */
export function betragDerAnfrage(a) {
  if (!a) return 0;
  if (a.betragFreigegeben != null) return +a.betragFreigegeben || 0;
  if (a.betragVorschlag != null) return +a.betragVorschlag || 0;
  return 0;
}

/** Écart entre le montant ENVOYÉ (freigegeben) et le montant PROPOSÉ par l'app
 *  (vorschlag). null si l'un des deux manque. Positif = envoyé > proposé. */
export function freigabeAbweichung(a) {
  if (!a || a.betragVorschlag == null || a.betragFreigegeben == null) return null;
  return rund2((+a.betragFreigegeben || 0) - (+a.betragVorschlag || 0));
}

/** Liste des Anfragen genehmigt où le montant envoyé DIFFÈRE du Vorschlag
 *  (Wortlaut 19.07 : le Kraftstoff-Manager justifie l'écart par une note,
 *  visible par Teamleiter / Geschäftsführung / Administrator). Trié par |écart|. */
export function freigabeAbweichungen(anfragen) {
  const out = [];
  for (const a of anfragen || []) {
    if (!a || !GENEHMIGT_STATUS.includes(a.status)) continue;
    // AUD-D11-402 (04.11.2026) : un versement SANS Vorschlag (300 € mesurés) sortait de la
    // liste — `freigabeAbweichung` rend null — et la « Summe Abweichung » perdait 300 €.
    // Sans Vorschlag, l'écart EST le montant versé ; la ligne le dit (`ohneVorschlag`).
    const ohneVorschlag = a.betragVorschlag == null && a.betragFreigegeben != null;
    const diff = ohneVorschlag ? rund2(+a.betragFreigegeben || 0) : freigabeAbweichung(a);
    if (diff == null || Math.abs(diff) < 0.005) continue; // aucun écart
    out.push({
      id: a.id, name: a.name || a.maId,
      baustelle: (a.schichtInfo && a.schichtInfo.baustelle)
        || (a.besonderheit ? ("⭐ " + (a.besonderheitGrund || "Besonderheit")) : (a.zielAdresse || "—")),
      vorschlag: +a.betragVorschlag || 0,
      freigegeben: +a.betragFreigegeben || 0,
      differenz: diff, ohneVorschlag,
      notiz: (() => { const k = (a.revisionen || []).filter((r) => r && r.aktion === "freigabe_korrigiert").pop(); return k ? (a.bearbeitungNotiz ? a.bearbeitungNotiz + " · " : "") + "Korrektur " + euro(k.betragAlt) + " → " + euro(k.betragNeu) + ": " + (k.grund || "") : (a.bearbeitungNotiz || ""); })(),   // P063-F2 : le motif de la DERNIÈRE correction, pas seulement la note de l'ancienne Freigabe
      bearbeiter: ((a.revisionen || []).filter((r) => r && r.aktion === "freigabe_korrigiert").pop() || {}).akteur || a.bearbeiter || "",
      datum: (a.transaktion && a.transaktion.gesendetAm) || a.updatedAt || a.createdAt || null,
    });
  }
  return out.sort((x, y) => Math.abs(y.differenz) - Math.abs(x.differenz));
}

/** Consommation Kraftstoff agrégée pour UN Baustellenkasten (dossier chantier).
 *  Réunit les Anfragen GENEHMIGT liées à cette Baustelle par TROIS canaux, en
 *  union dédupliquée par a.id :
 *    1. schichtId `${weekTag}_${bi}_…`  (lien direct à une Schicht du bloc),
 *    2. nom de Baustelle (schichtInfo.baustelle ou zielAdresse) ∈ `namen`,
 *       ou A-Nr ∈ `anrs`,
 *    3. Tankbeleg attribué à ce Kasten (clé `${weekTag}|${bi}` dans
 *       `tankbelegZuordnung`) → belegId → transaktion → Anfrage.
 *  Retour : { km, liter, betrag, anfragen, hatLiter } — lecture seule.
 *  `verbrauch` (l/100 km) sert au repli litres quand l'Anfrage n'a pas de champ
 *  `liter` ; sans `liter` ni `verbrauch`, hatLiter=false (litres masqués). */
export function kraftstoffProBaustelle(fuelreq, {
  namen = [], anrs = [], weekTag = null, bi = null,
  tankbelegZuordnung = {}, verbrauch = null,
} = {}) {
  const S = fuelreq || {};
  const anfragen = Array.isArray(S.anfragen) ? S.anfragen : [];
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  // 04.09.2026 — la corbeille du Tankbeleg. Une pièce retirée ne compte plus
  // dans la somme d'un chantier, même si sa Zuordnung a survécu au geste : un
  // justificatif au Papierkorb n'est pas une dépense (voir
  // `repository.js#tankbelegDirektLoeschen`).
  const belegById = new Map((S.belege || []).filter((b) => !b.geloescht).map((b) => [b.id, b]));
  const anfById = new Map(anfragen.map((a) => [a.id, a]));

  const kastenKey = (weekTag != null && bi != null) ? `${weekTag}|${bi}` : null;
  const schichtPrefix = (weekTag != null && bi != null) ? `${weekTag}_${bi}_` : null;
  const namenSet = new Set((namen || []).map(normName).filter(Boolean));
  const anrSet = new Set((anrs || []).map((x) => clean(x)).filter(Boolean));

  // Anfragen dont un Tankbeleg est attribué à CE Kasten (lien définitif).
  const belegAnfrageIds = new Set();
  if (kastenKey) {
    for (const [belegId, z] of Object.entries(tankbelegZuordnung || {})) {
      if (!z || !zuordnungZiele(z).some((t) => t.baustelleKey === kastenKey)) continue;
      const b = belegById.get(belegId);
      const tx = b && txById.get(b.transaktionId);
      if (tx && anfById.has(tx.anfrageId)) belegAnfrageIds.add(tx.anfrageId);
    }
  }

  const passt = (a) => { if (kastenKey && freigabeZieleAusserhalb(a, [{ baustelleKey: kastenKey }]).length) return false;   // 27.10.2026 (Inhaber 3) : libérée pour d'autres chantiers, la demande ne pèse pas sur celui-ci
    if (schichtPrefix && String(a.schichtId || "").startsWith(schichtPrefix)) return true; if (weekTag != null && a.schichtId && !String(a.schichtId).startsWith(`${weekTag}_`)) return belegAnfrageIds.has(a.id);   // P083-F3 : une Anfrage de Schicht ne pèse que sur le Kasten de SA semaine (le canal Tankbeleg reste)
    if (namenSet.size) {
      if (namenSet.has(normName(a.schichtInfo && a.schichtInfo.baustelle))) return true;
      const ziel = normName(a.zielAdresse);
      if (ziel && [...namenSet].some((n) => n === ziel || ziel.includes(n) || n.includes(ziel))) return true;
    }
    if (anrSet.size && a.anr && anrSet.has(clean(a.anr))) return true;
    return belegAnfrageIds.has(a.id);
  };

  const treffer = anfragen.filter((a) => a && istGenehmigt(a.status) && passt(a));

  let kmZ = 0, literCt = 0, betragCt = 0; // agrégats entiers (pas de dérive flottante)
  let hatEchtLiter = false;
  for (const a of treffer) {
    const km = kmDerAnfrage(a);
    if (km != null) kmZ += Math.round(km * 10);
    betragCt += Math.round(betragDerAnfrage(a) * 100);
    let lit = null;
    if (a.liter != null) { lit = +a.liter || 0; hatEchtLiter = true; }
    else if (km != null && verbrauch > 0) lit = km * verbrauch / 100;
    if (lit != null) literCt += Math.round(lit * 100);
  }
  return {
    anfragen: treffer,
    km: kmZ / 10,
    liter: literCt / 100,
    betrag: betragCt / 100,
    hatLiter: hatEchtLiter || (verbrauch > 0 && kmZ > 0),
  };
}

// ============================================================
//  Wortlaut 18.07 (§111) — ZUORDNUNG des Tankbelege à une Baustelle PAR LE
//  KRAFTSTOFF-MANAGER (dans son Leitstand, plus seulement le LN-Manager) :
//    (a) MANUELLE — le Manager choisit la Baustelle ;
//    (b) AUTOMATIQUE — via la conso des « Mitarbeiter mit Auto » de chaque
//        Schicht : le trajet genehmigt du MA (schichtId → Baustelle du bloc,
//        ou zielAdresse/Baustelle du trajet) rattache le Tankbeleg au chantier.
//  Les Tankbelege des BESONDERE FAHRTEN non rattachables → pauschalisiert
//  (Kosten répartis sur TOUTES les Baustellen). Un Tankbeleg de Besondere
//  Fahrt reste manuellement zuordenbar (override).
//  La Zuordnung persiste dans le MÊME sidecar `state:tankbelegzuordnung`
//  (belegId → { baustelleKey `${weekTag}|${bi}`, baustelle, note }) que le
//  LN-Management et le Baustellenkasten — une seule source partagée.
// ============================================================

/** Baustellenkästen (cibles de Zuordnung) de plusieurs semaines. Même clé
 *  `${week.tag}|${bi}` que le Baustellenkasten legacy et le LN-Management, pour
 *  que Kraftstoff, LN et le dossier chantier partagent EXACTEMENT la même cible.
 *  Fonction pure — n'importe pas le module ln (découplage). */
export function baustellenkaesten(weeks) {
  const out = [];
  for (const week of weeks || []) {
    if (!week || !week.blocks) continue;
    week.blocks.forEach((b, bi) => {
      // n°116 : un Kasten dont TOUS les jours sont stornierts n'est plus une
      // cible de Zuordnung — storniert = storniert dans toute l'app.
      let hat = false;
      for (let d = 0; d < 7; d++) {
        const D = (b.days && b.days[d]) || {};
        if (niemandVorOrt(D.status)) continue;   // n°186 : Ausfall aussi
        if (tagGeplant(D)) { hat = true; break; }
      }
      if (!hat) return;
      out.push({
        key: `${week.tag}|${bi}`, weekTag: week.tag, bi,
        title: (b.titles && b.titles.find(Boolean)) || ("Baustelle " + (bi + 1)),
        addr: b.addr || "",
      });
    });
  }
  return out;
}

/** bi extrait de la clé `${weekTag}|${bi}` (weekTag peut contenir des tirets). */
function kastenBi(key) {
  const i = String(key || "").lastIndexOf("|");
  return i < 0 ? null : { weekTag: String(key).slice(0, i), bi: String(key).slice(i + 1) };
}

/** Une Anfrage matche-t-elle un Kasten par le NOM (titre ou adresse) ? Miroir du
 *  canal 2 de kraftstoffProBaustelle (namen = [title, addr]). */
function kastenNameMatch(a, k) {
  const namen = [normName(k.title), normName(k.addr)].filter(Boolean);
  if (!namen.length) return false;
  const kandidaten = [normName(a.zielAdresse), normName(a.schichtInfo && a.schichtInfo.baustelle)].filter(Boolean);
  return kandidaten.some((c) => namen.some((n) => c === n || c.includes(n) || n.includes(c)));
}

/** Zuordnung AUTOMATIQUE (Wortlaut 18.07 b) : la Baustelle proposée pour un
 *  Tankbeleg d'après le trajet genehmigt du MA — 1) schichtId → Kasten
 *  `${weekTag}|${bi}` (conso du Mitarbeiter mit Auto de la Schicht), 2) sinon
 *  zielAdresse/Baustelle ∈ titre ou adresse d'un Kasten. { key, baustelle } | null. */
export function tankbelegAutoBaustelle(anfrage, kaesten = []) {
  if (!anfrage) return null;
  const sid = String(anfrage.schichtId || "");
  if (sid) {
    for (const k of kaesten) {
      const p = kastenBi(k.key);
      if (p && p.weekTag && p.bi !== "" && sid.startsWith(`${p.weekTag}_${p.bi}_`))
        return { key: k.key, baustelle: k.title };
    }
  }
  for (const k of kaesten) if (kastenNameMatch(anfrage, k)) return { key: k.key, baustelle: k.title };
  return null;
}

/** Liste des Tankbelege côté KRAFTSTOFF-Manager avec leur statut de rattachement
 *  (Wortlaut 18.07 : « Statut de rattachement visible »). Prend les Anfragen
 *  GENEHMIGT jointes (avec `.beleg`). Statut effectif :
 *    · `manuell`  — Zuordnung explicite dans `zuordnung` (prime sur tout),
 *    · `auto`     — rattachable via le trajet (schichtId/nom) → Vorschlag,
 *    · `pauschal` — Besondere Fahrt non rattachable → Kosten pauschalisiert,
 *    · `offen`    — Schicht sans Kasten trouvé (à zuordnen manuellement). */
export function tankbelegeLeitstand({ anfragen = [], zuordnung = {}, kaesten = [] } = {}) {
  const out = [];
  for (const a of anfragen) {
    if (!a || !istGenehmigt(a.status) || !a.beleg) continue;
    const b = a.beleg;
    const z = (zuordnung || {})[b.id] || null;
    const auto = tankbelegAutoBaustelle(a, kaesten);
    let status, baustelleKey, baustelle;
    // R3.4 K3 : une proposition de la MACHINE (`automatisch`, pas encore
    // libérée) n'est pas « manuell zugeordnet » — personne n'a fait le geste.
    const zz = z && z.automatisch && !istZuordnungFreigegeben(z) ? [] : zuordnungZiele(z);
    const vorschlag = zz.length ? null : (zuordnungZiele(z)[0] || null);
    if (zz.length) { status = "manuell"; baustelleKey = zz[0].baustelleKey;
      baustelle = zz.length > 1 ? zz.map((t) => t.baustelle || t.baustelleKey).join(" + ") : (zz[0].baustelle || ""); }
    else if (auto) { status = "auto"; baustelleKey = auto.key; baustelle = auto.baustelle; }
    else if (vorschlag) { status = "auto"; baustelleKey = vorschlag.baustelleKey; baustelle = vorschlag.baustelle || ""; }
    else if (a.besonderheit) { status = "pauschal"; baustelleKey = null; baustelle = ""; }
    else { status = "offen"; baustelleKey = null; baustelle = ""; }
    out.push({
      belegId: b.id, anfrageId: a.id, maName: a.name || a.maId,
      besonderheit: !!a.besonderheit, schichtId: a.schichtId || null,
      betrag: betragDerAnfrage(a),
      belegBetrag: b.belegBetrag != null ? b.belegBetrag : null,
      betragGesendet: b.betragGesendet != null ? b.betragGesendet : null,
      dateiId: b.dateiId || null, dateien: (Array.isArray(b.dateien) && b.dateien.length ? b.dateien : [b.dateiId]).filter(Boolean), // regle ① : TOUS les Tankbelege restent visibles — le pluriel avec repli sur le singulier, idiome de datencenter/logic.js:331
      fahrt: a.besonderheit ? (a.besonderheitGrund || a.zielAdresse || "")
        : ((a.schichtInfo && a.schichtInfo.baustelle) || a.zielAdresse || ""),
      note: z ? (z.note || "") : "",
      // Wortlaut 24.07 : la Zuordnung affiche QUI l'a faite et QUAND.
      herkunft: herkunftText(z),
      autoKey: auto ? auto.key : (vorschlag ? vorschlag.baustelleKey : null), autoBaustelle: auto ? auto.baustelle : (vorschlag ? vorschlag.baustelle || "" : ""), ...(status === "auto" && auto && !(String(a.schichtId || "").startsWith(auto.key.replace("|", "_") + "_")) ? { ausZiel: true } : {}),   // A4 23.12 : rattaché par le but du trajet, pas par une Schicht
      datum: anfrageZeitpunkt(a),   // R3.4 K2 : le jour de la Schicht, pas celui du dépôt
      automatisch: status === "manuell" && !!z && (z.modus === "automatisch" || z.automatisch === true),   // R3.4 K3 : rangée sans geste humain (dépôt qui reprend les Baustellen de la demande) ; EXT-02b K3 : et la reconnaissance de la machine, une fois libérée — la source reste la machine
      status, baustelleKey, baustelle,
      createdAt: b.createdAt || a.createdAt || "",
    });
  }
  return out.sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt)));
}

/** Kosten PAUSCHALISÉS (Wortlaut 18.07) : Tankbelege des Besondere Fahrten
 *  GENEHMIGT NON rattachables (ni Schicht, ni nom/adresse de Baustelle, ni
 *  Zuordnung manuelle) → répartis à parts égales sur TOUS les Baustellenkästen.
 *  Un Tankbeleg de Besondere Fahrt zugeordnet manuellement en SORT (override).
 *  Opère sur le shape brut `fuelreq` ({ anfragen, transaktionen, belege }) —
 *  utilisable au Leitstand ET dans le Baustellenkasten legacy.
 *  Retour { belege, anzahlBelege, summe, anzahlBaustellen, proBaustelle }. */
export function pauschalKraftstoff(fuelreq, { kaesten = [], tankbelegZuordnung = {} } = {}) {
  const S = fuelreq || {};
  const anfragen = Array.isArray(S.anfragen) ? S.anfragen : [];
  const txByAnfrage = new Map((S.transaktionen || []).map((t) => [t.anfrageId, t]));
  // BUGS-947 S151-2 : un Beleg EFFACE gardait sa Zuordnung, et cette
  // Zuordnung sortait sa demande du pot pauschal — l argent d une piece qui
  // n existe plus manquait au chantier. Ce qui est efface ne compte plus,
  // ici comme partout ailleurs dans ce module.
  const belegByTx = new Map((S.belege || []).filter((b) => b && !b.geloescht)
    .map((b) => [b.transaktionId, b]));
  const Z = tankbelegZuordnung || {};
  const pool = [];
  for (const a of anfragen) {
    if (!a || !istGenehmigt(a.status) || !a.besonderheit) continue;
    const tx = txByAnfrage.get(a.id);
    const beleg = tx ? belegByTx.get(tx.id) : null;
    const belegId = beleg ? beleg.id : null;
    if (belegId && zuordnungZiele(Z[belegId]).length) continue; // zugeordnet (mono OU multi) → nicht pauschal
    if (tankbelegAutoBaustelle(a, kaesten)) continue;               // rattachable → pas pauschal
    pool.push({ anfrageId: a.id, belegId, maName: a.name || a.maId,
      betrag: betragDerAnfrage(a), fahrt: a.besonderheitGrund || a.zielAdresse || "" });
  }
  const summeCt = pool.reduce((s, t) => s + Math.round((+t.betrag || 0) * 100), 0);
  const n = (kaesten || []).length;
  return {
    belege: pool, anzahlBelege: pool.length, summe: summeCt / 100,
    anzahlBaustellen: n, proBaustelle: n > 0 ? Math.round(summeCt / n) / 100 : 0,
  };
}

// ============================================================
//  Prévision carburant hebdomadaire (P8, Wortlaut « prévisions »). Projette le
//  carburant d'une semaine à partir des Schichten « mit Auto » PLANIFIÉES ×
//  la consommation moyenne par Auto-Schicht observée sur les semaines déjà
//  calculées (state:fuelwk). Fonction pure, sans I/O ni géo (indicatif).
// ============================================================
export function fuelPrognose(data, fuelwk, weekTag) {
  const weeks = (data && data.weeks) || [];
  const week = weeks.find((w) => w && w.tag === weekTag) || null;
  const autoSchichten = week
    ? weekEinsaetze(week).filter((e) => e.auto && e.wirk && e.wirk.fuel).length
    : 0;
  // Base historique : Ø €/L par Auto-Schicht sur les autres semaines calculées.
  let sumEur = 0, sumL = 0, sumN = 0, basisWochen = 0;
  for (const [tag, rec] of Object.entries(fuelwk || {})) {
    if (tag === weekTag || !rec || !(rec.n > 0)) continue;
    sumEur += +rec.eur || 0; sumL += +rec.l || 0; sumN += rec.n; basisWochen++;
  }
  const eurProSchicht = sumN > 0 ? sumEur / sumN : null;
  const lProSchicht = sumN > 0 ? sumL / sumN : null;
  const ist = (fuelwk && fuelwk[weekTag]) || null; // semaine déjà calculée ?
  return {
    weekTag, autoSchichten, basisWochen, hatBasis: sumN > 0,
    prognoseEur: eurProSchicht != null ? Math.round(autoSchichten * eurProSchicht * 100) / 100 : null,
    prognoseL: lProSchicht != null ? Math.round(autoSchichten * lProSchicht * 10) / 10 : null,
    ist,
  };
}


// ============================================================
//  Wortlaut 23.07 (8) — KRAFTSTOFF-RÜCKZAHLUNG
//  L'argent DÉJÀ ENVOYÉ (dès « angenommen ») doit revenir quand le Schicht est
//  STORNIERT / AUSFALLSCHICHT, ou que le MA n'y est PAS ALLÉ (retiré du plan).
// ============================================================
export const RUECKZAHLUNG_GRUND = {
  storniert: "Schicht storniert",
  ausfall: "Ausfallschicht",
  nicht_erschienen: "nicht zur Schicht erschienen / aus dem Plan entfernt",
  // Bloc 17 : les CINQ cas de la mission — gelöscht et « non exécutée »
  // déclenchent aussi le remboursement.
  geloescht: "Schicht gelöscht",
  nicht_durchgefuehrt: "Schicht nicht durchgeführt",
};
// ------------------------------------------------------------
//  Test final 10.08 · S-078 — « AUSGEZAHLT » N'EST PAS LE STATUT DE
//  L'ARGENT QUI PART.
//
//  Cette liste s'appelait RZ_AUSGEZAHLT et valait
//  ["ausgezahlt","beleg_erhalten","abgeschlossen"]. Or `annehmen()` ne
//  écrit JAMAIS "ausgezahlt" : il pose "angenommen", et c'est LÀ que
//  l'argent quitte la maison — la transaction est créée, le Beleg naît
//  « fehlt », le Mitarbeiter reçoit « Gesendet: 42,50 € ». Le statut
//  "ausgezahlt" existe dans l'enum du serveur et personne ne l'écrit.
//
//  Conséquence mesurée : une Schicht passée en Storniert juste après
//  l'acceptation ne produisait AUCUN cas de remboursement — 0 sur
//  "angenommen", 1 sur "ausgezahlt". L'écran « GELD MUSS ZURÜCK »
//  affichait « Kein offener Fall — alles sauber » pendant que 42,50 €
//  d'avance dormaient chez quelqu'un qui n'irait nulle part. Le cas ne
//  réapparaissait qu'au dépôt du Tankbeleg, c'est-à-dire quand le
//  Mitarbeiter voulait bien.
//
//  Deux autres listes disent déjà « l'argent est engagé » —
//  GENEHMIGT_STATUS et la règle ⑦ du score de plausibilité — et TOUTES
//  LES DEUX contiennent "angenommen". Une même règle écrite à trois
//  endroits, fausse au seul qui rend l'argent : on lit désormais la
//  liste qui existe déjà, pour qu'elles ne puissent plus diverger.
// ------------------------------------------------------------

/** Le `schichtId` d'une Anfrage EST l'id d'un Einsatz : `<weekTag>_<bloc>_<jour>_<pers>`.
 *  On lit depuis la FIN — un tag de semaine peut contenir des « _ », les trois
 *  indices jamais. Trois endroits le décomposaient, dont un depuis le début :
 *  une seule lecture désormais, sinon elles divergent au premier tag exotique. */
export function schichtKoordinaten(schichtId) {
  const teile = String(schichtId || "").split("_");
  if (teile.length < 4) return null;
  const pi = +teile[teile.length - 1], d = +teile[teile.length - 2], bi = +teile[teile.length - 3];
  if (!Number.isInteger(d) || d < 0 || d > 6) return null;
  if (!Number.isInteger(bi) || bi < 0 || !Number.isInteger(pi) || pi < 0) return null;
  return { tag: teile.slice(0, teile.length - 3).join("_"), bi, d, pi };
}

// ------------------------------------------------------------
//  Test final 10.08 · S-078 — LA DEMANDE ENCORE OUVERTE, SUR UNE MISSION
//  QUI N'EXISTE PLUS.
//
//  Wortlaut (grand scénario n°8) : « Kraftstoff → demande ouverte
//  SIGNALÉE ». Et la notice du module le promet noir sur blanc : « Le
//  trajet devient sans objet. La demande est signalée, sans suppression
//  automatique » → file → décision.
//
//  L'app ne le faisait pas. La carte de décision affiche la Schicht telle
//  qu'elle était AU DÉPÔT (`schichtInfo`, un instantané figé) : chantier,
//  jour, horaire — jamais son état d'aujourd'hui. Le plan était pourtant
//  dans les props du composant parent, à un étage de là. Le gestionnaire
//  acceptait donc une avance pour un trajet annulé, et l'app se rattrapait
//  ensuite en réclamant l'argent : elle avait le remède, pas l'avertissement.
//
//  On ne supprime RIEN — la demande garde sa place dans la file et ses deux
//  boutons. On dit seulement ce qui a changé depuis, et le motif voyage
//  avec, parce qu'« annulée » et « tu n'es plus planifié dessus » n'appellent
//  pas la même décision.
// ------------------------------------------------------------
/** Les demandes ENCORE À DÉCIDER dont la Schicht n'a plus lieu.
 *  Même lecture du plan que `rueckzahlungsFaelle` — l'une regarde l'argent
 *  déjà parti, l'autre celui qu'on s'apprête à envoyer. */
export function gegenstandsloseAnfragen({ anfragen = [], weeks = [] } = {}) {
  const wkByTag = new Map((weeks || []).map((w) => [w.tag, w]));
  const out = [];
  for (const a of anfragen || []) {
    if (!a || a.status !== "eingereicht" || !a.schichtId) continue;
    const k = schichtKoordinaten(a.schichtId);
    if (!k) continue;
    const w = wkByTag.get(k.tag);
    if (!w) continue; // semaine hors fenêtre chargée : on ne juge pas à l'aveugle
    const b = w.blocks && w.blocks[k.bi];
    let grund = null;
    if (!b) grund = "geloescht";
    else {
      const status = clean(((b.days || [])[k.d] || {}).status || "");
      const pd = b.pers && b.pers[k.pi] && b.pers[k.pi].perDay && b.pers[k.pi].perDay[k.d];
      const nameJetzt = clean((pd && (pd.abgerechnet || pd.gemeldet)) || "");
      if (status === "Storniert") grund = "storniert";
      else if (status.startsWith("Ausfallschicht")) grund = "ausfall";
      else if (!nameJetzt || (clean(a.name) && nameJetzt.toLowerCase() !== clean(a.name).toLowerCase()))
        grund = "nicht_erschienen";
    }
    if (!grund) continue;
    out.push({ anfrage: a, grund, grundLabel: RUECKZAHLUNG_GRUND[grund] });
  }
  return out;
}

/** Index `anfrageId → {grund, grundLabel}` — ce que la carte de décision lit. */
export function gegenstandslosIndex(args) {
  return new Map(gegenstandsloseAnfragen(args).map((x) => [x.anfrage.id, x]));
}

/** Cas détectés automatiquement (pas encore angefordert).
 *  `durchfuehrungNicht` (Bloc 17, optionnel) : callback ({tag,bi,d,pi,name})
 *  → true si la Schicht est marquée « nicht durchgeführt » — le cas
 *  « non exécutée » de la mission. */
export function rueckzahlungsFaelle({ anfragen = [], weeks = [], rueckzahlungen = [], durchfuehrungNicht = null } = {}) {
  const schon = new Set((rueckzahlungen || []).filter((r) => r.status !== "storniert").map((r) => r.anfrageId));
  const wkByTag = new Map((weeks || []).map((w) => [w.tag, w]));
  const out = [];
  for (const a of anfragen || []) {
    if (!a || !a.schichtId || schon.has(a.id)) continue;
    if (!istGenehmigt(a.status)) continue; // l'argent est parti (dès « angenommen »)
    const k = schichtKoordinaten(a.schichtId);
    if (!k) continue;
    const { tag, bi, d, pi } = k;
    const w = wkByTag.get(tag);
    if (!w) continue; // semaine hors fenêtre chargée : on ne juge pas à l'aveugle
    const b = w.blocks && w.blocks[bi];
    let grund = null;
    if (!b) {
      // Bloc 17 : la semaine est là mais le Kasten a disparu — GELÖSCHT.
      grund = "geloescht";
    } else {
      const D = (b.days || [])[d];
      const status = clean((D && D.status) || "");
      const pd = b.pers && b.pers[pi] && b.pers[pi].perDay && b.pers[pi].perDay[d];
      const nameJetzt = clean((pd && (pd.abgerechnet || pd.gemeldet)) || "");
      if (status === "Storniert") grund = "storniert";
      else if (status.startsWith("Ausfallschicht")) grund = "ausfall";
      else if (!nameJetzt || (clean(a.name) && nameJetzt.toLowerCase() !== clean(a.name).toLowerCase()))
        grund = "nicht_erschienen";
      else if (durchfuehrungNicht && durchfuehrungNicht({ tag, bi, d, pi, name: nameJetzt }))
        grund = "nicht_durchgefuehrt"; // Bloc 17 : « non exécutée »
    }
    if (!grund) continue;
    const betrag = rueckforderungBetrag(a, a.beleg); // 27.10.2026 (défaut 1) : l'écart du Beleg est déjà au compte — on ne réclame que le reste
    if (!(betrag > 0)) continue;
    out.push({ anfrage: a, grund, grundLabel: RUECKZAHLUNG_GRUND[grund], betrag: Math.round(betrag * 100) / 100 });
  }
  return out.sort((x, y) => y.betrag - x.betrag);
}

// ============================================================
//  DÉCISION n°7 DE PROPRIETAIRE (05.09.2026, ENTSCHEIDUNGEN-26, A) — « Écart de
//  12,57 € sur un Beleg (S51) : GARDER LE KRAFTSTOFF-KONTO, L'AFFICHER AUSSI
//  DANS RÜCKZAHLUNGEN. »
//
//  LE RÉCIT (S51) : 100,00 € versés, 87,43 € justifiés au ticket, 12,57 €
//  d'écart. Le scénario veut lire cet écart dans l'écran Rückzahlungen, au
//  statut `offen`.
//
//  CE QUI ÉTAIT MESURÉ LE 05.09 (51.fix.json, `offen` ①) : l'app porte l'écart
//  sur l'AUTRE canal — une `bewegung` « korrektur » au Kraftstoff-Konto du
//  Mitarbeiter, datée, visible chez lui (MeineAnfragen) et chez le
//  gestionnaire (Salden). L'argent n'est donc PAS encaissé en silence ; il
//  n'apparaît simplement pas là où le scénario le cherche.
//  `rueckzahlungsFaelle` (juste au-dessus) ne détecte que les cas du PLAN
//  (Schicht storniert / Ausfall / homme non planifié) et réclame alors la
//  TOTALITÉ versée, jamais l'écart.
//
//  LE DANGER QUE CETTE FONCTION ÉVITE, ET C'EST TOUTE SA FORME. Câbler
//  `belegPruefen → rueckzahlungAnfordern` ferait exister la même dette DEUX
//  fois : `lohnabzugVorschlagen` lit déjà `schuldVon(bewegungen)`
//  (repository.js) et `rueckzahlungErledigen({ art: "mit Lohn aufgerechnet" })`
//  est un SECOND chemin vers la paie — l'homme serait retenu deux fois sur son
//  salaire pour un seul écart. Proprietaire a tranché « garder le Konto ET
//  l'afficher » : ces cas sont donc DÉRIVÉS, jamais écrits. Rien n'entre dans
//  `state:fuelreq.rueckzahlungen`, aucune porte neuve ne s'ouvre vers la paie,
//  et l'écran n'a pas de bouton qui réclamerait une seconde fois. Ce qui
//  change est ce qu'on VOIT.
//
//  LE STATUT SE LIT SUR LE COMPTE, PAS SUR UN DRAPEAU : tant que le
//  Kraftstoff-Konto de l'homme est débiteur, l'écart est `offen` ; quand la
//  retenue confirmée l'a remis à zéro (`lohnabzugBestaetigen`) ou qu'il a
//  rendu l'argent, il est `ausgeglichen`. Un statut stocké aurait pu mentir ;
//  celui-ci ne le peut pas.
// ============================================================
export const BELEGDIFFERENZ_GRUND = "Belegdifferenz";

/** La dette (positive) d'un homme à son Kraftstoff-Konto ; 0 s'il ne doit
 *  rien. Même lecture que `schuldVon` du dépôt — dérivée des bewegungen (§2.3),
 *  jamais un solde stocké. */
export function kontoSchuld(bewegungen, maId) {
  const s = saldoAus((bewegungen || []).filter((b) => b && b.maId === maId));
  return s < 0 ? rund2(-s) : 0;
}

/** Les écarts de Beleg portés au Kraftstoff-Konto, tels que l'écran
 *  Rückzahlungen doit les MONTRER (décision n°7). Dérivé, jamais stocké.
 *  `anfragen` = celles du Leitstand (le Beleg y est déjà joint). */
export function belegdifferenzFaelle({ anfragen = [], bewegungen = [], lohnabzuege = [] } = {}) {
  const out = [];
  for (const a of anfragen || []) {
    const b = a && a.beleg;
    if (!b || b.geloescht) continue;
    // La MÊME formule que `belegPruefen` : le montant déjà porté au compte si
    // le contrôle est passé, sinon l'écart du dépôt (`belegEinreichen` le
    // booke aussitôt). Seul un MANQUE compte — un Beleg plus élevé que
    // l'avance n'est pas une dette de l'homme.
    const verbucht = b.verbuchtDifferenz != null
      ? +b.verbuchtDifferenz
      : Math.min(belegDifferenz(b.belegBetrag, belegBasis(b)), 0);
    if (!(verbucht < 0)) continue;
    const schuld = kontoSchuld(bewegungen, a.maId);
    const abzug = (lohnabzuege || [])
      .filter((l) => l && l.maId === a.maId && !l.rueckzahlungId && l.status !== "abgelehnt" && l.status !== "storniert")
      .sort((x, y) => String(y.createdAt || "").localeCompare(String(x.createdAt || "")))[0] || null;
    out.push({
      anfrage: a, beleg: b,
      maId: a.maId || null, maName: a.name || a.maId || null,
      betrag: rund2(-verbucht), grund: BELEGDIFFERENZ_GRUND,
      // Les deux chiffres du scénario, côte à côte : sans eux « 12,57 € » ne
      // veut rien dire à celui qui lit.
      gesendet: b.betragGesendet == null ? null : rund2(b.betragGesendet),
      belegBetrag: b.belegBetrag == null ? null : rund2(b.belegBetrag),
      geprueft: b.status === "geprueft",
      status: betragVerborgen((bewegungen || []).filter((x) => x && x.maId === a.maId)) ? "verborgen" : schuld > 0 ? "offen" : "ausgeglichen",
      kontoSchuld: schuld,
      lohnabzugStatus: abzug ? abzug.status : null,
    });
  }
  return out.sort((x, y) => y.betrag - x.betrag);
}

// RELECTURE LOT C (23.10) : une fonction neuve se pose APRES la derniere
// ligne — rien, avant cette ligne, ne change de numero.

/** Ordre de Proprietaire, 23.10 (§0 bis point 7, A2) : « si un tankbeleg est
 *  doppel ca doit signaler ». `doppelBelege` (doppelbeleg.js) juge déjà DEUX
 *  Belege donnés — AUCUNE autorité neuve ici, cette fonction rassemble
 *  seulement les AUTRES Belege RÉELS à lui présenter : toute Anfrage de
 *  `anfragen` qui porte un Beleg, hors le Beleg lui-même (même id exclu,
 *  même s'il apparaît plusieurs fois — une carte ne se double jamais
 *  elle-même). Les plus sûrs d'abord (même tri que `doppelBelege`), pour
 *  que l'écran qui n'en montre qu'un montre le bon. */
export function doppelbelegSignale(beleg, anfragen) {
  if (!beleg) return [];
  const andere = (anfragen || [])
    .map((a) => a && a.beleg)
    .filter((b) => b && b.id !== beleg.id);
  return doppelBelege(beleg, andere);
}

/** ORDRE DE PROPRIETAIRE (23.10 05h05, §0 bis — CONSIGNES-SIM5.md, commit
 *  6acf3aacf) : « un montant DANS LA TOLERANCE se libère SEUL, HORS
 *  TOLERANCE il attend une main. » Base de comparaison (ses mots) :
 *  l'estimation (= `betragVorschlag`, déjà le km×verbrauch/100×prix
 *  calculé à l'écran de l'Anfrage) et le Tankgeld demandé OU versé.
 *  AUCUNE AUTORITE NEUVE : même tolérance que l'Alarmschwelle
 *  (`VERBRAUCH_SCHWELLE_STANDARD`, repository.js#verbrauchRegeln) — une
 *  seule valeur, lue par les deux usages, comme l'ordre l'exige.
 *  `freigabeKorrigieren` (repository.js) reste un écrit ATOMIQUE pur :
 *  cette décision vit à l'écran, AVANT l'appel, jamais dans le magasin.
 *
 *  RELECTURE LOT C (23.10, décisions déléguées) :
 *  ① SANS ESTIMATION, PAS DE LIBÉRATION AUTOMATIQUE — `betragVorschlag`
 *     absent ou ≤ 0 : aucune comparaison possible, le défaut est PRUDENT
 *     (une main), jamais permissif.
 *  ③ PLAFOND DE SÛRETÉ — le réglage sert aussi à l'Alarmschwelle (jusqu'à
 *     500 %) ; la libération automatique, elle, ne dépasse JAMAIS +100 %
 *     de l'estimation, quel que soit le réglage.
 *  ④ comparaison en CENTIMES ENTIERS (betragVorschlag/betragNeu) et en
 *     DIXIÈMES DE POINT entier (schwelleProzent, déjà arrondi ainsi par
 *     repository.js#verbrauchRegelnSpeichern) : aucune division flottante
 *     au bord, un produit de deux entiers comparé à un autre. */
export function korrekturBrauchtHand({ betragVorschlag, betragNeu, schwelleProzent, schwelleBereit = true }) {
  if (schwelleBereit === false) return true; // reglage pas encore charge (ou echec) : jamais 20% par defaut
  if (!(betragVorschlag > 0)) return true; // rien a comparer : le prudent est d exiger une main
  if (betragNeu == null || !Number.isFinite(+betragNeu)) return false;
  const schwelle = +schwelleProzent > 0 ? +schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD;
  const schwelleGedeckelt = Math.min(schwelle, 100); // plafond de sûreté (point ③)
  const vorschlagCent = Math.round(betragVorschlag * 100);
  const neuCent = Math.round(+betragNeu * 100);
  const abweichungCent = Math.abs(neuCent - vorschlagCent);
  const schwelleX10 = Math.round(schwelleGedeckelt * 10); // deja au dixieme (point ④)
  return abweichungCent * 1000 > schwelleX10 * vorschlagCent;
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 1) — CE QUE LE BELEG A DÉJÀ PORTÉ
//  AU COMPTE. Un Beleg plus petit que le versement pose sa différence au
//  Kraftstoff-Konto dès le dépôt (`tankbeleg_differenz`, puis les
//  `korrektur` de la Prüfung et du nachreichen) ; `verbuchtDifferenz` en est
//  la somme, toujours ≤ 0. Quand la Schicht tombe ensuite, l'argent à
//  réclamer n'est plus le versement entier mais le RESTE : versement +
//  verbuchtDifferenz. Une seule lecture pour la réclamation
//  (`rueckzahlungsFaelle`) et pour la dette (`vorschussFehlend`) — sinon
//  50 € reçus finissaient en −70 € au compte.
//  Un Beleg encore « fehlt » (ou absent) n'a rien porté : 0.
// ------------------------------------------------------------
export function verbuchteBelegDifferenz(beleg) {
  if (!beleg || beleg.status === "fehlt") return 0;
  const v = beleg.verbuchtDifferenz != null ? +beleg.verbuchtDifferenz
    : Math.min(belegDifferenz(beleg.belegBetrag, belegBasis(beleg)), 0);
  return Number.isFinite(v) && v < 0 ? rund2(v) : 0;
}

// ------------------------------------------------------------
//  27.10.2026 — ENTSCHEID DES INHABERS (3) : `freigegebenFuer` est TENU.
//  À la libération d'une demande qui sert plusieurs chantiers, le Kraftstoff-
//  Manager coche les Schichten servies (`LeitstandAnfragen`, `schichtId` =
//  `${weekTag}_${bi}_${tag}`) ; la liste était écrite et lue par personne.
//  Désormais un Tankbeleg de cette demande ne se rattache qu'à ces chantiers
//  (`${weekTag}|${bi}`), et la demande ne pèse que sur eux. Sans liste — une
//  demande d'un seul chantier, ou d'avant — rien n'est restreint. La même règle
//  est jugée côté serveur (migration 20261027100000).
// ------------------------------------------------------------
export function freigabeZieleAusserhalb(anfrage, ziele = []) {
  const frei = (anfrage && Array.isArray(anfrage.freigegebenFuer) ? anfrage.freigegebenFuer : [])
    .map((x) => clean(x)).filter(Boolean);
  if (!frei.length) return [];
  return (ziele || []).filter((z) => {
    const m = /^(.*)\|(\d+)$/.exec(String((z && z.baustelleKey) || ""));
    if (!m) return false;
    const praefix = `${m[1]}_${m[2]}_`;
    return !frei.some((f) => f.startsWith(praefix));
  });
}

/** La demande d'un Tankbeleg, par beleg → transaktion → anfrage ; `null` pour
 *  un Beleg du Postfach (sans transaction). */
export function anfrageDesBelegs(fuelreq, belegId) {
  const S = fuelreq || {};
  const b = (S.belege || []).find((x) => x && x.id === belegId);
  if (!b || !b.transaktionId) return null;
  const tx = (S.transaktionen || []).find((t) => t && t.id === b.transaktionId);
  return (tx && (S.anfragen || []).find((a) => a && a.id === tx.anfrageId)) || null;
}

/** Le refus d'une Zuordnung hors de la Freigabe, ou `null`. */
export function freigabeZielFehler(fuelreq, belegId, rec) {
  const aus = freigabeZieleAusserhalb(anfrageDesBelegs(fuelreq, belegId), zuordnungZiele(rec));
  if (!aus.length) return null;
  return "Dieser Tankbeleg ist nur für die freigegebenen Baustellen verwendbar — nicht für "
    + aus.map((z) => clean(z.baustelle) || z.baustelleKey).join(", ");
}

// ------------------------------------------------------------
//  27.10.2026 — UNE RÉCLAMATION, UNE RÈGLE (Inhaber-Entscheide Kraftstoff,
//  coordinateur : « celle dont la Lohn-Aufrechnung a besoin, et qu'elle soit
//  la seule »). Ce qu'une demande tombée réclame : le montant LIBÉRÉ — l'argent
//  envoyé ET la dette ancienne que la libération a compensée
//  (`aufrechnung`) —, moins l'écart du Beleg déjà porté au compte. C'est le
//  chiffre de la Rückzahlung, donc de sa ligne de paie (Entscheid 1) ; et c'est
//  désormais celui de « fehlendes Geld », qui ne réclamait que l'argent envoyé :
//  la dette compensée restait éteinte pour un trajet qui n'a pas eu lieu.
// ------------------------------------------------------------
export function rueckforderungBetrag(anfrage, beleg) {
  const a = anfrage || {};
  const basis = a.betragFreigegeben != null ? +a.betragFreigegeben : betragDerAnfrage(a);
  return rund2((Number.isFinite(basis) ? basis : 0) + verbuchteBelegDifferenz(beleg));
}

// ------------------------------------------------------------
//  27.10.2026 — FACHFRAGE ENTSCHIEDEN (coordinateur, « rechnerisch
//  eindeutig ») : la dette ancienne compensée à la libération (`aufrechnung`)
//  compte comme VERSÉE. Un Tankbeleg se compare donc au montant LIBÉRÉ
//  (`betragAusgezahlt`, posé à la libération et à sa correction), comme le
//  fait la Statistik — plus à l'argent liquide seul (`betragGesendet`, qui
//  reste ce qui a été envoyé, et ce que les textes disent « gesendet »).
//  Un Beleg d'avant n'a pas le champ : il retombe sur l'envoyé.
//  50 € libérés, 10 € compensés, 40 € envoyés, Beleg 40 € → 10 € dus.
// ------------------------------------------------------------
export function belegBasis(beleg) {
  const b = beleg || {};
  const v = b.betragAusgezahlt != null ? +b.betragAusgezahlt : +b.betragGesendet;
  return Number.isFinite(v) ? v : 0;
}

// ============================================================
//  27.10.2026 — ORDRE DU INHABER (R3.2, Doppel-Tankbeleg) : un vrai second
//  Beleg qui ressemble CERTAINEMENT à un Beleg déjà envoyé ne passe que par
//  un geste nommé, avec motif. Le droit porte un nom
//  (`kraftstoff.doppelbeleg_freigeben`, semé côté serveur pour les rôles qui
//  ont `kraftstoff.bearbeiten`) ; côté client il se lit comme le geste voisin
//  du même domaine, « fehlendes Geld » (`darfFehlendesGeldBuchen`) : le profil
//  Kraftstoff, le Master, ou un profil à qui le tableau des droits a ouvert
//  l'écriture du domaine Kraftstoff.
// ============================================================
export const DOPPELBELEG_RECHT = "kraftstoff.doppelbeleg_freigeben";
export function darfDoppelbelegFreigeben(rolle, schreibRechte = null) {   // W4 → hatRecht('kraftstoff.doppelbeleg_freigeben') : nach dem Merge von fix/w4-rechte rechtOderStandard('kraftstoff.doppelbeleg_freigeben', rolle, ["kraftstoff","master"]) (src/lib/rechteSpeicher.js)
  return darfFehlendesGeldBuchen(rolle, schreibRechte);
}

// ============================================================
//  AUDIT 05.11.2026 · LOT E7 · AUD-BACK-G6-013 — LE STATUT D'UNE ZUORDNUNG,
//  TOUJOURS DANS SA LISTE FERMÉE.
//  Prod : 7 lignes sur 15 de `kraftstoff_kv_eintraege` sans `status`. Le
//  dépôt du Mitarbeiter (`belegEinreichen`, repository.js « zuordnungAendern(
//  beleg.id, () => ({ ziele, note, modus, von, ts })) ») et les deux gestes du
//  LN-Management (`tankbelegZuordnen`, `tankbelegMehrfachZuordnen`) posaient
//  une attribution SANS statut ; seule la proposition de la machine
//  (`belegAutoZuordnen`) en portait un (« vorschlag »).
//  La liste fermée : « vorschlag » (proposée par la machine, ne compte nulle
//  part) et « freigegeben » (décidée par un humain, compte). Le statut posé
//  est EXACTEMENT ce que `istZuordnungFreigegeben` lisait déjà : un geste
//  humain (sans `automatisch`) vaut tout de suite → « freigegeben » ; une
//  proposition sans statut valide reste une proposition → « vorschlag ».
//  Aucun calcul ne change ; aucune ligne existante n'est réécrite.
// ============================================================
export const ZUORDNUNG_STATUS = Object.freeze(["vorschlag", "freigegeben"]);
/** L'attribution telle qu'elle s'écrit : `status` dans la liste fermée. `null`/`undefined` (retirer, ne rien écrire) passent tels quels. */
export function zuordnungMitStatus(rec) {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return rec;
  if (ZUORDNUNG_STATUS.includes(rec.status)) return rec;
  return { ...rec, status: istZuordnungFreigegeben(rec) ? "freigegeben" : "vorschlag" };
}

/** 05.11.2026 · LOT 10 — LA VERSION LUE D'UNE FREIGABE (garde CAS de
 *  `freigabeKorrigieren`). Drehbuch 02.12, cas-sitzung-b : une session qui a
 *  lu la carte AVANT la correction d'une autre ne doit pas écraser en
 *  silence. La version = le montant libéré ET le nombre de corrections déjà
 *  tracées : un montant revenu à l'identique (A → B → A) ne blanchit pas une
 *  lecture périmée. L'écran la prend quand il ouvre la révision ; la porte la
 *  recalcule sur le magasin et refuse si elles diffèrent. */
export function freigabeStand(a) {
  if (!a) return null;
  const betrag = a.betragFreigegeben == null ? "-" : String(rund2(a.betragFreigegeben));
  return betrag + "#" + (Array.isArray(a.revisionen) ? a.revisionen.length : 0);
}

// ============================================================
//  cs4n (09.11.2026, Proprietaire) — UNE ANFRAGE, PLUSIEURS JOURS.
//  Le MA choisit, parmi SES jours planifiés de la même Schicht, jusqu'à quel
//  jour la demande vaut ; une seule Anfrage couvre N trajets. Le Manager peut
//  n'en accorder qu'une partie (jours ou trajets) ; le montant suit.
//    fahrten            : [{ schichtId, datumIso, tagLabel, wege }] (écrit par le MA)
//    fahrtenFreigegeben : [{ schichtId, wege }]                     (Manager, protégé)
//  Une Anfrage ANCIENNE (sans `fahrten`) = 1 jour, 1 trajet : rien ne se perd.
// ============================================================
const wegeVon = (f) => (Number.isInteger(+f.wege) && +f.wege > 0 ? +f.wege : 1);

/** Les jours (trajets) demandés. Ancienne Anfrage → son seul jour, 1 trajet ;
 *  Besonderheit sans Schicht → []. */
export function fahrtenDerAnfrage(a) {
  if (!a) return [];
  if (Array.isArray(a.fahrten) && a.fahrten.length) {
    return a.fahrten.filter((f) => f && clean(f.schichtId))
      .map((f) => ({ ...f, schichtId: clean(f.schichtId), wege: wegeVon(f) }));
  }
  const sid = clean(a.schichtId);
  if (!sid) return [];
  const t = anfrageZeitpunkt(a);
  return [{ schichtId: sid, datumIso: t ? String(t).slice(0, 10) : null,
    tagLabel: (a.schichtInfo && a.schichtInfo.tagLabel) || null, wege: 1 }];
}

/** Les jours (trajets) accordés. Sans liste explicite : tout ce qui a été
 *  demandé si l'Anfrage est genehmigt, rien sinon. */
export function fahrtenFreigegebenDer(a) {
  if (!a || !istGenehmigt(a.status)) return [];   // une liste posée au DÉPÔT ne vaut rien tant que le Manager n'a pas accordé
  const verlangt = fahrtenDerAnfrage(a);
  if (Array.isArray(a.fahrtenFreigegeben)) {
    const nachId = new Map(verlangt.map((f) => [f.schichtId, f]));
    return a.fahrtenFreigegeben.filter((f) => f && nachId.has(clean(f.schichtId)))
      .map((f) => ({ ...nachId.get(clean(f.schichtId)), wege: wegeVon(f) }));
  }
  return verlangt;
}

/** Nombre total de trajets d'une liste de fahrten. */
export function wegeSumme(fahrten) {
  return (fahrten || []).reduce((s, f) => s + wegeVon(f || {}), 0);
}

/** Montant d'une liste de trajets : betragJeFahrt × Σwege, arrondi au centime. */
export function betragFuerFahrten(betragJeFahrt, fahrten) {
  if (betragJeFahrt == null || !Number.isFinite(+betragJeFahrt)) return null;
  return rund2(+betragJeFahrt * wegeSumme(fahrten));
}

const isoLokal = (d) => {
  if (!d) return null;
  if (typeof d === "string") return d.slice(0, 10);
  const t = d instanceof Date ? d : new Date(d);
  if (isNaN(t)) return null;
  const p = (n) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
};
// L'id d'une Schicht sans son jour : `${weekTag}_${bi}_${d}_${pi}` → `${weekTag}_${bi}_${pi}`.
const ohneTag = (sid) => {
  const t = String(sid || "").split("_");
  return t.length < 4 ? null : [...t.slice(0, -2), t[t.length - 1]].join("_");
};

/** Les jours planifiés de la MÊME Schicht (même semaine, même bloc, même
 *  poste) à partir du jour choisi, dans l'ordre — ce que le MA peut couvrir
 *  avec une seule Anfrage. `schichten` = sortie de useMeineSchichten. */
export function tageDerSchicht(schichten, gewaehlt) {
  const sid = gewaehlt && clean(gewaehlt.schichtId);
  const schluessel = ohneTag(sid);
  if (!schluessel) return gewaehlt ? [gewaehlt] : [];
  const ab = isoLokal(gewaehlt.datum) || "";
  const gesehen = new Set();
  return (schichten || [])
    .filter((s) => s && ohneTag(s.schichtId) === schluessel && (isoLokal(s.datum) || "") >= ab)
    .filter((s) => (gesehen.has(s.schichtId) ? false : gesehen.add(s.schichtId)))
    .sort((x, y) => String(isoLokal(x.datum)).localeCompare(String(isoLokal(y.datum))));
}

/** Les fahrten d'une Anfrage « du jour choisi jusqu'à `bisSchichtId` ».
 *  `wegeJe` : { schichtId → nombre de trajets } (1 par défaut). */
export function fahrtenBis(schichten, gewaehlt, bisSchichtId, wegeJe = {}) {
  const tage = tageDerSchicht(schichten, gewaehlt);
  const ende = tage.findIndex((s) => s.schichtId === bisSchichtId);
  const auswahl = ende >= 0 ? tage.slice(0, ende + 1) : tage.slice(0, 1);
  return auswahl.map((s) => ({ schichtId: s.schichtId, datumIso: isoLokal(s.datum),
    tagLabel: s.tag != null ? String(s.tag) : null, wege: wegeVon({ wege: wegeJe[s.schichtId] }) }));
}

/** Garde de la Freigabe partielle : chaque jour accordé doit avoir été
 *  demandé, et pas plus de trajets que demandés. Rend un message ou null. */
export function fahrtenFreigabeFehler(a, fahrtenFreigegeben) {
  if (fahrtenFreigegeben == null) return null;
  if (!Array.isArray(fahrtenFreigegeben)) return "Freigegebene Fahrten: ungültige Angabe.";
  // Ne rien accorder, c'est « ablehnen » (avec son motif) ; 0 € voulu = des jours, montant 0.
  if (!fahrtenFreigegeben.length) return "Mindestens eine Fahrt freigeben — sonst bitte ablehnen.";
  const nachId = new Map(fahrtenDerAnfrage(a).map((f) => [f.schichtId, f]));
  const gesehen = new Set();   // BA-05 F-04 (NON COUVERT n°12 de M2) : un jour n'est payé qu'une fois, comme au dépôt
  for (const f of fahrtenFreigegeben) {
    const v = f && nachId.get(clean(f.schichtId));
    if (!v) return "Freigegebene Fahrt gehört nicht zu dieser Anfrage.";
    if (gesehen.has(v.schichtId)) return "Freigegebene Fahrten: jeder Tag nur einmal.";
    gesehen.add(v.schichtId);
    const w = +f.wege;
    if (!Number.isInteger(w) || w < 1) return "Freigegebene Fahrten: Anzahl muss mindestens 1 sein.";
    if (w > v.wege) return "Mehr Fahrten freigegeben als beantragt.";
  }
  return null;
}

/** Plafond de trajets par jour (cs4n, tranché par B le 09.11 : aller-retour
 *  = 1 trajet ; au-delà de 4 par jour, c'est une Besonderheit à expliquer). */
export const WEGE_JE_TAG_MAX = 4;

/** Garde du DÉPÔT : `fahrten` facultatif ; s'il est là, chaque jour est un
 *  jour de la MÊME Schicht que `schichtId`, celui-ci en fait partie, pas de
 *  doublon, 1 à WEGE_JE_TAG_MAX trajets par jour. Rend un message ou null. */
export function fahrtenEinreichenFehler(a) {
  if (!a || a.fahrten == null) return null;
  if (!Array.isArray(a.fahrten) || !a.fahrten.length) return "Fahrten: ungültige Angabe.";
  const sid = clean(a.schichtId);
  if (!sid || a.besonderheit) return "Mehrere Fahrten gibt es nur für eine geplante Schicht.";
  const schluessel = ohneTag(sid);
  const gesehen = new Set();
  for (const f of a.fahrten) {
    const id = f && clean(f.schichtId);
    if (!id || ohneTag(id) !== schluessel) return "Fahrt gehört nicht zu dieser Schicht.";
    if (gesehen.has(id)) return "Ein Tag ist doppelt angegeben.";
    gesehen.add(id);
    const w = f.wege == null ? 1 : +f.wege;
    if (!Number.isInteger(w) || w < 1 || w > WEGE_JE_TAG_MAX)
      return `Fahrten pro Tag: 1 bis ${WEGE_JE_TAG_MAX}.`;
  }
  return gesehen.has(sid) ? null : "Der gewählte Tag fehlt in den Fahrten.";
}

/** « Mo 09.11., Di 10.11. · 3 Fahrten » — le texte que voit le MA (et le
 *  Manager) pour une période. null pour 1 jour à 1 trajet : l'affichage
 *  d'une Anfrage ancienne ne change pas. */
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export function fahrtenText(fahrten, { immer = false } = {}) {
  const f = (fahrten || []).filter(Boolean);
  const n = wegeSumme(f);
  if (!f.length || (n <= 1 && !immer)) return null;
  const tage = f.map((x) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x.datumIso || ""));
    if (!m) return "?";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12));
    return `${WT[d.getUTCDay()]} ${m[3]}.${m[2]}.${(+x.wege || 1) > 1 ? ` ×${+x.wege}` : ""}`;
  });
  return `${tage.join(", ")} · ${n} ${n === 1 ? "Fahrt" : "Fahrten"}`;
}

/** Le montant qui suit les trajets accordés (null si rien à proposer). */
export function betragFuerWahl(a, wahl) {
  const verlangt = fahrtenDerAnfrage(a);
  const n = verlangt.reduce((s, f) => s + (+wahl[f.schichtId] || 0), 0);
  if (a.betragJeFahrt != null && Number.isFinite(+a.betragJeFahrt)) return rund2(+a.betragJeFahrt * n);
  const gesamt = wegeSumme(verlangt);
  return a.betragVorschlag != null && gesamt > 0 ? rund2(+a.betragVorschlag * n / gesamt) : null;
}

// Audit métier 10.11.2026 (tank-fuhrpark m1) — une Schicht déjà couverte par une Anfrage vivante du même Mitarbeiter
// (Schicht principale, Baustelle servie ou jour d'une demande multi-jours). Rend l'Anfrage, ou null. Le manager reste
// la porte (« Schicht schon bezahlt », motif obligatoire) ; ceci n'est que l'avertissement à l'étape ①.
export function anfrageFuerSchicht(anfragen, schichtId) {
  if (!schichtId) return null;
  return (Array.isArray(anfragen) ? anfragen : []).find((a) => a && !["abgelehnt", "storniert", "verworfen", "zurueckgezogen"].includes(String(a.status || "").toLowerCase())
    && (a.schichtId === schichtId || (a.baustellen || []).some((b) => b && b.schichtId === schichtId)
      || (a.fahrten || []).some((f) => f && f.schichtId === schichtId))) || null;
}


// Audit métier 10.11.2026 (tank-fuhrpark m3) — la Notiz de Freigabe porte, pour le Verlauf, la trace du contrôle
// interne (« [Unterkunft-Prüfung: …] » devant, « · Trotz Hinweis (…): … » derrière). Le MA ne lit que la Notiz.
// On ne touche pas ce qui est stocké : seul l'affichage côté MA est filtré.
export function notizFuerMa(text) {
  let s = String(text == null ? "" : text);
  s = s.replace(/^\s*\[Unterkunft-Prüfung:[^\]]*\]\s*/, "");
  s = s.replace(/\s*·\s*Trotz Hinweis \([\s\S]*$/, "");
  return s.trim();
}

// Audit métier 10.11.2026 (tank-fuhrpark m5) — après une Freigabe PARTIELLE, la carte du Leitstand ne montrait que
// les jours demandés. Rend le texte des jours/trajets ACCORDÉS quand il diffère de la demande, sinon null.
export function fahrtenFreigabeAbweichung(a) {
  if (!a || !Array.isArray(a.fahrtenFreigegeben)) return null;
  const frei = fahrtenFreigegebenDer(a);
  if (!frei.length) return null;
  const t = fahrtenText(frei, { immer: true });
  return t && t !== fahrtenText(fahrtenDerAnfrage(a), { immer: true }) ? t : null;
}

/** Z1 N3 (13.12) : read_from["fix:ks_glocken_badge_1213"] = "an" — les deux cloches d'action du Kraftstoff comptent au badge
 *  (1er rappel Tankbeleg J+3 au MA ; « Tankbeleg eingereicht — bitte prüfen » au Kraftstoff-Manager). AUS : hier. */
export const KS_BADGE_SCHALTER = "fix:ks_glocken_badge_1213";
export function ksBadgeAn() { try { return (readFromKarteLeser() || {})[KS_BADGE_SCHALTER] === "an"; } catch { return false; } }
import { readFromKarte as readFromKarteLeser } from "../../lib/schalterKarte.js";   // Z1 N3 : import en bas (aucune ligne citée ne bouge)
