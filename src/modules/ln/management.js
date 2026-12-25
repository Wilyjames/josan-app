// ============================================================
//  Leistungsnachweis — logique pure côté LN-Management (PLAN-V2
//  §2.4 / §4.3 « LN-Management », P4 ; cahier §13/§14).
//
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
//    « le bereicht du lN -management doit etre completement retravaillé ici il
//      est tres superficiel. […] doit lui permetre de bearbeiten a 100% tout
//      les chantiers qui nont pas encore de LN.. il doit avoir tout les outils
//      neccessaires pour l y aider. pour chaque chantier qui n a pas de LN il
//      doit pouvoir ecrire au sakra […] avoir acces au Anprechspartner du
//      baustelle , son numero de tel ou son mail.. »
//    « lorsque un Ln est upload par un Sakra sur un shicht le LN peut etre juste
//      mais mal zugeornen par le sakra dans ce cas le LN management doit pouvoir
//      juste bien le zuordnen au bon chantier. on doit avoir un verlauf […] pour
//      savoir qui a fait quoi […] accessible pr l administrateur , le
//      geschaffuhrung et le chef d equipe. »
//
//  RÉTROCOMPATIBILITÉ : on lit/écrit la MÊME source que le LNView v1 :
//    · le rec v1 dans state:ln (map `${tag}|${bi}|${d}`),
//    · le haken LN/RE dans week.blocks[bi].days[d].ln / .re.
//  Le cycle v2 (angefordert/eingereicht/abgelehnt/akzeptiert) est un mapping de
//  lecture (mapStatus) ; aucune écriture ne renomme un champ v1.
//  Fonctions pures, testables sans React.
// ============================================================
import { tagNachweisbar, tagZaehltAlsBaustellentag } from "../../lib/tagMarken.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js"; import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { statusWirkung, isSakraFn, maByName } from "../../lib/lohn.js";
import { isX, clean, gleicherName } from "../../lib/format.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { lnKey, mapStatus, traegtLn, deckenderLn, lnVorhanden, LN_AKZEPTIERT_ST, lnRecMitInhalt } from "./logic.js"; import { lnStatusListe, lnPlanxZuPruefenAn } from "./planxZuPruefen.js";   // L3 v2 (C10) : ln:planx_zu_pruefen_1130 (AUS)
import { lnStandVon } from "./lnZahlen1223.js"; import { abgelehnteTage, durchBoxAkzeptiert, offeneNotierteTage } from "./abgelehnteTage.js";
import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js";
import { sidFuer } from "../../lib/schichtId.js";
// 24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : la MÊME autorité
// que le Statistik-Modul (statistik/sammler.js) pour « cette Zuordnung
// compte-t-elle déjà, ou attend-elle encore une libération humaine ? »
// (Wortlaut 25.07, §34). Une seconde lecture recopiée ici aurait fini par
// diverger au premier champ ajouté au sidecar `state:tankbelegzuordnung`.
import { istZuordnungFreigegeben } from "../kraftstoff/logic.js"; import { startAbweichungText } from "../kraftstoff/startAbweichung.js";   // HOTFIX 10.12
import { istStorniert } from "../../lib/istStorniert.js";   // 13.11 · A3-lib-09 : « storniert » se lit plié, comme la paie

// n°94 : désigner UNE personne pour une box — le Sakra d'abord, le BÜP à
// défaut. Les deux portent le Nachweis (`traegtLn`) ; quand il faut n'en
// nommer qu'un, le Sakra reste le premier appelé.
const traegerVor = (liste = []) => (liste || []).find((e) => isSakraFn(e && e.funktion))
  || (liste || []).find((e) => traegtLn(e && e.funktion)) || null;

// ------------------------------------------------------------
//  Motifs de rejet standardisés (ln_ablehnungsgruende / PLAN-V2 §2.4)
//  → liste fermée + note libre ; alimente les stats qualité par Sakra (P5).
// ------------------------------------------------------------
export const ABLEHNUNG_GRUENDE = [
  { id: "unleserlich",        label: "Unleserlich / schlechte Qualität" },
  { id: "unvollstaendig",     label: "Unvollständig (Zeiten fehlen)" },
  { id: "unterschrift_fehlt", label: "Unterschrift fehlt" },
  { id: "falsches_datum",     label: "Falsches Datum" },
  { id: "falsche_baustelle",  label: "Falsche Baustelle" },
  { id: "falsches_formular",  label: "Falsches Formular" },
  { id: "sonstiges",          label: "Sonstiges (siehe Notiz)" },
];
export const grundLabel = (id) =>
  (ABLEHNUNG_GRUENDE.find((g) => g.id === id) || {}).label || id || "";

// ------------------------------------------------------------
//  Ansprechpartner du Baustelle (Wortlaut : « toute la ligne
//  Ansprechspartner » — nom, tél, mail, clic-pour-appeler/mailer).
//  Source v1 : texte libre par jour `days[d].ap` (« Name · Tel »).
//  P1 : la table baustellen.ansprechpartner (jsonb) prendra le relais.
// ------------------------------------------------------------
/** Parse « Hr. Weber · 0170 5551212 · weber@infrago.de » → {name,tel,mail,roh}. */
export function parseAnsprechpartner(roh) {
  const s = String(roh || "").trim();
  if (!s) return null;
  const mail = (s.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/) || [""])[0];   // MOD-LN 1111 · 9 : un tiret dans le domaine (strabag-rail.com) coupait l'adresse ; le point final de phrase n'en fait pas partie
  const tel = ((s.replace(mail, "")).match(/\+?\d[\d\s/().-]{5,}\d/) || [""])[0].trim();
  let name = s;
  if (mail) name = name.replace(mail, "");
  if (tel) name = name.replace(tel, "");
  name = name.replace(/[·|,;]+/g, " ").replace(/\s{2,}/g, " ").trim();
  return { roh: s, name, tel, mail };
}

// Liens tel:/mailto: — source UNIQUE dans lib/kontakt.js (réexportés ici pour
// compat : l'API management.telHref/mailHref reste stable, + waHref pour WhatsApp).
export { telHref, mailHref, waHref } from "../../lib/kontakt.js";

// ------------------------------------------------------------
//  File de travail « Baustellen ohne LN/RE » (objectif : bearbeiten à
//  100 % tous les chantiers sans LN). Une entrée par Baustellen-Tag réel.
// ------------------------------------------------------------
// Rang de tri « à traiter d'abord » : Prüfung en attente, puis rejets à
// relancer, puis LN manquant, puis RE manquant, puis complet, puis non zählend.
function rangOf(e) {
  if (!e.zaehlt) return 6;
  if (e.lnStatus === "eingereicht") return 0; // fichier reçu → à prüfen
  if (e.lnStatus === "abgelehnt") return 1;    // rejeté → Sakra doit corriger
  if (e.needsLn) return 2;                      // angefordert (manquant)
  if (e.needsRe) return 3;                      // LN ok, RE manquant
  return 5;                                     // complet
}

/** Toutes les Baustellen-Tage réels d'une semaine + statut LN/RE dérivé,
 *  Sakra, Ansprechpartner et données de contact. Triés « à traiter d'abord ».
 *  @param week   semaine legacy (blocks/days)
 *  @param lnState map state:ln (rec v1)
 *  @param sd     stammdaten (pour tel/mail du Sakra) — optionnel */
