// ============================================================
//  Logic Todo — fonctions PURES (testées).
//  P5 (Wortlaut 18.07, §2.7) : le « coin todo » de CHAQUE profil Dispo.
//    · 3 sources (auto_vorschlag / zugewiesen / selbst) — miroir public.todos,
//      partagé avec le module koordination (même store state:koordination :
//      une tâche assignée par le Teamleiter/GF apparaît ICI chez le porteur,
//      et l'organisation qu'il propose remonte à l'Überwachung).
//    · VUE CALENDRIER + deadlines : chaque tâche tombe sur le jour de sa
//      deadline (grille mensuelle) ; les tâches sans terme dans un bac à part.
//    · AUTO-Recensement : autoTodos() dérive des Vorschläge depuis les
//      anomalies (LN manquant, Beleg manquant, Dokument läuft ab, Schicht
//      nicht bestätigt) → le profil concerné les übernimmt dans son coin.
//  Réutilise les enums/chips/tri/validation du module koordination (source
//  unique de vérité) : on ne redéfinit rien, on ré-exporte.
// ============================================================
import { clean } from "../../lib/format.js";
import { isoDay, dayDate } from "../../lib/dates.js";
import {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung,
  // 29.09.2026 — D2 : la Frist OPPOSABLE (décision 22 du 05.09). Le
  // calendrier de ce module la lisait encore par `t.deadline` ; voir
  // `deadlineTag` plus bas.
  massgeblicheFrist,
  // Les trois Bereiche du profil (Wortlaut 18.07) — définis chez koordination,
  // ré-exportés ici comme tout le reste : une seule source de vérité.
  bereichZaehler, meinArbeitstag, offeneFristen, BEREICHE,
} from "../koordination/logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js"; import { schalterAn } from "../../data/backendFlag.js";   // W4 · 27.10.2026 : droits nommés (role_permissions) ; AUDIT2-1113 A2-gestes-14 : schalterAn

export {
  TODO_STATUS, TODO_QUELLE, TODO_PRIO, ORG_STATUS,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todoZusammenfassung, massgeblicheFrist,
  // Les trois Bereiche du profil (Wortlaut 18.07) — définis chez koordination,
  // ré-exportés ici comme tout le reste : une seule source de vérité.
  bereichZaehler, meinArbeitstag, offeneFristen, BEREICHE,
};

const MONATE_LANG = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

// ---------- « Meine » Aufgaben : celles de mon rôle OU de mon compte ----------
/** Tâches visibles dans le coin d'un profil : besitzerRolle == mon rôle Dispo
 *  ou besitzerId == mon compte. */
export function meineTodos(todos, { rolle, id } = {}) {
  return (todos || []).filter((t) =>
    (rolle && t.besitzerRolle === rolle && !nurDiePerson(t)) ||   // AUDIT2-1113 A2-gestes-14 (AUS) : la tâche Team d'UNE personne n'est que chez elle
    (id && t.besitzerId === id));
}

// ---------- Deadline → jour (clé de calendrier) ----------
// ============================================================
//  29.09.2026 — MISSION D2 (F6) : « LE CALENDRIER LIT LA FRIST OPPOSABLE ».
//
//  CE QUI ÉTAIT MESURÉ. La décision 22 de Proprietaire (05.09, S64) a tranché
//  qu'une Aufgabe porte DEUX dates — celle que le demandeur a écrite et
//  celle que le porteur a proposée et que le demandeur a ACCEPTÉE — et que
//  c'est la seconde qui est opposable « aux compteurs et au tri ». Elle l'est
//  depuis, partout : `istUeberfaellig`, `todosSortiert`, `meinArbeitstag`,
//  `offeneFristen`, `bereichZaehler` lisent tous `massgeblicheFrist`.
//
//  LE CALENDRIER, LUI, RANGEAIT ENCORE LA TÂCHE SUR `t.deadline`. Une tâche
//  demandée pour le 22 et engagée au 21 tombait donc sur la case du 22, et
//  la case du 21 — celle sur laquelle les deux parties se sont mises
//  d'accord — restait vide. Pire : la case comptait ses « offen » et ses
//  « überfällig » avec `todoZusammenfassung`, qui lit la Frist opposable.
//  La grille rangeait donc avec une date et comptait avec l'autre : la case
//  du 22 pouvait afficher « 1 tâche · 1 en retard » un 21 au soir, sans que
//  rien n'explique pourquoi.
//
//  UNE SEULE AUTORITÉ. Le jour reste LOCAL (`isoDay`), comme depuis le n°252.
// ============================================================
/** Jour (ISO yyyy-mm-dd) sur lequel tombe une tâche dans le calendrier =
 *  celui de sa Frist OPPOSABLE (décision 22). null = pas de terme (bac
 *  « ohne Termin »). */
