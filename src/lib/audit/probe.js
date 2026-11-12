// ============================================================
//  S5 · 01.10.2026 — L'AUDIT-PROBE : SIX POINTS EXAMINÉS, ET CE QU'ON NE
//  SAIT PAS DIRE.
//  (Concept concret FR v1 §7 « Compliance-Radar » ; concept « entreprise
//  vivante » v1 §12 ; concept DB R13 et R16, déclaration due le 13.10.2026.
//  Versions 1 seules, Wortlaut 274.)
//
//  CE QUE LE PROPRIÉTAIRE A DEMANDÉ. Le Teamleiter lance « Audit-Probe — A-9001 —
//  période choisie », et l'app construit un examen documentaire en six
//  lignes : prestations réalisées, couverture LN, qualifications à la date
//  des prestations, Einweisung, Baustellenkontrolle, historique. Chaque
//  ligne porte son résultat, ses sources et le geste qui ouvre l'objet : en
//  cliquant sur « une Schicht reste ouverte », le Teamleiter arrive dans le
//  LN concerné.
//
//  LA RÈGLE QUI TIENT TOUT CE FICHIER. Une source NON LUE rend « non
//  évalué », jamais un faux « conforme ». C'est la règle de la maison dans
//  sa forme la plus coûteuse à tenir : il est plus facile d'écrire « rien à
//  signaler » quand on n'a rien lu. Trois états, donc, et ils ne se
//  confondent jamais :
//    `gedeckt: true`   le point est couvert, et on dit par quoi ;
//    `gedeckt: false`  le point est OUVERT, et on dit quoi manque ;
//    `gedeckt: null`   le point n'a PAS ÉTÉ ÉVALUÉ, et on dit quelle source
//                      a manqué.
//  `null` et `[]` ne disent donc jamais la même chose dans les sources :
//  `null` est « pas lu », `[]` est « lu, et vide ».
//
//  CE QUE L'AUDIT-PROBE NE DIT PAS. Elle prépare une revue interne sur un
//  périmètre nommé avec les lacunes connues ; elle ne garantit pas le
//  résultat d'un audit externe (§12). Et elle ne déclare JAMAIS un dossier
//  complet : la couverture des exigences est de K2, et le Nachweis-Paket
//  porte `vollstaendig: false` tant qu'elle n'existe pas.
//
//  RIEN N'EST LU ICI, RIEN N'EST ÉCRIT. Ce fichier est pur : il reçoit des
//  listes déjà lues par l'hôte (`lib/audit/quellen.js` les tire des magasins)
//  et rend un objet. Un banc n'a donc besoin d'aucun magasin, et la probe se
//  rejoue à l'identique sur les mêmes entrées.
// ============================================================

const txt = (v) => (v == null ? "" : String(v).trim());
const istListe = (v) => Array.isArray(v);

/** Les six points, dans l'ordre du tableau du §7. La clé ne change jamais
 *  (elle sert aux bancs, au manifeste et aux ancres d'écran) ; le libellé est
 *  en allemand, la langue des libellés de la maison, et i18n le traduit. */
export const PROBE_PUNKTE = Object.freeze([
  { punkt: "leistungen", bezeichnung: "Erbrachte Leistungen" },
  { punkt: "ln_deckung", bezeichnung: "LN-Deckung" },
  { punkt: "qualifikationen", bezeichnung: "Qualifikationen zum Zeitpunkt der Leistungen" },
  { punkt: "einweisung", bezeichnung: "Einweisung" },
  { punkt: "kontrolle", bezeichnung: "Baustellenkontrolle" },
  { punkt: "verlauf", bezeichnung: "Verlauf" },
]);

/** La phrase que porte un point non évalué. Elle nomme la source qui a
 *  manqué : « non évalué » sans motif ne se relit pas six mois plus tard. */