export function lnManagementListe(week, lnState = {}, sd = null, dokumente = null, jetzt = new Date()) {
  if (!week || !week.blocks) return [];
  const eins = weekEinsaetzeGemerkt(week);
  const out = [];
  const abgeleitete = abgeleiteteLnIndex(dokumente);
  (week.blocks || []).forEach((b, bi) => { if (!b) return;
    const fallback = (b.titles || []).find(Boolean) || "Baustelle " + (bi + 1);
    // Ansprechpartner appartient au Baustellenbox : hérite sur les jours sans
    // valeur (1er jour renseigné du bloc — nom · tél · mail).
    let boxAp = null;
    for (let dd0 = 0; dd0 < 7; dd0++) {
      const p = parseAnsprechpartner(((b.days && b.days[dd0]) || {}).ap);
      if (p) { boxAp = p; break; }
    }
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(tagZaehltAlsBaustellentag(b, d) || (tagNachweisbar(b, d) && (lnRecMitInhalt(lnState[lnKey(week.tag, bi, d)]) || deckenderLn(lnState, { tag: week.tag, bi, dd: dayDate(week.monday, d), key: lnKey(week.tag, bi, d) }) || abgeleiteterLn(abgeleitete, sidFuer(D.sid, week.tag, bi, d)))))) continue;   // R35 W1-Rest : une personne posée, ou un LN/RE déjà là (plan, rec, Zeitraum, document)
      const team = eins.filter((e) => e.block === bi && e.tag === d);
      const sak = traegerVor(team);
      const sakM = sak && sd ? maByName(sd, sak.name) : null;
      const wirk = statusWirkung(D.status);
      const key = lnKey(week.tag, bi, d);
      // n°207 : la MEME regle que l ecran du Sakra. A defaut de ligne propre,
      // le Nachweis d une autre journee de cette box dont la periode englobe
      // ce jour fait foi — sinon les deux ecrans se contredisent, ce qui est
      // le defaut que la correction repare.
      const eigenRec = lnRecMitInhalt(lnState[key]);
      const deckung = eigenRec ? null
        : deckenderLn(lnState, { tag: week.tag, bi, dd: dayDate(week.monday, d), key });
      const rec = eigenRec || (deckung && deckung.rec) || null;
      const planX = isX(D.ln);
      // ------------------------------------------------------------
      //  Test final 11.08 · DÉFAUT n°50 — DEUX VUES DU MÊME JOUR.
      //
      //  `mapStatus` ne consulte la coche du plan (`planX`) QUE s'il n'existe
      //  aucun rec du jour : dès qu'un LN a été refusé ce jour-là, le vieux
      //  `abgelehnt` gagnait pour toujours. Accepter ensuite un
      //  Leistungszeitraum — qui pose pourtant `days[d].ln = "X"` ET écrit un
      //  `boxRec.bestaetigt` — ne changeait rien ici.
      //
      //  Mesuré en production : la vue par box affichait
      //  `✓ AKZEPTIERT · MO ✓ · DI ✓`, la vue « Nach Tag » affichait au MÊME
      //  instant `✕ ABGELEHNT · OHNE LN · 2× ESKALATION`, et la bannière
      //  comptait 3 jours dus au lieu de 2. Le LN-Management relançait le
      //  Sakra pour un Nachweis qu'il venait lui-même d'accepter.
      //
      //  La correction ne dit PAS « la coche l'emporte » : ce serait remplacer
      //  un faux positif par un faux négatif, du mauvais côté — accepter le
      //  Zeitraum puis refuser CE jour masquerait le refus. C'est
      //  l'HORODATAGE qui tranche, comme partout ailleurs dans cette app :
      //  la dernière décision fait foi, et elle seule.
      // ------------------------------------------------------------
      const boxRec = lnState[boxKey(week.tag, bi)] || null;
      const boxDeckt = !!(boxRec && boxRec.bestaetigt
        && (!Array.isArray(boxRec.tage) || boxRec.tage.includes(d)));
      // ------------------------------------------------------------
      //  05.09.2026 · S67 « Der LN, der seine Datei mitbringt » —
      //  À HORODATAGE ÉGAL, LA PRÜFUNG L'EMPORTE SUR LE DÉPÔT.
      //
      //  MESURÉ AU BANC (agenten-szenario-s67-ln-bringt-seine-datei) :
      //  LN déposé (`hochgeladen`) puis Leistungszeitraum ACCEPTÉ dans la
      //  même milliseconde — la vue par box lit bien `akzeptiert` et le
      //  haken est posé, mais la vue « Nach Tag » ET le KPI « Ohne LN »
      //  de LnManagementView continuaient de compter la Schicht comme
      //  due. C'est le défaut n°50 rouvert par sa propre comparaison :
      //  le `>` strict tranche l'égalité en faveur de la décision la plus
      //  ANCIENNE, alors que la règle écrite ci-dessus dit « la dernière
      //  décision fait foi » — et à horodatage égal, la dernière écrite
      //  est la Prüfung : le dépôt la précède toujours.
      //  Le point dur du n°50 reste intact et gardé par son banc (④) : un
      //  REFUS de CE jour n'est jamais masqué — il conserve le `>` strict
      //  et gagne donc l'égalité.
      // ------------------------------------------------------------
      const boxTs = String((boxRec && boxRec.ts) || "");
      const recTs = [rec && rec.ts, rec && rec.pruefTs].map((x) => String(x || "")).sort().pop();   // REV-LN 1111 · D8 : un refus porte l'heure de sa PRÜFUNG (pruefTs), pas celle du dépôt
      const boxNeuer = boxDeckt
        && (rec && rec.st === "abgelehnt" ? boxTs > recTs : boxTs >= recTs);
      // 516 : là où state:ln se tait (« angefordert »), le Leistungsnachweis
      // dérivé du plan (507) et rangé dans la Dokumentenablage fait foi :
      // la Schicht N'EST PLUS « ohne LN », elle est « zur Unterschrift » ou
      // « unterschrieben ». Un rec (déposé, refusé, accepté) garde la main.
      const roh = boxNeuer ? "akzeptiert" : lnStatusListe(rec, planX);
      const dokument = roh === "angefordert" ? abgeleiteterLn(abgeleitete, sidFuer(D.sid, week.tag, bi, d)) : null;
      const lnStatus = dokument ? dokument.lnStatus : roh;
      const reFlag = isX(D.re);
      const zaehlt = !!wirk.zaehlt;
      // 508/509 : le Nachweis (LN/RE) reste dû pour un Ausfallschicht (payé OU non) ;
      // SEUL un jour Storniert n'exige aucun Nachweis. (≠ zaehlt, qui exempte à tort
      // les Ausfall unbezahlt/offen.)
      // m-L1 (i), 07.11.2026 : règle du LN-MANAGER et de la FACTURATION
      // (Wortlaut 55, 42) — volontairement ≠ `lnGrund` (règle du Sakra, qui
      // exclut l'Ausfall, le futur et le non confirmé). Ne pas aligner : voir
      // ln/logic.js au-dessus de lnGrund et ml1-zwei-listen.test.js.
      const nachweisPflichtig = !istStorniert(D.status);   // A3-lib-09 : « storniert » plié (décision M4 …b7a2 / chef-39 …rblh) ; règle m-L1 inchangée
      out.push({
        bi, d, key, sid: sidFuer(D.sid, week.tag, bi, d),   // seite:ein_block_1224 : la même Schicht dans la liste commune
        title: (b.titles && b.titles[d]) || fallback,
        kunde: D.kunde || "", anr: D.anr || "", uhrzeit: D.uhrzeit || "",
        dd: dayDate(week.monday, d),
        statusLabel: wirk.label || D.status || "",
        zaehlt,
        team: [...new Set(team.map((e) => e.name))],   // REV-LN 1111 · P062-8 : une personne sur deux fonctions est nommée UNE fois (teamFns garde les deux)
        teamFns: team.map((e) => ({ name: e.name, funktion: e.funktion })),
        sakra: sak ? sak.name : "",
        sakraTel: (sakM && sakM.tel) || (sak && sak.tel) || "",
        sakraMail: (sakM && sakM.email) || "",
        ap: parseAnsprechpartner(D.ap) || boxAp,
        rec, gedecktVon: deckung ? deckung.key : null,   // MOD-LN 1111 · 3 : la clé du Nachweis qui couvre ce jour — les gestes de décision agissent sur LUI (comme sakraZielKey côté Sakra)
        // Provenance du LN (Wortlaut §92 : 3 sources — Sakra / Mitarbeiter /
        // upload direct par le LN-Manager). Vide tant qu'aucun LN n'est arrivé
        // (angefordert). Un rec v1 sans champ `quelle` = fourni par le Sakra.
        quelle: rec ? (rec.quelle || "sakra") : "",
        fileId: (rec && rec.fileId) || null,
        fname: (rec && rec.fname) || "",
        lnId: (rec && rec.lnId) || null,
        lnStatus, planX, reFlag,
        durchBox: boxNeuer ? boxRec : null,   // 24.12.2026 : ce jour est accepté par la carte entière (« Akzeptieren » du Zeitraum) — la décision est prise
        motiv: rec && rec.st === "abgelehnt" ? (rec.motiv || "") : "",
        note: (rec && rec.note) || "",
        grundId: (rec && rec.grundId) || "",
        anzahlAblehnungen: (rec && rec.anzahlAblehnungen) || 0,
        // 03.09.2026 — BATTERIE V10 R02, axe A10 (orphelins et cascades).
        //
        // MESURÉ AU BANC : la clé d'un Nachweis est POSITIONNELLE
        // (`semaine|bloc|jour`, format v1). Supprimer la Baustelle d'un LN
        // vivant ne retire pas son enregistrement : il survit dans `state:ln`,
        // invisible. Le jour où un AUTRE chantier reprend le même index de
        // bloc dans la même semaine — ce que fait la Disposition tous les
        // jours — l'ancien Nachweis se rattachait silencieusement au nouveau,
        // qui s'affichait « ⏳ EINGEREICHT » sans que personne n'ait rien
        // déposé pour lui. Le LN-Management contrôlait alors le justificatif
        // d'un chantier pour un autre.
        //
        // Le dépôt nomme désormais SON chantier (`rec.baustelle`), et la
        // divergence lève le drapeau qui existe déjà ici depuis le 12.08 —
        // `verdachtFalschZugeordnet`, que `LnManagementView.jsx:343` affiche
        // en toutes lettres et que `neuZuordnen` sait résoudre. Les recs
        // d'avant ce matin n'ont pas de `baustelle` : ils se comportent
        // exactement comme avant (aucune migration, aucun faux drapeau).
        verdachtFalschZugeordnet: !!(rec && (rec.verdachtFalschZugeordnet
          || (clean(rec.baustelle) && clean(rec.baustelle).toLowerCase()
            !== clean((b.titles && b.titles[d]) || fallback).toLowerCase()))),
        nachweisPflichtig,
        needsLn: nachweisPflichtig && !lnVorhanden(lnStatus) && !(planX && lnStatus === "eingereicht"),   // REV-LN 1111 · P062 (TRANCHÉ) : un jour déjà coché au plan qui reçoit un dépôt À PRÜFEN n'est pas « Ohne LN » (il reste « zu prüfen »)
        needsRe: nachweisPflichtig && !reFlag,
        // 516 : la pièce dérivée, pour que l'onglet Dateien la liste.
        dokument: dokument ? dokument.dokument : null,
      });
    }
  });
  out.forEach((e) => { e.rang = rangOf(e); e.lnStand = lnStandVon(e, jetzt); });   // S5 23.12 : fehlt | pruefen | kommt (lnZahlen1223.js)
  out.sort((a, b) =>
    (a.rang - b.rang) ||
    (((a.dd && a.dd.getTime()) || 0) - ((b.dd && b.dd.getTime()) || 0)) ||
    a.title.localeCompare(b.title));
  return out;
}

/** Destinataire(s) de « écrire au Sakra » pour un Baustelle ohne LN.
 *  Wortlaut §114 : « pour le baustelle ohne LN c est au sakra de la team que le
 *  baustelle Manager doit ecrire.. il ecrit a la ganze team si et seulement si
 *  dans la team du baustelle il ya pas de Sakra ». On CIBLE donc TOUS les Sakra
 *  de l'équipe du Schicht (funktion Sakra — détectée par isSakraFn : « 150 SA »,
 *  « SA-UV »…), pas seulement le Sakra désigné ; on n'écrit à la GANZE TEAM que
 *  si l'équipe ne compte AUCUN Sakra.
 *  @returns { ziele:[names], sakras:[names], anTeam:bool } — `ziele` = les
 *  destinataires effectifs ; `anTeam` = vrai si fallback équipe entière. */
