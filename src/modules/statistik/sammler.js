// ============================================================
//  LE COLLECTEUR DE COÛTS — tout ce qui sort de la caisse, réuni.
//
//  Wortlaut §20 : « le statistiker doit avoir en sa possession TOUT LES KOSTEN
//  (lohn egalement) qui remonte pour les chantier et sur cette base la
//  rentabilite par chantier se calcul tout seul ».
//  Question du 25.07 : « est ce que tout les kosten remonte vraiment chez le
//  statistiker ? » — réponse : non. Recensement de six domaines, 54 constats.
//
//  CE QUI MANQUAIT, ET CE QUE CE FICHIER RÉPARE :
//    · le MATÉRIEL sorti sur un chantier — l'inventaire porte des prix
//      (jusqu'à 3 200 € l'ATWS), la sortie est enregistrée, et rien ne les
//      reliait : un chantier qui vide le dépôt affichait la même marge qu'un
//      chantier qui n'a rien pris ;
//    · le matériel CASSÉ et le matériel JAMAIS RENDU — le seul écran qui
//      chiffrait une perte l'affichait dans un titre et l'oubliait ;
//    · le CARBURANT RÉEL — la rentabilité tournait sur une ESTIMATION
//      (km × consommation × prix) pendant que l'argent partait ailleurs ;
//    · les FORMATIONS — une Schulung a un champ `kosten` qui n'allait nulle part ;
//    · les PANNES et entretiens de véhicules — 120 à 2 450 € par événement,
//      enfermés dans le Fuhrpark.
//
//  COMMENT : des positions DÉRIVÉES, jamais recopiées. Chacune porte un id
//  stable et préfixé (`material:aus:<id>`) : elle se recalcule à chaque
//  lecture, ne peut pas se dédoubler, et se retrouve dans son domaine d'un
//  coup d'œil. Aucune écriture, aucune migration — la source reste maîtresse.
//
//  Chaque position porte sa `kategorie` : c'est donc le MODÈLE DE COÛTS réglé
//  par l'humain (Wortlaut 26-27) qui décide comment elle se répartit, pas ce
//  fichier.
// ============================================================
import { kostenAusKaution } from "./kostenQuellen1224.js"; import { clean } from "../../lib/format.js"; import { berlinTag, berlinTagPlus, dayDate, monatZahl } from "../../lib/dates.js"; import { schalterAn as leerSchalterAn } from "../../lib/schalterKarte.js";
import { artikelStand } from "../material/logic.js"; import { artikelPreis, STANDARD_WORT } from "../standardwerte/katalog.js"; import { standardJetzt } from "../standardwerte/jetzt.js";   // C2-EINSTELLEN W8
import { istGenehmigt, betragDerAnfrage, zuordnungZieleFreigegeben, anfrageZeitpunkt } from "../kraftstoff/logic.js";
import { kostenVollAn, materialNachtraege } from "./kostenVoll1224.js"; import { groessteResteCt, KFZ_BUSSGELD } from "./logic.js";   // ST-01 : la part d'un Tankbeleg multi-chantier
import { monateVon as unterkunftMonate, aufteilungJeBaustelle, sollKostenMonat } from "../unterkunft/logic.js"; export const LEERSTAND_EINE_REGEL_SCHALTER = "leerstand:eine_regel"; export function leerstandEineRegelAn() { try { return leerSchalterAn(LEERSTAND_EINE_REGEL_SCHALTER); } catch { return false; } }   // ST-14 : même clé que l'Übersicht (docs/schalter/leerstand-eine-regel.md)

const zahl = (x) => (x == null || x === "" || isNaN(+x) ? 0 : +x);
const r2 = (x) => Math.round((+x || 0) * 100) / 100;
const tag = (iso) => (iso ? (/^\d{4}-\d{2}-\d{2}$/.test(String(iso)) ? String(iso) : (berlinTag(iso) || String(iso).slice(0, 10))) : null);   // 27.10.2026 : le jour de BERLIN d'un instant (00:30 le 01.10 n'est pas septembre) ; une date sans heure reste la sienne

// ------------------------------------------------------------
//  MATÉRIEL — la consommation réelle d'un chantier
// ------------------------------------------------------------
/** Quantité rendue pour une sortie donnée, dans la limite de ce qui est sorti.
 *  On apparie par article + chantier : c'est la seule clé que porte une
 *  Rückgabe. Ce qui n'est jamais revenu reste à la charge du chantier. */
function rueckgabenJeSchluessel(bewegungen) {
  const zurueck = new Map();
  for (const b of bewegungen || []) {
    if (!b || b.typ !== "rueckgabe") continue;
    const k = `${b.artikelId}|${clean(b.baustelle).toLowerCase()}`;
    zurueck.set(k, (zurueck.get(k) || 0) + zahl(b.menge));
  }
  return zurueck;
}

/**
 * Le matériel devient un coût de trois façons, et une seule fois chacune :
 *   · CONSOMMÉ  — sorti sur un chantier et jamais revenu (ce qui revient est
 *     réutilisable, donc ce n'est pas une dépense) ;
 *   · CASSÉ     — rendu en `defekt` : la valeur est détruite ;
 *   · PERDU     — Rückgabe refusée / déclarée manquante.
 * Un article sans prix ne produit rien : mieux vaut zéro qu'un chiffre inventé.
 */
export function kostenAusMaterial(material = {}, { nurMitPreis = true } = {}) {
  const inventar = material.inventar || [];
  const bewegungen = material.bewegungen || [];
  const preisVon = new Map(inventar.map((a) => [a.id, zahl(a.preis)]));
  // 06.11.2026 (AUDIT-KOSTEN K05) : le prix FIGÉ sur le mouvement au changement de prix
  // (material/repository.js `preisEinfrieren`) fait foi ; sinon le prix actuel de l'article.
  const preisDer = (x) => { const f = zahl(x && x.preis); return f > 0 ? f : (preisVon.get(x && x.artikelId) || standardVon(x)); };
  // W8 (clé standardwerte:rechnen_1223) : un article sans prix compte avec le Standardwert, et la ligne le dit ; clé éteinte : 0, la règle d'hier
  const satz = standardJetzt(), artikel = satz ? new Map(inventar.map((a) => [a.id, a])) : null;
  const standardVon = (x) => (satz && x && artikel.has(x.artikelId) ? artikelPreis(artikel.get(x.artikelId), satz).preis : 0);
  const marke = (x) => (satz && !(zahl(x && x.preis) > 0) && !(preisVon.get(x && x.artikelId) > 0) ? ` · ${STANDARD_WORT}` : "");
  const nameVon = new Map(inventar.map((a) => [a.id, a.name || "Artikel"]));
  const zurueck = rueckgabenJeSchluessel(bewegungen), voll = kostenVollAn();
  const out = [];

  // ============================================================
  //  BUGS-947 · S192-4 — « LES PLUS ANCIENNES » ÉTAIT L'ORDRE DU TABLEAU.
  //
  //  La ligne ci-dessous dit « on impute d'abord les retours sur les sorties
  //  les plus anciennes », et la boucle parcourait `bewegungen` dans l'ORDRE
  //  DU TABLEAU. Tant que le magasin est écrit dans l'ordre chronologique,
  //  cela coïncide ; dès qu'un import, une correction ou une migration
  //  intercale une sortie, le retour s'impute sur la mauvaise — et le coût
  //  atterrit à une autre DATE, donc dans un autre MOIS et parfois sur un
  //  autre exercice. Les totaux restent justes, le calendrier non.
  //
  //  On trie par `ts`, sur une COPIE : l'appelant garde son tableau. Et par
  //  `localeCompare` d'une chaîne ISO, qui ordonne comme le temps sans
  //  construire une Date par élément.
  // ============================================================
  const nachZeit = [...bewegungen]
    .sort((a, b) => String(a && a.ts || "").localeCompare(String(b && b.ts || "")));

  for (const b of nachZeit) {
    if (!b || b.typ !== "ausgabe") continue;
    const preis = preisDer(b);
    if (nurMitPreis && !(preis > 0)) continue;
    const k = `${b.artikelId}|${clean(b.baustelle).toLowerCase()}`;
    const offen = zurueck.get(k) || 0;
    const menge = zahl(b.menge);
    // On impute d'abord les retours sur les sorties les plus anciennes.
    const verbraucht = Math.max(0, menge - Math.min(menge, offen));
    zurueck.set(k, Math.max(0, offen - menge));
    if (!(verbraucht > 0)) continue;
    out.push({
      id: "material:aus:" + b.id,
      kategorie: "material",
      bezeichnung: `${nameVon.get(b.artikelId) || "Material"} ×${verbraucht}${marke(b)}`,
      betrag: r2(verbraucht * preis),
      datum: tag(b.ts),
      baustelle: clean(b.baustelle) || null,
      quelle: "material_ausgabe", quelleId: b.id,
      erstelltRolle: "material", eigen: false, abgeleitet: true,
    });
  }

  // Le matériel rendu CASSÉ : la valeur part, même si la pièce revient.
  for (const b of bewegungen) {
    if (!b || b.typ !== "rueckgabe") continue;
    if (clean(b.zustand).toLowerCase() !== "defekt") continue; if (voll && b.quelle === "transfer") continue;   // kostenVoll1224.js : umgelagert, nicht zurück ; die Ausgabe auf der neuen Baustelle zählt schon
    const preis = preisDer(b);
    if (nurMitPreis && !(preis > 0)) continue;
    const menge = zahl(b.menge);
    if (!(menge > 0)) continue;
    out.push({
      id: "material:defekt:" + b.id,
      kategorie: "material",
      bezeichnung: `${nameVon.get(b.artikelId) || "Material"} ×${menge} — defekt zurück${marke(b)}`,
      betrag: r2(menge * preis),
      datum: tag(b.ts),
      baustelle: clean(b.baustelle) || null,
      quelle: "material_defekt", quelleId: b.id,
      erstelltRolle: "material", eigen: false, abgeleitet: true,
    });
  }

  // 27.10.2026 · AUDIT MATERIAL ① — UNE PIÈCE NON RENDUE NE COÛTE QU'UNE FOIS.
  // La sortie non rendue est déjà un coût, juste au-dessus ; le refus d'une
  // Rückgabe la recomptait (mesuré : 1 ATWS à 3 200 € → 6 400 €, et 3 200 €
  // restaient après son retour intact). Là où la SORTIE est connue, elle fait
  // seule foi ; le refus ne compte que pour une pièce dont aucune sortie n'est
  // enregistrée (reprise, import) — sinon cet euro-là disparaîtrait.
  const mitAusgabe = new Set(bewegungen.filter((b) => b && b.typ === "ausgabe").map((b) => `${b.artikelId}|${clean(b.baustelle).toLowerCase()}`));
  for (const r of material.rueckgaben || []) {
    if (!r || r.status !== "abgelehnt" || mitAusgabe.has(`${r.artikelId}|${clean(r.baustelle).toLowerCase()}`)) continue;
    const preis = preisDer(r);
    if (nurMitPreis && !(preis > 0)) continue;
    const menge = zahl(r.menge);
    if (!(menge > 0)) continue;
    out.push({ id: "material:verlust:" + r.id, kategorie: "material",
      bezeichnung: `${nameVon.get(r.artikelId) || "Material"} ×${menge} — Rückgabe abgelehnt`, betrag: r2(menge * preis),
      datum: tag(r.entschiedenAm || r.createdAt), baustelle: clean(r.baustelle) || null,
      quelle: "material_verlust", quelleId: r.id, erstelltRolle: "material", eigen: false, abgeleitet: true });
  }
  if (voll) out.push(...materialNachtraege(material, { preisDer, nameVon, marke, tag, nurMitPreis }));   // nachträglicher Verlust, Reparatur
  return out;
}

