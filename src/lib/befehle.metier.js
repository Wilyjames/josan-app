// ============================================================
//  §14.1 — LES DIX ACTES NOMMÉS PAR LE CONCEPT.
//
//  « schichtAendern · schichtBestaetigen · durchfuehrungAbschliessen ·
//    fahrgemeinschaftBestaetigen · tankAnfrageEinreichen · materialAusgeben ·
//    unterkunftZuordnen · nachtragEinreichen · kostenZuordnen ·
//    entscheidungUmsetzen »
//
//  `schichtBestaetigen` et ses voisines vivent dans le module pilote
//  (modules/bestaetigung/befehle.js). Les neuf autres sont ici, au même
//  endroit, parce que c'est ce qu'apporte le §14.1 : l'inventaire des
//  actes du métier se lit d'un seul coup d'œil, avec pour chacun QUI a le
//  droit, ce que le métier interdit, ce que l'acte entraîne, et ce qu'il
//  faut rafraîchir.
//
//  CE QUE CES NEUF COMMANDES CHANGENT CONCRÈTEMENT : le droit d'agir
//  n'est plus une liste de profils recopiée au milieu d'un JSX — il vient
//  de la matrice (roles.js), donc il se lit et se règle. Et les clés à
//  rafraîchir sont ciblées (§14.4), déclarées à côté de l'acte plutôt
//  qu'oubliées dans un composant.
//
//  Ce que les commandes NE refont PAS : la trace et les cloches. Elles
//  sont écrites par les repositories, au point de passage unique de chaque
//  magasin, à l'instant exact de l'écriture. Les dupliquer ici donnerait
//  deux lignes de Verlauf et deux cloches pour un seul fait. Chaque étape
//  le dit, avec sa raison — c'est la règle du §14.1 : « rien à faire » se
//  déclare, il ne se devine pas.
// ============================================================
import { befehlDefinieren, OHNE } from "./befehle.js";
import { clean } from "./format.js"; import { darfSchreiben } from "./roles.js";   // M10-B3 (04.12, décision de la propriétaire) : trancher un Nachtrag = la ligne « Nachträge entscheiden » de la matrice, comme l'écran, l'étape « droits » et le serveur (trg_18)   // K3-FIX-BEISEITE 29.10 : Nachtrag genehmigen/ablehnen = nachtrag.entscheiden (RLS)
import { durchfuehrungRepository, korrekturKontext } from "../modules/durchfuehrung/repository.js"; import { schalterAn } from "../data/backendFlag.js";   // FAUTE-A2-partiels-26 (13.11) : interrupteur en fin de fichier (les numéros de ce fichier sont cités)
import { fahrgemeinschaftenRepository } from "../modules/fahrgemeinschaft/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { projekteRepository } from "../modules/projekte/repository.js";
import { nachtragUebergangFehler } from "../modules/projekte/nachtrag.js";
import { statistikRepository } from "../modules/statistik/repository.js";
import { entscheidungRepository } from "../modules/statistik/entscheidungen.js";

// ------------------------------------------------------------
//  ① schichtAendern — le plan lui-même
// ------------------------------------------------------------
/** L'écriture d'une semaine reste celle de l'hôte legacy (`writeWeek`) :
 *  c'est un seul objet KV, écrit d'un bloc. La commande apporte ce qui
 *  manquait autour — le droit, et le fait qu'une modification RÉVEILLE les
 *  confirmations : §3.4, une Schicht qui bouge se re-confirme. */
