// ============================================================
//  LE LIVRE DES ORDRES — SMART lot D partie 2 (concept V2 §7.2, règles 3 à 5).
//
//  07.10.2026. `auftragKatalog.js` PRÉPARE un ordre ; ici il est EXÉCUTÉ, et
//  il laisse une trace que personne n'a besoin de croire sur parole :
//
//  ① UN COMPTE RENDU ÉTAPE PAR ÉTAPE (règle 3). Chaque étape dit si elle est
//    passée, et sinon POURQUOI. Une étape qui suit une étape manquée n'est pas
//    comptée comme ratée : elle est « pas tentée », parce qu'une chaîne ne
//    continue pas sur une marche cassée, et qu'un rapport qui confond les deux
//    ment deux fois.
//
//  ② LA LISTE DE L'APPAREIL (lot F). L'ordre entre dans `auftraege.js` avant
//    de partir, et son état final y est posé : `erledigt` si tout est passé,
//    `gescheitert` AVEC SON MOTIF sinon. Si le stockage n'a pas répondu, on le
//    DIT (`gemerkt: false`) au lieu d'écraser une liste qu'on n'a pas lue.
//
//  ③ LA BOUCLE FERMÉE. Quand l'ordre résout une tâche de la file, la trace du
//    Verlauf porte son identifiant dans `ref.aufgabe` : c'est par là que le
//    bilan (`lib/smart/bilanz.js`) sait ce que Josan a vraiment fermé.
//
//  ④ « MACH DAS RÜCKGÄNGIG » (règle 4). Une chaîne se défait geste par geste,
//    là où la porte le permet. Là où un MESSAGE est parti, rien ne s'efface :
//    un second message est PROPOSÉ, et il part comme tout le reste, sur un oui.
//
//  CE FICHIER N'OUVRE AUCUNE PORTE LUI-MÊME : il appelle celles que l'hôte
//  lui donne, par leur nom, et une porte absente est un refus nommé.
// ============================================================
import { HAUS_WIDERRUF } from "./widerruf1224/haus.js"; import { PROJEKT_WIDERRUF } from "./widerruf1224/projekt.js"; import { GELD_WIDERRUF } from "./widerruf1224/geld.js"; import { MA_WIDERRUF } from "./widerruf1224/ma.js"; import { RESSOURCEN_WIDERRUF } from "./widerruf1224/ressourcen.js";
import { clean } from "../format.js";
import {
  STUFE, STAND, auftragNeu, auftragMerken, auftragSetzen, auftragPerson, auftraegeLesen,
} from "./auftraege.js";
import { TUER } from "./auftragKatalog.js";
import { ausgangVon, ausgangZurueck } from "./auftragWahl.js"; import { urteil, urteilRefus, ausstandBild, bleibtImAusstand, WARTET_AUF_NETZ } from "./antwortFehlt.js"; import { spurJetzt } from "../antwortSpur.js";

const txt = (v) => clean(v == null ? "" : String(v));
import { PERSONAL_WIDERRUF } from "./widerruf1224/personal.js"; import { SELBST_WIDERRUF } from "./widerruf1224/selbst.js"; import { laufGemerkt, laufFinden, laufZurueck } from "./laufSpeicher1224.js";

/** Les refus de ce module, en allemand ; l'écran les traduit. */
export const LAUF_REFUS = Object.freeze({
  ohne_auftrag: { code: "ohne_auftrag", text: "Ohne vorbereiteten Auftrag wird nichts ausgeführt." },
  ohne_schritte: { code: "ohne_schritte", text: "Ein Auftrag ohne Schritte führt nichts aus." },
  ohne_akteur: { code: "ohne_akteur", text: "Wer handelt, braucht einen Namen: ein Profil allein ist keine Person." },
  ohne_tuer: { code: "ohne_tuer", text: "Das kann Wily hier noch nicht. Es ist nichts passiert. Sag es bitte mit anderen Worten." },
  nicht_versucht: { code: "nicht_versucht", text: "Nicht versucht: ein früherer Schritt ist nicht durchgegangen." },
  nichts_zu_widerrufen: { code: "nichts_zu_widerrufen", text: "An diesem Schritt gibt es nichts zu widerrufen." },
  schon_gesendet: { code: "schon_gesendet", text: "Die Nachricht ist unterwegs: sie wird nicht gelöscht, eine zweite wird vorgeschlagen." },
  tuer_nein: { code: "tuer_nein", text: "Die Tür hat den Schritt abgelehnt." },
  ohne_kennung: { code: "ohne_kennung", text: "Ohne Personalkennung lässt sich niemand benachrichtigen." },
});