export const PROBE_UNBEWERTET = {
  schichten: "Der Dienstplan dieses Zeitraums wurde nicht gelesen.",
  // Le plan est lu, mais le CONSTAT de la prestation vient du Zeitbefund : ce
  // n'est pas la même source, et le dire autrement ferait croire que le plan
  // manque.
  feststellungen: "Die Feststellungen (Zeitbefund) wurden für diesen Zeitraum nicht gelesen.",
  // ET « GELESEN, ABER NOCH OFFEN » IST NICHT « NICHT GELESEN » (01.10.2026,
  // mesuré à l’écran dès que la source a été branchée) : avec le Zeitbefund lu
  // et quatre jours sur cinq constatés, la ligne annonçait encore que les
  // constats « n’ont pas été lus ». C’était faux, et un examen qui se trompe
  // sur la raison de son propre inconnu envoie chercher au mauvais endroit.
  feststellungen_teilweise: "Der Zeitbefund ist gelesen; für diese Tage steht die Feststellung noch aus.",
  lnDeckung: "Die LN-Deckung wurde nicht gelesen.",
  qualifikationen: "Die Qualifikationen wurden nicht gelesen.",
  // La validité est connue, le JOUR DU DÉPÔT ne l'est pas : la maison
  // n'enregistre pas quand un Schein est arrivé.
  eingangsdatum: "Das Eingangsdatum der Nachweise wird nicht geführt: ob ein Nachweis am Tag der Einteilung vorlag, ist nicht belegbar.",
  einweisungen: "Die Einweisungsnachweise wurden nicht gelesen.",
  kontrollen: "Die Baustellenkontrollen wurden nicht gelesen.",
  nichtkonformitaeten: "Das Nichtkonformitätenregister wurde nicht gelesen.",
  verlauf: "Der Verlauf wurde nicht gelesen.",
};

/** Le geste qui ouvre l'objet d'une ligne. L'écran le traduit en navigation ;
 *  ce fichier ne connaît aucun écran. */
const geste = (art, id, text) => (id ? { art, id: txt(id), text: txt(text) || null } : null);

/** Une ligne de l'examen. `gedeckt` est le seul jugement ; tout le reste est
 *  du texte et des identifiants. */
function zeile({ punkt, bezeichnung, gedeckt, teile = [], quellen = [], gesten = [], zahlen = null, fehlendeQuelle = null }) {
  // LES MORCEAUX, ET POURQUOI ILS NE SONT PAS UNE PHRASE. Un résultat écrit
  // d'un bloc (« 4 Schicht(en) durch akzeptierte Versionen gedeckt · 1
  // offen ») ne se traduit JAMAIS : `tt()` cherche une clé exacte, et une
  // phrase qui porte un nombre n'en est pas une. L'app parle six langues, donc
  // chaque morceau garde son nombre d'un côté et sa clé de l'autre, et l'écran
  // compose. `ergebnis` reste la phrase allemande figée : elle part dans le
  // manifeste du Nachweis-Paket, qui est une archive et non un écran.
  const stuecke = teile.filter(Boolean);
  const ergebnis = stuecke.map((t) => (t.zahl == null ? t.text : `${t.zahl} ${t.text}`)).join(" · ");
  return {
    punkt, bezeichnung,
    gedeckt: gedeckt === true ? true : gedeckt === false ? false : null,
    teile: stuecke,
    ergebnis: txt(ergebnis) || null,
    // Les ids des objets lus : un résultat sans ses sources ne se vérifie pas.
    quellen: quellen.map(txt).filter(Boolean),
    // Zéro, un ou plusieurs gestes : « en cliquant sur “une Schicht reste
    // ouverte”, le Teamleiter arrive dans le LN concerné ».
    gesten: gesten.filter(Boolean),
    zahlen,
    fehlendeQuelle: fehlendeQuelle || null,
  };
}

/** Le point qu'on n'a pas pu évaluer, avec le nom de la source qui a manqué. */
const nichtBewertet = (punkt, bezeichnung, quelle) => zeile({
  punkt, bezeichnung, gedeckt: null,
  teile: [{ zahl: null, text: PROBE_UNBEWERTET[quelle] || "Eine Quelle wurde nicht gelesen." }],
  fehlendeQuelle: quelle,
});