// ------------------------------------------------------------
//  Test final 10.08 · S-084 — « IL FAUT L'AVOIR LU ».
//
//  La règle vivait dans le composant, en deux lignes, et elle s'est cassée
//  au moment où un Leistungsnachweis a pu porter PLUSIEURS PDF
//  (Wortlaut 57) : le bouton par fichier passe le descripteur
//  `{fileId, fname}`, l'ouverture marquait `e.key` — donc `undefined` — et
//  les deux boutons de décision restaient gris pour toujours. Le circuit LN
//  s'arrêtait là, en silence, en production.
//
//  Elle vit ici maintenant, pure et testable : on marque le FICHIER lu.
//  Un Nachweis de trois PDF n'est lu qu'une fois les trois ouverts (le juger
//  sur la première page n'est pas le juger), et un Nachweis corrigé porte de
//  nouveaux fileId — il se relit, ce que le marquage par ligne permettait
//  d'éviter au deuxième contrôle.
// ------------------------------------------------------------
/** Tous les fichiers d'un Nachweis — un seul (v1) ou la liste (Wortlaut 57). */
export function dateienVonEintrag(e) {
  if (e && e.rec && Array.isArray(e.rec.dateien) && e.rec.dateien.length) return e.rec.dateien;
  return (e && e.fileId) ? [{ fileId: e.fileId, fname: e.fname || "" }] : [];
}

/** Les fichiers pas encore ouverts : une information, plus un verrou (24.12.2026, ordre du Chef). `gelesen` = Set de fileId. */
export function ungeleseneDateien(e, gelesen) {
  const g = gelesen && typeof gelesen.has === "function" ? gelesen : new Set();
  return dateienVonEintrag(e).filter((d) => d && d.fileId && !g.has(d.fileId));
}

export function sakraZiele(e) {
  const fns = (e && e.teamFns) || [];
  let sakras = [...new Set(fns.filter((m) => traegtLn(m.funktion)).map((m) => m.name).filter(Boolean))];
  // Fallback rétrocompatible : teamFns absent mais un Sakra désigné est connu.
  if (!sakras.length && !fns.length && e && e.sakra) sakras = [e.sakra];
  if (sakras.length) return { ziele: sakras, sakras, anTeam: false };
  const team = [...new Set((e && e.team) || [])].filter(Boolean);
  return { ziele: team, sakras: [], anTeam: true };
}

/** File « ohne LN/RE » : ce qui reste à bearbeiter (LN manquant et/ou RE
 *  manquant). Les fichiers reçus (eingereicht) y figurent aussi — le LN
 *  manque tant qu'il n'est pas akzeptiert. */
export const arbeitsliste = (liste) =>
  (liste || []).filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && (e.needsLn || e.needsRe));

/** File de Prüfung : LN reçus qui attendent une décision. */
export const pruefliste = (liste) =>
  (liste || []).filter((e) => e.lnStatus === "eingereicht");

/** Compteurs pour le bandeau + notification à l'ouverture. */
export function mgmtBilanz(liste) {
  const z = { gesamt: 0, ohneLn: 0, ohneRe: 0, zuPruefen: 0, abgelehnt: 0, komplett: 0, fehlen: 0, pruefen: 0, kommen: 0 };   // ohneLn = fehlen + pruefen + kommen (lnZahlen1223.js)
  for (const e of liste || []) {
    if (!(e.nachweisPflichtig ?? e.zaehlt)) continue;
    z.gesamt++;
    if (e.lnStatus === "eingereicht") z.zuPruefen++;
    if (e.lnStatus === "abgelehnt") z.abgelehnt++;
    if (e.needsLn) { z.ohneLn++; z[{ pruefen: "pruefen", kommt: "kommen" }[e.lnStand] || "fehlen"]++; }
    if (e.needsRe) z.ohneRe++;
    if (!e.needsLn && !e.needsRe) z.komplett++;
  }
  z.offen = z.ohneLn + z.ohneRe; // total de chantiers-jours à traiter
  return z;
}

/** n°212 — LES ESCALADES LN, TOUTES SEMAINES CONFONDUES.
 *
 *  Une escalade n'appartient pas à la semaine qu'on regarde : le Nachweis
 *  refusé deux fois reste chaud tant que le Sakra n'a pas redéposé, même si
 *  l'écran affiche une autre semaine. Le radar de la Koordination lisait
 *  `lnManagementListe(week)` — la SEULE semaine affichée — et retenait tout
 *  `abgelehnt` sans regarder le compteur, alors que le paramètre qu'il
 *  alimente s'appelle `lnAbgelehnt2x`. Le nom disait déjà la règle.
 *
 *  On lit donc le magasin ENTIER (`state:ln`, clés `<semaine>|<box>|<jour>`)
 *  et on applique le seuil que la maison a déjà acté — le même que celui de
 *  la notification (`LN_ESKALATION_SCHWELLE`), passé en paramètre pour
 *  garder ce fichier libre de toute dépendance au repository.
 *
 *  Un redépôt fait retomber `st` sur `hochgeladen` : l'escalade s'éteint
 *  d'elle-même, ce qui est juste — « Sakra nachfassen » n'a plus d'objet dès
 *  qu'il a redéposé ; la balle est revenue au LN-Management.
 */
/** 24.12.2026 : ist die Ablehnung schon erledigt ? Ein neuerer Leistungsnachweis deckt den Tag, oder die Karte (Zeitraum) wurde danach angenommen. */
function ablehnungErledigt(lnState, rec, tag, bi, d) {
  if (!Number.isInteger(d) || !tag) return false;
  const ts = (r) => Math.max(Date.parse((r && r.ts) || "") || 0, Date.parse((r && r.pruefTs) || "") || 0), box = lnState[boxKey(tag, bi)];
  if (box && box.bestaetigt && (!Array.isArray(box.tage) || box.tage.includes(d)) && !(Array.isArray(box.abgelehnteTage) && box.abgelehnteTage.includes(d)) && ts(box) > ts(rec)) return true;
  return !abgelehnteTage(lnState, { tag, bi, tage: [d] }).length;
}
export function eskalierteLn(lnState = {}, schwelle = 2) {
  const out = [];
  for (const [key, rec] of Object.entries(lnState || {})) {
    if (!rec || rec.st !== "abgelehnt") continue;
    const anzahl = +(rec.anzahlAblehnungen || 0);
    if (!(anzahl >= schwelle)) continue;
    const teile = String(key).split("|");
    const d = teile[teile.length - 1];
    if (ablehnungErledigt(lnState, rec, teile.slice(0, teile.length - 2).join("|"), +teile[teile.length - 2], d === "box" ? null : +d)) continue;
    out.push({
      key, anzahl,
      tag: teile.slice(0, teile.length - 2).join("|"),
      bi: +teile[teile.length - 2],
      d: d === "box" ? "box" : +d,
      motiv: clean(rec.motiv) || "",
      wer: clean(rec.wer) || "",
    });
  }
  return out.sort((a, b) => (b.anzahl - a.anzahl) || a.key.localeCompare(b.key));
}

// ------------------------------------------------------------
//  P4-KORREKTUR — LN sur Leistungszeitraum (1 LN par Baustellenbox).
//  Wortlaut : « chaque baustellebox doit avoir un LN zugeordnet et un lN comme
//  un Rechnung peuvent avoir un leistungszeitraum. si le ln est sur un zeitraum
//  le leistungsnachweis manager doit pouvoir accepter le vorschag ou le zuordnen
//  manuellement ». Un Baustellenbox = un bloc `b` du Kasten qui couvre une
//  Baustelle sur un span de jours ; on regroupe ses jours actifs en UN
//  Leistungszeitraum (von→bis) porteur d'UN LN, plutôt que par jour isolé.
//
//  Rétrocompatibilité KV : la Zuordnung de la box est stockée dans state:ln
//  sous une clé `${tag}|${bi}|box` (jamais un index de jour → inerte pour les
//  lecteurs v1 qui itèrent d = 0..6). Le haken LN (days[d].ln='X') sur chaque
//  jour du Zeitraum reste la source de vérité « LN liegt vor » du plan.
// ------------------------------------------------------------
/** Clé de la Zuordnung de box (Leistungszeitraum) dans state:ln. */
export const boxKey = (tag, bi) => `${tag}|${bi}|box`;

// ------------------------------------------------------------
//  08.10.2026 · WORTLAUT 516 — LE LEISTUNGSNACHWEIS DÉRIVÉ DU PLAN COMPTE.
//
//  « ouvre le server...tume montre comment unterschreiben..il ya pasl
//  ecran....ce que u vois n est que pour la demo.. » (Proprietaire, CEO, 17 h 25).
//  Mesuré sur la production : huit Leistungsnachweise dérivés (507) étaient
//  rangés dans la Dokumentenablage, et l'écran comptait « 35 OHNE LN »,
//  parce qu'il ne lisait que state:ln, le magasin des FICHIERS déposés.
//  La lecture vit dans `lib/dokument/abgeleitet.js` (pure), la même pour le
//  Baustellen-Postfach (`postfachLn`) : les deux écrans ne divergent pas.
// ------------------------------------------------------------