//  AUDIT-2 S3 (07.11) : « Erinnere / Schick … » passait le NOM lu dans la
//  phrase comme adresse (`an: "Jan Kowalski"`) ; le serveur ne connaît que
//  `ma:<id>`, `ma:*`, `konto:<id>`, `dispo`, `dispo:<profil>`
//  (glocke_empfaenger), la cloche n'atterrissait chez personne et l'étape
//  disait « erledigt ». Même doctrine que `faktenraum.frageGeste` : sans
//  identifiant, l'étape se refuse en le disant.
const ADRESSE = /^(ma:\S+|konto:\S+|dispo(:[a-z0-9_-]+)?)$/;
export const istGlockenAdresse = (an) => ADRESSE.test(txt(an));

/** Les personnes qu'un ordre a touchées, par leur id seulement : « Zeig mir den Verlauf von … » les retrouve. */
const betroffen = (getan) => [...new Set((getan || []).flatMap((s) => { const a = (s && s.args) || {}; return [a.maId, a.mitarbeiterId, ...(Array.isArray(a.faelle) ? a.faelle.map((f) => f && f.maId) : []), ...(Array.isArray(a.liste) ? a.liste.map((f) => f && f.maId) : []), /^ma:/u.test(txt(a.an)) ? txt(a.an).slice(3) : ""]; }).map(txt).filter(Boolean))].slice(0, 12);

// ============================================================
//  08.10.2026 · Wortlaut 456 ⑤ — UNE PORTE QUI REFUSE SANS LEVER EST UN REFUS.
//
//  « une porte qui refuse sans lever compte comme refus, jamais comme
//  « durch » » (décision ⑤ de la coordination). Mesuré dans l'hôte (App.jsx,
//  les portes de l'Assistant) : `veilleSetzen` rend `{ ok:false,
//  refus:"speicher_stumm" }` et `ketteStarten` rend `{ ok:false,
//  refus:"unbekannte_kette" }` SANS lever. Le livre des ordres ne regardait
//  que l'exception : ces deux refus passaient « durch », l'ordre se soldait
//  « erledigt », et la Wache que le stockage n'avait pas gardée se lisait
//  posée. Un compte rendu qui dit fait ce qui n'a pas eu lieu ment.
//
//  La règle, une seule fois : une porte a refusé quand elle rend `false`, ou
//  un objet `{ ok:false }`, ou un objet qui porte un `refus` sans `ok:true`.
//  Le motif est celui de la porte (texte, sinon son code), sinon la phrase
//  fixe `tuer_nein` : jamais un refus muet.
// ============================================================
/** Le refus qu'une porte a RENDU sans lever, ou `null` si elle est passée. */
export function tuerAntwortRefus(ergebnis) {
  if (ergebnis === false) return LAUF_REFUS.tuer_nein;
  if (!ergebnis || typeof ergebnis !== "object") return null;
  const r = ergebnis.refus;
  const abgelehnt = ergebnis.ok === false || (r != null && r !== false && ergebnis.ok !== true);
  if (!abgelehnt) return null;
  if (r && typeof r === "object") {
    const text = txt(r.text) || txt(r.code);
    return { code: txt(r.code) || "tuer_nein", text: text || LAUF_REFUS.tuer_nein.text };
  }
  if (typeof r === "string" && txt(r)) return { code: txt(r), text: LAUF_REFUS.tuer_nein.text };
  return LAUF_REFUS.tuer_nein;
}