export const schichtAendern = befehlDefinieren("schichtAendern", {
  bereich: "plan",
  titel: "Einsatztabelle ändern",
  rechte: ({ drole, overrides }, rechte) => rechte.fehler("plan", drole, overrides),
  pruefen: ({ week, schreiben }) => {
    if (!week || !week.tag) return "Woche fehlt";
    if (typeof schreiben !== "function") return "kein Schreibvorgang übergeben";
    return null;
  },
  schreiben: ({ schreiben, week }) => schreiben(week),
  // §3.4 : le vrai effet d'un changement de plan, celui qu'on oublie.
  auswirkungen: ({ week }) => [
    { was: "bestaetigung_neu_zu_pruefen", tag: week.tag,
      text: "Geänderte Schichten müssen neu bestätigt werden (Datum, Uhrzeit, Ort, Funktion)" },
  ],
  verlauf: OHNE("la semaine est tracée par l'hôte legacy, qui connaît l'avant et l'après du bloc"),
  meldungen: OHNE("l'envoi du plan est un geste à part, décidé par la Disposition"),
  invalidieren: ({ week }) => [["bestaetigung", week.tag], ["unbestaetigt", week.tag]],
});

// ------------------------------------------------------------
//  ② durchfuehrungAbschliessen — le constat d'après la Schicht
// ------------------------------------------------------------
export const durchfuehrungAbschliessen = befehlDefinieren("durchfuehrungAbschliessen", {
  bereich: "durchfuehrung",
  titel: "Durchführung feststellen",
  rechte: ({ drole, overrides }, rechte) => rechte.fehler("durchfuehrung", drole, durchfuehrungUeberschreibungAn() ? overrides : undefined),   // FAUTE-A2-partiels-26 : sous EIN, les surcharges (Stammdaten › Schreibrechte) comme l'écran
  // §5.2 — le mois clos exige un motif ; la règle vit dans le repository
  // (elle doit tenir quel que soit l'appelant), on la consulte ici pour
  // refuser AVANT d'écrire plutôt qu'après.
  pruefen: async ({ schichtDatum, drole, notiz, grundId }) => {
    const k = await korrekturKontext({ schichtDatum, rolle: drole, notiz, grundId });
    return k && !k.erlaubt ? k.fehler.join(" · ") : null;
  },
  schreiben: (ctx) => durchfuehrungRepository.setzen({ ...ctx, rolle: ctx.drole }),
  auswirkungen: async ({ status, schichtDatum, drole, notiz, grundId }) => {
    const k = await korrekturKontext({ schichtDatum, rolle: drole, notiz, grundId });
    return [
      { was: "lohn", text: status === "nicht_durchgefuehrt"
        ? "Die Schicht wird nicht vergütet" : "Die Schicht zählt für den Lohn" },
      ...(k ? [{ was: "korrektur", art: k.art, text: k.hinweis || k.wort }] : []),
    ];
  },
  verlauf: OHNE("écrit par le repository — y compris la correction d'un mois clos, sous son nom"),
  meldungen: OHNE("le repository prévient le Mitarbeiter : ça touche sa paie"),
  invalidieren: ({ tag }) => [["durchfuehrung"], ["notation"], ["bestaetigung", tag || "?"]],
});

// ------------------------------------------------------------
//  ③ fahrgemeinschaftBestaetigen
// ------------------------------------------------------------
export const fahrgemeinschaftBestaetigen = befehlDefinieren("fahrgemeinschaftBestaetigen", {
  bereich: "fahrgemeinschaft",
  titel: "Fahrgemeinschaft bestätigen",
  rechte: ({ drole }, rechte) => rechte.fehler("fahrgemeinschaft", drole),
  pruefen: ({ vorschlag }) => (!vorschlag ? "Vorschlag fehlt" : null),
  schreiben: ({ vorschlag, akteur }) => fahrgemeinschaftenRepository.bestaetigen(vorschlag, akteur),
  auswirkungen: ({ vorschlag }) => [
    { was: "kraftstoff", text: "Weniger Einzelfahrten — die Tank-Anfragen des Tages ändern sich" },
    ...(vorschlag && vorschlag.baustelle
      ? [{ was: "baustelle", wert: vorschlag.baustelle }] : []),
  ],
  verlauf: OHNE("écrit par le repository, avec le groupe et son conducteur"),
  meldungen: OHNE("le repository prévient les passagers et le conducteur"),
  invalidieren: () => [["fahrgemeinschaft"], ["kraftstoff"]],
});

