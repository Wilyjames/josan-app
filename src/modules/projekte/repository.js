// ============================================================
//  PROJEKTE & NACHTRÄGE — le repository (n°108).
//  Trois magasins : state:projekte (les Maßnahmen et leur Soll),
//  state:kundenkataloge (prix de vente par Kunde — le défaut de chaque
//  nouveau projet), state:nachtraege (le circuit erfasst → eingereicht →
//  genehmigt/abgelehnt → abgerechnet). Chaque acte entre au Verlauf ;
//  eingereicht/entschieden sonnent la cloche.
// ============================================================
import { sGet, sSet, sSeriell, aufRejeu } from "../../lib/storage.js";
import { torWache, mitWache } from "../../lib/torwache.js";
import { uid, clean, euro, zahlAusDe } from "../../lib/format.js"; import { heuteIso } from "../../lib/dates.js"; import { schalterAn } from "../../data/backendFlag.js"; import { NT_ANTRAG_SCHALTER } from "./ntAntrag.js";   // T51 W5 : antragDatum = le jour de Berlin de la génération du PDF (E11)
// 01.10.2026 · LE RÔLE N'EST PAS UNE PERSONNE, MÊME DANS UN CHAMP STOCKÉ.
//  Le n°159 avait fermé la porte du Verlauf (`logEreignis` passe son acteur par
//  `akteurPerson`, et un libellé de profil tombe dans la colonne `rolle`). Les
//  champs que CE module stocke lui-même étaient restés dehors : `von_wem` d'un
//  projet, `erfasstVon` d'un Nachtrag, et l'`akteur` de chaque mouvement de son
//  verlauf propre. L'écran des Nachträge rendait donc « Genehmigt ·
//  Geschäftsführung » là où le Wortlaut 260 demande QUI a décidé, sur une
//  décision d'argent. Les trois passent désormais par la même garde : une
//  personne, ou `null` — jamais un rôle déguisé en nom.
import { logEreignis, akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js"; import { kundeSperreText } from "../../lib/kunden.js";
import { abschlussWecken } from "../abschluss/monatVeraendertSchalter.js";   // T44 · 42 PN-20 : réveiller l'Abschluss, ÉTEINT
import { notificationsRepository } from "../notifications/repository.js"; import { nachtragGlocke1223 } from "./projektZiel1223.js"; import { auftragGeaendertGlocken, auftragGeaendertIds } from "./auftragGeaendert1225.js"; import { nachtragAutorStempel, nachtragAutorGlocke } from "./nachtragAutor.js";   // NUIT 30.11 · L3 (C18) : la décision revient à l'auteur, sous projekte:nachtrag_autor_glocke_1130 (AUS)
import { PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY, NACHTRAG_STATUS, NACHTRAG_TYP, NACHTRAG_G24_SCHALTER } from "./logic.js"; import { nachtragNrVergeben, nachtragAnfrage, vorlaeufigeKlaeren } from "./nachtragNummer.js"; import { nurBekannt } from "./nurBekannt1224.js"; import { lvDbAn } from "./lvDb.js";   // LOT G 3 (11.11.2026) · M3 LV DB (08.12) : lvDbAn
import { AKTEN_KEY, aktenRegisterAus, aktenRegisterZurueck, normAktenRegister } from "../../lib/akte.js"; import { akteKonsolidierenMitServer } from "../../lib/akteNummer.js";   // LOT G 3, suite (11.11.2026)
import { DOKUMENTATIONEN_KEY } from "../dokumentation/archiv.js"; import { betreffAnzeige } from "./kandidatenGruppen.js"; import { refsVon } from "./nachtragGruppe1223.js";   // P1 23.12 : « 13.07.2026 » dans la cloche ; le Betreff enregistré ne change pas
import { darfSchreiben, schreibRechteAktuell, istProfil } from "../../lib/roles.js";
import { nachtragUebergangFehler, NACHTRAG_ZAHLUNG_SCHALTER, nachtragZahlungFehler, nachtragNachweis } from "./nachtrag.js";   /* PN-07, PN-08 */ import { mengenGenehmigtAnwenden } from "./trackerStatus.js";   // T51 W3 : Menge genehmigt (E4)
import { varianteBauen, varianteAnnehmenAnwenden, varianteText } from "../../lib/zwilling/variante.js"; import { pontFrueh } from "../../lib/vernetzung/pontHoerer.js";

// M10-B3 (04.12) : l'écran Projekte range ici un OBJET { projekte, nachtraege, kataloge } ; la clé nue ["projekte"] porte le
// TABLEAU de liste() (Akte, PhaseC, LN-Management, Audit). Une seule clé pour deux formes : le premier écran visité imposait la
// sienne à l'autre (liste Projekte vide, Checkliste qui cesse de vérifier). Sous la racine "projekte" : chaque invalidation la touche.
export const PROJEKTE_QK = ["projekte", "bereich"];

// ---------------------------------------------------------------------------
//  29.09.2026 · F1 — LA PORTE DU REGISTRE DES AKTE. `state:akten` ne porte que
//  des entrées (le compteur vit au carnet des documentations, lib/akte.js) ;
//  l'Akte et le panneau de la phase C le LISENT par useQuery (["akten", …]).
//  Ce qui l'écrira passe par ici et par ici seulement : une écriture qui
//  n'invaliderait pas sa racine laisserait l'écran attendre le balayage des
//  15 s (garde interaktion.invalidation-clefs, n°39 : « immédiatement »).
//
//  LE COMPTEUR PASSE PAR LA PORTE (29.09.2026). Elle écrivait le registre
//  ENTIER dans `state:akten`, compteur compris ; or les deux écrans ne lisent
//  le compteur qu'au carnet des documentations (`aktenRegisterAus`). Un numéro
//  tiré puis rangé là n'aurait jamais été relu, et le dossier suivant aurait
//  repris AKTE-<année>-0001. La porte coud désormais les deux magasins
//  elle-même, par `aktenRegisterZurueck` :
//    · le COMPTEUR d'abord, au carnet, relu frais dans la file de SA clé (la
//      Dokumentation y écrit aussi) ; il ne recule jamais, le plus haut
//      l'emporte ;
//    · les ENTRÉES ensuite, dans `state:akten`, sans compteur.
//  L'ordre est voulu : une panne entre les deux laisse un numéro SAUTÉ, jamais
//  un numéro donné DEUX FOIS (clause 209 : « le prochain numéro qu'elle
//  émettra sera le suivant, jamais un déjà sorti »).
// ---------------------------------------------------------------------------
export const AKTEN_QK = ["akten"];

const aktenRechtFehlt = (drole) => new Error(
  "Keine Berechtigung: das AKTE-Register schreibt nur, wer projekte schreiben darf (" + String(drole || "ohne Rolle") + ")");
const akteAnlegenRechtFehlt = (drole) => new Error(
  "Keine Berechtigung: das Anlegen einer Akte ist für dieses Profil nicht freigegeben (" + String(drole || "ohne Rolle") + ")");

// ---------------------------------------------------------------------------
//  A14 · 22.10.2026 — LES TROIS REFUS DE LA PORTE QUI ABZEICHNET UN PUNKT.
//
//  Ce sont des phrases CONSTANTES, et c'est voulu. L'écran passe le refus par
//  `geste()` / `schreibFehlerText(e)`, qui livrent `e.message` à `tt()` : un
//  message interpolé n'est la clé d'aucun dictionnaire et sortirait en
//  allemand nu devant celui qui ne le lit pas. Les deux refus plus haut
//  portent leur `drole` dans le texte — ils ont le défaut que ces trois-ci
//  n'ont pas ; ce n'est pas le sujet d'A14, mais c'est mesuré et dit.
//  Les clés des cinq langues sont du périmètre i18n (O1) : la liste part dans
//  le document de correction.
// ---------------------------------------------------------------------------
const punktRechtFehlt = () => new Error(
  "Keine Berechtigung: einen Punkt der Checkliste zeichnet nur ab, wer die Checkliste abzeichnen darf (Projekte oder Qualitätsmanagement).");
const punktOhneAkte = () => new Error(
  "Für diese Baustelle gibt es keine Akte: ein Punkt wird erst nach dem Anlegen der Akte abgezeichnet.");
const punktOhneSchluessel = () => new Error(
  "Dieser Punkt hat keinen Schlüssel: ohne ihn wüsste niemand, was abgezeichnet wurde.");
const zaehlEintraege = (r) => normAktenRegister(r).eintraege.length;

/** Le compteur des AKTE, AU CARNET. Relit le carnet dans la file de sa clé,
 *  y monte les compteurs « akte|… » sans toucher ni aux documentations ni aux
 *  compteurs des services, et n'écrit que si l'un d'eux monte. Rend les
 *  compteurs « akte|… » tels qu'ils sont désormais au carnet.
 *
 *  LES DEUX ÉCRIVAINS DU CARNET PARTAGENT CETTE FILE (29.09.2026). La porte
 *  de la Dokumentation (`archivieren`) y écrit aussi, sur une relecture
 *  fraîche (`archivEintragEinfuegen`, dokumentation/archiv.js). Dans un même
 *  onglet, aucune des deux écritures ne tombe plus entre la lecture et
 *  l'écriture de l'autre ; entre deux appareils, le CAS refuse la seconde et
 *  la file rejoue la lecture. Restent hors de la file la sortie d'usine et
 *  la restauration, gestes du Master qui réécrivent le carnet en entier : le
 *  plancher des entrées (`naechsteAkteNummer`) rattrape un compteur qu'elles
 *  auraient fait reculer. */
function akteZaehlerSchreiben(zaehler) {
  return sSeriell(DOKUMENTATIONEN_KEY, async () => {
    const dok = await sGet(DOKUMENTATIONEN_KEY, null);
    const da = aktenRegisterAus(null, dok).zaehler;
    const neu = { ...da };
    for (const [k, v] of Object.entries(aktenRegisterAus(null, { zaehler }).zaehler)) {
      if ((Number(v) || 0) > (Number(neu[k]) || 0)) neu[k] = Number(v);
    }
    if (Object.keys(neu).some((k) => neu[k] !== da[k])) {
      await sSet(DOKUMENTATIONEN_KEY, aktenRegisterZurueck({ eintraege: [], zaehler: neu }, dok).dok);
    }
    return neu;
  });
}

/** Les deux magasins, dans l'ordre qui ne donne jamais un numéro deux fois.
 *  Appelé DANS la file de `state:akten`, après une lecture faite dans la même
 *  file : une collision rejoue la lecture avec l'écriture (n°428). */
async function aktenRegisterSchreiben(register, teil) {
  const R = normAktenRegister(register);
  const zaehler = await akteZaehlerSchreiben(R.zaehler);
  await sSet(AKTEN_KEY, { eintraege: R.eintraege }, teil);   // 3.5.4 : `teil.entfernen` — les dossiers retirés, annoncés
  return { eintraege: R.eintraege, zaehler };
}

/** Le rôle que les deux gardes AKTE jugent : celui de la SESSION quand elle
 *  porte un profil de la matrice, l'argument sinon (hors session, ou sous
 *  « mitarbeiter », qui n'est pas un profil — torwache.js:70-77). */
const aktenRolle = (drole) => {
  const a = verlaufAkteur();
  const s = a && a.drole ? String(a.drole).trim() : "";
  return istProfil(s) ? s : drole;
};

export const aktenRepository = {
  async list() { return sGet(AKTEN_KEY, null); },
  /** Le registre recousu `{ eintraege, zaehler }`, tel que les écrans le
   *  lisent : les entrées de `state:akten`, les compteurs du carnet. */
  async lesen() {
    return aktenRegisterAus(await sGet(AKTEN_KEY, null), await sGet(DOKUMENTATIONEN_KEY, null));
  },
  /** Écrit le registre entier et laisse sa trace au Verlauf (n°158 : aucune
   *  écriture muette) : qui, combien d'entrées avant et après, pourquoi.
   *  Le droit se juge ICI, avant d'écrire (Gate Sweep, WRONG ACTOR) : le
   *  registre des AKTE appartient au domaine `projekte`, et la surcharge de
   *  la Geschäftsführung (Schreibrechte) s'applique comme partout. Le
   *  compteur part au carnet, les entrées dans `state:akten` (voir plus haut) ;
   *  la porte rend le registre tel qu'il est désormais écrit. */
  // 18.10.2026 · train 4, colonne PRÜFSTAND — DEUX TROUS MESURÉS sur cette
  // garde et sa sœur `konsolidieren`. ① `schreibRechte = null` par défaut :
  // l'appelant qui ne passait rien faisait juger la matrice d'usine, et la
  // surcharge vivante des Stammdaten (le droit RETIRÉ par la direction) était
  // ignorée — alors que le commentaire de la porte promet « la surcharge de
  // la Geschäftsführung s'applique comme partout ». L'idiome existe déjà dans
  // ce fichier (varianteAnnehmen, l.392) : absent = l'ambiant, nommé = ce qui
  // est nommé. ② L'acteur se déclarait lui-même : la garde jugeait le `drole`
  // de l'appelant, pas celui de la SESSION — une session « qm » passait en
  // portant l'eingabe d'un projektmanager. La session d'abord (même source
  // que torwache.js), l'argument en repli hors session.
  async setzen(register, { drole = null, schreibRechte = undefined, akteur = null, grund = "" } = {}) {
    const wer = aktenRolle(drole);
    if (!darfSchreiben("projekte", wer, schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte)) throw aktenRechtFehlt(wer);
    const { alt, neu, unveraendert } = await sSeriell(AKTEN_KEY, async () => { const vorher = await sGet(AKTEN_KEY, null);
      const stand = aktenRegisterAus(vorher, await sGet(DOKUMENTATIONEN_KEY, null)), soll = normAktenRegister(register);   // 04.11.2026 · AUD-GATE-SWEEP — LE SECOND CLIC NE RÉÉCRIT PLUS LE REGISTRE : le vert DOUBLE CLICK était HÉRITÉ (akteZaehlerSchreiben, l.102) ; mêmes entrées et aucun compteur qui monte → rien ne s'écrit, rien ne se journalise
      if (JSON.stringify(stand.eintraege) === JSON.stringify(soll.eintraege) && Object.entries(soll.zaehler).every(([k, v]) => (Number(v) || 0) <= (Number(stand.zaehler[k]) || 0))) return { alt: vorher, neu: stand, unveraendert: true };
      const bleibt = new Set(normAktenRegister(register).eintraege.map((e) => e.nummer)), weg = normAktenRegister(vorher).eintraege.map((e) => e.nummer).filter((n) => n && !bleibt.has(n)); return { alt: vorher, neu: await aktenRegisterSchreiben(register, weg.length ? { entfernen: weg, grund: clean(grund) || null } : undefined) }; }); if (unveraendert) return neu;   // EXT-19 · 3.5.4 (Listen-Wache) : les dossiers que le registre ENTIER retire s'annoncent (geste) ; aucune autre perte ne passe
    await logEreignis({ domaene: "projekte", aktion: "akten_register_gesetzt", akteur,
      grund: clean(grund), vorher: String(zaehlEintraege(alt)), nachher: String(neu.eintraege.length) });
    try { queryClient.invalidateQueries({ queryKey: ["akten"] }); } catch { /* hors app */ }
    return neu;
  },
  /** A14 · 22.10.2026 — UN PUNKT DE LA BAUSTELLEN-CHECKLISTE, ABGEZEICHNET
   *  PAR LA PERSONNE QUI A CONTRÔLÉ. Note 29 du Wortlaut, amendée sur la
   *  parole de Proprietaire : « oui, la personne qui a contrôlé peut cocher
   *  elle-même dans l'app avec son nom et l'heure ».
   *
   *  L'HEURE EST PRISE ICI, ET NULLE PART AILLEURS. L'écran s'interdit
   *  `new Date(` — son banc le lui refuse, parce qu'une vue qui s'horodate
   *  fabrique une attestation. Si cette porte ne pose pas l'heure, l'heure
   *  n'existe nulle part et la note 29 n'est pas tenue. Le nom et le rôle
   *  viennent de la SESSION pour la même raison : un nom passé par la vue
   *  serait un nom qu'un appelant peut choisir.
   *
   *  `punkt` EST LA CLÉ STABLE, jamais le numéro affiché. Le `nr` d'une ligne
   *  de matériel est une POSITION dans le plan (`lib/checkliste.js`, où la clé
   *  est calculée) : rangée sous « A.4.3 », une coche migrerait sur un autre
   *  article au premier changement de plan.
   *
   *  UNE REPRISE N'EFFACE PAS L'ALLER : `geprueftVon` et `geprueftAm` restent,
   *  `zurueckVon` et `zurueckAm` s'ajoutent. Décocher dit ce qui s'est passé,
   *  il ne nettoie pas.
   *
   *  IDEMPOTENTE : rappelée avec l'état qu'elle a déjà, elle n'écrit rien et
   *  ne journalise rien — deux clics qui se croisent ne font pas deux heures
   *  ni deux lignes de journal.
   *
   *  La signature tient sur UNE ligne : le Gate Sweep découpe la porte à
   *  partir d'elle (voir `konsolidieren`, juste en dessous).
   *
   *  ELLE NE SONNE PAS, ET C'EST LE LECTEUR QUI LE JUSTIFIE. Le balayeur la
   *  lit « décidante » (son nom porte `pruef`) et réclamait un avis : N1,
   *  « das Tor entscheidet und benachrichtigt niemanden ». Or personne
   *  n'attend d'être prévenu qu'un point a été coché — celui qui coche est
   *  celui qui vient de contrôler, et une cloche par case (vingt-neuf et plus
   *  par feuille) serait exactement ce que N7 nomme : « Lärm ohne benannten
   *  Empfänger ». Le résultat se LIT, là où il sert : l'hôte de la phase C
   *  relit le registre par le lecteur de la maison et le passe à l'écran.
   *  @leser aktenRegisterAus src/modules/phasec/PhaseCSchirme.jsx */
  async punktGeprueft(akteNr, punkt, geprueft, { drole = null, schreibRechte = undefined, akteur = null, grund = "" } = {}) {
    const wer = aktenRolle(drole);
    if (!darfSchreiben("checkliste_abzeichnen", wer, schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte)) throw punktRechtFehlt();   // 27.10.2026 A14 : projekte + QM (Note 29)
    const schluessel = clean(punkt);
    if (!schluessel) throw punktOhneSchluessel();
    const nummer = clean(akteNr);
    if (!nummer) throw punktOhneAkte();
    const jetzt = new Date().toISOString();
    const sitzung = verlaufAkteur();
    const person = akteurPerson(sitzung) || akteurPerson(akteur);
    const rolle = (sitzung && (sitzung.rolle || sitzung.drole)) || null;
    const { alt, neu, schon, gespeichert } = await sSeriell(AKTEN_KEY, async () => {
      const register = normAktenRegister(await sGet(AKTEN_KEY, null));
      const i = register.eintraege.findIndex((e) => e && clean(e.nummer) === nummer);
      if (i < 0) throw punktOhneAkte();
      const vorher = (register.eintraege[i].pruefungen || {})[schluessel] || null;
      // IDEMPOTENCE : l'appelant passe l'état VOULU, pas un ordre de bascule.
      if (!!(vorher && vorher.geprueft) === !!geprueft) return { schon: true, alt: vorher, neu: vorher };
      const nachher = geprueft
        ? { geprueft: true, geprueftVon: person, geprueftAm: jetzt, rolle }
        : { geprueft: false,
          geprueftVon: (vorher && vorher.geprueftVon) || null,
          geprueftAm: (vorher && vorher.geprueftAm) || null,
          rolle: (vorher && vorher.rolle) || null,
          zurueckVon: person, zurueckAm: jetzt };
      const eintraege = register.eintraege.slice();
      eintraege[i] = { ...eintraege[i], pruefungen: { ...(eintraege[i].pruefungen || {}), [schluessel]: nachher } };
      await sSet(AKTEN_KEY, { eintraege });
      return { schon: false, alt: vorher, neu: nachher, gespeichert: { eintraege } };
    });
    if (schon) return neu;
    await logEreignis({ domaene: "projekte", aktion: "checkliste_punkt_geprueft", akteur: person || akteur,
      rolle, ref: nummer, details: { punkt: schluessel, geprueft: !!geprueft },
      vorher: alt ? JSON.stringify(alt) : null, nachher: JSON.stringify(neu), grund: clean(grund) });
    try { const q = queryClient.getQueryCache().find({ queryKey: ["akten", "raw"], exact: true }); if (q) { const laeuft = q.state.fetchStatus === "fetching"; queryClient.setQueryData(["akten", "raw"], (da) => (da && Array.isArray(da.eintraege) ? { ...da, eintraege: da.eintraege.map((e) => (e && clean(e.nummer) === nummer ? { ...e, pruefungen: { ...(e.pruefungen || {}), [schluessel]: neu } } : e)) } : gespeichert)); if (laeuft) queryClient.invalidateQueries({ queryKey: ["akten", "raw"], exact: true }); } } catch { /* hors app */ }   // 14-M2 (Audit 30.10) : la coche ÉCRITE va au cache — plus d'invalidation de ["akten"], qui relisait state:akten ET state:dokumentationen en entier à chaque coche ; FEHLER 5 (K4-PRÜFER-CM) : on PATCHE l'entrée dans le cache ACTUEL au lieu de le remplacer par le registre d'avant logEreignis (sinon la coche d'un autre appareil, relue par son écho, disparaît) ; une lecture EN COURS n'est plus annulée mais relancée (elle lit le registre avec la coche, K3-PRÜFER-H) ; sans cache lisible (première lecture), le registre écrit prend sa place (K3-PRÜFER-G) — sans écran ouvert, rien n'est créé
    return neu;
  },
  /** LA CONSOLIDATION, PAR LA PORTE (décision 3 : « la maison, par son
   *  compteur, à la première consolidation »). Relit les deux magasins dans
   *  la file de `state:akten`, tire le numéro au compteur de la maison
   *  (`akteKonsolidieren`), puis écrit le compteur et l'entrée. Rend
   *  `{ neu, mehrdeutig, eintrag }`. N'écrit RIEN quand le dossier existe
   *  déjà tel quel, ni quand deux dossiers sont touchés : là, l'écran pose la
   *  question (`mehrdeutig` porte les numéros), aucun humain n'a tranché.
   *  La signature tient sur UNE ligne : le Gate Sweep découpe la porte à
   *  partir d'elle, et sur deux lignes il ne lisait que la première (il
   *  classait alors la porte « nur Lesen », sans un contrôle).
   *  Le droit est le domaine `akte`, ouvert aux quatorze profils sur décision
   *  de Proprietaire du 29.09 (roles.js) ; `setzen`, plus haut, reste `projekte`. */
  async konsolidieren({ gruppe, kunde = "", jahr = null, jetzt = new Date() } = {}, { drole = null, schreibRechte = undefined, akteur = null, grund = "" } = {}) {
    const wer = aktenRolle(drole);
    if (!darfSchreiben("akte", wer, schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte)) throw akteAnlegenRechtFehlt(wer);
    const akteAnfrage = nachtragAnfrage(); const erg = await sSeriell(AKTEN_KEY, async () => {   // LOT G 3, suite : une demande par geste — le rejeu de la file garde le même numéro
      const vorher = aktenRegisterAus(await sGet(AKTEN_KEY, null), await sGet(DOKUMENTATIONEN_KEY, null));
      const k = await akteKonsolidierenMitServer(vorher, { gruppe, kunde, jahr, jetzt }, akteAnfrage);   // LOT G 3, suite : le serveur donne le numéro quand nummern_server est EIN ; sinon le calcul d'avant
      const aendert = k.neu || (!!k.eintrag && !vorher.eintraege.includes(k.eintrag));
      if (aendert) await aktenRegisterSchreiben(k.register);
      return { ...k, aendert, vorher: vorher.eintraege.length };
    });
    if (erg.aendert) {
      await logEreignis({ domaene: "projekte", aktion: "akten_register_gesetzt", akteur,
        ref: erg.eintrag.nummer, grund: clean(grund),
        vorher: String(erg.vorher), nachher: String(erg.register.eintraege.length) });
      try { queryClient.invalidateQueries({ queryKey: ["akten"] }); } catch { /* hors app */ }
    }
    return { neu: erg.neu, mehrdeutig: erg.mehrdeutig, eintrag: erg.eintrag };
  },
};
pontFrueh(aktenRepository);   // K7 25.12 : la file du pont des Abläufe (pontHoerer.js)

// n°56 — les destinataires sont EXPORTES pour qu'un test puisse les lire.
// Un Nachtrag eingereicht est une recette EN ATTENTE : elle change la
// prevision du Statistiker (§9.4), qui ne l'apprenait pas. Et un Nachtrag
// devenu abrechenbar concerne d'abord le Projektmanager, qui suit le cycle de
// SON Nachtrag — il n'allait qu'au LN-Management.
export const NACHTRAG_EINGEREICHT_EMPFAENGER = ["chefin", "statistiker"];
/** Audit 10.11.2026 (baustelle-ln M4) : le refus du pas « abgerechnet » sans facture. */
export const NACHTRAG_RECHNUNG_FEHLT = "Rechnungs-Nr. angeben — ein abgerechneter Nachtrag nennt seine Rechnung";
export const NACHTRAG_ABRECHENBAR_EMPFAENGER = ["lnb", "projektmanager"];

// La racine s'écrit EN CLAIR : la garde `interaktion.invalidation-clefs` lit la
// première entrée littérale du queryKey, et l'Akte (phase C) lit ["projekte"]
// par useQuery — une constante ici la rendait invisible à la garde (29.09).
const invalidiere = () => { abschlussWecken(queryClient);   /* T44 · 42 PN-20 : un Nachtrag réveille l'onglet Abschluss, derrière `abschluss:monat_veraendert_hinweis` ; AUS : aucune relecture de plus */
  try { return Promise.resolve(queryClient.invalidateQueries({ queryKey: ["projekte"] })).then(() => {}, (e) => { console.warn("[projekte] Auffrischung", e); }); } catch { return Promise.resolve(); /* hors app */ } };   // PN-11 (sim5 O5) : l'écran attend la relecture
const melde = (n) => notificationsRepository.sende(n).catch(() => {}); let nachtragRetrait = null; const mitFrist = (p) => Promise.race([p, new Promise((r) => setTimeout(r, 15000))]);   // NUIT-1121 : le retrait de cloches d'un Nachtrag encore en vol (tâche de fond), ou null

/* ============================================================
 *  BUGS-947 · S185-7 / S186-6 / S186-7 — LE DOUBLE CLIC ÉTAIT DEVENU UN
 *  INTERDIT PERMANENT.
 *
 *  Les trois dédoublonnages du 23.09 (Gate Sweep ⑦) visaient UN SEUL cas :
 *  le formulaire resté ouvert le temps de l'écriture, et le second clic qui
 *  passe derrière le premier dans la file. Ils comparaient pourtant les
 *  champs SANS BORNE DE TEMPS. Conséquence, mesurée en relisant le code :
 *
 *   · un second projet au même titre, avec une Projekt-Nr vide (et une
 *     Projekt-Nr vide est « égale » à une autre), chez le même Kunde — deux
 *     tronçons d'une même rue, deux semaines plus tard — ne se créait PAS.
 *     `anlegen` rendait l'ancien, sans message, sans ligne de Verlauf :
 *     l'écran ouvrait un projet de novembre en croyant ouvrir celui de
 *     décembre ;
 *   · un second Nachtrag voulu (même objet, même montant, le mois suivant)
 *     rendait le premier tant qu'il n'avait pas quitté « erfasst ». Une
 *     seule créance enregistrée pour deux.
 *
 *  LA BORNE : le double clic d'un homme vit en secondes, pas en semaines.
 *  Au-delà, une saisie identique est une saisie VOULUE, et elle a droit à sa
 *  propre ligne. `schonVorhanden: true` voyage avec l'objet rendu pour que
 *  l'écran puisse enfin le DIRE, au lieu de faire comme si de rien n'était.
 *
 *  Une fiche sans `angelegt`/`ts` lisible (donnée d'avant) n'est jamais un
 *  double clic : `NaN < DOPPELKLICK_MS` est faux, et c'est la bonne réponse.
 * ========================================================== */
const DOPPELKLICK_MS = 10000;
const frischGeschrieben = (iso) => Date.now() - Date.parse(iso || "") < DOPPELKLICK_MS;

const _projekteRepositoryRoh = {
  // ---------- Projekte ----------
  async liste() { return await sGet(PROJEKTE_KEY, []); },

  async anlegen(felder, akteur) {
    if (!clean(felder && felder.titel) && !clean(felder && felder.pnr))
      throw new Error("Titel oder Projekt-Nr angeben"); if (felder.von && felder.bis && String(felder.bis) < String(felder.von)) throw new Error("Zeitraum: „bis“ liegt vor „von“");   // revue 11.11 (P069-06) : à l'anlegen seulement — `aendern` traverse un état intermédiaire (deux blurs, lot 522)
    { const zu = kundeSperreText(await sGet("app:stammdaten", null).catch(() => null), clean(felder.kunde)); if (zu) throw new Error(zu); }   // S2 25.12.2026 : Kunde für neue Aufträge gesperrt ; nicht lesbar : wie bisher
    let neu = null;
    let schon = null;
    await sSeriell(PROJEKTE_KEY, async () => {
      const lage = {}; const alle = nurBekannt(lage, await sGet(PROJEKTE_KEY, null, lage));
      // 23.09.2026 (Gate Sweep ⑦) — LE MÊME PROJET CRÉÉ DEUX FOIS. Le
      // formulaire (ou la proposition tirée du plan) reste ouvert le temps de
      // l'écriture : un second clic posait un second projet identique, avec
      // son propre id — les Nachträge et les Einsätze se rattachaient à l'un
      // ou à l'autre, et le budget se lisait en double. La file (`sSeriell`) fait passer le
      // second clic APRÈS le premier : il relit le magasin et y trouve le
      // projet qu'il allait créer — même titre, même Projekt-Nr, même Kunde.
      // C'est celui-là ; on le rend, sans seconde ligne au Verlauf.
      // S185-7 / S186-6 : le même triplet ET une écriture de l'instant.
      schon = alle.find((p) => p && (p.titel || "") === clean(felder.titel)
        && (p.pnr || "") === clean(felder.pnr) && (p.kunde || "") === clean(felder.kunde)
        && frischGeschrieben(p.angelegt)) || null;
      if (schon) return;
      neu = { id: uid(), titel: clean(felder.titel), kunde: clean(felder.kunde),
        pnr: clean(felder.pnr), shareId: clean(felder.shareId), sap: clean(felder.sap),
        anrs: [...new Set((felder.anrs || []).map(clean).filter(Boolean))],   // revue 11.11 (P069-06) : « A1, A1 » → une fois
        zeitraum: { von: felder.von || "", bis: felder.bis || "" },
        budget: { gesamt: +felder.budget || 0 },
        // Le SOLL en détail — tout einstellbar (n°108) : heures par code,
        // prix par code (défaut = catalogue du Kunde), matériel, personnel.
        preise: felder.preise || {}, sollStunden: felder.sollStunden || {},
        sollMaterial: felder.sollMaterial || [], sollPersonal: felder.sollPersonal || "",
        anforderungen: clean(felder.anforderungen), angelegt: new Date().toISOString(), von_wem: akteurPerson(akteur) };
      await sSet(PROJEKTE_KEY, [...alle, neu]);
    });
    // S185-7 : l'écran apprend que rien n'a été créé. Sans ce drapeau, il
    // annonçait « Projekt angelegt ✓» sur un projet d'il y a quinze jours.
    if (schon) return { ...schon, schonVorhanden: true };
    await logEreignis({ domaene: "projekte", aktion: "projekt_angelegt", akteur,
      ref: { projektId: neu.id, kunde: neu.kunde, pnr: neu.pnr }, nachher: neu.titel || neu.pnr });
    await invalidiere(); n3Emittieren(projektEreignis(neu));   // Z1 N3 A5 (n3:q2_reste_1213) : neuer_auftrag, référence hachée, jamais attendu (AUS : rien)
    return neu;
  },

  // 08.10.2026, lot 522 (LAUF 3, jour zéro) : « Zeitraum von » puis « bis »,
  // deux blurs rapprochés, et la seconde date effaçait la première. L'écran
  // composait `{ ...projekt.zeitraum, bis }` sur le projet de SON DERNIER
  // RENDU : quand le second blur part avant que la première écriture soit
  // relue, ce rendu ne porte pas encore `von`, et la file sérielle écrivait
  // fidèlement un objet périmé. La file ne sauve rien si ce qu'on lui confie
  // est déjà faux.
  //
  // `patch` peut donc être une FONCTION de l'état courant : elle est appelée
  // DANS la file, sur le projet relu au magasin juste avant l'écriture. Tout
  // champ composé (objet ou liste qu'on complète) passe par cette forme ; un
  // objet simple reste admis pour un champ entier qui ne dépend de rien.
  async aendern(id, patch, akteur) {
    let teil = null;
    let unveraendert = false;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const i = alle.findIndex((p) => p.id === id);
      if (i < 0) throw new Error("Projekt nicht gefunden");
      teil = typeof patch === "function" ? (patch(alle[i]) || {}) : (patch || {}); for (const [feld, name] of [["preise", "Preis"], ["sollStunden", "Soll (Std.)"]]) for (const [code, v] of Object.entries((teil && teil[feld]) || {})) if (v != null && v !== "" && !(Number.isFinite(+v) && +v >= 0)) throw new Error(`${name} ${code}: Zahl ≥ 0`);   // P039-5 (11.11) : la grille du projet refusait rien — « -10 » €/h partait en base ; le vide (= Katalog) reste permis, rien n'est écrit au refus
      // 17.10.2026 (BUGS-947 · train 4, D1) — LE MEME PATCH REPOSE NE CHANGE
      // RIEN : chaque champ envoye porte deja sa valeur au magasin. Le second
      // clic ne repousse pas `geaendert` et n'ecrit pas une seconde ligne qui
      // raconterait un changement qui n'a pas eu lieu (K1690).
      unveraendert = Object.keys(teil).length > 0
        && Object.keys(teil).every((f) => { const j = (x) => { const t = JSON.stringify(x); return t === undefined || t === "{}" ? "" : t; }; return j(alle[i][f]) === j(teil[f]); });   // M10-B3 (04.12) : absent ≡ {} — traverser une ligne vide n'écrit plus
      if (unveraendert) return;
      alle[i] = { ...alle[i], ...teil, geaendert: new Date().toISOString() };
      await sSet(PROJEKTE_KEY, alle);
    });
    if (unveraendert) return;
    await invalidiere(); await logEreignis({ domaene: "projekte", aktion: "projekt_geaendert", akteur,   // W3 · 27.10 : l'écran relit le projet DÈS qu'il est écrit — il attendait la file du Verlauf (« Verbraucht » restait à 0,00 €)
      ref: { projektId: id, felder: Object.keys(teil || {}) } });
    await invalidiere();
  },

  /** ============================================================
   *  13.08 · DÉFAUT n°126 — LE PROJET PARTAIT SANS SES AVENANTS.
   *
   *  Mesuré une heure après avoir créé ce bouton (n°123) : les projets
   *  supprimés, `state:nachtraege` gardait N-001, N-002 et N-003, tous
   *  rattachés à un `projektId` qui n'existe plus. **Trois orphelins.**
   *
   *  Et le dialogue les annonçait — « 3 Nachtrag/Nachträge ». Deuxième fois
   *  dans la même journée qu'un dialogue de MA main promet une destruction
   *  qui n'a pas lieu (n°125 pour les Unterkünfte).
   *
   *  POURQUOI ILS PARTENT, alors que les contrats de logement restent : un
   *  Nachtrag n'existe QUE par son projet — c'est un avenant à CE contrat-là,
   *  il ne veut plus rien dire sans lui. Un contrat de location, lui, lie
   *  l'entreprise à un bailleur extérieur et documente des loyers versés : il
   *  survit à l'objet loué. La frontière n'est pas « est-ce un montant ? »
   *  mais « cet objet a-t-il encore un sens seul ? ».
   *
   *  Le montant, lui, ne se perd pas : le Verlauf garde la trace de chaque
   *  avenant accordé, avec sa somme et sa date.
   *
   *  FORME DU MAGASIN : `state:nachtraege` est un TABLEAU NU — vérifié en
   *  production avant d'écrire, précisément parce que le n°125 (b) m'a appris
   *  à ne plus le supposer.
   *  ============================================================ */
  async loeschen(id, akteur, grund) {
    if (!clean(grund)) throw new Error("Grund angeben — die Löschung wird protokolliert");
    let titel = "";
    let schonWeg = false;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const p = alle.find((x) => x.id === id);
      // 23.09.2026 (Gate Sweep ⑦) — LE SECOND CLIC TROUVE LE PROJET DÉJÀ PARTI.
      // Il réécrivait le magasin à l'identique et posait une seconde ligne
      // « projekt_geloescht » dont l'avant n'était plus un titre mais un id
      // brut (`vorher: id`) : le Verlauf racontait deux suppressions, dont une
      // d'un projet que personne ne pouvait plus nommer. Le premier clic a
      // tout fait — projet ET avenants ; le second n'a rien à ajouter.
      if (!p) { schonWeg = true; return; }
      titel = p.titel || p.pnr || id;
      // AUD-D14-006 (04.11.2026) — LE PROJET ET SES AVENANTS PARTAIENT SANS
      // PAPIERKORB : un Nachtrag genehmigt/abgerechnet, sa somme, ne revenaient
      // plus. Le retrait est désormais ANNONCÉ (Listen-Wache, migration
      // 20261104070000) : le serveur dépose le projet et chaque Nachtrag au
      // Papierkorb (trg_93), d'où master/chefin les rendent. n°126 tient
      // toujours : ils quittent la liste vive avec leur projet.
      await sSet(PROJEKTE_KEY, alle.filter((x) => x.id !== id), { entfernen: [id], grund: clean(grund) });
    });
    if (schonWeg) return;
    let weg = 0;
    const entschieden = []; const wegIds = [];
    //  G25 (Proprietaire 09.11.2026) : « genehmigt/abgerechnet ARCHIVÉS, jamais supprimés ».
    //  Un avenant DÉCIDÉ reste dans state:nachtraege, marqué `archiviert` (avec quand
    //  et pourquoi) ; seuls les avenants non décidés partent (au Papierkorb, trg_93).
    //  Le serveur le tient aussi : trg_18b (20261109110200) refuse qu'un décidé parte.
    //  n°126 tient : le projet parti, aucun écran ne le montre plus (filtre projektId).
    const ENTSCHIEDEN = ["genehmigt", "abgerechnet"];
    await sSeriell(NACHTRAG_KEY, async () => {
      const alle = await sGet(NACHTRAG_KEY, []);
      const jetzt = new Date().toISOString();
      const ids = [];
      const neu = [];
      for (const n of alle) {
        if (!n || n.projektId !== id) { neu.push(n); continue; }
        if (ENTSCHIEDEN.includes(n.status)) {
          entschieden.push({ nr: n.nr, status: n.status, betrag: n.betrag });
          neu.push(n.archiviert ? n : { ...n, archiviert: true, archiviertAm: jetzt, archivGrund: "projekt_geloescht" });
        } else if (n.id) ids.push(n.id);
      }
      weg = ids.length; wegIds.push(...ids);
      const geaendert = weg || entschieden.length;
      if (geaendert) await sSet(NACHTRAG_KEY, neu.filter((n) => !n || !ids.includes(n.id)), weg ? { entfernen: ids, grund: clean(grund) } : undefined);
    });
    // AUD-D14-006 : le Verlauf nomme les avenants DÉCIDÉS qui partent (nr, statut, somme), plus seulement leur nombre.
    await logEreignis({ domaene: "projekte", aktion: "projekt_geloescht", akteur,
      grund: clean(grund), ref: { projektId: id }, vorher: titel,
      details: { nachtraege: weg, entschieden, archiviert: entschieden.length, papierkorb: weg > 0 } });
    // M10-B3 (04.12) : la cloche meurt avec son fait (NUIT-1121, même clé) — un Nachtrag non décidé parti au Papierkorb ne
    // laisse plus « eingereicht » / sa décision sonner vers un Nachtrag introuvable. Les décidés, archivés (G25), restent
    // facturables : leur « abrechenbar » reste. AUS : aucun retrait, comme avant.
    if (wegIds.length && schalterAn(B3_GLOCKEN_SCHALTER)) {
      const erledigt = wegIds.flatMap((nid) => [...NACHTRAG_EINGEREICHT_EMPFAENGER.map((d) => "nt-ein:" + d + ":" + nid), "nt-ent:" + nid, "nt-ent-autor:" + nid, ...auftragGeaendertIds(nid)]);
      const lauf = Promise.all([nachtragRetrait, mitFrist(notificationsRepository.zurueckziehenAlle(erledigt)).catch(() => {})]).then(() => { if (nachtragRetrait === lauf) nachtragRetrait = null; }); nachtragRetrait = lauf;
    }
    await invalidiere();
  },

  // ============================================================
  //  01.10.2026 · S7 — « MACHBARKEIT PRÜFEN » : LA VARIANTE TRACÉE.
  //  (Wortlaut 268, Wortlaut 274 ; concept concret v1 §1 « enregistrer une
  //  variante … accepter l'Auftrag sous des conditions explicites. Le plan
  //  réel change seulement après la décision autorisée » ; entreprise
  //  vivante v1 §8 « Une simulation ne modifie pas le réel ».)
  //
  //  Trois portes, et AUCUNE ne touche `state:weeks` : la variante vit au
  //  projet (`varianten`), le plan ne change qu'ensuite, par la porte
  //  `planung.writeWeek`, geste séparé d'un humain. Chacune entre au Verlauf
  //  avec QUI (`akteurPerson`, jamais un libellé de profil), QUAND et POURQUOI.
  //
  //  Ce qui les lance : les boutons « Variante speichern », « Unter
  //  Bedingungen annehmen » et « Verwerfen » du panneau Machbarkeit, dans la
  //  fiche du projet. Qui reçoit : le projet (sa liste de variantes), le
  //  Verlauf, et pour l'acceptation la Koordination (cloche au Teamleiter,
  //  qui tient le plan) — l'acceptation n'est pas un plan écrit, la cloche
  //  le dit.
  // ============================================================
  async varianteSpeichern(projektId, { option, grund, ergebnis, anfrage = null } = {}, akteur) {
    const von = akteurPerson(akteur);
    let v = null;
    let schon = null;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const i = alle.findIndex((p) => p && p.id === projektId);
      if (i < 0) throw new Error("Projekt nicht gefunden");
      const r = varianteBauen({ id: uid(), option, grund, ergebnis, anfrage, von, am: new Date().toISOString() });
      if (r.fehler) throw new Error(r.fehler);
      const liste = Array.isArray(alle[i].varianten) ? alle[i].varianten : [];
      // Le second clic sur le même choix, pendant l'écriture : même option,
      // même motif, même simulation (même heure de lecture). C'est celle-là.
      schon = liste.find((x) => x && x.status === "erfasst" && x.option === r.variante.option
        && x.grund === r.variante.grund && x.schnappschuss
        && x.schnappschuss.gelesenAm === r.variante.schnappschuss.gelesenAm) || null;
      if (schon) return;
      v = r.variante;
      alle[i] = { ...alle[i], varianten: [...liste, v] };
      await sSet(PROJEKTE_KEY, alle);
    });
    if (schon) return schon;
    await logEreignis({ domaene: "projekte", aktion: "machbarkeit_variante_gespeichert", akteur,
      grund: v.grund, ref: { projektId, varianteId: v.id, option: v.option }, nachher: varianteText(v) });
    await invalidiere();
    return v;
  },

  /** L'acceptation de l'Auftrag sous conditions EXPLICITES. Le droit se juge
   *  ICI : celui de trancher une décision d'argent sur l'Auftrag, emprunté à
   *  la matrice (`nachtrag_entscheiden`, Geschäftsführung et Administrator)
   *  tant que Proprietaire n'a pas nommé le sien (offen du rapport S7). Sans
   *  profil, la porte refuse : un garde-fou qui s'ouvre quand l'appelant
   *  oublie de se nommer ne garde rien. */
  async varianteAnnehmen(projektId, varianteId, { bedingungen, grund } = {}, akteur, { drole = null, schreibRechte = undefined } = {}) {
    const rechte = schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte;
    if (!darfSchreiben("nachtrag_entscheiden", drole, rechte))
      throw new Error("Keine Berechtigung: ein Auftrag wird nur von der Geschäftsführung unter Bedingungen angenommen ("
        + String(drole || "ohne Rolle") + ")");
    const von = akteurPerson(akteur);
    let v = null;
    let titel = "";
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const i = alle.findIndex((p) => p && p.id === projektId);
      if (i < 0) throw new Error("Projekt nicht gefunden");
      const liste = Array.isArray(alle[i].varianten) ? alle[i].varianten : [];
      const j = liste.findIndex((x) => x && x.id === varianteId);
      const r = varianteAnnehmenAnwenden(j >= 0 ? liste[j] : null, { bedingungen, grund, von, am: new Date().toISOString() });
      if (r.fehler) throw new Error(r.fehler);
      v = r.variante;
      titel = alle[i].titel || alle[i].pnr || projektId;
      const neu = [...liste]; neu[j] = v;
      alle[i] = { ...alle[i], varianten: neu };
      await sSet(PROJEKTE_KEY, alle);
    });
    await logEreignis({ domaene: "projekte", aktion: "machbarkeit_variante_angenommen", akteur,
      grund: v.annahmeGrund, ref: { projektId, varianteId: v.id, option: v.option },
      vorher: varianteText(v), nachher: v.bedingungen.join(" · "), details: { bedingungen: v.bedingungen } });
    melde({ an: "dispo:teamleiter", typ: "machbarkeit_angenommen", prioritaet: "wichtig",
      id: "mb-ann:" + v.id, titel: "Auftrag unter Bedingungen angenommen — Wochenplan noch nicht geändert",
      text: [titel, ...v.bedingungen].join(" · "),
      ziel: { view: "projekte", projektId } });
    await invalidiere();
    return v;
  },

  /** Le retour de `varianteSpeichern` : la variante n'est pas effacée, elle
   *  passe « verworfen » avec son motif (la trace de ce qui a été montré au
   *  moment du choix reste lisible). Une variante ACCEPTÉE ne se retire que
   *  par qui peut accepter, et sa cloche est retirée avec l'id posé. */
  async varianteVerwerfen(projektId, varianteId, grund, akteur, { drole = null, schreibRechte = undefined } = {}) {
    if (!clean(grund)) throw new Error("Grund ist Pflicht");
    const rechte = schreibRechte === undefined ? schreibRechteAktuell() : schreibRechte;
    let v = null;
    let vorher = null;
    await sSeriell(PROJEKTE_KEY, async () => {
      const alle = await sGet(PROJEKTE_KEY, []);
      const i = alle.findIndex((p) => p && p.id === projektId);
      if (i < 0) throw new Error("Projekt nicht gefunden");
      const liste = Array.isArray(alle[i].varianten) ? alle[i].varianten : [];
      const j = liste.findIndex((x) => x && x.id === varianteId);
      if (j < 0) throw new Error("Variante nicht gefunden");
      if (liste[j].status === "verworfen") { v = liste[j]; return; }
      if (liste[j].status === "angenommen" && !darfSchreiben("nachtrag_entscheiden", drole, rechte))
        throw new Error("Keine Berechtigung: eine angenommene Variante verwirft nur die Geschäftsführung ("
          + String(drole || "ohne Rolle") + ")");
      vorher = liste[j].status;
      v = { ...liste[j], status: "verworfen", verworfenVon: akteurPerson(akteur),
        verworfenAm: new Date().toISOString(), verwerfGrund: clean(grund) };
      const neu = [...liste]; neu[j] = v;
      alle[i] = { ...alle[i], varianten: neu };
      await sSet(PROJEKTE_KEY, alle);
    });
    if (!vorher) return v;
    await logEreignis({ domaene: "projekte", aktion: "machbarkeit_variante_verworfen", akteur,
      grund: clean(grund), ref: { projektId, varianteId, option: v.option },
      vorher: varianteText(v), nachher: "verworfen" });
    if (vorher === "angenommen") {
      try { await notificationsRepository.zurueckziehen("mb-ann:" + varianteId); } catch { /* la cloche était déjà partie */ }
    }
    await invalidiere();
    return v;
  },

  // ---------- Le catalogue de prix PAR KUNDE ----------
  async kataloge() { return await sGet(KATALOG_KEY, {}); },
  async katalogSetzen(kunde, code, preis, akteur) {
    const k = clean(kunde); if (!k) throw new Error("Kunde angeben"); let gleich = false; if (preis !== "" && preis != null && !Number.isFinite(+preis)) throw new Error("Preis ist keine Zahl"); if (preis !== "" && preis != null && +preis < 0) throw new Error("Preis: Zahl ≥ 0");   /* revue 11.11 (P069-07) */   // audit 11.11
    await sSeriell(KATALOG_KEY, async () => {
      const alle = await sGet(KATALOG_KEY, {});
      const eintrag = { ...(alle[k] || {}) };
      if (preis === "" || preis == null) delete eintrag[code]; else eintrag[code] = +preis; if ((alle[k] || {})[code] === eintrag[code]) { gleich = true; return; }   // audit 11.11 : le champ s'écrit au blur — traverser la ligne à la tabulation posait 12 écritures et 12 lignes « katalog_preis » pour RIEN, et un Kunde à moitié tapé entrait au catalogue
      await sSet(KATALOG_KEY, { ...alle, [k]: eintrag });
    });
    if (gleich) return; await logEreignis({ domaene: "projekte", aktion: "katalog_preis", akteur,
      ref: { kunde: k, funktion: code }, nachher: String(preis) });
    await invalidiere();
  },

  // ---------- Nachträge : le circuit ----------
  async nachtraege() { return await sGet(NACHTRAG_KEY, []); },

  /** Erfassen — depuis un candidat de la machine OU librement. */
  /** @rueckweg nachtragStatus — un Nachtrag saisi se retire par son statut (storniert). */
  async nachtragErfassen({ projektId, ref = null, typ = "frei", betreff, menge = 0, einheit = "",
    betrag = 0, begruendung = "", dateien = [], positionen = null, nrKunde = "", clientRequestId = "", refs = null }, akteur) {   // T51 W5 : nrKunde (« Nr. beim Auftraggeber »), clientRequestId (un geste = un Nachtrag : rejoué, même après Prüfung, il retrouve SON Nachtrag)
    if (!projektId) throw new Error("Projekt fehlt");
    if (!clean(betreff)) throw new Error("Betreff angeben"); if (+betrag < 0) throw new Error("Betrag darf nicht negativ sein"); if (schalterAn(NACHTRAG_G24_SCHALTER) && +menge < 0) throw new Error("Menge darf nicht negativ sein");   // audit 11.11 : même règle que nachtragAendern — un Nachtrag à −500 € se saisissait, puis ne se modifiait plus · G24 n°669 (M8, 22.11), sous `projekte:nachtrag_g24_1122` : la Menge suit la même règle (AUS : une Menge < 0 s'enregistre, comme avant)
    let neu = null; const nrAnfrage = nachtragAnfrage();   // LOT G 3 : une demande par geste — le rejeu de la file garde le même numéro
    let schon = null;
    await sSeriell(NACHTRAG_KEY, async () => {
      const lage = {}; const alle = nurBekannt(lage, await sGet(NACHTRAG_KEY, null, lage));
      // 23.09.2026 (Gate Sweep ⑦) — LE MÊME AVENANT SAISI DEUX FOIS. Un second
      // clic sur « Erfassen » (le candidat de la machine ou le formulaire
      // libre, tous deux ouverts pendant l'écriture) posait N-002 à côté de
      // N-001 : même objet, même montant, et une créance qui partait deux
      // fois vers le circuit — puis vers la facture. La file fait passer le
      // second clic après le premier : il relit et trouve, encore « erfasst »,
      // l'avenant qu'il allait poser. C'est celui-là. Dès qu'il a avancé dans
      // le circuit (Prüfung et au-delà), une nouvelle saisie est un acte neuf.
      schon = alle.find((x) => x && x.projektId === projektId && x.status === "erfasst"
        && (x.ref || null) === (ref || null) && x.typ === typ && x.betreff === clean(betreff)
        && x.betrag === Math.round((+betrag || 0) * 100) / 100 && x.menge === (+menge || 0)
        // S186-7 : et saisi à l'instant. Au-delà, c'est une seconde créance
        // VOULUE — le même objet se réclame deux fois dans deux mois.
        && frischGeschrieben(x.ts)) || null;
      if (schon) return;
      const crid = clean(clientRequestId), gleicherGeste = crid ? alle.find((x) => x && x.projektId === projektId && x.clientRequestId === crid) : null; if (gleicherGeste) { schon = gleicherGeste; return; }
      // G 16 (K11, 23.12) : une Schicht tenue par un Nachtrag de groupe ne se réclame pas une seconde fois, ni seule ni dans un autre groupe.
      const meine = [ref, ...(Array.isArray(refs) ? refs : [])].filter(Boolean), gehalten = new Set(alle.filter((x) => x && x.projektId === projektId && x.status !== "abgelehnt" && x.status !== "storniert" && (Array.isArray(refs) || Array.isArray(x.refs))).flatMap(refsVon));
      const doppelt = meine.filter((r) => gehalten.has(r)).length; if (doppelt) throw new Error(doppelt === 1 ? "Eine dieser Schichten steht schon in einem Nachtrag. Es wurde nichts gespeichert." : `${doppelt} dieser Schichten stehen schon in einem Nachtrag. Es wurde nichts gespeichert.`);
      neu = { id: uid(), projektId, nr: await nachtragNrVergeben(alle, projektId, nrAnfrage),
        ref, ...(Array.isArray(refs) && refs.length ? { refs: refs.map(String) } : {}), typ, typLabel: NACHTRAG_TYP[typ] || typ, betreff: clean(betreff), ...(clean(nrKunde) ? { nrKunde: clean(nrKunde) } : {}), ...(crid ? { clientRequestId: crid } : {}),
        menge: +menge || 0, einheit, betrag: Math.round((+betrag || 0) * 100) / 100,
        begruendung: clean(begruendung), dateien: dateien || [],
        // Audit 10.11.2026 (baustelle-ln M1/M2) : un Nachtrag LV porte ses positions (Nr., Menge-NT, Preis) —
        // c'est ce que l'alarme du LV compte une fois le Nachtrag genehmigt (lvLose.js, nachtragMengenDesLos).
        ...(Array.isArray(positionen) && positionen.length ? { positionen: positionen
          .map((p) => ({ nr: clean(p && p.nr), kurztext: clean(p && p.kurztext), einheit: clean(p && p.einheit),
            preis: Math.round((+(p && p.preis) || 0) * 100) / 100, menge: +(p && p.menge) || 0, ...(p && p.neu === true && lvDbAn() ? { neu: true, preisFreigabe: "offen" } : {}) }))   // M3 LV DB (08.12) : sous projekte:lv_db_1208 seulement, une Nachtragsposition hors LV garde sa marque « EP zur Freigabe »
          .filter((p) => p.nr && p.menge > 0) } : {}),
        ...(lage.gefallen ? { nrVorlaeufig: true } : {}), status: "erfasst", erfasstVon: akteurPerson(akteur), ts: new Date().toISOString(), verlauf: [] };
      await sSet(NACHTRAG_KEY, [...alle, neu]);
    });
    if (schon) return { ...schon, schonVorhanden: true };
    await logEreignis({ domaene: "projekte", aktion: "nachtrag_erfasst", akteur,
      ref: { projektId, nachtragId: neu.id, nr: neu.nr, typ }, nachher: neu.betreff });
    await invalidiere();
    return neu;
  },

  /** §9.3 — le circuit : erfasst → pruefung → eingereicht → genehmigt/
   *  abgelehnt → abgerechnet, et SEULE la Geschäftsführung tranche.
   *
   *  Le repository tenait sa PROPRE table de transitions, écrite en dur ici,
   *  pendant que l'écran lisait celle de nachtrag.js. Les deux avaient déjà
   *  divergé : celle-ci ignorait l'étape « Prüfung » — elle laissait donc
   *  soumettre au client un Nachtrag que personne n'avait relu, et tout
   *  Nachtrag arrivé en Prüfung y restait bloqué pour toujours (aucune
   *  sortie n'était prévue). Une seule table, celle du concept. */
  //  `istGf` par DEFAUT a false : un garde-fou qui s'ouvre quand l'appelant
  //  oublie de se nommer ne garde rien.
  async nachtragStatus(id, status, akteur, notiz = "", { istGf = false, rechnungNr = "", mengenGenehmigt = null, preiseFix = null } = {}) {   // M11 (NACHTRAG-MODELL-1203, D11) : `preiseFix` = { [Position]: Preis } au pas « eingereicht » — le prix se FIGE avec le pas ; absent = aujourd'hui   // T51 W3 : `mengenGenehmigt` = { [Position]: Menge } au pas « genehmigt » (absent = la Menge demandée, E4)
    if (!NACHTRAG_STATUS.includes(status)) throw new Error("Unbekannter Status");
    let n = null; let gleich = false; const autorStempel = status === "eingereicht" ? await nachtragAutorStempel() : {};   // L3 (C18) : AUS → {}
    await sSeriell(NACHTRAG_KEY, async () => {
      const lage = {}; let alle = await sGet(NACHTRAG_KEY, [], lage);
      if (!lage.gefallen) alle = (await vorlaeufigeKlaeren(alle, { nur: id })) || alle;   // P1 24.12 : avant de sortir de la maison, son numéro est à lui seul
      const i = alle.findIndex((x) => x.id === id);
      if (i < 0) throw new Error("Nachtrag nicht gefunden");
      const alt = alle[i].status; if (alt === status) { n = alle[i]; gleich = true; return; }   // audit 11.11 — LE SECOND CLIC REJOUAIT LE PAS : l'écran propose le pas d'après SON rendu ; le double tap sur « einreichen » arrivait ici avec von === nach, que la table laisse passer — seconde ligne au verlauf, second événement, secondes cloches (et « abgerechnet » rejoué sans numéro EFFAÇAIT la Rechnungs-Nr.). Le pas est fait : rien ne s'écrit.
      const mgFrueh = status === "genehmigt" ? mengenGenehmigtAnwenden(alle[i], mengenGenehmigt) : null; const betragGen = mgFrueh ? Math.round(mgFrueh.reduce((s, p) => s + (+(p && p.preis) || 0) * (+(p && p.mengeGenehmigt) || 0) * 100, 0) + 1e-7) / 100 : null;   // M10-B3 (04.12, décision de la propriétaire) : accord partiel — le montant ACCORDÉ fait foi
      const fehler = nachtragUebergangFehler(alt, status, { istGf, betrag: betragGen != null ? betragGen : alle[i].betrag, notiz });   // audit 10.11 (ln M1) : 0 € ne s'accorde pas sans motif (M10-B3 : sur le montant accordé)
      if (fehler) throw new Error(fehler);
      if (alt === "abgelehnt" && clean(alle[i].ref)) { const zwilling = alle.find((x) => x && x.id !== id && x.projektId === alle[i].projektId && clean(x.ref) === clean(alle[i].ref) && !["abgelehnt", "storniert"].includes(x.status));   // M10-B3 (04.12, décision de la propriétaire) : une cause, un Nachtrag vivant — rouvrir un refus dont la cause a été re-réclamée donnait deux Erlöse pour une Schicht
        if (zwilling) throw new Error(`Diese Ursache steht schon in Nachtrag ${zwilling.nr || zwilling.id} — erst diesen stornieren oder ablehnen`); }
      // Audit 10.11.2026 (baustelle-ln M4) : « abgerechnet » nomme SA facture — sans Rechnungs-Nr., le lien
      // Nachtrag → Rechnung n'existait nulle part (un Nachtrag pouvait être « facturé » sans aucune facture).
      if (status === "abgerechnet" && alt !== "abgerechnet" && !clean(rechnungNr)) throw new Error(NACHTRAG_RECHNUNG_FEHLT); const mgPos = mgFrueh;   // T51 W3 : refuse une Menge manquante ou négative, AVANT toute écriture
      const fixPos = status === "eingereicht" && preiseFix && typeof preiseFix === "object" && Array.isArray(alle[i].positionen) ? alle[i].positionen.map((p) => (p && Object.prototype.hasOwnProperty.call(preiseFix, clean(p.nr)) && Number.isFinite(+preiseFix[clean(p.nr)]) && +preiseFix[clean(p.nr)] >= 0 ? { ...p, preis: +preiseFix[clean(p.nr)] } : p)) : null;   // M11 · D11
      if (fixPos) alle[i] = { ...alle[i], positionen: fixPos, betrag: Math.round(fixPos.reduce((s, p) => s + (+(p && p.preis) || 0) * (+(p && p.menge) || 0) * 100, 0) + 1e-7) / 100 };
      n = { ...alle[i], status, [status + "Ts"]: new Date().toISOString(), ...autorStempel, ...(status === "abgerechnet" ? { rechnungNr: clean(rechnungNr) } : {}), ...(mgPos ? { positionen: mgPos } : {}), ...(mgPos && betragGen !== (+alle[i].betrag || 0) ? { betrag: betragGen, betragBeantragt: alle[i].betrag } : {}),   // M10-B3 : l'Erlös, le budget, la Statistik, le PDF et la facture suivent l'accord ; le demandé reste à part
        verlauf: [...(alle[i].verlauf || []), { von: alt, nach: status, akteur: akteurPerson(akteur), notiz: clean(notiz), ts: new Date().toISOString(), ...(mgPos ? { mengen: Object.fromEntries(mgPos.map((p) => [p.nr, p.mengeGenehmigt])) } : {}) }] };
      alle[i] = n;
      await sSet(NACHTRAG_KEY, alle);
    });
    if (gleich) return n; nachtragWartetSofort(id, status); await logEreignis({ domaene: "projekte", aktion: "nachtrag_" + status, akteur,
      vorher: undefined, nachher: status, grund: clean(notiz) || undefined,
      ref: { nachtragId: id, nr: n.nr, projektId: n.projektId, betrag: n.betrag, ...(n.rechnungNr ? { rechnungNr: n.rechnungNr } : {}), ...(status === "genehmigt" && mengenGenehmigt && Array.isArray(n.positionen) ? { mengen: Object.fromEntries(n.positionen.map((p) => [p.nr, p.mengeGenehmigt])) } : {}) } });
    // La cloche : eingereicht → la GF sait ; la décision → le Projektmanager sait.
    // n°56 — LA RECETTE EN ATTENTE N'ATTEIGNAIT PAS CELUI QUI LA PROJETTE.
    // Un Nachtrag eingereicht est un « erloesOffen » : il change la prevision
    // du Statistiker (§9.4). Il n'allait qu'a la GF. Et `nachtrag_abrechenbar`
    // n'allait qu'au LN-Management, alors que c'est le Projektmanager qui suit
    // le cycle de SON Nachtrag jusqu'au bout.
    // AUD-D14-010 (04.11.2026) : les cloches d'un pas partent en UN lot (`sendeAlle`) —
    // une `sende` par destinataire faisait 2× glocke_unveraendert_lesen + 2× glocke_senden.
    const glocken = [];
    const melde = (g) => glocken.push(nachtragGlocke1223(g, n));   // 23.12.2026 : elle ouvre SON projet, et sonne à chaque nouvelle Einreichung (projektZiel1223.js)
    if (status === "eingereicht")
      for (const drole of NACHTRAG_EINGEREICHT_EMPFAENGER)
        melde({ an: "dispo:" + drole, typ: "nachtrag_eingereicht", prioritaet: "wichtig",
          id: "nt-ein:" + drole + ":" + id, titel: "Nachtrag eingereicht: " + n.nr,
          text: `${betreffAnzeige(n.betreff)} · ${euro(n.betrag)}`, ziel: { view: "projekte" } });
    if (status === "genehmigt" || status === "abgelehnt")
      melde({ an: "dispo:projektmanager", typ: "nachtrag_entschieden",
        prioritaet: status === "genehmigt" ? "wichtig" : "info",
        id: "nt-ent:" + id, titel: `Nachtrag ${n.nr} ${status}`,
        text: `${betreffAnzeige(n.betreff)} · ${euro(n.betrag)}`, ziel: { view: "projekte" } }); { const ag = nachtragAutorGlocke(n, status); if (ag) melde(ag); } if (status === "genehmigt") try { glocken.push(...await auftragGeaendertGlocken(n, await sGet(NACHTRAG_KEY, []), await sGet(PROJEKTE_KEY, []))); } catch { /* la décision est écrite, ses autres cloches partent */ }   // L3 (C18) : AN → aussi au compte qui a soumis
    // Test final 10.08 · S-099 — ET LE CÔTÉ FACTURATION DOIT L'APPRENDRE.
    // Le `genehmigt` ne prévenait que le Projektmanager, celui qui l'a demandé.
    // Or c'est le LN-Management qui rapproche les Rechnungen des Baustellen :
    // sans ce mot, une somme que le client a ACCEPTÉE n'avait aucun chemin
    // vers la facture. Une créance acquise et jamais réclamée.
    if (status === "genehmigt")
      for (const drole of NACHTRAG_ABRECHENBAR_EMPFAENGER)
        melde({ an: "dispo:" + drole, typ: "nachtrag_abrechenbar", prioritaet: "wichtig",
          id: "nt-abr:" + drole + ":" + id, titel: `Nachtrag ${n.nr} genehmigt — abrechenbar`,
          text: `${betreffAnzeige(n.betreff)} · ${euro(n.betrag)} · vom Kunden angenommen`,
          ziel: { view: drole === "projektmanager" ? "projekte" : "ln" } });
    if (!schalterAn("projekte:nachtrag_glocken_1121")) { if (glocken.length) notificationsRepository.sendeAlle(glocken).catch(() => {}); } else { const vorher = ((n.verlauf || []).slice(-1)[0] || {}).von, erledigt = [...(vorher === "eingereicht" ? NACHTRAG_EINGEREICHT_EMPFAENGER.map((d) => "nt-ein:" + d + ":" + id) : []), ...(status === "abgerechnet" || status === "storniert" ? NACHTRAG_ABRECHENBAR_EMPFAENGER.map((d) => "nt-abr:" + d + ":" + id) : []), ...(status === "storniert" ? ["nt-ent:" + id, "nt-ent-autor:" + id, ...auftragGeaendertIds(id)] : [])]; if (glocken.length) { const senden = () => notificationsRepository.sendeAlle(glocken).catch(() => {}); if (nachtragRetrait) nachtragRetrait.then(senden); else senden(); } if (erledigt.length) { const lauf = Promise.all([nachtragRetrait, mitFrist(notificationsRepository.zurueckziehenAlle(erledigt)).catch(() => {})]).then(() => { if (nachtragRetrait === lauf) nachtragRetrait = null; }); nachtragRetrait = lauf; } }   // NUIT-1121 (§11.1), derrière `projekte:nachtrag_glocken_1121` — AUS : la pose d'avant le lot, mot pour mot, aucun retrait, `nachtragRetrait` jamais lu ; AN : la cloche meurt avec son fait — tranché ou repris : plus de « eingereicht » ; facturé ou storniert : plus de « abrechenbar » ; storniert : plus de « genehmigt ». Le retrait part SANS ATTENDRE (hors ligne, le pas rend la main) ; la pose part aussitôt comme avant, sauf si un retrait est encore en vol : elle passe alors après lui (un « eingereicht » rejoué n'est pas emporté) ; un retrait qui ne répond pas se libère après 15 s
    await invalidiere();
    return n;
  },
};
// 17.09.2026 — domaine `projekte` (vue du meme nom : master, chefin,
// teamleiter, statistiker, projektmanager). Les trois lectures restent
// libres : la Dokumentation et la statistique les consultent.
// 07.11.2026 · AUDIT PJ-01 — le circuit Nachtrag se garde sur SON droit de la matrice (`nachtrag` :
// « Nachträge einreichen » — master, chefin, projektmanager), pas sur `projekte` (« Projekte & Kataloge »,
// qui donne aussi le Statistiker) : il passait la porte d'un circuit que la matrice lui refuse.
export const projekteRepository = mitWache(_projekteRepositoryRoh, torWache("projekte", { je: { nachtragErfassen: "nachtrag", nachtragStatus: "nachtrag" } }), { nurLesen: ["liste", "kataloge", "nachtraege"] });