// ------------------------------------------------------------
//  ① LES PRESTATIONS RÉALISÉES.
//  « Cinq Schichten constatées ». Une Schicht PLANIFIÉE n'est pas une
//  prestation constatée : le constat vient du Zeitbefund. Une Schicht dont
//  le constat est inconnu ne compte donc ni comme réalisée ni comme non
//  réalisée, et la ligne le dit au lieu de les additionner.
// ------------------------------------------------------------
function punktLeistungen(schichten) {
  const def = PROBE_PUNKTE[0];
  if (!istListe(schichten)) return nichtBewertet(def.punkt, def.bezeichnung, "schichten");
  const festgestellt = schichten.filter((s) => s && s.festgestellt === true);
  const offen = schichten.filter((s) => s && s.festgestellt !== true && s.festgestellt !== false);
  const teile = [{ zahl: festgestellt.length, text: "Schicht(en) festgestellt" }];
  if (offen.length) teile.push({ zahl: offen.length, text: "ohne Feststellung" });
  // La source est MUETTE quand aucune Schicht du périmètre ne porte de
  // constat ; dès qu’une seule en porte un, elle a été lue et c’est le
  // constat de ces jours-là qui manque. Deux phrases, deux causes.
  const stumm = offen.length === schichten.length;
  if (offen.length) {
    teile.push({ zahl: null, text: stumm ? PROBE_UNBEWERTET.feststellungen : PROBE_UNBEWERTET.feststellungen_teilweise });
  }
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    // Des prestations constatées sont un FAIT, pas une conformité : la ligne
    // est « couverte » quand chaque Schicht du périmètre porte son constat.
    // ET UNE SCHICHT DONT LE CONSTAT EST INCONNU NE REND PAS LA LIGNE
    // « OUVERTE » : elle la rend NON ÉVALUÉE. Le constat vient du Zeitbefund,
    // qui est une autre source ; ne pas l'avoir lu n'est pas la même chose que
    // l'avoir lu et n'avoir rien trouvé. C'est la même règle que pour la
    // couverture LN, et elle vaut ici pour la même raison : l'écart entre
    // « rien constaté » et « rien lu » est exactement ce qu'un audit cherche.
    gedeckt: offen.length ? null : schichten.length > 0,
    teile: schichten.length ? teile : [{ zahl: null, text: "Keine Schicht in diesem Zeitraum." }],
    quellen: schichten.map((s) => s && s.sid),
    gesten: offen.slice(0, 20).map((s) => geste("schicht", s.sid, "Schicht ohne Feststellung")),
    zahlen: { gesamt: schichten.length, festgestellt: festgestellt.length, ohneFeststellung: offen.length },
    fehlendeQuelle: offen.length ? "feststellungen" : null,
  });
}