export function deadlineTag(t) {
  const frist = massgeblicheFrist(t);
  if (!frist) return null;
  const d = new Date(frist);
  return Number.isNaN(d.getTime()) ? null : isoDay(d);
}

/** R3.3 — Les tâches d'UNE case du calendrier, rangées comme la grille les
 *  range (`deadlineTag`, la Frist opposable). La liste du jour cliqué lisait
 *  ailleurs `t.deadline` : une tâche engagée au 21 (organisation acceptée)
 *  comptait « 1 » dans la case du 21, et la liste du 21 restait vide. */
export function todosAmTag(todos, iso) {
  if (!iso) return [];
  return todosSortiert((todos || []).filter((t) => t && deadlineTag(t) === iso));
}

/** Tâches sans deadline (affichées hors grille). */
export function todosOhneTermin(todos) {
  return todosSortiert((todos || []).filter((t) => !deadlineTag(t)));
}

// ---------- Grille mensuelle (6 semaines × 7 jours, lundi → dimanche) ----------
/** Grille d'un mois : tableau de 6 semaines de 7 cellules { iso, tag, imMonat, datum }. */
export function monatsGitter(jahr, monatIndex) {
  const erster = new Date(jahr, monatIndex, 1);
  // Décalage lundi=0 … dimanche=6.
  const versatz = (erster.getDay() + 6) % 7;
  const start = new Date(jahr, monatIndex, 1 - versatz);
  const wochen = [];
  for (let w = 0; w < 6; w++) {
    const tage = [];
    for (let d = 0; d < 7; d++) {
      const datum = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      tage.push({
        iso: isoDay(datum), tag: datum.getDate(),
        imMonat: datum.getMonth() === monatIndex, datum,
      });
    }
    wochen.push(tage);
  }
  return wochen;
}

/** Libellé « Monat Jahr » (DE). */
export function monatLabel(jahr, monatIndex) {
  return `${MONATE_LANG[monatIndex] || ""} ${jahr}`;
}

/** Calendrier des tâches d'un mois : chaque cellule reçoit ses tâches (par
 *  deadline), plus les compteurs offen/überfällig ; ohneTermin séparé. */
export function todosKalender(todos, { jahr, monat, now = new Date() } = {}) {
  const j = jahr != null ? jahr : now.getFullYear();
  const m = monat != null ? monat : now.getMonth();
  const heuteIso = isoDay(now);
  const proTag = new Map();
  for (const t of todos || []) {
    const k = deadlineTag(t);
    if (!k) continue;
    if (!proTag.has(k)) proTag.set(k, []);
    proTag.get(k).push(t);
  }
  const wochen = monatsGitter(j, m).map((woche) =>
    woche.map((zelle) => {
      const liste = todosSortiert(proTag.get(zelle.iso) || []);
      // « Le Kalender ne compte comme ouvertes ni les taches assignees ni les
      // bloquees » (02.09.2026, agents). La case redefinissait ICI sa PROPRE
      // notion d ouvert (`offen || in_arbeit`) alors que le Bloc 26 n en pose
      // qu une pour toute la maison — zugewiesen et blockiert sont AUSSI des
      // taches ouvertes — et que c est celle qu emploient istOffen, le tri,
      // todoZusammenfassung, meinArbeitstag, offeneFristen et bereichZaehler.
      // Deux taches du 15.06.2026, l une zugewiesen l autre blockiert : la
      // case montrait « 2 taches · 0 ouverte », et la BLOQUEE — celle qui a
      // le plus besoin d etre vue — etait celle qui disparaissait le mieux
      // du compteur. On ne recompte plus rien ici : on lit le compteur de
      // koordination, comme ce module lit tout le reste (une seule source
      // de verite, cf. l en-tete du fichier).
      const z = todoZusammenfassung(liste, now);
      return {
        ...zelle,
        heute: zelle.iso === heuteIso,
        todos: liste,
        offen: z.offen,
        ueberfaellig: z.ueberfaellig,
      };
    }));
  return {
    jahr: j, monat: m, label: monatLabel(j, m), heuteIso,
    wochen, ohneTermin: todosOhneTermin(todos),
  };
}

/** Navigation de mois : renvoie { jahr, monat } décalé de +/- delta mois. */
export function monatVerschieben(jahr, monat, delta) {
  const d = new Date(jahr, monat + delta, 1);
  return { jahr: d.getFullYear(), monat: d.getMonth() };
}