/** L'état d'une étape du compte rendu. */
export const SCHRITT_STAND = Object.freeze({
  DURCH: "durch", GESCHEITERT: "gescheitert", NICHT_VERSUCHT: "nicht_versucht", UNKLAR: "unklar", WARTET: "wartet",   // 24.12 : le serveur n'a pas répondu (peut-être fait) ; l'écriture attend sur l'appareil
});
const STAND_AUS = Object.freeze({ nein: SCHRITT_STAND.GESCHEITERT, unklar: SCHRITT_STAND.UNKLAR, wartet: SCHRITT_STAND.WARTET });
/** L'étape qui a arrêté l'ordre : refusée, pas confirmée, ou en attente sur l'appareil. */
export const gefallenerSchritt = (bericht) => (Array.isArray(bericht) ? bericht : []).find((b) => b && [SCHRITT_STAND.GESCHEITERT, SCHRITT_STAND.UNKLAR, SCHRITT_STAND.WARTET].includes(b.stand)) || null;
/** Vrai si personne ne sait encore : ni « ausgeführt » ni « nicht ausgeführt ». */
export const laufOffen = (lauf) => { const g = gefallenerSchritt(lauf && lauf.bericht); return !!g && g.stand !== SCHRITT_STAND.GESCHEITERT; };

// ------------------------------------------------------------
//  revue 11.11 (F19, revue 05 H1) — UN ORDRE RESTAIT « OFFEN » POUR TOUJOURS.
//  L'ordre entre dans la liste AVANT de partir. Si l'app se ferme (ou plante)
//  pendant les portes, sa ligne restait `offen` : l'onglet « Aufträge » y
//  offrait « Ja, ausführen », que `geste.js` ne sait pas exécuter.
//  Une ligne d'ordre (`geste.art === "auftrag"`) encore `offen`, née avant
//  cette session, vieille d'au moins `LAUF_FRIST_MS` et qu'aucun lancement de
//  cette session ne porte, est soldée « gescheitert » avec son motif. Le
//  délai protège l'ordre qu'un AUTRE onglet exécute en ce moment.
//  Appelée au début de chaque lancement ; l'écran peut l'appeler à l'ouverture.
// ------------------------------------------------------------
export const LAUF_ABGEBROCHEN_TEXT = "Die App wurde während der Ausführung geschlossen.";
export const LAUF_FRIST_MS = 5 * 60 * 1000;
const SITZUNG_SEIT = Date.now();
const laufend = new Set();
/** Vrai tant que CETTE session exécute l'ordre `id`. */
export const auftragLaeuft = (id) => laufend.has(txt(id));
/** Vrai si la ligne est un ordre lancé puis abandonné (voir ci-dessus). */
export function istVerwaisterLauf(a, { jetzt = null, sitzungSeit = SITZUNG_SEIT } = {}) {
  if (!a || typeof a !== "object" || txt(a.stand) !== STAND.OFFEN) return false;
  if (!a.geste || typeof a.geste !== "object" || txt(a.geste.art) !== "auftrag") return false;
  if (laufend.has(txt(a.id))) return false;
  const t = Date.parse(txt(a.zeit));
  const jetztMs = jetzt == null ? Date.now() : Date.parse(jetzt instanceof Date ? jetzt.toISOString() : String(jetzt));
  if (!Number.isFinite(t) || !Number.isFinite(jetztMs)) return false;   // une heure illisible ne fabrique pas un abandon
  return t < Number(sitzungSeit) && jetztMs - t >= LAUF_FRIST_MS;
}
/** Solde les ordres abandonnés. Rend leurs identifiants (liste vide : rien à
 *  faire, ou la liste n'a pas été lue — on n'écrit jamais ce qu'on n'a pas lu). */
export function verwaisteLaeufeSchliessen(speicher, opt = {}) {
  const liste = auftraegeLesen(speicher);
  if (!Array.isArray(liste)) return [];
  const zu = [];
  for (const a of liste) {
    if (!istVerwaisterLauf(a, opt)) continue;
    const r = auftragSetzen(speicher, a.id, STAND.GESCHEITERT, LAUF_ABGEBROCHEN_TEXT, opt.jetzt instanceof Date ? opt.jetzt.toISOString() : opt.jetzt || null);
    if (r && !r.refus) zu.push(a.id);
  }
  return zu;
}