/** La valeur qui dort au dépôt — pas un coût, un CAPITAL. Elle ne doit peser
 *  sur aucun chantier ; elle sert au tableau de bord de la direction. */
export function lagerwert(material = {}) {
  const bew = material.bewegungen || [];
  return r2((material.inventar || []).reduce(
    (s, a) => s + artikelStand(a, bew).imLager * zahl(a.preis), 0));
}

// ------------------------------------------------------------
//  CARBURANT — l'argent réellement sorti, pas l'estimation
// ------------------------------------------------------------
/**
 * Jusqu'ici la rentabilité utilisait `fuelBy` : une estimation calculée depuis
 * les adresses (km × consommation × prix), et seulement si quelqu'un avait
 * lancé le calcul de la semaine. Pendant ce temps l'argent VRAIMENT versé —
 * les demandes acceptées — n'atteignait jamais le Statistiker.
 *
 * Ici, chaque demande acceptée rattachée à un chantier devient une position.
 * Les demandes SANS chantier (Besondere Fahrten) restent pauschales : elles
 * servent la maison, pas un chantier (Wortlaut §64).
 *
 * ------------------------------------------------------------
 *  05.09.2026 · BEFUND LNS-009 — LE TANKBELEG CONTRÔLÉ NE REDESCENDAIT
 *  JAMAIS AU CHANTIER.
 *
 *  Cet en-tête promet « l'argent réellement sorti, pas l'estimation » et la
 *  fonction lisait `betragDerAnfrage(a)` — c'est-à-dire l'AVANCE libérée.
 *  La chaîne du cahier §9 a été jouée en entier (Anfrage → Freigabe 100,00 €
 *  → Tankbeleg → Prüfung → Lohnabzug bestätigt) : NW01 n'a dépensé que
 *  75,00 € et a rendu 25,00 € par la Lohnart 2000, NW03 a dépensé 60,00 € et
 *  rendu 40,00 €. Les positions portaient quand même 100,00 € chacune —
 *  65,00 € facturés à deux chantiers et déjà rentrés en caisse.
 *
 *  DÉCISION DE PROPRIETAIRE (05.09, 22 h) : « quand un Beleg est contrôlé, c'est le
 *  montant CONTRÔLÉ (le Beleg accepté, plus ou moins la Belegdifferenz —
 *  décision 7) qui descend au chantier ; sans Beleg contrôlé, l'avance reste
 *  la valeur provisoire et le dit. »
 *
 *  `belegPruefen` FIXE ce montant (`belegBetrag` après Prüfung, statut
 *  `geprueft`) et rebooke l'écart au Kraftstoff-Konto de l'homme, d'où la
 *  retenue de paie : le chantier ne peut donc pas porter l'avance sans
 *  compter deux fois le même euro. Tant que le contrôle n'a pas eu lieu,
 *  l'avance reste la meilleure valeur connue — la position le dit
 *  (`vorlaeufig`, et son libellé).
 * ------------------------------------------------------------
 *  06.09.2026 · DÉCISION 33 — LE COÛT CORRIGÉ VA AU MOIS DU CONTRÔLE.
 *
 *  « Beleg carburant contrôlé après la clôture du mois de l'Anfrage
 *  (LNS-009) : le coût corrigé va au mois du contrôle. Un mois clos ne bouge
 *  jamais ; la position du mois clos garde l'avance, la différence contrôlée
 *  se date du jour de la Prüfung. »
 *  (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 33.)
 *
 *  CE QUE LA RÉPARATION DU 05.09 AU SOIR AVAIT LAISSÉ. Elle faisait descendre
 *  le montant CONTRÔLÉ à la place de l'avance — sur la MÊME position, donc à
 *  la MÊME date, celle de l'Anfrage. Le bon total, au mauvais mois : le
 *  Tankbeleg de septembre contrôlé le 03 octobre RÉÉCRIVAIT septembre. Or
 *  septembre est photographié (`monatsWache`, « ce montant est payé et il
 *  reste ») ; la rentabilité d'un mois clos se remettait donc à bouger à la
 *  lecture — exactement le défaut que la décision 3 a fermé pour les règles de
 *  Zuschlag, rejoué du côté des coûts.
 *
 *  DEUX MOUVEMENTS, DEUX JOURS, ET C'EST TOUT :
 *   ① l'AVANCE — l'argent réellement sorti le jour de l'Anfrage. Elle ne bouge
 *     plus jamais, quel que soit ce que le contrôle révèle ensuite ;
 *   ② la BELEGDIFFERENZ — une position À ELLE, nommée, datée du jour de la
 *     Prüfung (`geprueftAm`). Négative quand l'homme a moins dépensé que
 *     l'avance, positive quand il a mis de sa poche.
 *  La somme des deux est, au centime, le montant contrôlé d'avant. Ce qui
 *  change n'est pas le total du chantier : c'est le MOIS où la correction pèse.
 *
 *  06.09.2026 · DÉCISION 34 — LE CHANTIER PORTE LE NET, ET UNE SEULE FOIS.
 *
 *  « Coût carburant du chantier — brut ou net du remboursement de l'homme
 *  (S11) : NET. Le chantier porte l'argent réellement sorti ; la Belegdifferenz
 *  remboursée par l'homme diminue le coût du chantier, celle proposée au Lohn
 *  aussi une fois retenue. » (décision 34.)
 *
 *  LES DEUX CHEMINS DE RETOUR SONT UN SEUL EURO. L'écart constaté à la Prüfung
 *  est porté UNE fois, au Kraftstoff-Konto de l'homme
 *  (`kraftstoff/logic.js#belegdifferenzFaelle`, décision n°7) ; il se solde
 *  ensuite soit parce que l'homme rend l'argent, soit par une retenue de paie —
 *  jamais par les deux, et le module s'en garde expressément (« l'homme serait
 *  retenu deux fois sur son salaire pour un seul écart »). La position ② EST
 *  donc ce retour, quel que soit le chemin qu'il prend ; la retrancher une
 *  seconde fois quand la retenue est confirmée ferait porter au chantier un
 *  revenu qu'il n'a jamais eu. Le chantier est net, une fois.
 * ------------------------------------------------------------
 */