// ============================================================
//  AUTO-Recensement (source « auto_vorschlag ») — dérive des Vorschläge
//  depuis les anomalies. Fonction PURE : reçoit déjà les anomalies comptées
//  par les autres modules (LN, Kraftstoff, Verwaltung, Bestätigung), n'en
//  fetch aucune → testable et sans cycle d'import.
// ============================================================
//  Mapping anomalie → Abteilung responsable :
//    LN manquant           → lnb
//    Tankbeleg manquant    → kraftstoff
//    Dokument läuft ab/ex. → verwaltung
//    Schicht nicht bestät. → einsatzleiter
export const VORSCHLAG_ROLLE = {
  ln: "lnb", beleg: "kraftstoff", dok: "verwaltung", unbest: "einsatzleiter",
};

const isoInTagen = (n, now = new Date()) =>
  new Date(now.getTime() + n * 86400000).toISOString();

// ============================================================
//  DEFAUT n°154 — L ECHEANCE POURSUIVAIT L OBSERVATEUR.
//
//  Les SEPT echeances de `autoTodos` etaient calculees depuis `now`.
//  Sonde executee sur une Schicht du 19.08 :
//
//      radar le 14.08 -> echeance 15.08 · ueberfaellig: false
//      radar le 20.08 -> echeance 21.08 · ueberfaellig: false  (Schicht passee)
//      radar le 30.09 -> echeance 01.10 · ueberfaellig: false  (six semaines apres)
//
//  L echeance suivait la date d observation. Et comme une proposition NON
//  REPRISE n est persistee nulle part (`vorschlagKey` n est stocke qu une
//  fois reprise), elle est re-derivee a chaque rendu avec une echeance
//  neuve. `istUeberfaellig` ne pouvait donc JAMAIS etre vrai pour elle :
//  jamais en retard, donc jamais d escalade.
//
//  Ce n etait pas un oubli, c etait pire : LE MECANISME AVAIT L AIR DE
//  MARCHER. L echeance s affichait, `istUeberfaellig` existait et etait
//  cablee — elle ne pouvait simplement pas se declencher.
//
//  L echeance s ancre desormais sur l EVENEMENT (la Schicht, la peremption,
//  la demande). Un point fixe dans le monde, pas dans l observateur : une
//  proposition en retard le RESTE.
//
//  Repli DECLARE, jamais silencieux : si un producteur oublie la date, on
//  retombe sur `now` mais l objet porte `fristAusEreignis: false`. Oublier
//  la provenance coute la precision, jamais la verite (meme regle qu en
//  U4.1 pour les distances).
// ============================================================
const ZUM_TAG = (d) => {
  if (!d) return null;
  const t = d instanceof Date ? TAG_ODER_INSTANT(d) : Date.parse(String(d).length === 10
    ? String(d) + 'T00:00:00Z' : String(d));
  return Number.isNaN(t) ? null : t;
};

/** L echeance, ancree sur l evenement quand il est connu.
 *  Rend `{ deadline, fristAusEreignis }` — la seconde dit sur QUOI on a
 *  compte, pour qu un ecran ne presente jamais une derive comme une date. */
export function fristAusEreignis(datum, versatzTage, now = new Date()) {
  const t = ZUM_TAG(datum);
  if (t == null) {
    return { deadline: isoInTagen(versatzTage, now), fristAusEreignis: false };
  }
  return {
    deadline: new Date(t + versatzTage * 86400000).toISOString(),
    fristAusEreignis: true,
  };
}