/**
 *  L'EXÉCUTION D'UN ORDRE PRÉPARÉ.
 *
 *  @param auftrag  ce que `zuAuftrag` a rendu (`{ id, titel, stufe, schritte }`).
 *  @param opt.akteur   la PERSONNE de la session (un rôle nu ne suffit pas).
 *  @param opt.tueren   `{ sende, logEreignis, gehZu, veilleSetzen, … }`.
 *  @param opt.speicher le stockage de l'appareil, ou `null`.
 *  @param opt.frage    la phrase d'origine, pour la trace.
 *  @param opt.aufgabe  l'identifiant de la tâche de la file que cet ordre
 *                      résout, ou `null` : c'est lui qui ferme la boucle.
 *  @returns `{ ok, refus, auftragId, gemerkt, bericht, spur, rueckgaengig }`.
 */
export async function auftragAusfuehren(auftrag, opt = {}) {
  const a = auftrag && typeof auftrag === "object" ? auftrag : null;
  const nein = (refus) => ({ ok: false, refus, auftragId: null, gemerkt: false, bericht: [], spur: false, rueckgaengig: [] });
  if (!a) return nein(LAUF_REFUS.ohne_auftrag);
  const schritte = Array.isArray(a.schritte) ? a.schritte : [];
  if (!schritte.length) return nein(LAUF_REFUS.ohne_schritte);
  const name = auftragPerson(opt.akteur);
  if (!name) return nein(LAUF_REFUS.ohne_akteur);

  const tueren = opt.tueren && typeof opt.tueren === "object" ? opt.tueren : {};
  const speicher = opt.speicher || null;
  const jetzt = opt.jetzt || new Date().toISOString();

  //  F19 : les ordres qu'une session précédente a laissés « offen » sont soldés.
  try { verwaisteLaeufeSchliessen(speicher, { jetzt: opt.jetzt || null }); } catch { /* la liste illisible n'empêche pas l'ordre */ }
  //  L'ordre entre dans la liste AVANT de partir : si la machine s'éteint au
  //  milieu, il reste une trace de ce qui a été voulu.
  const eintrag = auftragNeu({
    titel: a.titel, stufe: a.stufe || STUFE.VORBEREITEN, person: opt.akteur,
    frage: opt.frage || null, geste: { art: "auftrag", auftrag: a.id || null }, zeit: jetzt,
  });
  if (eintrag.refus) return nein(eintrag.refus);
  const gemerkt = Boolean(auftragMerken(speicher, eintrag));
  laufend.add(txt(eintrag.id));

  const bericht = [];
  const getan = [];
  let gefallen = false;
  try {
  for (const s0 of schritte) {
    const s = s0 && typeof s0 === "object" ? s0 : {};   // F19 : une étape illisible échoue en le disant, elle ne lève pas (la ligne resterait « offen »)
    if (typeof opt.fortschritt === "function" && schritte.length > 2) { try { opt.fortschritt({ fertig: bericht.length, alle: schritte.length }); } catch { /* der Zähler hält nichts auf */ } }   // S1 26.12 : die Karte zählt mit
    if (gefallen) {
      bericht.push({ porte: s.porte, text: s.text, stand: SCHRITT_STAND.NICHT_VERSUCHT, refus: LAUF_REFUS.nicht_versucht });
      continue;
    }
    const tuer = tueren[s.porte];
    if (typeof tuer !== "function") {
      bericht.push({ porte: s.porte, text: s.text, stand: SCHRITT_STAND.GESCHEITERT, refus: LAUF_REFUS.ohne_tuer });
      gefallen = true;
      continue;
    }
    let args = s.args || {};
    if (s.porte === "sende" && !istGlockenAdresse(args.an)) {
      //  L'hôte qui connaît les Stammdaten traduit le nom en adresse
      //  (`empfaengerFuer(name)` → `ma:<id>`) ; sans lui, ou sans réponse,
      //  l'étape se refuse en le disant.
      let adresse = null;
      if (typeof tueren.empfaengerFuer === "function") {
        try { adresse = await tueren.empfaengerFuer(txt(args.an)); } catch { adresse = null; }
      }
      if (!istGlockenAdresse(adresse)) {
        bericht.push({ porte: s.porte, text: s.text, stand: SCHRITT_STAND.GESCHEITERT, refus: LAUF_REFUS.ohne_kennung });
        gefallen = true;
        continue;
      }
      args = { ...args, an: txt(adresse), anName: txt(args.an) || null };
    }
    //  AUDIT-2 S3 : une cloche sans titre ne dit rien ; l'ordre n'a que son
    //  `betreff` (la phrase d'origine), qui devient titre et texte.
    if (s.porte === "sende" && !txt(args.titel) && txt(args.betreff)) {
      args = { ...args, titel: txt(args.betreff), text: txt(args.text) || txt(args.betreff) };
    }
    const ab = spurJetzt(), liegt = ausstandBild(opt.ausstand);
    try {
      const ergebnis = await tuer({ ...args, von: name });
      const nein2 = tuerAntwortRefus(ergebnis) || ((await bleibtImAusstand(liegt, opt.ausstand, opt.ausstandWarten)) ? WARTET_AUF_NETZ : null);   // 24.12 : la porte a rendu la main, mais son écriture est restée dans la file de l'appareil : pas « durchgeführt »
      if (nein2) {
        bericht.push({ porte: s.porte, text: s.text, stand: STAND_AUS[urteilRefus(nein2)], refus: nein2, ergebnis });
        if (ergebnis && ergebnis.teil === true) getan.push({ porte: s.porte, args, text: s.text, ergebnis });   // une partie est sûre : elle se défait
        gefallen = true;
        continue;
      }
      bericht.push({ porte: s.porte, text: s.text, stand: SCHRITT_STAND.DURCH, ergebnis: ergebnis == null ? null : ergebnis });
      getan.push({ porte: s.porte, args, text: s.text, ergebnis: ergebnis == null ? null : ergebnis });
    } catch (err) {
      bericht.push({
        porte: s.porte, text: s.text, stand: STAND_AUS[urteil(err, ab).art],
        refus: urteil(err, ab).refus || { code: "tuer_verweigert", text: txt(err && err.message) || LAUF_REFUS.ohne_tuer.text },
      });
      gefallen = true;
    }
  }
  } finally { laufend.delete(txt(eintrag.id)); }

  const ok = !gefallen;
  //  L'ÉTAT FINAL. `zeigen` est déjà soldé à la naissance : on ne le solde pas
  //  deux fois (la liste refuserait, et elle aurait raison).
  //  BUGS-947/S033-5 — ET UN ORDRE « ZEIGEN » QUI ÉCHOUE RESTAIT « ERLEDIGT ».
  //  Un ordre `zeigen` naît soldé ; quand une de ses étapes échouait ensuite, la
  //  garde sautait la mise à jour, si bien que la liste le montrait fait alors
  //  que le lancement rendait `ok: false`. Ne pas solder deux fois un succès
  //  reste juste ; un ÉCHEC, lui, doit s'écrire — c'est tout ce que la personne
  //  a pour savoir que rien ne s'est passé.
  if (gemerkt && (eintrag.stand !== STAND.ERLEDIGT || !ok)) {
    //  Wortlaut 456 ⑤ : le motif est celui du REFUS de la porte ; le nom de
    //  l'étape ne vient qu'à défaut (avant, c'était toujours lui).
    const gef = gefallenerSchritt(bericht) || {};
    const grund = ok ? null : (gef.refus && gef.refus.text) || gef.text || LAUF_REFUS.ohne_tuer.text;
    auftragSetzen(speicher, eintrag.id, ok ? STAND.ERLEDIGT : STAND.GESCHEITERT, grund, jetzt);
  }

  //  LA TRACE. Le code d'action est écrit en littéral pour que le balayage
  //  k1676 le voie émis. Il reste `assistent_anfrage_gesendet` : un code propre
  //  aux ordres (`assistent_auftrag_ausgefuehrt`) demanderait sa ligne dans
  //  `AKTION_LABEL` (App.jsx) et ses cinq langues, et ce fichier n'y touche pas.
  let spur = false;
  if (typeof tueren.logEreignis === "function") {
    try {
      await tueren.logEreignis({
        domaene: "assistent", aktion: "assistent_anfrage_gesendet",
        akteur: name,
        rolle: opt.akteur && typeof opt.akteur === "object" ? txt(opt.akteur.rolle) || null : null,
        ref: { auftrag: eintrag.id, aufgabe: opt.aufgabe || null, frage: opt.frage || null },
        details: { titel: a.titel, schritte: bericht.map((b) => ({ porte: b.porte, stand: b.stand })), ...(opt.wahl === true ? { stufe: a.stufe || null, ausgang: ausgangVon(bericht), ...(betroffen(getan).length ? { maId: betroffen(getan) } : {}) } : {}) },
      });
      spur = true;
    } catch { spur = false; }
  }

  if (typeof tueren.jaMessen === "function" && !laufOffen({ bericht })) Promise.resolve().then(() => tueren.jaMessen({ auftrag: a.id || null, lauf: eintrag.id, ausgang: ok ? "ausgefuehrt" : "abgebrochen" })).catch(() => {});   // Z1 J3 josan:voll_handeln_1213 : le « Ja » mesuré pour l'autonomie (la porte n'existe que sous la clé, vollHandelnTueren.js) ; hors du chemin, ne change rien au lauf
  if (opt.wahl === true && gemerkt) laufGemerkt({ id: eintrag.id, person: name, rueckgaengig: getan, buch: speicher });   // S2 24.12 : l'onglet « Aufträge » peut encore le défaire
  return { ok, refus: null, auftragId: eintrag.id, gemerkt, bericht, spur, rueckgaengig: getan };
}