/** Statut LN d'une box à partir des jours (haken plan + recs v1 + box rec). */
function boxStatus(week, bi, zaehlendTage, aktiveTage, lnState, abgeleitete = null) {
  const b = week.blocks[bi];
  const boxRec = lnState[boxKey(week.tag, bi)] || null;
  const alleGecoched = zaehlendTage.length > 0 && zaehlendTage.every((d) => isX((b.days[d] || {}).ln));
  const recs = aktiveTage.map((d) => lnState[lnKey(week.tag, bi, d)]).filter(Boolean);
  // 16.10.2026 (BUGS-947 S158-7) — UN REFUS PLUS RECENT QUE LA BOX GAGNE.
  // `boxRec.bestaetigt` suffisait a rendre « akzeptiert » sans jamais
  // regarder les journees : apres le refus d'un jour (qui repose le haken a
  // faux), la vue box restait verte pendant que la liste des jours disait
  // « abgelehnt ». Un etat ne se lit pas a deux endroits avec deux reponses.
  // Faute d'horodatage comparable, c'est le refus qui l'emporte : il est
  // visible ailleurs, et la box peut toujours etre reconfirmee.
  const boxTs = boxRec && boxRec.ts ? Date.parse(boxRec.ts) : NaN;
  const spaeterAbgelehnt = recs.some((r) => {
    if (r.st !== "abgelehnt") return false;
    const rts = [r.ts, r.pruefTs].map((x) => (x ? Date.parse(x) : NaN)).filter(Number.isFinite), rt = rts.length ? Math.max(...rts) : NaN;   // REV-LN 1111 · D8 : l'heure du refus = sa Prüfung
    if (!Number.isFinite(boxTs) || !Number.isFinite(rt)) return true;
    return rt >= boxTs;
  });
  // 24.12.2026 — la box acceptée SANS ses jours refusés : seuls ces jours décident encore (les autres sont acceptés).
  const tagRec = (d) => lnRecMitInhalt(lnState[lnKey(week.tag, bi, d)]) || (deckenderLn(lnState, { tag: week.tag, bi, dd: dayDate(week.monday, d), key: lnKey(week.tag, bi, d) }) || {}).rec || null;
  const rest = offeneNotierteTage(boxRec, zaehlendTage.map((d) => ({ d, rec: tagRec(d), planX: isX((b.days[d] || {}).ln) })));
  if (rest.length) { const da = neuesteZuerst(rest.map((t) => t.rec).filter(Boolean)), wartet = da.find((r) => mapStatus(r) === "eingereicht"); return { lnStatus: wartet ? "eingereicht" : "abgelehnt", boxRec, quelle: (wartet || da[0] || {}).quelle || "sakra" }; }
  const nurKreuz = alleGecoched && lnPlanxZuPruefenAn() && !recs.some((r) => r && LN_AKZEPTIERT_ST.includes(r.st));   // L3 v2 : AN → des croix sans pièce acceptée ne valent pas acceptation
  if (!spaeterAbgelehnt && ((boxRec && boxRec.bestaetigt) || (alleGecoched && !nurKreuz) || (zaehlendTage.length > 0 && zaehlendTage.every((d) => LN_AKZEPTIERT_ST.includes((lnState[lnKey(week.tag, bi, d)] || {}).st)))))   // A2 1223 : chaque jour a son LN accepté → la box aussi, même sans croix au plan
    return { lnStatus: "akzeptiert", boxRec, quelle: (boxRec && boxRec.quelle) || ((neuesteZuerst(recs).find((r) => r.fileId) || {}).quelle) || "" }; // R35 N1 : la source de la pièce acceptée (la plus récente)
  // Provenance du LN de la box = celle du rec porteur du statut (§92 : 3 sources).
  const eing = neuesteZuerst(recs).find((r) => mapStatus(r) === "eingereicht"); // R35 N1 : la remise la PLUS RÉCENTE (un dépôt du LN-Management après la pièce du MA)
  if (eing) return { lnStatus: "eingereicht", boxRec, quelle: eing.quelle || "sakra" };
  const abg = neuesteZuerst(recs).find((r) => r.st === "abgelehnt");
  if (abg) return { lnStatus: "abgelehnt", boxRec, quelle: abg.quelle || "sakra" }; if (nurKreuz) return { lnStatus: "eingereicht", boxRec, quelle: "" };   // L3 v2 : zu prüfen
  // 516 : la box dont CHAQUE jour qui compte a sa pièce dérivée l'a aussi.
  const tage = zaehlendTage.length ? zaehlendTage : aktiveTage;
  const stuecke = tage.map((d) => abgeleiteterLn(abgeleitete, sidFuer(((b.days && b.days[d]) || {}).sid, week.tag, bi, d)));
  if (tage.length && stuecke.every(Boolean)) {
    const alleSigniert = stuecke.every((s) => s.lnStatus === "unterschrieben");
    return { lnStatus: alleSigniert ? "unterschrieben" : "abgeleitet", boxRec, quelle: "plan", dokument: stuecke[0].dokument };
  }
  return { lnStatus: "angefordert", boxRec, quelle: "" };
}

/** Baustellenboxen d'une semaine (un bloc = une box). Chaque box porte SON
 *  Leistungszeitraum proposé (Vorschlag von→bis = span des jours zählenden), son
 *  statut LN, le Sakra, l'Ansprechpartner et la liste de ses jours. Triées « à
 *  traiter d'abord » (ohne LN, puis ohne RE, puis komplett, puis non zählend). */
export function lnBaustellenboxen(week, lnState = {}, sd = null, dokumente = null) {
  if (!week || !week.blocks) return [];
  const eins = weekEinsaetzeGemerkt(week);
  const out = [];
  const abgeleitete = abgeleiteteLnIndex(dokumente);
  (week.blocks || []).forEach((b, bi) => { if (!b) return;
    const fallback = (b.titles || []).find(Boolean) || "Baustelle " + (bi + 1);
    const aktiveTage = [];
    for (let d = 0; d < 7; d++) {
      // REV-LN 1111 · D9 : variable morte retirée (eslint no-unused-vars), ligne gardée
      if (tagNachweisbar(b, d)) aktiveTage.push(d);
    }
    if (!aktiveTage.length) return;
    // 508/509 : dans le contexte LN/RE, « les jours qui comptent » = ceux qui
    // exigent un Nachweis = tous SAUF Storniert (un Ausfallschicht payé OU non
    // reste dû ; seul Storniert n'exige aucun Nachweis/Zuordnung).
    // m-L1 (i), 07.11.2026 : même règle que `nachweisPflichtig` (Wortlaut 55,
    // 42 : l'Ausfall reste facturé), volontairement ≠ `lnGrund` du Sakra.
    const zaehlendTage = aktiveTage.filter((d) => !istStorniert((b.days[d] || {}).status));   // A3-lib-09 : plié (M4 …b7a2) ; règle m-L1 inchangée
    const spanTage = zaehlendTage.length ? zaehlendTage : aktiveTage;
    const vonD = spanTage[0], bisD = spanTage[spanTage.length - 1];
    const von = dayDate(week.monday, vonD), bis = dayDate(week.monday, bisD);

    const d0 = aktiveTage[0];
    const D0 = (b.days && b.days[d0]) || {};
    const title = (b.titles && (b.titles[vonD] || b.titles[d0])) || fallback;

    // Sakra désigné de la box (1er trouvé par ordre de jour).
    let sak = null;
    for (const d of aktiveTage) {
      const s = traegerVor(eins.filter((e) => e.block === bi && e.tag === d));
      if (s) { sak = s; break; }
    }
    const sakM = sak && sd ? maByName(sd, sak.name) : null;
    // n°196 : la box ne gardait AUCUNE equipe — seulement le Sakra designe.
    // `sakraZiele(box)` rendait donc `ziele: []` des qu il n y avait pas de
    // Sakra, et « ecrire a la ganze Team » (Wortlaut §114) n atteignait
    // PERSONNE : le bouton repondait « Kein Mitarbeiter gefunden ». Les gens
    // sont pourtant deja parcourus juste au-dessus pour trouver le Sakra ; on
    // les garde, exactement comme le fait `lnManagementListe` pour ses jours.
    const boxTeam = [];
    for (const d of aktiveTage)
      for (const p of eins.filter((x) => x.block === bi && x.tag === d))
        if (p.name && !boxTeam.some((m) => gleicherName(m.name, p.name)))
          boxTeam.push({ name: p.name, funktion: p.funktion });
    // Ansprechpartner de la box : 1er jour renseigné (nom · tél · mail).
    let ap = null;
    for (const d of aktiveTage) { const parsed = parseAnsprechpartner((b.days[d] || {}).ap); if (parsed) { ap = parsed; break; } }

    const { lnStatus, boxRec, quelle, dokument = null } = boxStatus(week, bi, zaehlendTage, aktiveTage, lnState, abgeleitete);
    const zaehlt = zaehlendTage.length > 0;
    const reFlag = zaehlt && zaehlendTage.every((d) => isX((b.days[d] || {}).re));

    // Jours de la box (pour l'affichage détaillé + Prüfung par jour).
    const tage = aktiveTage.map((d) => {
      const D = (b.days && b.days[d]) || {};
      const dK = lnKey(week.tag, bi, d);
      const dEigen = lnRecMitInhalt(lnState[dK]);
      const dDeck = dEigen ? null
        : deckenderLn(lnState, { tag: week.tag, bi, dd: dayDate(week.monday, d), key: dK });
      const rec = dEigen || (dDeck && dDeck.rec) || null;
      const dz = statusWirkung(D.status).zaehlt;
      return {
        d, key: lnKey(week.tag, bi, d), dd: dayDate(week.monday, d),
        uhrzeit: D.uhrzeit || "", kunde: D.kunde || "", anr: D.anr || "",
        statusLabel: statusWirkung(D.status).label || D.status || "",
        zaehlt: !!dz, planX: isX(D.ln), reFlag: isX(D.re),
        lnStatus: durchBoxAkzeptiert(boxRec, d, rec) ? "akzeptiert" : lnStatusListe(rec, isX(D.ln)),
        title: (b.titles && b.titles[d]) || fallback,
      };
    });

    out.push({
      bi, key: boxKey(week.tag, bi), title,
      kunde: D0.kunde || "", anr: D0.anr || "", uhrzeit: D0.uhrzeit || "",
      vonD, bisD, von, bis, dd: von,
      zaehlendTage, aktiveTage, tage, anzahlTage: zaehlendTage.length,
      sakra: sak ? sak.name : "",
      sakraTel: (sakM && sakM.tel) || (sak && sak.tel) || "",
      sakraMail: (sakM && sakM.email) || "",
      team: boxTeam.map((m) => m.name),
      teamFns: boxTeam,
      ap, boxRec, lnStatus, quelle, reFlag, zaehlt, nachweisPflichtig: zaehlt,
      dokument,
      needsLn: zaehlt && !lnVorhanden(lnStatus),
      needsRe: zaehlt && !reFlag,
      zuordnungTyp: (boxRec && boxRec.typ) || (lnStatus === "akzeptiert" ? "manuell" : "vorschlag"),
      // La porte `boxZuordnungAufheben` relit `ln[boxKey].bestaetigt` et refuse
      // tout le reste (« Für diese Baustelle ist kein Leistungszeitraum
      // bestätigt »). L'écran doit lire LA MÊME CHOSE QU'ELLE, jamais une copie
      // élargie : `lnStatus === "akzeptiert"` couvre aussi les seuls haken du
      // plan (import v1, alsErhalten jour par jour), où aucun Leistungszeitraum
      // n'a jamais été confirmé — le bouton de reprise s'offrait alors pour un
      // geste que la porte allait refuser.
      bestaetigt: !!(boxRec && boxRec.bestaetigt),
      // Vorschlag = span de jours zählenden proposé par l'app (von→bis).
      vorschlag: { vonD, bisD, von, bis, tage: zaehlendTage },
    });
  });
  out.forEach((e) => { e.rang = !e.zaehlt ? 6 : e.needsLn ? 0 : e.needsRe ? 1 : 3; });
  out.sort((a, b) =>
    (a.rang - b.rang) ||
    (((a.von && a.von.getTime()) || 0) - ((b.von && b.von.getTime()) || 0)) ||
    a.title.localeCompare(b.title));
  return out;
}