// « Une anomalie sans identifiant absorbe toutes ses soeurs » (02.09.2026,
// agents). Les six familles faisaient `const ref = x.id || x.mitarbeiter || ""`
// puis `"auto:beleg:" + ref` : quand AUCUNE source de reference n est
// renseignee, la clef devient « auto:beleg: » — UNE seule clef pour toutes
// les anomalies sans reference de cette famille. Comme l idempotence de
// vorschlagUebernehmen s appuie sur cette clef, le premier beleg repris
// fermait la porte a tous ses successeurs, pour toujours.
// A defaut de reference on prenait le RANG dans le lot : une clef par anomalie
// valait mieux qu une clef pour toutes. Le « # » la marque comme un repli,
// jamais confondable avec un id.
//
// ------------------------------------------------------------
//  BUGS-947 S194-7 — LE RANG N EST PAS UNE IDENTITE, ET IL BOUGE.
//
//  Le commentaire ci-dessus le reconnaissait deja (« ce n est pas une
//  identite ») ; voici ce que ca coute. Le rang est la POSITION dans le lot
//  d anomalies, et ce lot est recalcule a chaque radar : des que l anomalie
//  qui precede est resolue, toutes celles qui la suivent reculent d un cran.
//  Une anomalie reprise sous « auto:beleg:#3 » revient donc le lendemain sous
//  « auto:beleg:#2 », l idempotence de `vorschlagUebernehmen` ne la reconnait
//  pas, et la meme tache est proposee une seconde fois. Symetriquement, la
//  tache reprise au rang 2 bloque une anomalie DIFFERENTE qui vient d y
//  glisser. Un identifiant qui depend de ce qui l entoure n identifie rien.
//
//  Le repli s ancre donc sur le CONTENU de l anomalie : une empreinte
//  deterministe de ses champs (FNV-1a 32 bits, la mecanique de la maison —
//  `lib/schichtId.js` l.43, `dokumentation/archiv.js`), clefs triees pour que
//  l ordre d ecriture de l objet ne compte pas. La meme anomalie rend la meme
//  clef, quelle que soit sa place dans le lot.
//
//  CE QU IL FAUT SAVOIR, DECLARE PLUTOT QUE CACHE :
//  ① Deux anomalies au contenu IDENTIQUE et sans aucune reference rendent la
//     meme clef, donc une seule proposition. C est assume : sans reference et
//     sans un champ qui differe, rien dans les donnees ne les distingue — et
//     une proposition fusionnee vaut mieux que la meme proposee deux fois,
//     qui est le defaut mesure ici.
//  ② Un objet dont AUCUN champ n est renseigne n a pas de contenu a
//     empreindre : son empreinte serait commune a toutes ses soeurs, soit
//     exactement le defaut du 02.09. Pour celui-la, et pour lui seul, on
//     retombe sur le rang.
//  ③ Les clefs de repli CHANGENT de forme une fois. Une proposition deja
//     reprise sous « #3 » sera proposee une derniere fois sous sa nouvelle
//     clef, puis plus jamais. C est le prix d un identifiant qui cesse de
//     bouger, et il se paie une seule fois.
// ------------------------------------------------------------
/** Une empreinte deterministe, sans dependance : FNV-1a 32 bits. Pas de
 *  `crypto` — ce code tourne aussi dans un banc Node sans WebCrypto. */
function empreinte(s) {
  let h = 0x811c9dc5;
  const t = String(s);
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
/** Le texte STABLE d une valeur : clefs triees, profondeur comprise. Deux
 *  objets egaux au sens du metier rendent le meme texte, meme ecrits dans un
 *  autre ordre. */
function stabilText(v) {
  if (v == null) return "";
  if (typeof v === "function") return "";
  if (Array.isArray(v)) return "[" + v.map(stabilText).join(",") + "]";
  if (typeof v === "object") {
    return "{" + Object.keys(v).sort().map((k) => k + ":" + stabilText(v[k])).join(",") + "}";
  }
  return String(v);
}
/** L empreinte du contenu, ou "" quand il n y a pas de contenu (cas ②). */
function inhaltsRef(x) {
  if (!x || typeof x !== "object") return "";
  const hatInhalt = Object.keys(x).some((k) => {
    const v = x[k];
    if (v == null || v === "" || typeof v === "function") return false;
    if (typeof v === "object") return stabilText(v) !== (Array.isArray(v) ? "[]" : "{}");
    return true;
  });
  return hatInhalt ? empreinte(stabilText(x)) : "";
}
const vorschlagKeyFuer = (praefix, ref, x, rang) =>
  praefix + (clean(ref) || "#" + (inhaltsRef(x) || rang));

/** « Rechnung fehlt » (TB C2, 26.11) : la règle de TodoEcke.useVorschlaege, MOT POUR MOT, pour la règle
 *  `rechnung_fehlt` de la file. TodoEcke garde son bloc (le fichier est épinglé ligne à ligne par
 *  tb-ersatz-bericht-tag) ; le banc c2-regeln.test.js ⑥ compare les deux textes. Baustelle active de la semaine
 *  OUVERTE sans RE-Haken ni Rechnungs-Nr. ; `datum` = le dernier jour actif (n154). Sans semaine : []. */
export function rechnungOffenListe(week) {
  const rechnungOffen = [];
  const cl = (x) => String(x || "").trim();
  if (week) (week.blocks || []).forEach((b, bi) => {
    const titel = (b.titles || []).find(Boolean) || "";
    const aktiv = (b.days || []).some((d) => cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr));
    const hatRe = cl(b.rechnr) || (b.days || []).some((d) => String(d && d.re) === "X");
    let letzterTag = null;
    (b.days || []).forEach((d, di) => {
      if (cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr)) letzterTag = di;
    });
    if (titel && aktiv && !hatRe) rechnungOffen.push({ baustelle: titel,
      key: `${week.tag}|${bi}`,
      datum: letzterTag == null ? null : dayDate(week.monday, letzterTag) });
  });
  return rechnungOffen;
}