// ------------------------------------------------------------
//  ④ tankAnfrageEinreichen
// ------------------------------------------------------------
export const tankAnfrageEinreichen = befehlDefinieren("tankAnfrageEinreichen", {
  bereich: "kraftstoff",
  titel: "Kraftstoff-Anfrage einreichen",
  // Ici le demandeur est le MITARBEITER : il demande pour lui-même. Le
  // domaine « kraftstoff » gouverne qui TRAITE, pas qui demande.
  rechte: OHNE("le Mitarbeiter demande pour lui-même ; c'est le traitement qui est réservé"),
  pruefen: ({ anfrage }) => {
    if (!anfrage) return "Anfrage fehlt";
    if (!clean(anfrage.maId) && !clean(anfrage.maName)) return "Mitarbeiter fehlt";
    return null;
  },
  schreiben: ({ anfrage }) => kraftstoffRepository.einreichen(anfrage),
  auswirkungen: () => [
    { was: "warteschlange", text: "Die Anfrage wartet auf den Kraftstoff-Manager" },
  ],
  verlauf: OHNE("écrit par le repository, avec le montant proposé et le trajet"),
  meldungen: OHNE("le repository alerte le Kraftstoff-Manager"),
  invalidieren: () => [["kraftstoff"]],
});

// ------------------------------------------------------------
//  ⑤ materialAusgeben
// ------------------------------------------------------------
export const materialAusgeben = befehlDefinieren("materialAusgeben", {
  bereich: "material",
  titel: "Material ausgeben",
  rechte: ({ drole, overrides }, rechte) => rechte.fehler("material", drole, overrides),
  pruefen: ({ buchung }) => {
    if (!buchung) return "Buchung fehlt";
    if (!clean(buchung.artikelId)) return "Artikel fehlt";
    if (!(+buchung.menge > 0)) return "Menge muss größer als 0 sein";
    return null;
  },
  schreiben: ({ buchung }) => materialRepository.bewegungBuchen(buchung),
  auswirkungen: ({ buchung }) => [
    { was: "bestand", artikelId: buchung.artikelId, menge: +buchung.menge || 0,
      text: "Der Bestand des Artikels ändert sich" },
    { was: "quittung", text: "Der Mitarbeiter muss den Empfang bestätigen" },
  ],
  verlauf: OHNE("écrit par le repository, avec la provenance et le destinataire"),
  meldungen: OHNE("le repository demande l'accusé de réception au Mitarbeiter"),
  invalidieren: () => [["material"]],
});

