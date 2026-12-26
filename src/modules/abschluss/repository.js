// ============================================================
//  Repository CLÔTURE DU MOIS — P8
//
//  Un mois clôturé porte sa PHOTO. Rouvrir n'efface pas la photo : elle
//  devient la trace de ce qu'on avait arrêté, et l'écart avec aujourd'hui
//  reste montrable. Effacer la photo à la réouverture rendrait la clôture
//  inutile — il suffirait de rouvrir pour faire disparaître le passé.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { sperrLesen, sperreUnbekanntMelden, sperreFailClosedAn } from "../../lib/sperrLesung.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";   // D1 (13.11) : lohn:glocken_nur_lohn
import { torWache } from "../../lib/torwache.js"; import "./lnDokumente1213.js";   // Z1 N3 (13.12) : la source des LN-documents de la porte (fix:abschluss_ln_dokumente_1213)
import { herkunftFelder } from "../../lib/herkunft.js"; import { schalterAn } from "../../data/backendFlag.js";   // FAUTE-A2-partiels-25 (13.11) : interrupteur en fin de fichier (les numéros de ce fichier sont cités)
import { queryClient } from "../../data/queryClient.js";
import { abschlussFehler, exportKanal, EXPORT_KANAELE, monatLaeuftNoch } from "./logic.js";
// 05.09.2026 · BEFUND LNS-L02 — LA CLOCHE COMPTE CE QUE LA MAISON GARDE.
// Décision 28, mot pour mot : « La cloche compte alors ce que la maison garde,
// plus ce que le journal a vu partir. » Le dépôt tient le premier nombre
// depuis qu'il existe (`gehalteneExporte`) et il tient la seule arithmétique
// qui sache réunir les deux sans compter deux fois le même fichier
// (`glockenDateien`) : la pièce gardée et la ligne du journal se nomment par
// la MÊME clef, celle du dépôt.
import { lohnExportRepository, glockenDateien } from "../dateien/lohnexport.js";
import { darfSchreiben, schreibRollen, DROLE_LABEL } from "../../lib/roles.js";
// 05.09.2026 · DÉCISION 10 — la cloche de la clôture compte les fichiers de
// paie DÉJÀ SORTIS pour ce mois : ils sont dans le journal depuis le n°378
// (`export_csv`, `export_datev`, `export_pdf`, `export_excel`, chacun avec son
// mois dans `ref`). On ne tient pas un second registre de ce que le premier
// sait déjà.
import { logEreignis, verlaufListe } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
// 05.09.2026, S13 : le point de restauration posé AVANT la réouverture d'un
// mois clos. La règle de la photo (et son chemin de retour) vit dans
// lib/backup.js, où vivent les trois autres filets automatiques.
import { monatOeffnenSicherung } from "../../lib/backup.js";
// 03.09 (17 h 30) — LE MOTIF DU VERROU PARLE SIX LANGUES. R05/A8 avait nomme
// la derniere dette du territoire : le refus de droit ASSEMBLAIT la liste des
// profils entre deux fragments allemands, et une clef de dictionnaire ne se
// pose pas sur un fragment de concatenation. Ce commentaire ne recopie AUCUNE
// ancienne chaine : les bancs A8 lisent le TEXTE de ce fichier, une citation
// les ferait mentir.
// Les DEUX parties fixes sont desormais des clefs ; la liste de profils reste
// une DONNEE au milieu. `MonatsAbschluss.jsx` affiche le motif par
// `toast(e.message)` : la phrase est traduite AU MOMENT DU THROW.
import { tt } from "../../i18n.js"; import { heuteIso } from "../../lib/dates.js";   // rev-abschluss TRANCHÉ 2 : le mois courant se lit à Berlin, comme à l'écran

// AUDIT G17 — L ECRAN CACHE LE BOUTON, LE DEPOT NE VERIFIAIT RIEN.
// Fermer un mois fige la photo de la paie : trois profils seulement en ont
// le droit (master, chefin, lohn), et l ecran masque correctement le bouton
// pour les autres. Mais schliessen() acceptait n importe quel akteur : la
// garde vivait dans le composant, pas dans le geste. Le module Kraftstoff
// avait deja tranche autrement pour un acte moins lourd (le Belegverlust
// prend une rolle et refuse). On aligne, sans casser personne : la rolle est
// FACULTATIVE, et seul un appelant qui la fournit se fait juger.
//
// 02.09.2026 — decision de Proprietaire, les 245 : LA PORTE DU MOIS LIT LE REGLAGE
// DE LA MATRICE. L ancienne regle posait la question SANS troisieme argument
// (`darfSchreiben("abschluss", rolle)`) et recitait dans son refus trois
// profils fixes — la Geschaeftsfuehrung, la Lohnbuchhaltung, l Administrator.
// Or `SCHREIB_BEREICHE` est REGLABLE (Wortlaut §14.2 : la regle « peut etre
// changee par l administrateur, le geschaeftsfuehrer ou le chef d equipe ») :
// une surcharge qui RETIRE la Lohnbuchhaltung etait annulee par l argument
// manquant — le mois se fermait quand meme — et une surcharge qui AJOUTE la
// Verwaltung n avait aucun effet. Le refus, lui, mentait sur les profils
// autorises des que la table en nommait d autres. Le depot juge desormais
// contre `schreibRechte` (stammdaten.schreibrechte) et NOMME la liste
// effective. La rolle reste FACULTATIVE : rendre la garde obligatoire est une
// autre decision (question 17), elle n est pas prise ici.
// 03.09.2026 — PROPRIETAIRE TRANCHE (Q26, Q29). LA GARDE DEVIENT OBLIGATOIRE. Un
// appelant qui ne se nommait pas n etait jamais juge : monatSchliessen(mois,
// « Skript ») figeait le mois de paie, et rouvrait un mois fige, sans qu aucun
// des quatorze profils ait a repondre de rien. L ecran passe toujours son
// profil ; le seul appelant nu etait la porte de service, et une porte de
// service qui fige la paie est une porte tout court.
const rolleFehler = (rolle, schreibRechte) => (!rolle
  ? tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt")
  : !darfSchreiben("abschluss", rolle, schreibRechte)
  ? `${tt("Nur")} ${schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("schließen einen Monat")}`
  : null);

