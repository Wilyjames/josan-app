// ============================================================
//  S8 · 01.10.2026 — LA FORMULATION DÉTERMINISTE DU JOSAN-ASSISTENT.
//  (Concept « entreprise vivante » v1 §11, deuxième étage ; concept concret
//   v1 §3 ; Wortlaut 268 et Wortlaut 274 ; décision 56.)
//
//  « Formulation : explique les résultats, leurs sources et leurs limites dans
//  la langue de l'usager ; demande la précision nécessaire. » Ici, sans
//  modèle : un GABARIT allemand par fait, traduit par le dictionnaire de la
//  maison (`ttFor`), les valeurs posées APRÈS la traduction.
//
//  ────────────────────────────────────────────────────────────────────
//  TROIS RÈGLES, ET LE BANC LES TIENT.
//   ① Rien n'est inventé. Chaque phrase naît d'un champ de la réponse du
//     Faktenraum ; un fait absent se dit absent (« nicht gelesen »), jamais
//     par une phrase rassurante.
//   ② Chaque phrase porte sa SOURCE (`quelle`) et, quand elle en a une, sa
//     LIMITE (`grenze: true`) : « Son trajet est estimé ; il reste à vérifier.
//     Son affectation devra être confirmée selon le parcours habituel. »
//   ③ Une phrase qui porte un nombre ou un nom n'est pas une clé : le gabarit
//     garde ses marques `{name}`, `{zahl}`… et la traduction se fait sur le
//     gabarit nu. Les cinq langues ne retombent donc jamais en allemand parce
//     qu'un nom a changé.
// ============================================================
import { ttFor } from "../../i18n.js";
import { sperrText } from "../../modules/einsatzsteuerung/logic.js"; import { namenUngelesen } from "../../modules/verwaltung/nameUngelesen1223.js";
import { SPRACHEN, FRAGE, SITUATION, MELDUNG } from "./faktenraum.js";
import { FACH_FRAGEN, fachSaetze } from "./fachsaetze.js"; import { auftragGesten } from "./wissen/vollHandeln.js";   // Z1 josan:voll_handeln_1213 : les Aufträge proposés par une réponse de domaine (AUS : aucun)

const LOCALE = Object.freeze({ de: "de-DE", fr: "fr-FR", en: "en-GB", tr: "tr-TR", pl: "pl-PL", ro: "ro-RO" });

/** Les sources, par leur nom lisible (allemand, traduit à l'affichage). */
export const QUELLE_LABEL = Object.freeze({
  frage: "Deine Frage",
  planung: "Planungsassistent",
  arbzg: "Arbeitszeitmessung",
  geo: "Entfernungsschätzung",
  plan: "Wochenplan",
  ln: "LN-Dossier",
  zeitbefund: "Zeitbefund",
  mappe: "Sakra-Mappe",
  rechte: "Rechte des Profils",
  abwesenheit: "Abwesenheiten",
  stamm: "Mitarbeiterliste",
  verfuegbarkeit: "Gemeldete Verfügbarkeit",
  nachweise: "Nachweise",
  register: "Register der Abweichungen",
});

/** LES GABARITS. Allemand, une phrase par fait ; les marques entre accolades
 *  sont posées après la traduction. Un banc vérifie que chaque gabarit existe
 *  dans les cinq autres langues avec les MÊMES marques. */
/** Le mot de chaque etat du registre, en allemand : la pastille d'une carte
 *  le porte, et `t()` le dit dans les cinq autres langues. Le statut lui-meme
 *  est DERIVE par le module ; cette table ne fait que le nommer. */
export const STAND_WORT = Object.freeze({
  erfasst: "Erfasst",
  bewertet: "Bewertet",
  massnahmen: "Maßnahmen festgelegt",
  korrektur_gemeldet: "Korrektur gemeldet",
  wirksamkeit_geprueft: "Wirksamkeit bestätigt",
  wirksamkeit_fehlgeschlagen: "Maßnahme nicht wirksam",
  geschlossen: "Geschlossen",
});