/** Dérive les tâches auto (drafts) depuis les anomalies. Chaque draft a une
 *  `vorschlagKey` STABLE (idempotence de l'übernehmen). */
export function autoTodos(anomalien = {}, now = new Date()) {
  const V = [];
  const {
    lnOffen = [], belegeFehlen = [], dokAblauf = [], schichtUnbestaetigt = [],
    rechnungOffen = [], anfrageOffen = [], kostenAnomalie = [],
  } = anomalien;

  for (const [i, x] of [...lnOffen].entries()) {
    const ref = x.key || x.id || x.baustelle || "";
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:ln:", ref, x, i),
      besitzerRolle: VORSCHLAG_ROLLE.ln,
      titel: `LN zuordnen: ${x.baustelle || "Baustelle"}`,
      beschreibung: "System-Radar: Baustelle dieser Woche ohne Leistungsnachweis.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "leistungsnachweise", refId: x.id || null,
      // n154 : ancre sur le JOUR DE LA SCHICHT (`dd`), pas sur aujourd hui.
      // Un LN se rend apres la prestation ; +2 jours apres CE jour-la.
      ...fristAusEreignis(x.datum, 2, now),
    });
  }
  for (const [i, x] of [...belegeFehlen].entries()) {
    const ref = x.id || x.mitarbeiter || "";
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:beleg:", ref, x, i),
      besitzerRolle: VORSCHLAG_ROLLE.beleg,
      titel: `Tankbeleg fehlt${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`,
      beschreibung: "Genehmigte Kraftstoff-Anfrage ohne hochgeladenen Beleg — nachfassen.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kraftstoff_anfragen", refId: x.id || null,
      // n154 : ancre sur la date de la DEMANDE, pas sur aujourd hui.
      ...fristAusEreignis(x.datum, 1, now),
    });
  }
  for (const [i, x] of [...dokAblauf].entries()) {
    const ref = x.refId || x.id || x.maName || "";
    const ex = !!x.abgelaufen;
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:dok:", ref, x, i),
      besitzerRolle: VORSCHLAG_ROLLE.dok,
      titel: `${ex ? "Dokument abgelaufen" : "Dokument läuft ab"}${x.maName ? ": " + x.maName : ""}`,
      beschreibung: `${x.typ || "Voraussetzungs-Dokument"} ${ex ? (x.sperrt === false ? "ist abgelaufen." : "ist abgelaufen — Mitarbeiter nicht planbar.") : (x.tage !== null && x.tage !== "" && +x.tage === 0 ? "läuft heute ab." : +x.tage === 1 ? "läuft morgen ab." : `läuft in ${x.tage ?? "?"} Tagen ab.`)} Verlängerung anfordern.`,
      prioritaet: ex && x.sperrt !== false ? "kritisch" : "wichtig", quelle: "auto_vorschlag",   // Z4 24.12 : ohne eingeschaltete Sperre ist niemand gesperrt (wie die Glocke, ablaufSperrt1223.js)
      refTabelle: "ma_dokumente", refId: x.refId || null,
      // n154 : l echeance EST la date de peremption. `now + tage` donnait la
      // meme valeur le premier jour puis derivait a chaque nouveau rendu —
      // un document perime depuis six mois se voyait reoctroyer une echeance
      // future. Ici elle est FIXE, et deja passee s il est perime.
      ...fristAusEreignis(x.ablauf, 0, now),
    });
  }
  for (const [i, x] of [...rechnungOffen].entries()) {
    const ref = x.key || x.baustelle || "";
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:re:", ref, x, i),
      besitzerRolle: "lnb",
      titel: x.titel || `Rechnung fehlt: ${x.baustelle || "Baustelle"}`,
      beschreibung: x.satz || "System-Radar: Baustelle mit angenommenem Leistungsnachweis ohne zugeordnete Rechnung.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "rechnungen", refId: null,
      // n154 : ancre sur le DERNIER jour actif du chantier cette semaine.
      ...fristAusEreignis(x.datum, 3, now),
    });
  }
  for (const [i, x] of [...anfrageOffen].entries()) {
    const ref = x.id || x.mitarbeiter || "";
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:anfrage:", ref, x, i),
      besitzerRolle: "kraftstoff",
      titel: `Kraftstoff-Anfrage unbearbeitet${x.mitarbeiter ? ": " + x.mitarbeiter : ""}`,
      beschreibung: "Eine eingereichte Kraftstoff-Anfrage wartet auf Bearbeitung.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kraftstoff_anfragen", refId: x.id || null,
      // n154 : ancre sur la date de SOUMISSION de la demande.
      ...fristAusEreignis(x.datum, 1, now),
    });
  }
  for (const [i, x] of [...kostenAnomalie].entries()) {
    const ref = x.id || x.ref || "";
    V.push({
      vorschlagKey: vorschlagKeyFuer("auto:kosten:", ref, x, i),
      besitzerRolle: "statistiker",
      titel: x.titel || "Kosten-Anomalie prüfen",
      beschreibung: x.beschreibung || "Auffällige Abweichung bei den Kosten — bitte prüfen.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "kosten", refId: x.id || null,
      // n154 : ancre sur la date du BELEG, pas sur aujourd hui.
      ...fristAusEreignis(x.datum, 3, now),
    });
  }
  // Schichten non bestätigt : agrégé (nombre) OU liste détaillée.
  //
  // n154, le cas le plus lourd des sept. Il etait passe comme un NOMBRE
  // (`ub.badge || 0`) : une seule proposition pour toutes les Schichten, et
  // AUCUNE date a laquelle s ancrer. Or confirmer une Schicht n a de sens
  // qu AVANT qu elle ait lieu — `now + 1` est une absurdite pour une Schicht
  // de la semaine prochaine comme pour une deja passee.
  //
  // On garde UNE proposition (en faire sept noierait la liste) mais on
  // l ancre sur la PLUS PROCHE des Schichten concernees : c est elle qui
  // fait mordre l echeance, et un jour AVANT elle, pas apres.
  const unbestListe = Array.isArray(schichtUnbestaetigt) ? schichtUnbestaetigt : [];
  const anzahlUnbest = unbestListe.length || (+schichtUnbestaetigt || 0);
  if (anzahlUnbest > 0) {
    const tage = unbestListe.map((x) => ZUM_TAG(x && x.datum)).filter((t) => t != null);
    const frueheste = tage.length ? new Date(Math.min(...tage)) : null;
    V.push({
      vorschlagKey: "auto:unbest" + (frueheste ? ":" + montagDerWoche(frueheste.getTime()) : ""),   // MOD-TODO 12 : une clef par SEMAINE (voir en bas du fichier)
      besitzerRolle: VORSCHLAG_ROLLE.unbest,
      titel: `${anzahlUnbest} ${anzahlUnbest === 1 ? "Schicht" : "Schichten"} nicht bestätigt — nachfassen`,
      beschreibung: "Mitarbeiter haben ihre Schicht noch nicht bestätigt.",
      prioritaet: "wichtig", quelle: "auto_vorschlag",
      refTabelle: "zuweisungen", refId: null,
      // AVANT la Schicht : -1 jour. Apres, la confirmation ne sert plus.
      ...fristAusEreignis(frueheste, -1, now),
    });
  }
  return V;
}