// K1-UMZUG-U2 (31.10.2026, fin de fichier) — la porte de la ligne de state:akten au KERN (schreib_zeile.akten, AUS par défaut).
import "./zeilenTuer.js";

// ============================================================
//  05.11.2026 · Business-Audit, lot E2 — AUD-D14-005 (second volet).
//  « Un Nachtrag ne peut être ni modifié ni storniert » : le storno existe
//  (04.11, NACHTRAG_UEBERGANG) ; la MODIFICATION manquait. Une faute de frappe
//  dans le montant ou l'objet obligeait à stornieren puis ressaisir (un
//  nouveau numéro, un trou dans la suite des N-…).
//  RÈGLE (la plus sûre, cohérente avec le circuit §9.3) : un Nachtrag se
//  modifie TANT QU'IL N'EST PAS PARTI chez le client — « erfasst » et
//  « pruefung ». Dès « eingereicht », le client a reçu un montant : il ne
//  change plus en silence (retour à « pruefung » d'abord, comme avant).
//  Champs : Betreff, Menge, Einheit, Betrag, Begründung — jamais le statut,
//  le numéro, le projet ni l'auteur. Chaque modification entre au `verlauf`
//  du Nachtrag (aktion « geaendert », avant → après) et au Verlauf de la
//  maison (`nachtrag_geaendert`). Même porte que les autres gestes du
//  domaine (torWache « projekte »). Rien ne change → rien ne s'écrit.
//  En fin de fichier : repository.js est cité par numéro de ligne.
//  Banc : src/__tests__/audit-e2/aud-d14-005-nachtrag-aendern.test.js
// ============================================================
export const NACHTRAG_AENDERBAR = Object.freeze(["erfasst", "pruefung"]);
const NACHTRAG_FELDER = ["betreff", "menge", "einheit", "betrag", "begruendung", "nrKunde"];   // T51 W5 : + nrKunde
const NACHTRAG_FELD_WORT = { betreff: "Betreff", menge: "Menge", einheit: "Einheit", betrag: "Betrag", begruendung: "Begründung", nrKunde: "Nr. beim Auftraggeber" };
const nachtragFelderText = (diff, seite) => Object.entries(diff)
  .map(([k, v]) => `${NACHTRAG_FELD_WORT[k] || k}: ${k === "betrag" ? euro(v[seite] || 0) : (v[seite] ?? "–")}`).join(" · ");