export function kostenAusKraftstoff(fuelreq = {}, { tankbelegZuordnung = {} } = {}) {
  const anfragen = fuelreq.anfragen || [];
  const belege = fuelreq.belege || [];
  const txById = new Map((fuelreq.transaktionen || []).map((t) => [t.id, t]));
  const out = [];

  // Les Belege d'une Anfrage, par le chemin que la maison connaît :
  // beleg → transaktion → anfrage.
  const belegeVonAnfrage = new Map();
  for (const b of belege) {
    if (!b || b.geloescht) continue;
    const tx = txById.get(b.transaktionId);
    if (!tx || !tx.anfrageId) continue;
    const liste = belegeVonAnfrage.get(tx.anfrageId) || [];
    liste.push(b);
    belegeVonAnfrage.set(tx.anfrageId, liste);
  }
  /** Le montant CONTRÔLÉ d'une Anfrage, ou `null` tant qu'il ne l'est pas
   *  entièrement : un seul Beleg encore en attente et le chiffre du chantier
   *  resterait un mélange d'avance et de justificatif. */
  const kontrollierterBetrag = (anfrageId) => {
    const liste = belegeVonAnfrage.get(anfrageId) || [];
    if (!liste.length) return null;
    if (!liste.every((b) => b.status === "geprueft" && b.belegBetrag != null)) return null;
    return r2(liste.reduce((s, b) => s + zahl(b.belegBetrag), 0));
  };
  /** LE JOUR DE LA PRÜFUNG — celui du DERNIER Beleg contrôlé, parce que c'est
   *  ce contrôle-là qui achève l'écart (`kontrollierterBetrag` n'existe qu'une
   *  fois tous les Belege passés). `belegPruefen` pose `geprueftAm` ; sans lui,
   *  on ne fabrique pas une date : la position retombe sur le jour de l'Anfrage,
   *  ce qui la laisse au moins visible au lieu de la faire disparaître d'un
   *  filtre de période. */
  const pruefTag = (anfrageId) => {
    const liste = belegeVonAnfrage.get(anfrageId) || [];
    const tage = liste.map((b) => tag(b.geprueftAm)).filter(Boolean).sort();
    return tage.length ? tage[tage.length - 1] : null;
  };

  // Un Tankbeleg attribué à un Kasten désigne le chantier de façon définitive :
  // c'est le lien le plus fort dont on dispose.
  const baustelleVonAnfrage = new Map();
  const zieleVonAnfrage = new Map();   // ST-01 : anfrageId → les Baustellen (≥ 2) d'un Beleg multi-cible
  for (const [belegId, z] of Object.entries(tankbelegZuordnung || {})) {
    // Wortlaut (34) : une attribution PROPOSÉE par la machine ne rattache
    // aucun euro à un chantier tant qu'un humain ne l'a pas libérée.
    const ziele = zuordnungZieleFreigegeben(z);
    if (!ziele.length) continue;
    const b = belege.find((x) => x.id === belegId);
    const tx = b && txById.get(b.transaktionId);
    if (!tx || !tx.anfrageId) continue;
    const name = clean(ziele[0].baustelle);
    if (name) baustelleVonAnfrage.set(tx.anfrageId, name);
    const namen = zielNamen(ziele);
    if (namen.length > 1) zieleVonAnfrage.set(tx.anfrageId, namen);
  }

  for (const a of anfragen) {
    if (!a || !istGenehmigt(a.status)) continue;
    // LNS-009 puis DÉCISIONS 33 et 34 (06.09) : l'avance est l'argent SORTI le
    // jour de l'Anfrage, et elle ne bouge plus jamais. Ce que le contrôle
    // établit ensuite est un SECOND mouvement, daté de son propre jour.
    const vorschuss = r2(betragDerAnfrage(a));
    const kontrolliert = kontrollierterBetrag(a.id);
    const differenz = kontrolliert == null ? null : r2(kontrolliert - vorschuss);
    const baustelle = baustelleVonAnfrage.get(a.id)
      || clean(a.schichtInfo && a.schichtInfo.baustelle) || null;
    const wer = `Kraftstoff ${a.name || ""}${baustelle ? " — " + baustelle : " — Besondere Fahrt"}`.trim();
    if (vorschuss > 0) out.push({
      id: "kraftstoff:anfrage:" + a.id,
      kategorie: "kraftstoff",
      bezeichnung: wer + (kontrolliert == null ? " (Vorschuss)" : ""),
      betrag: vorschuss,
      // Ce que la position PORTE, et d'où le chiffre vient — sans quoi
      // « 75,00 € » ne se distingue pas d'une avance de 75,00 €.
      vorlaeufig: kontrolliert == null,
      vorschuss,
      belegBetrag: kontrolliert,
      belegDifferenz: differenz,
      datum: tag(anfrageZeitpunkt(a)),   // R3.4 K2 : le jour de la SCHICHT (sinon du dépôt), jamais celui de l'envoi
      // Sans chantier identifié, la dépense est pauschale (Wortlaut §64).
      baustelle,
      // R3.4 S3 : le chantier est décidé À LA SOURCE (Zuordnung du Tankbeleg libérée, sinon la Schicht de la
      // demande) — la Kosten-Zuordnung le dit « automatisch zugeordnet » au lieu d'un « Vorschlag offen ».
      zuordnung: baustelle ? "automatisch" : null,
      anr: clean(a.anr) || null,
      quelle: "kraftstoff_anfrage", quelleId: a.id, fahrzeugId: a.fahrzeugId || null,   // EXT-01 (28.10) : Flottenkraftstoff sans chantier → réparti par jours du véhicule (fuhrpark/kostenAnteil.js)
      erstelltRolle: "kraftstoff", eigen: false, abgeleitet: true,
    });
    // DÉCISION 33 — LA CORRECTION EST UNE POSITION À ELLE, DATÉE DU CONTRÔLE.
    // Un écart NUL n'en fabrique aucune : une ligne à 0,00 € n'apprend rien et
    // encombrerait la file de contrôle du Statistiker.
    if (differenz != null && differenz !== 0) out.push({
      id: "kraftstoff:belegdifferenz:" + a.id,
      kategorie: "kraftstoff",
      bezeichnung: `Kraftstoff-Belegdifferenz ${a.name || ""}${baustelle ? " — " + baustelle : " — Besondere Fahrt"}`.trim(),
      betrag: differenz,
      vorlaeufig: false,
      vorschuss: null,
      belegBetrag: kontrolliert,
      belegDifferenz: differenz,
      // LE JOUR DU CONTRÔLE, jamais celui de l'Anfrage : c'est toute la
      // décision 33.
      datum: pruefTag(a.id) || tag(anfrageZeitpunkt(a)),
      baustelle,
      zuordnung: baustelle ? "automatisch" : null,   // R3.4 S3
      anr: clean(a.anr) || null,
      quelle: "kraftstoff_belegdifferenz", quelleId: a.id, fahrzeugId: a.fahrzeugId || null, folgt: "kraftstoff:anfrage:" + a.id, anteilMonat: (tag(anfrageZeitpunkt(a)) || "").slice(0, 7) || null,   // EXT-01 (28.10) : suit le véhicule de son Anfrage
      erstelltRolle: "kraftstoff", eigen: false, abgeleitet: true,
    });
  }
  // ST-01 (LAUF 4) : la Rückzahlung se calcule sur l'Anfrage ENTIÈRE (plafond, net), puis chaque
  // position d'une Anfrage multi-cible se partage entre ses Baustellen.
  const teilen = (p) => (p && zieleVonAnfrage.has(p.quelleId) ? aufZieleTeilen(p, zieleVonAnfrage.get(p.quelleId)) : [p]);
  return [...[...out, ...rueckzahlungsPositionen(fuelreq, out)].flatMap(teilen), ...postfachPositionen(fuelreq, tankbelegZuordnung)];   // 27.10.2026 : l'avance remboursée quitte le chantier (décision 34, le net) ; les Postfach-Belege libérés comptent (Inhaber 27.10, 2)
}

/** Les chantiers pour lesquels on connaît le carburant RÉEL. Pour eux,
 *  l'estimation hebdomadaire doit se taire — sinon la même essence serait
 *  comptée deux fois, une fois vraie et une fois devinée. */