// ------------------------------------------------------------
//  ⑥ unterkunftZuordnen
// ------------------------------------------------------------
export const unterkunftZuordnen = befehlDefinieren("unterkunftZuordnen", {
  bereich: "unterkunft",
  titel: "Unterkunft zuordnen",
  rechte: ({ drole }, rechte) => rechte.fehler("unterkunft", drole),
  pruefen: ({ unterkunftId, belegung }) => {
    if (!unterkunftId) return "Unterkunft fehlt";
    if (!belegung || (!clean(belegung.maId) && !clean(belegung.name))) return "Mitarbeiter fehlt";
    if (!clean(belegung.von)) return "Startdatum fehlt";
    return null;
  },
  schreiben: ({ unterkunftId, belegung, akteur }) =>
    unterkunftRepository.belegen(unterkunftId, belegung, akteur),
  // 05.09.2026 · S98 — le CONFLIT DE LIT est un effet du geste, au même titre
  // que le coût et la place. Il n'était nulle part ici : l'écran ne pouvait
  // donc pas le dire à celui qui vient d'appuyer. Règle 15 tenue — c'est un
  // effet ANNONCÉ, pas un refus ; le séjour est écrit.
  auswirkungen: (ctx, ergebnis) => [
    { was: "kosten", text: "Die Übernachtungskosten laufen ab dem Startdatum" },
    { was: "kapazitaet", text: "Ein Platz weniger in dieser Unterkunft" },
    ...(ergebnis && ergebnis.bettWarnung
      ? [{ was: "bett_doppelt", text: ergebnis.bettWarnung,
        konflikte: (ergebnis.bettKonflikte || []), bett: ergebnis.bett || "" }]
      : []),
    // 05.09.2026 · S53 — l'effet le plus CHER du geste, et le seul qui
    // n'était déclaré nulle part : loger quelqu'un qui dort déjà ailleurs
    // ces nuits-là fait payer DEUX loyers pour un corps. Même forme que le
    // conflit de lit, même règle 15 : un effet ANNONCÉ, jamais un refus.
    ...(ergebnis && ergebnis.hausWarnung
      ? [{ was: "haus_doppelt", text: ergebnis.hausWarnung,
        konflikte: (ergebnis.hausKonflikte || []) }]
      : []),
  ],
  verlauf: OHNE("écrit par le repository, avec la période et l'occupant"),
  // n°102 (12.08) : cette ligne disait déjà cela — et c'était FAUX. Le
  // repository écrivait, traçait, invalidait, et ne prévenait personne
  // (mesuré : 182 notifications avant le geste, 182 après). Le formulaire
  // du §14 existe pour que « rien à faire » se déclare au lieu de se
  // deviner ; une déclaration fausse est pire qu'un oubli, parce qu'elle
  // dispense le lecteur suivant d'aller voir. Le devoir est désormais
  // accompli : avis au Mitarbeiter avec l'ADRESSE et la période, ou —
  // faute de compte — avis au profil Unterkunft que personne n'a été
  // prévenu. Banc : n102-das-erklaerte-versprechen.test.js.
  meldungen: OHNE("le repository prévient le Mitarbeiter de son logement, adresse comprise"),
  invalidieren: () => [["unterkunft"]],
});