/** @rueckweg nachtragAendern — une modification se corrige par la suivante ; le storno reste le retrait (nachtragStatus). */
_projekteRepositoryRoh.nachtragAendern = async function nachtragAendern(id, felder = {}, akteur) {
  let n = null; let aenderungen = null;
  await sSeriell(NACHTRAG_KEY, async () => {
    const alle = await sGet(NACHTRAG_KEY, []);
    const i = (alle || []).findIndex((x) => x && x.id === id);
    if (i < 0) throw new Error("Nachtrag nicht gefunden");
    const alt = alle[i];
    if (!NACHTRAG_AENDERBAR.includes(alt.status))
      throw new Error("Nur ein erfasster oder in Prüfung befindlicher Nachtrag lässt sich ändern — beim Kunden eingereicht, geht er erst zurück zur Prüfung.");
    const neu = {};
    if ("betreff" in felder) { neu.betreff = clean(felder.betreff); if (!neu.betreff) throw new Error("Betreff angeben"); }
    if ("menge" in felder) { neu.menge = +felder.menge || 0; if (neu.menge < 0 && schalterAn(NACHTRAG_G24_SCHALTER)) throw new Error("Menge darf nicht negativ sein"); }   // G24 n°669 (M8, 22.11) : sous `projekte:nachtrag_g24_1122`, même règle que le Betrag ci-dessous ; AUS = la ligne d'avant
    if ("einheit" in felder) neu.einheit = clean(felder.einheit);
    if ("betrag" in felder) {
      const b = Math.round((+felder.betrag || 0) * 100) / 100;
      if (b < 0) throw new Error("Betrag darf nicht negativ sein");
      neu.betrag = b;
    }
    if ("begruendung" in felder) neu.begruendung = clean(felder.begruendung); if ("nrKunde" in felder) neu.nrKunde = clean(felder.nrKunde);
    const diff = {};
    for (const k of NACHTRAG_FELDER) if (k in neu && neu[k] !== (alt[k] ?? (k === "menge" || k === "betrag" ? 0 : ""))) diff[k] = { vorher: alt[k] ?? null, nachher: neu[k] };
    if (!Object.keys(diff).length) { n = { ...alt, unveraendert: true }; return; }
    const ts = new Date().toISOString();
    aenderungen = diff;
    n = { ...alt, ...neu, geaendertTs: ts,
      verlauf: [...(alt.verlauf || []), { von: alt.status, nach: alt.status, aktion: "geaendert", akteur: akteurPerson(akteur), aenderungen: diff, ts }] };
    const kopie = [...alle]; kopie[i] = n;
    await sSet(NACHTRAG_KEY, kopie);
  });
  if (!aenderungen) return n;
  await logEreignis({ domaene: "projekte", aktion: "nachtrag_geaendert", akteur,
    vorher: nachtragFelderText(aenderungen, "vorher"), nachher: nachtragFelderText(aenderungen, "nachher"),
    details: { aenderungen },
    ref: { nachtragId: id, nr: n.nr, projektId: n.projektId, betrag: n.betrag } });
  await invalidiere();
  return n;
};
projekteRepository.nachtragAendern = mitWache({ nachtragAendern: _projekteRepositoryRoh.nachtragAendern }, torWache("nachtrag")).nachtragAendern;   // PJ-01 (07.11.2026) : le circuit Nachtrag sous `nachtrag`

// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln M4 — LE NACHTRAG ACCORDÉ ARRIVE À LA FACTURE.
//  La cloche `nachtrag_abrechenbar` part au LN-Management (vue « ln »), mais le LN ne lisait aucun Nachtrag
//  et seul le droit `nachtrag` (master, chefin, projektmanager) menait à « abgerechnet ». Cette porte-ci ne
//  fait QU'UN pas — genehmigt → abgerechnet, avec la Rechnungs-Nr. obligatoire — sous le droit `ln`
//  (LN-Management) : celui qui rapproche les factures ferme le Nachtrag qu'il facture. Même écriture, même
//  verlauf, même trace que `nachtragStatus` (elle l'appelle) ; aucun autre pas du circuit n'est ouvert au LN.
//  Banc : src/modules/projekte/__tests__/audit-1011-m4-nachtrag-zur-rechnung.test.js
// ============================================================
/** @rueckweg nachtragStatus — « abgerechnet » est final dans le circuit (NACHTRAG_UEBERGANG) ; une erreur de numéro se corrige par la GF au Verlauf. */
_projekteRepositoryRoh.nachtragAbrechnen = async function nachtragAbrechnen(id, rechnungNr, akteur) {
  if (!clean(rechnungNr)) throw new Error(NACHTRAG_RECHNUNG_FEHLT);
  const alle = await sGet(NACHTRAG_KEY, []);
  const n = (alle || []).find((x) => x && x.id === id);
  if (!n) throw new Error("Nachtrag nicht gefunden");
  if (n.status !== "genehmigt") throw new Error("Nur ein genehmigter Nachtrag wird abgerechnet");
  return _projekteRepositoryRoh.nachtragStatus(id, "abgerechnet", akteur, "", { rechnungNr });
};
projekteRepository.nachtragAbrechnen = mitWache({ nachtragAbrechnen: _projekteRepositoryRoh.nachtragAbrechnen }, torWache("ln")).nachtragAbrechnen;   // audit 10.11 (ln M4) : sous le droit `ln`