export function baustellenMitEchtemKraftstoff(positionen = []) {
  return new Set(positionen
    .filter((p) => p && (p.quelle === "kraftstoff_anfrage" || p.quelle === "kraftstoff_postfach") && clean(p.baustelle))
    .map((p) => clean(p.baustelle)));
}

// ------------------------------------------------------------
//  VERWALTUNG — les formations, qui n'allaient nulle part
// ------------------------------------------------------------
export function kostenAusSchulungen(verwaltung = {}, { mitarbeiter = [] } = {}) {
  const nameVon = new Map((mitarbeiter || []).map((m) => [m.id, m.name]));
  return (verwaltung.schulungen || [])
    .filter((s) => s && zahl(s.kosten) > 0)
    .map((s) => ({
      id: "schulung:" + s.id,
      kategorie: "ausbildung",
      bezeichnung: `Schulung: ${clean(s.thema) || "—"}`
        + (nameVon.get(s.mitarbeiterId) ? ` (${nameVon.get(s.mitarbeiterId)})` : ""),
      betrag: r2(zahl(s.kosten)),
      datum: tag(s.datum || s.createdAt),
      baustelle: null,           // une formation profite à tous les chantiers suivants
      mitarbeiterId: s.mitarbeiterId || null,
      quelle: "schulung", quelleId: s.id,
      erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
    }));
}

// ------------------------------------------------------------
//  FUHRPARK — pannes, entretiens, contrôles techniques
// ------------------------------------------------------------
const EREIGNIS_LABEL = { panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV", bussgeld: "Bußgeld", sonstiges: "Ereignis" };

// VT10F-G4-002 (10.09.2026) — LE COÛT D'UNE PANNE COMPTAIT DEUX FOIS.
//
// `kostenAusEreignissen` dérive une position depuis `fuhrpark.ereignisse[].
// kosten` (posé par `panneStatusSetzen`, étape « geschätzt ») ; `hooks.js#
// kostenAusFuhrpark` en dérive une AUTRE, indépendamment, depuis
// `fuhrpark.kfzKosten[]` (posé par `kfzKostenSpeichern`, avec `ereignisId`
// qui relie EXPLICITEMENT la ligne à SON Ereignis). Ni l'une ni l'autre ne
// consultait le magasin de l'autre — la déduplication de `kostenAusFuhrpark`
// (`bereitsGebucht`) ne compare que les `versicherungen`, jamais les
// `ereignisse`. Même logique, étendue ici : un `ereignis` déjà FACTURÉ au
// ledger Kfz-Kosten (une entrée `kfzKosten` dont `ereignisId` le désigne) ne
// se compte plus une seconde fois via l'Ereignis lui-même.
export function kostenAusEreignissen(fuhrpark = {}) {
  const fz = new Map((fuhrpark.fahrzeuge || []).map((f) => [f.id, f]));
  const dejaImLedger = new Set((fuhrpark.kfzKosten || [])
    .map((k) => k && k.ereignisId).filter(Boolean));
  return (fuhrpark.ereignisse || [])
    .filter((e) => e && zahl(e.kosten) > 0 && !dejaImLedger.has(e.id))
    .map((e) => {
      const f = fz.get(e.fahrzeugId);
      const kfz = f ? `${f.kennzeichen || ""}${f.name ? " · " + f.name : ""}`.trim() : "";
      return {
        id: "ereignis:" + e.id,
        // 06.11.2026 · LAUF 4, F1-4 — même famille que la même dépense posée
        // au ledger (`hooks.js#kostenAusFuhrpark`, art « reparatur ») : une
        // panne réparée n'est pas un impôt. Le TÜV reste avec Steuer/Versicherung.
        ...(e.typ === "tuev" ? { kategorie: "steuern" } : { kategorie: "frei", kategorieFrei: e.typ === "bussgeld" ? KFZ_BUSSGELD : "Kfz-Reparatur" }),   // 24.12. : ein Bußgeld ist keine Reparatur
        bezeichnung: `${EREIGNIS_LABEL[e.typ] || "Ereignis"}${kfz ? " " + kfz : ""}`
          + (clean(e.beschreibung) ? ` — ${clean(e.beschreibung)}` : ""),
        betrag: r2(zahl(e.kosten)),
        datum: tag(e.datum),
        baustelle: null,          // un véhicule roule pour tous les chantiers
        fahrzeugId: e.fahrzeugId || null,
        quelle: "fuhrpark_ereignis", quelleId: e.id,
        erstelltRolle: "fuhrpark", eigen: false, abgeleitet: true,
        // 06.11.2026 · LAUF 4, K13 (audit-kosten) — une panne dont le cycle
        // n'est pas « erledigt » ne porte qu'une ESTIMATION : elle se dit
        // provisoire, comme l'avance de carburant non contrôlée (l.315). Un
        // Ereignis hors cycle (sans panneStatus) reste une dépense faite.
        vorlaeufig: !!e.panneStatus && e.panneStatus !== "erledigt",
      };
    });
}

// ------------------------------------------------------------
//  UNTERKUNFT — le loyer de chaque mois de vie du logement
//  (Wortlaut 45 : « les kosten dus aux unterkunft doivent remonter
//  également dans les kosten au niveau des statistiques »).
//  Le coût est l'ATTENDU mensuel (le loyer court, payé ou non) — le suivi
//  des paiements est un autre regard sur la même somme, jamais une
//  deuxième position. Un logement qui NOMME sa Baustelle part en direct
//  (règle du plus précis) ; sans chantier, le modèle décide.
// ------------------------------------------------------------
/** Les mois "YYYY-MM" d'une période, bornés à `bisMonat`. */
function monateImBereich(von, bis, bisMonat) {
  const ab = von ? String(von).slice(0, 7) : null;
  if (!ab || !bisMonat) return [];
  const ende = bis ? String(bis).slice(0, 7) : null;
  const stop = ende && ende < bisMonat ? ende : bisMonat;
  const out = [];
  let [j, m] = ab.split("-").map(Number);
  for (let i = 0; i < 240; i++) {
    const mm = `${j}-${String(m).padStart(2, "0")}`;
    if (mm > stop) break;
    out.push(mm);
    m++; if (m > 12) { m = 1; j++; }
  }
  return out;
}

// R3.4 S2 : import séparé, loin de la ligne 34 que le lot Kraftstoff touche.
import { naechteImMonat } from "../unterkunft/logic.js";

// ------------------------------------------------------------
//  28.10.2026 · R3.4 S2 — LE LOYER DE NOVEMBRE N'EXISTAIT PAS.
//  Test d'écran (Staging) : maison 600 €/Monat, versement de novembre saisi,
//  Andrei deux nuits sur ECRAN-TEST le 03.11 — et AUCUN euro d'Unterkunft
//  dans la Rentabilität 2026. `bisMonat` valait le mois COURANT (2026-10) :
//  un mois futur ne naissait jamais, même documenté. L'horizon s'étend
//  désormais au dernier mois qu'une Zuordnung (von/bis) ou un versement
//  touche — un mois futur entre seulement quand une donnée le nomme.
// ------------------------------------------------------------
export function unterkunftHorizont({ heute = new Date(), zuordnungen = [], zahlungen = [], unterkunft = null } = {}) {
  const d = heute instanceof Date ? heute : new Date(heute);
  let max = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const nimm = (x) => {
    const m = clean(x).slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(m) && m > max) max = m;
  };
  for (const z of zuordnungen || []) if (z) { nimm(z.von); nimm(z.bis); }
  // …et les Belegungen legacy, la forme qu'écrit « + einquartieren ».
  for (const u of (unterkunft && unterkunft.unterkuenfte) || [])
    for (const b of (u && u.belegungen) || []) if (b) { nimm(b.von); nimm(b.bis); }
  for (const z of zahlungen || []) if (z && zahl(z.betragIst) > 0) nimm(z.monat);
  return max;
}