/** File de travail par box : ce qui reste à zuordnen (LN et/ou RE manquant). */
export const boxenArbeitsliste = (boxen) =>
  (boxen || []).filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && (e.needsLn || e.needsRe));

// ------------------------------------------------------------
//  Leistungszeitraum sur PLUSIEURS Baustellen (Wortlaut §86 : « il doit aussi
//  pouvoir einstellen le leistungzeitraum de ce LN et cela sera attribuer a tout
//  les chantier de ce LN »). Un LN peut couvrir plusieurs Baustellen sur sa
//  période : einstellen von→bis attribue le LN à TOUTES les Baustellen dont un
//  jour zählend tombe dans [von,bis]. Miroir KV du RPC ln_zeitraum_zuordnen.
// ------------------------------------------------------------
/** Jours actifs de la semaine (union de tous les blocs), triés, avec date —
 *  domaine des sélecteurs von/bis d'un Leistungszeitraum couvrant la semaine. */
export function wochenTage(week) {
  if (!week || !week.blocks) return [];
  const set = new Set();
  (week.blocks || []).forEach((b) => { if (!b) return;
    for (let d = 0; d < 7; d++) {
      // REV-LN 1111 · D9 : variable morte retirée (eslint no-unused-vars), ligne gardée
      if (tagNachweisbar(b, d)) set.add(d);
    }
  });
  return [...set].sort((a, b) => a - b).map((d) => ({ d, dd: dayDate(week.monday, d) }));
}

/** n°61 (04.08) : les jours zählenden d'un bloc couverts par un Zeitraum ISO
 *  [von,bis] — la base de « le LN est zugeordnet au chantier dans tout son
 *  Zeitraum » quand le Sakra a saisi la période à l'upload. */
/**
 *  R3.3 — DIE TAGE, DEREN HAKEN EINE ZURÜCKGENOMMENE ENTSCHEIDUNG MITNIMMT.
 *  `akzeptieren` setzt den LN-Haken auf jeden zählenden Tag des Zeitraums ;
 *  Zurücknehmen, Entkoppeln und Ablehnen nahmen nur den Tag der Clé zurück —
 *  Di–Fr blieben « X » und lasen sich später als « akzeptiert ». Hier : der
 *  Tag der Clé und jeder Tag des Zeitraums, außer ein ANDERER akzeptierter
 *  Nachweis desselben Kastens deckt ihn (eigene Clé oder eigener Zeitraum).
 */
export function hakenTageZurueck(week, bi, key, zeitraum, lnState) {
  const eigen = Number(String(key || "").split("|")[2]);
  const tage = new Set(Number.isInteger(eigen) ? [eigen] : []);
  if (zeitraum && zeitraum.von && zeitraum.bis)
    tageImZeitraum(week, bi, zeitraum.von, zeitraum.bis).forEach((d) => tage.add(d));
  const andere = Object.entries(lnState || {}).filter(([k, rec]) => k !== key
    && k.startsWith(`${week && week.tag}|${bi}|`) && LN_AKZEPTIERT_ST.includes(rec && rec.st));
  const gedeckt = new Set();
  for (const [k, rec] of andere) {
    gedeckt.add(Number(k.split("|")[2]));
    const zr = rec.zeitraum;
    if (zr && zr.von && zr.bis) tageImZeitraum(week, bi, zr.von, zr.bis).forEach((d) => gedeckt.add(d));
  }
  return [...tage].filter((d) => !gedeckt.has(d)).sort((a, b) => a - b);
}

export function tageImZeitraum(week, bi, vonIso, bisIso) {
  if (!week || !week.blocks || !week.blocks[bi] || !vonIso || !bisIso) return [];
  const lo = vonIso <= bisIso ? vonIso : bisIso;
  const hi = vonIso <= bisIso ? bisIso : vonIso;
  const b = week.blocks[bi];
  const out = [];
  for (let d = 0; d < 7; d++) {
    const D = (b.days && b.days[d]) || {};
    const aktiv = tagNachweisbar(b, d);
    if (!aktiv || istStorniert(D.status)) continue;
    const dd = dayDate(week.monday, d);
    const iso = dd ? isoDay(dd) : null;
    if (iso && iso >= lo && iso <= hi) out.push(d);
  }
  return out;
}

// ============================================================
//  12.08 · DÉFAUT n°93 — LA FACTURE ÉTAIT LÀ, ET LA BOX RÉCLAMAIT ENCORE.
//
//  Mesuré en production, à la même seconde, sur FINALTEST-BAU-001 :
//
//    · Kosten & Erlöse : « ✓ im Register: 1686,63 € eingegangen · bez. »
//    · Leistungsnachweise : la box porte toujours « OHNE RE »,
//      et le compteur reste « 4 OHNE RE · 0/4 KOMPLETT (LN & RE) ».
//
//  `setKasten` écrivait UNIQUEMENT `blocks[bi].rechnr`. Le drapeau que la box
//  lit — `days[d].re` — n'était jamais posé. Le chemin symétrique du module LN
//  (`rechnungBestaetigen`, `rechnungZeitraumZuordnen`) pose pourtant les DEUX
//  depuis toujours.
//
//  **Deux chemins pour le même acte, un seul referme la boucle.** Le
//  LN-Manager voit une facture manquante qui ne manque pas ; l'alarme ne peut
//  pas s'éteindre par la porte qu'un Statistiker emprunte naturellement.
//  Même famille que le n°81 — une alarme qu'aucun geste juste ne fait taire.
//
//  La saisie MANUELLE (Nr + Betrag pour la période) souffrait du même silence,
//  et les deux voies portent une période : la couverture doit la respecter.
// ============================================================

/** Les jours d'un bloc couverts par une facture, quelle que soit la voie.
 *  Un jour compte s'il est actif, **non storniert** (une vacation qui n'a pas
 *  eu lieu ne se facture pas), et s'il tombe dans la période d'au moins une
 *  facture. Une facture sans période couvre tout le bloc.
 *  `quellen` : [{ von, bis }] — le n° du Kasten et/ou les saisies manuelles. */
export function reTageDesBlocks(week, bi, quellen = []) {
  const b = week && week.blocks && week.blocks[bi];
  if (!b || !(quellen || []).length) return [];
  const out = [];
  for (let d = 0; d < 7; d++) {
    const D = (b.days && b.days[d]) || {};
    if (!(tagNachweisbar(b, d))) continue;
    if (istStorniert(D.status)) continue;
    const dd = dayDate(week.monday, d);
    const t = dd ? isoDay(dd) : null;
    const gedeckt = quellen.some((q) => {
      const von = clean(q && q.von), bis = clean(q && q.bis);
      if (!von && !bis) return true;              // sans période → tout le bloc
      if (!t) return false;
      if (von && t < von) return false;
      if (bis && t > bis) return false;
      return true;
    });
    if (gedeckt) out.push(d);
  }
  return out;
}

/** Baustellenboxen couvertes par un Leistungszeitraum [vonD,bisD] : celles qui
 *  ont au moins un jour zählend dans la période. Chaque box porte `gedeckteTage`
 *  (ses jours zählenden dans la période) et `vollGedeckt` (tous ses jours
 *  zählenden y sont). Base de « attribuer à tous les chantiers du LN ». */
export function boxenImZeitraum(boxen, vonD, bisD) {
  const lo = Math.min(vonD, bisD), hi = Math.max(vonD, bisD);
  return (boxen || [])
    .filter((box) => box.zaehlt)
    .map((box) => {
      const gedeckteTage = (box.zaehlendTage || []).filter((d) => d >= lo && d <= hi);
      return { ...box, gedeckteTage, vollGedeckt: gedeckteTage.length === (box.zaehlendTage || []).length };
    })
    .filter((box) => box.gedeckteTage.length > 0);
}

