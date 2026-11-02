// ============================================================
//  BLOC BE · LES BOXES DE LA FAMILLE lnb (24.09.2026) — LE CONTRAT DE NOMS.
//
//  Ce fichier ne joue aucune ancre (un fichier qui commence par `_` n est pas
//  un lot : be-montieren ne le monte pas). Il porte le contrat que partagent
//  le semoir SAAT « lnb-boxen » (be/einsatzleiter-2.mjs, compte
//  einsatzleiter, qui a seul le droit de poser un Kasten) et les trois lots
//  lnb (be/lnb-1.mjs, lnb-2.mjs, lnb-3.mjs), qui CONSOMMENT ces boxes.
//
//  POURQUOI (tour 6c, 24.09 ~07:35, paquet index-Bc8aVToH.js : lnb 1/15 PASS).
//  Treize ancres lnb se partageaient UN Kasten, « BE-EL2 Probekasten <jour> »
//  du moyeu be-hub. Chaque geste le laisse dans un etat different (depot,
//  acceptation, refus, Zuordnung de Zeitraum, « per WhatsApp erhalten »,
//  deplacement…), certains sans porte de retour : au tour suivant la box
//  n etait plus « ohne LN sans depot etranger », son double rendu (file de
//  travail + repli des boxes servies) la faisait lire « belegt », et dix
//  ancres rendaient BLOCKED « aucune box ou deposer un temoin ». Le moyeu
//  garde ses roles (Probekasten, Zielkasten, Anforderungskasten) pour les
//  ancres qui en ont besoin ; chaque ancre qui CONSOMME une box recoit
//  desormais la SIENNE, reposee neuve a chaque tour.
//
//  LE CONTRAT.
//   · Le titre porte le prefixe « BE-EL2 LNB- » : `includes("BE-EL2")` reste la
//     garde de propriete de tous les lots lnb (objet de la suite BE, jamais de
//     la campagne VT2609), et « LNB-<role> » dit a QUELLE ancre la box sert.
//     Une ancre repere SA box par ce titre, jamais par un rang.
//   · Aucun homme : `lnBaustellenboxen` / `lnManagementListe` font une box de
//     tout jour qui porte un horaire (management.js, `D.uhrzeit || D.kunde ||
//     D.anr`), et `statusWirkung("")` la rend zaehlend (lib/lohn.js). Sans
//     homme, aucune Schicht ne nait : ni paie, ni board des non confirmes, ni
//     cloche chez un Mitarbeiter, ni Sakra a prevenir.
//   · Les boxes du tour vivent le LUNDI de la semaine du geste (colonne 0,
//     05.10) : hors de la fenetre du Probekasten (jeudi → samedi), que la
//     passe de masse de lnb-zeitraum-multi (« Zeitraum auf alle Baustellen »)
//     balaie ; un lundi ou la campagne n a que deux Kästen (B01, B07).
//   · La box Rechnung vit SEULE le DIMANCHE (colonne 6, 11.10) : le mode
//     « Leistungszeitraum » de lnb-rechnung-manuel-zeitraum-anr exige un jour
//     ou l ecran n annonce QU UNE Baustelle (baustellenImZeitraum). Elle porte
//     son A-Nummer a elle (mode « A-Nummer » : une seule cible) et une ligne du
//     Rechnungsausgang a elle — posee dans la fenetre de la sequence finale
//     seulement (l import du registre REMPLACE state:rechnreg).
//   · « erneuern » : la box est RETIREE (× du Kasten, cascade
//     baustellenLoeschplan, mot LÖSCHEN) puis reposee neuve a chaque semis —
//     ce qu un tour a consomme ne se relit pas au suivant. Les boxes de la
//     fenetre (Rechnung, Postfach) ne sont jamais consommees par un tour : le
//     semoir les pose si elles manquent, et la restauration de la photo A les
//     rend neuves apres chaque fenetre.
// ============================================================

/** Le jour du geste du bloc BE (horloge de la page). */
export const LNB_TAG = "2026-10-07";
/** Le prefixe de la famille, porte par le titre de chaque box. */
export const LNB_FAMILIE = "BE-EL2 LNB-";
/** Colonnes du Wochenplan (lundi = 0) de la semaine du geste. */
export const LNB_SPALTE_TOUR = 0;
export const LNB_SPALTE_RECHNUNG = 6;
/** L horaire des boxes : `lnBaustellenboxen` ne fait une box que d un jour
 *  qui porte un horaire, un client ou une A-Nummer. */
export const LNB_UHRZEIT = "08:00-16:00";

/** Les roles, un par ancre qui consomme une box (et une seconde box pour les
 *  deux ancres de deplacement). */