export function kostenAusUnterkunft(unterkunft = {}, { bisMonat = null,
  unterkunftZuordnungen = [], unterkunftVertraege = [], unterkunftZahlungen = [] } = {}) {
  if (!bisMonat) return [];
  const out = [];
  const haeuser = (unterkunft.unterkuenfte || []).filter(Boolean);
  const bekannt = new Set(haeuser.map((u) => u.id));

  // ------------------------------------------------------------
  //  BUGS-947 · R1-20 — LES VERSEMENTS RÉELS N'ENTRAIENT PAS ICI.
  //  Ce fichier lisait `unterkunft`, les Zuordnungen et les Verträge, et
  //  JAMAIS la clé sœur `state:unterkunft_zahlungen` (§5D) : seul le module
  //  dokumentation la lisait. Un loyer encaissé sur un mois que ni contrat
  //  ni champ legacy ne chiffre valait donc 0 € dans la Statistik, alors
  //  que l'argent est sorti et que l'écran des impayés le voit.
  //
  //  CE QUI NE CHANGE PAS : le Soll reste l'autorité. « Le suivi des
  //  paiements est un autre regard sur la même somme, jamais une deuxième
  //  position » (règle du haut de ce bloc) : un mois DÉJÀ chiffré par son
  //  Soll n'en reçoit aucune. L'Ist ne parle que là où le Soll se taît.
  // ------------------------------------------------------------
  const istJeHaus = new Map();
  for (const z of unterkunftZahlungen || []) {
    if (!z || !z.unterkunftId || !z.monat) continue;
    const monat = String(z.monat).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(monat) || monat > bisMonat) continue;
    const ist = zahl(z.betragIst);
    if (!(ist > 0)) continue;
    if (!istJeHaus.has(z.unterkunftId)) istJeHaus.set(z.unterkunftId, new Map());
    const je = istJeHaus.get(z.unterkunftId);
    je.set(monat, r2((je.get(monat) || 0) + ist));
  }
  // AUDIT-KOSTEN F2-1 (Wortlaut 45) — la porte legacy `zahlungErfassen` écrit
  // `u.zahlungen[].betrag` (Pension sans contrat ni échéance) : même argent sorti,
  // même règle — il ne parle que là où le Soll se tait. Le mois que la clé sœur
  // tient déjà lui échappe (doublon, cf. unterkunft/logic.js offeneZahlungen).
  const neuGehalten = new Set((unterkunftZahlungen || []).filter((z) => z && z.unterkunftId && z.monat)
    .map((z) => z.unterkunftId + "|" + String(z.monat).slice(0, 7)));
  for (const u of haeuser) for (const z of u.zahlungen || []) {
    const monat = z && String(z.monat || "").slice(0, 7);
    if (!monat || !/^\d{4}-\d{2}$/.test(monat) || monat > bisMonat || !(zahl(z.betrag) > 0)) continue;
    if (neuGehalten.has(u.id + "|" + monat)) continue;
    if (!istJeHaus.has(u.id)) istJeHaus.set(u.id, new Map());
    const je = istJeHaus.get(u.id);
    je.set(monat, r2((je.get(monat) || 0) + zahl(z.betrag)));
  }

  /** Les positions d'UN mois pour UN logement, à partir d'un montant donné.
   *  `art` dit d'où vient le montant : "soll" (le loyer dû, l'autorité) ou
   *  "ist" (le versement réel, pour un mois sans Soll — R1-20). */
  const monatsPositionen = (u, vertraege, monat, betrag, art) => {
    const name = clean(u.name) || "—";
    const vorsatz = art === "ist" ? "unterkunft:ist:" : "unterkunft:";
    const zusatz = art === "ist" ? " (bezahlt)" : "";
    // Konzept 07.08 §14 : des Zuordnungen actives ce mois-ci ? Le coût
    // s'éclate PAR BAUSTELLE (part stable par zuordnungId), et le
    // Leerstand reste une position VISIBLE, jamais répartie en douce.
    // R3.4 S2 (28.10.2026) : la part de chaque Baustelle suit ses NUITS-
    // PLACES du mois (têtes × nuits), plus le seul nombre de têtes — deux
    // nuits sur ECRAN-TEST ne pèsent pas autant qu'un mois plein ailleurs.
    // La part utilisée (nuits-places ÷ capacité × nuits du mois) ne change pas.
    const teilung = aufteilungJeBaustelle({ unterkunft: u, methode: "naechte",
      zuordnungen: unterkunftZuordnungen, monat, vertraege, kosten: betrag });
    if (teilung.teile.length) {
      for (const t of teilung.teile) {
        if (!(t.betrag > 0)) continue;
        out.push({
          id: `${vorsatz}zuordnung:${t.zuordnungId}:${monat}`,
          kategorie: "unterkunft",
          bezeichnung: `Unterkunft ${name} · ${monatZahl(monat)} (${clean(t.baustelle)})${zusatz}`,
          betrag: t.betrag,
          datum: monat + "-01", monatsposten: true,
          baustelle: clean(t.baustelle) || null, zuordnung: clean(t.baustelle) ? "automatisch" : null,   // R34 S3 : la Zuordnung nomme la Baustelle
          quelle: "unterkunft", quelleId: u.id,
          erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
        });
      }
      if (teilung.leerstand.betrag > 0)
        out.push({
          id: `${vorsatz}leerstand:${u.id}:${monat}`,
          kategorie: "unterkunft",
          bezeichnung: `Leerstand ${name} · ${monatZahl(monat)}${zusatz}`,
          betrag: teilung.leerstand.betrag,
          datum: monat + "-01", monatsposten: true,
          // Konzept Statistik §B.4 : le Leerstand se CLASSE (Gemeinkosten),
          // il ne se répartit pas en douce sur les chantiers — et depuis la
          // revue 07.08, « nicht umgelegt » reste un chiffre VISIBLE du
          // résultat, jamais évaporé.
          baustelle: null, leerstand: true, wirkung: "nicht_umlegen",
          quelle: "unterkunft", quelleId: u.id,
          erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
        });
      return;
    }
    // ------------------------------------------------------------
    //  28.10.2026 · R3.4 S2 — LES NUITS D'ANDREI ÉTAIENT DES BELEGUNGEN.
    //  « + einquartieren » / « Haus zuordnen » n'écrivent qu'une Belegung
    //  legacy {maId, name, von, bis} sur la maison, SANS Baustelle (lot
    //  Écran-Fixes, 28.10). Le mois partait donc ENTIER sur le chantier de la
    //  fiche (ou en pauschal). Désormais, un mois qui porte des Belegungen se
    //  partage comme le §13 le dit pour les Zuordnungen : chaque Belegung
    //  prend ses NUITS-PLACES (nuits ÷ (places × nuits du mois)), le reste est
    //  Leerstand, VISIBLE et non réparti. La Baustelle de chaque Belegung se
    //  déduit des Schichten de la personne dans la période
    //  (`unterkunftBelegungenAufloesen`, au calcul de la Rentabilität) ; à
    //  défaut, celle de la fiche ; à défaut, le modèle décide.
    //  Sans capacité connue, les Belegungen se partagent le loyer entier.
    // ------------------------------------------------------------
    const monatsBelegungen = ((u && u.belegungen) || [])
      .map((b) => ({ b, n: b ? naechteImMonat(b.von, b.bis, monat) : 0 })).filter((x) => x.n > 0);
    if (monatsBelegungen.length) {
      const kap = zahl(u.plaetze);
      const nMonat = naechteImMonat(`${monat}-01`, null, monat) || 30;
      const summeN = monatsBelegungen.reduce((a, x) => a + x.n, 0);
      const nenner = kap > 0 ? Math.max(kap * nMonat, summeN) : summeN;
      const gesamtCt = Math.round(zahl(betrag) * 100);
      let kumN = 0, verteiltCt = 0;
      const tageMonat = String(nMonat).padStart(2, "0");
      for (const { b, n } of monatsBelegungen) {
        const vorher = Math.round(gesamtCt * kumN / nenner);
        kumN += n;
        const teilCt = Math.round(gesamtCt * kumN / nenner) - vorher;
        verteiltCt += teilCt;
        if (!(teilCt > 0)) continue;
        const von = clean(b.von).slice(0, 10), bis = clean(b.bis).slice(0, 10);
        out.push({
          id: `${vorsatz}belegung:${clean(b.id) || clean(b.maId) || clean(b.name)}:${monat}`,
          kategorie: "unterkunft",
          bezeichnung: `Unterkunft ${name} · ${monatZahl(monat)} · ${n} ${n === 1 ? "Nacht" : "Nächte"}${zusatz}`,
          betrag: teilCt / 100,
          datum: monat + "-01", monatsposten: true,
          baustelle: clean(u.baustelle) || null,
          belegung: { maId: clean(b.maId) || null, name: clean(b.name) || null, naechte: n,
            von: von && von > `${monat}-01` ? von : `${monat}-01`,
            bis: bis && bis < `${monat}-${tageMonat}` ? bis : `${monat}-${tageMonat}` },
          quelle: "unterkunft", quelleId: u.id,
          erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
        });
      }
      const leerCt = gesamtCt - verteiltCt;
      if (leerCt > 0)
        out.push({
          id: `${vorsatz}leerstand:${u.id}:${monat}`,
          kategorie: "unterkunft",
          bezeichnung: `Leerstand ${name} · ${monatZahl(monat)}${zusatz}`,
          betrag: leerCt / 100,
          datum: monat + "-01", monatsposten: true,
          baustelle: null, leerstand: true, wirkung: "nicht_umlegen",
          quelle: "unterkunft", quelleId: u.id,
          erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
        });
      return;
    }
    const eineRegel = leerstandEineRegelAn();   // ST-14 · EIN : Leerstand, comme l'Übersicht ; AUS : sans Zuordnung ni Belegung, le regard historique — une position par mois,
    // rattachée au chantier NOMMÉ par le logement (règle du plus précis).
    // 04.11.2026 · AUD-D17-009 — L'ÉCART EST DIT, LE MONTANT NE BOUGE PAS.
    // L'Übersicht chiffre cette maison 100 % Leerstand (`aufteilungJeBaustelle`,
    // `leerstand.anteil = 1`) ; ici le Wortlaut 45 (« Zuordnung au chantier de
    // rattachement ») garde la main. `leerstandLautUebersicht` le nomme sur la
    // position ; la règle unique (simulation vs Wortlaut 45) est une
    // proposition à part (branche audit/vorschlag-g4a-leerstand).
    out.push({
      id: `${vorsatz}${u.id}:${monat}`,
      kategorie: "unterkunft",
      bezeichnung: `${eineRegel ? "Leerstand" : "Unterkunft"} ${name} · ${monatZahl(monat)}${zusatz}`,
      betrag: r2(eineRegel ? teilung.leerstand.betrag : betrag),
      datum: monat + "-01", monatsposten: true,   // 27.10.2026 R3.3 E2 (3) : tageweise anteilig
      baustelle: eineRegel ? null : (clean(u.baustelle) || null), ...(eineRegel ? { leerstand: true, wirkung: "nicht_umlegen", heimatBaustelle: clean(u.baustelle) || null } : {}),   // id inchangée : une Kosten-Zuordnung déjà prise garde son effet
      ...(eineRegel ? {} : { leerstandLautUebersicht: teilung.leerstand.anteil === 1 }),
      quelle: "unterkunft", quelleId: u.id,
      erstelltRolle: "verwaltung", eigen: false, abgeleitet: true,
    });
  };

  const fuerHaus = (u) => {
    const vertraege = (unterkunftVertraege || []).filter((v) => v && v.unterkunftId === u.id);
    const ist = istJeHaus.get(u.id) || new Map();
    // Les mois de vie : le regard legacy (vertragsBeginn/Belegungen/Zahlungen)
    // UNION les mois couverts par un Vertrag de la clé sœur (Konzept 07.08).
    // n°253 : les mois de vie se bornaient au `vertragsEnde` de la FICHE
    // pendant que la ligne suivante chiffrait au CONTRAT. Même autorité.
    const monate = new Set(unterkunftMonate(u, bisMonat, vertraege));
    for (const v of vertraege)
      for (const mm of monateImBereich(v.von, v.bis, bisMonat)) monate.add(mm);
    // R1-20 : un mois qu'une échéance RÉELLE touche est un mois de vie.
    for (const mm of ist.keys()) monate.add(mm);
    for (const monat of [...monate].sort()) {
      const soll = sollKostenMonat(u, vertraege, monat);
      if (soll > 0) { monatsPositionen(u, vertraege, monat, soll, "soll"); continue; }
      const bezahlt = ist.get(monat) || 0;
      if (bezahlt > 0) monatsPositionen(u, vertraege, monat, bezahlt, "ist");
    }
  };

  for (const u of haeuser) fuerHaus(u);

  // ------------------------------------------------------------
  //  BUGS-947 · R1-16 — LA MAISON SUPPRIMÉE EMPORTAIT SON PASSÉ.
  //
  //  `unterkunftRepository.loeschen` sort la FICHE du parc et garde
  //  délibérément les contrats et les échéances (n°125 (c) : « ce qui a été
  //  engagé ne cesse pas de l'avoir été »). Mais cette fonction ne bouclait
  //  que sur les fiches EXISTANTES : le loyer des mois passés de ce
  //  logement disparaissait des coûts, et la marge de chantiers clos
  //  changeait après coup. Un chiffre d'hier ne bouge pas parce qu'on
  //  range une adresse aujourd'hui.
  //
  //  Le soft-delete était l'autre voie ; il ferait réapparaître la maison
  //  dans tous les écrans du parc, donc hors de ce lot. On calcule donc le
  //  coût DEPUIS LES CONTRATS, ce que la règle du n°100 dit déjà : « der
  //  Vertrag macht den Preis ». La fiche manque, l'engagement reste.
  // ------------------------------------------------------------
  const verwaist = new Map();
  for (const v of unterkunftVertraege || []) {
    if (!v || !v.unterkunftId || bekannt.has(v.unterkunftId)) continue;
    if (!verwaist.has(v.unterkunftId))
      verwaist.set(v.unterkunftId, clean(v.partner) || "");
    else if (!verwaist.get(v.unterkunftId)) verwaist.set(v.unterkunftId, clean(v.partner) || "");
  }
  for (const uid of istJeHaus.keys())
    if (!bekannt.has(uid) && !verwaist.has(uid)) verwaist.set(uid, "");
  for (const [uid, partner] of verwaist) {
    // La fiche n'existe plus : un mandataire qui ne porte que l'id et un nom
    // qui DIT la suppression. Sans `belegungen`, `zahlungen` legacy ni
    // `vertragsBeginn`, `monateVon` rend [] — seuls les mois du contrat et
    // ceux d'une échéance réelle comptent, et c'est exactement le périmètre.
    fuerHaus({ id: uid, name: partner ? `gelöscht · ${partner}` : "gelöschte Unterkunft",
      baustelle: "", belegungen: [], zahlungen: [] });
  }

  return out;
}