export const SATZ = Object.freeze({
  // — général
  nicht_erkannt: "Diese Frage kenne ich nicht.",
  bekannt: "Sag es bitte mit anderen Worten. Eine Person, eine Baustelle, ein Fahrzeug oder ein Tag im Satz hilft mir.",
  kein_recht: "Diese Frage ist für dein Profil nicht freigegeben.",
  leer: "Bitte eine Frage eingeben.",
  // — ① wer kann
  wk_gefragt_ort: "Gefragt: {funktion} am {datum}, von {von} bis {bis}, in {ort}.",
  wk_gefragt: "Gefragt: {funktion} am {datum}, von {von} bis {bis}.",
  wk_jahr_wochen: "Das Jahr {jahr} ergibt sich aus den geladenen Wochen.",
  wk_kompatibel: "{name}: Funktion und Nachweise passen, Verfügbarkeit erklärt, kein Konflikt gefunden.",
  wk_ruhe: "{name}: zwischen dieser und der benachbarten Schicht liegen nur {stunden} Stunden Ruhe.",
  wk_regel: "Die Regel: Weniger als elf Stunden Ruhe zwischen zwei Schichten.",
  wk_dokument: "{name}: ein Pflichtnachweis ist am gefragten Tag abgelaufen oder fehlt.",
  wk_dokument_grund: "{name}: ein Pflichtnachweis ist am gefragten Tag abgelaufen oder fehlt ({grund}).",
  wk_schein_abgelaufen: "{name}: ein Nachweis für diese Funktion ist an diesem Tag abgelaufen. Gesperrt ist die Person nicht.",
  wk_schein_fehlt: "{name}: für diese Funktion ist kein passender Nachweis hinterlegt; steht deshalb hinten.",
  wk_verfuegbarkeit_offen: "{name}: Funktion passt; Verfügbarkeit nicht angegeben.",
  wk_verfuegbarkeit_ungelesen: "{name}: die Verfügbarkeit wurde nicht gelesen.",
  wk_gesperrt: "{name}: nicht einplanbar ({grund}).",
  wk_gesperrt_ohne_grund: "{name}: nicht einplanbar; die Sperre nennt keinen Grund.",
  wk_vorschlag: "{name} ist der vorgeschlagene Kandidat nach den aktuell vorliegenden Daten.",
  wk_kein_vorschlag: "Nach den vorliegenden Daten ist kein Kandidat ohne Vorbehalt.",
  wk_fahrweg_geschaetzt: "Der Fahrweg ist geschätzt; er bleibt zu prüfen.",
  wk_fahrweg_ohne_ort: "Der Fahrweg ist nicht geschätzt: kein Ort in der Frage.",
  wk_fahrweg_ohne_start: "Der Fahrweg ist nicht geschätzt: keine Startadresse hinterlegt.",
  wk_fahrweg_unbestimmt: "Der Fahrweg ist nicht geschätzt: die Adressen reichen dafür nicht.",
  wk_bestaetigen: "Die Einplanung muss auf dem üblichen Weg bestätigt werden.",
  wk_kein_schein: "Für diese Funktion ist bei niemandem ein Nachweis hinterlegt; der Titel ordnet niemanden.",
  wk_gesperrt_zahl: "Von den Planungsregeln ausgeschlossen: {zahl} Personen.",
  wk_wochengrenze: "Ruhezeiten über die Wochengrenze sind nicht gemessen.",
  wk_niemand: "In den geladenen Daten steht niemand für diese Schicht zur Verfügung.",
  plan_ungelesen: "Der Plan wurde nicht gelesen; es wird nichts geschlossen.",
  woche_nicht_geladen: "Die Woche dieses Tages ist nicht geladen; es wird nichts geschlossen.",
  kontext_ungelesen: "Der Planungskontext wurde nicht gelesen; es wird kein Kandidat genannt.",
  // — ② LN vorbereiten
  ln_kopf: "KW {kw}/{jahr}, {wer}: {zahl} Dossiers betroffen.",
  ln_keins: "KW {kw}/{jahr}, {wer}: in den geladenen Wochen gibt es kein Dossier.",
  ln_jahr_wochen: "Das Jahr {jahr} ergibt sich aus den geladenen Wochen.",
  ln_dossier: "{titel} ({zeitraum}): {status}.",
  ln_dossier_ohne_status: "{titel} ({zeitraum}): ohne pflichtigen Tag, kein Status.",
  ln_ueber_kw: "{titel}: der Leistungszeitraum reicht über zwei Kalenderwochen; es bleibt ein einziger Leistungsnachweis.",
  ln_ist: "{titel}: die Ist-Stunden vom {tag} sind noch zu bestätigen.",
  ln_praesenz: "{titel}: die Anwesenheit vom {tag} ist noch offen.",
  ln_durchfuehrung: "{titel}: die Durchführung vom {tag} ist noch offen.",
  ln_abwesenheitsgrund: "{titel}: für den {tag} fehlt der Abwesenheitsgrund.",
  ln_kein_zeitbefund: "{titel}: für den {tag} liegt kein Zeitbefund vor.",
  ln_sperrt: "{titel}: {grund}",
  ln_zb_ungelesen: "Die Zeitbefunde wurden nicht gelesen; fehlende Ist-Stunden sind nicht bewertet.",
  ln_kein_zweiter: "Es wird kein zweiter Leistungsnachweis angelegt: jedes Dossier folgt seinem Leistungszeitraum.",
  ln_nur_bekanntes: "Vorbereitet wird nur, was bekannt ist; der Plan wird dadurch nicht zur erbrachten Leistung.",
  ln_ungelesen: "Die Leistungsnachweise wurden nicht gelesen; es wird nichts geschlossen.",
  // — ④ die Tageslage (Wortlaut 320)
  tl_kopf: "Am {datum} sind {zahl} Personen eingeplant.",
  tl_kopf_frei: "Am {datum} sind {zahl} Personen eingeplant und {frei} frei.",
  tl_kopf_eins: "Am {datum} ist eine Person eingeplant.",
  //  BUGS-947/S035-6 — « und 1 sind frei ». Le verbe de cette phrase est au
  //  PLURIEL : elle ne va donc que pour deux personnes libres ou plus. Le
  //  choix de la phrase le dit maintenant (voir `tagesSaetze`), et la phrase
  //  elle-même ne change pas — ses cinq traductions restent justes.
  tl_kopf_eins_frei: "Am {datum} ist eine Person eingeplant und {frei} sind frei.",
  // — ④ bis : qui PEUT travailler (Wortlaut 327)
  tl_kann_kopf: "Am {datum} können {zahl} Personen arbeiten: weder eingeplant noch abwesend.",
  tl_kann_kopf_will: "Am {datum} können {zahl} Personen arbeiten; verfügbar gemeldet: {will}.",
  tl_kann_keiner: "Am {datum} ist niemand frei: alle sind eingeplant oder abwesend.",
  tl_kann_person: "{name}: {funktionen}.",
  tl_kann_person_abgelaufen: "{name}: {funktionen}; abgelaufen: {abgelaufen}.",
  tl_kann_person_ohne: "{name}: noch keiner Funktion zugeordnet.",
  tl_kann_person_vermutet: "{name}: noch nicht eingeordnet; laut Plan oder Nachweis {funktionen}.",
  tl_kann_keiner_funktion: "Am {datum} ist niemand mit der Funktion {funktion} frei; {zahl} Personen sind frei, aber ohne diese Funktion.",
  tl_kann_meldung_ungelesen: "Die Verfügbarkeiten wurden nicht gelesen; wer sich gemeldet hat, lässt sich nicht sagen.",
  tl_kann_qualis_ungelesen: "Die Nachweise wurden nicht gelesen; abgelaufene Nachweise sind nicht erkannt.",
  tl_kann_zuordnung_ungelesen: "Die Funktionszuordnung der Verwaltung wurde nicht gelesen; gezeigt wird, was Akte, Plan und Nachweise sagen.",
  tl_kann_grenze: "Geprüft sind Plan, Abwesenheiten, gemeldete Verfügbarkeit und Nachweise. Ruhezeit und Pflichtdokumente prüft der Wochenplan beim Einplanen.",
  tl_niemand: "Am {datum} ist in den geladenen Wochen niemand eingeplant.",
  tl_person: "{name}: {funktion}, {baustelle}, {von} bis {bis}.",
  tl_person_ohne_zeit: "{name}: {funktion}, {baustelle}.",
  tl_frei: "Nicht eingeplant ({zahl}): {liste}.",
  tl_frei_keiner: "Alle Mitarbeiter der Liste sind an diesem Tag eingeplant.",
  tl_stamm_ungelesen: "Die Mitarbeiterliste wurde nicht gelesen; wer frei ist, lässt sich nicht sagen.",
  tl_abwesend_genehmigt: "{name}: {art}, genehmigt.",
  tl_abwesend_beantragt: "{name}: {art}, beantragt und noch nicht entschieden.",
  tl_abwesend_trotz_plan: "{name} ist an diesem Tag eingeplant und zugleich abwesend gemeldet.",
  tl_abwesend_keine: "Für diesen Tag liegt keine Abwesenheit vor.",
  tl_antraege_ungelesen: "Die Abwesenheiten wurden nicht gelesen.",
  tl_frei_grenze: "Frei heißt hier nur: an diesem Tag nicht eingeplant. Ruhezeit und Nachweise sind nicht geprüft.",
  // — ③ was fehlt
  sf_schicht: "Deine Schicht heute: {baustelle}, {uhrzeit}.",
  sf_keine: "Heute ist keine Schicht für dich geplant.",
  sf_offen: "{text}",
  sf_einweisung: "Die Einweisung ist noch zu unterschreiben.",
  sf_unterschrift: "Zu unterschreiben: {wort}.",
  sf_nachweis: "Der Leistungsnachweis dieses Tages ist noch abzugeben.",
  sf_material: "Erwartetes Material: {liste}.",
  sf_kontakt: "Kontakt: {label} {name}, {telefon}.",
  sf_stumm: "Nicht gemessen: {abschnitt}.",
  sf_kopf_stumm: "Die offenen Punkte vor der Schicht wurden nicht gelesen.",
  sf_nichts: "Für diese Schicht ist nach den gelesenen Daten nichts offen.",
  sf_grenze: "Diese Antwort zeigt nur deine Schicht und das, was dein Zugang sehen darf.",

  // — la qualite (QM5, concept v4 lot G). La tete repond seule ; les blocs
  //   suivent l'etat DERIVE du dossier, et chaque dossier est une carte.
  aw_ungelesen: "Das Register der Abweichungen ist nicht gelesen.",
  aw_kopf_keine: "Keine Abweichung ist offen.",
  aw_kopf_eins: "Eine Abweichung ist offen.",
  aw_kopf: "{zahl} Abweichungen sind offen.",
  aw_kopf_ort_keine: "Bei {ort} ist keine Abweichung offen.",
  aw_kopf_ort_eins: "Bei {ort} ist eine Abweichung offen.",
  aw_kopf_ort: "Bei {ort} sind {zahl} Abweichungen offen.",
  aw_fall: "{titel}",
  aw_ueberfaellig: "{titel}: Frist {frist}, verantwortlich {verantwortlich}.",
  aw_ueberfaellig_ohne_wer: "{titel}: Frist {frist}.",
  aw_wirksamkeit: "{titel}: die Wirksamkeit ist noch nicht geprüft.",
  aw_grenze: "Gezeigt wird nur, was dein Zugang im Register sehen darf.",
  aw_geste_oeffnen: "Abweichungen öffnen",
});