// ============================================================
//  T51 · W5 (M1.ba-01, 12.11.2026) — LA DATE DU NT-ANTRAG SE FIGE À LA GÉNÉRATION DU PDF.
//  Décision du propriétaire (E11, M1 10:58Z, définitive) : le premier PDF généré pose
//  `antragDatum` = le jour (Berlin) de cette génération ; tous les PDF suivants portent
//  cette date, aujourd'hui ou dans un mois. Une seule fois : déjà posée → rien ne s'écrit.
//  Le circuit (nachtragStatus) n'y touche pas. Sous l'interrupteur (AUS : rien ne s'écrit).
//  Même clé, même domaine, même porte (`nachtrag`) que le circuit. Banc : __tests__/t51-w5-tueren.test.js
// ============================================================
/** @rueckweg antragDatumFestschreiben — la date du premier PDF ne change plus ; rien d'autre n'est écrit. */
_projekteRepositoryRoh.antragDatumFestschreiben = async function antragDatumFestschreiben(id, tag, akteur) {
  const tagIso = clean(tag) || heuteIso();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tagIso)) throw new Error("Datum ungültig");
  let n = null; let neu = false;
  await sSeriell(NACHTRAG_KEY, async () => {
    const alle = await sGet(NACHTRAG_KEY, []);
    const i = (alle || []).findIndex((x) => x && x.id === id);
    if (i < 0) throw new Error("Nachtrag nicht gefunden");
    const alt = alle[i];
    if (clean(alt.antragDatum) || !schalterAn(NT_ANTRAG_SCHALTER)) { n = alt; return; }   // déjà figée, ou AUS : rien ne s'écrit
    n = { ...alt, antragDatum: tagIso };
    const kopie = [...alle]; kopie[i] = n; neu = true;
    await sSet(NACHTRAG_KEY, kopie);
  });
  if (!neu) return n;
  await logEreignis({ domaene: "projekte", aktion: "nachtrag_antrag_datum", akteur, nachher: n.antragDatum,
    ref: { nachtragId: id, nr: n.nr, projektId: n.projektId } });
  await invalidiere();
  return n;
};
projekteRepository.antragDatumFestschreiben = mitWache({ antragDatumFestschreiben: _projekteRepositoryRoh.antragDatumFestschreiben }, torWache("nachtrag")).antragDatumFestschreiben;   // sous `nachtrag`, comme le circuit (PJ-01)