// ------------------------------------------------------------
//  R3.4 S2 — LA BAUSTELLE D'UNE BELEGUNG, LUE DANS LES SCHICHTEN.
//  Une position `belegung` (ci-dessus) se partage entre les Baustellen où la
//  personne a travaillé pendant sa Belegung, au prorata de ses Schichten ;
//  la position garde son Baustelle de repli quand aucune Schicht ne la nomme.
//  La part trouvée est `zuordnung: "automatisch"` : la source l'a fixée.
//  Pur : l'appelant passe les Einsätze (buildGeld().all).
// ------------------------------------------------------------
const einsatzTag = (d) => {
  if (typeof d === "string") return d.slice(0, 10);
  const x = d instanceof Date ? d : null;
  return x && !isNaN(x) ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}` : "";
};
// PERF 03.11.2026 (audit : connexion Statistiker 12,1 s, 8 s de long tasks).
// Chaque Belegung parcourait TOUS les Einsätze, et la Statistik le refait par
// période (le Cockpit : 12 semaines). L'index range une fois par appel les
// Einsätze qui comptent, par `maId` et par nom (minuscules), dans leur ordre ;
// `wer` reste la même règle : le maId égal, ou — Einsatz sans maId, ou
// Belegung sans maId — le nom égal. Banc : src/__tests__/perf-0311/statistik-cockpit.test.js
function einsatzIndex(einsaetze) {
  const maId = new Map(), name = new Map();
  for (const e of einsaetze || []) {
    if (!e || (e.wirk && e.wirk.zaehlt === false)) continue;
    let tag;
    const x = { maId: clean(e.maId), bs: clean(e.baustelle),
      tag: () => (tag !== undefined ? tag : (tag = einsatzTag(e.date || (e.monday ? dayDate(e.monday, e.tag) : null)))) };
    const n = clean(e.name).toLowerCase();
    if (x.maId) { if (!maId.has(x.maId)) maId.set(x.maId, []); maId.get(x.maId).push(x); }
    if (n) { if (!name.has(n)) name.set(n, []); name.get(n).push(x); }
  }
  return { maId, name };
}
export function unterkunftBelegungenAufloesen(positionen = [], einsaetze = []) {
  const out = [];
  let idx = null;
  for (const kp of positionen || []) {
    const b = kp && kp.belegung;
    if (!b) { out.push(kp); continue; }
    const name = clean(b.name).toLowerCase();
    const je = new Map();
    // PERF 03.11.2026 : la même règle qu'avant (« wer »), lue dans l'index par
    // personne au lieu de tous les Einsätze à chaque Belegung — voir `einsatzIndex`.
    if (!idx) idx = einsatzIndex(einsaetze);
    const kandidaten = b.maId
      ? [...(idx.maId.get(b.maId) || []), ...(name ? (idx.name.get(name) || []).filter((x) => !x.maId) : [])]
      : (name ? idx.name.get(name) || [] : []);
    for (const x of kandidaten) {
      const t = x.tag();   // R34 S3 : aussi allEinsaetze (écran Zuordnung)
      if (!t || t < b.von || t > b.bis) continue;
      const bs = x.bs;
      if (!bs || bs === "—") continue;
      je.set(bs, (je.get(bs) || 0) + 1);
    }
    if (!je.size) { out.push(kp); continue; }
    const ziele = [...je.keys()].sort();
    const gesamt = ziele.reduce((a, k) => a + je.get(k), 0);
    const gesamtCt = Math.round(zahl(kp.betrag) * 100);
    let kum = 0;
    for (const bs of ziele) {
      const vorher = Math.round(gesamtCt * kum / gesamt);
      kum += je.get(bs);
      const teilCt = Math.round(gesamtCt * kum / gesamt) - vorher;
      out.push({ ...kp, id: ziele.length > 1 ? `${kp.id}:${bs}` : kp.id, betrag: teilCt / 100,
        baustelle: bs, zuordnung: "automatisch",
        bezeichnung: `${kp.bezeichnung} (${bs})` });
    }
  }
  return out;
}

// ------------------------------------------------------------
//  TOUT, D'UN COUP
// ------------------------------------------------------------
/** Les positions dérivées de tous les domaines. `quellen` = les états bruts
 *  déjà chargés par le hook — aucune I/O ici. */
export function abgeleiteteKosten({ material, fuelreq, verwaltung, fuhrpark,
  unterkunft, bisMonat = null, unterkunftZuordnungen = [], unterkunftVertraege = [],
  unterkunftZahlungen = [], tankbelegZuordnung = {}, mitarbeiter = [], heute = null } = {}) {
  return [
    ...kostenAusMaterial(material || {}), ...kostenAusMietmaterial(material || {}, { heute }),   // LOT A (11.11.2026, Audit D2) : die Mietkosten je (Mietvorgang, Monat) — Ende der Datei
    ...kostenAusKraftstoff(fuelreq || {}, { tankbelegZuordnung }),
    ...kostenAusSchulungen(verwaltung || {}, { mitarbeiter }),
    ...kostenAusEreignissen(fuhrpark || {}),
    ...kostenAusUnterkunft(unterkunft || {}, { bisMonat, unterkunftZuordnungen, unterkunftVertraege,
      unterkunftZahlungen }), ...kostenAusKaution(unterkunftVertraege, (unterkunft && unterkunft.unterkuenfte) || []),   // 24.12. : was der Vermieter behält
  ];
}

/** Le bilan par domaine — ce que la direction veut lire en une ligne :
 *  combien d'euros chaque domaine fait remonter, et combien de pièces. */
export function herkunftsBilanz(positionen = []) {
  const z = {};
  for (const p of positionen || []) {
    const k = p.erstelltRolle || "sonstige";
    if (!z[k]) z[k] = { rolle: k, anzahl: 0, summe: 0 };
    z[k].anzahl += 1;
    z[k].summe = r2(z[k].summe + zahl(p.betrag));
  }
  return Object.values(z).sort((a, b) => b.summe - a.summe);
}

// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF ③ — L'AVANCE REMBOURSÉE QUITTE LE CHANTIER.
//  Une Schicht entfallen, une Rückzahlung demandée puis SOLDÉE (rendue, prise
//  sur la paie, ou portée au compte du Mitarbeiter comme fehlendes Geld) :
//  l'argent n'est plus une dépense du chantier, c'est une créance réglée. La
//  position reste, et une position NÉGATIVE la compense, datée du jour de
//  Berlin où la Rückzahlung est soldée — jamais rétroactive (décision 33),
//  au même chantier que l'avance (décision 34 : le chantier porte le net).
//  Plafond : ce que l'Anfrage coûte encore — un remboursement ne fabrique
//  jamais un gain. Une Rückzahlung rouverte (`offen`) ou stornée ne compte pas.
// ============================================================
function rueckzahlungsPositionen(fuelreq = {}, positionen = []) {
  const jeAnfrage = new Map();
  for (const p of positionen) {
    if (!p || !p.quelleId) continue;
    const alt = jeAnfrage.get(p.quelleId) || { betrag: 0, baustelle: p.baustelle, anr: p.anr, bezeichnung: p.bezeichnung, fahrzeugId: p.fahrzeugId || null, zuordnung: p.zuordnung || null, anteilMonat: p.anteilMonat || String(p.datum || "").slice(0, 7) || null };   // EXT-01 : le véhicule de l'Anfrage
    alt.betrag = r2(alt.betrag + zahl(p.betrag));
    jeAnfrage.set(p.quelleId, alt);
  }
  // 25.12.2026 : eine Rückforderung wächst mit jedem ausgefallenen Tag (kraftstoff/teilRueckforderung1224.js) ; die schon bezahlten Teile
  //  stehen in `teilErledigt`. Sie fehlten hier : zurückgezahltes Geld zählte wieder als Kosten. Jeder Teil an seinem Tag, zusammen nie mehr als die Kosten.
  const teile = new Map(), dazu = (r, x, am) => { if (!teile.has(r.anfrageId)) teile.set(r.anfrageId, []); teile.get(r.anfrageId).push({ id: r.id, betrag: zahl(x), tag: tag(am) }); };
  for (const r of fuelreq.rueckzahlungen || []) {
    if (!r || r.status === "storniert" || !r.anfrageId || !jeAnfrage.has(r.anfrageId)) continue;
    for (const t of r.teilErledigt || []) if (t) dazu(r, t.betrag, t.am || r.createdAt);
    if (r.status === "erledigt") dazu(r, r.betrag, r.erledigtAm || r.createdAt);
  }
  const out = [];
  for (const [anfrageId, l] of teile) {
    const a = jeAnfrage.get(anfrageId), jeTag = new Map(); let rest = Math.max(0, a.betrag);
    for (const t of l.sort((x, y) => String(x.tag || "").localeCompare(String(y.tag || "")))) {
      const betrag = r2(Math.min(t.betrag, rest)); if (!(betrag > 0)) continue; rest = r2(rest - betrag);
      const x = jeTag.get(t.tag) || { betrag: 0, ids: new Set() }; x.betrag = r2(x.betrag + betrag); x.ids.add(t.id); jeTag.set(t.tag, x);
    }
    [...jeTag].reverse().forEach(([am, x], i) => out.push({   // der letzte Teil behält die Id von gestern
      id: "kraftstoff:rueckzahlung:" + anfrageId + (i ? `:teil:${jeTag.size - i}` : ""),
      kategorie: "kraftstoff",
      bezeichnung: `Kraftstoff-Rückzahlung${a.bezeichnung ? " — " + String(a.bezeichnung).replace(/^Kraftstoff\s*/, "").replace(/ \(Vorschuss\)$/, "") : ""}`,
      betrag: -x.betrag, vorlaeufig: false,
      datum: am, baustelle: a.baustelle || null, anr: a.anr || null, ...(a.zuordnung ? { zuordnung: a.zuordnung } : {}), folgt: "kraftstoff:anfrage:" + anfrageId, anteilMonat: a.anteilMonat,
      quelle: "kraftstoff_rueckzahlung", quelleId: anfrageId, rueckzahlungIds: [...x.ids], fahrzeugId: a.fahrzeugId || null,   // EXT-01 (28.10) : suit le véhicule de son Anfrage
      erstelltRolle: "kraftstoff", eigen: false, abgeleitet: true,
    }));
  }
  return out;
}

// ------------------------------------------------------------
//  27.10.2026 — ENTSCHEID DES INHABERS (2) : les Tankbelege du Baustellen-
//  Postfach COMPTENT dans la Bilanz dès qu'ils sont libérés, comme ceux de
//  l'app. Un tel Beleg n'a ni transaction ni Anfrage (`tankbelegDirektAnlegen`)
//  — `belegPruefen` ne le connaît pas — : sa libération est son ATTRIBUTION au
//  chantier, à la main ou proposée puis libérée (`zuordnungZieleFreigegeben`,
//  Wortlaut 34). Le chantier est le premier visé, comme pour l'Anfrage plus
//  haut ; le jour est celui du plein (`von`), à défaut celui du dépôt.
// ------------------------------------------------------------
function postfachPositionen(fuelreq = {}, tankbelegZuordnung = {}) {
  const out = [];
  for (const b of fuelreq.belege || []) {
    if (!b || b.geloescht || !b.direkt || b.transaktionId || b.belegBetrag == null) continue;
    const ziele = zuordnungZieleFreigegeben((tankbelegZuordnung || {})[b.id]);
    const baustelle = ziele.length ? clean(ziele[0].baustelle) : "";
    if (!(zahl(b.belegBetrag) > 0)) continue;
    // 24.12.2026 (ordre du Chef) : sans Baustelle libérée, le Beleg n'existait nulle part. Il ne pèse sur aucun chantier, mais il est
    // payé : il attend sa Zuordnung, visible (« nicht zugeordnet »), dans le total de l'entreprise. Même id une fois libéré.
    if (!baustelle) {
      out.push({ id: "kraftstoff:postfach:" + b.id, kategorie: "kraftstoff", bezeichnung: "Kraftstoff Postfach-Tankbeleg — Baustelle fehlt",
        betrag: r2(b.belegBetrag), vorlaeufig: true, vorschuss: null, belegBetrag: r2(b.belegBetrag), belegDifferenz: null, datum: tag(b.von) || tag(b.createdAt),
        baustelle: null, wirkung: "direkt", anr: null, quelle: "kraftstoff_postfach", quelleId: b.id, erstelltRolle: "kraftstoff", eigen: false, abgeleitet: true });
      continue;
    }
    const namen = zielNamen(ziele);
    out.push(...aufZieleTeilen({
      id: "kraftstoff:postfach:" + b.id,
      kategorie: "kraftstoff",
      bezeichnung: `Kraftstoff Postfach-Tankbeleg — ${baustelle}`,
      betrag: r2(b.belegBetrag),
      vorlaeufig: false,
      vorschuss: null, belegBetrag: r2(b.belegBetrag), belegDifferenz: null,
      datum: tag(b.von) || tag(b.createdAt),
      baustelle, anr: null,
      quelle: "kraftstoff_postfach", quelleId: b.id,
      erstelltRolle: "kraftstoff", eigen: false, abgeleitet: true,
    }, namen));
  }
  return out;
}

// ------------------------------------------------------------
//  ST-01 (LAUF 4, audit Statistik) — UN TANKBELEG POUR PLUSIEURS CHANTIERS.
//  La Zuordnung multi-cible (`ziele[]`, dépôt du Mitarbeiter ou
//  tankbelegMehrfachZuordnen) mettait 100 % sur `ziele[0]` et 0 sur les autres,
//  qui gardaient en plus leur estimation. Le montant se partage désormais à
//  PARTS ÉGALES entre les Baustellen distinctes (la Zuordnung ne porte aucun
//  poids ; hypothèse la plus sûre, notée au RENDU), au centime par les plus
//  grands restes. La première part garde l'id d'origine (les décisions déjà
//  posées la retrouvent) ; les suivantes portent `#ziel:<n>`. Chaque part
//  nomme son chantier → baustellenMitEchtemKraftstoff les marque toutes.
// ------------------------------------------------------------
function zielNamen(ziele = []) {
  const namen = [];
  for (const z of ziele || []) { const n = clean(z && z.baustelle); if (n && !namen.includes(n)) namen.push(n); }
  return namen;
}
function aufZieleTeilen(p, namen = []) {
  if (!p || namen.length < 2) return p ? [p] : [];
  const n = namen.length;
  const teile = groessteResteCt(namen.map(() => (+p.betrag || 0) / n));
  const alt = clean(p.baustelle);
  return namen.map((name, i) => ({
    ...p,
    id: i === 0 ? p.id : `${p.id}#ziel:${i}`, ...(p.folgt && i ? { folgt: `${p.folgt}#ziel:${i}` } : {}),
    bezeichnung: `${alt ? String(p.bezeichnung || "").split(" — " + alt).join(" — " + name) : p.bezeichnung || ""} · Anteil ${i + 1}/${n}`,
    betrag: teile[i] / 100,
    baustelle: name, zuordnung: "automatisch",
    anteilVonZielen: n,
  }));
}