// ------------------------------------------------------------
//  ⑦ nachtragEinreichen
// ------------------------------------------------------------
export const nachtragEinreichen = befehlDefinieren("nachtragEinreichen", {
  bereich: "nachtrag",
  titel: "Nachtrag durch den Kreislauf bewegen",
  rechte: ({ drole, status }, rechte) => {
    // §9.3 : décider (genehmigt/abgelehnt) est réservé à la Geschäftsführung ;
    // faire avancer le dossier ne l'est pas.
    if (status === "genehmigt" || status === "abgelehnt")
      return rechte.fehler("nachtrag_entscheiden", drole);
    return rechte.fehler("nachtrag", drole);
  },
  pruefen: async ({ nachtrag: schirm, status, drole, notiz, rechnungNr, mengenGenehmigt }, ) => { if (status === "genehmigt" && mengenGenehmigt != null && (typeof mengenGenehmigt !== "object" || Object.values(mengenGenehmigt).some((m) => !(Number(String(m).replace(",", ".")) >= 0)))) return "Menge genehmigt: eine Zahl ≥ 0";   // T51 W3 (M1.ba-15) : la Menge accordée, transmise à la porte (absente = la Menge demandée, E4)
    if (!schirm || !schirm.id) return "Nachtrag fehlt"; let lager = []; try { lager = await projekteRepository.nachtraege(); } catch { /* illisible : l'écran, comme avant */ } const nachtrag = (Array.isArray(lager) && lager.find((x) => x && x.id === schirm.id)) || schirm;   // audit 11.11 (L5) : le pas se juge sur le statut du MAGASIN (celui que l'écriture jugera), pas sur celui d'un écran resté ouvert
    // ============================================================
    //  13.08 · DÉFAUT n°115 — UN REFUS SANS MOTIF.
    //
    //  Mesuré en production (S-098) : un clic sur « → abgelehnt (Kunde) »
    //  faisait passer N-003 à ABGELEHNT immédiatement. Aucun dialogue —
    //  `prompt` et `confirm` étaient interceptés, rien n'est venu. 200 € que
    //  la maison renonce à facturer, et pas une ligne pour dire pourquoi.
    //
    //  La plomberie existait TOUTE : la commande accepte `notiz`, le
    //  repository l'écrit dans le `verlauf` du Nachtrag ET dans l'événement
    //  (`grund`). Seul l'écran ne la produisait jamais. Une valeur sans
    //  producteur — le pendant exact des « valeurs sans consommateur » que
    //  ce test final trouve partout.
    //
    //  Décision du 09.08, Proprietaire : « un refus exige son motif ». Elle vit
    //  ICI, dans la commande, et pas seulement dans le formulaire : un
    //  garde-fou que l'écran est seul à tenir n'en est pas un (S-098).
    // ============================================================
    if ((status === "abgelehnt" || status === "storniert") && !String(notiz || "").trim())   // AUD-D14-005 (04.11.2026) : un storno porte son motif, comme un refus
      return status === "storniert" ? "Eine Stornierung braucht ihren Grund — er steht im Verlauf des Nachtrags" : "Eine Ablehnung braucht ihren Grund — er steht im Verlauf und geht an den Projektmanager";
    const weg = nachtragUebergangFehler(nachtrag.status, status,
      { istGf: darfSchreiben("nachtrag_entscheiden", drole),
        betrag: nachtrag.betrag != null ? nachtrag.betrag : 0, notiz });   // audit 10.11 (ln M1) : 0 € ne s'accorde pas sans motif
    if (weg) return weg;
    if (status === "abgerechnet" && nachtrag.status !== "abgerechnet" && !String(rechnungNr || "").trim())   // audit 10.11 (ln M4) : « abgerechnet » nomme sa facture
      return "Rechnungs-Nr. angeben — ein abgerechneter Nachtrag nennt seine Rechnung";
    return null;
  },
  schreiben: ({ nachtrag, status, akteur, notiz, drole, rechnungNr, mengenGenehmigt }) =>
    projekteRepository.nachtragStatus(nachtrag.id, status, akteur, notiz || "",
      { istGf: darfSchreiben("nachtrag_entscheiden", drole), rechnungNr: rechnungNr || "", ...(mengenGenehmigt ? { mengenGenehmigt } : {}) }),   // T51 W3
  // §9.3 : « Erlös seulement si genehmigt » — l'impact le dit à voix haute.
  auswirkungen: ({ status, nachtrag, mengenGenehmigt }) => [
    { was: "erloes",
      betrag: status === "genehmigt" || status === "abgerechnet" ? (status === "genehmigt" && mengenGenehmigt && typeof mengenGenehmigt === "object" && Array.isArray(nachtrag.positionen) && nachtrag.positionen.length ? Math.round(nachtrag.positionen.reduce((s, p) => s + (Number(p && p.preis) || 0) * (Number(String(mengenGenehmigt[String((p && p.nr) ?? "").trim()] ?? 0).replace(",", ".")) || 0), 0) * 100) / 100 : (+nachtrag.betrag || 0)) : 0,   // T51 W3 : Σ preis × Menge genehmigt quand des Mengen sont données
      text: status === "genehmigt" || status === "abgerechnet"
        ? (+nachtrag.betrag > 0 || (nachtrag.positionen || []).length ? "Der Betrag zählt jetzt als Erlös" : "Ohne Betrag — zum Erlös kommt nichts dazu")   // P1 23.12 : 0 € accordé ne se dit pas « Erlös »
        : status === "abgelehnt" ? "Abgelehnt — der Betrag zählt nicht zum Erlös" : status === "storniert" ? "Storniert — keine Forderung mehr" : "Solange der Kunde nicht zugestimmt hat, ist das eine Forderung — kein Erlös" },
  ],
  verlauf: OHNE("écrit par le repository, avec l'ancien et le nouveau statut"),
  meldungen: OHNE("le repository sonne : eingereicht → la GF ; décidé → le Projektmanager"),
  invalidieren: () => [["projekte"], ["statistik"]],
});