/** Ne garde que les Vorschläge PAS encore repris (dédup par vorschlagKey ;
 *  fallback refTabelle+refId pour les tâches auto déjà seedées sans clé). */
export function neueVorschlaege(drafts, todos) {
  const keys = new Set();
  const refs = new Set();
  for (const t of todos || []) {
    if (t.vorschlagKey) keys.add(t.vorschlagKey);
    if (t.quelle === "auto_vorschlag" && t.refTabelle && t.refId && !t.vorschlagKey)   // MOD-TODO 11 : le repli ne vaut que SANS clef (voir en bas du fichier)
      refs.add(t.refTabelle + ":" + t.refId);
  }
  // « Deux fois le meme fait, deux lignes dans le radar » (02.09.2026,
  // agents) : on ne comparait les drafts qu aux todos DEJA repris, jamais
  // entre eux. Deux Baustellen « Nord » sans LN dans la semaine (homonymes,
  // ou le meme chantier remonte deux fois par le radar) sortaient deux fois ;
  // on en reprenait UNE et la seconde disparaissait au rendu suivant sans
  // avoir ete traitee, car elle portait la clef qui venait d etre consommee.
  // A6 : le meme fait constate deux fois, UNE entree. Le lot se dedoublonne
  // donc aussi contre lui-meme, avec les deux memes monnaies (clef, puis
  // repli refTabelle+refId) — le premier vu gagne.
  return (drafts || []).filter((d) => {
    const ref = d.refTabelle && d.refId ? d.refTabelle + ":" + d.refId : null;
    if (keys.has(d.vorschlagKey) || (ref && refs.has(ref))) return false;
    if (d.vorschlagKey) keys.add(d.vorschlagKey);
    if (ref) refs.add(ref);
    return true;
  });
}

/** Vorschläge d'une Abteilung (le coin d'un profil ne voit que les siens ;
 *  master/chefin/teamleiter voient tout). */
export function vorschlaegeFuer(drafts, rolle) {
  if (!rolle || rechtOderStandard("sonder.vorschlaege_alle", rolle, ["master", "chefin", "teamleiter"]))   // W4 · 27.10.2026 : `sonder.vorschlaege_alle`
    return drafts || [];
  return (drafts || []).filter((d) => d.besitzerRolle === rolle);
}