// ============================================================
//  PN-07 (train 41, couloir C3b, 14.11.2026) — QCM K21.17(b) : L'ENCAISSEMENT, UN PAS À PART ET FACULTATIF.
//  Source feat/qcm-g1 @48a53638f6 (nachtragZahlung), réécrit sur le gel 39. Permis seulement sur un Nachtrag
//  « abgerechnet » (encaisser ce qui n'est pas facturé n'est pas un fait du dossier) ; ne change NI le statut NI
//  l'Erlös ; s'ajoute à `zahlungen` ; trace au Verlauf (nachtrag_zahlung_erfasst, libellé demandé à M4 VERLAUF).
//  AUS projekte:nachtrag_zahlung : la porte refuse (aucune écriture). Même porte que le circuit (torWache « nachtrag »).
//  En fin de fichier : repository.js est cité par numéro de ligne.
// ============================================================
_projekteRepositoryRoh.nachtragZahlung = async function nachtragZahlung({ id, betrag, datum, hinweis = "" } = {}, akteur) {
  if (!schalterAn(NACHTRAG_ZAHLUNG_SCHALTER)) throw new Error("Zahlungseingang ist noch nicht freigeschaltet");
  const fehler = nachtragZahlungFehler({ betrag, datum });
  if (fehler) throw new Error(fehler);
  const wert = Math.round((zahlAusDe(betrag) ?? NaN) * 100) / 100;
  let n = null;
  await sSeriell(NACHTRAG_KEY, async () => {
    const alle = await sGet(NACHTRAG_KEY, []);
    const i = (alle || []).findIndex((x) => x && x.id === id);
    if (i < 0) throw new Error("Nachtrag nicht gefunden");
    if (alle[i].status !== "abgerechnet") throw new Error("Ein Zahlungseingang gehört zu einem abgerechneten Nachtrag");
    const eintrag = { id: uid(), betrag: wert, datum: clean(datum), hinweis: clean(hinweis), erfasstVon: akteurPerson(akteur), ts: new Date().toISOString() };
    n = { ...alle[i], zahlungen: [...(alle[i].zahlungen || []), eintrag] };
    const kopie = [...alle]; kopie[i] = n;
    await sSet(NACHTRAG_KEY, kopie);
  });
  await logEreignis({ domaene: "projekte", aktion: "nachtrag_zahlung_erfasst", akteur,
    ref: { nachtragId: id, nr: n.nr, projektId: n.projektId }, nachher: String(wert), grund: clean(hinweis) || undefined });
  await invalidiere();
  return n;
};
projekteRepository.nachtragZahlung = mitWache({ nachtragZahlung: _projekteRepositoryRoh.nachtragZahlung }, torWache("nachtrag")).nachtragZahlung;