export const ABSCHLUSS_KEY = "state:monatsabschluss";   export const LOHN_GLOCKE = Object.freeze(["dispo:lohn"]); const LOHN_GLOCKE_AUS = Object.freeze(["dispo:chefin", "dispo:lohn"]); export const lohnGlocke = () => (lohnMineurAn(LOHN_MINEURS.GLOCKEN_NUR_LOHN) ? LOHN_GLOCKE : LOHN_GLOCKE_AUS);   // D1 (13.11) : AUS = chefin + lohn, comme avant   // m8 (07.11.2026, Wortlaut n°560 ②) : une cloche de paie va au profil Lohn — le master la voit (passtZuWho), la chefin plus

// Q15 — « Un mois qui n'a pas encore eu lieu se ferme » (02.09.2026, agents).
// `abschlussFehler` vérifiait la FORME du mois, jamais sa place dans le
// temps : « 2062-08 » (2062 frappé pour 2026) posait un verrou à trente-six
// ans d'ici. Toute correction de ce mois serait ensuite refusée par
// `korrekturKontext` (durchfuehrung/repository.js) et personne n'irait
// chercher le verrou là-bas. RÈGLE, tranchée par Proprietaire : on refuse TOUT
// mois futur, on autorise le mois COURANT (on ferme le mois où l'on est).
const laufenderMonat = () => {
  // rev-abschluss TRANCHÉ 2 (11.11) : le jour de BERLIN (`heuteIso`), plus l'horloge de l'appareil — à 00 h 30 le 1er à Berlin, le nouveau mois est le mois courant.
  return heuteIso().slice(0, 7);
};
const zukunftFehler = (monat) => (String(monat || "").trim() > laufenderMonat()
  ? "Ein Monat in der Zukunft wird nicht geschlossen" : null);

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "ab-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// ============================================================
//  05.09.2026 · DÉCISION 10 (les 26 du matin) — LA CLOCHE SONNE À LA CLÔTURE
//  DU MOIS, ET NULLE PART AILLEURS.
//
//  « Chefin + Lohn, à la clôture du mois seulement : “September : 2 Dateien,
//  7 Personen”. » (ENTSCHEIDUNGEN-26-2026-09-05.md, A/10, sur S14.)
//
//  MESURÉ (14.fix.json, `offen` ②) : « AUCUN EXPORT DE PAIE NE SONNE […] ni la
//  porte chantier ni la porte bureau n'appellent `notificationsRepository`. Et
//  le texte attendu AGRÈGE deux clics distincts (2 fichiers, 7 personnes) — un
//  seul clic ne peut pas le produire. » C'est précisément pourquoi la décision
//  déplace la cloche : le GESTE qui peut dire « septembre : 2 fichiers » n'est
//  pas l'export, c'est la CLÔTURE — le seul instant où le mois est un tout.
//
//  ON NE TIENT PAS DE SECOND REGISTRE. Le n°378 écrit déjà `export_csv` /
//  `export_datev` / `export_pdf` / `export_excel` au Verlauf, chacun avec son
//  mois (`ref.monat`, LohnBereich.jsx) : le compte se LIT là. Un dépôt de
//  fichiers de paie reste une décision non prise (14.fix.json, `offen` ①) —
//  on ne l'invente pas pour une cloche.
//
//  ET ELLE NE PEUT PAS RETENIR LA CLÔTURE. Le journal illisible, le magasin
//  de notifications plein, l'absence de photo : rien de tout cela n'empêche un
//  mois de se fermer. Le compte non lu vaut « on n'a pas regardé » — la cloche
//  se tait alors sur ce qu'elle ne sait pas, elle ne dit pas zéro.
// ============================================================
// ============================================================
//  05.09.2026 (16 h) · DÉCISION 29 — DEUX CLÔTURES, DEUX CLOCHES, DEUX
//  COMPTES. AUCUNE FUSION.
//
//  « La cloche de clôture compte 7 personnes, le Büro a sa propre clôture —
//  S14 / décision 10 : Deux cloches séparées : une à la clôture chantier, une
//  à la clôture Büro, chacune avec son compte. Aucune fusion, aucun geste
//  lié. » (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 29.)
//
//  CE QUI CLOCHAIT. Le chantier et le bureau sont deux paies séparées depuis
//  le n°143 (« Baustelle und Büro werden GETRENNT gerechnet », deux exports
//  DATEV, deux verrous de mois). Leur unique cloche, elle, comptait TOUT :
//  `exportZaehler` ne regardait que le mois, si bien qu'un DATEV du Büro de
//  septembre gonflait le « 2 Dateien » annoncé à la clôture du CHANTIER — et
//  la clôture du Büro, elle, ne sonnait pas du tout. Un chiffre qui mélange
//  deux paies ne se recoupe avec aucune des deux.
//
//  LE CANAL SE LIT SUR LA PIÈCE, PAS SUR UN SECOND REGISTRE. Le témoin du
//  n°378 nomme déjà son module (`ref.modul`) : « Büro-Stunden » pour la porte
//  du bureau, « Lohn-Monat » pour les quatre portes du chantier. Une ligne
//  sans module — le journal est append-only, celles d'avant n'en portent pas —
//  compte pour le CHANTIER : c'est là qu'elles ont été écrites.
// ============================================================
//  05.09.2026 · BEFUND LNS-L03 — la règle du canal a descendu chez les pures
//  (`./logic.js`), sans changer d'un caractère. Le DÉPÔT des fichiers de paie
//  en a besoin pour la même raison que la cloche — ranger deux paies sous deux
//  clefs — et il ne peut pas importer CETTE porte-ci, qui lit désormais le
//  dépôt. Les deux noms sortent toujours d'ici : aucun appelant ne bouge.
export { exportKanal, EXPORT_KANAELE };

