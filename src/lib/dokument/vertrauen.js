// ============================================================
//  LE DOSSIER DE CONFIANCE DU LEISTUNGSNACHWEIS — 01.10.2026.
//  (Concept « LN digital : le dossier vivant de la prestation », version du
//  30.09.2026, palier 2 « Tenir le dossier de confiance » : §3.3, §3.4, §3.5,
//  §3.6, §4, §5, §6.1, §6.2, §6.3, §11, §12. Wortlaut 260 et 263.)
//
//  ============================================================
//  CE FICHIER EST PUR, ET IL EST DU CÔTÉ DU SENS.
//
//  Le partage que l'agent L3 a proposé et que la maison retient : le lecteur du
//  Datencenter (`lib/dokument/leser.js`) dit ce qu'un document EST ;
//  `modules/ln/postfach.js` dit ce qu'un Leistungsnachweis SIGNIFIE. Ce
//  fichier-ci est du second côté, et il vit dans `lib/dokument` parce que TROIS
//  lecteurs l'appellent — le Postfach du LN, la Mappe de la Sakra et l'écran de
//  la Disposition — et qu'une règle posée dans l'un des trois écrans serait
//  recopiée dans les deux autres (nachtrag 6 : « mets-la dans src/lib/dokument,
//  pure, avec son banc, et RIEN dans un écran »).
//
//  Il n'écrit rien, ne lit aucun magasin, ne rend aucun PDF et ne lit aucune
//  horloge : l'instant, le PDF mesuré, l'empreinte et les Einsätze arrivent par
//  l'appelant. Les portes sont dans `ablage.js`.
//
//  ============================================================
//  AUCUN MAGASIN NEUF, AUCUN HUITIÈME ÉTAT (nachtrag 1 et 2).
//
//  Les sept états de F4 restent les sept. La libération, la distribution, les
//  quatre faits de circulation et les demandes de correction sont :
//   ① des ENTRÉES DU VERLAUF, avec leur code d'action (K-1676, six langues) ;
//   ② et, pour ce qui doit se relire vite, un CHAMP NOMMÉ sur la version
//      (`freigabe`, `verteilt`, `umlauf`, `korrekturAnfragen`,
//      `rueckmeldung` — tous nommés par `normDokument`).
//  L'identité racine reste `wurzel`, les versions `versionsKette`, et la
//  révision est celle du magasin (CAS, n°428) : ce fichier n'a pas de compteur.
//
//  ============================================================
//  LES HUIT PRINCIPES DE §11, TELS QU'ILS SE LISENT ICI.
//
//  · Le contenu attesté reste identique : `istVerteilt` arrête le contenu DÈS
//    L'ENVOI, avant même la première signature. Une correction après cet envoi
//    n'est pas refusée — elle produit la version suivante (la porte le fait).
//  · Une donnée inconnue reste visible comme inconnue : chaque dimension peut
//    valoir `nicht_gemessen`, et `null` n'est jamais `[]`. Un appelant qui n'a
//    pas lu le modèle n'obtient pas « complet » par omission.
//  · Un refus dit son motif : `freigabePruefen` refuse par UNE des quatre
//    vérifications du §3.3, nommée, avec ce qui manque.
// ============================================================
import { gleicherName } from "../format.js";
// La matrice des profils, jamais une seconde : une zone de profil se juge sur
// ce que la matrice connaît, pas sur un annuaire de comptes qui n'existe pas
// dans le navigateur.
import { istProfil } from "../roles.js";
import {
  normDokument, refus, offenePflicht, dokumentZelle, entscheidungEintrag, letzteFreigabe,
  D_FREIGABE_ZURUECK, D_ANGENOMMEN, D_KORREKTUR,
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK,
  Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "./objekt.js";
import { nurOriginalDokument } from "./nurOriginal.js"; import { istInfragoBueroGabarit } from "../lnwInfragoBuero.js";
import {
  zonenVon, unterschriftenStand, papierPflichten, personenMitCodes,
  SAKRA_CODES, RECHT_ART, UNTERSCHRIFT_ART,
} from "./unterschrift.js";

const txt = (v) => String(v == null ? "" : v).trim();
const liste = (v) => (Array.isArray(v) ? v.filter(Boolean) : null);

// ============================================================
//  ① LA LIBÉRATION EXPLICITE — « Zur Unterschrift freigeben » (§3.3).
// ============================================================

/**
 *  LE LIBELLÉ, ÉCRIT UNE FOIS. « Bereit zur Unterschrift » (§3.3, décision
 *  retenue du §15) NE DÉSIGNE PAS UN ÉTAT DE STOCKAGE : il se LIT de la
 *  décision rangée sur la version. L'écrire dans `DOKUMENT_ZUSTAENDE` aurait
 *  ouvert un huitième état, et le concept dit le contraire en toutes lettres :
 *  « il n'ajoute pas encore un état à la base existante ».
 */
export const BEREIT_ZUR_UNTERSCHRIFT = "Bereit zur Unterschrift";

/**
 *  LES QUATRE VÉRIFICATIONS DU §3.3, DANS L'ORDRE DU CONCEPT. Les codes sont
 *  ceux que l'écran affiche à côté de son bouton quand il refuse (S38) : une
 *  phrase par cause, jamais un « geht nicht » sans motif.
 */
export const FREIGABE_PRUEFUNG = Object.freeze({
  PFLICHT: "pflichtangaben_und_funktionen",
  PDF: "pdf_mass",
  RECHTE: "empfaenger_und_zonenrechte",
  PAPIER: "papierweg",
});
export const FREIGABE_PRUEFUNGEN = Object.freeze([
  FREIGABE_PRUEFUNG.PFLICHT, FREIGABE_PRUEFUNG.PDF,
  FREIGABE_PRUEFUNG.RECHTE, FREIGABE_PRUEFUNG.PAPIER,
]);

/**
 *  ① LES CHAMPS OBLIGATOIRES ET LES CORRESPONDANCES DE FONCTIONS DU MODÈLE.
 *
 *  Les champs obligatoires, c'est `offenePflicht` — la liste que le document
 *  porte déjà. Les CORRESPONDANCES DE FONCTIONS, c'est la colonne que le
 *  vordruck appelle `taetigkeit` : la lettre de la légende du modèle
 *  (A = Sipo, C = Sakra …). Une ligne de travail dont cette case est vide ne
 *  dit PAS quelle fonction a été facturée : la feuille partirait avec un trou
 *  que le bureau du donneur d'ordre refuserait, et « une position visuelle
 *  approximative ne suffit pas » (§4).
 *
 *  Rend `null` quand tout est là, sinon un refus NOMMÉ. Les lignes vides du
 *  vordruck (`leer`) ne comptent pas : elles appartiennent au formulaire.
 */
export function freigabePflichtPruefen(dokument, gabarit) {
  const d = normDokument(dokument);
  if (!d) return refus("unbekanntes_dokument");
  // 02.10.2026 — DÉCISION DE PROPRIETAIRE : « tout ne doit pas être complet pour
  // aller faire signer… dès que le LN-Manager freigeben, ça doit être
  // considéré comme complet ».
  //
  // Une Pflichtangabe ouverte REFUSAIT ici la libération. La signature, elle,
  // exige une version complète OU libérée (`darfZoneUnterschreiben`). Les deux
  // ensemble faisaient qu'un LN incomplet ne pouvait jamais être ni libéré ni
  // signé : la décision de Proprietaire serait restée lettre morte.
  //
  // Les Pflichtangaben ouvertes ne refusent donc plus la libération : c'est le
  // LN-Manager qui en prend la responsabilité, et sa décision est tracée. Elles
  // ne DISPARAISSENT pas pour autant : `zuErgaenzen` reste sur le document, et
  // l'écran les montre toujours (« Noch zu ergänzen »). Ce qui reste refusé
  // ici, c'est ce que la libération ne peut pas couvrir : une fonction de
  // travail sans correspondance au modèle (la feuille partirait avec un trou).
  const abschnitte = gabarit && Array.isArray(gabarit.abschnitte) ? gabarit.abschnitte : null;
  if (!abschnitte) {
    // Pas de gabarit lisible : on ne DÉCLARE PAS que les fonctions collent —
    // on dit qu'on n'a pas pu les lire. Un `|| []` aurait rendu la
    // vérification inerte (« le garde-fou qui cache le manque »).
    return refus("freigabe_funktion_ohne_zuordnung", {
      pruefung: FREIGABE_PRUEFUNG.PFLICHT, gelesen: null,
    });
  }
  const ohne = [];
  for (const a of abschnitte) {
    if (txt(a && a.art) !== "tabelle" || !txt(a.tabelle)) continue;
    const spalten = Array.isArray(a.spalten) ? a.spalten : [];
    if (!spalten.some((c) => c && txt(c.feld) === "taetigkeit")) continue;
    const roh = d.tabellen && Object.prototype.hasOwnProperty.call(d.tabellen, txt(a.tabelle))
      ? d.tabellen[txt(a.tabelle)] : undefined;
    if (!Array.isArray(roh)) continue;
    roh.forEach((r, i) => {
      if (!r || typeof r !== "object" || r.leer === true) return;
      // Une ligne sans nom n'est pas une ligne de travail : elle ne réclame
      // pas de fonction.
      if (!txt(r.name)) return;
      const z = dokumentZelle(d, txt(a.tabelle), i, "taetigkeit");
      if (!z.bekannt) ohne.push({ tabelle: txt(a.tabelle), zeile: i, name: txt(r.name) });
    });
  }
  if (ohne.length) {
    return refus("freigabe_funktion_ohne_zuordnung", {
      pruefung: FREIGABE_PRUEFUNG.PFLICHT, zeilen: ohne,
    });
  }
  return null;
}

/**
 *  ② LA MESURE DU PDF : pages, débordements, emplacements des signatures.
 *
 *  `plan` est le retour de `messeDokumentPdf` — ce fichier ne rend aucun PDF.
 *  Sans plan, PAS de libération : « Le manager voit le PDF complet avant de
 *  confirmer » (§3.3), et une libération posée sans mesure serait un faux vert
 *  de plus (n°452 : un débordement silencieux part chez le destinataire).
 */
export function freigabePdfPruefen(plan, gabarit) {
  if (!plan || typeof plan !== "object") {
    return refus("freigabe_ohne_pdf_mass", { pruefung: FREIGABE_PRUEFUNG.PDF, gelesen: null });
  }
  const seiten = Number(plan.seiten);
  if (!Number.isFinite(seiten) || seiten < 1) {
    return refus("freigabe_ohne_pdf_mass", { pruefung: FREIGABE_PRUEFUNG.PDF, seiten: plan.seiten == null ? null : String(plan.seiten) });
  }
  const ueber = liste(plan.ueberlaeufe);
  if (ueber === null) {
    return refus("freigabe_ohne_pdf_mass", { pruefung: FREIGABE_PRUEFUNG.PDF, ueberlaeufe: null });
  }
  if (ueber.length) {
    return refus("freigabe_pdf_laeuft_ueber", {
      pruefung: FREIGABE_PRUEFUNG.PDF,
      felder: [...new Set(ueber.map((u) => txt(u.label) || txt(u.feld)).filter(Boolean))],
    });
  }
  // LES EMPLACEMENTS DES SIGNATURES. Le plan en pose un par élément du bloc ;
  // s'il en manque un, une zone n'a pas sa place sur la feuille et son trait
  // tomberait hors cadre (« un clic hors écran reste vert » : ici, un trait
  // hors feuille resterait vert aussi).
  const erwartet = gabarit && Array.isArray(gabarit.unterschriften) ? gabarit.unterschriften.filter(Boolean).length : null;
  const gemessen = liste(plan.unterschriften);
  if (erwartet === null || gemessen === null || gemessen.length !== erwartet) {
    return refus("freigabe_ohne_unterschriftsplatz", {
      pruefung: FREIGABE_PRUEFUNG.PDF,
      erwartet, gemessen: gemessen === null ? null : gemessen.length,
    });
  }
  return null;
}

/**
 *  ③ LES DESTINATAIRES ET LES PERSONNES AUTORISÉES PAR ZONE.
 *
 *  Pour CHAQUE zone digitale du modèle, quelqu'un doit pouvoir la signer :
 *   · `funktion` — une personne planifiée sur les Schichten du document avec
 *     l'un des codes de la zone ;
 *   · `kunde` — une Sakra sur ces Schichten, puisque c'est sur SON appareil
 *     que le client signe (`darfZoneUnterschreiben`, Wortlaut 260) ;
 *   · `profil` — un compte de l'un des profils nommés ; la liste des comptes
 *     n'est pas un annuaire de ce fichier, elle arrive par `profile`. Sans
 *     elle, cette zone n'est pas DÉCLARÉE servie : elle est NON MESURÉE, et
 *     la libération le dit au lieu de passer.
 *  Et au moins un destinataire doit avoir accès à l'app : sans personne à qui
 *  l'envoyer, libérer une version ne mène nulle part (Wortlaut 248).
 */
export function freigabeRechtePruefen(dokument, gabarit, { einsaetze = null, empfaenger = null, profile = null } = {}) {
  const d = normDokument(dokument);
  if (!d) return refus("unbekanntes_dokument");
  const zonen = zonenVon(gabarit).filter((z) => !z.papier);
  if (!zonen.length) {
    return refus("freigabe_zone_ohne_person", { pruefung: FREIGABE_PRUEFUNG.RECHTE, zonen: [] });
  }
  const ein = liste(einsaetze);
  // 23.12.2026 · LN BÜRO : aucune Sakra ne tient l'appareil. Le Bauüberwacher signe le PDF reçu PAR E-MAIL, après la
  // Freigabe : ni le plan ni les cloches du terrain ne disent s'il est servi, et leur absence refusait la libération.
  const buero = istInfragoBueroGabarit(gabarit);
  const ohne = [];
  for (const z of zonen) {
    const art = txt(z.recht && z.recht.art);
    if (buero && art === RECHT_ART.KUNDE) continue;
    if (art === RECHT_ART.FUNKTION || art === RECHT_ART.KUNDE) {
      // LE PLAN N'A PAS ÉTÉ LU : on ne refuse pas, et on ne déclare pas servi
      // non plus. Qui est planifié sur les Schichten ne se devine pas depuis la
      // fiche du document, et cette porte ne lit que le magasin des documents.
      // Un refus ici aurait fermé la libération à tout appelant qui n'a pas le
      // plan en main (le Postfach du LN, par exemple) ; une acceptation l'aurait
      // déclarée vérifiée sans l'avoir été. La troisième voie est la seule juste :
      // la vérification N'A PAS EU LIEU, et `freigabePruefen` le DIT par
      // `nichtGemessen` — la décision rangée ne compte alors que trois preuves
      // examinées, pas quatre.
      if (ein === null) continue;
      const codes = art === RECHT_ART.KUNDE ? SAKRA_CODES : (z.recht.codes || []);
      const leute = personenMitCodes(ein, codes);
      if (!leute.length) ohne.push({ zone: z.id, label: z.label, codes: codes.map(txt) });
      continue;
    }
    if (art === RECHT_ART.PROFIL) {
      // ------------------------------------------------------------
      //  UNE ZONE DE PROFIL SE JUGE SUR LE DROIT, PAS SUR UN DÉNOMBREMENT.
      //
      //  Combien de comptes « Einsatzleitung » existent, le client ne le sait
      //  pas : il n'y a pas d'annuaire des comptes dans le navigateur, et
      //  prétendre en avoir un serait inventer. Ce qui EST connaissable, c'est
      //  que la matrice connaît ce profil : la zone a donc un ayant droit
      //  possible, et la porte de signature (`darfZoneUnterschreiben`) le
      //  vérifiera sur le compte RÉEL au moment du geste.
      //
      //  Quand l'appelant DONNE une liste de comptes, la vérification se SERRE :
      //  un compte de l'un de ces profils doit s'y trouver. C'est l'esprit de
      //  tout ce fichier — on mesure ce qu'on a, on ne devine pas le reste, et
      //  on ne refuse pas sur un inconnu qui n'est pas mesurable depuis ici.
      // ------------------------------------------------------------
      const drolen = (z.recht.drolen || []).map(txt).filter(Boolean);
      if (!drolen.some((d0) => istProfil(d0))) {
        ohne.push({ zone: z.id, label: z.label, drolen, grund: "unbekanntes_profil" });
        continue;
      }
      const kandidaten = liste(profile);
      if (kandidaten !== null && !kandidaten.some((p) => drolen.includes(txt(p && p.drole)))) {
        ohne.push({ zone: z.id, label: z.label, drolen, konten: kandidaten.length });
      }
      continue;
    }
    ohne.push({ zone: z.id, label: z.label, recht: art || null });
  }
  if (ohne.length) return refus("freigabe_zone_ohne_person", { pruefung: FREIGABE_PRUEFUNG.RECHTE, zonen: ohne });
  // LES DESTINATAIRES, ET LA MÊME TROISIÈME VOIE. `null` = la liste n'a pas été
  // lue : rien n'est refusé, rien n'est déclaré. `[]` ou une liste où personne
  // n'a d'adresse de cloche = elle A été lue, et il n'y a personne à qui envoyer
  // la version libérée : là, le refus est un fait.
  const leser = liste(empfaenger);
  if (!buero && leser !== null && !leser.some((p) => p && txt(p.an))) {
    return refus("keine_empfaenger", { pruefung: FREIGABE_PRUEFUNG.RECHTE, gelesen: leser.length });
  }
  return null;
}

/**
 *  CE QUI A VRAIMENT ÉTÉ VÉRIFIÉ, ET CE QUI NE POUVAIT PAS L'ÊTRE.
 *
 *  Les quatre vérifications du §3.3 ne demandent pas les mêmes choses : la
 *  première tient dans le document et son modèle, la deuxième exige une MESURE
 *  du PDF, la troisième exige le PLAN et les destinataires. Un appelant qui n'a
 *  pas le plan en main ne peut pas faire la troisième — et c'est une
 *  information, pas une faute.
 *
 *  Rend `{ gemessen, nichtGemessen }` : deux listes de codes, et leur réunion
 *  est toujours les quatre. La décision rangée n'inscrit comme PREUVES
 *  EXAMINÉES que `gemessen` : une libération faite sans le plan dit trois
 *  vérifications, pas quatre, et le dossier ne prétend rien.
 */
export function freigabeGemessen(gabarit, { plan = null, einsaetze = null, empfaenger = null } = {}) {
  const gemessen = [];
  const nicht = [];
  const lesbar = !!(gabarit && typeof gabarit === "object" && Array.isArray(gabarit.abschnitte));
  (lesbar ? gemessen : nicht).push(FREIGABE_PRUEFUNG.PFLICHT);
  (plan && typeof plan === "object" ? gemessen : nicht).push(FREIGABE_PRUEFUNG.PDF);
  // La troisième n'est MESURÉE que si le plan des Schichten ET les destinataires
  // ont été lus : les deux moitiés du §3.3 ③, et une seule ne suffit pas.
  (liste(einsaetze) !== null && liste(empfaenger) !== null ? gemessen : nicht).push(FREIGABE_PRUEFUNG.RECHTE);
  (lesbar ? gemessen : nicht).push(FREIGABE_PRUEFUNG.PAPIER);
  return { gemessen, nichtGemessen: nicht };
}

/**
 *  ④ LA PRÉSENCE D'UN PARCOURS PAPIER POUR LES OBLIGATIONS MANUSCRITES.
 *
 *  §3.3, quatrième vérification, et §7 : « Le papier reste praticable jusqu'au
 *  bout. » Une obligation manuscrite n'est tenable que si la feuille qui la
 *  porte s'imprime — donc si le plan du PDF existe et place la case. Une
 *  obligation déclarée que le gabarit ne situe NULLE PART (ni dans le bloc des
 *  signatures, ni dans une colonne d'une table du document) n'a pas de chemin :
 *  personne ne pourra jamais la fermer, et le dossier attendrait pour
 *  l'éternité.
 */
/**
 *  BUGS-947/S058-2, S058-3 — OU LE PLAN PLACE-T-IL CETTE OBLIGATION ?
 *
 *  Le commentaire ci-dessous promettait que la vérification regarde « si le
 *  plan du PDF existe ET PLACE LA CASE », et que « une obligation déclarée que
 *  le gabarit ne situe NULLE PART n'a pas de chemin ». Le code ne regardait
 *  que le libellé et le nombre de pages : un plan qui ne porte pas la case
 *  passait au vert. Un plan périmé, ou mesuré sur un autre gabarit que celui
 *  qui déclare les obligations, libérait donc un document dont une obligation
 *  manuscrite n'avait aucune place pour être fermée.
 *
 *  Rend l'emplacement (`{ seite, art, … }`) ou `null`. Une obligation de
 *  colonne se cherche dans la table qui la porte ; une obligation de zone, par
 *  son id dans le bloc des signatures — ou par son libellé quand le gabarit
 *  n'a pas nommé la zone (`papierPflichten` lui donne alors un id de secours).
 *
 *  SON NOM N'EST PAS `planOrt` : `planOrt` est déjà, dans la maison, l'ADRESSE
 *  du chantier passée aux écrans du Kasten (App.jsx l.12213 → SchichtDetail,
 *  NachweisPanel, KastenAuftrag). Deux sens sous un seul nom est un piège muet
 *  — celui qui importe le mauvais ne voit aucune erreur de compilation.
 */
/**
 *  l-revue-b (11.11.2026) — LA PIÈCE A-T-ELLE QUITTÉ LA MAISON ?
 *
 *  La maison avait déjà tranché le critère, en toutes lettres, dans
 *  `ablage.js` (l.1222) : « `versenden` et `teilen` figent, eux : la pièce a
 *  quitté la maison » — et `heruntergeladen` ne fige pas, parce qu'un fichier
 *  descendu sur son propre appareil n'est pas un artefact parti.
 *
 *  Mais la QUESTION était écrite deux fois, et les deux copies avaient déjà
 *  divergé : `versenden` listait trois états, `korrigieren` quatre. « Deux
 *  copies d'une règle finissent par différer » : elle n'a plus qu'un corps,
 *  ici, à côté d'`istVerteilt` qu'elle appelle.
 *
 *  LES QUATRE ÉTATS. `gesendet` est le fait que le bouton « Als gesendet
 *  markieren » affirme — « für ein Dokument, das außerhalb der App verschickt
 *  wurde (E-Mail, Papier) ». Les trois autres (`zurück`, `unterschrieben`,
 *  `abgelehnt`) ne s'atteignent QUE depuis `gesendet` (`DOKUMENT_UEBERGAENGE`,
 *  objekt.js) : ils disent donc la même chose, plus tard.
 *
 *  `archiviert` n'est PAS dans la liste : il est déjà refusé partout comme
 *  état clos (`eingefroren`), et le confondre avec « parti » dirait à
 *  l'appelant d'en tirer une version neuve alors que rien ne se tire d'un
 *  document clos.
 *
 *  ET CE N'EST PAS LA QUESTION DE `ablage.js` l.1830 ET l.1981, qui gardent
 *  leur propre lecture — volontairement, et il ne faut PAS les unifier avec
 *  celle-ci. Elles demandent « faut-il GARDER la feuille déjà rangée plutôt
 *  que la refabriquer ? », et pour cela `archiviert` compte aussi : la feuille
 *  d'un document clos ne se refabrique certainement pas. Celle-ci demande
 *  « la pièce est-elle PARTIE, donc faut-il une version neuve ? », où
 *  `archiviert` serait une réponse fausse. Deux questions, deux lectures ; le
 *  nom de chacune le dit.
 */
export function istUnterwegs(dokument) {
  const d = dokument && typeof dokument === "object" ? dokument : null;
  if (!d) return false;
  if (istVerteilt(d)) return true;
  return [Z_GESENDET, Z_ZURUECK, Z_UNTERSCHRIEBEN, Z_ABGELEHNT].includes(d.zustand);
}

export function planPlatzFuer(plan, pflicht) {
  const bloecke = plan && typeof plan === "object" && Array.isArray(plan.bloecke) ? plan.bloecke : null;
  if (!bloecke || !pflicht || typeof pflicht !== "object") return null;
  if (pflicht.quelle === "spalte") {
    const tab = txt(pflicht.tabelle);
    const sp = txt(pflicht.spalte);
    const b = bloecke.find((x) => x && x.art === "tabelleKopf" && txt(x.tabelle) === tab
      && (Array.isArray(x.spalten) ? x.spalten : []).some((c) => txt(c && c.feld) === sp));
    return b ? { seite: b.seite, art: "tabelle", tabelle: tab, spalte: sp } : null;
  }
  const id = txt(pflicht.id);
  const label = txt(pflicht.label);
  const passt = (f) => (txt(f && f.id) && txt(f.id) === id) || (label && txt(f && f.label) === label);
  const b = bloecke.find((x) => x && x.art === "unterschriften"
    && (Array.isArray(x.felder) ? x.felder : []).some(passt));
  return b ? { seite: b.seite, art: "unterschrift", id, label } : null;
}

export function freigabePapierPruefen(dokument, gabarit, plan) {
  const pflichten = papierPflichten(gabarit, dokument);
  if (pflichten === null) {
    return refus("freigabe_ohne_papierweg", { pruefung: FREIGABE_PRUEFUNG.PAPIER, gelesen: null });
  }
  if (!pflichten.length) return null;
  if (!plan || typeof plan !== "object" || !(Number(plan.seiten) >= 1)) {
    return refus("freigabe_ohne_papierweg", {
      pruefung: FREIGABE_PRUEFUNG.PAPIER,
      pflichten: pflichten.map((p) => p.label),
    });
  }
  //  BUGS-947/S058-2, S058-3 — DEUX FILTRES, PAS UN. Une obligation sans
  //  libellé reste refusée comme avant ; et, ce que la promesse ci-dessus
  //  exigeait sans que le code le fasse, une obligation que le plan ne SITUE
  //  nulle part est refusée aussi : personne ne pourrait jamais la fermer.
  const ohneLabel = pflichten.filter((p) => !txt(p.label));
  if (ohneLabel.length) {
    return refus("freigabe_ohne_papierweg", {
      pruefung: FREIGABE_PRUEFUNG.PAPIER, pflichten: ohneLabel.map((p) => p.id),
    });
  }
  //  Le plan n'est interroge que s'il PORTE une mise en page (`bloecke`). Un
  //  plan trop maigre pour qu'on y cherche quoi que ce soit ne prouve pas
  //  qu'une case manque : refuser dessus serait tirer un verdict d'une
  //  absence. Ce que la maison sait, elle le verifie ; ce qu'elle ne peut pas
  //  lire, elle ne l'invente pas.
  if (Array.isArray(plan.bloecke)) {
    const ohneOrt = pflichten.filter((p) => !planPlatzFuer(plan, p));
    if (ohneOrt.length) {
      return refus("freigabe_ohne_papierweg", {
        pruefung: FREIGABE_PRUEFUNG.PAPIER, pflichten: ohneOrt.map((p) => p.id),
        grund: "kein_platz_im_plan",
      });
    }
  }
  return null;
}

/**
 *  LES QUATRE VÉRIFICATIONS, DANS L'ORDRE, ET LA PREMIÈRE QUI REFUSE ARRÊTE
 *  TOUT. Rend `{ refus }` ou `{ pruefungen }` — les quatre codes, pour que
 *  l'écran puisse montrer ce qui a été VÉRIFIÉ et pas seulement ce qui a
 *  manqué.
 *
 *  Une version DÉJÀ libérée ne se libère pas deux fois : le refus le dit et
 *  nomme qui l'a libérée, pour que le second manager ne croie pas avoir raté
 *  son geste.
 */
export function freigabePruefen(dokument, gabarit, { plan = null, einsaetze = null, empfaenger = null, profile = null } = {}) {
  const d = normDokument(dokument);
  if (!d) return { refus: refus("unbekanntes_dokument") };
  if ([Z_ARCHIVIERT, Z_ABGELEHNT].includes(d.zustand)) {
    return { refus: refus("nicht_mehr_unterschreibbar", { zustand: d.zustand }) };
  }
  const schon = freigabeStand(d);
  if (schon) return { refus: refus("freigabe_schon_erteilt", { von: schon.von, am: schon.am, version: schon.version }) };
  for (const nein of [
    freigabePflichtPruefen(d, gabarit),
    freigabePdfPruefen(plan, gabarit),
    freigabeRechtePruefen(d, gabarit, { einsaetze, empfaenger, profile }),
    freigabePapierPruefen(d, gabarit, plan),
  ]) {
    if (nein) return { refus: nein };
  }
  // `pruefungen` ne liste QUE ce qui a été vérifié. La tentation était de rendre
  // les quatre codes dès que rien n'a refusé : une vérification qui n'a pas eu
  // lieu se serait alors inscrite au dossier comme une preuve examinée, et c'est
  // le faux vert que tout ce fichier refuse.
  const { gemessen, nichtGemessen } = freigabeGemessen(gabarit, { plan, einsaetze, empfaenger });
  return { pruefungen: gemessen, nichtGemessen };
}

/**
 *  ============================================================
 *  LA LIBÉRATION EST UNE DÉCISION, ET LA LISTE DES DÉCISIONS EST CELLE DE
 *  WORTLAUT 266 (convergence du 01.10 avec l'agent L3).
 *
 *  Ce fichier avait d'abord son propre champ `freigabe` sur la version. L3
 *  avait déjà posé, et fusionné, un modèle de DÉCISIONS sur la version —
 *  `entscheidungen: [{ art, am, von, version, grund, beweise, … }]`, dont
 *  l'une des sortes est précisément `freigabe`. Deux endroits pour un même
 *  fait auraient divergé au premier correctif, et l'un des deux aurait fini
 *  par mentir. Le champ est parti ; ce qui reste, ce sont des LECTURES.
 *
 *  CE QUE LE PALIER 2 AJOUTE, ET QUI N'ÉTAIT PAS LÀ : les quatre
 *  vérifications du §3.3 avant la décision, le PDF CONTRÔLÉ rangé avec son
 *  empreinte (dans `nachher`), les quatre codes de vérification inscrits
 *  comme preuves examinées (dans `beweise`), et le RETRAIT — une décision de
 *  plus, parce qu'« une décision ne s'efface pas ».
 *  ============================================================
 */

/** La libération de CETTE version, ou `null`. Deux raisons de rendre `null` :
 *  aucune libération n'a été posée, ou la DERNIÈRE décision de la paire
 *  (libération, retrait) est un retrait. Une libération rangée sur une AUTRE
 *  version ne vaut pas non plus pour celle-ci : c'est tout le point du §6.1. */
export function freigabeStand(dokument) {
  const d = normDokument(dokument);
  if (!d) return null;
  // La règle vit dans `objekt.js` (`letzteFreigabe`), lue aussi par la signature.
  const letzte = letzteFreigabe(d);
  if (!letzte) return null;
  const n = letzte.nachher && typeof letzte.nachher === "object" ? letzte.nachher : null;
  return {
    von: letzte.von, am: letzte.am, version: letzte.version, grund: letzte.grund,
    // Le PDF CONTRÔLÉ — celui que le manager a vu — et son empreinte. C'est
    // sur CE contenu que les signatures porteront, et l'empreinte est celle de
    // l'`ausgabe` (nachtrag 3), jamais un second hachage.
    dateiId: n && txt(n.dateiId) ? txt(n.dateiId) : null,
    empreinte: n && txt(n.empreinte) ? txt(n.empreinte) : null,
    // Les quatre vérifications réellement passées, inscrites comme preuves
    // examinées. `null` = la décision ne les nomme pas (une libération posée
    // par une version du code d'avant le palier 2) ; ce n'est pas « aucune ».
    pruefungen: letzte.beweise,
    label: BEREIT_ZUR_UNTERSCHRIFT,
  };
}

/** « Bereit zur Unterschrift » se LIT, il ne se stocke pas comme un état. */
export const istFreigegeben = (dokument) => !!freigabeStand(dokument);

/**
 *  LE RETRAIT DE LA LIBÉRATION — « Une modification ultérieure du brouillon
 *  retire cette libération » (§3.3).
 *
 *  IL N'EFFACE RIEN. La règle du Wortlaut 266 est nette : « une décision ne
 *  s'efface pas ». Effacer l'entrée aurait fait disparaître du dossier le fait
 *  qu'un manager avait, à telle heure, libéré ce contenu-là. Le retrait est
 *  donc une décision de PLUS, ajoutée à la suite, et `freigabeStand` lit la
 *  dernière des deux.
 *
 *  Rend `null` quand il n'y avait rien à retirer (et c'est une réponse, pas un
 *  refus), sinon `{ dokument, freigabe, eintrag }` : le document avec le
 *  retrait inscrit, la libération qui ne vaut plus, et l'entrée posée.
 */
export function freigabeZuruecknehmen(dokument, { am = null, von = null, grund = "" } = {}) {
  const d = normDokument(dokument);
  if (!d) return null;
  const alt = freigabeStand(d);
  if (!alt) return null;
  const eintrag = entscheidungEintrag({
    art: D_FREIGABE_ZURUECK, am: txt(am), von: txt(von), version: d.version,
    grund: txt(grund) || "Freigabe zur Unterschrift zurückgenommen",
  });
  // Sans auteur ni heure, ce n'est pas une décision : plutôt que d'effacer la
  // libération en silence, on ne touche à rien et on le dit par `null`.
  if (!eintrag) return null;
  const schritt = {
    von: d.zustand, nach: d.zustand, am: txt(am) || null, wer: txt(von) || null,
    grund: eintrag.grund,
  };
  return {
    dokument: { ...d, entscheidungen: [...d.entscheidungen, eintrag], verlauf: [...d.verlauf, schritt] },
    freigabe: alt, eintrag,
  };
}

// ============================================================
//  ② LA VERSION DISTRIBUÉE EST CONSERVÉE (§3.3, §6.1).
// ============================================================

/** Les chemins par lesquels une version QUITTE la maison. Chacun est un fait
 *  distinct ; aucun ne se déduit d'un autre (§3.4). */
export const VERTEIL_WEG = Object.freeze({ APP: "app", TEILEN: "teilen", HERUNTERLADEN: "herunterladen" });

/**
 *  LA MARQUE DE DISTRIBUTION. Dès qu'elle est posée, le contenu de cette
 *  version est ARRÊTÉ — « dès qu'une version est envoyée, son contenu
 *  distribué est conservé » (§3.3), et cela VAUT SANS SIGNATURE : c'est la
 *  différence entre ce palier et `inhaltGesperrt`, qui n'arrêtait le contenu
 *  qu'à la première signature. Le PDF parti reste retrouvable par son
 *  `dateiId` : les artefacts successifs sont conservés, jamais régénérés en
 *  silence (§6.1).
 *
 *  Elle ne se REMPLACE PAS : la PREMIÈRE distribution fait foi. Un second
 *  envoi de la même version ajoute un fait de circulation, il ne réécrit pas
 *  la pièce qui est déjà partie chez quelqu'un.
 */
export function verteiltEintrag({ am = null, von = null, dateiId = null, empreinte = null, weg = null } = {}) {
  const e = {
    am: txt(am) || null, von: txt(von) || null,
    dateiId: txt(dateiId) || null, empreinte: txt(empreinte) || null,
    weg: Object.values(VERTEIL_WEG).includes(txt(weg)) ? txt(weg) : null,
  };
  return e.am && e.dateiId && e.weg ? e : null;
}

export function verteiltStand(dokument) {
  const d = normDokument(dokument);
  if (!d || !d.verteilt) return null;
  return verteiltEintrag(d.verteilt);
}

/** Cette version est-elle partie ? Si oui, son contenu ne se réécrit plus :
 *  une correction produit la version SUIVANTE (chaînée, sans signature et
 *  sans libération copiée), et c'est la porte qui la fabrique. */
export const istVerteilt = (dokument) => !!verteiltStand(dokument);

// ============================================================
//  ③ LES QUATRE ÉVÉNEMENTS DE CIRCULATION (§3.4, §5).
// ============================================================

/**
 *  QUATRE FAITS DISTINCTS, ET RIEN N'EST DÉDUIT (§3.4 : « Le Cockpit ne déduit
 *  ni réception ni lecture WhatsApp de l'ouverture du partage »).
 *
 *   · `app_gesendet`     l'envoi a été CONFIRMÉ dans l'app (les cloches sont
 *                        parties, la porte l'a constaté) ;
 *   · `app_geoeffnet`    l'écran du document s'est OUVERT depuis la cloche.
 *                        Ce n'est pas « lu », c'est « ouvert » ;
 *   · `whatsapp_angefragt` le partage a été DEMANDÉ. Jamais « livré » : la
 *                        fenêtre de partage du téléphone ne rend pas compte ;
 *   · `heruntergeladen`  le PDF est descendu sur un appareil.
 */
export const UMLAUF_ART = Object.freeze({
  GESENDET: "app_gesendet",
  GEOEFFNET: "app_geoeffnet",
  GETEILT_ANGEFRAGT: "whatsapp_angefragt",
  HERUNTERGELADEN: "heruntergeladen",
});
const UMLAUF_ARTEN = Object.freeze(Object.values(UMLAUF_ART));

export function umlaufEintrag({ art = null, am = null, von = null, maId = null, version = null, dateiId = null, anzahl = null, an = null } = {}) {
  const a = txt(art);
  if (!UMLAUF_ARTEN.includes(a)) return null;
  const e = {
    art: a, am: txt(am) || null, von: txt(von) || null, maId: txt(maId) || null,
    version: Number(version) > 0 ? Number(version) : null,
    dateiId: txt(dateiId) || null,
    anzahl: Number.isFinite(Number(anzahl)) && Number(anzahl) >= 0 ? Number(anzahl) : null,
    // 01.10.2026 · Q-B1 ⑥ — À QUI la cloche est partie (les adresses de
    // l'envoi). C'est ce que `versenden` relit pour ne pas resonner au second
    // clic. `null` = non relevé (un envoi d'avant ce champ) : on ne sait pas
    // qui l'a reçu, et ce n'est pas « personne ».
    an: Array.isArray(an) ? an.map(txt).filter(Boolean) : null,
  };
  return e.am ? e : null;
}

/**
 *  AJOUTE UN FAIT, SANS DOUBLON QUAND LE FAIT EST LE MÊME.
 *
 *  L'OUVERTURE est idempotente PAR PERSONNE ET PAR VERSION (§3.4 : « porte
 *  `geoeffnet(id, { von })`, idempotente par personne et version ») : la même
 *  personne qui rouvre deux fois le même document n'a pas ouvert deux fois un
 *  document — elle l'a ouvert. Les trois autres faits S'EMPILENT : deux envois
 *  sont deux envois, deux téléchargements deux téléchargements, et les taire
 *  ferait disparaître une sortie de la maison.
 *
 *  Rend `{ refus }`, ou `{ dokument, eintrag, wiederholung }`.
 */
export function umlaufHinzufuegen(dokument, eintrag) {
  const d = normDokument(dokument);
  if (!d) return { refus: refus("unbekanntes_dokument") };
  const e = umlaufEintrag(eintrag || {});
  if (!e) {
    const a = txt(eintrag && eintrag.art);
    // Deux manques, deux refus : une sorte inconnue, ou une sorte connue sans
    // son heure. « Un refus dit son motif », et les confondre ferait chercher
    // une faute de nom là où il manque une date.
    return UMLAUF_ARTEN.includes(a)
      ? { refus: refus("umlauf_ohne_zeit", { art: a }) }
      : { refus: refus("umlauf_unbekannte_art", { art: a || null }) };
  }
  if (e.art === UMLAUF_ART.GEOEFFNET && !e.von && !e.maId) {
    return { refus: refus("umlauf_ohne_person", { art: e.art }) };
  }
  const alt = d.umlauf === null ? [] : d.umlauf.map(umlaufEintrag).filter(Boolean);
  if (e.art === UMLAUF_ART.GEOEFFNET) {
    const schon = alt.find((x) => x.art === UMLAUF_ART.GEOEFFNET
      && x.version === e.version
      //  BUGS-947/S058-6 — QUAND UN DES DEUX COTES N'A PAS D'IDENTIFIANT, LE
      //  NOM DECIDE. Le nouveau fait portant un maId ne se comparait qu'aux
      //  maId : une ouverture ancienne relevee au nom seul (maId null) ne
      //  correspondait jamais, et la meme personne sur la meme version etait
      //  rangee comme ayant ouvert deux fois.
      && ((e.maId && x.maId === e.maId)
        || ((!e.maId || !x.maId) && gleicherName(x.von, e.von))));
    if (schon) return { dokument: d, eintrag: schon, wiederholung: true };
  }
  // 18.10.2026 · train 4 — UN TÉLÉCHARGEMENT DOUBLÉ EN VOL EST UN FAIT, PAS
  // DEUX. Même personne, même version, à moins d'une minute : c'est le double
  // clic de l'écran (mesuré par la course : deux appels en vol posaient deux
  // entrées d'umlauf). Un VRAI second téléchargement, plus tard, reste
  // compté — heruntergeladenMal est un compte voulu. Même partage que
  // GEOEFFNET ci-dessus et que anschlaege.erstellen (la borne de la minute,
  // vague 6 du train) ; vaut aussi pour la demande de partage.
  if (e.art === UMLAUF_ART.HERUNTERGELADEN || e.art === UMLAUF_ART.GETEILT_ANGEFRAGT) {
    const schon = alt.find((x) => x.art === e.art
      && x.version === e.version
      && ((e.maId && x.maId === e.maId)
        || ((!e.maId || !x.maId) && gleicherName(x.von, e.von)))
      && Number.isFinite(Date.parse(x.am)) && Number.isFinite(Date.parse(e.am))
      && Math.abs(Date.parse(e.am) - Date.parse(x.am)) < 60 * 1000);
    if (schon) return { dokument: d, eintrag: schon, wiederholung: true };
  }
  return { dokument: { ...d, umlauf: [...alt, e] }, eintrag: e, wiederholung: false };
}

/**
 *  CE QUE LA CIRCULATION DE CETTE VERSION RACONTE. Les faits d'une AUTRE
 *  version n'entrent pas : un envoi de la v1 ne dit rien de la v2.
 *  `null` sur une sorte = ce fait n'a pas été observé. `umlauf: null` sur le
 *  document (rien n'a jamais été relevé) rend `gelesen: false` : le lecteur ne
 *  peut pas prendre « non relevé » pour « rien n'est parti ».
 */
export function umlaufStand(dokument) {
  const d = normDokument(dokument);
  if (!d) return null;
  const alle = d.umlauf === null ? null : d.umlauf.map(umlaufEintrag).filter(Boolean);
  const meine = alle === null ? null : alle.filter((e) => e.version === null || e.version === d.version);
  const letzter = (art) => {
    if (meine === null) return null;
    const traf = meine.filter((e) => e.art === art);
    return traf.length ? traf[traf.length - 1] : null;
  };
  const zahl = (art) => (meine === null ? null : meine.filter((e) => e.art === art).length);
  return {
    gelesen: alle !== null,
    gesendet: letzter(UMLAUF_ART.GESENDET), gesendetMal: zahl(UMLAUF_ART.GESENDET),
    geoeffnet: letzter(UMLAUF_ART.GEOEFFNET), geoeffnetVon: meine === null ? null
      : [...new Set(meine.filter((e) => e.art === UMLAUF_ART.GEOEFFNET).map((e) => e.von).filter(Boolean))],
    geteiltAngefragt: letzter(UMLAUF_ART.GETEILT_ANGEFRAGT), geteiltMal: zahl(UMLAUF_ART.GETEILT_ANGEFRAGT),
    heruntergeladen: letzter(UMLAUF_ART.HERUNTERGELADEN), heruntergeladenMal: zahl(UMLAUF_ART.HERUNTERGELADEN),
  };
}

// ============================================================
//  ④ LES DEUX DEMANDES DE CORRECTION, ET LE REFUS DU DIGITAL (§3.2, §3.5).
// ============================================================

/**
 *  TROIS MOTIFS, ET ILS NE DISENT PAS LA MÊME CHOSE (§5 : « “Refus du
 *  digital”, “demande de correction” et “refus du contenu” sont des motifs
 *  différents »).
 *
 *   · `feld`   le TERRAIN dit « Angaben stimmen nicht » et nomme les cellules.
 *              Le manager tranche ; le receveur garde ses droits de réception
 *              et de signature (§3.2) ;
 *   · `kunde`  le CLIENT demande une correction depuis le mode client, sous le
 *              nom qu'il déclare (§3.5, décision 3) ;
 *   · `papier` « Auf Papier unterschreiben ». C'est un CHOIX DE CANAL, tracé,
 *              et « Demander le papier ne signifie pas refuser la
 *              prestation » (§3.5). Il n'ouvre donc AUCUNE tâche de correction
 *              pour le manager : rien n'est à corriger.
 */
/**
 *  QUATRE ARTS, ET LA DIRECTION EST LE POINT.
 *
 *  Wortlaut 266 (§4) a posé la demande du MANAGER : il demande au terrain la
 *  zone ou la pièce qui manque. Le concept LN digital pose les trois autres, et
 *  elles vont dans l'AUTRE sens — le terrain, puis le client, demandent au
 *  manager. La direction n'est pas devinable du reste de l'entrée, et une tâche
 *  posée au mauvais acteur ne serait jamais faite : c'est pour cela que
 *  `anfrageArt` existe sur la décision, et qu'il est NOMMÉ.
 */
export const KORREKTUR_ANFRAGE_ART = Object.freeze({
  MANAGER: "manager", FELD: "feld", KUNDE: "kunde", PAPIER: "papier",
});
const ANFRAGE_ARTEN = Object.freeze(Object.values(KORREKTUR_ANFRAGE_ART));

/** Le titre de chaque motif, tel qu'un écran le montre. Le choix du papier
 *  porte le SIEN, pour que personne ne le lise comme une demande de correction
 *  ni comme un refus de la prestation (§3.5). Tenu par un banc, comme
 *  `DIMENSION_LABEL`, et pour la même raison. */
export const KORREKTUR_ANFRAGE_LABEL = Object.freeze({
  [KORREKTUR_ANFRAGE_ART.MANAGER]: "Vom Manager: Korrektur angefordert",
  [KORREKTUR_ANFRAGE_ART.FELD]: "Vom Feld: Angaben stimmen nicht",
  [KORREKTUR_ANFRAGE_ART.KUNDE]: "Vom Kunden: Korrektur angefordert",
  [KORREKTUR_ANFRAGE_ART.PAPIER]: "Auf Papier unterschreiben",
});

/** Les deux phrases qui disent si une demande attend une DÉCISION, ou si elle
 *  ne fait que changer le chemin. */
export const KORREKTUR_ANFRAGE_LAGE = Object.freeze({
  aufgabe: "Entscheidung des Managers offen",
  kanal: "Kein Leistungsabbruch — nur der Weg ändert sich",
});

/**
 *  UNE DEMANDE, LUE D'UNE DÉCISION. L'écrivain est `entscheidungEintrag`
 *  (objekt.js, Wortlaut 266) : cette fonction ne RANGE rien, elle TRADUIT une
 *  décision de sorte `korrektur_angefordert` en ce qu'un lecteur en attend —
 *  son art, ses cellules nommées, et les deux choses qu'il ne doit pas avoir à
 *  redéduire lui-même.
 *
 *  `null` quand ce n'en est pas une : une autre sorte, un art inconnu, ou pas
 *  de motif. Une demande sans motif n'est pas une demande (« un refus exige son
 *  motif », 09.08) : une tâche posée au manager sans dire ce qui cloche
 *  l'enverrait relire tout le document.
 */
export function korrekturAnfrageAusEntscheidung(e) {
  const n = entscheidungEintrag(e);
  if (!n || n.art !== D_KORREKTUR) return null;
  const a = ANFRAGE_ARTEN.includes(n.anfrageArt) ? n.anfrageArt : null;
  if (!a || !n.grund) return null;
  return {
    art: a, von: n.von, am: n.am, version: n.version, grund: n.grund, ...(n.grundCode ? { grundCode: n.grundCode } : {}),   // B-06 (K1E-08) : le code du motif choisi, s'il y en a un
    // `null` = le demandeur n'a nommé AUCUNE cellule (il parle du document) ;
    // `[]` = il a ouvert la liste et n'en a coché aucune. Les deux ne se lisent
    // pas pareil, et une demande sans cellule reste une demande.
    zellen: n.zellen,
    // Posé ICI, pour qu'aucun lecteur n'ait à le redéduire : un refus du
    // digital n'est pas un refus de la prestation, et il n'ouvre pas de tâche.
    keineLeistungsablehnung: true,
    aufgabe: a !== KORREKTUR_ANFRAGE_ART.PAPIER,
  };
}

/** Les demandes de CETTE version, dans l'ordre où elles sont arrivées.
 *  `null` = le document n'a pas été lu ; `[]` = lu, aucune demande. */
export function korrekturAnfragen(dokument) {
  const d = normDokument(dokument);
  if (!d) return null;
  //  BUGS-947/S058-7 — UNE DEMANDE SANS VERSION NE VAUT PLUS POUR TOUTES.
  //  Le filtre gardait `a.version === null` sur CHAQUE version : une demande
  //  faite sur la v1 restait ouverte sur la v2, la v3, et pour toujours — elle
  //  bloquait des fassungen qui n'existaient pas quand elle a ete posee.
  //  L'ecrivain (`ablage.korrekturAnfordern`) timbre toujours la version de la
  //  piece ; seules des donnees anterieures a ce champ peuvent en manquer, et
  //  une demande qui ne dit pas de quelle version elle parle ne peut pas etre
  //  affirmee de celle-ci.
  return d.entscheidungen
    .map(korrekturAnfrageAusEntscheidung).filter(Boolean)
    .filter((a) => a.version === d.version);
}

/** Celles qui demandent une DÉCISION du manager. Le choix du papier n'en est
 *  pas une : il n'y a rien à corriger. */
export function korrekturAnfragenOffen(dokument) {
  const alle = korrekturAnfragen(dokument);
  return alle === null ? null : alle.filter((a) => a.aufgabe);
}

// ============================================================
//  ⑤ LE RESPONSABLE DE COLLECTE (§3.4).
// ============================================================

export const SAMMEL_GRUND = Object.freeze({ SCHICHT: "schicht", PROFIL: "profil" });

/**
 *  QUI PEUT ÊTRE RESPONSABLE DE COLLECTE. Pas d'annuaire neuf (nachtrag 5) :
 *   · les personnes des Einsätze du document qui portent un code Sakra/SA —
 *     celles-là mêmes qui répondent du Nachweis de leur Schicht (n°94) ;
 *   · les comptes dont le profil est nommé par le `recht` d'une zone digitale
 *     du modèle. La liste de ces comptes arrive par `profile` : ce fichier
 *     n'interroge aucune matrice, il croise ce qu'on lui donne.
 *
 *  Rend `[]` quand on a lu et qu'il n'y a personne, `null` quand on n'a rien
 *  pu lire (ni Einsätze, ni comptes) : « Zuständige Person fehlt » n'est pas
 *  la même phrase que « on n'a pas regardé ».
 */
export function sammelKandidaten(einsaetze, gabarit, { profile = null } = {}) {
  const ein = liste(einsaetze);
  const comptes = liste(profile);
  if (ein === null && comptes === null) return null;
  const zonen = zonenVon(gabarit).filter((z) => !z.papier);
  const out = new Map();
  for (const name of (ein === null ? [] : personenMitCodes(ein, SAKRA_CODES))) {
    out.set(name.toLowerCase(), { name, maId: null, an: null, drole: null, grund: SAMMEL_GRUND.SCHICHT });
  }
  const drolen = new Set(zonen
    .filter((z) => txt(z.recht && z.recht.art) === RECHT_ART.PROFIL)
    .flatMap((z) => (z.recht.drolen || []).map(txt)));
  for (const p of comptes === null ? [] : comptes) {
    const name = txt(p && p.name);
    if (!name || !drolen.has(txt(p.drole))) continue;
    const k = name.toLowerCase();
    const alt = out.get(k) || null;
    // Une personne qui est DÉJÀ Sakra de la Schicht garde ce motif : il est le
    // plus proche du document.
    out.set(k, {
      name, maId: txt(p.maId) || (alt && alt.maId) || null, an: txt(p.an) || (alt && alt.an) || null,
      drole: txt(p.drole) || null, grund: alt ? alt.grund : SAMMEL_GRUND.PROFIL,
    });
  }
  // Les Sakras sans fiche gardent leur adresse de cloche quand l'appelant la
  // connaît par la liste des destinataires : on ne l'invente pas ici.
  return [...out.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 *  LE RESPONSABLE CHOISI EST-IL ADMISSIBLE ? `null` = oui.
 *
 *  Sans aucun candidat, le refus est « Zuständige Person fehlt » et il PROPOSE
 *  LE PAPIER (`papierweg: true`, §3.4 : « Il choisit un responsable selon les
 *  droits existants ou poursuit sur papier »). Avec des candidats mais un choix
 *  hors liste, le refus est un autre : la personne existe, elle n'a pas ce
 *  droit — « Recevoir le PDF ne donne aucun droit supplémentaire de
 *  signature » (§3.4), et un lecteur ajouté n'entre pas par cette porte.
 */
export function sammelverantwortlicherPruefen(gewaehlt, kandidaten) {
  const liste0 = liste(kandidaten);
  if (liste0 === null) {
    return refus("zustaendige_person_fehlt", { gelesen: null, papierweg: true });
  }
  if (!liste0.length) {
    return refus("zustaendige_person_fehlt", { kandidaten: [], papierweg: true });
  }
  const name = txt(gewaehlt && typeof gewaehlt === "object" ? gewaehlt.name : gewaehlt);
  if (!name) {
    return refus("zustaendige_person_fehlt", { kandidaten: liste0.map((k) => k.name), papierweg: true });
  }
  const treffer = liste0.find((k) => gleicherName(k.name, name)) || null;
  if (!treffer) {
    return refus("sammelverantwortlicher_nicht_berechtigt", {
      person: name, kandidaten: liste0.map((k) => k.name),
    });
  }
  return null;
}

// ============================================================
//  ⑥ LES DIMENSIONS (§5) — « un état qui explique la situation ».
// ============================================================

/** Le mot que porte une dimension qu'on n'a PAS pu mesurer. Il est exporté
 *  pour que l'écran, le Postfach et le banc citent la même chaîne, et pour
 *  qu'aucun des trois ne le confonde avec une situation. */
export const NICHT_GEMESSEN = "nicht gemessen";

/** Les cinq dimensions, dans l'ordre du tableau du §5. */
export const DIMENSIONEN = Object.freeze(["inhalt", "unterschriften", "umlauf", "rueckgabe", "kontrolle"]);

/** Les situations possibles de chaque dimension — le vocabulaire FERMÉ du §5,
 *  plus `nicht_gemessen`. Une situation inventée ailleurs rougit au banc. */
export const DIMENSION_LAGEN = Object.freeze({
  inhalt: ["entwurf", "zu_ergaenzen", "freigegeben", "ersetzt", "nicht_gemessen"],
  unterschriften: ["zone_offen", "digital_erfasst", "papier_zu_pruefen", "papier_geprueft", "nicht_gemessen"],
  umlauf: ["zu_senden", "app_gesendet", "app_geoeffnet", "teilen_angefragt", "heruntergeladen", "nicht_gemessen"],
  rueckgabe: ["erwartet", "teilweise_erhalten", "vollstaendig_erhalten", "nicht_gemessen"],
  kontrolle: ["zu_pruefen", "korrektur_angefordert", "angenommen", "abgelehnt", "nicht_gemessen"],
});

/** La phrase d'une situation, en allemand d'écran — une CLÉ par situation, que
 *  `tt()` traduit en six langues. Elle ne porte ni nombre ni nom : un gabarit
 *  interpolé cesserait d'être une clé (leçon de D1). */
export const DIMENSION_SATZ = Object.freeze({
  "inhalt.entwurf": "Entwurf — noch nicht freigegeben",
  "inhalt.zu_ergaenzen": "Angaben fehlen noch",
  "inhalt.freigegeben": "Bereit zur Unterschrift",
  "inhalt.ersetzt": "Diese Fassung ist durch eine neuere ersetzt",
  "inhalt.nicht_gemessen": "Inhalt nicht gemessen",
  "unterschriften.zone_offen": "Unterschrift fehlt noch",
  "unterschriften.digital_erfasst": "In der App unterschrieben",
  "unterschriften.papier_zu_pruefen": "Handschriftliche Pflicht noch offen",
  "unterschriften.papier_geprueft": "Alle Unterschriften liegen vor",
  "unterschriften.nicht_gemessen": "Unterschriften nicht gemessen",
  "umlauf.zu_senden": "Noch nicht versendet",
  "umlauf.app_gesendet": "In der App versendet",
  "umlauf.app_geoeffnet": "In der App geöffnet",
  "umlauf.teilen_angefragt": "Teilen angefragt — eine Zustellung ist damit nicht belegt",
  //  BUGS-947/S058-8 + S059-1 — LA SITUATION PROPRE DU TÉLÉCHARGEMENT. Un
  //  tirage local n'est ni un envoi dans l'app ni « rien n'est parti » : la
  //  pièce EST sortie, mais hors de toute trace de remise. « zu_senden »
  //  disait vrai sur l'app et faux sur le fait. Les cinq traductions sont
  //  posées (coordination 664fe5fd1) ; la phrase reprend celle de
  //  `teilen_angefragt`, qui nomme déjà cette absence de preuve.
  "umlauf.heruntergeladen": "Heruntergeladen — eine Zustellung ist damit nicht belegt",
  "umlauf.nicht_gemessen": "Umlauf nicht gemessen",
  "rueckgabe.erwartet": "Rückgabe erwartet",
  "rueckgabe.teilweise_erhalten": "Teilweise zurück — es fehlt noch etwas",
  "rueckgabe.vollstaendig_erhalten": "Vollständig zurück",
  "rueckgabe.nicht_gemessen": "Rückgabe nicht gemessen",
  "kontrolle.zu_pruefen": "Vom Manager zu prüfen",
  "kontrolle.korrektur_angefordert": "Korrektur angefordert",
  "kontrolle.angenommen": "Vom Manager angenommen",
  "kontrolle.abgelehnt": "Abgelehnt",
  "kontrolle.nicht_gemessen": "Kontrolle nicht gemessen",
});

/**
 *  LE TITRE DE CHAQUE DIMENSION, et pourquoi il vit ICI et non dans l'écran.
 *
 *  Trois lecteurs montreront ces cinq lignes : l'écran de la Disposition, le
 *  Postfach du LN, la Mappe de la Sakra. Trois tables auraient divergé au
 *  premier mot changé. Et surtout : une table de phrases allemandes posée dans
 *  un fichier `.jsx` échappe au garde des langues, qui ne voit que les `tt("…")`
 *  littéraux — c'est le défaut n°336 exactement (« le gardien ne voyait que les
 *  clés littérales »). Ici, elles sont tenues par un banc qui les énumère.
 *
 *  Ce qui reste à l'écran, c'est la COULEUR de la pastille : un fait
 *  d'affichage, qu'un rapport sans écran n'a pas à connaître.
 */
export const DIMENSION_LABEL = Object.freeze({
  inhalt: "Inhalt des Dokuments",
  unterschriften: "Unterschriften",
  umlauf: "Umlauf",
  rueckgabe: "Rückgabe",
  kontrolle: "Kontrolle durch den Manager",
});

/** La phrase du CLIENT et celle du CONTRÔLE INTERNE, nommées à part : la
 *  synthèse du concept les cite ensemble (« Client signé — contrôle interne
 *  manquant ») et ce sont deux faits, pas un. */
export const KUNDE_SATZ = Object.freeze({
  offen: "Kunde hat noch nicht unterschrieben",
  erfasst: "Kunde unterschrieben",
  papier: "Kunde unterschreibt auf Papier",
});
export const INTERN_SATZ = Object.freeze({
  offen: "interne Kontrolle fehlt",
  erfasst: "interne Kontrolle liegt vor",
});

const dim = (name, lage, nachweis, extra = null) => ({
  dimension: name,
  lage: DIMENSION_LAGEN[name].includes(lage) ? lage : "nicht_gemessen",
  // La PREUVE de la situation, jamais une phrase : l'événement, la pièce, la
  // décision. `null` quand il n'y en a pas — et une situation sans preuve
  // n'est pas une situation prouvée, le lecteur le voit.
  nachweis: nachweis == null ? null : nachweis,
  satz: DIMENSION_SATZ[`${name}.${DIMENSION_LAGEN[name].includes(lage) ? lage : "nicht_gemessen"}`],
  ...(extra && typeof extra === "object" ? extra : {}),
});

/**
 *  ============================================================
 *  LES CINQ DIMENSIONS D'UN DOCUMENT, AVEC LEUR SITUATION, LEUR PREUVE ET LA
 *  PHRASE DE SYNTHÈSE (§5, §2 : « Le nombre de signatures seul ne suffit pas à
 *  expliquer un dossier »).
 *
 *  `dok` est la version lue ; `gabarit` son modèle ; `einsaetze` les Einsätze
 *  des Schichten du document (pour savoir qui pouvait signer) ; `kette` la
 *  chaîne des versions, quand l'appelant l'a lue — c'est par elle, et par elle
 *  seule, qu'on sait qu'une version est REMPLACÉE. Sans elle, la dimension du
 *  contenu ne prétend pas qu'elle est la dernière : `ersetzt` reste inconnu, et
 *  `letzte` vaut `null`.
 *
 *  AUCUN ÉCRAN NE RECALCULE CECI. Les badges de DokumentAnsicht le lisent, le
 *  Postfach du LN le lira, la Mappe de la Sakra aussi : une seconde lecture
 *  divergerait au premier correctif.
 *  ============================================================
 */
export function dokumentDimensionen(dok, gabarit, einsaetze = [], { kette = null } = {}) {
  const d = normDokument(dok);
  if (!d) return null;
  const zonen = zonenVon(gabarit);
  const pflichten = papierPflichten(gabarit, d);
  const stand = unterschriftenStand(d, zonen, { papier: pflichten });
  const frei = freigabeStand(d);
  const verteilt = verteiltStand(d);
  const umlauf = umlaufStand(d);
  const anfragen = korrekturAnfragenOffen(d);
  const ein = liste(einsaetze);

  // ---- CONTENU ----
  const ketteListe = liste(kette);
  const neuere = ketteListe === null ? null
    : ketteListe.filter((v) => v && (txt(v.wurzel) || txt(v.id)) === (d.wurzel || d.id) && Number(v.version) > d.version);
  const inhalt = neuere !== null && neuere.length
    ? dim("inhalt", "ersetzt", { durchVersion: Math.min(...neuere.map((v) => Number(v.version))) })
    : frei
      ? dim("inhalt", "freigegeben", { von: frei.von, am: frei.am, version: frei.version, dateiId: frei.dateiId, empreinte: frei.empreinte })
      : offenePflicht(d).length
        ? dim("inhalt", "zu_ergaenzen", { felder: offenePflicht(d).map((o) => o.label) })
        : dim("inhalt", "entwurf", null);

  // ---- SIGNATURES ----
  // Trois marches, dans l'ordre du §5 : une zone ouverte ; le digital
  // enregistré ; le dossier fermé parce que les obligations papier sont
  // relevées aussi. `dossierVollstaendig === null` (modèle non lu) ne devient
  // JAMAIS « papier_geprueft » : ce serait un inconnu rendu comme un fait.
  //
  // QUI DOIT AGIR (§2 : « qui doit agir, pourquoi ? »). Pour chaque zone encore
  // ouverte, les personnes que les Schichten du document désignent — et `null`
  // quand les Einsätze n'ont pas été lus : « on ne sait pas qui » n'est pas
  // « personne ». Une zone de profil n'est pas nommée ici, son ayant droit
  // n'est pas sur le plan mais à la matrice.
  const werOffen = ein === null ? null : stand.digital.offen.map((id) => {
    const z = zonen.find((x) => x.id === id) || null;
    const art = txt(z && z.recht && z.recht.art);
    const codes = art === RECHT_ART.KUNDE ? SAKRA_CODES : (art === RECHT_ART.FUNKTION ? (z.recht.codes || []) : null);
    return {
      zone: id, label: z ? z.label : null, recht: art || null,
      personen: codes === null ? null : personenMitCodes(ein, codes),
      aufGeraetVon: art === RECHT_ART.KUNDE ? personenMitCodes(ein, SAKRA_CODES) : null,
    };
  });
  const unter = !zonen.length
    ? dim("unterschriften", "nicht_gemessen", null)
    : !stand.digitalVollstaendig
      ? dim("unterschriften", "zone_offen", { offen: stand.digital.offen, von: stand.digital.unterschrieben, gesamt: stand.digital.gesamt }, { wer: werOffen })
      : stand.dossierVollstaendig === true
        ? dim("unterschriften", "papier_geprueft", { digital: stand.digital.gesamt, papierOffen: [] })
        : stand.dossierVollstaendig === false
          ? dim("unterschriften", "papier_zu_pruefen", { digital: stand.digital.gesamt, papierOffen: stand.papierOffen.map((p) => p.label) })
          : dim("unterschriften", "digital_erfasst", { digital: stand.digital.gesamt, papierOffen: null });

  // ---- CIRCULATION ---- quatre faits observés, aucun déduit.
  const umlaufDim = !umlauf || !umlauf.gelesen
    ? (verteilt
      // La marque de distribution est un fait rangé : même sans journal de
      // circulation, elle prouve que la pièce est partie.
      //  BUGS-947/S058-8 — UN TELECHARGEMENT N'EST PAS UN ENVOI DANS L'APP.
      //  Tout ce qui n'etait pas TEILEN devenait « app_gesendet »,
      //  HERUNTERLADEN compris : l'ecran affichait « In der App versendet »
      //  d'une piece que l'app n'avait jamais envoyee. Un telechargement tombe
      //  donc sur sa situation propre, « heruntergeladen », qui dit le fait
      //  sans promettre une remise. Le fait lui-meme reste dans la preuve
      //  (`weg`, `am`, `von`), et `naechsteAktion` ne s'en sert pas : elle juge
      //  sur la marque de distribution, pas sur cette situation.
      ? dim("umlauf", verteilt.weg === VERTEIL_WEG.TEILEN ? "teilen_angefragt"
        : verteilt.weg === VERTEIL_WEG.HERUNTERLADEN ? "heruntergeladen" : "app_gesendet",
        { am: verteilt.am, von: verteilt.von, weg: verteilt.weg, dateiId: verteilt.dateiId })
      : dim("umlauf", "nicht_gemessen", null))
    : umlauf.geoeffnet
      ? dim("umlauf", "app_geoeffnet", { am: umlauf.geoeffnet.am, von: umlauf.geoeffnet.von, personen: umlauf.geoeffnetVon })
      : umlauf.gesendet
        ? dim("umlauf", "app_gesendet", { am: umlauf.gesendet.am, von: umlauf.gesendet.von, anzahl: umlauf.gesendet.anzahl, mal: umlauf.gesendetMal })
        : umlauf.geteiltAngefragt
          ? dim("umlauf", "teilen_angefragt", { am: umlauf.geteiltAngefragt.am, von: umlauf.geteiltAngefragt.von, mal: umlauf.geteiltMal })
          : umlauf.heruntergeladen
            //  BUGS-947/S059-1 — `weg` n'etait jamais relu quand le libelle se
            //  composait, donc un simple telechargement s'affichait « In der
            //  App versendet ». Il tombe sur « heruntergeladen », et le fait
            //  reste dans la preuve.
            ? dim("umlauf", "heruntergeladen", { am: umlauf.heruntergeladen.am, von: umlauf.heruntergeladen.von, weg: VERTEIL_WEG.HERUNTERLADEN })
            : dim("umlauf", "zu_senden", null);

  // ---- RETOUR ---- « Le retour reste distinct de la complétude totale »
  // (§3.6) : un retour reçu avec des obligations papier ouvertes est PARTIEL,
  // et il le dit.
  // 08.10.2026 · Wortlaut 451 : le retour reste un FAIT (la date, le compte
  // des signatures) ; sa pièce ne se désigne que si elle est l'original.
  const rueck0 = d.rueckmeldung && txt(d.rueckmeldung.dateiId) ? d.rueckmeldung : null;
  const rueckAufOriginal = !!(rueck0 && txt(rueck0.original) && Number(rueck0.beiblattSeiten || 0) === 0);
  const rueck = rueck0 && nurOriginalDokument(d) && !rueckAufOriginal ? { ...rueck0, dateiId: null } : rueck0;
  const pieceRueck = d.rueckgabe && txt(d.rueckgabe.dateiId) ? d.rueckgabe : null;
  const rueckDim = !rueck && !pieceRueck
    ? dim("rueckgabe", "erwartet", null)
    : stand.dossierVollstaendig === true
      ? dim("rueckgabe", "vollstaendig_erhalten", {
        am: (rueck && rueck.am) || (pieceRueck && pieceRueck.am) || null,
        dateiId: (rueck && rueck.dateiId) || (pieceRueck && pieceRueck.dateiId) || null,
      })
      : dim("rueckgabe", "teilweise_erhalten", {
        am: (rueck && rueck.am) || (pieceRueck && pieceRueck.am) || null,
        dateiId: (rueck && rueck.dateiId) || (pieceRueck && pieceRueck.dateiId) || null,
        offen: stand.papierOffen === null ? null : stand.papierOffen.map((p) => p.label),
      });

  // ------------------------------------------------------------
  //  CONTRÔLE DU MANAGER — « Une signature complète ne déclenche NI acceptation
  //  du manager NI facturation automatique » (§3.6), et c'est un piège dans
  //  lequel ce fichier est tombé au premier jet.
  //
  //  Un Leistungsnachweis dont toutes les zones digitales sont signées passe
  //  « unterschrieben » : c'est la seconde route de la règle ③ d'objekt.js, et
  //  elle est juste. Lire cet état comme « accepté par le manager » aurait
  //  rendu VERT un dossier que personne n'a encore ouvert — le faux vert que le
  //  §3.6 interdit en toutes lettres (« Il contrôle le retour avant de
  //  l'accepter pour la suite du traitement »).
  //
  //  L'ACCEPTATION EST UNE DÉCISION, ET ELLE SE LIT COMME TELLE. Wortlaut 266 :
  //  « Contrôle manager : à contrôler, correction demandée, accepté — DÉCISION
  //  EXPLICITE AVEC AUTEUR ET DATE », et « l'acceptation identifie la version et
  //  les preuves examinées ». La porte `akzeptieren` (L3) l'inscrit. Lire l'état
  //  pour la deviner était une déduction de plus, et une déduction de moins vaut
  //  mieux qu'un badge juste par accident.
  //
  //  LA DERNIÈRE DES DEUX DÉCISIONS DÉCIDE : une acceptation suivie d'une
  //  correction demandée rouvre le contrôle (« une acceptation affectée est à
  //  réexaminer »), et l'inverse le referme.
  // ------------------------------------------------------------
  const kontrollEntscheidungen = d.entscheidungen
    .map(entscheidungEintrag).filter(Boolean)
    .filter((e) => (e.art === D_ANGENOMMEN || e.art === D_KORREKTUR) && e.version === d.version);
  const letzteKontrolle = kontrollEntscheidungen.length
    ? kontrollEntscheidungen[kontrollEntscheidungen.length - 1] : null;
  const angenommen = letzteKontrolle && letzteKontrolle.art === D_ANGENOMMEN
    ? letzteKontrolle
    // Un document ARCHIVÉ est clos : c'est une décision, prise par la porte
    // d'état, et elle ne se relit pas comme « à contrôler ».
    : (d.zustand === Z_ARCHIVIERT ? { von: null, am: null, beweise: null } : null);
  //  BUGS-947/JOSAN-V2-F06 — LA DERNIERE DES DEUX DECISIONS DECIDE, ce que le
  //  commentaire ci-dessus promet et que le code ne tenait pas : les demandes
  //  ouvertes etaient lues AVANT l'acceptation, donc une demande du matin
  //  bloquait pour toujours l'acceptation du soir. Ne restent ouvertes que les
  //  demandes posterieures a la derniere acceptation.
  const letzteAnnahme = kontrollEntscheidungen.filter((e) => e.art === D_ANGENOMMEN).pop() || null;
  const angenommenAm = letzteAnnahme ? Date.parse(txt(letzteAnnahme.am)) : NaN; // n°59 : des instants, pas du texte (fin de fichier)
  const offeneAnfragen = anfragen === null ? null
    : (Number.isFinite(angenommenAm) ? anfragen.filter((a) => anfrageNachAnnahme(a, angenommenAm)) : anfragen);
  const kontrolle = d.zustand === Z_ABGELEHNT
    ? dim("kontrolle", "abgelehnt", { zustand: d.zustand })
    : offeneAnfragen !== null && offeneAnfragen.length
      ? dim("kontrolle", "korrektur_angefordert", { anfragen: offeneAnfragen.map((a) => ({ art: a.art, von: a.von, am: a.am, grund: a.grund })) })
      : angenommen
        ? dim("kontrolle", "angenommen", { von: angenommen.von, am: angenommen.am, beweise: angenommen.beweise })
        : (rueck || pieceRueck || d.zustand === Z_ZURUECK || d.zustand === Z_UNTERSCHRIEBEN)
          ? dim("kontrolle", "zu_pruefen", { seit: (rueck && rueck.am) || (pieceRueck && pieceRueck.am) || null })
          : dim("kontrolle", "nicht_gemessen", null);

  // ---- LA PHRASE DE SYNTHÈSE ----
  // Elle se COMPOSE de clés, elle ne s'écrit pas : « Kunde unterschrieben —
  // interne Kontrolle fehlt » est la réunion de deux faits que six langues
  // doivent pouvoir dire séparément. L'ordre est fixe, donc la phrase est
  // déterministe, et chaque morceau est une clé de `tt()`.
  const kundeZone = zonen.find((z) => txt(z.recht && z.recht.art) === RECHT_ART.KUNDE) || null;
  const kundeStand = kundeZone ? (stand.zonen.find((z) => z.id === kundeZone.id) || null) : null;
  const internZonen = stand.zonen.filter((z) => !z.papier && z.id !== (kundeZone && kundeZone.id));
  const teile = [];
  if (kundeStand) teile.push(kundeStand.unterschrift ? KUNDE_SATZ.erfasst : KUNDE_SATZ.offen);
  if (internZonen.length) {
    teile.push(internZonen.every((z) => z.unterschrift) ? INTERN_SATZ.erfasst : INTERN_SATZ.offen);
  }
  // Quand il reste une obligation manuscrite, elle passe devant le reste : un
  // dossier dont le digital est complet et le papier ouvert est exactement le
  // cas que le §4 interdit de déclarer complet.
  if (unter.lage === "papier_zu_pruefen") teile.push(DIMENSION_SATZ["unterschriften.papier_zu_pruefen"]);
  if (kontrolle.lage === "korrektur_angefordert") teile.push(DIMENSION_SATZ["kontrolle.korrektur_angefordert"]);
  if (!teile.length) teile.push(inhalt.satz);

  return {
    version: d.version, wurzel: d.wurzel || d.id, zustand: d.zustand,
    inhalt, unterschriften: unter, umlauf: umlaufDim, rueckgabe: rueckDim, kontrolle,
    // Les morceaux SONT la phrase : l'écran les passe par `tt()` et les joint.
    // `satz` est la même chose en allemand, pour un journal ou un rapport qui
    // n'a pas d'écran.
    satzTeile: teile,
    satz: teile.join(" — "),
    // Le détail, pour qui en a besoin sans le recalculer.
    stand, freigabe: frei, verteilt, umlaufRoh: umlauf,
    label: frei ? BEREIT_ZUR_UNTERSCHRIFT : null,
  };
}

/**
 *  LA PROCHAINE ACTION UTILE (§2 : « Son action principale change avec la
 *  situation »). Un CODE, jamais une phrase d'écran : l'écran choisit son
 *  libellé et son bouton. `null` quand il n'y a rien à faire — et un document
 *  non mesuré ne reçoit pas « rien à faire », il reçoit `pruefen`.
 */
export const NAECHSTE_AKTION = Object.freeze({
  ERGAENZEN: "ergaenzen", FREIGEBEN: "freigeben", SENDEN: "senden",
  UNTERSCHREIBEN_LASSEN: "unterschreiben_lassen", PAPIER: "papier_einsammeln",
  RUECKGABE_PRUEFEN: "rueckgabe_pruefen", KORREKTUR_ENTSCHEIDEN: "korrektur_entscheiden",
  PRUEFEN: "pruefen",
});

/** La phrase de chaque prochaine action, et celle qui dit qu'il n'y en a pas.
 *  `nichts` est une entrée à part entière : « rien à faire » doit se dire, sinon
 *  l'écran laisserait un blanc que le lecteur prendrait pour un oubli. */
export const NAECHSTE_AKTION_SATZ = Object.freeze({
  [NAECHSTE_AKTION.ERGAENZEN]: "Die fehlenden Pflichtangaben ergänzen",
  [NAECHSTE_AKTION.FREIGEBEN]: "Die Fassung zur Unterschrift freigeben",
  [NAECHSTE_AKTION.SENDEN]: "An die zuständige Person senden",
  [NAECHSTE_AKTION.UNTERSCHREIBEN_LASSEN]: "Die offenen Zonen unterschreiben lassen",
  [NAECHSTE_AKTION.PAPIER]: "Die handschriftlichen Pflichten auf dem Papier einsammeln",
  [NAECHSTE_AKTION.RUECKGABE_PRUEFEN]: "Die Rückgabe prüfen",
  [NAECHSTE_AKTION.KORREKTUR_ENTSCHEIDEN]: "Über die angeforderte Korrektur entscheiden",
  [NAECHSTE_AKTION.PRUEFEN]: "Den Stand prüfen",
  nichts: "Nichts offen",
});

export function naechsteAktion(dimensionen) {
  const D = dimensionen;
  if (!D) return NAECHSTE_AKTION.PRUEFEN;
  if (D.kontrolle.lage === "korrektur_angefordert") return NAECHSTE_AKTION.KORREKTUR_ENTSCHEIDEN;
  if (D.kontrolle.lage === "angenommen") return null;
  //  BUGS-947/S057-8 — IL N'Y AVAIT AUCUNE BRANCHE POUR « abgelehnt ». Un
  //  brouillon refuse tombait plus bas et ressortait en FREIGEBEN (« liberer
  //  la version »), ou en SENDEN quand le contenu n'etait plus un brouillon :
  //  l'ecran proposait de pousser plus loin une piece que la maison venait de
  //  refuser. Un refus est une decision close, comme une acceptation.
  if (D.kontrolle.lage === "abgelehnt") return null;
  if (D.inhalt.lage === "ersetzt") return null;
  if (D.inhalt.lage === "zu_ergaenzen") return NAECHSTE_AKTION.ERGAENZEN;
  // UNE OBLIGATION MANUSCRITE OUVERTE SUR UN DIGITAL COMPLET PASSE DEVANT TOUT
  // LE RESTE, et l'ordre inverse était un vrai défaut du premier jet : sur un
  // FWD entièrement signé dans l'app, la prochaine action proposée était
  // « libérer la version », parce que la dimension du contenu n'avait pas de
  // libération rangée. Libérer un document déjà signé n'a aucun sens — ce qui
  // reste à faire, c'est aller chercher les lignes que chaque Mitarbeiter doit
  // signer de sa main.
  if (D.unterschriften.lage === "papier_zu_pruefen") return NAECHSTE_AKTION.PAPIER;
  // Le retour est là ou le digital est complet : c'est au manager de regarder,
  // et ce n'est pas une acceptation (§3.6).
  if (D.kontrolle.lage === "zu_pruefen") return NAECHSTE_AKTION.RUECKGABE_PRUEFEN;
  if (D.inhalt.lage === "entwurf") return NAECHSTE_AKTION.FREIGEBEN;
  // « ENVOYER » SE DÉCIDE SUR LA MARQUE DE DISTRIBUTION, pas sur le journal de
  // circulation. `verteilt` est un champ de la version, toujours lu ; le journal
  // peut n'avoir rien relevé (`nicht_gemessen`), et un document non relevé n'est
  // pas pour autant un document déjà parti. Juger sur le journal aurait fait
  // sauter l'étape de l'envoi sur toute version dont la circulation n'est pas
  // tenue.
  if (!D.verteilt) return NAECHSTE_AKTION.SENDEN;
  if (D.unterschriften.lage === "zone_offen") return NAECHSTE_AKTION.UNTERSCHREIBEN_LASSEN;
  if (D.rueckgabe.lage === "teilweise_erhalten") return NAECHSTE_AKTION.RUECKGABE_PRUEFEN;
  return NAECHSTE_AKTION.PRUEFEN;
}

// Témoin : les états que ce fichier nomme sont bien ceux de F4. Le jour où
// l'un d'eux changerait de nom, le banc le dirait au premier appel au lieu de
// comparer silencieusement à une chaîne morte.
export const VERTRAUEN_ZUSTAENDE_GUELTIG = [
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK,
  Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
].every((z) => typeof z === "string" && z.length > 0);

/** Témoin : les trois arts du bloc des signatures sont ceux du contrat. */
export const VERTRAUEN_ARTEN_GUELTIG = Object.values(UNTERSCHRIFT_ART).length === 3;

// dokumentDimensionen — note du n°59 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) :
//  l-revue-b (11.11.2026) · n°59 — DEUX INSTANTS NE SE COMPARENT PAS COMME
//  DU TEXTE, et c'est une ACCEPTATION qu'ils gardent.
//
//  Le filtre comparait `txt(a.am) > angenommenAm`, soit deux CHAÎNES. Deux
//  horodatages ISO du même instant peuvent s'écrire de deux façons (`Z` ou
//  un décalage `+01:00`), et le classement texte se trompe alors : une
//  acceptation notée `2026-11-11T18:00:00+01:00` (= 17:00 Z) passait pour
//  POSTÉRIEURE à une correction demandée à `2026-11-11T17:30:00.000Z`. La
//  demande était jetée, et le dossier disait « Vom Manager angenommen »
//  alors qu'une correction avait été demandée depuis — le faux vert que le
//  §3.6 interdit en toutes lettres, et celui qui mène à la suite du
//  traitement. En miroir, une demande ANTÉRIEURE écrite avec un décalage
//  rouvrait un contrôle que personne n'avait rouvert.
//
//  La bonne manière était déjà dans ce fichier, 200 lignes plus haut :
//  `umlaufHinzufuegen` compare ses instants par `Date.parse` avec
//  `Number.isFinite` des deux côtés. Deux façons de comparer deux instants
//  dans un même fichier, et c'était la faible qui gardait l'acceptation.
//
//  UN INSTANT ILLISIBLE LAISSE LA DEMANDE OUVERTE. `entscheidungEintrag`
//  exige une heure, pas une heure LISIBLE : une demande dont l'heure ne se
//  lit pas ne peut pas être déclarée antérieure à l'acceptation, et un
//  inconnu ne devient jamais « accepté » (n°449/n°450). Même règle pour
//  l'acceptation elle-même : son heure illisible laisse tout ouvert.
//  (L'ORDRE des décisions, lui, reste celui du registre — il est append-only
//  et c'est lui qui dit laquelle est la dernière.)
function anfrageNachAnnahme(a, angenommenAm) {
  const t = Date.parse(txt(a.am));
  return !Number.isFinite(t) || t > angenommenAm;
}