// ============================================================
//  PN-08 (train 41, couloir C3b, 14.11.2026) — QCM K21.13 : LE NACHWEIS SE COMPLÈTE APRÈS LA SAISIE.
//  Un Nachtrag se note avant d'avoir sa pièce sous la main ; ses pièces, Einsätze (SID) et
//  Leistungsnachweise se posent ensuite ici, par la même porte que le circuit (torWache « nachtrag »),
//  et laissent une trace au Verlauf (nachtrag_nachweis_ergaenzt, libellé demandé à M4 VERLAUF).
//  Source feat/qcm-g1 @8297f28d0c (nachtragNachweisSetzen), réécrit sur le gel 39. Le statut, le montant
//  et l'Erlös ne bougent pas. AUS projekte:nachtrag_zahlung : la porte refuse (aucune écriture).
//  En fin de fichier : repository.js est cité par numéro de ligne.
// ============================================================
_projekteRepositoryRoh.nachtragNachweisSetzen = async function nachtragNachweisSetzen({ id, dateien = [], einsaetze = [], lnIds = [], basis = null } = {}, akteur) {
  if (!schalterAn(NACHTRAG_ZAHLUNG_SCHALTER)) throw new Error("Nachweis am Nachtrag ist noch nicht freigeschaltet");
  let nw = nachtragNachweis({ dateien, einsaetze, lnIds });
  let n = null, vorher = 0;
  await sSeriell(NACHTRAG_KEY, async () => {
    const alle = await sGet(NACHTRAG_KEY, []);
    const i = (alle || []).findIndex((x) => x && x.id === id);
    if (i < 0) throw new Error("Nachtrag nicht gefunden");
    vorher = nachtragNachweis(alle[i]).anzahl;
    if (basis) nw = nachweisDifferenz(nachtragNachweis(alle[i]), nachtragNachweis(basis), nw);   // M10-B3 (04.12) : la différence sur le Nachtrag relu — la pièce posée entre-temps par un autre reste
    n = { ...alle[i], dateien: nw.dateien, einsaetze: nw.einsaetze, lnIds: nw.lnIds };
    const kopie = [...alle]; kopie[i] = n;
    await sSet(NACHTRAG_KEY, kopie);
  });
  await logEreignis({ domaene: "projekte", aktion: "nachtrag_nachweis_ergaenzt", akteur,
    ref: { nachtragId: id, nr: n.nr, projektId: n.projektId }, vorher: String(vorher), nachher: String(nw.anzahl),
    details: { dateien: nw.dateien.length, einsaetze: nw.einsaetze.length, lnIds: nw.lnIds.length } });
  await invalidiere();
  return n;
};
projekteRepository.nachtragNachweisSetzen = mitWache({ nachtragNachweisSetzen: _projekteRepositoryRoh.nachtragNachweisSetzen }, torWache("nachtrag")).nachtragNachweisSetzen;
// M10-B3 (04.12) : la clé des cloches NUIT-1121, lue aussi par `loeschen` (déclarée ici : le témoin ⑪ lit la ligne du circuit).
const B3_GLOCKEN_SCHALTER = "projekte:nachtrag_glocken_1121";
/** M10-B3 (04.12) : (magasin − ce que l'écran a retiré) ∪ ce qu'il a ajouté, par liste (pièces par dateiId). Avant : les listes
 *  d'ouverture remplaçaient tout, et la pièce posée entre-temps par un collègue disparaissait. */