// ------------------------------------------------------------
//  « MACH DAS RÜCKGÄNGIG » (règle 4)
// ------------------------------------------------------------
/** Ce qu'on peut défaire, par porte. Une porte absente de cette table ne se
 *  défait pas : on le DIT, on ne l'invente pas. */
const WIDERRUF = Object.freeze({
  ...PERSONAL_WIDERRUF, ...SELBST_WIDERRUF,
  [TUER.VEILLE]: { porte: "veilleZuruecknehmen", text: "Die gesetzte Wache zurücknehmen" },
  [TUER.KETTE]: { porte: "ketteAbbrechen", text: "Die begonnene Kette abbrechen" },
  [TUER.PLAN]: { porte: "planZuruecknehmen", text: "Die Änderung im Plan zurücknehmen" },
  [TUER.UNTERKUNFT]: { porte: "unterkunftZuruecknehmen", text: "Die vorbereitete Entscheidung zurücknehmen" }, bittenStellen: { porte: "bittenZurueck", text: "Die neu gestellten Anfragen zurückziehen" }, lnAnmahnen: { porte: "lnAnmahnenZurueck", text: "Die neu gestellten Anforderungen schließen" }, aufgabeAnlegen: { porte: "aufgabeWeg", text: "Die Aufgabe wieder löschen, solange niemand daran arbeitet" }, aufgabeFrist: { porte: "aufgabeFristZurueck", text: "Die alte Frist wieder setzen" }, abteilungFragen: { porte: "abteilungFragenZurueck", text: "Die Frage zurückziehen, solange sie offen ist" }, fahrzeugPeriode: { porte: "fahrzeugPeriodeWeg", text: "Den Eintrag für dieses Fahrzeug wieder löschen" }, szenarioSpeichern: { porte: "szenarioVerwerfen", text: "Das gespeicherte Szenario verwerfen" }, dauerAnlegen: { porte: "dauerBeenden", text: "Den Dauerauftrag beenden" }, dokumentAnfordern: { porte: "dokumentAnfordernZurueck", text: "Die Anforderung des Dokuments zurückziehen" }, aufgabeAblehnen: { porte: "aufgabeAblehnenZurueck", text: "Die Aufgabe wieder öffnen" }, fahrtBestaetigen: { porte: "fahrtBestaetigenZurueck", text: "Die Bestätigung der Fahrt zurücknehmen" }, wochenzielSetzen: { porte: "wochenzielWeg", text: "Das Wochenziel wieder löschen" }, massnahmeAnlegen: { porte: "massnahmeWeg", text: "Die Maßnahme zurückziehen" }, schulungAnlegen: { porte: "schulungWeg", text: "Die Schulung wieder löschen" }, unterweisungZuweisen: { porte: "unterweisungWeg", text: "Die Person wieder aus der Gruppe nehmen" }, materialAusgeben: { porte: "materialAusgabeStorno", text: "Die Ausgabe stornieren" }, wochenberichtSenden: { porte: "wochenberichtWeg", text: "Den Wochenbericht wieder löschen" }, werkstattTermin: { porte: "werkstattTerminWeg", text: "Den Werkstatt-Termin wieder löschen" }, josanWache: { porte: "josanWacheWeg", text: "Wily achtet nicht mehr darauf" },   // Z1 josan:voll_handeln_1213 : la porte n'existe que sous la clé (vollHandelnTueren.js)
  ...HAUS_WIDERRUF, ...PROJEKT_WIDERRUF, ...GELD_WIDERRUF, ...MA_WIDERRUF, ...RESSOURCEN_WIDERRUF,
});