// ------------------------------------------------------------
//  Zuordnung LN par A-NUMMER (Wortlaut §139 : « chaque zuordnung rechnung ou Ln
//  ou tankbeleg doivent egalement se faire selon le Anummer du baustelle et selon
//  le einsatzzeitraum »). L'A-Nummer est la clé universelle du chantier :
//  attribuer un LN par A-Nummer (+ éventuellement bornée à un Zeitraum) pose le
//  haken LN sur TOUTES les Baustellenboxen portant cette A-Nummer.
// ------------------------------------------------------------
/** A-Nummern distinctes des boxes zählenden + nb de boxes porteuses. Domaine du
 *  sélecteur « par A-Nummer » (LN). Tri naturel. */
export function anrDerBoxen(boxen) {
  const map = new Map(); // A-Nr -> Set(box.key)
  (boxen || []).filter((b) => b.zaehlt).forEach((box) =>
    (box.tage || []).forEach((t) => {
      const a = clean(t.anr);
      if (!a) return;
      if (!map.has(a)) map.set(a, new Set());
      map.get(a).add(box.key);
    }));
  return [...map.entries()]
    .map(([anr, set]) => ({ anr, anzahl: set.size }))
    .sort((a, b) => a.anr.localeCompare(b.anr, undefined, { numeric: true }));
}

/** Baustellenboxen portant l'A-Nummer donnée, optionnellement bornées à un
 *  Zeitraum [vonD,bisD]. gedeckteTage = jours zählenden de la box portant cette
 *  A-Nummer (∩ période). vollGedeckt = tous ses jours zählenden y sont. Base du
 *  mode « LN par A-Nummer (+ Zeitraum) ». */
export function boxenNachAnr(boxen, anr, vonD = null, bisD = null) {
  const A = clean(anr);
  if (!A) return [];
  const hatZr = vonD != null && bisD != null;
  const lo = hatZr ? Math.min(vonD, bisD) : 0;
  const hi = hatZr ? Math.max(vonD, bisD) : 6;
  return (boxen || [])
    .filter((box) => box.zaehlt)
    .map((box) => {
      const gedeckteTage = (box.zaehlendTage || []).filter((d) => {
        if (d < lo || d > hi) return false;
        const t = (box.tage || []).find((x) => x.d === d);
        return t && clean(t.anr) === A;
      });
      return { ...box, gedeckteTage, vollGedeckt: gedeckteTage.length === (box.zaehlendTage || []).length };
    })
    .filter((box) => box.gedeckteTage.length > 0);
}

// ------------------------------------------------------------
//  Baustellenkästen de la semaine — TOUS les blocs avec du contenu (zählend ou
//  non). Sert de cible d'attribution pour les Tankbelege (Wortlaut : « le
//  tankbeleg doit aussi etre attribuer a un baustelleksten »).
// ------------------------------------------------------------
export function kaestenDerWoche(week) {
  if (!week || !week.blocks) return [];
  const out = [];
  (week.blocks || []).forEach((b, bi) => { if (!b) return;
    const tage = [];
    const anrs = new Set();
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (tagNachweisbar(b, d)) tage.push(d);
      if (D.anr) anrs.add(clean(D.anr));
    }
    if (!tage.length) return;
    out.push({
      key: `${week.tag}|${bi}`, bi,
      title: (b.titles && b.titles.find(Boolean)) || "Baustelle " + (bi + 1),
      tage, anrs: [...anrs],
      von: dayDate(week.monday, tage[0]), bis: dayDate(week.monday, tage[tage.length - 1]),
    });
  });
  return out;
}

// ------------------------------------------------------------
//  Zuordnung TANKBELEG par LEISTUNGSZEITRAUM et par A-NUMMER (Wortlaut §131 :
//  « on doit pouvoir zuordnen un tank beleg a un baustellekasten ds un
//  leistungszeitraum donné » ; §139 : la Zuordnung se fait aussi selon l'A-Nummer
//  + l'Einsatzzeitraum). Un Tankbeleg peut ainsi couvrir PLUSIEURS
//  Baustellenkästen d'un coup (par période, ou par A-Nummer ∩ période).
// ------------------------------------------------------------
/** Baustellenkästen dont un jour tombe dans [vonD,bisD] (indices de jour) —
 *  chaque Kasten porte `gedeckteTage`. Cible du mode « Tankbeleg per Zeitraum ». */
export function kaestenImZeitraum(week, vonD, bisD) {
  const lo = Math.min(vonD, bisD), hi = Math.max(vonD, bisD);
  return kaestenDerWoche(week)
    .map((k) => ({ ...k, gedeckteTage: (k.tage || []).filter((d) => d >= lo && d <= hi) }))
    .filter((k) => k.gedeckteTage.length > 0);
}

/** A-Nummern distinctes des Kästen de la semaine + nb de Kästen porteurs. */
export function anrDerKaesten(week) {
  const map = new Map();
  kaestenDerWoche(week).forEach((k) => (k.anrs || []).forEach((a) => {
    if (!a) return;
    if (!map.has(a)) map.set(a, new Set());
    map.get(a).add(k.key);
  }));
  return [...map.entries()]
    .map(([anr, set]) => ({ anr, anzahl: set.size }))
    .sort((a, b) => a.anr.localeCompare(b.anr, undefined, { numeric: true }));
}

/** Baustellenkästen portant l'A-Nummer donnée (optionnellement bornés à un
 *  Zeitraum [vonD,bisD]). gedeckteTage = jours du Kasten portant cette A-Nummer
 *  (∩ période). Cible du mode « Tankbeleg per A-Nummer (+ Zeitraum) ». */
export function kaestenNachAnr(week, anr, vonD = null, bisD = null) {
  const A = clean(anr);
  if (!A || !week || !week.blocks) return [];
  const hatZr = vonD != null && bisD != null;
  const lo = hatZr ? Math.min(vonD, bisD) : 0;
  const hi = hatZr ? Math.max(vonD, bisD) : 6;
  return kaestenDerWoche(week)
    .map((k) => {
      const b = week.blocks[k.bi] || {};
      const gedeckteTage = (k.tage || []).filter((d) => {
        if (d < lo || d > hi) return false;
        return clean(((b.days && b.days[d]) || {}).anr) === A;
      });
      return { ...k, gedeckteTage };
    })
    .filter((k) => k.gedeckteTage.length > 0);
}

/** Normalise un rec de Zuordnung Tankbeleg (legacy 1 Kasten OU multi-Kästen) en
 *  une liste de cibles [{ baustelleKey, baustelle }]. Rétrocompatible : un
 *  ancien rec `{ baustelleKey, baustelle }` → une seule cible. */
export function tankbelegZiele(z) {
  if (!z) return [];
  if (Array.isArray(z.ziele)) return z.ziele.filter((x) => x && x.baustelleKey);
  if (z.baustelleKey) return [{ baustelleKey: z.baustelleKey, baustelle: z.baustelle || "" }];
  return [];
}

/** Compteurs par box pour le bandeau (parallèle à mgmtBilanz, mais par box). */
export function boxenBilanz(boxen) {
  const z = { gesamt: 0, ohneLn: 0, ohneRe: 0, komplett: 0 };
  for (const e of boxen || []) {
    if (!e.zaehlt) continue;
    z.gesamt++;
    if (e.needsLn) z.ohneLn++;
    if (e.needsRe) z.ohneRe++;
    if (!e.needsLn && !e.needsRe) z.komplett++;
  }
  return z;
}

/** Cibles possibles d'une re-Zuordnung : les autres Baustellen-Tage zählenden
 *  de la même semaine (un LN juste mais mal affecté est déplacé vers le bon). */
export function reZuordnungZiele(week, current, lnState = {}, sd = null) {
  return lnManagementListe(week, lnState, sd)
    .filter((e) => e.zaehlt && !(e.bi === current.bi && e.d === current.d))
    .map((e) => ({
      bi: e.bi, d: e.d, key: e.key, title: e.title, dd: e.dd, kunde: e.kunde,
      lnStatus: e.lnStatus, hatLn: e.lnStatus === "akzeptiert",
    }));
}