export const LNB_ROLLE = Object.freeze({
  AKZEPTIEREN: "Akzeptieren",
  ZURUECK: "Zuruecknehmen",
  ENTKOPPELN: "Entkoppeln",
  TAG_QUELLE: "Tag-Quelle",
  TAG_ZIEL: "Tag-Ziel",
  HOCHLADEN: "Hochladen",
  ERHALTEN: "Erhalten",
  AUFHEBEN: "Aufheben",
  BOX_QUELLE: "Box-Quelle",
  BOX_ZIEL: "Box-Ziel",
  POSTFACH: "Postfach",
  RECHNUNG: "Rechnung",
});

/** La facture d essai de la box Rechnung (ligne du Rechnungsausgang posee
 *  dans la fenetre) et celle de la box Postfach (porte 🧾 du Baustellen-
 *  Postfach). Montants symboliques ; statut « offen » (rien d encaisse). */
export const LNB_RECHNUNG = Object.freeze({ anr: "BE-LNB-A1", nr: "BE-LNB-RE1", netto: 1, brutto: 1.19, kunde: "BE-LNB Probe", status: "offen" });
export const LNB_POSTFACH_RECHNUNG = Object.freeze({ nr: "BE-LNB-RE2", netto: 1, brutto: 1.19, kunde: "BE-LNB Probe", status: "offen" });

/** LA TABLE DES BOXES. `anker` : les ancres qui la consomment. `fenster` :
 *  consommee seulement dans la fenetre de la sequence finale. */
export const LNB_BOXEN = Object.freeze([
  { rolle: LNB_ROLLE.AKZEPTIEREN, anker: ["lnb-akzeptieren"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.ZURUECK, anker: ["lnb-akzeptanz-zurueck"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.ENTKOPPELN, anker: ["lnb-entkoppeln"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.TAG_QUELLE, anker: ["lnb-neu-zuordnen"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.TAG_ZIEL, anker: ["lnb-neu-zuordnen"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.HOCHLADEN, anker: ["lnb-ln-hochladen"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.ERHALTEN, anker: ["lnb-als-erhalten"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.AUFHEBEN, anker: ["lnb-box-zuordnung-aufheben"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.BOX_QUELLE, anker: ["lnb-box-neu-zuordnen"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.BOX_ZIEL, anker: ["lnb-box-neu-zuordnen"], spalte: LNB_SPALTE_TOUR, erneuern: true },
  { rolle: LNB_ROLLE.POSTFACH, anker: ["lnb-postfach-dokument"], spalte: LNB_SPALTE_TOUR, erneuern: false, fenster: true },
  { rolle: LNB_ROLLE.RECHNUNG, anker: ["lnb-rechnung-abgleich", "lnb-rechnung-manuel-zeitraum-anr"], spalte: LNB_SPALTE_RECHNUNG,
    erneuern: false, fenster: true, anr: LNB_RECHNUNG.anr },
]);

/** Le titre d une box de la famille, pour un role et un jour du geste. */
export const lnbTitel = (rolle, tag = LNB_TAG) => `${LNB_FAMILIE}${rolle} ${tag}`;
/** Les boxes du contrat, titres calcules pour le jour du geste. */
export const lnbBoxenVon = (tag = LNB_TAG) => LNB_BOXEN.map((b) => ({ ...b, titel: lnbTitel(b.rolle, tag) }));
/** Les ancres qui consomment une box, cle « lnb:<ancre> » (BE-SEMOIRE.json). */
export const LNB_VERBRAUCHER = Object.freeze([...new Set(LNB_BOXEN.flatMap((b) => b.anker))].map((a) => `lnb:${a}`));

/** Un titre lu a l ecran, sans pictogramme de tete (« 🛠 », « 🏗 ») ni blancs doubles. */
const nurTitel = (t) => String(t || "").replace(/^[^\p{L}\p{N}]+/u, "").replace(/\s+/g, " ").trim();
/** La box appartient-elle a la famille lnb ? (garde : les ancres du Probekasten
 *  n y touchent jamais, et une ancre lnb ne prend que la SIENNE.) */
export const istLnbKasten = (titel) => nurTitel(titel).toLowerCase().startsWith(LNB_FAMILIE.toLowerCase());
/** Est-ce LA box de ce role ? Le titre est compare jusqu au blanc qui suit le
 *  role : « Tag-Quelle » ne se confond ni avec « Tag-Ziel » ni avec « Box-Quelle ». */
export const istLnbBox = (titel, rolle) => nurTitel(titel).toLowerCase().startsWith(`${LNB_FAMILIE}${rolle} `.toLowerCase());

/** La precondition, dite de la meme facon par les trois lots quand la box manque. */
export const lnbVoraussetzung = (rolle, tag = LNB_TAG) =>
  `precondition : le Kasten « ${lnbTitel(rolle, tag)} » (famille « ${LNB_FAMILIE}… », sans homme, horaire ${LNB_UHRZEIT}), `
  + "pose NEUF a chaque tour par le semoir SAAT « lnb-boxen » du lot einsatzleiter-2 (be-treiben le joue apres be-hub, "
  + "avant tout profil ; table docs/AUTOPILOT/VT2609/BE-SEMOIRE.json). Aucune box de la campagne ni du moyeu n est empruntee";