/** Les marques d'un gabarit, dans l'ordre — pour le banc des six langues. */
export const marken = (s) => (String(s).match(/\{[a-z]+\}/g) || []).slice().sort();

const fuellen = (s, werte) => String(s).replace(/\{([a-z]+)\}/g, (m, k) =>
  (werte && werte[k] != null ? String(werte[k]) : m));

/** Ohne Recht auf den Grund kommt nur « abwesend » an (faktenraum.js#grundLesbar). */
const ART_WORT = Object.freeze({ krank: "Krank", urlaub: "Urlaub" });

const DOSSIER_ABSCHNITT = Object.freeze({
  einweisung: "Einweisung", nachweis: "Leistungsnachweis", dokumente: "Dokumente",
  material: "Material", kontakte: "Kontakte",
});

/** Un jour ISO écrit dans la langue, sans fuseau inventé (midi local). */
export function datumText(iso, sprache, mitWochentag = false) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return String(iso);
  const opt = mitWochentag ? { weekday: "long", day: "numeric", month: "long" } : { day: "numeric", month: "long", year: "numeric" };
  try { return d.toLocaleDateString(LOCALE[sprache] || LOCALE.de, opt); } catch { return String(iso); }
}

/**
 *  LA RÉPONSE EN PHRASES.
 *
 *  @param ergebnis  ce que `frageStellen` a rendu.
 *  @param sprache   la langue du PROFIL (une des six) ; une langue inconnue
 *                   retombe sur l'allemand, la langue des clés.
 *  @returns `{ sprache, art, saetze:[{schluessel, werte, text, quelle,
 *             quelleText, grenze}], gesten:[{…, text}] }` où `art` vaut
 *             `refus`, `praezisierung` ou `antwort`.
 */