/**
 *  LE PLAN DU RETOUR EN ARRIÈRE, lu sur ce qui est VRAIMENT passé.
 *
 *  Trois sorties par étape, et jamais une quatrième :
 *   · `widerruf` : une porte sait défaire ce geste ;
 *   · `gegenmeldung` : un message est parti, il ne s'efface pas ; un SECOND
 *     message est proposé, et il attend son propre oui (réponse 10) ;
 *   · `nichts` : il n'y avait rien à défaire (une navigation, une trace).
 */
export function rueckgaengigPlan(lauf) {
  const getan = lauf && Array.isArray(lauf.rueckgaengig) ? lauf.rueckgaengig : [];
  //  L'ordre INVERSE : on défait par où l'on est arrivé.
  return [...getan].reverse().map((s) => {
    if (s.porte === TUER.SENDE) {
      return {
        art: "gegenmeldung", porte: TUER.SENDE, text: "Eine zweite Nachricht vorschlagen, die die erste zurücknimmt",
        args: { an: (s.args && s.args.an) || null, typ: "mitteilung", betreff: "Rücknahme", bezug: s.ergebnis || null },
        refus: LAUF_REFUS.schon_gesendet,
      };
    }
    //  A4/S2, 25.12. : wer es nicht zurücknehmen darf, bekommt keinen Knopf, der ihn abweist (die Karte sagt vorher, wer es kann).
    const w = s.args && s.args.ohneZurueck ? null : WIDERRUF[s.porte];
    //  Wortlaut 456 ④ : la porte du retour reçoit aussi ce que l'aller a RENDU
    //  (`ergebnis`) ; c'est lui qui dit quelle cellule a été écrite.
    if (w) return { art: "widerruf", porte: w.porte, text: w.text, args: { ...(s.args || {}), ergebnis: s.ergebnis == null ? null : s.ergebnis } };
    return { art: "nichts", porte: s.porte, text: s.text, refus: LAUF_REFUS.nichts_zu_widerrufen };
  });
}

