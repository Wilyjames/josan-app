// ============================================================
//  BÜRO-STUNDEN — cahier §6 (Bloc 2.3)
//
//  « Baustelle et bureau, séparés. Deux calculs qui ne se mélangent jamais,
//    même pour la même personne. Le bureau suit ce que le Lohnmanager saisit
//    et valide, pas l'Einsatztabelle. L'application doit afficher : heures et
//    montant Baustelle ; heures et montant Büro ; total final clairement
//    ventilé. »
//
//  La source du Büro est donc une SAISIE — jamais une déduction du plan.
//  Chaque écriture passe par la trace universelle (cahier §1).
// ============================================================
// 03.09.2026 (rejeu buero-foto) : `DEMO` et `istTeamModus` disent SI la
// lecture a pu tomber en silence — le garde du verrou ne vaut que là.
// `DEMO` est un `export let` : le lien ESM est vivant, la bascule de
// `setDemo()` se voit ici sans relire le module.
import { sGet, sGetStand, sSet, seriellesRepository, DEMO, istTeamModus } from "../../lib/storage.js"; import { sperrSicher, sperreUnbekanntMelden, sperreUnbekanntFehler, sperreFailClosedAn } from "../../lib/sperrLesung.js"; import { schalterAn as p30SchalterAn } from "../../data/backendFlag.js";   /* parts P1 P27/P30 (LE-a, écrites par LM) */ import { csvDeutsch } from "../../lib/export/brandText.js"; import { datevPnr } from "../../lib/datevPersonalnr.js";   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
import { torWache } from "../../lib/torwache.js"; import { konfigAm, konditionStand, konditionOhneAb, konfigImMonat, konditionMonatAn, bueroEchtesDatum } from "./bueroDatiert.js"; export { BUERO_KONDITION_DATIERT_SCHALTER, bueroKonditionAm, bueroEchtesDatum } from "./bueroDatiert.js"; import { krankInWartezeit, absenzBezahlt } from "../../lib/vertrag.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js"; import { abwesenheitInKraft, urlaubUnbezahlt } from "../abwesenheit/regeln.js"; // L04 (M1.ba-03, AUS) + L05 (M1.ba-03b) : voir bueroDatiert.js ·// 07.11 · Wartezeit EFZG, Fixgehalt (m3/m12)
import { queryClient } from "../../data/queryClient.js";
// 05.09.2026 (16 h) · DÉCISION 29 — la clôture du bureau compte SES fichiers,
// dans le même journal que le chantier et par le même compteur, à un canal
// près (`exportKanal`). Une seule autorité pour un compte de fichiers.
import { logEreignis, verlaufListe } from "../../lib/verlauf.js";
// 04.09.2026 — reprendre une validation d'heures de bureau, c'est retirer à un
// homme des heures qui faisaient foi : il l'apprend par la cloche.
import { notificationsRepository } from "../notifications/repository.js";
import { netMinutes, grundlohnAm, kategorienLohn, feiertageFuerJahr } from "../../lib/lohn.js"; import { algoOktAn } from "../../lib/lohnSchalter1114.js"; import { kategorienAusDaten } from "./nachweis.js"; import { antragDerFiche } from "./lohnGruppeKategorien.js"; import { istBuero } from "../../lib/einsatzbereich.js"; import { zeitKategorie } from "../../lib/funktionen.js";   // F0 (R354) : die bezahlten Abwesenheiten des Büro-Personals (siehe Dateiende)
import { BUERO_AUSGLEICH_LOHNART, BUERO_AUSGLEICH_BEZEICHNUNG } from "../../lib/lohnarten.js"; import { isoDay, anzeigeTag } from "../../lib/dates.js"; import { bueroStundenGrenze, bueroKeineStundenText, bueroBeginnGleichEnde, bueroUeberlappungGrenze } from "./bueroPlausi.js"; import { lohnEntscheidAn, LOHN_ENTSCHEIDE_SCHALTER } from "../../lib/lohnEntscheide1111.js"; import { bueroAussendienstDazu, bueroAussendienstDatev } from "./bueroAussendienst.js";   // W1-d (16-H1) : Obergrenze der Stunden je Eintrag · 09.11.2026 LN-OPTIMIERUNG ⑦b : VMA Außendienst Büro
// n°238 : la porte du Büro écrit le vermerk de l'AUTORITÉ, elle n'en fabrique
// aucun — mêmes colonnes, même source que les quatre portes du n°231.
import { VERMERK_SPALTEN, vermerkFelder } from "../abschluss/logic.js";
// DÉCISION 29 : le compteur de fichiers et le texte de la cloche vivent chez
// la clôture du chantier — le bureau les EMPRUNTE avec son canal, il n'en
// écrit pas une seconde version. Deux comptes, une seule arithmétique.
import { abschlussMeldungText } from "../abschluss/repository.js";
// 05.09.2026 · BEFUND LNS-L02 — la cloche du bureau compte, elle aussi, ce que
// la maison GARDE (décision 28) en plus de ce que le journal a vu partir. Le
// dépôt tient les deux moitiés et sait les réunir sans compter deux fois le
// même fichier ; le bureau lui pose la question avec SON canal.
import { lohnExportRepository, glockenDateien } from "../dateien/lohnexport.js";
// 04.09.2026 — le verrou de la Freigabe par salarié : voir `eintragen`.
import { lohnRepository, FREIGEGEBEN, freigabeSchluessel } from "./repository.js";
// Q14 — « Le verrou du Büro se pose sans aucun contrôle de droit »
// (02.09.2026, agents). Le verrou du Büro fige la MÊME matière que le verrou
// du mois : la paie d'un mois. Proprietaire a tranché — mêmes droits que la
// fermeture du mois de paie : Geschäftsführung, Lohnbuchhaltung, Administrator.
// C'est exactement le domaine « abschluss » de lib/roles.js.
import { darfSchreiben, schreibRollen, DROLE_LABEL } from "../../lib/roles.js";
// 03.09.2026 (K-1675) : la clôture du Büro photographie ses montants, donc
// elle lit le barème. On lit les DEUX clés à la main plutôt qu'avec
// `stammdatenLesen()` : cette porte-là mémorise ce que « CETTE PAGE » a lu
// (garde anti-écho n°429) et une lecture de dépôt empoisonnerait la mémoire
// d'un écran qui n'a rien demandé. `verschmelzen` reste l'autorité de la
// fusion — la clé de paie fait foi, le blob est le repli (garde-fou ③).
import { verschmelzen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../lib/lohnsaetze.js";
// 03.09 (17 h 30) — LES REFUS DU VERROU BÜRO PARLENT SIX LANGUES. Mesuré par
// R05/A8 : le motif du verrou INTERPOLAIT son mois au milieu d'une phrase
// allemande, donc aucune de ses douze formes n'existait comme littéral et le
// catalogue ne pouvait rien poser ; et le refus de droit ASSEMBLAIT la liste
// des profils entre deux fragments — une clef ne se pose pas sur un fragment.
// Ce commentaire ne recopie AUCUNE des anciennes chaînes : les bancs A8 lisent
// le TEXTE de ce fichier, et une citation en commentaire les ferait mentir.
// `BueroTab.jsx` affiche ces motifs par `toast(e.message)` SANS `tt()` : la
// phrase doit donc être traduite AU MOMENT DU THROW, comme le fait déjà
// `verwaltung/repository.js` pour ses cloches. Chaque partie FIXE est une clef,
// le mois et la liste de profils restent des DONNÉES à côté.
import { tt } from "../../i18n.js"; import { textTag } from "../../lib/datumKlartext1121.js";   // n°211 Lohn (clé AUS)

export const BUERO_KEY = "state:buero"; // [{id, maId, datum, von, bis, stunden, notiz, akteur, ts, geprueft?}]
export const BUERO_QK = ["lohn", "buero"];
// Bloc 15 : les KONDITIONEN du Bürolohns — par Mitarbeiter, réglées et
// validées par le Lohnmanager. { maId: { modus: "stunden"|"fix", fixgehalt,
// stundenTag, stundenWoche, stundenMonat, notiz, von, ts } }
export const BUERO_KONFIG_KEY = "state:buerokonfig";
// Bloc 15 : la CLÔTURE du mois Büro — { "YYYY-MM": { von, ts } }.
export const BUERO_ABSCHLUSS_KEY = "state:bueroabschluss";

// ============================================================
//  29.09.2026 — WORTLAUT 227 (update 17 bis). D'OÙ VIENT UNE ÉCRITURE.
//
//  Le Büro reçoit une SECONDE option de saisie — le calendrier du mois, où
//  le Lohn-Manager clique les absences et où le reste vaut « nach Vertrag »
//  (`bueroKalender.js`). Les deux options écrivent le MÊME `state:buero` par
//  la MÊME porte : `eintragen`, avec ses gardes, son verrou de mois clos, sa
//  `freigabeSperre`, son Verlauf. Une seule chose devait s'ajouter : la
//  SOURCE. La clause l'exige en toutes lettres — « les jours restants sont
//  proposés comme travaillés nach Vertrag et marqués ainsi dans chaque
//  entrée (source visible, jamais un défaut muet) ».
//
//  Trois sources, et trois seulement. `manuell` est la saisie jour par jour
//  d'hier ; `nach_vertrag` la journée pleine que le calendrier propose ;
//  `ausnahme` la demi-journée qui reste travaillée après un clic.
//
//  LE CHAMP EST FACULTATIF, ET C'EST VOULU : une écriture d'avant ce matin
//  n'en porte pas, et lui en inventer un ferait dire au magasin qu'on sait
//  d'où elle vient. `quelle` absent veut dire « on ne sait pas », et c'est
//  la vérité. L'écran le lit comme tel, il n'écrit jamais « manuell » à la
//  place d'un silence.
// ============================================================
export const BUERO_QUELLEN = ["nach_vertrag", "ausnahme", "manuell"];

const rid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "rid-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// « Le mois du verrou Büro n'est pas vérifié : un verrou décoratif »
// (02.09.2026, agents). `monatSchliessen("august")` posait la clé « august » :
// elle s'affichait comme un mois clos et ne protégeait aucun mois, puisque
// wennOffen compare à String(datum).slice(0,7). Un verrou se pose sur un mois
// qui existe — forme JJJJ-MM ET mois 01..12, comme abschlussFehler + calendrier.
const monatFehler = (monat) => {
  const m = String(monat || "").trim();
  if (!m) return "Monat ist Pflicht";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)) return "Monat fehlt (JJJJ-MM)";
  return null;
};

// Q14 (02.09.2026, agents) : règle retenue par Proprietaire — mêmes droits que la
// clôture du mois de paie. La rolle reste FACULTATIVE (comme au verrou du
// mois, audit G17) : seul un appelant qui la fournit se fait juger.
//
// 03.09.2026, R05/A1 — « le droit était écrit, jamais lu ». Le verrou du mois
// juge contre la SURCHARGE de la matrice (`stammdaten.schreibrechte`, §14.2 ;
// abschluss/repository.js:38) : la GF retire la Lohnbuchhaltung du domaine
// « abschluss » et le mois ne se ferme plus. Le verrou du Büro fige la MÊME
// matière et lisait la liste standard seule : le même profil, refusé d'un côté,
// figeait la paie du bureau de l'autre. Il lit désormais la même surcharge, et
// son refus NOMME la liste effective au lieu de réciter trois noms en dur —
// un refus qui ment sur les profils autorisés envoie chercher le mauvais.
// 03.09.2026 — PROPRIETAIRE TRANCHE (Q26) : la garde ferme aux DEUX verrous d un
// coup. Le mois du bureau fige la meme matiere que celui du chantier ; un
// appelant sans profil ne le fige plus.
const rolleFehler = (rolle, schreibRechte) => (!rolle
  ? tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt")
  : !darfSchreiben("abschluss", rolle, schreibRechte)
  ? `${tt("Nur")} ${schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("schließen einen Monat")}`
  : null);