// ------------------------------------------------------------
//  ② LA COUVERTURE LN.
//  « Quatre Schichten couvertes par des versions acceptées ; une reste
//  ouverte ». Une Schicht sans ligne de couverture n'est pas « ouverte » :
//  elle est INCONNUE, et c'est une troisième chose. Le geste mène au LN.
// ------------------------------------------------------------
function punktLnDeckung(schichten, lnDeckung) {
  const def = PROBE_PUNKTE[1];
  if (!istListe(lnDeckung)) return nichtBewertet(def.punkt, def.bezeichnung, "lnDeckung");
  const jeSid = new Map();
  for (const d of lnDeckung) if (d && txt(d.sid)) jeSid.set(txt(d.sid), d);
  const sids = istListe(schichten) ? schichten.map((s) => txt(s && s.sid)).filter(Boolean) : [...jeSid.keys()];
  const akzeptiert = [];
  const offen = [];
  const unbekannt = [];
  for (const sid of sids) {
    const d = jeSid.get(sid);
    if (!d) { unbekannt.push(sid); continue; }
    if (d.status === "akzeptiert") akzeptiert.push(d);
    else offen.push(d);
  }
  const teile = [{ zahl: akzeptiert.length, text: "Schicht(en) durch akzeptierte Versionen gedeckt" }];
  if (offen.length) teile.push({ zahl: offen.length, text: "offen" });
  if (unbekannt.length) teile.push({ zahl: unbekannt.length, text: "ohne bekannte Deckung" });
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    // Inconnu n'est pas couvert, et inconnu n'est pas non plus « ouvert » :
    // tant qu'une Schicht n'a pas de ligne, le point reste NON ÉVALUÉ.
    gedeckt: unbekannt.length ? null : offen.length === 0 && sids.length > 0,
    teile: sids.length ? teile : [{ zahl: null, text: "Keine Schicht zu decken." }],
    quellen: [...akzeptiert, ...offen].map((d) => d.lnId || d.sid),
    gesten: offen.slice(0, 20).map((d) => geste("ln", d.lnId || d.sid, "Eine Schicht bleibt offen")),
    zahlen: { gesamt: sids.length, akzeptiert: akzeptiert.length, offen: offen.length, ohneDeckung: unbekannt.length },
    fehlendeQuelle: unbekannt.length ? "lnDeckung" : null,
  });
}

// ------------------------------------------------------------
//  ③ LES QUALIFICATIONS À LA DATE DES PRESTATIONS.
//  « Une pièce reçue tard : situation au moment de l'affectation à
//  examiner ». Le concept ne dit PAS « non conforme » : il dit à examiner,
//  et la ligne garde ce mot. Une pièce valable aujourd'hui ne prouve rien
//  sur le jour de la Schicht ; une pièce ENTRÉE après ce jour-là laisse la
//  question ouverte, et c'est l'humain qui tranche.
// ------------------------------------------------------------
function punktQualifikationen(qualifikationen) {
  const def = PROBE_PUNKTE[2];
  if (!istListe(qualifikationen)) return nichtBewertet(def.punkt, def.bezeichnung, "qualifikationen");
  const spaet = qualifikationen.filter((q) => q && q.spaetEingegangen === true);
  const ungueltig = qualifikationen.filter((q) => q && q.gueltigAmTag === false);
  const unbekannt = qualifikationen.filter((q) => q && q.gueltigAmTag !== true && q.gueltigAmTag !== false);
  // ET LA DATE D'ENTRÉE QUE PERSONNE N'A. Une pièce dont on ne sait pas QUAND
  // elle est arrivée ne permet pas de dire qu'elle était là le jour de
  // l'affectation — et c'est exactement ce que la lettre de la DB reproche.
  // Un `spaetEingegangen` ni vrai ni faux est donc un INCONNU qui compte,
  // jamais un silence qui laisserait la ligne passer au vert. Le jour où la
  // maison enregistrera la date de dépôt d'un titre, ce compte tombera à zéro
  // tout seul ; tant qu'il ne l'est pas, il nomme un manque de données.
  const ohneEingang = qualifikationen.filter((q) => q
    && q.gueltigAmTag !== false && q.spaetEingegangen !== true && q.spaetEingegangen !== false);
  const teile = [];
  if (ungueltig.length) teile.push({ zahl: ungueltig.length, text: "Nachweis(e) am Tag der Leistung nicht gültig" });
  if (spaet.length) teile.push({ zahl: spaet.length, text: "Nachweis(e) spät eingegangen: Lage zum Zeitpunkt der Einteilung zu prüfen" });
  if (unbekannt.length) teile.push({ zahl: unbekannt.length, text: "ohne bekannte Gültigkeit" });
  if (ohneEingang.length) teile.push({ zahl: ohneEingang.length, text: "ohne bekanntes Eingangsdatum: nicht belegbar, dass der Nachweis am Tag der Einteilung vorlag" });
  if (!teile.length) teile.push({ zahl: qualifikationen.length, text: "Nachweis(e) am Tag der Leistung gültig" });
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    gedeckt: (unbekannt.length || ohneEingang.length) ? null : (ungueltig.length === 0 && spaet.length === 0),
    teile: qualifikationen.length ? teile : [{ zahl: null, text: "Keine Qualifikation zu prüfen." }],
    quellen: qualifikationen.map((q) => q.dokumentId || q.personId),
    gesten: [...ungueltig, ...spaet].slice(0, 20)
      .map((q) => geste("person", q.personId, q.gueltigAmTag === false
        ? "Nachweis am Tag der Leistung nicht gültig" : "Nachweis spät eingegangen")),
    zahlen: {
      gesamt: qualifikationen.length, nichtGueltig: ungueltig.length,
      spaet: spaet.length, ohneGueltigkeit: unbekannt.length,
      ohneEingangsdatum: ohneEingang.length,
    },
    fehlendeQuelle: unbekannt.length ? "qualifikationen"
      : (ohneEingang.length ? "eingangsdatum" : null),
  });
}