// ---------- Préparation d'une tâche « selbst » avant persistance ----------
/** Normalise une tâche perso (quelle selbst) posée par le profil courant. */
export function selbstTodo(f, { rolle, id } = {}) {
  // « selbstTodo jette une RangeError nue sur une echeance illisible »
  // (02.09.2026, agents) : `new Date(f.deadline).toISOString()` jetait
  // « RangeError: Invalid time value » sur « 31.02.2026 » — la saisie que
  // rend un navigateur sans <input type=date>, qui retombe en champ TEXTE.
  // selbstTodo est une porte PUBLIQUE du module (todo/index.js), donc
  // atteignable hors formulaire. Le calendrier, lui, encaisse deja la meme
  // saisie proprement (deadlineTag / ZUM_TAG) : on prend ICI la meme
  // autorite de lecture du temps. Une echeance illisible n est plus une
  // exception, elle est « pas de terme » — et le formulaire la REFUSE avant
  // d en arriver la (TodoEcke#save), pour qu elle ne soit jamais perdue en
  // silence.
  const frist = ZUM_TAG(f && f.deadline);
  return {
    besitzerRolle: rolle || null,
    besitzerId: id || null,
    titel: clean(f.titel),
    beschreibung: clean(f.beschreibung) || null,
    prioritaet: f.prioritaet || "info",
    dateien: Array.isArray(f.dateien) ? f.dateien : [],
    deadline: frist == null ? null : new Date(frist).toISOString(),
    quelle: "selbst",
  };
}

// ------------------------------------------------------------
//  MOD-TODO 2 (11.11.2026) — UN JOUR PASSÉ EN `Date` RESTE UN JOUR.
//
//  `fristAusEreignis` reçoit ses dates sous deux formes : un texte
//  (« 2026-11-13 », lu en minuit UTC — la signature du « jour nu » que
//  `fristVorbei` reconnaît) ou une `Date`. Les deux producteurs qui passent
//  une `Date` (`dayDate` : la Rechnung manquante, la Schicht non confirmée)
//  donnent MINUIT LOCAL. `d.getTime()` en faisait un instant à 23:00 UTC la
//  veille : l'échéance n'avait plus la signature d'un jour, `fristVorbei` la
//  jugeait à la seconde, et la proposition « bis 16.11. » portait déjà
//  « überfällig » le 16.11 à 00:00 — un jour trop tôt, à côté d'une sœur née
//  d'un texte qui, elle, gardait sa journée entière.
//  Une `Date` posée exactement sur minuit local EST un jour : on rend le
//  minuit UTC de ce jour-là. Une `Date` qui porte une heure garde son instant.
// ------------------------------------------------------------
function TAG_ODER_INSTANT(d) {
  const nurTag = d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0 && d.getMilliseconds() === 0;
  return nurTag ? Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) : d.getTime();
}

// ------------------------------------------------------------
//  MOD-TODO 3 (11.11.2026) — LES ZONES DE « MEINE AUFGABEN ».
//
//  L'écran rangeait dans « offen » tout ce qui n'était pas `erledigt` : une
//  tâche `geprueft`, `storniert` ou `verworfen` dont la Frist était passée
//  restait donc pour toujours sous « HEUTE ZU ERLEDIGEN (inkl. überfällig) »,
//  avec ses boutons absents — une ligne à faire que personne ne peut faire.
//  Les états OUVERTS sont ceux de la maison (koordination `istOffen`) ; ce
//  qui est fini (erledigt, geprüft) et ce qui est abandonné (storniert,
//  verworfen) ont chacun leur bac, comme `offeneFristen` l'a tranché le 02.09.
// ------------------------------------------------------------
const OFFENE_STATUS = ["offen", "zugewiesen", "in_arbeit", "blockiert", "unzureichend"];
export const istOffeneAufgabe = (t) => !!t && OFFENE_STATUS.includes(t.status);

/** Les cinq bacs de l'écran, dans l'ordre reçu. `heuteIso` = jour local. */
export function aufgabenZonen(liste, heuteIso) {
  const alle = (liste || []).filter(Boolean);
  const offen = alle.filter((t) => !["erledigt", "geprueft", "storniert", "verworfen"].includes(t.status));   // REV-TODO 2 : un statut absent/inconnu (donnée ancienne) reste visible, comme avant
  return {
    heute: offen.filter((t) => deadlineTag(t) && deadlineTag(t) <= heuteIso),
    mitFrist: offen.filter((t) => deadlineTag(t) && deadlineTag(t) > heuteIso),
    ohneFrist: offen.filter((t) => !deadlineTag(t)),
    erledigt: alle.filter((t) => ["erledigt", "geprueft"].includes(t.status)),
    abgebrochen: alle.filter((t) => ["storniert", "verworfen"].includes(t.status)),
  };
}