// 03.09.2026 (R05) : le mois où l'on est — le mois par défaut d'une condition
// de Bürolohn posée sans mois nommé. Même définition qu'`abschluss/
// repository.js#laufenderMonat` : une seule façon de dire « maintenant ».
// BUGS-947 · S161-5 — ce mois-là se lisait dans le fuseau DU POSTE
// (`getFullYear`/`getMonth`). Sur un appareil hors d'Allemagne, la nuit du
// changement de mois, une condition de Bürolohn posée sans mois nommé
// atterrissait dans le mois d'à côté — et une condition décide d'un taux
// horaire. Une frontière de mois ne se franchit pas à cause d'un fuseau :
// `Intl`, l'étalon n°252 de la maison, jamais un décalage écrit à la main
// (l'heure d'été se déplace). « en-CA » rend « AAAA-MM-JJ ».
const BERLIN_MONAT_FMT = new Intl.DateTimeFormat("en-CA",
  { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit" });
const laufenderMonat = () => {
  const p = {};
  for (const t of BERLIN_MONAT_FMT.formatToParts(new Date()))
    if (t.type !== "literal") p[t.type] = t.value;
  return `${p.year}-${p.month}`;
};

// Bloc 15 : un mois clôturé n'accepte plus AUCUNE écriture Büro.
// Depuis la réouverture (A3), la clé SURVIT à la levée du verrou — elle porte
// l'histoire des poses et des levées ; seul `status: "geschlossen"` ferme.
//
// 23.09.2026 (Gate Sweep ④) — « FERMÉ » SE DIT UNE SEULE FOIS. Les trois
// portes du verrou (`wennOffen`, `monatSchliessen`, `monatOeffnen`) récitaient
// chacune leur `status !== "offen"` : la clôture, qui GRAVE la photo des
// montants du mois, demandait bien au verrou si le mois était déjà clos —
// refermer un mois clos écraserait sa photo figée par une neuve — mais elle le
// demandait en ligne, sous une forme que rien ne reliait aux deux autres. Une
// seule définition désormais : le jour où « fermé » change de sens (un statut
// de plus), les trois portes le liront ensemble.
const monatGeschlossen = (rec) => !!rec && rec.status !== "offen";

const wennOffen = async (monat) => {
  const ab = await sGet(BUERO_ABSCHLUSS_KEY, {}); const sicher = !sperreFailClosedAn() || sperrSicher(BUERO_ABSCHLUSS_KEY, { streng: true });   // part P1 P27 (lohn:sperre_failclosed, AUS) : une lecture pas sûre n'ouvre pas, même hors ligne ; AUS = sicher, la ligne d'avant
  const rec = ab && ab[monat];
  if (monatGeschlossen(rec)) throw new Error(`${tt("Büro-Monat")} ${monat} ${tt("ist geschlossen.")}`); if (!sicher) { sperreUnbekanntMelden(BUERO_ABSCHLUSS_KEY, monat); throw sperreUnbekanntFehler(tt("Büro-Monat"), monat); }   // part P1 P27
};

const _roh = {
  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UNE PIÈCE QUI PORTE DE L'ARGENT VA À LA
  //  CORBEILLE, JAMAIS AU NÉANT (audit ENTSCHEIDUNGEN, ligne 88).
  //
  //  `loeschen` faisait `alt.filter((x) => x.id !== id)` : la ligne — sa date,
  //  ses heures, son auteur, sa note, et le haken vert qui en faisait la
  //  vérité de la paie du bureau — disparaissait du magasin. Le bouton « × »
  //  de l'écran l'appelait SANS confirmation. Un doigt sur un téléphone
  //  effaçait des heures payables, et rien ne les ramenait.
  //
  //  DEUX LECTEURS DÉSORMAIS, UN SEUL MAGASIN :
  //   · `liste()` — ce que la paie, l'écran et la clôture voient : les
  //     écritures VIVANTES. Toutes les portes d'argent (bueroMonat,
  //     bueroLohnMonat, bueroCsvDatev, la photo du verrou) la lisent déjà :
  //     elles excluent donc la corbeille sans être retouchées d'une ligne ;
  //   · `papierkorb()` — les écritures jetées, avec qui, quand et pourquoi.
  //  `alle()` est la lecture BRUTE : elle n'existe que pour les portes de ce
  //  dépôt, qui doivent retrouver une pièce jetée pour la restaurer.
  // ============================================================
  async alle() {
    const l = await sGet(BUERO_KEY, []);
    return Array.isArray(l) ? l : [];
  },

  async liste() {
    return (await _roh.alle()).filter((e) => !e.geloescht);
  },

  /** La corbeille du Büro : ce qui a été jeté, et attend d'être repris ou
   *  laissé. Rien n'en sort tout seul — c'est un dossier, pas un délai. */
  async papierkorb() {
    return (await _roh.alle())
      .filter((e) => e.geloescht)
      .sort((a, b) => String(b.deletedAt || "").localeCompare(String(a.deletedAt || "")));
  },

  /** Saisie du Lohn-Managers. Heures : soit von/bis (net, avec Pausenregel),
   *  soit un nombre d'heures direct. */
  /** @rueckweg loeschen — une heure de bureau saisie se retire (corbeille). */
  async eintragen({ maId, datum, von = "", bis = "", stunden = null, notiz = "", akteur, quelle = null, clientRequestId = null, sammel = null }) {   // part P1 P30 : `sammel` (Monat übernehmen en un envoi)
    if (Array.isArray(sammel) && bueroSammelAn()) return eintragenVieleRoh(sammel, { akteur }); if (!maId || !datum) throw new Error("Mitarbeiter und Datum sind Pflicht."); if (!bueroEchtesDatum(datum)) throw new Error(tt("Datum ungültig"));   // L05 (M1.ba-03b) : un jour du CALENDRIER — « 2026-02-31 » n'existe pas   // c-lohn1 : même garde que `bearbeiten` (S161-7) — une date illisible sortait de tous les mois et de tous les verrous
    // Wortlaut 227 : une source qu'on ne connaît pas ne s'invente pas, et une
    // source qu'on ne reconnaît pas ne se range pas non plus en douce.
    if (quelle != null && !BUERO_QUELLEN.includes(quelle))
      throw new Error(tt("Unbekannte Quelle"));
    await wennOffen(String(datum).slice(0, 7));
    // 04.09.2026 — CE QUE LA FREIGABE VERROUILLE (S24/S40). Une fois la paie
    // de cet homme libérée sur ce mois, ses heures ne se complètent plus « en
    // passant » : le chiffre libéré ne correspondrait plus à ce qui a été dit.
    // Le verrou se lève par une REPRISE MOTIVÉE, jamais en silence — et la
    // question est posée à l'UNIQUE autorité (`freigabeSperre`), pas rejouée ici.
    const sperre = await lohnRepository.freigabeSperre({
      monat: String(datum).slice(0, 7), mitarbeiterId: maId });
    if (sperre) throw new Error(sperre); if (lohnEntscheidAn(LOHN_ENTSCHEIDE_SCHALTER.beginnEnde) && bueroBeginnGleichEnde({ von, bis })) throw new Error(bueroKeineStundenText({ von, bis }));   // 11.11.2026 · ENTSCHEID (G), Schalter lohn:entscheide_1111_beginn_ende (AUS = wie heute) : Beginn = Ende wird ABGELEHNT — auch mit getippter Stundenzahl (bueroPlausi.js)
    const net = bueroNetto({ von, bis, stunden, datum });   // P1 P21 (lohn:algo_okt_1114, AUS) : MIT dem Tag — die Pausenregel des Tages ; AUS = ohne Tag wie bisher
    if (!(net > 0)) throw new Error(bueroKeineStundenText({ von, bis, stunden })); bueroStundenGrenze(net);   // 11.11 : 07:00–07:00 nennt seine Ursache (bueroPlausi.js) · W1-d (16-H1) : über 12 h bucht die Porte nicht (bueroPlausi.js)
    const ein = { id: rid(), maId, datum, von, bis, stunden: net, notiz, akteur: akteur || "Lohnbüro", ts: new Date().toISOString() };
    // Le champ n'entre que s'il a été DIT : une écriture sans source garde la
    // forme exacte qu'elle avait hier, et le magasin ne porte pas un « on ne
    // sait pas » déguisé en valeur.
    if (quelle != null) ein.quelle = quelle;
    // LE PAPIERKORB BÜRO, ET LE DÉFAUT D'APP QUI L'EFFAÇAIT (nommé par CET le
    // 13.10, déjà décrit sans être corrigé par scripts/v10/schirm/proben/be/
    // lohn-3.mjs) : `_roh.liste()` exclut les lignes `geloescht`, et réécrire
    // `state:buero` à partir de cette liste amputée effaçait la corbeille
    // POUR DE BON à la première saisie suivante — sans toast, sans ligne de
    // Verlauf. `alle()` porte la corbeille, `eintragen` n'a qu'à AJOUTER.
    const alt = await _roh.alle();
    // 14.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UNE
    // MATINEE SAISIE DEUX FOIS N'EST PAS DEUX JOURNEES PAYABLES. Cette porte
    // etait la seule des treize SANS AUCUNE GARDE : elle frappait `id: rid()` a
    // chaque appel et ne relisait rien — ni clef d'appelant (sa signature n'en
    // prenait pas), ni le couple (homme, jour, heures) deja saisi. Mesure du
    // banc rouge, menee jusqu'a la paie : deux saisies de la matinee 08:00-12:00
    // posaient 2 lignes, 8 heures au lieu de 4, et les deux se laissaient
    // CONTROLER — donc payer. Sa signature prend desormais la clef de l'envoi,
    // frappee par l'EMETTEUR a chaque envoi, et une clef deja vue rend la ligne
    // deja ecrite, sans erreur rendue a l'appelant et sans second effet.
    const ruf = String(clientRequestId || "").trim() || null;
    const gleicherRuf = ruf && alt.find((e) => e && e.clientRequestId === ruf);
    if (gleicherRuf) return gleicherRuf;
    if (ruf) ein.clientRequestId = ruf;
    // ============================================================
    //  16.10.2026 · BUGS-947 — LE REJEU DE L'APPELANT QUI NE FRAPPE AUCUNE
    //  CLEF. Faux vert nomme par L15 : le registre declare cette porte VERTE
    //  sur DOUBLE CLICK en citant le verrou de la Freigabe
    //  (`if (sperre) throw new Error(sperre)`) — or ce verrou rend LA MEME
    //  chose aux deux clics, il ne distingue pas un rejeu d'une saisie. La
    //  vraie garde est celle du dessus, et `didem-13` ⑦ MESURE sa limite :
    //  « sans clef d'emetteur, deux saisies font encore 8 heures ». Les deux
    //  ecrans de la maison frappent bien leur clef, mais la porte est publique
    //  et la paie ne peut pas dependre de la politesse de l'appelant.
    //
    //  POURQUOI SEULEMENT QUAND IL N'Y A PAS DE CLEF, et c'est le point :
    //  `didem-13` ⑥ exige l'inverse pour un appelant qui en frappe une —
    //  « un homme peut faire deux creneaux de bureau le meme jour …
    //  deux envois = deux clefs = deux lignes » — et il le mesure avec un
    //  contenu IDENTIQUE (meme 08:00-12:00, meme notiz, deux clefs). Une
    //  garde de contenu posee sur TOUS les appelants refuserait donc une
    //  saisie LEGITIME et casserait cette garantie-la. Quand l'emetteur
    //  frappe sa clef, il prend l'identite du geste a sa charge : deux clefs
    //  valent deux gestes, et on ne le contredit pas. Quand il n'en frappe
    //  aucune, il ne nous donne RIEN pour reconnaitre son geste : le seul
    //  indice qui reste est le contenu, dans une fenetre courte.
    //
    //  EGALITE DE CONTENU, ENTIERE : meme homme, meme jour, memes heures
    //  nettes, memes bornes, meme notiz, meme source. Un seul champ qui
    //  differe est une saisie differente et passe. La fenetre est d'UNE
    //  MINUTE, comparee sur des INSTANTS absolus (`Date.parse`), donc le
    //  verdict ne depend d'aucun fuseau. Une ligne jetee a la corbeille ne
    //  bloque rien : la ressaisir est une decision, pas un rejeu.
    //  Et comme la garde du dessus, elle REND la ligne deja ecrite — sans
    //  erreur a l'appelant, sans seconde ligne, sans seconde trace.
    // ============================================================
    if (!ruf) {
      const jetztMs = Date.parse(ein.ts);
      const wie = (x) => String(x == null ? "" : x).trim();
      const gleicherInhalt = Number.isFinite(jetztMs) && alt.find((e) => {
        if (!e || e.geloescht) return false;
        if (e.clientRequestId) return false;
        const dann = Date.parse(e.ts);
        if (!Number.isFinite(dann) || Math.abs(jetztMs - dann) > 60000) return false;
        return e.maId === maId && e.datum === datum
          && +e.stunden === net
          && wie(e.von) === wie(von) && wie(e.bis) === wie(bis)
          && wie(e.notiz) === wie(notiz)
          && (e.quelle == null ? null : e.quelle) === (quelle == null ? null : quelle);
      });
      if (gleicherInhalt) return gleicherInhalt;
    }
    bueroUeberlappungGrenze(alt, ein); await sSet(BUERO_KEY, [...alt, ein]);   // P1 P23 (W1D.1, lohn:buero_ueberlappung_server AUS) : keine Überschneidung am selben Tag (Server : P08)
    await logEreignis({ domaene: "lohn", aktion: "buero_erfasst", akteur: ein.akteur,
      ref: `${maId}|${datum}`, details: { stunden: net, notiz } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return ein;
  },

  /** La suppression = la CORBEILLE. Le motif est exigé : jeter des heures
   *  payables est une décision, pas un geste. La ligne reste entière dans le
   *  magasin, marquée `geloescht` — `liste()` ne la rend plus, la paie ne la
   *  compte plus, `wiederherstellen` la ramène telle qu'elle était. */
  async loeschen(id, akteur, grund = "", rolle = null, schreibRechte = null) {
    const alt = await _roh.alle();
    const weg = alt.find((x) => x.id === id);
    if (!weg) return false;
    if (weg.geloescht) return false;
    if (rolle !== null && !darfSchreiben("buero", rolle, schreibRechte))
      throw new Error(`${tt("Nur")} ${schreibRollen("buero", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen Büro-Stunden erfassen")}`);
    await wennOffen(String(weg.datum).slice(0, 7)); if (weg.geprueft) await freigabeTuer(weg);   // c-lohn1 : jeter des heures VALIDÉES bouge le chiffre libéré
    // 23.09.2026 (Gate Sweep ⑤) — LE MOTIF PROMIS ÉTAIT FACULTATIF. L'en-tête
    // de cette porte l'écrit (« Le motif est exigé »), l'écran le demande
    // (BueroTab, `eingabe … pflicht`) — et la porte acceptait un appel sans
    // lui : des heures payables partaient à la corbeille avec `loeschGrund:
    // null`, et la paie du bureau perdait une ligne sans que personne puisse
    // dire pourquoi. Le refus vient APRÈS celui du mois clos : les refus déjà
    // mesurés gardent leur phrase (le verrou nomme toujours sa cause).
    if (!String(grund || "").trim()) throw new Error(tt("Grund ist Pflicht"));
    const jetzt = new Date().toISOString();
    const neu = { ...weg, geloescht: true, deletedAt: jetzt,
      geloeschtVon: akteur || "Lohnbüro", loeschGrund: String(grund || "").trim() || null };
    await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x))); if (weg.quelle === "ausnahme") await import("./bueroUrlaubHalbtag.js").then((m) => m.halbtagZurueck({ maId: weg.maId, datum: weg.datum, akteur: neu.geloeschtVon, grund: neu.loeschGrund }));   // fix congés ② (verwaltung:urlaub_saisie_fest, EIN) : la demi-journée d'Urlaub de ce jour revient au compte (0,5) ; AUS = rien
    await logEreignis({ domaene: "lohn", aktion: "buero_geloescht", akteur: neu.geloeschtVon,
      ref: `${weg.maId}|${weg.datum}`, vorher: weg.geprueft ? "geprueft" : "offen",
      nachher: "geloescht", grund: neu.loeschGrund || undefined,
      details: { stunden: weg.stunden } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return true;
  },

  /** Le retour de la corbeille — la ligne reprend sa place, avec son haken si
   *  elle en avait un : on ne re-valide pas ce qui l'était déjà. */
  async wiederherstellen(id, akteur, rolle = null, schreibRechte = null) {
    if (rolle !== null && !darfSchreiben("buero", rolle, schreibRechte))
      throw new Error(`${tt("Nur")} ${schreibRollen("buero", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen Büro-Stunden erfassen")}`);
    const alt = await _roh.alle();
    const e = alt.find((x) => x.id === id);
    if (!e) throw new Error("Eintrag nicht gefunden");
    if (!e.geloescht) throw new Error(tt("Dieser Eintrag ist nicht im Papierkorb"));
    await wennOffen(String(e.datum).slice(0, 7)); if (e.geprueft) await freigabeTuer(e);   // c-lohn1 : la ligne revient AVEC son haken — ses heures rentrent dans le chiffre libéré
    const neu = { ...e, geloescht: false, deletedAt: null,
      wiederhergestelltVon: akteur || "Lohnbüro", wiederhergestelltAm: new Date().toISOString() };
    bueroUeberlappungGrenze(alt, neu); await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x)));   // P1 P23 : auch das Zurückholen
    await logEreignis({ domaene: "lohn", aktion: "buero_wiederhergestellt",
      akteur: neu.wiederhergestelltVon, ref: `${e.maId}|${e.datum}`,
      vorher: "geloescht", nachher: e.geprueft ? "geprueft" : "offen",
      details: { stunden: e.stunden } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : UNE HEURE DE BUREAU SE CORRIGE
  //  (audit ENTSCHEIDUNGEN, ligne 87 : « champ non corrigeable »).
  //
  //  Le Bloc 15 promet au Lohn-Manager de « SAISIR, CORRIGER et VALIDER »
  //  — l'en-tête de ce fichier l'écrit mot pour mot. Or aucune porte ne
  //  corrigeait : `eintragen` ajoute, `pruefen` valide, `loeschen` jetait.
  //  Corriger 7,50 h en 5,00 h exigeait de DÉTRUIRE la ligne et de la
  //  ressaisir — l'auteur d'origine, son heure et sa note partaient avec, et
  //  le Verlauf n'a jamais su qu'un chiffre avait bougé, seulement qu'une
  //  ligne avait disparu et qu'une autre était née.
  //
  //  Ici, la ligne SURVIT et le Verlauf porte le chiffre AVANT et le chiffre
  //  APRÈS (n°158). Le motif est obligatoire — on ne change pas le nombre
  //  d'heures payées de quelqu'un sans dire pourquoi. Une correction retire
  //  le haken : ce qui a été validé n'était pas ce chiffre-là, la validation
  //  ne peut pas se transporter sur une valeur qu'on n'a pas vue.
  // ============================================================
  async bearbeiten({ id, stunden = null, von = null, bis = null, datum = null,
    notiz = null, grund, akteur, rolle = null, schreibRechte = null }) {
    if (!rolle) throw new Error(tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt"));
    if (!darfSchreiben("buero", rolle, schreibRechte))
      throw new Error(`${tt("Nur")} ${schreibRollen("buero", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen Büro-Stunden erfassen")}`);
    if (!grund || !String(grund).trim()) throw new Error(tt("Grund ist Pflicht"));
    const alt = await _roh.alle();
    const e = alt.find((x) => x.id === id && !x.geloescht);
    if (!e) throw new Error("Eintrag nicht gefunden");
    // LE VERROU DES DEUX MOIS. Déplacer une écriture, c'est écrire dans son
    // mois d'arrivée AUTANT que dans son mois de départ : les deux doivent
    // être ouverts, sinon un mois clos se ferait modifier par la bande.
    const neuDatum = datum != null && String(datum).trim() ? String(datum).trim() : e.datum;
    // BUGS-947 · S161-7 — UNE DATE ILLISIBLE PASSAIT LES DEUX VERROUS ET
    // SORTAIT LA LIGNE DE TOUS LES MOIS. `neuDatum` n'était que `trim()` :
    // « 1.2.26 » donne le mois « 1.2.26 », que `wennOffen` ne reconnaît pas
    // (aucun enregistrement de clôture à ce nom) et que `freigabeSperre`
    // ignore. Les deux gardes répondaient donc OUI, la ligne était écrite…
    // et plus aucun mois ne la trouvait : ses heures disparaître de la paie
    // sans un mot. Une date se nomme comme la maison la nomme.
    if (!bueroEchtesDatum(neuDatum))   // L05 (M1.ba-03b) : « 2026-13-05 » passait la forme et sortait la ligne de tous les mois
      throw new Error(tt("Datum ungültig"));
    await wennOffen(String(e.datum).slice(0, 7));
    if (String(neuDatum).slice(0, 7) !== String(e.datum).slice(0, 7))
      await wennOffen(String(neuDatum).slice(0, 7));
    // 04.09.2026 — MÊME VERROU, LES DEUX MOIS (S24/S40) : corriger une heure
    // déjà libérée, ou en faire atterrir une dans un mois libéré, revient au
    // même — le chiffre annoncé au salarié cesserait d'être vrai.
    for (const m of new Set([String(e.datum).slice(0, 7), String(neuDatum).slice(0, 7)])) {
      const sperre = await lohnRepository.freigabeSperre({ monat: m, mitarbeiterId: e.maId });
      if (sperre) throw new Error(sperre);
    }
    const neuVon = von != null ? von : e.von;
    const neuBis = bis != null ? bis : e.bis; if (lohnEntscheidAn(LOHN_ENTSCHEIDE_SCHALTER.beginnEnde) && bueroBeginnGleichEnde({ von: neuVon, bis: neuBis })) throw new Error(bueroKeineStundenText({ von: neuVon, bis: neuBis }));   // 11.11.2026 · ENTSCHEID (G), Schalter AUS = wie heute : keine Korrektur hinterlässt Beginn = Ende
    const uhr = (x) => String(x || ""), uhrGeaendert = !!(uhr(neuVon) && uhr(neuBis)) && ((von != null && uhr(von) !== uhr(e.von)) || (bis != null && uhr(bis) !== uhr(e.bis))), stundenGetippt = stunden != null && stunden !== "" && !((await korrekturUhrAn()) && +stunden === +e.stunden && uhrGeaendert); const net = stundenGetippt   /* P052-1 (interrupteur lohn:buero_korrektur_uhr, AUS) : l'écran préremplit « Std. » avec l'ancien chiffre ; quand seul l'horaire change, ce chiffre recopié ne prime plus — les heures suivent l'horaire ; une Std. TAPÉE (différente de l'ancienne) reste prioritaire */
      ? Math.max(0, +stunden || 0)
      : (von != null || bis != null)
        ? Math.round((netMinutes(neuVon, neuBis, algoOktAn() ? (neuDatum || null) : undefined) / 60) * 100) / 100   // P1 P21 (AUS) : der Tag der Korrektur
        : (+e.stunden || 0);
    if (!(net > 0)) throw new Error(bueroKeineStundenText({ von: neuVon, bis: neuBis, stunden: stundenGetippt ? stunden : null })); bueroStundenGrenze(net);   // 11.11 : Beginn = Ende genannt · W1-d (16-H1) : dieselbe Grenze bei der Korrektur
    const jetzt = new Date().toISOString();
    const neu = { ...e, datum: neuDatum, von: neuVon, bis: neuBis, stunden: net,
      notiz: notiz != null ? notiz : e.notiz,
      // Une correction retire le haken : la validation portait sur l'ancien
      // chiffre. Ce qui a eu lieu reste NOMMÉ à côté, jamais effacé en douce.
      geprueft: null,
      korrigiert: { von: akteur || "Lohnbüro", ts: jetzt, grund: String(grund).trim(),
        warStunden: +e.stunden || 0, warDatum: e.datum,
        warGeprueftVon: (e.geprueft && e.geprueft.von) || null } };
    bueroUeberlappungGrenze(alt, neu); await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x)));   // P1 P23 : auch die Korrektur
    await logEreignis({ domaene: "lohn", aktion: "buero_bearbeitet", akteur: neu.korrigiert.von,
      ref: `${e.maId}|${e.datum}`,
      vorher: `${anzeigeTag(e.datum)} · ${e.stunden} h`, nachher: `${anzeigeTag(neu.datum)} · ${neu.stunden} h`,
      grund: neu.korrigiert.grund,
      details: { warStunden: neu.korrigiert.warStunden, stunden: net,
        warGeprueftVon: neu.korrigiert.warGeprueftVon } });
    // C'est SA paie de bureau qui change de chiffre : il l'apprend.
    try {
      if (e.maId) await notificationsRepository.sende({
        an: "ma:" + e.maId, typ: "buero_pruefung", prioritaet: "wichtig",
        id: `buero-bearbeitet:${e.id}:${jetzt}`,
        titel: tt("Büro-Stunden korrigiert"),
        text: `${textTag(e.datum)} · ${fh(e.stunden)} h → ${textTag(neu.datum)} · ${fh(net)} h — ${neu.korrigiert.grund}`,
        // BUGS-947 · R1-4 — `view: "lohn"` N'EXISTE PAS POUR UN SALARIÉ. Cette
        // cloche part à `ma:<id>` : l'application du Mitarbeiter n'a pas de vue
        // Lohn, et le lien ne menait nulle part. Les deux cloches voisines de
        // ce même fichier (`pruefen`, `monatPruefen`) visent déjà
        // `tab: "stunden"`, « l'onglet que l'application Mitarbeiter connaît » :
        // on vise le même, puisqu'il s'agit des mêmes heures.
        ziel: { tab: "stunden" } });
    } catch (err) { console.warn("[buero]", err); }
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- Bloc 15 : « saisir, corriger, VALIDER les heures » ----------
  /** La validation du Lohn-Managers — seules les heures VALIDÉES font foi. */
  async pruefen(id, akteur, rolle = null, schreibRechte = null) {
    // Même défaut, même réparation que `eintragen` : lire `alle()` pour que
    // la corbeille traverse l'écriture, et garder EXPLICITEMENT la question
    // que `liste()` posait en silence (une ligne jetée ne se valide pas) —
    // le même garde-fou que `bearbeiten` porte déjà (`!x.geloescht`).
    const alt = await _roh.alle();
    const e = alt.find((x) => x.id === id && !x.geloescht);
    if (!e) throw new Error("Eintrag nicht gefunden");
    // BUGS-947 · S161-8 — LA VALIDATION N'AVAIT QU'UN SEUL DES TROIS VERROUS.
    // Elle est le geste qui FAIT COMPTER ces heures pour la paie (« seules
    // les heures VALIDÉES font foi », Bloc 15) : c'est de l'argent. Elle ne
    // demandait que `wennOffen` — le mois clos —, là où `bearbeiten`, sa
    // voisine, en demande TROIS : le profil, le mois clos et la Freigabe.
    //
    //  ① LE PROFIL, selon l'idiome déjà écrit dans ce fichier
    //    (`loeschen` l.269, `wiederherstellen` l.295) : facultatif, et quand
    //    l'écran le nomme, il tranche. Quinze appelants de la maison passent
    //    encore `(id, akteur)` ; une garde inconditionnelle les refuserait
    //    tous et ne dirait rien de vrai sur eux.
    //  ② LA FREIGABE : une fois la paie de cet homme LIBÉRÉE sur ce mois, le
    //    chiffre annoncé au salarié ne bouge plus — et valider des heures
    //    jusque-là non validées les fait entrer dans ce chiffre. Même
    //    autorité unique que partout ailleurs (`lohnRepository.freigabeSperre`),
    //    jamais une règle rejouée ici.
    if (rolle !== null && !darfSchreiben("buero", rolle, schreibRechte))
      throw new Error(`${tt("Nur")} ${schreibRollen("buero", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen Büro-Stunden erfassen")}`);
    await wennOffen(String(e.datum).slice(0, 7));
    const sperre = await lohnRepository.freigabeSperre({
      monat: String(e.datum).slice(0, 7), mitarbeiterId: e.maId });
    if (sperre) throw new Error(sperre); const vierAugen = vierAugenFehler(e, akteur); if (vierAugen) throw new Error(vierAugen);   // QCM B6 : quatre yeux obligatoires (après profil, mois clos et Freigabe : leurs refus gardent leur mot)
    const neu = { ...e, geprueft: { von: akteur || "Lohnbüro", ts: new Date().toISOString() } };
    await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await logEreignis({ domaene: "lohn", aktion: "buero_geprueft", akteur: neu.geprueft.von,
      ref: `${e.maId}|${e.datum}`, details: { stunden: e.stunden } });
    // 23.09.2026 (Gate Sweep ⑩) — LA VALIDATION SE TAISAIT, SA REPRISE SONNAIT.
    // `pruefungAufheben` prévient l'homme que ses heures cessent de faire foi ;
    // le geste inverse, qui les FAIT compter pour sa paie, ne lui disait rien.
    // Même adresse que la reprise, mais SON type (`buero_geprueft`, comme sa
    // ligne de Verlauf) : la reprise garde le sien, et qui compte les avis
    // « validation retirée » ne compte pas les validations. `id` déterministe :
    // revalider la même ligne ne sonne pas deux fois. Cible `tab: "stunden"` —
    // l'onglet que l'application Mitarbeiter connaît (les cloches `ma:` de la
    // Freigabe visent le même) ; la cloche ne peut pas défaire la validation.
    try {
      if (e.maId) await notificationsRepository.sende({
        an: "ma:" + e.maId, typ: "buero_geprueft", prioritaet: "normal",
        id: `buero-geprueft:${e.id}`,
        titel: tt("Bürostunden geprüft"),
        text: `${textTag(e.datum)} · ${fh(e.stunden)} h`,
        ziel: { tab: "stunden" } });
    } catch (err) { console.warn("[buero]", err); }
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  /** Tout le mois d'un coup — chaque écriture non validée reçoit son haken. */
  async monatPruefen(monat, akteur) {
    await wennOffen(monat);
    // Même défaut, même réparation : `alle()` porte la corbeille jusqu'à la
    // réécriture ; le `if` ci-dessous ajoute `e.geloescht ||` pour garder
    // EXPLICITE ce que `liste()` excluait en silence (une ligne jetée ne se
    // valide pas en lot plus qu'à l'unité).
    const alt = await _roh.alle();
    const wer = akteur || "Lohnbüro"; const frei = (await freigabeTuerenAn()) ? await lohnRepository.freigaben() : {}; const libere = (e) => { const f = frei[freigabeSchluessel(monat, e.maId)]; return !!(f && f.status === FREIGEGEBEN); };   // c-lohn1 : l'homme dont la paie est LIBÉRÉE sur ce mois garde ses lignes ouvertes, comme `pruefen` les refuse — UNE lecture des Freigaben pour tout le lot ; interrupteur AUS : `frei` reste vide
    let n = 0;
    // Les heures validées PAR HOMME, pour lui dire ce qui compte désormais.
    const je = {};
    const neu = alt.map((e) => {
      if (e.geloescht || String(e.datum || "").slice(0, 7) !== monat || e.geprueft || vierAugenFehler(e, wer) || libere(e)) return e;   // QCM B6 : ses propres lignes restent ouvertes pour un second
      n++;
      if (e.maId) je[e.maId] = Math.round(((je[e.maId] || 0) + (+e.stunden || 0)) * 100) / 100;
      return { ...e, geprueft: { von: wer, ts: new Date().toISOString() } };
    });
    if (n) {
      await sSet(BUERO_KEY, neu);
      await logEreignis({ domaene: "lohn", aktion: "buero_monat_geprueft", akteur: wer,
        ref: monat, details: { eintraege: n } });
      // 23.09.2026 (Gate Sweep ⑩) — LE MOIS VALIDÉ D'UN COUP NE PRÉVENAIT
      // PERSONNE. Chaque homme dont une heure vient de passer au vert
      // l'apprend, une cloche par homme et par mois (`id` déterministe : un
      // second passage qui valide une ligne ajoutée entre-temps remplace
      // l'avis au lieu de l'empiler). Même type que `pruefen` ; la cloche ne
      // peut pas défaire la validation.
      for (const [maId, stunden] of Object.entries(je)) {
        try {
          await notificationsRepository.sende({
            an: "ma:" + maId, typ: "buero_geprueft", prioritaet: "normal",
            id: `buero-monat-geprueft:${monat}:${maId}`,
            titel: `${tt("Büromonat geprüft")} — ${monat}`,
            text: `${monat} · ${fh(stunden)} h`,
            ziel: { tab: "stunden" } });
        } catch (err) { console.warn("[buero]", err); }
      }
      try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    }
    return n;
  },

  // ============================================================
  //  04.09.2026 — PROPRIETAIRE TRANCHE : « LES HEURES QUI FONT FOI » SE REPRENNENT.
  //
  //  CE QUI ÉTAIT MESURÉ (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, ligne 86) :
  //  `pruefen` (plus haut) pose le haken vert, et l'en-tête de ce fichier le
  //  dit — « seules les heures VALIDÉES font foi ». Une fois posé, l'écran
  //  n'offrait plus qu'une chip verte (`BueroTab.jsx:466-473`) : ni bouton, ni
  //  porte, aucune méthode de ce dépôt ne retirait un haken. Une validation
  //  d'un clic sur la mauvaise ligne — 7,50 h au lieu de 5,00 h — devenait la
  //  vérité de la paie du bureau, et le seul recours était de SUPPRIMER
  //  l'écriture puis de la ressaisir : l'auteur d'origine, son heure et sa
  //  note disparaissaient avec elle.
  //
  //  LA REPRISE NE DÉTRUIT RIEN : le haken part, `gepruefetZurueck` NOMME qui
  //  l'a retiré, quand et pourquoi. L'écriture, elle, ne bouge pas d'un
  //  centime — c'est la validation qui se reprend, pas les heures.
  //  Rôle habilité (domaine « buero », la matrice de Q25), motif obligatoire,
  //  verrou du mois clos par `wennOffen` — le même que les cinq écritures
  //  voisines — trace n°158, et la cloche au Mitarbeiter dont les heures
  //  cessent de faire foi : c'est sa paie, il l'apprend.
  // ============================================================
  async pruefungAufheben(id, grund, akteur, rolle = null, schreibRechte = null) {
    if (!rolle) throw new Error(tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt"));
    if (!darfSchreiben("buero", rolle, schreibRechte))
      throw new Error(`${tt("Nur")} ${schreibRollen("buero", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("dürfen Büro-Stunden erfassen")}`);
    if (!grund || !String(grund).trim()) throw new Error(tt("Grund ist Pflicht"));
    // Même défaut, même réparation : `alle()` porte la corbeille jusqu'à la
    // réécriture, et `!x.geloescht` garde EXPLICITE ce que `liste()` excluait
    // en silence — une ligne jetée n'a pas de validation à reprendre.
    const alt = await _roh.alle();
    const e = alt.find((x) => x.id === id && !x.geloescht);
    if (!e) throw new Error("Eintrag nicht gefunden");
    if (!e.geprueft) throw new Error(tt("Dieser Eintrag ist nicht geprüft"));
    await wennOffen(String(e.datum).slice(0, 7)); await freigabeTuer(e);   // c-lohn1 : reprendre la validation retire des heures du chiffre libéré
    const jetzt = new Date().toISOString();
    const neu = { ...e, geprueft: null,
      gepruefetZurueck: { von: akteur || "Lohnbüro", ts: jetzt, grund: String(grund).trim(),
        warVon: (e.geprueft && e.geprueft.von) || null, warTs: (e.geprueft && e.geprueft.ts) || null } };
    await sSet(BUERO_KEY, alt.map((x) => (x.id === id ? neu : x)));
    await logEreignis({ domaene: "lohn", aktion: "buero_pruefung_aufgehoben",
      akteur: neu.gepruefetZurueck.von, ref: `${e.maId}|${e.datum}`,
      vorher: "geprueft", nachher: "offen", grund: neu.gepruefetZurueck.grund,
      details: { stunden: e.stunden, warVon: neu.gepruefetZurueck.warVon } });
    // `id` déterministe : reprendre deux fois la même ligne ne fait pas sonner
    // deux cloches (notifications/repository.js:270).
    try {
      if (e.maId) await notificationsRepository.sende({
        an: "ma:" + e.maId, typ: "buero_pruefung", prioritaet: "wichtig",
        id: `buero-pruefung-aufgehoben:${e.id}`,
        titel: tt("Entscheidung zurückgenommen") + " — " + tt("Büro-Stunden"),
        text: `${textTag(e.datum)} · ${fh(e.stunden)} h — ${neu.gepruefetZurueck.grund}`,
        ziel: { tab: "stunden" } });   // R1-4 : même correction, mêmes heures
    } catch (err) { console.warn("[buero]", err); }
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  // ---------- Bloc 15 : les Konditionen du Bürolohns ----------
  async konfigListe() {
    const k = await sGet(BUERO_KONFIG_KEY, {});
    return k && typeof k === "object" ? k : {};
  },

  /** Fixgehalt, Soll-Stunden (Tag/Woche/Monat), Modus — par Mitarbeiter,
   *  saisi par le Lohnmanager, tracé. */
  // 03.09.2026 (R05, vague de rejeu) — LA SEULE PORTE DU BÜRO QUI PASSAIT
  // PAR-DESSUS LE VERROU. Les cinq autres écritures de ce dépôt demandent
  // `wennOffen` avant d'écrire (`eintragen` l.105, `loeschen` l.123,
  // `pruefen` l.137, `monatPruefen` l.148) ; `konditionSetzen` — qui pose le
  // FIXGEHALT, c'est-à-dire le montant même du Bürolohn — n'a jamais demandé
  // à personne. Or `bueroLohnMonat` fait ÉCRASER le calcul horaire par le
  // Fixgehalt (l.363-369) : poser `{modus:"fix", fixgehalt: 2400}` sur un mois
  // clos change la ventilation que l'écran du mois clos présente, sans qu'une
  // seule ligne de refus existe. Le dossier R5 (IV) l'écrit : « aucune porte
  // ne passe par dessus » le verrou.
  // QUEL MOIS ? Celui où la condition prend effet. L'appelant qui sait le
  // nommer le nomme (l'écran a son sélecteur) ; à défaut, c'est le mois
  // COURANT — une condition posée aujourd'hui vaut pour aujourd'hui. On ne
  // ferme rien de plus : les mois passés déjà clos gardent leur PHOTO
  // (K-1675), c'est le mois vivant qu'on protège.
  // @rueckweg konditionEntfernen — 24.09.2026 (VT2609, BE|lohn|
  // lohn-buero-konditionen) : la clé posée ici ne restait pour toujours
  // que faute d'une porte pour la retirer (Gate Sweep, RÜCKWEG).
  async konditionSetzen(maId, patch, akteur, monat = null, { nebenweg = false } = {}) {
    if (!maId) throw new Error("Mitarbeiter ist Pflicht");
    const m = String(monat || "").trim() || laufenderMonat();
    await wennOffen(m);
    const alt = await _roh.konfigListe();
    const vorher = alt[maId] || null;
    const { neu, stand } = konditionStand(vorher, patch, { von: akteur || "Lohnbüro", ts: new Date().toISOString() }, m);   // L04 et P7-LOHN : bueroDatiert.js
    await sSet(BUERO_KONFIG_KEY, { ...alt, [maId]: stand });
    const journal = () => logEreignis({ domaene: "lohn", aktion: "buero_kondition", akteur: neu.von,
      ref: maId, vorher: vorher ? JSON.stringify({ modus: vorher.modus, fixgehalt: vorher.fixgehalt }) : null,
      nachher: JSON.stringify({ modus: neu.modus, fixgehalt: neu.fixgehalt }),
      details: { stundenTag: neu.stundenTag, stundenWoche: neu.stundenWoche, stundenMonat: neu.stundenMonat } });
    // K3-FIX-BUERO (d) : im Büro-Personal-Pfad ist das Journal ein Nebenweg (abgeschickt, nicht abgewartet) ; sonst wie bisher.
    if (nebenweg) { try { Promise.resolve(journal()).catch((e) => console.warn("[büro-nebenweg]", e)); } catch (e) { console.warn("[büro-nebenweg]", e); } } else await journal();
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return neu;
  },

  // ============================================================
  //  24.09.2026 — LA PORTE QUE `konditionSetzen` N'A JAMAIS EUE (VT2609,
  //  BE|lohn|lohn-buero-konditionen). `konditionSetzen` ne fait que fusionner
  //  un patch dans `state:bueroKonfig` : posée sur un homme qui n'en portait
  //  aucune, la clé y reste pour toujours — rien dans ce dépôt ne la retire
  //  (le ⚙ devant son nom et la ligne « Zuletzt gesetzt » ne partent jamais).
  //  Même verrou, même trace que les six écritures voisines de ce fichier :
  //  `wennOffen` avant d'écrire, motif obligatoire (même garde que
  //  `pruefungAufheben`), journal, cache invalidé. QUEL MOIS ? Celui où la
  //  condition cesse de valoir — comme pour `konditionSetzen`, le mois
  //  COURANT à défaut d'un mois nommé.
  //
  //  LE DROIT SE LIT COMME CELUI DE `konditionSetzen` : ni l'une ni l'autre
  //  ne reçoit de `rolle`/`schreibRechte` en argument — les deux s'en
  //  remettent à la garde de session posée sur TOUT ce dépôt (`wache:
  //  torWache("buero")`, plus bas dans ce fichier), qui refuse déjà tout
  //  profil hors du domaine « buero » avant que ce corps ne s'exécute.
  //  Ajouter ici un second contrôle, différent de celui du frère qu'elle
  //  défait, ferait diverger deux portes qui posent la MÊME matière.
  // ============================================================
  async konditionEntfernen(maId, akteur, grund, monat = null) {
    if (!maId) throw new Error("Mitarbeiter ist Pflicht");
    if (!grund || !String(grund).trim()) throw new Error(tt("Grund ist Pflicht"));
    const m = String(monat || "").trim() || laufenderMonat();
    await wennOffen(m);
    const alt = await _roh.konfigListe();
    const vorher = alt[maId] || null;
    if (!vorher) throw new Error("Keine Kondition vorhanden");
    const neu = { ...alt }, rest = konditionOhneAb(vorher, m, { von: akteur || "Lohnbüro", ts: new Date().toISOString() });   // P7-LOHN
    if (rest) neu[maId] = rest; else delete neu[maId];
    await sSet(BUERO_KONFIG_KEY, neu);
    await logEreignis({ domaene: "lohn", aktion: "buero_kondition_entfernt", akteur: akteur || "Lohnbüro",
      ref: maId, grund: String(grund).trim(),
      vorher: JSON.stringify({ modus: vorher.modus, fixgehalt: vorher.fixgehalt }), nachher: null });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return true;
  },

  // ---------- Bloc 15 : « clôturer le mois » ----------
  async abschluesse() {
    const a = await sGet(BUERO_ABSCHLUSS_KEY, {});
    return a && typeof a === "object" ? a : {};
  },

  async monatSchliessen(monat, akteur, rolle = null, schreibRechte = null) {
    const rf = rolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const mf = monatFehler(monat);
    if (mf) throw new Error(mf);
    const alt = await _roh.abschluesse();
    const vorher = alt[monat];
    if (monatGeschlossen(vorher)) throw new Error(`${tt("Büro-Monat")} ${monat} ${tt("ist bereits geschlossen.")}`);
    // 03.09.2026 (rejeu buero-foto) — ON NE FIGE PAS CE QU'ON N'A PAS LU.
    //
    // Depuis K-1675 cette porte GRAVE ce qu'elle lit. Or une lecture tombée
    // (401, hors ligne) ne remonte aucune erreur : `sGet` rend le repli
    // (storage.js:162-169), donc `liste()` rend `[]` en silence sur une page
    // fraîche. La photo se prenait alors sur un vide et le figeait en
    // `{mitarbeiter: 0, betrag: 0, unlesbar: 0}` — un zéro AFFIRMATIF, gravé
    // dans un mois clos, avec sa ligne de Verlauf. La règle n°240/n°392 ne
    // pouvait pas l'attraper : elle juge un BARÈME illisible, pas une liste
    // d'heures qui n'est jamais arrivée (vide et absente sont le même objet).
    //
    // LA RÈGLE N'EST PAS NEUVE — elle était dans l'ÉCRAN. BueroTab.jsx:522
    // n'offre « Monat schließen » que sous `!!eintraege.length`. C'est la même
    // famille que Q14 et R05/A1, déjà corrigée deux fois au-dessus pour le
    // DROIT de ce verrou : la règle existait, elle était juste, et la porte ne
    // la portait pas. On la descend ici. L'usage réel ne perd rien (le bouton
    // n'était pas offert), et une source non lue ne fige plus rien.
    //
    // ON JUGE LA SOURCE, PAS LA FOI : un mois dont aucune heure n'est validée
    // se ferme à 0,00 € — c'est le Bloc 15 — tant qu'il a des écritures.
    //
    // ET LE GARDE NE VAUT QUE LÀ OÙ LE DANGER EXISTE : en mode TEAM hors
    // démo. C'est le seul chemin où `sGet` peut substituer un vide à une
    // lecture qui n'a pas eu lieu (storage.js:162-169). En local comme en
    // démo, la lecture ne passe par aucun réseau (storage.js:154, :170) : une
    // liste vide y est une liste vraiment vide, et refuser de fermer un mois
    // sans écriture n'y protégerait de rien tout en cassant un contrat déjà
    // posé — les bancs du verrou (R05/A1, R05/A3) ferment des mois nus pour
    // éprouver la pose, la levée et le droit, et ils ont raison de le faire.
    const eintraege = await _roh.liste();
    if (!DEMO && istTeamModus()
      && !eintraege.some((e) => String(e.datum || "").slice(0, 7) === monat)) {
      throw new Error(`${tt("Büro-Monat")} ${monat} ${tt("hat keine Einträge — nichts zu schließen.")}`);
    } const offenBeimAbschluss = bueroOffeneEintraege(eintraege, monat).length;   // r35 W3 : ce qui reste non jugé s'écrit au verrou (voir bueroOffeneEintraege, fin du fichier)
    // 03.09.2026 (K-1675) : LE VERROU FIGE UNE VALEUR, PAS UN DRAPEAU. La
    // photo se prend ICI, au moment de fermer, avec le calcul FOI du bureau
    // (`bueroLohnMonat` — heures validées, Fixgehalt le cas échéant). Elle est
    // prise avant l'écriture de la clé : si la lecture du barème échoue, rien
    // n'est fermé, et on ne fige pas un mois à moitié.
    const sd = verschmelzen(await sGet(STAMMDATEN_KEY, null),
      await sGet(LOHNSAETZE_KEY, null)) || {};
    // La liste lue au-dessus sert AUSSI à la photo : une seule lecture, donc
    // aucune fenêtre entre ce qu'on a vérifié et ce qu'on grave.
    const bk = await _roh.konfigListe(); const foto = bueroSchnappschuss(
      bueroLohnMonat(eintraege, sd, monat, bk, await bueroKategorienGelesen(eintraege, sd, monat, bk)), sd, monat);   // F0 (R354) : die Photo trägt die bezahlten Abwesenheiten wie der Schirm
    const jetzt = new Date().toISOString();
    const rec = {
      // La clé garde son histoire d'une pose à l'autre : rouvrir n'efface pas
      // ce qui a eu lieu (même doctrine qu'abschluss/repository.js).
      ...(vorher || {}),
      monat, status: "geschlossen",
      von: akteur || "Lohnbüro", ts: jetzt,
      // La photo de CETTE pose remplace celle d'avant : un mois rouvert puis
      // refermé se photographie à nouveau, sinon la « valeur figée » serait
      // celle d'un mois qu'on a justement rouvert pour le corriger.
      schnappschuss: foto,
      verlauf: [...((vorher && vorher.verlauf) || []),
        { aktion: "geschlossen", akteur: akteur || "Lohnbüro", ts: jetzt, ...(offenBeimAbschluss ? { offen: offenBeimAbschluss } : {}) }], ...(offenBeimAbschluss ? { offenBeimAbschluss } : {}),
    };
    if (!offenBeimAbschluss) delete rec.offenBeimAbschluss; await sSet(BUERO_ABSCHLUSS_KEY, { ...alt, [monat]: rec });   // r35 W3 : une pose propre n'hérite pas du compte d'avant
    // n°158 : la décision part au Verlauf AVEC ce qu'elle fige — un montant
    // gelé sans trace de sa valeur n'est pas vérifiable six mois plus tard.
    await logEreignis({ domaene: "lohn", aktion: "buero_monat_geschlossen", akteur: rec.von, ref: monat,
      nachher: JSON.stringify({ personen: foto.lohn.mitarbeiter, stunden: foto.lohn.stunden, betrag: foto.lohn.betrag }),
      details: { personen: foto.lohn.mitarbeiter, stunden: foto.lohn.stunden,
        betrag: foto.lohn.betrag, unlesbar: foto.lohn.unlesbar, ...(offenBeimAbschluss ? { offen: offenBeimAbschluss } : {}) } });
    // ============================================================
    //  05.09.2026 (16 h) · DÉCISION 29 — LA CLÔTURE DU BUREAU A SA CLOCHE.
    //
    //  « Deux cloches séparées : une à la clôture chantier, une à la clôture
    //  Büro, chacune avec son compte. Aucune fusion, aucun geste lié. »
    //
    //  MÊME FORME que la cloche du chantier (abschluss/repository.js, décision
    //  10) — mêmes destinataires nommés par Proprietaire, même texte
    //  (`abschlussMeldungText`), même règle : le compte non lu se TAIT, il ne
    //  dit pas zéro. Et MÊME COMPTEUR, à un canal près : ici les fichiers du
    //  BUREAU, là ceux du chantier.
    //
    //  AUCUN GESTE LIÉ : fermer le mois du bureau ne ferme pas le mois du
    //  chantier et ne touche pas son avis. C'est pourquoi l'identifiant porte
    //  son canal en toutes lettres — les deux cloches d'un même mois vivent
    //  côte à côte, et un rejeu de CE geste-ci remplace CET avis-ci, jamais
    //  l'autre.
    //
    //  ET ELLE NE PEUT PAS RETENIR LA CLÔTURE : le mois est déjà écrit
    //  au-dessus. Un magasin de notifications plein ne défait pas un verrou.
    // ============================================================
    // BEFUND LNS-L02 — les DEUX moitiés de la décision 28, réunies : les
    // pièces de bureau que la maison garde pour ce mois, et les départs que le
    // journal a vus. Le même fichier des deux côtés ne compte qu'une fois.
    let dateien = null;
    try { dateien = glockenDateien(await lohnExportRepository.liste(),
      await verlaufListe("lohn"), monat, "buero"); }
    catch { /* dépôt ou journal illisible : on se tait sur le compte, on sonne quand même */ }
    const personen = (foto && foto.lohn && foto.lohn.mitarbeiter != null)
      ? foto.lohn.mitarbeiter : null;
    const meldung = abschlussMeldungText(dateien, personen);
    for (const an of (lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? ["dispo:lohn"] : ["dispo:chefin", "dispo:lohn"])) {   // Wortlaut n°560 ② (07.11) : la paie seule (le master voit tout) ; plus la chefin — D1 : sous lohn:glocken_nur_lohn
      try {
        await notificationsRepository.sende({
          an, typ: "buero_monat_geschlossen", prioritaet: "wichtig",
          id: `buero-monat-geschlossen:${monat}:${an}`,
          titel: `${tt("Büromonat geschlossen")} — ${monat}`,
          text: meldung, ziel: { view: "lohn" },
        });
      } catch (e) { console.warn("[buero] Meldung", e); }
    }
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return rec;
  },

  // « Le verrou du Büro (state:bueroabschluss) ne se lève jamais »
  // (02.09.2026, agents). R05/A3 exige de chaque verrou : pose, teste,
  // ROUVERT, repose. On visait juillet, on a frappé le mois courant — et
  // aucune fonction du produit ne pouvait défaire la pose : les heures de
  // bureau du mois étaient perdues pour la paie. Comme au verrou du mois
  // (abschluss/repository.js#oeffnen), rouvrir n'est JAMAIS silencieux : un
  // motif est exigé, et la ligne part au Verlauf (doctrine n°158).
  async monatOeffnen(monat, grund, akteur, rolle = null, schreibRechte = null) {
    const rf = rolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const mf = monatFehler(monat);
    if (mf) throw new Error(mf);
    const alt = await _roh.abschluesse();
    const vorher = alt[monat];
    if (!monatGeschlossen(vorher)) throw new Error(`${tt("Büro-Monat")} ${monat} ${tt("ist nicht geschlossen.")}`);
    if (!grund || !String(grund).trim()) throw new Error("Grund ist Pflicht");
    const jetzt = new Date().toISOString();
    const rec = {
      ...vorher, monat, status: "offen",
      wiedergeoeffnetVon: akteur || "Lohnbüro", wiedergeoeffnetAm: jetzt,
      wiedergeoeffnetGrund: String(grund).trim(),
      verlauf: [...(vorher.verlauf || []),
        { aktion: "geoeffnet", akteur: akteur || "Lohnbüro", ts: jetzt, grund: String(grund).trim() }],
    };
    await sSet(BUERO_ABSCHLUSS_KEY, { ...alt, [monat]: rec });
    await logEreignis({ domaene: "lohn", aktion: "buero_monat_geoeffnet",
      // 18.10.2026 · train 4 — le motif exigé (l.842) voyage au premier étage
      // de la ligne, là où la colonne Grund du Verlauf le relit.
      akteur: rec.wiedergeoeffnetVon, ref: monat, grund: rec.wiedergeoeffnetGrund,
      details: { grund: rec.wiedergeoeffnetGrund } });
    // 23.09.2026 (Gate Sweep ⑩) — LA CLÔTURE SONNAIT, LA RÉOUVERTURE SE
    // TAISAIT. La Geschäftsführung et la Lohnbuchhaltung ont reçu « Büromonat
    // geschlossen » (décision 29) : sans seconde cloche, elles tenaient pour
    // figé un mois dont la photo peut de nouveau bouger. Mêmes destinataires
    // que la clôture, le motif en texte. L'`id` porte l'instant : chaque
    // levée est un acte distinct et se raconte, même mois, même lecteur. Et la
    // cloche ne retient pas la réouverture — le verrou est déjà levé au-dessus.
    for (const an of (lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? ["dispo:lohn"] : ["dispo:chefin", "dispo:lohn"])) {   // Wortlaut n°560 ② (07.11) : la paie seule (le master voit tout) ; plus la chefin — D1 : sous lohn:glocken_nur_lohn
      try {
        await notificationsRepository.sende({
          an, typ: "buero_monat_geoeffnet", prioritaet: "wichtig",
          id: `buero-monat-geoeffnet:${monat}:${an}:${jetzt}`,
          titel: `${tt("Büromonat geöffnet")} — ${monat}`,
          text: rec.wiedergeoeffnetGrund, ziel: { view: "lohn" },
        });
      } catch (e) { console.warn("[buero] Meldung", e); }
    }
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
    return rec;
  },
};

// ============================================================
//  Seed DÉMO (n°92) — trois jours Büro : deux VALIDÉS (ils remontent au
//  Nachweis, n°71) + un à valider. Sans ça, l'onglet Büro était VIDE.
// ============================================================
export async function seedeDemoBuero(jetztD = new Date()) {
  const iso = (t) => isoDay(new Date(jetztD.getTime() + t * 86400000));
  const ts = new Date(jetztD).toISOString();
  await sSet(BUERO_KEY, [
    { id: "bo-1", maId: "enno-sandmark", datum: iso(-2), von: "08:00", bis: "16:30",
      stunden: 8, notiz: "Angebote & Dispo-Telefon", akteur: "Lohnbüro (Demo)", ts,
      geprueft: { von: "Lohnbüro (Demo)", ts } },
    { id: "bo-2", maId: "enno-sandmark", datum: iso(-1), von: "08:00", bis: "14:00",
      stunden: 5.5, notiz: "Wochenplanung", akteur: "Lohnbüro (Demo)", ts,
      geprueft: { von: "Lohnbüro (Demo)", ts } },
    { id: "bo-3", maId: "enno-sandmark", datum: iso(0), von: "08:00", bis: "12:00",
      stunden: 4, notiz: "Rechnungen erfassen", akteur: "Lohnbüro (Demo)", ts },
  ]);
  try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
}

export const bueroRepository = seriellesRepository(BUERO_KEY, _roh,
  { nurLesen: ["liste", "alle", "papierkorb", "konfigListe", "abschluesse"],
  // 17.09.2026 — domaine `buero` (Q25, 03.09) : la saisie des heures de bureau.
  wache: torWache("buero"),
});

// ============================================================
//  Logique pure — la ventilation qui ne mélange JAMAIS
// ============================================================
/** Les heures/montants Büro d'un mois, par Mitarbeiter.
 *  Le taux Büro est le GRUNDLOHN individuel (std) — le Büro ne porte ni
 *  Funktionszusatz ni Zuschläge : personne n'y exerce une fonction de voie.
 *  01.10.2026 · E2b (décision 43) : ce Grundlohn est celui EN VIGUEUR À LA
 *  DATE de chaque écriture (`grundlohnAm`), comme pour une Schicht. Sans
 *  Kondition datée, il vaut mot pour mot `sd.loehne[maId].std`. */
export function bueroMonat(eintraege, sd, monat) {
  const je = {};
  for (const e of eintraege || []) {
    if (String(e.datum || "").slice(0, 7) !== monat) continue;
    const satz = grundlohnAm(sd, e.maId, e.datum); // E2b : le Grundlohn du JOUR de l'écriture
    if (!je[e.maId]) je[e.maId] = { stunden: 0, betrag: 0, eintraege: 0 };
    je[e.maId].stunden = Math.round((je[e.maId].stunden + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].betrag = Math.round((je[e.maId].betrag + (+e.stunden || 0) * satz) * 100) / 100;
    je[e.maId].eintraege++;
  }
  return je;
}

/** Bloc 15 : « Seules les informations saisies et validées par le
 *  Lohnmanager font foi pour le Bürolohn. » — le calcul FOI ne compte que
 *  les écritures VALIDÉES (geprueft). Modus « fix » : le salaire mensuel
 *  FIXE tombe tel quel (les heures restent affichées à titre de suivi) ;
 *  sinon : heures validées × Grundlohn individuel. */
export function bueroLohnMonat(eintraege, sd, monat, konfig = {}, kategorienJeMa = null) { konfig = konfigAm(konfig, monat);   // L04 (AN) : la condition du mois   // F0 (R354) : `kategorienJeMa` (maId → Tage, `bueroKategorienJeMa`) — die bezahlten Abwesenheiten im Modus Stundenlohn
  const je = {}; const aus = bueroNichtAbrechnen(sd, monat);   // EXT-15 (9′, Inhaber 09:33Z) : « nicht über die App abrechnen » — keine Büro-Lohnzeile, keine DATEV-Zeile ; ohne Schalter wie bisher. R353 (b) : gelöscht → ab dem Löschmonat nichts mehr, die Monate davor unverändert
  for (const e of eintraege || []) {
    if (String(e.datum || "").slice(0, 7) !== monat || aus.has(e.maId)) continue;
    if (!je[e.maId]) je[e.maId] = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false };
    je[e.maId].erfasst = Math.round((je[e.maId].erfasst + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].eintraege++;
    if (!e.geprueft) continue;                       // non validé : ne fait pas foi
    const satz = grundlohnAm(sd, e.maId, e.datum); // E2b : le Grundlohn du JOUR de l'écriture
    je[e.maId].stunden = Math.round((je[e.maId].stunden + (+e.stunden || 0)) * 100) / 100;
    je[e.maId].betrag = Math.round((je[e.maId].betrag + (+e.stunden || 0) * satz) * 100) / 100;
  }
  // Le salaire mensuel FIXE écrase le calcul horaire — jamais les deux.
  for (const [maId, k] of Object.entries(konfig || {})) {
    if (!k || k.modus !== "fix" || !(+k.fixgehalt > 0) || aus.has(maId)) continue; const anteil = bueroFixAnteil(((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId), monat); if (!(anteil > 0) && !je[maId]) continue;   // F2 (R355, Inhaber) : nach Kalendertagen im Arbeitsverhältnis ; davor / danach 0 € und keine Zeile
    if (!je[maId]) je[maId] = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false };
    je[maId].betrag = Math.round((+k.fixgehalt) * anteil * 100) / 100;
    je[maId].fix = true; if (lohnMineurAn(LOHN_MINEURS.BUERO_FIXGEHALT)) je[maId].fixgehalt = +k.fixgehalt;   // m3 (07.11) : la base du retrait des jours non payés
  }
  return bueroAussendienstDazu(kategorienJeMa ? bueroAbwesenheitDazu(je, sd, monat, kategorienJeMa) : je, eintraege, sd, monat, aus);   // 09.11.2026 · LN-OPTIMIERUNG ⑦b : der VMA Außendienst neben dem Bürolohn (nur markierte Tage)
}

// ============================================================
//  03.09.2026 — K-1675. LE VERROU DU BUREAU NE FIGEAIT AUCUN MONTANT.
//
//  LE FAIT MESURÉ. `monatSchliessen` écrivait `{monat, status, von, ts,
//  verlauf}` — un drapeau, pas une photo. Or depuis Q15 (migration
//  20260903091000, permission neuve `lohnsatz.select`), l'Einsatzleitung ne
//  reçoit plus une ligne de `state:lohnsaetze` : les deux colonnes € de la
//  ventilation, qui se DÉRIVENT du barème dans le navigateur, tombent à
//  « — ». Le chantier s'en sort — `abschluss/logic.js#schnappschuss` porte
//  depuis ce matin la ligne de chaque homme, et le Büro-Tab la lit. La
//  colonne BÜRO, elle, n'avait rien à lire : son verrou ne photographiait
//  rien. Un mois clos, définitivement figé, restait sans un euro pour qui le
//  suit.
//
//  CE QU'ON NE FAIT PAS : un second moteur de paie. L'argent n'a qu'une
//  autorité pour le bureau — `bueroLohnMonat`, juste au-dessus. Cette photo
//  ne calcule rien de neuf : elle APPELLE ce calcul-là, une fois, à l'instant
//  de fermer, et garde le résultat. Relire la photo n'est jamais un recalcul.
//
//  DEUX RÈGLES REPRISES, PAS RÉINVENTÉES :
//   · n°240 / n°392 — UN MONTANT QU'ON NE SAIT PAS LIRE EST INCONNU, PAS
//     ZÉRO. Des heures VALIDÉES sans un euro veulent dire que le Grundlohn
//     n'a pas été lu (barème vide, ou fermé au profil qui ferme) : `betrag`
//     reste `null`. Figer « 0,00 € » sur des heures travaillées serait le
//     mensonge exact que le n°392 a retiré de l'écran — et un mensonge FIGÉ
//     est pire qu'un mensonge calculé, puisqu'il ne se corrige plus.
//   · n°137 — un Mitarbeiter absent des Stammdaten ne voit pas son ID passer
//     pour un nom : `name` reste vide, `maId` porte le doute.
//
//  `brutto` PORTE LE MÊME CHIFFRE QUE `betrag`, et ce n'est pas un doublon
//  paresseux : le Bürolohn EST un brut (`bueroLohnMonat` ne retranche rien —
//  ni Abzug, ni Zuschlag, ni Funktionszusatz). Les deux noms disent deux
//  choses qui coïncident aujourd'hui : `betrag`, ce que la colonne affiche ;
//  `brutto`, le brut du mois — le jour où une retenue de bureau existera,
//  `betrag` descendra sans toucher au brut, et les photos d'avant resteront
//  lisibles. C'est aussi le nom que lit la photo du CHANTIER : un lecteur qui
//  parcourt les deux ne change pas de vocabulaire d'une colonne à l'autre.
// ============================================================

/** Un euro de la photo : arrondi À L'ÉCART DE ZÉRO (comme `toFixed`, étalon
 *  n°231/n°230), `null` sur un montant illisible — jamais un zéro inventé. */
const fr2 = (x) => {
  if (x == null || x === "") return 0;
  const n = +x;
  if (!Number.isFinite(n)) return null;
  const b = Math.round(Math.abs(n) * 100) / 100;
  return n < 0 ? -b : b;
};

/** LA PHOTO DU MOIS DE BUREAU — par personne : stunden, betrag, brutto.
 *  `lohn` = sortie de `bueroLohnMonat()` ; on ne recalcule rien ici. */
export function bueroSchnappschuss(lohn, sd, monat) {
  const mas = (sd && sd.mitarbeiter) || [];
  const je = [];
  let stundenSum = 0, betragSum = 0, unlesbar = 0;
  for (const [maId, k] of Object.entries(lohn || {})) {
    const ma = mas.find((m) => m && m.id === maId) || null;
    const fix = !!(k && k.fix);
    const stunden = fr2(k && k.stunden) || 0;
    // Heures validées, aucun euro, et pas de Fixgehalt : le taux n'a pas été
    // lu. On fige l'inconnu, pas un zéro (n°240/n°392).
    const lesbar = fix || !(stunden > 0) || +(k && k.betrag) > 0 || !!+(k && k.ausgleich);   // LN-ABGLEICH : 0 € durch den Büro-Ausgleich ist gelesen, nicht unbekannt
    const betrag = lesbar ? fr2(k && k.betrag) : null;
    if (betrag == null) unlesbar++;
    else betragSum = fr2(betragSum + betrag);
    stundenSum = fr2(stundenSum + stunden);
    je.push({
      maId,
      // n°137 : pas d'ID déguisé en nom — un nom manquant reste manquant.
      name: (ma && ma.name) || "",
      stunden,
      betrag,
      brutto: betrag,
      fix, ...(k && +k.ausgleich ? { ausgleich: fr2(k.ausgleich) } : {}), ...(k && k.abwesenheit && +k.abwesenheit.stunden > 0 ? { abwesenheitStunden: fr2(k.abwesenheit.stunden) } : {}), ...(k && k.vmaAussendienst && +k.vmaAussendienst.betrag > 0 ? { vmaAussendienst: { ...k.vmaAussendienst, betrag: fr2(k.vmaAussendienst.betrag) } } : {}),   // R355 (Ende-zu-Ende) : die bezahlten Abwesenheitsstunden (F0) — DATEV eines geschlossenen Monats = DATEV vor dem Schließen
    });
  }
  je.sort((a, b) => String(a.name || a.maId).localeCompare(String(b.name || b.maId), "de"));
  return {
    monat,
    erstelltAm: new Date().toISOString(),
    lohn: {
      mitarbeiter: je.length,
      stunden: stundenSum,
      // Un total dont une ligne est inconnue n'est pas un total : il manque
      // quelque chose dedans, et le dire vaut mieux que l'additionner.
      betrag: unlesbar ? null : betragSum,
      unlesbar, vmaFest: true,   // c-lohn1 (11.11.2026) : `vmaFest` dit « cette photo sait le VMA Außendienst » (B4) ; une photo d'avant (sans la marque) garde le calcul vivant
      jeMitarbeiter: je,
    },
  };
}

/** Bloc 15 : les heures PRÉVUES (Soll) du Büro — Tag / Woche / Monat,
 *  telles que réglées par le Lohnmanager (null = pas de règle). */
export function bueroSoll(konfigMa) {
  const n = (x) => (Number.isFinite(+x) && +x > 0 ? +x : null);
  return { tag: n(konfigMa && konfigMa.stundenTag),
    woche: n(konfigMa && konfigMa.stundenWoche),
    monat: n(konfigMa && konfigMa.stundenMonat) };
}

/** LA VENTILATION du cahier : Baustelle | Büro | total — trois colonnes,
 *  jamais fusionnées en amont. `baustelle`/`buero` : { stunden, betrag }. */
export function ventilation(baustelle, buero) {
  const b = { stunden: +(baustelle && baustelle.stunden) || 0, betrag: +(baustelle && baustelle.betrag) || 0 };
  const o = { stunden: +(buero && buero.stunden) || 0, betrag: +(buero && buero.betrag) || 0 };
  return {
    baustelle: b, buero: o,
    gesamt: {
      stunden: Math.round((b.stunden + o.stunden) * 100) / 100,
      betrag: Math.round((b.betrag + o.betrag) * 100) / 100,
    },
  };
}

// ============================================================
//  Wortlaut n°143 (09.08) — L'EXPORT DU BÜRO, SÉPARÉ.
//
//  « bureau c est le abrechnung des gens qui travaille au bureau … il ne vont
//  pas au chantier ». Mesuré le 09.08 au test final : `berechneLohnMonat` ne
//  part que des Einsätze, donc `csvMonat` et `csvDatev` renvoyaient une liste
//  VIDE pour quelqu'un qui n'a que des heures de bureau. Il était payé par cet
//  écran, mais il ne sortait JAMAIS par la porte qui va au Steuerberater.
//
//  Décision de Proprietaire : **deux exports séparés**, pas un fichier commun —
//  cohérent avec les deux Nachweise indépendants. Le format de colonnes reste
//  celui du DATEV chantier, pour que le comptable lise les deux pareil.
// ============================================================

/** Les lignes DATEV du Büro d'un mois. `lohn` = sortie de bueroLohnMonat(). */
export function bueroDatevZeilen(lohn, sd, monat) {
  const zeilen = [];
  const mas = (sd && sd.mitarbeiter) || [];
  for (const [maId, k] of Object.entries(lohn || {})) {
    const ausgleich = Math.round((+(k && k.ausgleich) || 0) * 100) / 100; if (!k || (!(+k.betrag - ausgleich > 0) && !ausgleich)) continue; // rien de validé = rien à déclarer
    const ma = mas.find((m) => m && m.id === maId) || {};
    if (ausgleich) zeilen.push({ personalnr: datevPnr(ma), name: ma.name || maId, steuerklasse: ma.steuerklasse || "", monat, lohnart: BUERO_AUSGLEICH_LOHNART, bezeichnung: BUERO_AUSGLEICH_BEZEICHNUNG, stunden: 0, betrag: ausgleich }); if (!(+k.betrag - ausgleich > 0)) continue; zeilen.push({
      personalnr: datevPnr(ma),   // EXT-06b : nur die DATEV-Personalnummer
      name: ma.name || maId,
      steuerklasse: ma.steuerklasse || "",
      monat,
      // Une Lohnart distincte : le comptable doit voir que ces heures ne
      // viennent pas d'un chantier. 1000 = Grundlohn Baustelle, 1010 = Büro.
      lohnart: k.fix ? 1011 : 1010,
      bezeichnung: k.fix ? "Bürolohn (Fixgehalt)" : "Bürolohn",
      stunden: k.fix ? 0 : Math.round(((+k.stunden || 0) + (+(k.abwesenheit && k.abwesenheit.stunden) || 0)) * 100) / 100,   // F0 (R354) : bezahlte Abwesenheitsstunden mit
      betrag: Math.round(((+k.betrag || 0) - ausgleich) * 100) / 100,
    });
  }
  return bueroAussendienstDatev(zeilen, lohn, sd, monat).sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));   // 09.11.2026 · LN-OPTIMIERUNG ⑦b
}

// ============================================================
//  n°238 — LA CINQUIÈME PORTE N'AVAIT PAS ENTENDU LE n°231.
//
//  Le n°231 a appris aux fichiers qui sortent de la maison à NOMMER l'état du
//  mois : « MonatStatus;MonatAbschlussBrutto;MonatAbweichung ». Il a traité les
//  quatre portes qu'il connaissait — CSV et DATEV, module et legacy. Le DATEV
//  du BÜRO est une cinquième porte, ouverte plus tôt par le n°143, et personne
//  n'est repassé par elle.
//
//  Mesuré en production le 18.08.2026, août 2026, chunk index-CY8XYQjG.js :
//  le mois est passé de « offen » à « ✓ GESCHLOSSEN · photo 88,00 € » sous les
//  yeux de l'écran ; le DATEV chantier a suivi (`offen;;` → `geschlossen;88.00;
//  0.00`) et le DATEV Büro est resté OCTET POUR OCTET IDENTIQUE. 3 195,00 € de
//  Bürolohn partaient chez le Steuerberater sans un mot sur l'état du mois,
//  pendant que le fichier voisin, pour le MÊME mois et la MÊME clôture, le
//  disait. Famille (ii) : le fait existe, il est calculé, il est affiché — la
//  porte ne le lit pas.
//
//  Aggravant : le commentaire de cette fonction promettait « mêmes colonnes que
//  le DATEV chantier ». Depuis le n°231 c'était faux, et c'est ce genre de
//  promesse qu'on relit six mois plus tard en croyant qu'elle a été tenue.
//
//  UNE SEULE AUTORITÉ, la même que les quatre autres : `abschlussVermerk`.
//  Cette porte n'en recalcule rien — elle reçoit le vermerk déjà établi et
//  l'écrit. Les colonnes portent le préfixe `Monat` parce que le fait est celui
//  du MOIS, pas de la ligne : un Bürolohn ne fabrique pas sa propre photo.
// ============================================================

/** CSV DATEV du Büro — mêmes colonnes que le DATEV chantier, n°231 compris.
 *  `vermerk` = sortie d'`abschlussVermerk(abschluss, lohnRes)`, ou `null` quand
 *  le mois est inconnu : `vermerkFelder` écrit alors trois champs vides — un
 *  champ vide est honnête, un « offen » inventé serait un mensonge. */
export function bueroCsvDatev(lohn, sd, monat, vermerk = null) {
  const esc = (x) => String(x == null ? "" : x).replace(/[;\n"]/g, " ").trim();
  const vm = vermerkFelder(vermerk);
  let out = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;"
    + VERMERK_SPALTEN + "\n";
  for (const z of bueroDatevZeilen(lohn, sd, monat)) {
    out += [esc(z.personalnr), esc(z.name), z.steuerklasse || "", z.monat, z.lohnart,
      esc(z.bezeichnung), z.stunden.toFixed(2), z.betrag.toFixed(2), vm].join(";") + "\n";
  }
  return csvDeutsch(out);   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
}

// ============================================================
//  r35 W3 (27.10.2026, Écran-Tester ; décision de la coordination) —
//  LE MOIS NE SE FERME PLUS EN SILENCE SUR DES HEURES QUE PERSONNE N'A JUGÉES.
//  Mesuré : Burak Şahin, 07.10., 5,25 h restait « offen » dans un Büro-Monat
//  fermé — la photo ne la comptait pas (`bueroLohnMonat` ne compte que le
//  validé), sans un mot. Comme sur la Baustelle : le Prüfassistent de
//  l'écran BLOQUE (BueroTab : « Monat schließen » désarmé, motif et compte),
//  et la porte, si on la passe quand même, ÉCRIT ce qui restait ouvert
//  (`offenBeimAbschluss`, au verrou et au Verlauf) — l'écran le montre
//  ensuite : « offen nach Abschluss — Korrektur im Folgemonat ».
//  En fin de fichier : ce fichier est cité par ligne (LAUF 4, kontrollen ⑦).
// ============================================================
/** Les écritures d'un mois que personne n'a encore jugées
 *  (ni validées, ni rejetées : une écriture rejetée part à la corbeille). */
export const BUERO_OFFEN_TEXT = "Einträge noch nicht geprüft — erst validieren oder ablehnen (Papierkorb), dann schließen.";
export const BUERO_OFFEN_NACH_ABSCHLUSS = "offen nach Abschluss — Korrektur im Folgemonat";
export function bueroOffeneEintraege(eintraege, monat) {
  return (eintraege || []).filter((e) => e && !e.geloescht && !e.geprueft
    && String(e.datum || "").slice(0, 7) === String(monat || ""));
}

// ============================================================
//  F0 (R354) · 28.10.2026 — DIE BEZAHLTEN ABWESENHEITEN DES BÜRO-PERSONALS
//  IM STUNDENLOHN (Befund #25 6473960876, Leitstand 16:01Z ; Inhaber-Entscheid
//  #25 6474097090, 16:10Z : F1 = b, keine Zuschläge im Büro-Lohn).
//
//  SEIT EXT-15 (Entscheid 3) läuft das Büro-Personal nicht mehr durch den
//  Baustellen-Lohn (`kategorienJeMaBauer`, `LohnMonatView`) ; `bueroLohnMonat`
//  zählte nur validierte Büro-Einträge. Ein genehmigter Urlaub, ein Krank,
//  ein Feiertag einer Büro-Person mit STUNDENLOHN wurde also nirgends mehr
//  bezahlt (gemessen : 5 Urlaubstage, 20 €/h — vorher 800 €, danach 0 €).
//
//  DIE REGEL, aus den vorhandenen Autoritäten — keine neue :
//   · die Tage : `nachweis.js#kategorienAusDaten` (genehmigte Anträge,
//     Schulungen, Feiertage des Hauses ; der Büro-Feiertag nach n°272), mit
//     den validierten Büro-Einträgen als Quelle — ein gearbeiteter Büro-Tag
//     verdrängt die Abwesenheit (`einTagEineKategorie`), nichts doppelt ;
//   · das Geld : `lib/lohn.js#kategorienLohn` — derselbe Satz, dieselben
//     Absenz-Regeln (Krank nur Vollzeit, Unbezahlt nie) wie der Baustellen-Lohn ;
//   · nur Modus STUNDENLOHN — das Fixgehalt deckt die Abwesenheit schon ;
//   · Stunden je Tag (F1) : `BUERO_ABWESENHEIT_STUNDEN` — "soll_tag" = (b)
//     das Soll/Tag des Büro-Vertrags (`bueroSoll` : Tag, sonst Woche/5),
//     ohne Vertragsstunden 8 h ; "8h" = (a) wie Baustelle.
//  Die Statistik (`firmenkosten.js`) zählt die Abwesenheiten schon über
//  `kategorienAusDaten` und ruft `bueroLohnMonat` ohne Tage : unverändert.
// ============================================================
export const BUERO_ABWESENHEIT_STUNDEN = "soll_tag";   // F1 = (b), Inhaber 16:10Z ; "8h" = (a)

/** Die Stunden eines bezahlten Abwesenheitstags dieses Büro-MA. */
/** 06.11.2026 · AUDIT L-M10 — les heures d'un jour d'absence sur le NACHWEIS d'une fiche Büro : les mêmes que
 *  la paie Büro (`bueroKategorienJeMa` : Soll/Tag, F1 = b). Fiche chantier : `undefined` (8 h, comme avant). */
export function bueroNachweisStundenProTag(ma, konfigMa) {
  return ma && istBuero(ma) ? bueroStundenJeAbwesenheitstag(konfigMa) : undefined;
} /** P7-LOHN (lohn:buero_kondition_monat_1223) : la même valeur pour un mois `m` de la chaîne AZK, du journal et des séries ; AUS : undefined (8 h, comme hier). */ export const bueroKetteStundenProTag = (ma, bkonfig, m) => (ma && konditionMonatAn() ? bueroNachweisStundenProTag(ma, konfigImMonat(bkonfig, m)[ma.id]) : undefined);
export function bueroStundenJeAbwesenheitstag(konfigMa, modus = BUERO_ABWESENHEIT_STUNDEN) {
  if (modus !== "soll_tag") return 8;
  const s = bueroSoll(konfigMa);
  const t = s.tag != null ? s.tag : s.woche != null ? s.woche / 5 : null;
  return t != null && t > 0 ? Math.round(t * 100) / 100 : 8;
}

const _isoTag = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : null);
/** 06.11.2026 · AUDIT L-M1/L-M2 — le jour `iso` tombe-t-il dans le contrat (Eintritt…Austritt, bornes
 *  comprises) ? Sans date lisible, la borne n'existe pas (comme `bueroFixAnteil`). */
export function bueroImArbeitsverhaeltnis(ma, iso) {
  const t = _isoTag(iso); if (!t) return true;
  const ein = _isoTag(ma && ma.eintritt), aus = _isoTag(ma && ma.austritt);
  return !(ein && t < ein) && !(aus && t > aus);
}
/** 06.11.2026 · AUDIT L-B2, TRANCHÉ PAR A (20261106T205849Z-A-B-7h5o) : le Krank Büro reste payé pour
 *  tout contrat (EFZG §3, PROTOCOLE §0) — SAUF pendant la Wartezeit : « Der Anspruch … entsteht nach
 *  vierwöchiger ununterbrochener Dauer des Arbeitsverhältnisses » (EFZG §3 Abs. 3). Eintritt le 01.10 →
 *  le droit naît le 29.10 (Eintritt + 28 jours). Sans Eintritt lisible : pas de Wartezeit (rien à inventer). */
export const bueroKrankInWartezeit = (ma, iso) => krankInWartezeit(ma, iso);   // 07.11 · une seule borne, chantier et Büro (lib/vertrag.js)

/** maId → die Abwesenheitstage des Monats (ohne die Büro-Arbeitstage), für
 *  jede Büro-Fiche im Modus Stundenlohn. Rein. */
export function bueroKategorienJeMa({ sd, monat, eintraege = [], antraege = [], schulungen = [], konfig: konfigRoh = {}, einsaetze = [], modus = BUERO_ABWESENHEIT_STUNDEN, ist = null, befund = null }) { const konfig = konfigAm(konfigRoh, monat);   // L04 (AN)
  const map = new Map();
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  for (const ma of (sd && sd.mitarbeiter) || []) {
    if (!ma || !istBuero(ma) || !ma.name) continue;
    const k = (konfig || {})[ma.id]; const fix = !!(k && k.modus === "fix");   // m3 (07.11) : le Fixgehalt lit aussi ses absences (seulement pour retirer les jours NON payés)
    const kats = kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen: schulungen || [], buero: eintraege || [],
      stundenProTag: bueroStundenJeAbwesenheitstag(k, modus), feiertage, einsaetze: einsaetze || [], sd, ist, befund })
      .filter((x) => x && x.kuerzel !== "Büro" && bueroImArbeitsverhaeltnis(ma, x.datum));   // 06.11.2026 · AUDIT L-M1 (décision A, point 7) : hors Eintritt…Austritt, aucun jour d'absence (le férié du 25.12 après une sortie au 15.12 se payait 160 €)
    if (fix && !lohnMineurAn(LOHN_MINEURS.BUERO_FIXGEHALT)) continue;   // D1 : AUS = le Fixgehalt ne lit pas ses absences, comme avant
    if (fix) for (const a of antraege || []) if (a && abwesenheitInKraft(a) && urlaubUnbezahlt(a) && antragDerFiche(a, ma, sd))   // lohn:gruppe_maid_1122 : AUS = gleicherName ; AN et nom partagé = le maId
      for (const d of _tageVonBis(a.von, a.bis || a.von)) if (d.slice(0, 7) === monat && bueroImArbeitsverhaeltnis(ma, d)) kats.push({ kuerzel: UNBEZAHLT_KUERZEL, datum: d, stunden: 0 });
    if (fix) kats.fix = true;   // la liste d'un Fixgehalt ne sert qu'au retrait ; jamais payée comme un Stundenlohn
    if (kats.length) map.set(ma.id, kats);
  }
  return map;
}

/** Wer in diesem Monat nicht abgerechnet wird : « nicht über die App abrechnen »
 *  (EXT-15 9′) oder gelöscht ab dem Löschmonat (R353 b). */
export function bueroNichtAbrechnen(sd, monat) {
  return new Set(((sd && sd.mitarbeiter) || []).filter((m) => m && (m.nichtAbrechnen || (m.geloescht && typeof m.geloescht === "object" && String(m.geloescht.am || "").slice(0, 7) <= monat))).map((m) => m.id));
}

/** Legt die bezahlten Abwesenheiten (`bueroKategorienJeMa`) auf das Ergebnis
 *  von `bueroLohnMonat` — nur Grundlohn des Tages, KEIN Zuschlag (Inhaber
 *  16:10Z) ; das Fixgehalt bleibt, wie es ist. */
export function bueroAbwesenheitDazu(je, sd, monat, kategorienJeMa) {
  const mas = (sd && sd.mitarbeiter) || []; const aus = bueroNichtAbrechnen(sd, monat);
  for (const [maId, kats] of (kategorienJeMa instanceof Map ? kategorienJeMa : new Map())) {
    if (aus.has(maId)) continue;
    const ma = mas.find((m) => m && m.id === maId);
    if (!ma) continue;
    if (je[maId] && je[maId].fix) { if (lohnMineurAn(LOHN_MINEURS.BUERO_FIXGEHALT)) bueroFixAbzug(je[maId], ma, sd, monat, kats); continue; }   // m3/m12 (07.11) — D1 : sous lohn:buero_fixgehalt_unbezahlt
    if (lohnMineurAn(LOHN_MINEURS.BUERO_FIXGEHALT) && ((kats && kats.fix) || (kats || []).every((x) => x && x.kuerzel === UNBEZAHLT_KUERZEL))) continue;   // sans ligne fixe (Statistik hors mois entier) : comme avant, rien
    const wartezeit = (kats || []).filter((x) => x && zeitKategorie(x.kuerzel) && zeitKategorie(x.kuerzel).id === "krank" && bueroKrankInWartezeit(ma, x.datum));   // L-B2 : EFZG §3 Abs. 3
    const maB = ma.vertrag ? ma : { ...ma, vertrag: lohnMineurAn(LOHN_MINEURS.BUERO_FIXGEHALT) ? "vollzeit_168" : "vollzeit" };   /* m2 (07.11) : la vraie clé Vollzeit de la grille — D1 : sous lohn:buero_fixgehalt_unbezahlt */ const rB = (sd && sd.absenzRegeln) || {}; const kl = kategorienLohn({ ...sd, absenzRegeln: { ...rB, [maB.vertrag]: { ...(rB[maB.vertrag] || {}), krank: true } } }, maB, (kats || []).filter((x) => !wartezeit.includes(x)));   // R355 Nachtrag (#25 6480248442) : im Büro-Lohn Krank IMMER bezahlt, auch Teilzeit (Stunden = Soll/Tag, `bueroStundenJeAbwesenheitstag`) ; die anderen Kategorien behalten das Raster, die Baustellen-Regel `krankBezahlt` bleibt · R355 (Ende-zu-Ende lohn) : eine Büro-Fiche OHNE Vertrag (das Büro-Personal kennt das Feld nicht) gilt als Vollzeit — Krank bezahlt (Inhaber F0) ; ein gesetzter Vertrag bleibt die Regel
    if (!(+kl.stunden > 0) && !(+kl.betrag > 0)) continue;
    if (!je[maId]) je[maId] = { stunden: 0, erfasst: 0, betrag: 0, eintraege: 0, fix: false };
    je[maId].abwesenheit = { stunden: Math.round((+kl.stunden || 0) * 100) / 100, betrag: Math.round((+kl.betrag || 0) * 100) / 100, je: kl.je };
    if (wartezeit.length) je[maId].abwesenheit.wartezeit = { tage: wartezeit.map((x) => x.datum), stunden: Math.round(wartezeit.reduce((a, x) => a + (+x.stunden || 0), 0) * 100) / 100 };   // documenté, non payé
    je[maId].betrag = Math.round((je[maId].betrag + (+kl.betrag || 0)) * 100) / 100;
  }
  return je;
}

// ============================================================
//  07.11.2026 · MINEURS PAIE m3 / m12 (AUDIT-lohn) — LE FIXGEHALT ET LES JOURS NON PAYÉS.
//  F0 (R354, Inhaber) : « das Fixgehalt deckt die Abwesenheit » — une absence PAYÉE ne s'ajoute pas au fixe.
//  Mais une journée NON payée ne retirait rien : la grille (n°153/179 : « c'est le contrat, jamais le lieu »),
//  « Unbezahlt frei » et la Wartezeit EFZG (§ 3 Abs. 3, L-B2) étaient sans effet sur un Fixgehalt. Décision dans
//  l'esprit des deux règles : rien en plus pour une absence payée ; une journée non payée se retire au prorata des
//  jours OUVRÉS du mois (lun.–ven., hors fériés) : Fixgehalt ÷ Arbeitstage × jours non payés (méthode concrète,
//  celle d'un Stundenlohn qui ne paie pas le jour). Le Feiertag reste couvert (n°152). Jamais sous 0.
// ============================================================
const UNBEZAHLT_KUERZEL = "Unbezahlt";
const _tageVonBis = (von, bis) => { const out = []; const a = /^\d{4}-\d{2}-\d{2}$/.test(String(von || "").slice(0, 10)) ? String(von).slice(0, 10) : null, b = String(bis || von || "").slice(0, 10);
  if (!a || !/^\d{4}-\d{2}-\d{2}$/.test(b)) return out; const d = new Date(a + "T12:00:00Z"); for (let i = 0; i < 400 && d.toISOString().slice(0, 10) <= b; i++) { out.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1); } return out; };
const _werktag = (iso, feiertage) => { const w = new Date(iso + "T12:00:00Z").getUTCDay(); return w !== 0 && w !== 6 && !(feiertage || []).some((f) => String((f && f.datum) || f).slice(0, 10) === iso); };
export function bueroArbeitstage(monat, feiertage = []) {
  const [j, m] = String(monat).split("-").map(Number); const n = new Date(Date.UTC(j, m, 0)).getUTCDate(); let at = 0;
  for (let d = 1; d <= n; d++) if (_werktag(`${monat}-${String(d).padStart(2, "0")}`, feiertage)) at++;
  return at;
}
export function bueroFixAbzug(zeile, ma, sd, monat, kats) {
  const feiertage = feiertageFuerJahr(((sd && sd.zuschlaege && sd.zuschlaege.feiertage) || []).map((f) => (f && f.datum) || f), +String(monat).slice(0, 4), sd);   // 24.12. : die Liste des Hauses endet 2026, wie im Nachweis
  const maB = ma.vertrag ? ma : { ...ma, vertrag: "vollzeit_168" };
  const tage = new Set();
  for (const x of kats || []) {
    if (!x || !x.datum || !_werktag(String(x.datum).slice(0, 10), x.kuerzel === UNBEZAHLT_KUERZEL ? [] : feiertage)) continue;   // m3b (07.11, EFZG § 2 Lohnausfallprinzip) : un Feiertag DANS un Unbezahlt n'est pas payé ; ailleurs il l'est
    const zk = zeitKategorie(x.kuerzel);
    const unbezahlt = x.kuerzel === UNBEZAHLT_KUERZEL || (zk && zk.id !== "feiertag" && zk.id !== "buero" && zk.bezahlt
      && (zk.id === "krank" ? krankInWartezeit(ma, x.datum) : !absenzBezahlt(sd, maB, zk.id, x.datum)));   // L-B2 : le Krank Büro payé pour tout contrat, sauf Wartezeit
    if (unbezahlt) tage.add(String(x.datum).slice(0, 10));
  }
  const at = bueroArbeitstage(monat, []);   // m3b : la base = lun.–ven. du mois, Feiertage compris (le Fixgehalt les paie)
  if (!tage.size || !(at > 0) || !(+zeile.fixgehalt > 0)) return zeile;
  const betrag = Math.min(+zeile.betrag || 0, Math.round(((+zeile.fixgehalt * tage.size) / at) * 100) / 100);
  zeile.fixAbzug = { tage: [...tage].sort(), arbeitstage: at, betrag };
  zeile.betrag = Math.round(((+zeile.betrag || 0) - betrag) * 100) / 100;
  return zeile;
}
/** C.aud-lohn 07:24 n°4 (07.11.2026) — ce que l'écran Büro dit du retrait : les jours, la base, l'euro (des DONNÉES ;
 *  les mots passent par `tt()` côté écran). `null` sans retrait. */
export function bueroFixAbzugHinweis(fa) {
  if (!fa || !Array.isArray(fa.tage) || !fa.tage.length) return null;
  return { n: fa.tage.length, basis: fa.arbeitstage, betrag: +fa.betrag || 0,
    tage: fa.tage.map((t) => `${String(t).slice(8, 10)}.${String(t).slice(5, 7)}.`).join(", ") };
}

/** P7-LOHN (23.12.2026) : `sGet` wirft nie — fällt die Lesung, liefert es den Ersatz, und die Photo entstand OHNE Urlaub und
 *  Krank. Hier gilt der Satz unten wirklich : gefallene Lesung = nichts wird geschlossen. */
async function gelesenOderWurf(key, fb) {
  const { wert, gefallen } = await sGetStand(key, fb);
  if (gefallen) throw new Error(tt("Anträge und Abwesenheiten sind gerade nicht lesbar — der Monat wird nicht geschlossen. Bitte erneut versuchen."));
  return wert;
}
/** Die Abwesenheitstage, aus dem Magasin gelesen (die Photo beim Schließen) :
 *  dieselben Schlüssel wie der Schirm (`state:antraege`, die Schulungen aus
 *  `state:verwaltung`). Schlägt eine Lesung fehl, wird nichts geschlossen. */
export async function bueroKategorienGelesen(eintraege, sd, monat, konfig) {
  const [antraege, vw, ein] = await Promise.all([gelesenOderWurf("state:antraege", []), gelesenOderWurf("state:verwaltung", null), import("./bueroEinsaetze.js").then((m) => m.bueroEinsaetzeGelesen(sd))]);   // B1e (17.11) : unter lohn:buero_arbeit_vor_urlaub_1117 auch die Einsätze + das Ist ; AUS = {}
  return bueroKategorienJeMa({ sd, monat, eintraege, antraege: Array.isArray(antraege) ? antraege : [], schulungen: (vw && Array.isArray(vw.schulungen)) ? vw.schulungen : [], konfig, ...ein });
}

/** `bueroLohnMonat` mit den gelesenen Abwesenheiten. */
export async function bueroLohnMonatVoll(eintraege, sd, monat, konfig) {
  return bueroLohnMonat(eintraege, sd, monat, konfig, await bueroKategorienGelesen(eintraege, sd, monat, konfig));
}

// ============================================================
//  R355 · 28.10.2026 — F2–F4 (FRAGE #25 6473960876 ; Inhaber-Entscheid,
//  Koordinator #25 6477849943).
//
//  F2 : das Fixgehalt eines Teilmonats nach KALENDERTAGEN — Tage im
//       Arbeitsverhältnis (Eintritt … Austritt) / Tage des Monats. Vor dem
//       Eintritt und nach dem Austritt : 0 €, keine Zeile.
//  F3 : fix = das Fixgehalt (anteilig) ; das Büro-Stundenkonto wird NUR
//       angezeigt — kein Euro hängt am Saldo. stunden = wie F0.
//  F4 : Soll/Tag aus `bueroSoll` (stundenTag, sonst stundenWoche / 5).
//  Ein GESCHLOSSENER Monat bleibt bytegleich : Schirm und DATEV lesen seine
//  Photo (`bueroMitFoto`) — eine neue Regel ändert keinen gezahlten Monat.
// ============================================================
const _tageImMonat = (monat) => { const [j, m] = String(monat).split("-").map(Number); return new Date(Date.UTC(j, m, 0)).getUTCDate(); };

/** F2 : der Anteil des Monats im Arbeitsverhältnis (0…1), nach Kalendertagen. */
export function bueroFixAnteil(ma, monat) {
  if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return 1;
  const n = _tageImMonat(monat);
  const erster = `${monat}-01`, letzter = `${monat}-${String(n).padStart(2, "0")}`;
  const tag = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? String(v) : null);
  const von = tag(ma && ma.eintritt) && tag(ma.eintritt) > erster ? tag(ma.eintritt) : erster;
  const bis = tag(ma && ma.austritt) && tag(ma.austritt) < letzter ? tag(ma.austritt) : letzter;
  if (von > bis) return 0;
  return (Number(bis.slice(8)) - Number(von.slice(8)) + 1) / n;
}

/** F4 : die Soll-Stunden eines Arbeitstags aus `bueroSoll`, oder null. */
export function bueroSollTag(konfigMa) {
  const s = bueroSoll(konfigMa);
  return s.tag != null ? s.tag : s.woche != null ? Math.round((s.woche / 5) * 100) / 100 : null;
}

const _r2 = (x) => Math.round((+x || 0) * 100) / 100;
const _monatPlus = (monat, d) => { const [j, m] = monat.split("-").map(Number); const t = new Date(Date.UTC(j, m - 1 + d, 1)); return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}`; };

/** F3 : das Büro-Stundenkonto eines MA bis `bisMonat` — je Monat
 *  `{ monat, soll, ist, saldo, vortrag, stand }`. Soll = Arbeitstage (Mo–Fr)
 *  im Arbeitsverhältnis × Soll/Tag ; Ist = validierte Büro-Stunden + die
 *  bezahlten Abwesenheiten (Urlaub, Krank, Feiertag nach n°272, Schulung) mit
 *  Soll/Tag (`kategorienAusDaten`, ein Tag eine Kategorie). Der Saldo wird ab
 *  dem Monat des Büro-Beginns (einsatzbereichAb, sonst Eintritt) vorgetragen.
 *  NUR ANZEIGE : nichts davon fließt in `bueroLohnMonat`. Ohne Soll : []. */
export function bueroStundenkonto({ sd, maId, bisMonat, eintraege = [], antraege = [], schulungen = [], konfig = {}, einsaetze = [], istKarte = null, befund = null }) {   // B1d : `istKarte` (state:ist) — `ist` est ici le nom des heures faites
  const ma = ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === maId);
  const sollTagAm = (m) => bueroSollTag(konfigImMonat(konfig, m)[maId]), sollTag = sollTagAm(bisMonat);   // P7-LOHN : la condition de chaque mois (AUS : la courante)
  if (!ma || sollTag == null || !/^\d{4}-\d{2}$/.test(String(bisMonat || ""))) return [];
  const beginn = [ma.einsatzbereichAb, ma.eintritt].filter((v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""))).sort().pop();
  let monat = beginn ? beginn.slice(0, 7) : bisMonat;
  if (monat > bisMonat) return [];
  if (monat < _monatPlus(bisMonat, -23)) monat = _monatPlus(bisMonat, -23);   // höchstens 24 Monate
  const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
  const out = []; let stand = 0;
  for (; monat <= bisMonat; monat = _monatPlus(monat, 1)) {
    const n = _tageImMonat(monat), sollTagM = sollTagAm(monat) ?? 0; let tage = 0;
    for (let d = 1; d <= n; d++) {
      const iso = `${monat}-${String(d).padStart(2, "0")}`;
      const wd = new Date(iso + "T12:00:00Z").getUTCDay();
      if (wd === 0 || wd === 6) continue;
      if (ma.eintritt && iso < ma.eintritt) continue;
      if (ma.austritt && iso > ma.austritt) continue;
      tage++;
    }
    const kats = kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen: schulungen || [], buero: eintraege || [], stundenProTag: sollTagM || sollTag, feiertage, einsaetze: einsaetze || [], sd, ist: istKarte, befund });
    const ist = _r2(kats.reduce((a, x) => a + (+x.stunden || 0), 0));
    const soll = _r2(tage * sollTagM);
    const saldo = _r2(ist - soll);
    out.push({ monat, soll, ist, saldo, vortrag: stand, stand: _r2(stand + saldo) });
    stand = _r2(stand + saldo);
  }
  return out;
}

/** Ein geschlossener Monat liest seine Photo : je MA Stunden, Betrag, fix wie
 *  beim Schließen gegraben (ohne Photo : die Rechnung, unverändert). */
export function bueroMitFoto(lohn, foto) {
  const je = (foto && foto.lohn && Array.isArray(foto.lohn.jeMitarbeiter)) ? foto.lohn.jeMitarbeiter : null;
  if (!je) return lohn;
  const out = { ...(lohn || {}) }; const vmaFest = !!foto.lohn.vmaFest;
  for (const z of je) {
    if (!z || !z.maId || z.betrag == null) continue;   // unlesbar gegraben : die Rechnung bleibt
    const alt = out[z.maId] || {};
    out[z.maId] = { erfasst: 0, eintraege: 0, ...alt, stunden: fr2(z.stunden) || 0, betrag: fr2(z.betrag), fix: !!z.fix, ausgleich: +z.ausgleich ? fr2(z.ausgleich) : 0, abwesenheit: +z.abwesenheitStunden > 0 ? { stunden: fr2(z.abwesenheitStunden), betrag: null, je: null } : undefined, ...(vmaFest || z.vmaFest ? { vmaAussendienst: z.vmaAussendienst || undefined } : {}), ausFoto: true };
  }
  return out;
}

// ============================================================
//  30.10.2026 · QCM B6 (Inhaber) — « Principe des quatre yeux au bureau :
//  b) Quatre yeux obligatoires ». Qui a SAISI ou CORRIGÉ en dernier une ligne
//  d'heures de bureau ne la valide pas lui-même : la validation fait compter
//  ces heures pour la paie, elle demande une seconde personne. Le nom de
//  repli « Lohnbüro » (auteur inconnu) ne vaut pas une personne : il ne
//  bloque rien. Rückweg : un autre profil habilité valide ; rien n'est retiré.
// ============================================================
export const VIER_AUGEN_TEXT = "Vier-Augen-Prinzip: Wer Büro-Stunden erfasst oder zuletzt korrigiert hat, kann sie nicht selbst validieren — bitte eine zweite Person.";
export function vierAugenFehler(e, akteur) {
  const wer = String(akteur || "").trim().toLowerCase();
  if (!wer || wer === "lohnbüro") return null;
  if (wer === "zwilling") return tt("Vier-Augen-Prinzip: Der Zwilling ist keine zweite Person. Bitte prüft eine Person.");   // 23.12.2026
  const autoren = [e && e.akteur, e && e.korrigiert && e.korrigiert.von]
    .map((x) => String(x || "").trim().toLowerCase()).filter((x) => x && x !== "lohnbüro");
  return autoren.includes(wer) ? VIER_AUGEN_TEXT : null;
}

// ============================================================
//  11.11.2026 · M1.c-lohn1 (revue complète) — LES AUTRES PORTES SOUS LA FREIGABE.
//  `eintragen`, `bearbeiten` et `pruefen` refusent quand la paie de l'homme est
//  LIBÉRÉE sur le mois (S161-8 : « le chiffre annoncé ne bouge plus »).
//  `monatPruefen` (le bouton « Alle Einträge des Monats validieren »),
//  `pruefungAufheben`, et `loeschen` / `wiederherstellen` d'une ligne VALIDÉE
//  bougeaient ce même chiffre sans poser la question. Même autorité unique
//  (`lohnRepository.freigabeSperre`). Comme cela RETIRE un geste à un profil,
//  c'est livré derrière un interrupteur, AUS par défaut (PROTOCOLE §5).
// ============================================================
export const BUERO_FREIGABE_TUEREN_SCHALTER = "lohn:buero_freigabe_tueren";
async function freigabeTuerenAn() {
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(BUERO_FREIGABE_TUEREN_SCHALTER) === true;
  } catch { return false; }
}
export const BUERO_KORREKTUR_UHR_SCHALTER = "lohn:buero_korrektur_uhr";
async function korrekturUhrAn() {
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(BUERO_KORREKTUR_UHR_SCHALTER) === true;
  } catch { return false; }
}
async function freigabeTuer(e) {
  if (!e || !(await freigabeTuerenAn())) return;
  const sperre = await lohnRepository.freigabeSperre({ monat: String(e.datum).slice(0, 7), mitarbeiterId: e.maId });
  if (sperre) throw new Error(sperre);
}
/** Les heures d'une cloche, à l'allemande : « 7,5 » — jamais « 7.5 ». */
const fh = (h) => String(Math.round((+h || 0) * 100) / 100).replace(".", ",");

// ============================================================
//  14.11.2026 · part P1 P30 (couloir LE-a, lohnein ; écrite par LM, écrivain de buero.js) — 16-M6
//  « MONAT ÜBERNEHMEN » EN UN ENVOI, derrière buero:monat_uebernehmen_sammel (AUS).
//  Source fix/k3-sperre-failclosed (f497b31eec, 94583ad99d, 3bbcae7ccc, 42ab6cff8b), partie buero.js.
//  Le calendrier appelait `eintragen` jour après jour (≈ 21 × 5 allers-retours par homme). Sous AN,
//  `eintragen({ sammel, akteur })` passe ici : les MÊMES gardes une fois par mois et par homme (verrou,
//  Freigabe), chaque journée jugée comme `eintragen` (source connue, heures > 0 et ≤ borne, chevauchement
//  sous P23, clef d'envoi ou contenu identique dans la minute → la ligne existante), UNE écriture, UNE trace.
//  Rend `{ geschrieben: [ligne…], fehler: [{ datum, message }] }`. AUS : `sammel` est ignoré (comme avant).
// ============================================================
export const BUERO_SAMMEL_SCHALTER = "buero:monat_uebernehmen_sammel";
function bueroSammelAn() { try { return p30SchalterAn(BUERO_SAMMEL_SCHALTER); } catch { return false; } }
async function eintragenVieleRoh(eintraege, { akteur } = {}) {
  // La pièce déjà écrite que ce geste REJOUE, ou null — les deux gardes de `eintragen` :
  // la clef d'envoi, sinon (sans clef) le contenu entier dans la minute.
  const schonGeschrieben = (ein, alt) => {
    if (ein.clientRequestId) return alt.find((x) => x && x.clientRequestId === ein.clientRequestId) || null;
    const jetztMs = Date.parse(ein.ts);
    const wie = (x) => String(x == null ? "" : x).trim();
    const gleicherInhalt = Number.isFinite(jetztMs) && alt.find((x) => x && !x.geloescht && !x.clientRequestId
      && Math.abs(jetztMs - Date.parse(x.ts)) <= 60000 && x.maId === ein.maId && x.datum === ein.datum && +x.stunden === ein.stunden
      && wie(x.von) === wie(ein.von) && wie(x.bis) === wie(ein.bis) && wie(x.notiz) === wie(ein.notiz)
      && (x.quelle == null ? null : x.quelle) === (ein.quelle == null ? null : ein.quelle));
    if (gleicherInhalt) return gleicherInhalt;
    return null;
  };
  const liste = Array.isArray(eintraege) ? eintraege : [];
  const fehler = [], neu = [], geschrieben = [];
  const tor = new Map();   // "monat|maId" → message du refus, ou null
  const alt = await _roh.alle();
  const ts = new Date().toISOString();
  for (const e of liste) {
    const datum = String((e && e.datum) || "");
    try {
      if (!e || !e.maId || !datum) throw new Error("Mitarbeiter und Datum sind Pflicht.");
      if (e.quelle != null && !BUERO_QUELLEN.includes(e.quelle)) throw new Error(tt("Unbekannte Quelle"));
      const monat = datum.slice(0, 7), torKey = monat + "|" + e.maId;
      if (!tor.has(torKey)) {
        let grund = null;
        try { await wennOffen(monat); } catch (err) { grund = err.message; }
        if (!grund) grund = await lohnRepository.freigabeSperre({ monat, mitarbeiterId: e.maId });
        tor.set(torKey, grund || null);
      }
      if (tor.get(torKey)) throw new Error(tor.get(torKey));
      const net = e.stunden != null && e.stunden !== ""
        ? Math.max(0, +e.stunden || 0)
        : Math.round((netMinutes(e.von || "", e.bis || "", algoOktAn() ? datum : undefined) / 60) * 100) / 100;   // P1 P21 (AUS) : comme eintragen
      if (!(net > 0)) throw new Error("Keine Stunden — von/bis oder Stundenzahl angeben."); bueroStundenGrenze(net);   // W1-d (16-H1) : la même borne que eintragen
      const ruf = String(e.clientRequestId || "").trim() || null;
      const ein = { id: rid(), maId: e.maId, datum, von: e.von || "", bis: e.bis || "", stunden: net, notiz: e.notiz || "", akteur: akteur || "Lohnbüro", ts };
      if (e.quelle != null) ein.quelle = e.quelle;
      if (ruf) ein.clientRequestId = ruf;
      const schon = schonGeschrieben(ein, [...alt, ...neu]);   // même adresse que `eintragen` : clef d'envoi, sinon contenu entier dans la minute
      if (schon) { geschrieben.push(schon); continue; }
      bueroUeberlappungGrenze([...alt, ...neu], ein);   // P1 P23 (W1D.1, AUS) : comme eintragen, journée par journée
      neu.push(ein); geschrieben.push(ein);
    } catch (err) { fehler.push({ datum, message: err.message }); }
  }
  if (neu.length) {
    await sSet(BUERO_KEY, [...alt, ...neu]);
    const tage = neu.map((x) => x.datum).sort();
    await logEreignis({ domaene: "lohn", aktion: "buero_erfasst", akteur: akteur || "Lohnbüro",
      ref: `${neu[0].maId}|${tage[0]}..${tage[tage.length - 1]}`,
      details: { anzahl: neu.length, stunden: Math.round(neu.reduce((s, x) => s + x.stunden, 0) * 100) / 100, tage, sammel: true } });
    try { queryClient.invalidateQueries({ queryKey: BUERO_QK }); } catch { /* hors React */ }
  }
  return { geschrieben, fehler };
}

/** 25.12.2026 (A6) — die Nettostunden eines Büro-Tags, für die Tür (`eintragen`) und für die Zeile « was das auslöst » im Schirm : EINE Rechnung. */
export function bueroNetto({ von = "", bis = "", stunden = null, datum = null } = {}) {
  if (stunden != null && stunden !== "") return Math.max(0, +stunden || 0);
  return Math.round((netMinutes(von, bis, algoOktAn() ? (datum || null) : undefined) / 60) * 100) / 100;
}