// ------------------------------------------------------------
//  Qualité par Sakra (taux de rejet) — toutes les semaines. Alimente la
//  note de fiabilité (P5, ma_bewertung_ereignisse quelle='ln_ablehnung').
// ------------------------------------------------------------
// ============================================================
//  12.08 · DÉFAUT n°96 — LE n°50 N'AVAIT ÉTÉ CORRIGÉ QU'À UN ENDROIT.
//
//  Le n°50 (11.08) : `mapStatus` ne consulte la coche du plan que s'il
//  n'existe aucun rec du jour — dès qu'un LN a été refusé une fois, le vieux
//  `abgelehnt` gagnait pour toujours. `lnManagementListe` a reçu la
//  correction : c'est l'HORODATAGE qui tranche, la dernière décision fait foi.
//
//  Cette fonction-ci appelait `mapStatus` en direct, sans elle. Mesuré en
//  production sur l'onglet Sakra-Qualität :
//
//      FINALTEST-MA-02 · LN gesamt 1 · akzeptiert 0 · abgelehnt 1 · 100 %
//
//  …pour un LN que la box affiche « ✓ AKZEPTIERT » et que l'onglet Dateien
//  nomme « FINALTEST-LN-BAU-001-v3.png · Akzeptiert », au même instant.
//
//  Et cet écran-là n'est pas décoratif : son en-tête dit « Grundlage für die
//  spätere Zuverlässigkeitsnote ». **Un taux de refus de 100 % sur un
//  justificatif accepté se paie dans la notation d'une personne.**
//
//  La qualité lit désormais la MÊME liste que les autres écrans — une seule
//  source pour un seul fait. Elle hérite au passage du n°94 : un BÜP qui porte
//  le Nachweis entre dans la statistique, comme il entre dans le canal.
// ============================================================
/* MOD-LN 1111 · 11 */ function lnStateJeWoche(lnState) { const m = new Map(); for (const k of Object.keys(lnState || {})) { const t = k.split("|").slice(0, -2).join("|"); if (!m.has(t)) m.set(t, {}); m.get(t)[k] = lnState[k]; } return m; } export function sakraQualitaet(data, lnState = {}, dokumente = null) {
  const stat = new Map(); const jeWoche = lnStateJeWoche(lnState);   // MOD-LN 1111 · 11 : chaque semaine ne relit que SES clés (avant : toutes les clés × chaque jour × chaque semaine)
  (data && data.weeks || []).forEach((week) => {
    for (const e of lnManagementListe(week, jeWoche.get(week && week.tag) || {}, (data && data.stammdaten) || null, dokumente)) {
      if (!e.zaehlt || !e.sakra) continue;
      const s = stat.get(e.sakra) ||
        { name: e.sakra, gesamt: 0, akzeptiert: 0, abgelehnt: 0, eingereicht: 0, offen: 0 };
      s.gesamt++;
      if (e.lnStatus === "akzeptiert") s.akzeptiert++;
      else if (e.lnStatus === "abgelehnt") s.abgelehnt++;
      else if (e.lnStatus === "eingereicht") s.eingereicht++;
      else s.offen++;
      stat.set(e.sakra, s);
    }
  });
  return [...stat.values()]
    .map((s) => ({
      ...s,
      // taux de rejet = rejets / LN déjà tranchés (akzeptiert + abgelehnt)
      ablehnQuote: (s.akzeptiert + s.abgelehnt) ? s.abgelehnt / (s.akzeptiert + s.abgelehnt) : 0,
      // taux de livraison = LN livrés (reçus + acceptés) / total demandé
      lieferQuote: s.gesamt ? (s.akzeptiert + s.eingereicht) / s.gesamt : 0,
    }))
    .sort((a, b) => (b.ablehnQuote - a.ablehnQuote) || (b.gesamt - a.gesamt) || a.name.localeCompare(b.name));
}