/** Combien de fichiers de paie de CE mois sont déjà sortis, d'après le
 *  journal. `verlauf` = les entrées du domaine « lohn ».
 *  `kanal` (décision 29) : « baustelle » ou « buero » — absent, on compte les
 *  deux, et c'est ce que faisait cette porte avant la décision. */
export function exportZaehler(verlauf, monat, kanal = null) {
  const m = String(monat || "").trim();
  if (!m) return 0;
  const k = kanal == null ? null : String(kanal);
  return (Array.isArray(verlauf) ? verlauf : []).filter((e) => e
    // n°378 : le code s'écrit `export_<art>` ; les lignes d'avant le 03.09
    // portent encore « export <art> », et elles comptent tout autant.
    && /^export[_ ]/.test(String(e.aktion || ""))
    && e.ref && String(e.ref.monat || "").trim() === m
    && (k == null || exportKanal(e.ref) === k)).length;
}

/** Le texte de la cloche : « 2 Dateien · 7 Personen ». Chaque moitié ne
 *  paraît que si elle est CONNUE — un « 0 Dateien » affirmerait qu'on a
 *  regardé, et le journal peut très bien n'avoir pas pu être lu. */
export function abschlussMeldungText(dateien, personen) {
  const teile = [];
  if (dateien != null) teile.push(`${dateien} ${tt(dateien === 1 ? "Datei" : "Dateien")}`);
  if (personen != null) teile.push(`${personen} ${tt("Personen")}`);
  return teile.join(" · ");
}