// ------------------------------------------------------------
//  ④ L'EINWEISUNG.
//  « Une preuve non rattachée ». Une Einweisung dont l'app ne sait rien
//  n'est pas une Einweisung manquante : le gabarit de la Kontrolle le dit
//  déjà pour son propre compte (« Zur Einweisung ist kein Stand
//  hinterlegt »). La ligne distingue donc la preuve ABSENTE de la preuve
//  INCONNUE.
// ------------------------------------------------------------
function punktEinweisung(einweisungen) {
  const def = PROBE_PUNKTE[3];
  if (!istListe(einweisungen)) return nichtBewertet(def.punkt, def.bezeichnung, "einweisungen");
  const ohneNachweis = einweisungen.filter((e) => e && e.nachweisId === null);
  const unbekannt = einweisungen.filter((e) => e && e.nachweisId === undefined);
  const mit = einweisungen.filter((e) => e && txt(e.nachweisId));
  const teile = [];
  if (mit.length) teile.push({ zahl: mit.length, text: "Nachweis(e) zugeordnet" });
  if (ohneNachweis.length) teile.push({ zahl: ohneNachweis.length, text: "Nachweis(e) nicht zugeordnet" });
  if (unbekannt.length) teile.push({ zahl: unbekannt.length, text: "ohne hinterlegten Stand" });
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    gedeckt: unbekannt.length ? null : (ohneNachweis.length === 0 && einweisungen.length > 0),
    teile: einweisungen.length ? teile : [{ zahl: null, text: "Keine Einweisung in diesem Zeitraum." }],
    quellen: einweisungen.map((e) => e.nachweisId || e.sid),
    gesten: ohneNachweis.slice(0, 20).map((e) => geste("schicht", e.sid, "Ein Nachweis ist nicht zugeordnet")),
    zahlen: { gesamt: einweisungen.length, zugeordnet: mit.length, ohneNachweis: ohneNachweis.length, ohneStand: unbekannt.length },
    fehlendeQuelle: unbekannt.length ? "einweisungen" : null,
  });
}