// ------------------------------------------------------------
//  ⑧ kostenZuordnen
// ------------------------------------------------------------
export const kostenZuordnen = befehlDefinieren("kostenZuordnen", {
  bereich: "kosten",
  titel: "Kosten einer Baustelle zuordnen",
  rechte: ({ drole }, rechte) => rechte.fehler("kosten", drole),
  pruefen: ({ kostenId, status }) => {
    if (!kostenId) return "Kostenposition fehlt";
    if (!clean(status)) return "Status fehlt";
    return null;
  },
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA COMMANDE JETAIT LE MOIS ET LE RÔLE À LA PORTE.
  //
  //  CE QUI ÉTAIT MESURÉ. `statistikRepository.zuordnungSetzen` porte SES DEUX
  //  gardes (repository.js:167-170) : `rollenWache(drole)` et
  //  `await monatsWache(datum)` — « re-zuordnen, c'est retirer l'argent d'un
  //  chantier pour le donner à un autre : sur un mois payé, la rentabilité du
  //  bulletin ne bouge plus ». Cette étape ③ ne recopiait que quatre champs :
  //  `datum` n'existait pour personne, et `drole` — que l'écran ENVOIE bel et
  //  bien (StatistikBereich.jsx:271) — était jeté ici. Les deux gardes
  //  s'exécutaient donc sur `undefined`, c'est-à-dire pas du tout : elles
  //  « return » l'une comme l'autre sur une valeur absente. La seule barrière
  //  du mois clos était le `monatsWache(kp.datum)` que l'écran pose juste
  //  avant l'appel — même fonction, même autorité, mais un appelant qui
  //  court-circuite l'écran (un banc, un futur bouton, un import) écrivait
  //  dans un mois payé sans rien rencontrer.
  //
  //  LE TRANSPORT, ET RIEN D'AUTRE. Aucune règle nouvelle n'est inventée ici :
  //  les deux gardes existent déjà à la porte, elles reçoivent enfin leurs
  //  arguments. `datum` absent reste toléré (« une date absente n'est pas une
  //  preuve de faute », repository.js:65) — la reprise en masse de l'écran,
  //  qui filtre déjà mois par mois, ne change donc pas de comportement.
  // ------------------------------------------------------------
  // 05.09.2026 · S59 — LA CATÉGORIE VOYAGE AVEC LA DATE. La garde du mois clos
  // est celle de la PAIE : sans la catégorie, elle retenait aussi les 664,00 €
  // de Kfz du fourgon (« le verrou de la paie bloque une réimputation de frais
  // véhicule », signature d'échec du cahier). Transport, rien d'autre : la
  // règle vit dans `lib/lohn.js#lohnMonatSperrtKosten`.
  schreiben: ({ kostenId, status, baustelle, akteur, datum, drole, kategorie }) =>
    statistikRepository.zuordnungSetzen({ kostenId, status, baustelle, akteur, datum, drole, kategorie }),
  // 04.11.2026 · AUD-D17-003 — « Vorschlag annehmen » ne transporte que
  // kostenId/status : sans Baustelle, le message disait « verlässt die
  // Rentabilität » alors que la position Y ENTRAIT (simulation s.185). La
  // Baustelle du Vorschlag voyage désormais (`vorschlagBaustelle`) ; seul un
  // refus (pauschal) ou un Vorschlag sans chantier fait quitter la position.
  auswirkungen: ({ baustelle, status, vorschlagBaustelle, gemeinkosten }) => {
    const ziel = baustelle || (status !== "abgelehnt" ? vorschlagBaustelle : null) || null;
    return [{ was: "rentabilitaet", baustelle: ziel,
      text: ziel ? `Die Rentabilität von ${ziel} ändert sich`
        // 24.12. : ein Leerstand war auf keiner Baustelle ; angenommen oder abgelehnt, sein Betrag bleibt, wo er ist
        : gemeinkosten ? "Der Betrag bleibt in den Gemeinkosten"
        : "Die Position verlässt die Rentabilität dieser Baustelle" }];
  },
  verlauf: OHNE("écrit par le repository, avec l'affectation avant/après"),
  meldungen: OHNE("aucune : une affectation de coût n'attend personne"),
  invalidieren: () => [["statistik"]],
});