// ============================================================
//  LOT A · 11.11.2026 · AUDIT STATISTIK D2 — DAS MIETMATERIAL KOMMT IN
//  KOSTEN & ERLÖSE AN.
//
//  BEFUND. 3 Stück × 45 €/Tag × 10 Tage = 1 350 € standen in Material → Miete
//  und 0 € in der Rentabilität der Baustelle : `kostenAusMaterial` liest
//  inventar/bewegungen, den Teil `miete` von state:material las niemand.
//
//  ENTSCHEID DES KOORDINATORS. Die Mietkosten gehen in Kosten & Erlöse ein —
//  als ABGELEITETE Position je (Mietvorgang, Monat), gerechnet von DEMSELBEN
//  Richter wie der Schirm Material → Miete (`kostenImMonat`, material/miete.js :
//  Tagesmiete am Tag, angefangene Woche im Monat ihres ersten Tags, Pauschale
//  und Nebenkosten im Monat des Beginns ; Menge × Preis je Stück) :
//    · Kategorie « material », an der Baustelle des Mietvorgangs ;
//    · OHNE die Kaution (hinterlegt, nicht ausgegeben) ;
//    · OHNE stornierte Mietvorgänge (archivierte zählen seit 24.12.2026) ;
//    · ein Monat ohne Kosten gibt keine Position (lieber nichts als 0,00 €).
//  Die Summe der Monatspositionen eines Mietvorgangs ist sein « Kosten gesamt »
//  im Schirm Material → Miete, am Cent (Bank lot-a-d2-mietmaterial-…).
//
//  DOPPELZÄHLUNG. Hat jemand dieselbe Mietrechnung AUCH von Hand als Kosten
//  erfasst, kann die Anwendung das nicht wissen — hier wird nichts erraten und
//  nichts abgeglichen. Die Position SAGT, woher sie kommt (« aus Mietmaterial »
//  im Namen, `hinweis`, Quelle `material_miete`) ; trifft sie im selben Monat
//  auf derselben Baustelle denselben Betrag einer anderen Quelle, meldet der
//  vorhandene Verdacht « doppelt? » (wirtschaft.js#doppelVerdacht) das wie immer.
//
//  `heute` : der Berliner Tag, bis zu dem eine offene Miete zählt (Standard :
//  jetzt). Die id ist stabil (`material:miete:<id>:<JJJJ-MM>`), das Datum auch
//  (erster Kostentag des Mietvorgangs in diesem Monat) : die Position wächst
//  mit den Tagen, sie wandert nicht.
//  AM ENDE DER DATEI, der `import` auch (das Sprachmittel hebt ihn an) :
//  nichts darüber verschiebt sich.
// ============================================================
import { mietTage, kostenImMonat, mieteMonateVon, mieteHeute, mieteTag, istArchiviert } from "../material/miete.js";