/**
 *  LE RETOUR EN ARRIÈRE LUI-MÊME. Il exécute les `widerruf` dont la porte
 *  existe, et il RAPPORTE les `gegenmeldung` sans les envoyer : un message
 *  n'est jamais envoyé par un retour en arrière, il est proposé.
 */
export async function rueckgaengigAusfuehren(lauf, opt = {}) {
  const da = lauf && lauf.auftragId ? laufFinden(lauf.auftragId) : null;   // S2 24.12 : la carte et l'onglet « Aufträge » défont le même ordre, une seule fois
  if (da && da.zurueck) return { bericht: [{ porte: null, text: "Zurücknehmen", stand: SCHRITT_STAND.NICHT_VERSUCHT, refus: { code: "schon_zurueck", text: "Dieser Auftrag ist schon zurückgenommen." } }], vorschlaege: [], ok: true };
  const plan = rueckgaengigPlan(da || lauf);
  const tueren = opt.tueren && typeof opt.tueren === "object" ? opt.tueren : {};
  const bericht = [], vorschlaege = [];
  for (const p of plan) {
    if (p.art === "gegenmeldung") { vorschlaege.push(p); continue; }
    if (p.art === "nichts") {
      bericht.push({ porte: p.porte, text: p.text, stand: SCHRITT_STAND.NICHT_VERSUCHT, refus: p.refus });
      continue;
    }
    const tuer = tueren[p.porte];
    if (typeof tuer !== "function") {
      bericht.push({ porte: p.porte, text: p.text, stand: SCHRITT_STAND.GESCHEITERT, refus: LAUF_REFUS.ohne_tuer });
      continue;
    }
    const ab = spurJetzt(), liegt = ausstandBild(opt.ausstand);
    try {
      //  Le nom de celui qui dit oui au retour, comme à l'aller (`von`).
      const ergebnis = await tuer({ ...(p.args || {}), von: auftragPerson(opt.akteur) || null });
      const nein3 = tuerAntwortRefus(ergebnis) || ((await bleibtImAusstand(liegt, opt.ausstand, opt.ausstandWarten)) ? WARTET_AUF_NETZ : null);
      if (nein3) { bericht.push({ porte: p.porte, text: p.text, stand: STAND_AUS[urteilRefus(nein3)], refus: nein3 }); continue; }
      bericht.push({ porte: p.porte, text: p.text, stand: SCHRITT_STAND.DURCH, ergebnis: ergebnis == null ? null : ergebnis });
    } catch (err) {
      bericht.push({
        porte: p.porte, text: p.text, stand: STAND_AUS[urteil(err, ab).art],
        refus: urteil(err, ab).refus || { code: "tuer_verweigert", text: txt(err && err.message) || LAUF_REFUS.ohne_tuer.text },
      });
    }
  }
  //  S2 (23.12) `opt.wahl` : le retour est aussi une décision ; elle se lit dans ENTSCHIEDEN à côté de l'ordre (auftragWahl.js). Sans elle : hier.
  const ausgang = opt.wahl === true && lauf && lauf.auftragId ? ausgangZurueck(bericht, vorschlaege.length) : null;
  if (ausgang && typeof tueren.logEreignis === "function") {
    try {
      await tueren.logEreignis({ domaene: "assistent", aktion: "assistent_auftrag_zurueckgenommen", akteur: auftragPerson(opt.akteur) || null,
        rolle: opt.akteur && typeof opt.akteur === "object" ? txt(opt.akteur.rolle) || null : null, ref: { auftrag: lauf.auftragId, aufgabe: null, frage: null },
        details: { schritte: bericht.map((b) => ({ porte: b.porte, stand: b.stand })), ausgang } });
    } catch { /* le retour est fait ; seule sa ligne manque */ }
  }
  if (typeof tueren.jaMessen === "function" && plan.some((p) => p.art !== "nichts")) Promise.resolve().then(() => tueren.jaMessen({ lauf: lauf && lauf.auftragId, ausgang: "korrigiert" })).catch(() => {});   // Z1 J3 josan:voll_handeln_1213 : l'humain défait (ou reprend par un second message) ce que Josan a fait → « korrigiert »
  if (da) { let i = 0; const rest = plan.map((p) => (p.art === "gegenmeldung" ? null : bericht[i++])).map((b, k) => (b && ![SCHRITT_STAND.DURCH, SCHRITT_STAND.NICHT_VERSUCHT].includes(b.stand) ? k : -1)).filter((k) => k >= 0); laufZurueck(da.id, [...da.rueckgaengig].reverse().filter((_, k) => rest.includes(k)).reverse(), opt.speicher); }
  return { bericht, vorschlaege, ok: !gefallenerSchritt(bericht) };
}