const kv = {
  async list() { return sGet(ABSCHLUSS_KEY, {}); },

  async fuerMonat(monat) {
    const S = await sGet(ABSCHLUSS_KEY, {});
    return (S || {})[String(monat == null ? "" : monat).trim()] || null;   // 11.11.2026 · mod-abschluss F3 : « 2026-08 » et « 2026-08 » entouré d'espaces sont le MÊME mois
  },

  /** FERMER le mois. `erzwungen` : on ferme malgré des points ouverts — c'est
   *  permis (la vie ne s'arrête pas), mais c'est ÉCRIT. */
  // 03.09.2026 — LA SIGNATURE DISAIT ENCORE « FACULTATIF ». Depuis Q29 la
  // garde est OBLIGATOIRE (`rolleFehler` refuse `!rolle`), mais le paramètre
  // gardait `rolle = null` : une valeur par défaut annonce à qui lit la
  // signature que l'argument peut être omis — exactement ce que la garde
  // interdit. Le paramètre RESTE (il est lu), il n'a plus de défaut : la
  // signature dit désormais la même chose que le corps.
  async schliessen({ monat, schnappschuss, akteur, erzwungen = false, notiz, rolle, schreibRechte = null, hintergrund = false }) {
    const rf = rolleFehler(rolle, schreibRechte); monat = String(monat == null ? "" : monat).trim();   // mod-abschluss F3 : la forme était jugée sur le mois NETTOYÉ, le verrou posé sous la clé BRUTE — un verrou que personne ne lit
    if (rf) throw new Error(rf);
    const fehler = abschlussFehler({ monat }) || zukunftFehler(monat) || laufendZuFehler(monat) || ((erzwungen && erzwungenNotizAn() && !String(notiz == null ? "" : notiz).trim()) ? "Ein erzwungener Abschluss braucht eine Notiz (Begründung)." : "");   // FAUTE-A2-partiels-25 : sous EIN, « erzwungen » exige son motif (règle 17-M3) À LA PORTE
    if (fehler) throw new Error(fehler);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (alt && alt.status === "geschlossen") throw new Error("Monat ist bereits geschlossen");   const gesehen = schnappschuss ? Number(schnappschuss.offenBeimSchliessen) : NaN; if (!erzwungen && Number.isFinite(gesehen)) { const { offeneFaelleLesen } = await import("../lohn/klaerung.js"); const offen = await offeneFaelleLesen(monat); if (offen.length > gesehen) throw new Error(tt("Inzwischen ist eine Lohn-Klärung dieses Monats offen — bitte neu prüfen oder mit Grund trotzdem schließen.")); }   // PR-gf-c-08 : relu AU MOMENT d’écrire, la photo de l’écran peut dater d’avant la boîte
    const jetzt = new Date().toISOString();
    const neu = {
      // CORRECTION 08.08 (500 scénarios, famille 08) : l'enregistrement était
      // reconstruit À NEUF, seul le `verlauf` était repris. Un mois rouvert
      // puis refermé perdait donc EN SILENCE qui l'avait rouvert et pourquoi —
      // et l'écran, qui lit `wiedergeoeffnetGrund`, n'avait plus rien à
      // montrer. Ce qui a eu lieu ne cesse pas d'avoir eu lieu parce qu'on
      // referme : on part de l'ancien, et on n'écrase que ce que CETTE
      // clôture redéfinit vraiment.
      ...(alt || {}),
      monat, status: "geschlossen",
      // 02.09.2026 — decision de Proprietaire, les 245 : REFERMER SANS PHOTO NE
      // DETRUIT PLUS CELLE QU ON AVAIT ARRETEE. L ancienne regle — la ligne
      // `schnappschuss: schnappschuss || null` — remplace ici : elle partait
      // bien de l ancien enregistrement (correctif du 08.08 ci-dessus), puis
      // ecrasait la photo heritee par `null` des que l appelant n en
      // fournissait pas. L en-tete de ce fichier promet pourtant, depuis
      // toujours : « Rouvrir n efface pas la photo ». `oeffnen` tenait
      // parole ; la cloture SUIVANTE, non. Aout ferme a 709,29 EUR, rouvert
      // pour corriger un Abzug, referme par un appelant nu (script, porte
      // legacy, reprise apres panne) : la porte d export rendait
      // « geschlossen;;;; » et les 50,62 EUR d ecart partaient chez le
      // Steuerberater sans un mot. On n ecrase que si l on APPORTE.
      schnappschuss: schnappschuss || (alt && alt.schnappschuss) || null,
      erzwungen: !!erzwungen,
      notiz: notiz || null,
      geschlossenVon: akteur || null, geschlossenAm: jetzt,
      // Historique des ouvertures/fermetures : qui a touché à quoi, et quand.
      verlauf: [...((alt && alt.verlauf) || []),
        { id: uid(), aktion: "geschlossen", akteur: akteur || null, ts: jetzt, erzwungen: !!erzwungen, ...(erzwungenNotizAn() ? { notiz: notiz || null } : {}) }],   // FAUTE-A2-partiels-25 : sous EIN, chaque clôture garde SON motif dans le verlauf (une re-clôture n'efface plus l'ancien)
      ...herkunftFelder(akteur, jetzt),
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    // n°158 + « le journal PRIVÉ » (02.09.2026, agents). Le module tenait son
    // historique DANS l'enregistrement du mois : lisible par le seul écran de
    // clôture de ce mois-là, absent du Verlauf dont le titre annonce « Jede
    // Entscheidung der App steht hier », et absent de tout export de trace.
    // Le voisin le faisait déjà pour un geste identique (lohn/buero.js,
    // `buero_monat_geschlossen`) : on écrit dans le MÊME domaine, puisque
    // c'est le mois de PAIE qu'on fige — le journal universel le nomme et
    // l'icône du domaine existe déjà.
    let verlaufFehler = null; try { await logEreignis({   // 11.11.2026 · mod-abschluss F4 : le verrou est ÉCRIT ; un journal en panne ne le défait pas et ne retient ni la cloche ni les livres (la trace reste dans `verlauf` du mois)
      domaene: "lohn", aktion: "lohn_monat_geschlossen", akteur: akteur || null,
      ref: monat, vorher: alt ? alt.status || "offen" : "offen", nachher: "geschlossen",
      grund: neu.notiz || null,
      details: { erzwungen: !!erzwungen, offenBeimSchliessen: (schnappschuss && schnappschuss.offenBeimSchliessen) ?? null },
    }); } catch (e) { verlaufFehler = String((e && e.message) || e).slice(0, 160); console.warn("[abschluss] Verlauf", e); }   // rev-abschluss TRANCHÉ 3 : l'écran le DIT
    // DÉCISION 10 — la cloche, ici et seulement ici. Deux destinataires nommés
    // par Proprietaire ; deux ids déterministes, pour qu'un mois refermé remplace
    // son avis au lieu d'en empiler un second.
    // DÉCISION 29 — et ce sont les fichiers du CHANTIER qu'elle compte. La
    // clôture du Büro a la sienne (lohn/buero.js#monatSchliessen), avec son
    // propre compte et son propre identifiant : aucune fusion, aucun geste
    // lié. L'identifiant porte déjà son canal (`lohn-monat-geschlossen:…`),
    // celui du bureau porte le sien — un rejeu ne peut donc sonner deux fois,
    // et les deux cloches ne peuvent pas s'écraser l'une l'autre.
    // BEFUND LNS-L02 — le compte réunit les DEUX moitiés de la décision 28 :
    // les pièces que la maison GARDE pour ce canal, et les départs que le
    // journal a vus. Un fichier qui est dans les deux ne compte qu'une fois —
    // c'est la clef du dépôt qui les identifie, pas leur provenance.
    let dateien = null;
    try { dateien = glockenDateien(await lohnExportRepository.liste(),
      await verlaufListe("lohn"), monat, "baustelle"); }
    catch { /* dépôt ou journal illisible : on se tait sur le compte, on sonne quand même */ }
    const personen = (neu.schnappschuss && neu.schnappschuss.lohn
      && neu.schnappschuss.lohn.mitarbeiter != null)
      ? neu.schnappschuss.lohn.mitarbeiter : null;
    const text = abschlussMeldungText(dateien, personen);
    for (const an of lohnGlocke()) {   // m8 (07.11.2026, Wortlaut n°560 ②) : Lohn + master, plus la chefin
      try {
        await notificationsRepository.sende({
          an, typ: "lohn_monat_geschlossen", prioritaet: "wichtig",
          id: `lohn-monat-geschlossen:${monat}:${an}`,
          titel: `${tt("Lohnmonat geschlossen")} — ${monat}`,
          text, ziel: { view: "lohn" },
        });
      } catch (e) { console.warn("[abschluss] Meldung", e); }
    }
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    // 12.09.2026, DÉCISION ⑤ (Wortlaut 197) : au Monatsabschluss, le livre du
    // mois de CHAQUE Abteilung se produit et s'archive de lui-même. Import
    // dynamique (dokumentation lit abschluss : pas de cycle au chargement) ;
    // une Abteilung qui échoue est nommée dans la trace, la clôture tient.
    // AUDIT 17-H2 (30.10.2026) — avec `hintergrund`, le mois est clos dès le verrou écrit ; les livres
    // suivent (`archivLaeuft`), toujours EN SÉRIE (même clé), et ne rejettent jamais (`monatsBuecher`, fin de fichier).
    const archiv = monatsBuecher({ monat, akteur, rolle });
    if (hintergrund) return { ...neu, dokumentationen: null, archivLaeuft: archiv, ...(verlaufFehler ? { verlaufFehler } : {}) };
    return { ...neu, dokumentationen: await archiv, ...(verlaufFehler ? { verlaufFehler } : {}) };
    // (ligne neutre : les numéros de ligne de ce fichier sont cités par LAUF-4/drehbuch)
  },

  /** ROUVRIR — jamais en silence : un motif est exigé. Rouvrir un mois
   *  clôturé, c'est toucher à des chiffres sur lesquels quelqu'un s'est déjà
   *  appuyé (une paie versée, une facture partie). */
  // 03.09.2026 — même correction qu'à `schliessen` ci-dessus (Q29) : rouvrir
  // un mois de paie est le geste JUMEAU de le fermer, il passe par la même
  // `rolleFehler`, il perd donc le même défaut de paramètre.
  async oeffnen({ monat, grund, akteur, rolle, schreibRechte = null, ausgezahlt = null }) { monat = String(monat == null ? "" : monat).trim();   // mod-abschluss F3
    const rf = rolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (!alt || alt.status !== "geschlossen") throw new Error("Monat ist nicht geschlossen");
    if (!grund || !String(grund).trim()) throw new Error("Grund ist Pflicht");
    // ============================================================
    //  05.09.2026, S13 — LE FILET AVANT LA PORTE.
    //
    //  Mesuré à l'écran (S13, cellule « Backup » : « 1 sauvegarde avant
    //  reouverture · point de restauration daté »). Rouvrir un mois clos rend
    //  modifiables les heures, les taux et les suppléments de tout un mois,
    //  pour tous les hommes — sur des chiffres que quelqu'un a déjà employés.
    //  C'est le SEUL geste de cette famille qui n'avait aucun chemin de retour :
    //  la remise à zéro, le Werksreset et la restauration photographient tous
    //  avant d'agir (lib/backup.js). On aligne, et on aligne avant d'écrire :
    //  une photo prise après la réouverture ne serait plus le mois clos.
    //
    //  ELLE NE SE RATE PAS EN SILENCE — ET ELLE NE BLOQUE PAS LA CORRECTION.
    //  Deux réponses étaient possibles quand la photo ne se prend pas (quota
    //  plein, magasin qui refuse) : refuser de rouvrir, ou rouvrir sans filet.
    //  La première ferait d'un incident de stockage un mois de paie qu'on ne
    //  peut plus corriger — le contraire du service rendu. La maison choisit
    //  donc la seconde, à une condition : que le manque soit ÉCRIT. La ligne
    //  de Verlauf porte `sicherungVom: null` ET le motif de l'échec, et
    //  l'enregistrement du mois ne montrera aucune date de retour — jamais un
    //  filet qu'on croit là et qui n'y est pas.
    // ============================================================
    let sicherung = null, sicherungFehler = null;
    try {
      sicherung = await monatOeffnenSicherung({ monat, grund: String(grund).trim(), wer: akteur });
    } catch (e) {
      sicherungFehler = (e && e.message) || String(e);
      console.warn("[abschluss] Wiederherstellungspunkt", e);
    }
    const sicherungVom = (sicherung && sicherung.backup && sicherung.backup.erstelltAm) || null;
    const jetzt = new Date().toISOString(), antwort = alt.ausgezahlt === "ja" ? null : ausgezahlt === "ja" || ausgezahlt === "nein" ? ausgezahlt : null;   // une fois payé, le mois le reste
    const neu = {
      ...alt, status: "offen",
      // « Un mois rouvert porte encore le nom de son fermeur » (02.09.2026,
      // agents). `...alt` laissait `geschlossenVon`, `geschlossenAm` et
      // `erzwungen` intacts : le statut disait « offen », les champs disaient
      // « fermé en force par la Geschäftsführung ». Tout lecteur qui teste un
      // CHAMP plutôt que le statut concluait « fermé ». Un mois ouvert n'a pas
      // de fermeur — et rien n'est perdu : `verlauf` ci-dessous garde qui
      // avait fermé, quand, et si c'était en force.
      geschlossenVon: null, geschlossenAm: null, erzwungen: false,
      // La photo RESTE : c'est elle qui permet de montrer l'écart ensuite.
      wiedergeoeffnetVon: akteur || null, wiedergeoeffnetAm: jetzt,
      wiedergeoeffnetGrund: String(grund).trim(),
      ...(antwort ? { ausgezahlt: antwort } : {}),   // D1 (24.12) : « Wurde dieser Monat schon ausgezahlt? » — « nein » : l'Ausgleich compte depuis la dernière clôture (lohn/lohnAusgleich.js)
      // S13 : la date du point de restauration entre dans l'enregistrement du
      // mois — l'écran du mois peut ainsi dire OÙ l'on revient sans aller
      // interroger la Diagnose, et un mois refermé la garde (`...alt`).
      sicherungVorOeffnenVom: sicherungVom,
      verlauf: [...(alt.verlauf || []),
        { id: uid(), aktion: "geoeffnet", akteur: akteur || null, ts: jetzt, grund: String(grund).trim(),
          sicherungVom, sicherungFehler, ...(antwort ? { ausgezahlt: antwort } : {}) }],
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    // n°158 — lever un verrou est une décision : elle sort du module.
    let verlaufFehler = null; try { await logEreignis({   // mod-abschluss F4 : idem — le mois EST rouvert, la cloche doit partir
      domaene: "lohn", aktion: "lohn_monat_wieder_geoeffnet", akteur: akteur || null,
      ref: monat, vorher: "geschlossen", nachher: "offen", grund: String(grund).trim(),
      details: { geschlossenVon: alt.geschlossenVon || null, geschlossenAm: alt.geschlossenAm || null,
        // S13 : la trace NOMME le filet par sa date — sans quoi « il y a un
        // point de restauration » resterait une parole d'écran. Et quand il
        // n'y en a pas, elle le dit aussi : c'est la moitié qui manque le plus
        // souvent aux journaux.
        sicherungVom, sicherungFehler, ...(antwort ? { ausgezahlt: antwort } : {}) },
    }); } catch (e) { verlaufFehler = String((e && e.message) || e).slice(0, 160); console.warn("[abschluss] Verlauf", e); }   // rev-abschluss TRANCHÉ 3 : l'écran le DIT
    // 23.09.2026 (Gate Sweep ⑩) — ET CEUX QUI ONT APPRIS LA CLÔTURE APPRENNENT
    // LA RÉOUVERTURE. La Geschäftsführung et la Lohnbuchhaltung ont reçu
    // « Lohnmonat geschlossen » ; le mois rouvert, cette cloche affirmait un
    // verrou qui n'existe plus, pendant que les heures d'un mois déjà payé
    // redevenaient modifiables. MÊME id que l'avis de clôture : il n'est pas
    // doublé, il est REMPLACÉ par son issue, avec le motif.
    for (const an of lohnGlocke()) {   // m8 (07.11.2026, Wortlaut n°560 ②) : Lohn + master, plus la chefin
      try {
        await notificationsRepository.sende({
          an, typ: "lohn_monat_wieder_geoeffnet", prioritaet: "wichtig",
          id: `lohn-monat-geschlossen:${monat}:${an}`,
          titel: `${tt("Lohnmonat wieder geöffnet")} — ${monat}`,
          text: String(grund).trim(), ziel: { view: "lohn" },
        });
      } catch (e) { console.warn("[abschluss] Meldung", e); }
    }
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    return verlaufFehler ? { ...neu, verlaufFehler } : neu;   // TRANCHÉ 3 : rendu, jamais écrit au magasin
  },

  /** Le mois est-il verrouillé ? Une seule question, posée partout où l'on
   *  s'apprête à modifier quelque chose de daté. */
  async istGeschlossen(monat) {
    if (!sperreFailClosedAn()) { const a = await kv.fuerMonat(monat); return !!(a && a.status === "geschlossen"); }   // P27 : AUS = la lecture d'avant, mot pour mot
    const s = await sperrStandVon(monat); return s !== "offen";   // P27 (K3 SPERRE-FAILCLOSED, 17-M4) : « unbekannt » n'ouvre pas — la règle, fin du fichier
  },
};

export const abschlussRepository = seriellesRepository(ABSCHLUSS_KEY, kv,
  { nurLesen: ["list", "fuerMonat", "istGeschlossen"],
  // 17.09.2026 — la garde du domaine, devant le magasin (lib/torwache.js).
  // Fermer et rouvrir un mois est deja le domaine `abschluss` : la porte
  // le demande maintenant elle-meme, et plus seulement l'ecran.
  wache: torWache("abschluss"),
});

// ============================================================
//  AUDIT 17-H2 (30.10.2026) — EN FIN DE FICHIER : les lignes au-dessus sont
//  citées par numéro (LAUF-4/drehbuch), rien ne se décale.
// ============================================================
/** Les livres du mois de chaque Abteilung (décision ⑤, Wortlaut 197). Import
 *  dynamique (dokumentation lit abschluss : pas de cycle au chargement). Une
 *  Abteilung qui échoue est nommée ; la promesse ne rejette JAMAIS. */
async function monatsBuecher({ monat, akteur, rolle }) {
  try {
    const { dokumentationRepository } = await import("../dokumentation/repository.js");
    return await dokumentationRepository.monatArchivieren({ monat, akteur, drole: rolle || "master" });
  } catch (e) {
    console.warn("[abschluss] Dokumentationen des Monats", e);
    return { archiviert: [], fehler: [{ abteilung: "alle", fehler: String((e && e.message) || e).slice(0, 160) }] };
  }
}

/** AUDIT 17-H2 — LE RÉSULTAT DES LIVRES DU MOIS, EN UNE PHRASE. Avant, personne
 *  ne lisait `dokumentationen.fehler` : le toast disait toujours « geschlossen ».
 *  `null` quand il n'y a rien à dire (rien lu). */
export const archivMeldung = (d) => {
  if (!d) return null;
  const ok = (d.archiviert || []).length;
  const fehler = d.fehler || [];
  if (fehler.length) {
    return { typ: "err", text: `${tt("Monatsbücher:")} ${fehler.length} ${tt("nicht archiviert")}`
      + ` (${fehler.map((f) => f.abteilung).join(", ")}) — ${ok} ${tt("archiviert")}` };
  }
  return { typ: "ok", text: `${tt("Monatsbücher archiviert:")} ${ok}` };
};

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-25 — « ERZWUNGEN » SANS MOTIF.
//  La porte acceptait `erzwungen:true` sans `notiz` (la règle 17-M3 n'était
//  tenue que par dialogTexte.js), et une re-clôture écrasait l'ancien motif
//  sans que le `verlauf` du mois le garde. Interrupteur
//  read_from["abschluss.erzwungen_mit_notiz"] = "an"
//  (docs/schalter/abschluss-erzwungen-mit-notiz.md). Absent = AUS : la
//  porte d'avant, mot pour mot.
// ============================================================
export const ERZWUNGEN_NOTIZ_SCHALTER = "abschluss.erzwungen_mit_notiz";
function erzwungenNotizAn() { try { return schalterAn(ERZWUNGEN_NOTIZ_SCHALTER); } catch { return false; } }

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-20 (OUI M1 …4q8n) — LE MOIS COURANT
//  SE FERMAIT PAR LE DÉPÔT. L'écran refuse « Monat schließen » tant que le
//  mois court (AUD-D16-G5-002), mais la porte du dépôt l'acceptait (Q15) :
//  un appel direct, un second onglet ou un geste de fond fermait un mois
//  qui reçoit encore ses Schichten. Sous EIN, la porte dit la même chose
//  que l'écran, au jour de Berlin. Sous AUS (défaut), la porte d'avant,
//  mot pour mot. Aucune migration. Fiche : docs/schalter/abschluss-laufender-monat-zu.md
// ============================================================
export const LAUFENDER_MONAT_ZU_SCHALTER = "abschluss.laufender_monat_zu";
function laufenderMonatZuAn() { try { return schalterAn(LAUFENDER_MONAT_ZU_SCHALTER); } catch { return false; } }
function laufendZuFehler(monat) {
  if (!laufenderMonatZuAn()) return null;
  return monatLaeuftNoch(monat, heuteIso()) ? "Monat schließen — erst nach dem Monatsende möglich" : null;
}

// ============================================================
//  14.11.2026 · P1 P27 (train 41, couloir LE-a ; source K3 SPERRE-FAILCLOSED,
//  Audit 17-M4, 16-K5, fix/k3-sperre-failclosed f497b31eec) — LE MOIS EST
//  « zu », « offen » OU « unbekannt ». `istGeschlossen` (la question posée
//  par la cinquantaine de gardes de la maison) en est la lecture fail-closed :
//  seul « offen » ouvre. Avant, une lecture tombée (401, délai, 5xx) rendait
//  le repli `{}` — le mois clos se lisait ouvert. Hors ligne, le dernier état
//  connu fait foi (lib/sperrLesung.js) ; `streng` le refuse aussi.
//  Sous AUS `lohn:sperre_failclosed` (défaut) : `istGeschlossen` d'avant.
// ============================================================
async function sperrStandVon(monat, { streng = false, gelesen = null } = {}) {
  const { wert, sicher } = await (gelesen || sperrLesen(ABSCHLUSS_KEY, {}, { streng }));
  const a = (wert || {})[monat] || null;
  if (a && a.status === "geschlossen") { monatStandMerken(monat, "zu"); return "zu"; }
  if (sicher) { monatStandMerken(monat, "offen"); return "offen"; }
  if (!streng && String(monat) === heuteIso().slice(0, 7) && netzStumm()) { monatStandMerken(monat, "offen"); return "offen"; }   /* Z3 26.12 (netz:nicht_warten_1226) : im Tunnel wie ohne Netz ; der laufende Monat schließt erst nach seinem Ende */
  sperreUnbekanntMelden(ABSCHLUSS_KEY, monat); monatStandMerken(monat, "unbekannt");   // 24.12 (fix:monat_ungelesen_1224) : retenu pour que le refus dise « nicht gelesen »
  return "unbekannt";
}
/** Le stand du verrou, pour qui veut DIRE le doute (écran) au lieu de le taire. */
abschlussRepository.sperrStand = sperrStandVon;
/** Z4 25.12 : la lecture part MAINTENANT, le mois se dit après ; le même jugement que istGeschlossen */
abschlussRepository.geschlossenLeser = () => { const streng = sperreFailClosedAn(), p = streng ? sperrLesen(ABSCHLUSS_KEY, {}) : kv.list(); p.catch(() => {}); return async (monat) => { if (streng) return (await sperrStandVon(monat, { gelesen: p })) !== "offen"; const a = ((await p) || {})[monat]; return !!(a && a.status === "geschlossen"); }; };
/** 28.11.2026 (lohn:urlaub_mois_clos_fige_1128, AUS : le registre n'est pas posé) — chaque lecture de la carte du verrou
 *  pose aussi les mois clos du congé (verwaltung/urlaubMonatZu.js). La lecture rendue ne change pas. */
const _abschlussListeLesen = abschlussRepository.list;
abschlussRepository.list = async (...a) => { const r = await _abschlussListeLesen(...a); try { urlaubMonateZuMerken(r, sperrSicher(ABSCHLUSS_KEY)); } catch { /* registre seul */ } return r; };   // une lecture tombée (repli {}) ne pose rien
import { urlaubMonateZuMerken } from "../verwaltung/urlaubMonatZu.js"; import { sperrSicher } from "../../lib/sperrLesung.js"; import { monatGelesen, monatLadenSetzen, monatStandMerken } from "../../lib/monatUngelesen1224.js"; import { aufLeseFehler, leseFehlerErneut, leseFehlerFuer } from "../../lib/leseFehler.js";
/** « Erneut laden » (lib/monatUngelesen1224.js) : la clé relue, puis l'autorité redemandée. Et quand la panne de cette clé est levée d'elle-même, les écrans redemandent. */
monatLadenSetzen(async (monat) => { await leseFehlerErneut([ABSCHLUSS_KEY]); const stand = await sperrStandVon(monat); if (stand !== "unbekannt") { monatGelesen(); try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ } } return stand; });
aufLeseFehler(() => { try { if (!leseFehlerFuer(ABSCHLUSS_KEY) && sperrSicher(ABSCHLUSS_KEY)) monatGelesen(); } catch { /* doublure de banc */ } });
import * as speicherNetz from "../../lib/storage.js";
function netzStumm() { try { return speicherNetz.netzStummJetzt() === true; } catch { return false; } }