// ------------------------------------------------------------
//  ⑤ LA BAUSTELLENKONTROLLE.
//  « Un Mangel ouvert ; correction déclarée, efficacité non encore
//  vérifiée ». C'est la ligne qui porte toute la doctrine de R13 : une
//  CORRECTION DÉCLARÉE n'est pas une EFFICACITÉ VÉRIFIÉE, et les deux ne se
//  comptent jamais ensemble. Un Mangel dont la correction est déclarée mais
//  dont personne n'a vérifié l'effet reste OUVERT pour cette ligne.
// ------------------------------------------------------------
function punktKontrolle(nichtkonformitaeten, kontrollen) {
  const def = PROBE_PUNKTE[4];
  if (!istListe(nichtkonformitaeten)) return nichtBewertet(def.punkt, def.bezeichnung, "nichtkonformitaeten");
  const offen = nichtkonformitaeten.filter((n) => n && n.wirksamkeitGeprueft !== true);
  const korrigiertOhnePruefung = offen.filter((n) => n.korrekturGemeldet === true);
  const ohneMassnahme = offen.filter((n) => n.korrekturGemeldet !== true);
  const geschlossen = nichtkonformitaeten.filter((n) => n && n.wirksamkeitGeprueft === true);
  const teile = [];
  if (ohneMassnahme.length) teile.push({ zahl: ohneMassnahme.length, text: "Mangel offen" });
  if (korrigiertOhnePruefung.length) {
    teile.push({ zahl: korrigiertOhnePruefung.length, text: "Korrektur gemeldet, Wirksamkeit noch nicht geprüft" });
  }
  if (geschlossen.length) teile.push({ zahl: geschlossen.length, text: "mit geprüfter Wirksamkeit" });
  if (!teile.length) teile.push({ zahl: null, text: "Kein Mangel erfasst." });
  // Une Kontrolle NON LUE ne change pas le jugement du registre, mais elle
  // s'écrit : un registre vide parce que personne n'a contrôlé n'est pas un
  // registre vide parce que tout allait bien.
  const ohneKontrolle = !istListe(kontrollen) ? null : kontrollen.length === 0;
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    gedeckt: offen.length === 0 && (ohneKontrolle === false || nichtkonformitaeten.length > 0),
    teile: ohneKontrolle === true && !nichtkonformitaeten.length
      ? [{ zahl: null, text: "Keine Baustellenkontrolle in diesem Zeitraum: kein Mangel bedeutet hier nicht, dass keiner besteht." }]
      : teile,
    quellen: nichtkonformitaeten.map((n) => n.id),
    gesten: offen.slice(0, 20).map((n) => geste("nichtkonformitaet", n.id, n.korrekturGemeldet === true
      ? "Korrektur gemeldet, Wirksamkeit nicht geprüft" : "Mangel offen")),
    zahlen: {
      gesamt: nichtkonformitaeten.length, offen: ohneMassnahme.length,
      korrekturGemeldet: korrigiertOhnePruefung.length, wirksamkeitGeprueft: geschlossen.length,
      kontrollen: istListe(kontrollen) ? kontrollen.length : null,
    },
    fehlendeQuelle: istListe(kontrollen) ? null : "kontrollen",
  });
}

// ------------------------------------------------------------
//  ⑥ L'HISTORIQUE.
//  « Décisions et versions disponibles pour les objets lus ». Cette ligne ne
//  juge aucune décision : elle dit si l'on POURRAIT les relire. Un historique
//  vide pour un périmètre où des gestes ont eu lieu est un signal, pas une
//  conformité.
// ------------------------------------------------------------
function punktVerlauf(verlauf) {
  const def = PROBE_PUNKTE[5];
  if (!istListe(verlauf)) return nichtBewertet(def.punkt, def.bezeichnung, "verlauf");
  return zeile({
    punkt: def.punkt, bezeichnung: def.bezeichnung,
    gedeckt: verlauf.length > 0,
    teile: verlauf.length
      ? [{ zahl: verlauf.length, text: "Eintrag/Einträge zu den gelesenen Objekten verfügbar" }]
      : [{ zahl: null, text: "Kein Verlaufseintrag zu den gelesenen Objekten: Entscheidungen und Versionen sind hier nicht nachlesbar." }],
    quellen: verlauf.map((e) => e && (e.id || e.ref)).filter(Boolean).slice(0, 50),
    zahlen: { gesamt: verlauf.length },
  });
}