// ------------------------------------------------------------
//  ⑨ entscheidungUmsetzen
// ------------------------------------------------------------
export const entscheidungUmsetzen = befehlDefinieren("entscheidungUmsetzen", {
  bereich: "entscheidung",
  titel: "Entscheidung im Zyklus bewegen",
  rechte: ({ drole }, rechte) => rechte.fehler("entscheidung", drole),
  pruefen: ({ id, status }) => {
    if (!id) return "Entscheidung fehlt";
    if (!clean(status)) return "Status fehlt";
    // §K : la mesure du résultat n'est pas un statut qu'on pose.
    if (status === "Wirkung bestätigt" || status === "Ohne Wirkung")
      return "Die Wirkung wird GEMESSEN (erreichter Betrag erfassen) — nicht per Status gesetzt.";
    return null;
  },
  schreiben: ({ id, status, akteur, notiz }) =>
    entscheidungRepository.statusSetzen(id, status, akteur, notiz),
  auswirkungen: ({ status }) => [
    { was: "zyklus", status,
      text: status === "Umgesetzt"
        ? "Jetzt zählt nur noch, was gemessen wird — der erreichte Betrag"
        : "Der Vorschlag bleibt offen, solange niemand ihn misst" },
  ],
  verlauf: OHNE("écrit par le repository, avec chaque pas du cycle"),
  meldungen: OHNE("la cloche part à la proposition, pas à chaque changement de statut"),
  invalidieren: () => [["statistik"]],
});

// ------------------------------------------------------------
//  Un Vorschlag de Fahrgemeinschaft rejeté reste une décision : on le
//  garde à portée du même inventaire.
// ------------------------------------------------------------
export const fahrgemeinschaftAblehnen = befehlDefinieren("fahrgemeinschaftAblehnen", {
  bereich: "fahrgemeinschaft",
  titel: "Fahrgemeinschafts-Vorschlag ablehnen",
  rechte: ({ drole }, rechte) => rechte.fehler("fahrgemeinschaft", drole),
  pruefen: ({ vorschlag, grund }) => {
    if (!vorschlag) return "Vorschlag fehlt";
    if (!clean(grund)) return "Ablehnungsgrund ist Pflicht — sonst wird derselbe Vorschlag morgen wieder gemacht";
    return null;
  },
  schreiben: ({ vorschlag, grund, akteur }) =>
    fahrgemeinschaftenRepository.ablehnen(vorschlag, grund, akteur),
  auswirkungen: OHNE("un refus ne change rien au monde — c'est justement son objet"),
  verlauf: OHNE("écrit par le repository, avec le motif"),
  meldungen: OHNE("aucune : personne n'attendait ce covoiturage"),
  invalidieren: () => [["fahrgemeinschaft"]],
}); export const BEFEHL_UEBERSCHREIBUNGEN_SCHALTER = "durchfuehrung.befehl_ueberschreibungen"; export function durchfuehrungUeberschreibungAn() { try { return schalterAn(BEFEHL_UEBERSCHREIBUNGEN_SCHALTER); } catch { return false; } }   // FAUTE-A2-partiels-26 : interrupteur (fiche docs/schalter/) — ajouté sur la dernière ligne, les numéros de ce fichier sont cités