/** MA-1 25.12 : die zweite Frage des Satzes steht als Knopf unter der ersten Antwort (zweiFragen1225.js). */
export function formulieren(ergebnis, sprache = "de") { const r = formulierenEine(ergebnis, sprache); return ergebnis && ergebnis.zweite && r && r.art !== "praezisierung" ? { ...r, vorschlaege: [...(r.vorschlaege || []), { text: ergebnis.zweite, frage: ergebnis.zweite }] } : r; }
function formulierenEine(ergebnis, sprache = "de") {
  const lang = SPRACHEN.includes(sprache) ? sprache : "de";
  const t = (s) => ttFor(lang, s);
  const saetze = [];
  // `extra` (Wortlaut 324) : ce que la mise en page lit — `kopf` (la phrase
  // de tête), `block` (le bloc de faits), `karte` (une personne en carte),
  // `liste` (des noms en pastilles). Le TEXTE reste entier : qui ne lit que
  // `text` lit toute la réponse.
  const satz = (schluessel, werte, quelle, grenze = false, extra = null) => {
    const vorlage = SATZ[schluessel] || schluessel;
    saetze.push({ schluessel: vorlage, werte: werte || null, text: fuellen(t(vorlage), werte),
      quelle, quelleText: t(QUELLE_LABEL[quelle] || quelle), grenze, ...extra });
  };
  // Rien à formuler n'est pas « tout va bien » : une réponse vide, nommée
  // comme un refus, que l'écran ne peut pas prendre pour une réponse.
  if (!ergebnis || typeof ergebnis !== "object") return { sprache: lang, art: "refus", saetze: [], gesten: [] };
  const e = ergebnis;
  const gestenText = (liste) => (liste || []).map((g) => ({ ...g, text: fuellen(t(g.label), g.werte) }));

  if (e.refus) {
    satz(e.refus.code === "nicht_erkannt" && !e.auftragOffen ? "nicht_erkannt" : e.refus.code === "leer" ? "leer" : e.refus.text,
      null, e.refus.code === "kein_recht" || e.refus.code === "keine_person" ? "rechte" : "frage");
    if (e.refus.ausgang && !e.auftragOffen) satz(e.refus.ausgang, null, "rechte", true);
    if (e.refus.nachfrage) { satz(e.refus.nachfrage.frage, null, "frage", false, { quelleText: "" }); return { sprache: lang, art: "refus", saetze, gesten: [], vorschlaege: [{ text: e.refus.nachfrage.text, frage: e.refus.nachfrage.satz }] }; }   // S2 25.12 : « Soll ich es als Aufgabe hinlegen? » (auftragWeiter1225.js)
    return { sprache: lang, art: "refus", saetze, gesten: [] };
  }
  // Wortlaut 320 — la journée, en phrases. Sert la réponse entière ET la
  // réponse partielle d'une question incomplète.
  // Wortlaut 327 — QUI PEUT TRAVAILLER. Les personnes libres d'abord, par
  // déclaration (gemeldet, ohne Angabe, nicht verfügbar), chacune avec ses
  // fonctions ; puis celles qui sont déjà planifiées et les absentes.
  const kannSaetze = (a, w) => {
    const k = a.kann;
    // La carte d'une personne : ses fonctions CONFIRMÉES en pastille ; à
    // défaut, ce que le plan ou un titre laisse penser, dit comme tel ; à
    // défaut encore, « nicht eingeordnet ». Un titre échu se nomme toujours.
    const karte = (x) => {
      const fn = x.funktionen.join(", ");
      const vm = x.vermutet.map((v) => v.code).join(", ");
      const abg = x.abgelaufen.join(", ");
      const schl = fn ? (abg ? "tl_kann_person_abgelaufen" : "tl_kann_person")
        : vm ? "tl_kann_person_vermutet" : "tl_kann_person_ohne";
      const zeile = [!fn && vm ? `${t("laut Plan oder Nachweis")}: ${vm}` : "", abg ? `${t("abgelaufen")}: ${abg}` : ""]
        .filter(Boolean).join(" · ");
      return [schl, { name: x.name, funktionen: fn || vm, abgelaufen: abg },
        { name: x.name, pastille: fn || (vm ? "" : t("nicht eingeordnet")), zeile }];
    };
    const ohne = k.funktion ? k.personen.filter((x) => x.passt === "fehlt") : [];
    const kann = k.personen.filter((x) => !ohne.includes(x) && x.meldung !== MELDUNG.NEIN);
    const will = kann.filter((x) => x.meldung === MELDUNG.WILL);
    // Vu à l'écran le 01.10 : avec une fonction demandée, « niemand frei » était
    // FAUX quand cinq personnes étaient libres sans tenir cette fonction. La
    // tête dit alors ce qui est vrai : personne POUR CETTE FONCTION.
    const kopfSchl = kann.length ? (k.meldungGelesen && will.length ? "tl_kann_kopf_will" : "tl_kann_kopf")
      : ohne.length ? "tl_kann_keiner_funktion" : "tl_kann_keiner";
    satz(kopfSchl, { ...w, zahl: kann.length || ohne.length, will: will.length, funktion: k.funktion || "" },
      "plan", false, { kopf: true });
    const gruppe = (block, liste2, quelle) => {
      for (const x of liste2) { const [schl, werte, c] = karte(x); satz(schl, werte, quelle, false, { block, karte: c }); }
    };
    if (!k.meldungGelesen) {
      gruppe("frei", kann, "stamm");
      satz("tl_kann_meldung_ungelesen", null, "verfuegbarkeit", true);
    } else {
      gruppe("verfuegbar", will, "verfuegbarkeit");
      gruppe("offen", kann.filter((x) => x.meldung === MELDUNG.OFFEN), "verfuegbarkeit");
      gruppe("nein", k.personen.filter((x) => x.meldung === MELDUNG.NEIN && !ohne.includes(x)), "verfuegbarkeit");
    }
    gruppe("ohne_nachweis", ohne, "nachweise");
    if (!k.qualisGelesen) satz("tl_kann_qualis_ungelesen", null, "nachweise", true);
    if (!k.zuordnungGelesen) satz("tl_kann_zuordnung_ungelesen", null, "stamm", true);
    for (const p of a.geplant) {
      const fn = p.funktion || t("zu ergänzen");
      const zeit = p.von && p.bis ? `${p.von} – ${p.bis}` : "";
      satz(zeit ? "tl_person" : "tl_person_ohne_zeit",
        { name: p.name, funktion: fn, baustelle: p.baustelle, von: p.von, bis: p.bis }, "plan", false,
        { block: "eingeplant", karte: { name: p.name, pastille: fn, zeile: [p.baustelle, zeit].filter(Boolean).join(" · ") } });
    }
    if (a.abwesend === null) satz("tl_antraege_ungelesen", null, "abwesenheit", true);
    else for (const x of a.abwesend) {
      const art = t(ART_WORT[x.typ] || "Abwesend");
      satz(x.genehmigt ? "tl_abwesend_genehmigt" : "tl_abwesend_beantragt", { name: x.name, art }, "abwesenheit", false,
        { block: "abwesend", karte: { name: x.name, pastille: art, zeile: t(x.genehmigt ? "genehmigt" : "beantragt, noch nicht entschieden") } });
    }
    satz("tl_kann_grenze", null, "rechte", true);
  };
  const tagesSaetze = (a) => {
    if (!a) return;
    if (!a.gemessen) { satz(a.grund, null, "plan", true); return; }
    const w = { datum: datumText(a.datum, lang, true) };
    if (a.jahrQuelle === "wochen") satz("wk_jahr_wochen", { jahr: a.datum.slice(0, 4) }, "plan", true);
    // LA PHRASE DE TÊTE porte ce qui est LU : le nombre de personnes libres
    // n'y entre que si la liste des Mitarbeiter a été lue.
    const n = a.geplant.length;
    const freiZahl = Array.isArray(a.frei) && a.abwesend !== null ? a.frei.length : null;   // S1 24.12 : ohne gelesene Abwesenheiten ist « frei » keine Zahl
    if (a.blick === "kann" && a.kann) { kannSaetze(a, w); return; }
    //  BUGS-947/S035-6 — « ist eine Person eingeplant und 1 sind frei ». La
    //  phrase à une personne planifiée porte « sind frei », un pluriel écrit en
    //  dur : avec UNE seule personne libre, elle devenait fausse. Sa jumelle
    //  `tl_kopf_frei` (« und {frei} frei ») est elliptique et va pour tous les
    //  nombres, mais son début (« sind {zahl} Personen ») ne va pas pour une.
    //  On garde donc la phrase au pluriel pour DEUX personnes libres ou plus,
    //  et on prend la phrase simple pour une seule : le compte n'est pas perdu,
    //  `tl_frei` (« Nicht eingeplant ({zahl}): {liste} ») le dit juste après,
    //  avec les noms. Aucune clé neuve, aucune traduction en dette.
    const kopfEins = freiZahl >= 2 ? "tl_kopf_eins_frei" : "tl_kopf_eins";
    satz(!n ? "tl_niemand" : n === 1 ? kopfEins : (freiZahl ? "tl_kopf_frei" : "tl_kopf"),
      { ...w, zahl: n, frei: freiZahl }, "plan", false, { kopf: true });
    const geplanteSaetze = () => {
      for (const p of a.geplant) {
        const fn = p.funktion || t("zu ergänzen");
        const zeit = p.von && p.bis ? `${p.von} – ${p.bis}` : "";
        satz(zeit ? "tl_person" : "tl_person_ohne_zeit",
          { name: p.name, funktion: fn, baustelle: p.baustelle, von: p.von, bis: p.bis }, "plan", false,
          { block: "eingeplant", karte: { name: p.name, pastille: fn, zeile: [p.baustelle, zeit].filter(Boolean).join(" · ") } });
      }
    };
    if (a.vorn !== "frei") geplanteSaetze();
    if (a.frei === null || (!a.frei.length && namenUngelesen())) satz("tl_stamm_ungelesen", null, "stamm", true);
    else if (a.frei.length) {
      satz("tl_frei", { zahl: a.frei.length, liste: a.frei.slice(0, 30).join(", ") }, "stamm", false,
        { block: "frei", liste: a.frei.slice() });
      satz("tl_frei_grenze", null, "plan", true);
    } else satz("tl_frei_keiner", null, "stamm", false, { block: "frei" });
    if (a.vorn === "frei") geplanteSaetze();   // « Wer ist frei? » : zuerst die Freien
    if (a.abwesend === null) satz("tl_antraege_ungelesen", null, "abwesenheit", true);
    else if (!a.abwesend.length) satz("tl_abwesend_keine", null, "abwesenheit", false, { block: "abwesend" });
    else for (const x of a.abwesend) {
      const art = t(ART_WORT[x.typ] || "Abwesend"), warnt = saetze.some((s) => s.schluessel === SATZ.tl_abwesend_trotz_plan && s.werte.name === x.name);
      satz(x.genehmigt ? "tl_abwesend_genehmigt" : "tl_abwesend_beantragt",
        { name: x.name, art }, "abwesenheit", false,
        { block: "abwesend", karte: { name: x.name, pastille: art, zeile: t(x.genehmigt ? "genehmigt" : "beantragt, noch nicht entschieden") } });
      if (x.geplant && !warnt) satz("tl_abwesend_trotz_plan", { name: x.name }, "abwesenheit", true);
    }
  };

  if (e.praezisierung) {
    if (e.teilantwort) tagesSaetze(e.teilantwort);
    satz(e.praezisierung, null, "frage");
    return { sprache: lang, art: "praezisierung", saetze, gesten: [],
      vorschlaege: Array.isArray(e.vorschlaege) ? e.vorschlaege : [] };
  }
  const a = e.antwort;
  if (!a) return { sprache: lang, art: "refus", saetze: [], gesten: [] };

  //  JOSAN VOLL (Z1, 13.12.2026, clé `josan:wissen_voll_1213`) — une réponse d'un domaine de
  //  l'app (lib/assistent/wissen). Le domaine a déjà écrit ses phrases en allemand ; ici,
  //  seulement la mise en page : la tête, les faits en bloc, la limite, et « öffnen ».
  if (a.art === "wissen") {
    const q = a.titel || "Wily"; const woher = a.katalog && a.quelle ? a.quelle : q;   // S1-FRAGEN : une question du catalogue dit d'où vient sa réponse et quand elle a été lue
    satz(a.kopf || "", null, "frage", !a.gemessen, { kopf: true, quelleText: woher });
    for (const k of a.jetzt || []) satz(`${k.name}: ${k.zeile}${k.pastille ? ` ${k.pastille}.` : ""}`, null, "frage", false, { block: "was_jetzt", karte: k, quelleText: "" });   // INFO-STANDARD : la suite, avant la liste
    for (const z of a.zeilen || []) satz(z.text, null, "frage", false, { block: a.domain === "hilfe" ? "beispiele" : true, quelleText: woher, ...(z.tun && z.tun.text ? { tun: z.tun } : {}) });   // « Was kannst du? » : des exemples, pas des faits
    if (a.grenze) satz(a.grenze, null, "frage", true, { quelleText: woher });
    if (a.nachfrage) { for (const t1 of [a.nachfrage.wer, a.nachfrage.loesen ? `${a.nachfrage.loesen.nurGezeigt ? "Nur für die Zeilen, die hier stehen: " : ""}${a.nachfrage.loesen.haupt ? `${a.nachfrage.loesen.haupt.knopf}?` : "Was soll ich tun?"}` : a.nachfrage.frage].filter(Boolean)) satz(t1, null, "frage", false, { quelleText: "", ...(a.nachfrage.wer ? {} : { block: "loesung" }) }); }   // MA-1 24.12 : wer es einträgt, und « Soll ich das Büro fragen? »
    const gesten = [...(a.ziel && a.ziel.view
      ? [{ id: `wissen_${a.domain}`, art: "navigation", label: a.ziel.wort || `${q} öffnen`, ziel: a.ziel }] : []), ...auftragGesten(a)];   // Z1 josan:voll_handeln_1213 : sans a.auftraege (AUS), la même liste
    if (a.rueckfrage) return { sprache: lang, art: "antwort", saetze, gesten: gestenText(gesten), vorschlaege: (a.zeilen || []).map((z) => ({ art: "name", text: z.text, ...(z.ersetzen ? { ersetzen: z.ersetzen } : { einsetzen: ` ${z.text}` }) })) };   // S1-FRAGEN : les noms possibles se touchent
    return { sprache: lang, art: "antwort", saetze, gesten: gestenText(gesten), ...(a.domain === "hilfe" && a.vorschlaege && a.vorschlaege.length ? { vorschlaege: a.vorschlaege, vorschlagTitel: "Zum Beispiel" } : {}), ...(a.nachfrage ? { nachfrage: true, ...(a.nachfrage.loesen ? { loesen: a.nachfrage.loesen } : {}), vorschlaege: [{ text: a.nachfrage.text, frage: a.nachfrage.satz, ...(a.nachfrage.sofort ? { sofort: a.nachfrage.sofort } : {}), ...(a.nachfrage.ziel ? { ziel: a.nachfrage.ziel, worte: a.nachfrage.worte || [] } : {}) }] } : {}), ...(a.nochmal ? { vorschlaege: [{ art: "nochmal", text: "Nochmal lesen", ersetzen: a.nochmal }] } : {}) };   // N1 (24.12) : zweimal nicht gelesen, die Person stellt die Frage mit einem Tipp neu
  }

  // K3/fn-assistent : comparer, simuler, anomalie, procédure — lecture seule.
  if (FACH_FRAGEN.includes(a.frage)) {
    const fg = fachSaetze(a, satz, t);
    return { sprache: lang, art: "antwort", saetze, gesten: gestenText(fg) };
  }

  if (a.frage === FRAGE.TAGESLAGE) {
    tagesSaetze(a);
    // Une réponse peut porter des propositions pour s'AFFINER (Wortlaut 327) :
    // elles ne conditionnent rien, la réponse est déjà là.
    return { sprache: lang, art: "antwort", saetze, gesten: a.gemessen ? gestenText(a.gesten) : [],
      vorschlaege: a.gemessen && Array.isArray(e.vorschlaege) ? e.vorschlaege : [] };
  }

  if (a.frage === FRAGE.ABWEICHUNGEN) {
    // TROIS ETATS. Sans registre lu, une RESERVE et rien d'autre : une liste
    // vide dirait « rien a faire », et ce chiffre-la se lit dehors.
    if (!a.gemessen) {
      satz("aw_ungelesen", null, "register", true);
      return { sprache: lang, art: "antwort", saetze, gesten: [] };
    }
    const n = a.offen.length;
    const tete = a.ort
      ? (!n ? "aw_kopf_ort_keine" : n === 1 ? "aw_kopf_ort_eins" : "aw_kopf_ort")
      : (!n ? "aw_kopf_keine" : n === 1 ? "aw_kopf_eins" : "aw_kopf");
    satz(tete, { zahl: n, ort: a.ort || "" }, "register", false, { kopf: true });
    // UN BLOC PAR ETAT, dans l'ordre que le registre rend ; une CARTE par
    // dossier : le titre en gras, l'etat en pastille, le chantier dessous.
    for (const b of a.nachStand)
      for (const f of b.fakten)
        satz("aw_fall", { titel: f.titel }, "register", false,
          { block: b.stand, karte: { name: f.titel, pastille: t(STAND_WORT[f.stand] || f.stand), zeile: f.ort } });
    for (const m of a.ueberfaellig)
      satz(m.verantwortlich ? "aw_ueberfaellig" : "aw_ueberfaellig_ohne_wer",
        { titel: m.titel, frist: m.frist, verantwortlich: m.verantwortlich }, "register", false,
        { block: "massnahme_ueberfaellig",
          karte: { name: m.titel, pastille: m.frist, zeile: [m.ort, m.verantwortlich].filter(Boolean).join(" · ") } });
    for (const m of a.wirksamkeitOffen)
      satz("aw_wirksamkeit", { titel: m.titel }, "register", false,
        { block: "wirksamkeit_offen", karte: { name: m.titel, pastille: "", zeile: m.ort } });
    satz("aw_grenze", null, "rechte", true);
    return { sprache: lang, art: "antwort", saetze, gesten: gestenText(a.gesten) };
  }

  if (a.frage === FRAGE.WER_KANN) {
    if (!a.gemessen) { satz(a.grund, null, a.grund === "kontext_ungelesen" ? "planung" : "plan", true); return { sprache: lang, art: "antwort", saetze, gesten: [] }; }
    const w = { funktion: a.funktion, datum: datumText(a.datum, lang), von: a.von, bis: a.bis, ort: a.ort };
    satz(a.ort ? "wk_gefragt_ort" : "wk_gefragt", w, "frage");
    if (a.jahrQuelle === "wochen") satz("wk_jahr_wochen", { jahr: a.datum.slice(0, 4) }, "plan", true);
    if (!a.personen.length) satz("wk_niemand", null, "planung");
    for (const p of a.personen) {
      const n = { name: p.name };
      switch (p.situation) {
        case SITUATION.KOMPATIBEL: satz("wk_kompatibel", n, "planung"); break;
        case SITUATION.RUHE:
          satz("wk_ruhe", { ...n, stunden: String(Math.round((p.ruhe.minuten / 60) * 10) / 10).replace(".", lang === "en" ? "." : ",") }, "arbzg");
          satz("wk_regel", null, "arbzg", true);
          break;
        case SITUATION.DOKUMENT: {
          if (p.frei) { satz("wk_schein_abgelaufen", n, "planung"); break; }   // la porte du plan la laisse passer : aucune Sperre activée
          const g = sperrText(p.gruende, t);
          satz(g ? "wk_dokument_grund" : "wk_dokument", g ? { ...n, grund: g } : n, "planung");
          break;
        }
        case SITUATION.SCHEIN_FEHLT: satz("wk_schein_fehlt", n, "planung"); break;
        case SITUATION.VERFUEGBARKEIT_OFFEN: satz("wk_verfuegbarkeit_offen", n, "planung"); break;
        case SITUATION.VERFUEGBARKEIT_UNGELESEN: satz("wk_verfuegbarkeit_ungelesen", n, "planung", true); break;
        case SITUATION.GESPERRT_OHNE_GRUND: satz("wk_gesperrt_ohne_grund", n, "planung"); break;
        default: satz("wk_gesperrt", { ...n, grund: sperrText(p.gruende, t) }, "planung");
      }
    }
    if (a.keinScheinHinterlegt) satz("wk_kein_schein", null, "planung", true);
    if (a.gesperrtAnzahl > 0) satz("wk_gesperrt_zahl", { zahl: a.gesperrtAnzahl }, "planung");
    const v = a.vorschlag ? a.personen.find((p) => p.name === a.vorschlag) : null;
    if (v) {
      satz("wk_vorschlag", { name: v.name }, "planung");
      const f = v.fahrweg;
      satz(f && f.geschaetzt ? "wk_fahrweg_geschaetzt"
        : f && f.grund === "ohne_startadresse" ? "wk_fahrweg_ohne_start"
          : f && f.grund === "ohne_ort" ? "wk_fahrweg_ohne_ort" : "wk_fahrweg_unbestimmt", null, "geo", true);
      satz("wk_bestaetigen", null, "planung", true);
    } else satz("wk_kein_vorschlag", null, "planung");
    if (a.wochengrenze) satz("wk_wochengrenze", null, "arbzg", true);
    return { sprache: lang, art: "antwort", saetze, gesten: gestenText(a.gesten),
      personen: a.personen.map((p) => ({ name: p.name, situation: p.situation, gesten: gestenText(p.gesten) })) };
  }

  if (a.frage === FRAGE.LN_VORBEREITEN) {
    if (!a.gemessen) { satz(a.grund, null, a.grund === "plan_ungelesen" ? "plan" : "ln", true); return { sprache: lang, art: "antwort", saetze, gesten: [] }; }
    const wer = a.kunde || a.baustelle;
    if (a.jahrQuelle === "wochen") satz("ln_jahr_wochen", { jahr: a.jahr }, "plan", true);
    satz(a.dossiers.length ? "ln_kopf" : "ln_keins", { kw: a.kw, jahr: a.jahr, wer, zahl: a.dossiers.length }, "ln");
    const gesten = [];
    for (const d of a.dossiers) {
      const zr = d.zeitraum ? `${datumText(d.zeitraum.von, lang)} – ${datumText(d.zeitraum.bis, lang)}` : "";
      if (d.status) satz("ln_dossier", { titel: d.titel, zeitraum: zr, status: t(d.statusLabel) }, "ln");
      else satz("ln_dossier_ohne_status", { titel: d.titel, zeitraum: zr }, "ln");
      if (d.statusSatz) satz(d.statusSatz, null, "ln");
      if (d.ueberKw) satz("ln_ueber_kw", { titel: d.titel }, "ln", true);
      for (const s of d.sperrt) satz("ln_sperrt", { titel: d.titel, grund: t(s.text) }, "ln");
      for (const f of (d.fehlt || [])) {
        const k = { ist: "ln_ist", praesenz: "ln_praesenz", durchfuehrung: "ln_durchfuehrung",
          abwesenheitsgrund: "ln_abwesenheitsgrund", kein_zeitbefund: "ln_kein_zeitbefund" }[f.was];
        if (k) satz(k, { titel: d.titel, tag: datumText(f.datum, lang, true) }, "zeitbefund");
      }
      gesten.push(...gestenText(d.gesten).map((g) => ({ ...g, dossier: d.id, titelDossier: d.titel })));
    }
    if (!a.zeitbefundeGelesen) satz("ln_zb_ungelesen", null, "zeitbefund", true);
    satz("ln_kein_zweiter", null, "ln", true);
    satz("ln_nur_bekanntes", null, "ln", true);
    return { sprache: lang, art: "antwort", saetze, gesten };
  }

  if (a.frage === FRAGE.WAS_FEHLT) {
    if (!a.gemessen) { satz("plan_ungelesen", null, "mappe", true); return { sprache: lang, art: "antwort", saetze, gesten: [] }; }
    if (!a.schichten.length) satz("sf_keine", null, "plan");
    const gesten = [];
    for (const s of a.schichten) {
      satz("sf_schicht", { baustelle: s.einsatz.baustelle, uhrzeit: s.einsatz.uhrzeit }, "plan");
      if (!s.kopfGelesen) satz("sf_kopf_stumm", null, "mappe", true);
      for (const p of s.punkte) {
        if (p.art === "offen") satz(p.text, null, "mappe");
        else if (p.art === "einweisung") satz("sf_einweisung", null, "mappe");
        else if (p.art === "unterschrift") satz("sf_unterschrift", { wort: t(p.wort) }, "mappe");
        else if (p.art === "nachweis") satz("sf_nachweis", null, "mappe");
        else if (p.art === "material") satz("sf_material", { liste: p.posten.join(", ") }, "mappe");
        else if (p.art === "kontakt") satz("sf_kontakt", { label: t(p.label), name: p.name, telefon: p.telefon }, "mappe");
      }
      for (const ab of s.stumm) satz("sf_stumm", { abschnitt: t(DOSSIER_ABSCHNITT[ab] || ab) }, "mappe", true);
      if (!s.punkte.length && !s.stumm.length && s.kopfGelesen) satz("sf_nichts", null, "mappe");
      gesten.push(...gestenText(s.gesten));
    }
    satz("sf_grenze", null, "rechte", true);
    return { sprache: lang, art: "antwort", saetze, gesten };
  }
  return { sprache: lang, art: "refus", saetze, gesten: [] };
}