/**
 *  L'EXAMEN COMPLET.
 *
 *  @param ziel      `{ art, id, bezeichnung }` — l'objet nommé (une AKTE).
 *  @param zeitraum  `{ von, bis }` en jours ISO, ou `null`.
 *  @param quellen   ce que l'hôte a lu, chaque clé pouvant être `null` pour
 *                   « pas lue » :
 *                     schichten           [{ sid, tag, festgestellt }]
 *                     lnDeckung           [{ sid, lnId, status }]
 *                     qualifikationen     [{ personId, dokumentId, gueltigAmTag, spaetEingegangen }]
 *                     einweisungen        [{ sid, nachweisId }]  (`null` = absente, absent = inconnue)
 *                     kontrollen          [{ id }]
 *                     nichtkonformitaeten [{ id, korrekturGemeldet, wirksamkeitGeprueft }]
 *                     verlauf             [{ id }]
 *  @param jetzt     l'horodatage, passé par l'appelant : un banc ne lit
 *                   jamais l'horloge.
 *
 *  Rend `{ art, modellVersion, ziel, zeitraum, erstelltAm, erstelltVon,
 *  zeilen, bilanz, befunde }`. `befunde` est la forme que
 *  `nachweisPaketErstellen` attend : le paquet ne réinterprète rien.
 */
export const PROBE_ART = "josan-audit-probe";
export const PROBE_MODELL_VERSION = 1;

export function auditProbe({ ziel = null, zeitraum = null, quellen = null, erstelltVon = null, jetzt = null } = {}) {
  const art = txt(ziel && ziel.art);
  const id = txt(ziel && ziel.id);
  if (!art || !id) throw new Error("Audit-Probe: Ziel fehlt (art und id).");
  // `quellen` absent n'est PAS un objet vide : c'est « rien n'a été lu », et
  // les six lignes doivent le dire. Un `|| {}` rendrait la probe muette.
  const q = quellen && typeof quellen === "object" ? quellen : {};
  const lesen = (k) => (Object.prototype.hasOwnProperty.call(q, k) ? q[k] : null);

  const zeilen = [
    punktLeistungen(lesen("schichten")),
    punktLnDeckung(lesen("schichten"), lesen("lnDeckung")),
    punktQualifikationen(lesen("qualifikationen")),
    punktEinweisung(lesen("einweisungen")),
    punktKontrolle(lesen("nichtkonformitaeten"), lesen("kontrollen")),
    punktVerlauf(lesen("verlauf")),
  ];

  const bilanz = {
    gedeckt: zeilen.filter((z) => z.gedeckt === true).length,
    offen: zeilen.filter((z) => z.gedeckt === false).length,
    nichtBewertet: zeilen.filter((z) => z.gedeckt === null).length,
    gesamt: zeilen.length,
  };

  return {
    art: PROBE_ART,
    modellVersion: PROBE_MODELL_VERSION,
    ziel: { art, id, bezeichnung: txt(ziel.bezeichnung) || null },
    zeitraum: zeitraum ? { von: zeitraum.von || null, bis: zeitraum.bis || null } : null,
    erstelltAm: jetzt || new Date().toISOString(),
    erstelltVon: txt(erstelltVon) || null,
    zeilen,
    bilanz,
    // Ce que le Nachweis-Paket attend (`befunde`) : le paquet lit `gedeckt`
    // et recopie le reste. Il ne rejuge rien, et il ne peut donc pas
    // contredire l'examen.
    befunde: zeilen.map((z) => ({
      punkt: z.punkt, ergebnis: z.ergebnis, gedeckt: z.gedeckt,
      text: z.bezeichnung, quellen: z.quellen,
    })),
  };
}

/**
 *  LE BORDEREAU DES MANQUES : les lignes qui ne sont pas couvertes, dans
 *  l'ordre du tableau, avec la raison de chacune. C'est ce que l'écran
 *  affiche sous le paquet et ce que le concept appelle « un bordereau des
 *  manques » : « Il n'obtient pas un dossier déclaré complet parce que
 *  l'export a réussi ».
 */
export function probeMaengel(probe) {
  const zeilen = probe && istListe(probe.zeilen) ? probe.zeilen : [];
  return zeilen
    .filter((z) => z.gedeckt !== true)
    .map((z) => ({
      punkt: z.punkt, bezeichnung: z.bezeichnung,
      art: z.gedeckt === false ? "offen" : "nicht_bewertet",
      teile: z.teile,
      ergebnis: z.ergebnis,
      fehlendeQuelle: z.fehlendeQuelle,
      gesten: z.gesten,
    }));
}