function nachweisDifferenz(jetzt, basis, neu) {
  const k = (x) => (x && typeof x === "object" ? String(x.dateiId) : String(x));
  const eine = (j, b, nn) => { const bK = new Set(b.map(k)), nK = new Set(nn.map(k)); const weg = new Set([...bK].filter((x) => !nK.has(x)));
    const out = j.filter((x) => !weg.has(k(x))); const da = new Set(out.map(k)); for (const x of nn) if (!bK.has(k(x)) && !da.has(k(x))) { out.push(x); da.add(k(x)); } return out; };
  return nachtragNachweis({ dateien: eine(jetzt.dateien, basis.dateien, neu.dateien), einsaetze: eine(jetzt.einsaetze, basis.einsaetze, neu.einsaetze), lnIds: eine(jetzt.lnIds, basis.lnIds, neu.lnIds) });
}
import { n3Emittieren, projektEreignis } from "../zwillingZustand/n3Emittenten1213.js";   // Z1 N3 A5 — import en bas : aucune ligne du haut ne bouge

/** Une saisie gardée vient d'arriver au serveur : les numéros provisoires se règlent sur la liste relue. Rien à régler : aucune écriture. */
export async function nachtragNummernKlaeren() {
  let anders = false;
  await sSeriell(NACHTRAG_KEY, async () => {
    const lage = {}; const wert = await sGet(NACHTRAG_KEY, [], lage); if (lage.gefallen || !Array.isArray(wert)) return;
    const neu = await vorlaeufigeKlaeren(wert); if (!neu) return;
    await sSet(NACHTRAG_KEY, neu); anders = true;
  });
  if (anders) await invalidiere();
  return anders;
}
aufRejeu((key) => (key === NACHTRAG_KEY ? nachtragNummernKlaeren() : null));
// ============================================================
//  JUMEAU-2 (24.12.2026) — Rückgängig d'un pas du Nachtrag : le pas repasse par la porte (nachtragStatus), qui garde en plus le bild d'avant ;
//  l'inverse le remet et l'écrit au verlauf du Nachtrag. Refusé si le Nachtrag a avancé depuis (p. ex. déjà abgerechnet). Reprendre une
//  décision demande le même droit que décider. Les cloches de ce pas s'éteignent.
// ============================================================
import { bildVon, zurueckAus, sagbar } from "../../lib/rueckBild1224.js"; import { NACHTRAG_WARTET_SCHALTER } from "./nachtragWartet1226.js";
import { darfSchreiben as darf1224, schreibRechteAktuell as rechte1224 } from "../../lib/roles.js";
const nachtragLesen1224 = async (id) => { const l = await sGet(NACHTRAG_KEY, []); return (Array.isArray(l) ? l : []).find((x) => x && x.id === id) || null; };
/** Le Nachtrag tel quel, pour le bild d'avant un pas. */
export const nachtragBild1224 = (vor, nach) => bildVon(vor, nach, { ohne: ["verlauf"] });
export const nachtragEinzeln1224 = nachtragLesen1224;
async function nachtragZurueckstellen({ id, bild, akteur = null, grund } = {}) {
  if (!clean(grund)) throw new Error("Grund ist Pflicht");
  const nach = bild && bild.neu && bild.neu.status, drole = (verlaufAkteur() || {}).drole;
  if (["genehmigt", "abgelehnt"].includes(nach) && drole && !darf1224("nachtrag_entscheiden", drole, rechte1224())) throw sagbar("Diese Entscheidung nimmt nur zurück, wer sie treffen darf.");
  let n = null, vorher = null;
  await sSeriell(NACHTRAG_KEY, async () => {
    const alle = await sGet(NACHTRAG_KEY, []), i = (alle || []).findIndex((x) => x && x.id === id), jetzt = i < 0 ? null : alle[i];
    const alt = zurueckAus(jetzt, bild), ts = new Date().toISOString(); vorher = jetzt.status;
    n = { ...alt, verlauf: [...(jetzt.verlauf || []), { von: jetzt.status, nach: alt.status, akteur: akteurPerson(akteur), notiz: clean(grund), ts }] };
    await sSet(NACHTRAG_KEY, alle.map((x, j) => (j === i ? n : x)));
  });
  nachtragWartetSofort(id, n.status);
  await logEreignis({ domaene: "projekte", aktion: "nachtrag_zurueckgestellt", akteur, vorher, nachher: n.status, grund: clean(grund), ref: { nachtragId: id, nr: n.nr, projektId: n.projektId } });
  try { await notificationsRepository.zurueckziehenAlle([...NACHTRAG_EINGEREICHT_EMPFAENGER.map((d) => `nt-ein:${d}:${id}`), ...NACHTRAG_ABRECHENBAR_EMPFAENGER.map((d) => `nt-abr:${d}:${id}`), `nt-ent:${id}`, `nt-ent-autor:${id}`]); } catch (e) { console.warn("[projekte] Nachtrag-Glocke", e); }
  queryClient.invalidateQueries({ queryKey: ["projekte"] });
  return n;
}
projekteRepository.nachtragZurueckstellen = mitWache({ nachtragZurueckstellen }, torWache("nachtrag")).nachtragZurueckstellen;
/** A6 26.12 — le pas est écrit : la ligne « Nachtrag ohne Antwort beim Kunden » quitte tout de suite la liste de cette personne ; revenu sur « eingereicht », elle peut revenir. Jamais un frein au pas. */
async function nachtragWartetSofort(id, status) {
  if (!schalterAn(NACHTRAG_WARTET_SCHALTER)) return;
  try { (await import("../zwillingZustand/zustand.js")).zustandErledigt(`nachtrag_wartet:${id}`, { offen: status === "eingereicht" }); } catch { /* sans elle : à la relecture suivante, comme avant */ }
}