// ------------------------------------------------------------
//  Tankbelege reçus par le LN-Management (Wortlaut : « les tankbeleg sont
//  recu par le LN management […] bearbeiten les fichier recu et pouvoir les
//  löschen »). Vue à partir du sidecar Kraftstoff (state:fuelreq, P3).
// ------------------------------------------------------------
export function tankbelegDateien(fuelreq, sd = null, zuordnung = {}) {
  const S = fuelreq || {};
  const Z = zuordnung || {};
  const belege = Array.isArray(S.belege) ? S.belege : [];
  const txById = new Map((S.transaktionen || []).map((t) => [t.id, t]));
  const anfById = new Map((S.anfragen || []).map((a) => [a.id, a]));
  return belege
    // n°436 — ET RIEN DE CE QUI EST DÉJÀ À LA CORBEILLE. La liste de gestion
    // du LN sert à RANGER des pièces vivantes ; un Tankbeleg retiré vit au
    // Papierkorb des Tankbelege, qui a sa propre porte et sa porte de retour.
    // Le montrer encore ici offrirait un second 🗑 à une pièce déjà retirée,
    // et un « Baustellenkasten zuordnen » à une pièce qui ne compte plus.
    // (Même règle que `leitstand`, `kraftstoffProBaustelle` et le dossier du
    // chantier, qui filtrent tous `geloescht`.)
    .filter((b) => b.dateiId && !b.geloescht) // seuls ceux avec un fichier à gérer
    .map((b) => {
      const tx = txById.get(b.transaktionId) || null;
      const anf = tx ? anfById.get(tx.anfrageId) || null : null;
      const m = anf && sd && anf.maId ? (sd.mitarbeiter || []).find((x) => x.id === anf.maId) : null;
      const z = Z[b.id] || null; // Zuordnung à un/des Baustellenkasten (+ note)
      const ziele = tankbelegZiele(z); // 1 (manuell) OU plusieurs (Zeitraum/A-Nr)
      const first = ziele[0] || null;
      return {
        belegId: b.id, dateiId: b.dateiId,
        maName: (m && m.name) || (anf && anf.name) || (anf && anf.maId) || "—",
        belegBetrag: b.belegBetrag, betragGesendet: b.betragGesendet,
        status: b.status || "eingereicht", createdAt: b.createdAt || "",
        fahrt: (anf && (anf.zielAdresse || anf.besonderheitGrund)) || "",
        // HOTFIX 10.12 : départ ≠ Wohnadresse — le LN-Manager voit l'adresse et le Grund (clé kraftstoff:start_abweichung_grund_1210 ; AUS : "")
        startAbweichung: startAbweichungText(anf) ? { text: startAbweichungText(anf), startAdresse: (anf && anf.startAdresse) || "", wohnadresse: (anf && anf.startAbweichung && anf.startAbweichung.wohnadresse) || "" } : null,
        // Attribution à un/des Baustellenkasten (Wortlaut §94 : plusieurs Tankbelege
        // → un même Kasten, avec note ; §131/§139 : un Tankbeleg peut couvrir
        // plusieurs Kästen par Leistungszeitraum ou par A-Nummer).
        ziele,
        baustelleKey: first ? first.baustelleKey : null,
        baustelle: first ? first.baustelle : "",
        note: z ? z.note || "" : "",
        modus: z ? (z.modus || (first ? "manuell" : "")) : "",
        zrVon: z ? z.zr_von || null : null, zrBis: z ? z.zr_bis || null : null,
        anr: z ? z.anr || null : null,
        zugeordnet: ziele.length > 0,
        // 24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : LA PORTE
        // MORTE. `tankbelegZuordnungFreigeben`/`tankbelegZuordnungVerwerfen`
        // existent (managementRepository.js), mais AUCUN écran ne les
        // appelait — ce mapping-ci ne rendait même pas `z.automatisch`/
        // `z.status` au composant, qui ne pouvait donc pas savoir qu'une
        // ligne « zugeordnet » n'était encore qu'un VORSCHLAG de la machine
        // (Wortlaut 25.07, §34 : « tout ce qui se fait automatiquement doit
        // toujours être freigegeben par l'homme »). La carte se lisait donc
        // comme une attribution déjà actée — un chip vert pour une
        // proposition qu'AUCUN chiffre ne compte encore (statistik/
        // sammler.js l'exclut déjà via `zuordnungZieleFreigegeben`).
        vorschlagOffen: !!(z && !istZuordnungFreigegeben(z)),
      };
    })
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

/** Regroupe les Tankbelege attribués par Baustellenkasten (plusieurs par Kasten
 *  → Wortlaut §94 ; un Tankbeleg multi-cibles apparaît sous chaque Kasten). */
export function tankbelegeProKasten(dateien) {
  const map = new Map();
  for (const d of dateien || []) {
    for (const ziel of d.ziele || []) {
      if (!ziel.baustelleKey) continue;
      const g = map.get(ziel.baustelleKey) ||
        { key: ziel.baustelleKey, baustelle: ziel.baustelle || d.baustelle || "", belege: [] };
      g.belege.push(d);
      map.set(ziel.baustelleKey, g);
    }
  }
  return [...map.values()].sort((a, b) => String(a.baustelle).localeCompare(String(b.baustelle)));
}

// ------------------------------------------------------------
//  Libellés du Verlauf (event_log) — « qui a fait quoi ».
// ------------------------------------------------------------
export const VERLAUF_LABEL = {
  ln_akzeptiert:     { label: "LN akzeptiert", ic: "✓", farbe: "green" },
  ln_abgelehnt:      { label: "LN abgelehnt",  ic: "✕", farbe: "red" },
  ln_neu_zugeordnet: { label: "LN neu zugeordnet", ic: "↔", farbe: "blue" },
  ln_zeitraum_akzeptiert: { label: "LN-Zeitraum akzeptiert (Vorschlag)", ic: "✓", farbe: "green" },
  ln_zeitraum_manuell:    { label: "LN-Zeitraum manuell zugeordnet", ic: "🗓", farbe: "blue" },
  ln_zeitraum_alle:  { label: "LN-Zeitraum auf alle Baustellen angewendet", ic: "🗓", farbe: "green" },
  ln_erhalten:       { label: "LN als erhalten markiert", ic: "📱", farbe: "green" },
  ln_hochgeladen:    { label: "LN vom LN-Management hochgeladen", ic: "🗂", farbe: "blue" }, ln_gedreht: { label: "LN gedreht", ic: "↻", farbe: "blue" },   // HF22 (17.11.2026) : modules/ln/lnDrehen.js
  re_gesetzt:        { label: "RE gesetzt", ic: "€", farbe: "green" },
  sakra_angeschrieben: { label: "Sakra angeschrieben", ic: "📨", farbe: "amber" },
  datei_geloescht:   { label: "Datei gelöscht", ic: "🗑", farbe: "amber" },
  rechnung_zugeordnet:          { label: "Rechnung bestätigt", ic: "€", farbe: "green" },
  rechnung_manuell_zugeordnet:  { label: "Rechnung manuell zugeordnet", ic: "€", farbe: "blue" },
  rechnung_zeitraum_zugeordnet: { label: "Rechnung per Leistungszeitraum zugeordnet", ic: "€", farbe: "green" },
  rechnung_anr_zugeordnet:      { label: "Rechnung per A-Nummer zugeordnet", ic: "€", farbe: "green" },
  ln_anr_zugeordnet:            { label: "LN per A-Nummer zugeordnet", ic: "🗓", farbe: "green" },
  tankbeleg_zeitraum_zugeordnet:{ label: "Tankbeleg per Leistungszeitraum zugeordnet", ic: "⛽", farbe: "blue" },
  tankbeleg_anr_zugeordnet:     { label: "Tankbeleg per A-Nummer zugeordnet", ic: "⛽", farbe: "blue" },
  rechnung_zuordnung_aufgehoben:{ label: "Rechnungs-Zuordnung aufgehoben", ic: "€", farbe: "amber" },
  rechnung_vorschlag_abgelehnt: { label: "Rechnungs-Vorschlag abgelehnt", ic: "€", farbe: "slate" },
  rechnung_vorschlag_wiederhergestellt: { label: "Rechnungs-Vorschlag wiederhergestellt", ic: "€", farbe: "blue" },
  tankbeleg_zugeordnet:  { label: "Tankbeleg einem Baustellenkasten zugeordnet", ic: "⛽", farbe: "blue" },
  tankbeleg_aufgehoben:  { label: "Tankbeleg-Zuordnung aufgehoben", ic: "⛽", farbe: "amber" },
  // Douze actions de ce module écrivaient bien `domaene: "ln"` — donc elles
  // remontaient dans cet onglet — sans jamais avoir de ligne ici : `verlaufMeta`
  // retombait sur le nom technique, et l'auditeur lisait « ln_zeitraum_aufgehoben »
  // en gras. Les libellés sont repris MOT POUR MOT de `verlauf/aktionen.js`, la
  // table de la maison, pour que les deux journaux nomment le même geste pareil.
  ln_angefordert:        { label: "Leistungsnachweis angefordert", ic: "📨", farbe: "amber" },
  ln_anfrage_erinnert:   { label: "An den Leistungsnachweis erinnert", ic: "🔔", farbe: "amber" },
  ln_anfrage_erledigt:   { label: "Anforderung des Leistungsnachweises erledigt", ic: "✓", farbe: "green" },
  ln_akzeptanz_zurueckgenommen: { label: "Annahme des Leistungsnachweises zurückgenommen", ic: "↩", farbe: "amber" },
  ln_entkoppelt:         { label: "Leistungsnachweis entkoppelt", ic: "↔", farbe: "amber" },
  ln_entfernt:           { label: "Leistungsnachweis entfernt", ic: "🗑", farbe: "amber" },
  ln_zeitraum_aufgehoben:{ label: "LN-Zeitraum aufgehoben", ic: "↩", farbe: "amber" },
  datei_wiederhergestellt: { label: "Datei wiederhergestellt", ic: "♻", farbe: "green" },
  klaerung_gefragt:      { label: "Klärung angefragt", ic: "❓", farbe: "amber" },
  klaerung_beantwortet:  { label: "Klärung beantwortet", ic: "💬", farbe: "blue" },
  klaerung_abgeschlossen:{ label: "Klärung abgeschlossen", ic: "✓", farbe: "green" },
  tankbeleg_zuordnung_freigegeben: { label: "Zuordnung des Tankbelegs freigegeben", ic: "⛽", farbe: "green" },
  tankbeleg_zuordnung_verworfen:   { label: "Zuordnung des Tankbelegs verworfen", ic: "⛽", farbe: "slate" },
};
export const verlaufMeta = (aktion) =>
  VERLAUF_LABEL[aktion] || { label: aktion || "Aktion", ic: "•", farbe: "slate" };

// ============================================================
//  Wortlaut 24.07 (19-FINAL) : « tous les chantiers ayant le MÊME NOM et la
//  MÊME A-NUMMER sur le Einsatzzeitraum programmé, lors de l'upload du
//  Rechnung ou du LN, reçoivent le même LN ou le RE upload. »
//
//  Décisions actées avec Proprietaire : regroupement = NOM **ET** A-Nummer (les
//  deux) ; Einsatzzeitraum = DATES LIBRES von→bis.
//
//  Pourquoi une fonction à part : les attributions groupées existantes
//  (zeitraumAufAlleAnwenden / lnAnrAnwenden) ne balayaient QUE la semaine
//  affichée et raisonnaient en INDEX DE JOUR (0-6) — un chantier courant sur
//  plusieurs semaines n'était donc coché que sur la semaine à l'écran, alors
//  que l'app promet « la A-Nummer est la clé universelle du chantier ».
// ============================================================

/** Normalisation de comparaison : insensible à la casse, aux accents et aux
 *  espaces multiples — « Kaiserslautern  Hbf » = « kaiserslautern hbf ». */
const DIAKRITIKA = new RegExp("[\u0300-\u036f]", "g");
const vergleichbar = (s) => clean(s).toLowerCase()
  .normalize("NFD").replace(DIAKRITIKA, "").replace(/\s+/g, " ");

/** Toutes les Baustellenboxen de TOUTES les semaines qui portent le même nom
 *  ET la même A-Nummer, dont les jours zählenden tombent dans [von, bis]
 *  (vraies dates — la période peut franchir les semaines).
 *  Retourne chaque box enrichie de { wi, tag, gedeckteTage, vollGedeckt }.
 *  von/bis absents = aucune borne de ce côté. */
export function boxenGleicherBaustelle(weeks, lnState, sd, { titel, anr, von, bis } = {}) {
  const T = vergleichbar(titel);
  const A = clean(anr);
  if (!T || !A) return []; // les DEUX critères sont exigés (décision 24.07)
  const grenze = (x, ende) => {
    if (!x) return ende ? Infinity : -Infinity;
    const d = x instanceof Date ? new Date(x) : new Date(String(x));
    if (isNaN(d.getTime())) return ende ? Infinity : -Infinity;
    d.setHours(ende ? 23 : 0, ende ? 59 : 0, ende ? 59 : 0, ende ? 999 : 0);
    return d.getTime();
  };
  const lo = grenze(von, false), hi = grenze(bis, true);
  const out = []; const jeWoche = lnStateJeWoche(lnState);   // MOD-LN 1111 · 11
  (weeks || []).forEach((w, wi) => {
    lnBaustellenboxen(w, jeWoche.get(w && w.tag) || {}, sd).forEach((box) => {
      if (!box.zaehlt) return;
      if (vergleichbar(box.title) !== T) return;
      const gedeckteTage = (box.zaehlendTage || []).filter((d) => {
        const t = (box.tage || []).find((x) => x.d === d);
        if (!t || clean(t.anr) !== A) return false;
        const ts = t.dd instanceof Date ? t.dd.getTime() : null;
        return ts == null ? true : (ts >= lo && ts <= hi);
      });
      if (!gedeckteTage.length) return;
      out.push({ ...box, wi, tag: w.tag, gedeckteTage,
        vollGedeckt: gedeckteTage.length === (box.zaehlendTage || []).length });
    });
  });
  return out;
}

/** Regroupement par semaine — l'application du haken passe par updateWeek(wi),
 *  qui ne touche qu'UNE semaine à la fois. */
export function boxenNachWoche(boxen) {
  const m = new Map();
  for (const b of boxen || []) {
    if (!m.has(b.wi)) m.set(b.wi, []);
    m.get(b.wi).push(b);
  }
  return m;
}

/** Wortlaut 24.07 : QUI répond du LN d'une Baustellenbox — les Sakras (TOUS)
 *  s'il y en a, sinon TOUTE l'équipe planifiée. Miroir exact d'istLnZustaendig
 *  (logic.js) et de ln_zustaendig() en base : une seule règle, trois endroits.
 *  Sert à adresser la RÉCLAMATION de LN aux bonnes personnes. */
export function verantwortlicheDerBox(week, bi, sd) {
  const namen = new Map();
  for (const e of weekEinsaetze(week || { blocks: [] })) {
    if (e.block !== bi || !e.name) continue;
    if (!namen.has(e.name)) namen.set(e.name, e.funktion || "");
  }
  const alle = [...namen.entries()].map(([name, funktion]) => ({ name, funktion }));
  // 16.10.2026 (BUGS-947 S158-6) — LA MEME REGLE QU'AILLEURS : `traegtLn`.
  // Le commentaire au-dessus promet « miroir exact d'istLnZustaendig », mais
  // le code lisait `isSakraFn` (150 / 175 seulement) la ou `sakraZiele` et
  // `istLnZustaendig` lisent `traegtLn` (325 / 350 en plus). Une equipe avec
  // un BUP et aucun Sakra recevait donc la reclamation de LN en entier,
  // alors qu'une seule personne en repond.
  const sakras = alle.filter((x) => traegtLn(x.funktion));
  const ziel = sakras.length ? sakras : alle;
  return {
    ganzesTeam: !sakras.length,
    personen: ziel.map((x) => {
      const m = maByName(sd || { mitarbeiter: [] }, x.name);
      return { id: m ? m.id : null, name: x.name, funktion: x.funktion };
    }),
  };
}

/** R35 · 28.10.2026 (N1) — les recs d'une box, le plus récent d'abord (`ts`) ;
 *  sans horodatage, après les datés, dans leur ordre. */
function neuesteZuerst(recs) {
  return (Array.isArray(recs) ? recs : []).map((r, i) => [r, i])
    .sort(([a, i], [b, j]) => String((b && b.ts) || "").localeCompare(String((a && a.ts) || "")) || i - j)
    .map(([r]) => r);
}

/** M10-B2 (04.12) — LES JOURS QU'UNE ACCEPTATION COCHE (akzeptieren, alsErhalten) :
 *  chaque jour zählend du Zeitraum ET le jour de la clé, comme `hakenTageZurueck`
 *  les retire. Un Zeitraum qui ne touche aucun jour du Kasten rend [] (l'appelant
 *  retombe alors sur le seul jour de la carte, comme hier). */
export function hakenTageAkzeptanz(week, bi, key, zeitraum) {
  if (!zeitraum || !zeitraum.von || !zeitraum.bis) return [];
  const tage = new Set(tageImZeitraum(week, bi, zeitraum.von, zeitraum.bis));
  if (!tage.size) return [];
  const eigen = Number(String(key || "").split("|")[2]);
  if (Number.isInteger(eigen) && eigen >= 0 && eigen < 7) tage.add(eigen);
  return [...tage].sort((a, b) => a - b);
}