// ------------------------------------------------------------
//  MOD-TODO 4 (11.11.2026) — « ORGANISATION VORSCHLAGEN » SUIT LA PORTE.
//
//  La carte n'offrait le champ que pour `offen` et `in_arbeit`. Or une tâche
//  attribuée naît souvent `zugewiesen` (Team, panneau « Zuweisen ») : l'onglet
//  « Fristen » comptait « 1 wartet auf deine Zusage — jemand rechnet damit »
//  (`offeneFristen` : toute tâche ouverte sans organisation) et la carte
//  n'offrait AUCUN moyen de répondre. La porte (`todoOrganisation`) accepte
//  tous les états ouverts tant que rien n'est accepté : la carte aussi.
// ------------------------------------------------------------
export function organisationMoeglich(t) {
  return !!t && t.quelle === "zugewiesen" && t.organisationStatus !== "akzeptiert" && istOffeneAufgabe(t);
}

/** MOD-TODO 9 — le titre d'une anomalie de coût nomme la personne aussi quand
 *  la demande ne porte que `name` (le test lisait `mitarbeiter` seul). */
export function kostenAnomalieTitel(a) {
  const wer = clean((a && (a.mitarbeiter || a.name)) || "");
  return `Tankbeleg-Differenz auffällig${wer ? ": " + wer : ""}`;
}

// ------------------------------------------------------------
//  MOD-TODO 11 (11.11.2026) — LE REPLI « refTabelle + refId » BLOQUAIT UNE
//  AUTRE ANOMALIE DU MÊME DOSSIER.
//
//  Le repli existe « pour les tâches auto déjà seedées SANS clé ». Il se
//  nourrissait pourtant de TOUTES les tâches auto, clef ou pas. Or deux
//  familles partagent le même dossier : « Kraftstoff-Anfrage unbearbeitet »
//  (auto:anfrage:<id>) et « Tankbeleg fehlt » (auto:beleg:<id>) pointent
//  toutes deux `kraftstoff_anfragen:<id>`. La première reprise, la demande
//  est traitée ; trois jours plus tard le reçu manque — et la seconde
//  proposition n'apparaissait JAMAIS : sa référence était déjà « prise ».
//  Une tâche qui porte sa clef s'identifie par elle, et par elle seule.
//
//  MOD-TODO 12 (11.11.2026) — « SCHICHTEN NICHT BESTÄTIGT » NE REVENAIT PLUS.
//
//  La proposition agrégée portait UNE clef pour toujours (« auto:unbest »).
//  Une fois reprise — même terminée, même geprüft — sa clef restait dans le
//  magasin, et plus aucune semaine ne pouvait la reproposer : le radar des
//  Schichten non confirmées servait une seule fois dans la vie de l'app.
//  La clef porte désormais le LUNDI de la semaine de la plus proche Schicht
//  concernée : stable toute la semaine (pas de doublon à chaque rendu),
//  neuve la semaine suivante. Sans date (forme « nombre »), l'ancienne clef
//  reste. Prix, payé une fois : une proposition déjà reprise sous l'ancienne
//  clef est proposée une dernière fois sous la nouvelle.
// ------------------------------------------------------------
function montagDerWoche(ms) {
  const d = new Date(ms);
  return new Date(ms - ((d.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}

// AUDIT2-1113 · A2-gestes-14 — UNE TÂCHE TEAM DONNÉE À UNE PERSONNE N'EST QU'À ELLE (décision du propriétaire,
// 13.11 05:00Z, choix a). Aujourd'hui `teamAufgabeAusNachricht` pose `besitzerRolle` = le rôle de la personne en plus
// de `besitzerId` : la tâche apparaît dans le TodoEcke de TOUT son rôle, et un collègue peut la déclarer « Erledigt »,
// alors que le panneau Team « Für mich » filtre sur la personne. Sous l'interrupteur `todo:team_person_allein`
// (AUS = aujourd'hui) : seule la personne nommée la voit dans « Meine » et la ferme. Fiche : docs/schalter/todo-team-person-allein.md.
export const TEAM_PERSON_ALLEIN_SCHALTER = "todo:team_person_allein";
export function nurDiePerson(t) {
  if (!t || t.refTabelle !== "team_nachrichten" || !clean(t.besitzerId)) return false;   // TEAM_AUFGABE_REF (teamAufgabe.js)
  try { return schalterAn(TEAM_PERSON_ALLEIN_SCHALTER); } catch { return false; }
}