export const MIETE_KOSTEN_HINWEIS = "aus Mietmaterial";
export function kostenAusMietmaterial(material = {}, { heute = null } = {}) {
  const liste = Array.isArray(material && material.miete) ? material.miete : [];
  const stichtag = mieteTag(heute) || (heute ? berlinTag(heute) : "") || mieteHeute();
  const out = [];
  const jeTag = kostenVollAn();   // Gegenprobe C3 (24.12.2026) : eine Woche zeigt die Miete IHRER Tage, nicht den ganzen Monat in der Woche des Beginns
  for (const m of liste) {
    // 24.12.2026 : nur « storniert » hat nie stattgefunden. Ein abgelegter (archivierter) Mietvorgang hat gekostet, bis zur Rückgabe oder bis zum Ablegen.
    if (!m || !m.id || (istArchiviert(m) && m.archiv.art === "storniert")) continue;
    const beginn = mieteTag(m.beginn);
    if (!beginn) continue;
    const abgelegt = istArchiviert(m) ? berlinTag(m.archiv.am) : "", bisTag = abgelegt && abgelegt < stichtag ? abgelegt : stichtag;
    const name = clean(m.bezeichnung) || "Mietmaterial";
    for (const monat of mieteMonateVon(m, bisTag).sort()) {
      const betrag = kostenImMonat(m, monat, bisTag);
      if (!(betrag > 0)) continue;
      out.push({
        id: `material:miete:${m.id}:${monat}`,
        kategorie: "material",
        bezeichnung: `Mietmaterial: ${name} (${monat.slice(5, 7)}/${monat.slice(0, 4)}) — ${MIETE_KOSTEN_HINWEIS}`,
        betrag: r2(betrag),
        datum: beginn.slice(0, 7) === monat ? beginn : `${monat}-01`,
        baustelle: clean(m.baustelle) || null, ...(jeTag ? mieteFenster(m, monat, beginn, bisTag) : {}),
        quelle: "material_miete", quelleId: `${m.id}:${monat}`,
        hinweis: MIETE_KOSTEN_HINWEIS,
        erstelltRolle: "material", eigen: false, abgeleitet: true,
      });
    }
  }
  return out;
}
/** Von wann bis wann die Miete in diesem Monat lief. */
function mieteFenster(m, monat, beginn, bisTag) {
  const n = Math.max(1, mietTage(m, bisTag)), ende = berlinTagPlus(beginn, n - 1), letzter = berlinTagPlus(berlinTagPlus(`${monat}-28`, 4).slice(0, 7) + "-01", -1);
  return { von: beginn > `${monat}-01` ? beginn : `${monat}-01`, bis: ende < letzter ? ende : letzter };
}
