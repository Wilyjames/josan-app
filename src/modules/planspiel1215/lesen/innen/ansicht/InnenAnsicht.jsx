// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — LOT 9 : LA VUE D'UN INTÉRIEUR (clé planspiel:innen_ansicht_1218, AUS par défaut).
//  « Chaque élément du Planspiel est un Planspiel en lui-même » : ce composant dessine N'IMPORTE QUEL retour du contrat
//  ../_innen.js (kraftstoff, fuhrpark, material, signale, finanzen, zwilling, baustelle, mitarbeiter, profil/*, …).
//  Il ne lit rien, n'écrit rien, n'a ni hook ni état : tout vient des props.
//   · un lien vers un autre intérieur appelle onZiel(ziel) (« baustelle:<id> », « mitarbeiter:<id> »…) : l'hôte ouvre
//     alors l'intérieur suivant (un Planspiel dans le Planspiel) ;
//   · un geste est un lien profond EXISTANT (<a href>) : aucune écriture ;
//   · un nom de personne vient UNIQUEMENT de innen.namen (règle des noms, _innen.js#namenRegel), sinon « Mitarbeiter ».
//  Montage : RIEN dans la ville. PLANSPIEL (host/**) monte la vue derrière la clé.
//
//  PROPS (interface publiée à PLANSPIEL-3 pour ses vues spéciales) :
//   innen (obligatoire), pfad [{ titel, ziel? }], onZiel(ziel), onZurueck(), thema "hell"|"dunkel"|absent,
//   objektRender(o, ctx) → nœud | null, vorObjekten, nachObjekten, titelZusatz, nacht (palette « nuit » de la porte),
//   anker ("stand"|"objekte"|"ablaeufe"|"signale"|"gesten" : section dépliée, id="pi-<anker>"), filter (ligne de
//   zuordnung.gen.json : { art, zustand, titel, code, element } → éléments marqués et en tête), aktionen (nœud dans la barre),
//   alle (clés des listes montrées en entier : "gesten", "ablaeufe", "signale", "objekte:<art>") + onAlle(clé) : au plus
//   ZEILEN_MAX (24) lignes par liste sinon, puis « Alle n zeigen ».
//   standZusatz (nœud, null par défaut) : rendu juste sous « Stand: gelesen am … · KW » (tampons de source, clé concept:v2_quellen_1218 de l'hôte).
//   Tolérant : objekte non-tableau (Baustelle) → section sautée ; ablaeufe/signale/gesten = chaîne → montrée telle quelle ;
//   objet sans art/titel (Mitarbeiter) → objektRender d'abord, sinon carte « Objekt ».
//   onZiel reçoit l'id liée (« baustelle:<id> », « mitarbeiter:<id> », « fahrzeug:<id> »…), l'étape du fil (pfad[i].ziel),
//   ou « innen:<domaine> » quand l'objet porte son propre intérieur (o.innen, ex. maisons du Zwilling).
//   ablaufZiel(ablaufId) → « ablauf:<id> » | null (19.12, PLANSPIEL-2) : l'hôte le passe quand la clé
//   planspiel:ablauf_innen_1218 est AN (lesen/innen/ablauf.js#ablaufZiel) ; chaque ligne « Abläufe » porte alors
//   « Ablauf öffnen » → onZiel(« ablauf:<id> »). Absent (clé AUS) : aucun bouton, rien ne change.
// ============================================================
import { gruppenName } from "../../../../../lib/planspielGruppen1222.js";   import { innenCss } from "./stil.js";   import { form1220 } from "./innenForm1220.js";   export { form1220 };   import { objekteNichtGelesen, signaleNichtGelesen, laufendNichtGelesen } from "../../../../../lib/fixPlanspielNull1218.js";   import { laufendZeilen } from "../../../../../lib/fixPlanspielLaufendNull1219.js";   export { sperrenNichtGelesen } from "../../../../../lib/fixPlanspielNull1218.js";   import { keineEintraege1220 } from "../../../../../lib/fixPlanspielInnenQuellen1220.js";   import { ablaeufeZahl1220 } from "../../../../../lib/fixPlanspielAblaeufeZahl1220.js";   /* P-INNEN-BAU-LESEN C : « N laufen · M im Katalog » (AUS : le nombre) */   /* P-INNEN-QUELLEN 1220 : source des objets LUE et vide → « Keine Einträge. » (AUS : null) */   // fix:planspiel_null_1218 (AUS : null → comme avant)
import { kastenLinks1220 } from "../../../../../lib/fixPlanspielInnenLiensKasten1220.js";   import { nichtGelesenAnzeige } from "../quelleWort.js";   import { innenTexteAn, zustandKlar, nichtGelesenKlar } from "../../../../../lib/fixPlanspielInnenTexte1219.js";   import { knopfGrundRest } from "../../../../../lib/fixKnopfGrundRest1220.js";   /* fix:knopf_grund_rest_1220 (AUS : à l'octet) */   // une clé de source → son mot allemand (19.12) ; TEXTE 1219 : fix:planspiel_texte_1219 (AUS = hier)

export const INNEN_ANSICHT_SCHALTER = "planspiel:innen_ansicht_1218";
export const INNEN_SCHLUESSEL = INNEN_ANSICHT_SCHALTER;

const NG = "nicht gelesen";
const NM = "nicht gemessen";
const ISO = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/;

/** Table d'affichage allemande des SORTES d'objets (jamais la clé brute ; banc : toutes les sortes des 15 domaines y sont). */
export const ART_TEXT = Object.freeze({
  bereich: "Bereich", ablauf: "Ablauf", schritt: "Schritt",
  baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", fahrzeug: "Fahrzeug", kunde: "Kunde", auftrag: "Auftrag",
  rechnung: "Rechnung", artikel: "Artikel", einheit: "Inventar", bewegung: "Bewegung", rueckgabe: "Rückgabe",
  anfrage: "Tankanfrage", beleg: "Tankbeleg", rueckzahlung: "Rückzahlung", papierkorb: "Papierkorb", zuordnung: "Zuordnung",
  versicherung: "Versicherung", kfzkosten: "Kfz-Kosten", dokument: "Dokument", protokoll: "Protokoll",
  fahrzeuganfrage: "Fahrzeug-Anfrage", panne: "Panne", wartung: "Wartung", tuev: "TÜV",
  objekt: "Objekte", psaartikel: "PSA-Artikel", psabestellung: "PSA-Bestellung", ausgabe: "Ausgabe", verlust: "Verlust",
  nichterhalten: "Nicht erhalten", verbrauch: "Verbrauch", belegung: "Belegung", haus: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", problem: "Problem", vorschlag: "Vorschlag", antrag: "Antrag", ln: "Leistungsnachweis",
  tagesbericht: "Tagesbericht", nachtrag: "Nachtrag", projekt: "Projekt", audit: "Auditmappe", einweisung: "Einweisung",
  nichtkonformitaet: "Nichtkonformität", schulung: "Schulung", unfall: "Arbeitsunfall", eintritt: "Eintritt", faden: "Gesprächsfaden",
  signaltyp: "Signalart", signal: "Signal", meldung: "Meldung", element: "Element", quartier: "Quartier",
  schicht: "Schicht", kasten: "Kasten", luecke: "Lücke", person: "Person", profil: "Profil", sperre: "Sperre", woche: "Woche",
  funktion: "Bürofunktion", katalogzeile: "Katalogzeile",
  // familles du Zwilling (préfixe de l'élément ; noms tirés de fiche.gen.json)
  anschl: "Anschlüsse", as: "Auswertungen", faehig: "Fähigkeiten", frist: "Fristen", g5: "Nachweise", kachel: "Kacheln",
  kreuz: "Querwirkungen", matrix: "Einstellungen", regler: "Regler", ring: "Ring des Zwillings", rk: "Regelkreis",
  soll: "Ziele", ww: "Wechselwirkungen", zeit: "Zeit", zw: "Zwilling",
});
/** Table d'affichage allemande des CHAMPS (majuscule, ä/ö/ü/ß ; banc : tous les champs des 15 domaines y sont). */
export const WERT_TEXT = Object.freeze({
  selbststaendigkeit: "Selbstständigkeit", amMaximum: "An der Obergrenze", darunter: "Unter der Obergrenze", gestoppt: "Gestoppt (Abläufe)",
  wirkung: "Wirkung", lexoffice: "Lexoffice", stopp: "Stopp", lohnGrenze: "Grenze Lohn", schutzGrenze: "Grenze mit Schutz", ohneSchutz: "Grenze ohne Schutz",
  bereich: "Bereich", einspruchBis: "Einspruch bis", ausgefuehrt: "Ausgeführt am", entschieden: "Entschieden am", zurueckgenommen: "Zurückgenommen am",
  ablaeufe: "Abläufe",
  wirksam: "Wirksam", obergrenze: "Obergrenze", herkunft: "Herkunft der Stufe", schritte: "Schritte", auftraegeOffen: "Aufträge offen",
  traeger: "Wer", auch: "Auch", ecran: "Bildschirm", recht: "Recht", ausloeser: "Auslöser", rueckweg: "Rückgängig möglich", hinweis: "Hinweis",
  laeuft: "Läuft", neuInKw: "Neu in der KW", ausgefuehrtInKw: "Ausgeführt in der KW", abgelehntInKw: "Abgelehnt in der KW",
  typ: "Typ", tuevBis: "TÜV bis", tuev: "TÜV", fahrer: "Fahrer", adac: "ADAC", adacBis: "ADAC bis", fahrten: "Fahrten",
  von: "Von", bis: "Bis", datum: "Datum", km: "Kilometer", beitrag: "Beitrag", betrag: "Betrag", status: "Status", art: "Art",
  netto: "Netto", brutto: "Brutto", eingegangen: "Eingegangen", offen: "Offen", kunde: "Kunde", faellig: "Fällig",
  bestand: "Bestand", mindest: "Mindestbestand", groesse: "Größe", menge: "Menge", ausgaben: "Ausgaben",
  ausgegebeneMenge: "Ausgegeben", zurueckgebucht: "Zurückgebucht", anzahl: "Anzahl", stunden: "Std.", liter: "Liter",
  betragVorschlag: "Vorschlag", betragFreigegeben: "Freigegeben", schichtTag: "Schicht", beleg: "Beleg", rueckzahlung: "Rückzahlung",
  satz: "Satz", kurz: "Kurz", oeffnen: "Öffnen", link: "Link", lampe: "Lampe", liveZustand: "Live-Zustand", einheitNr: "Inventar-Nr.",
  einheit: "Einheit", kanal: "Kanal", kategorie: "Kategorie", frist: "Frist", prioritaet: "Priorität", zustand: "Zustand",
  tag: "Tag", leistungszeitraum: "Leistungszeitraum", belegt: "Belegt", plaetze: "Plätze", belegtInKw: "Belegt in der KW",
  mitfahrer: "Mitfahrer", erstellt: "Erstellt", soll: "Soll", erfasst: "Erfasst", offenInKw: "Offen in der KW", nr: "Nr.", pnr: "Projekt-Nr.",
  schichtenInKw: "Schichten in der KW", nachtraegeOffen: "Nachträge offen", schwere: "Schwere", fristUeberschritten: "Frist überschritten",
  betrifft: "Betrifft", faelligAm: "Fällig am", pflicht: "Pflicht", ablaufAm: "Läuft ab am", am: "Am", nachrichtenInKw: "Nachrichten in der KW",
  dringend: "Dringend", aufgabenOffen: "Aufgaben offen", umfragen: "Umfragen", wann: "Wann", stufen: "Stufen", familie: "Familie",
  kasten: "Kasten", schicht: "Schicht", schichten: "Schichten", luecken: "Lücken", personen: "Personen", anzeige: "Name",
  baustellen: "Baustellen", antraege: "Anträge", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", adresse: "Adresse",
  tagesberichte: "Tagesberichte", uhrzeit: "Uhrzeit", funktion: "Funktion", abwesend: "Abwesend", stand: "Stand",
  tage: "Tage", spur: "Spur", gesperrt: "Gesperrt", besetzt: "Besetzt",
  nichtVerfuegbar: "Nicht verfügbar", personal: "Personal", fahrzeug: "Fahrzeug", material: "Material", sitze: "Sitze",
  belegungen: "Belegungen", naechteBereit: "Nächte bereit", naechteZuBestaetigen: "Nächte zu bestätigen", naechteNichtMoeglich: "Nächte nicht möglich",
  imLager: "Im Lager", defekt: "Defekt", reserviert: "Reserviert", tageBereit: "Tage bereit", tageZuBestaetigen: "Tage zu bestätigen",
  tageNichtMoeglich: "Tage nicht möglich", stufe: "Stufe",
});
/** Libellé allemand d'une clé : table, sinon la clé découpée et en majuscule (jamais la clé brute en camelCase). */
export function label(tabelle, k) {
  const g = tabelle === ART_TEXT ? gruppenName(k) : null; if (g) return g;   // planspiel:gruppen_namen_1222 (AUS : null)
  if (tabelle[k]) return tabelle[k];
  const w = String(k || "").replace(/([a-zäöü])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
  return w ? w[0].toUpperCase() + w.slice(1) : "—";
}
const GELD = /^(betrag\w*|beitrag|netto|brutto|eingegangen|offen|summe|erloes|kosten)$/i;
const ZUSTAND_TON = [
  [{ test: (z) => { const s = String(z); return /nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler/i.test(s) || [...s.matchAll(/gestoppt/gi)].some((m) => !/^teilweise $/i.test(s.slice(Math.max(0, m.index - 10), m.index))); } }, "gefahr"],   // sans lookbehind (iOS < 16.4), égal à l'ancien motif à lookbehind (fuzz 0 écart) : « gestoppt » compte sauf si les 10 caractères d'avant sont « teilweise »
  [/bald|offen|niedrig|pruefung|prüfung|leitung|erwartet|wartet|gemeldet|befristet|künftig|unterwegs|werkstatt|bestellt|zu bestätigen|knapp|zugeordnet|nicht geprüft|teilweise gestoppt|nicht belegt|einspruch|fällig|vorschlag/i, "warn"],
  [/gültig|gueltig|bezahlt|erledigt|akzeptiert|vorhanden|vorrätig|laufend|eingereicht|verfuegbar|verfügbar|geliefert|abgelegt|unterschrieben|bereit|frei|\baktiv|läuft|ausgeführt|eingestellt/i, "ok"],
];

const istZahl = (v) => typeof v === "number" && Number.isFinite(v);
const zahlText = (n, stellen) => n.toLocaleString("de-DE", stellen == null ? { maximumFractionDigits: 2 } : { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

/** Umlauts écrits en ASCII dans le catalogue (« Ersatz fuer ») → à l'affichage seulement, sur une liste de mots sûrs
 *  (jamais « ue » en général : Feuer, neue, aktuell). Les noms de personnes ne passent jamais par ici. */
const UMLAUT = [
  [/\b([Ff])uer\b/g, "$1ür"], [/\b([Uu])eber/g, (m, u) => (u === "U" ? "Über" : "über")], [/\b([Zz])urueck/g, "$1urück"],
  [/([Pp])ruef/g, "$1rüf"], [/([Rr])ueck/g, "$1ück"], [/([Ff])aellig/g, "$1ällig"], [/\b([Aa])ender/g, (m, a) => (a === "A" ? "Änder" : "änder")],
  [/([Gg])roess/g, "$1röß"], [/([Ll])oesch/g, "$1ösch"], [/([Bb])estaetig/g, "$1estätig"], [/([Ss])chluessel/g, "$1chlüssel"],
  [/([Ww])aehl/g, "$1ähl"], [/([Mm])oeglich/g, "$1öglich"], [/([Nn])aechst/g, "$1ächst"], [/([Ss])paet/g, "$1pät"],
  [/\b([Tt])ue\b/g, "$1ü"], [/([Gg])ueltig/g, "$1ültig"], [/([Ee])rfuell/g, "$1rfüll"], [/([Ss])chluss/g, "$1chluss"],
];
export function umlautText(t) {
  if (typeof t !== "string") return t;
  let o = t;
  for (const [rx, z] of UMLAUT) o = o.replace(rx, z);
  return o;
}

/** Étapes du catalogue qui arrivent en ids bruts (« ersatz_schichten_suchen (Kern) »). */
export const SCHRITT_TEXT = {
  ersatz_schichten_suchen: "Ersatz für die Schichten suchen",
  ersatz_nachweis_pruefen: "Nachweise des Ersatzes prüfen",
};
/** Titre d'étape → allemand : un id snake_case passe par SCHRITT_TEXT puis label(), le profil entre
 *  parenthèses prend une majuscule ; tout autre texte passe par umlautText. */
export function schrittText(t) {
  const m = typeof t === "string" ? /^([a-z0-9]+(?:_[a-z0-9]+)+)(?:\s*\(([^)]*)\))?$/.exec(t.trim()) : null;
  if (!m) return umlautText(t);
  const basis = SCHRITT_TEXT[m[1]] || umlautText(label({}, m[1]));
  if (!m[2]) return basis;
  const p = umlautText(label({}, m[2]));
  return `${basis} (${p})`;
}

/** Une date ISO → « 18.12.2026 » ; tout autre texte tel quel. */
export function datumText(v) {
  const m = typeof v === "string" ? ISO.exec(v) : null;
  return m ? `${m[3]}.${m[2]}.${m[1]}` : v;
}
/** « 2026-W51 » → « KW 51 · 2026 ». */
export function kwText(kw) {
  const m = typeof kw === "string" ? /^(\d{4})-W(\d{2})$/.exec(kw) : null;
  return m ? `KW ${Number(m[2])} · ${m[1]}` : NG;
}
/** Une valeur du contrat → texte allemand. Absent = « nicht gemessen » ; « nicht gelesen » reste tel quel. */
export function wertText(k, v) {
  if (v === undefined || v === null || v === "") return NM;
  if (v === NG) return NG;
  if (istZahl(v)) {
    if (GELD.test(k)) return `${zahlText(v, 2)} €`;
    if (k === "stunden") return `${zahlText(v)} Std.`;
    return zahlText(v);
  }
  if (typeof v === "boolean") return v ? "ja" : "nein";
  if (Array.isArray(v)) return v.length ? v.map((x) => wertText(k, x)).join(", ") : "—";
  if (typeof v === "object") return Object.entries(v).map(([kk, vv]) => `${label(WERT_TEXT, kk)} ${wertText(kk, vv)}`).join(" · ");
  return String(datumText(v));
}
const DOMAENE_TEXT = Object.freeze({ kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Material", signale: "Signale",
  finanzen: "Finanzen", zwilling: "Zwilling", baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", profil: "Profil", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", antraege: "Anträge", wochenplan: "Wochenplan", berichte: "Berichte", projekte: "Projekte",
  qm: "QM", verwaltung: "Verwaltung", kommunikation: "Kommunikation" });
/** Sorte d'un lien → domaine dont l'intérieur l'ouvre. Seuls ces liens (et « innen:<domaine> ») sont cliquables. */
export const ZIEL_DOMAENE = Object.freeze({
  ...Object.fromEntries(Object.keys(DOMAENE_TEXT).map((d) => [d, d])),
  fahrzeug: "fuhrpark", artikel: "material", psaartikel: "material", rechnung: "finanzen", kunde: "finanzen",
  auftrag: "projekte", projekt: "projekte", nachtrag: "projekte", antrag: "antraege", belegung: "unterkunft", haus: "unterkunft",
  ln: "berichte", tagesbericht: "berichte", dokument: "verwaltung", nichtkonformitaet: "qm", schulung: "qm", faden: "kommunikation",
  element: "zwilling", signal: "signale", meldung: "signale", anfrage: "kraftstoff", beleg: "kraftstoff",
});
/** Le domaine qu'ouvre un lien, ou null (alors : pastille non cliquable). */
export function zielDomaene(id) {
  const a = artVon(id);
  if (a === "innen") return DOMAENE_TEXT[id.slice(6)] ? id.slice(6) : null;
  return ZIEL_DOMAENE[a] || null;
}
const artVon = (id) => (typeof id === "string" && id.includes(":") ? id.slice(0, id.indexOf(":")) : "");
const tonVon = (z) => { for (const [rx, t] of ZUSTAND_TON) if (rx.test(z || "")) return t; return "neutral"; };
const TON_FARBE = Object.freeze({ gefahr: "var(--pi-gefahr)", warn: "var(--pi-warn)", ok: "var(--pi-ok)", neutral: "var(--pi-leise)" });
const TON_ICON = Object.freeze({ gefahr: "!", warn: "◷", ok: "✓", neutral: "·" });
const farbe = (z) => TON_FARBE[tonVon(z)];
/** État = icône + mot + couleur (jamais la couleur seule). */
function Zustand({ z, text }) {
  const t = tonVon(z);
  return <span className="pi-zustand" data-ton={t}><span aria-hidden="true">{TON_ICON[t]} </span>{umlautText(zustandKlar(text) || z || NG)}</span>;
}

/** Le nom à montrer pour un objet lié : titre de l'objet s'il est dans l'intérieur, sinon le nom de la règle des noms. */
export function zielName(innen, id) {
  const o = (innen.objekte || []).find((x) => x.id === id);
  if (o && o.titel) return o.titel;
  const n = innen.namen && innen.namen[id];
  if (n) return n;
  const art = artVon(id);
  if (art === "mitarbeiter") return "Mitarbeiter";
  if (art === "element") return id.slice(8);
  if (art === "profil") return `Profil ${DOMAENE_TEXT[id.slice(7)] || id.slice(7)}`;
  if (art === "innen") return innenTexteAn() ? DOMAENE_TEXT[id.slice(6)] || "" : `${DOMAENE_TEXT[id.slice(6)] || id.slice(6)} (Innen)`;   // TEXTE 1219 : le nom du domaine, sinon rien
  if (art === "kunde" || art === "auftrag") return `${ART_TEXT[art]} ${id.slice(art.length + 1)}`;
  // 19.12 (PLANSPIEL, captures) : un lien vers un Ablauf dit SON nom, lu dans les Abläufe du modèle — jamais « Ablauf » seul
  if (art === "ablauf") { const a = (Array.isArray(innen.ablaeufe) ? innen.ablaeufe : []).find((x) => x && x.ablaufId === id.slice(7)); if (a && a.name) return umlautText(a.name); }
  return art ? label(ART_TEXT, art) : id;
}

function Teil({ titel, anzahl, offen = true, kinder, leer, id }) {
  return (
    <details className="pi-teil" open={offen} id={id}>
      <summary>{titel}<span className="pi-anz">{anzahl}</span></summary>
      <div className="pi-inhalt">{kinder || <p className="pi-leer">{leer || "Keine Einträge."}</p>}</div>
    </details>
  );
}

function LinkKnopf({ innen, nach, art, onZiel, titel }) {
  const name = typeof titel === "string" && titel.trim() ? umlautText(titel) : zielName(innen, nach); if (!name && innenTexteAn()) return null;   // un lien peut porter le titre de sa cible ; TEXTE 1219 : pas de nom lu → pas de lien (SELBST 10:33Z : l'if AVANT le commentaire)
  if (typeof onZiel !== "function" || !zielDomaene(nach)) return <span className="pi-link" aria-disabled="true" title="Kein eigenes Inneres">{name}</span>;
  return (
    <button type="button" className="pi-link" onClick={() => onZiel(nach)} title={`${DOMAENE_TEXT[zielDomaene(nach)]} öffnen`} data-art={art}>
      {name}<span aria-hidden="true"> ↗</span>
    </button>
  );
}

/** Un objet qui porte son propre intérieur (o.innen = domaine) : lien « innen:<domaine> ». */
const mitInnen = (o, links) => (typeof o.innen === "string" && o.innen ? [{ von: o.id, nach: `innen:${o.innen}`, art: "innen" }, ...links] : links);

function ObjektKarte({ innen, o, onZiel, links: roh, treffer }) {
  const links = mitInnen(o, roh);
  const werte = o.werte && typeof o.werte === "object" ? Object.entries(o.werte) : [];
  return (
    <article className={treffer ? "pi-karte pi-treffer" : "pi-karte"} data-treffer={treffer ? "" : undefined} style={{ "--pi-z": farbe(o.zustand) }}>
      {o.art && <span className="pi-art">{label(ART_TEXT, o.art)}</span>}
      <h3>{o.titel || o.anzeige || (o.art ? label(ART_TEXT, o.art) : "Objekt")}</h3>
      <Zustand z={o.zustand} text={o.zustandText} />
      {werte.length > 0 && (
        <dl className="pi-werte">
          {werte.flatMap(([k, v]) => [<dt key={`t${k}`}>{label(WERT_TEXT, k)}</dt>, <dd key={`d${k}`}>{wertText(k, v)}</dd>])}
        </dl>
      )}
      {links.length > 0 && (
        <div className="pi-links">
          {links.slice(0, LINKS_MAX).map((l, i) => <LinkKnopf key={`${l.nach}${l.art}${i}`} innen={innen} nach={l.nach} art={l.art} titel={l.titel} onZiel={onZiel} />)}
          {links.length > LINKS_MAX && <span className="pi-k" style={{ alignSelf: "center" }}>+{zahlText(links.length - LINKS_MAX)} weitere</span>}
        </div>
      )}
    </article>
  );
}

function ObjektZeile({ innen, o, onZiel, links: roh, treffer }) {
  const links = mitInnen(o, roh);
  return (
    <li className={treffer ? "pi-zeile pi-treffer" : "pi-zeile"} data-treffer={treffer ? "" : undefined} style={{ "--pi-z": farbe(o.zustand) }}>
      <span className="pi-t">{form1220(o.titel || o.anzeige || o.id || "Objekt")}</span>
      <Zustand z={o.zustand} text={o.zustandText} />
      {o.stand && o.stand !== NG && <span className="pi-k">{wertText("stand", o.stand)}</span>}
      {links.slice(0, 3).map((l, i) => <LinkKnopf key={`${l.nach}${l.art}${i}`} innen={innen} nach={l.nach} art={l.art} titel={l.titel} onZiel={onZiel} />)}
    </li>
  );
}

/** Au plus ZEILEN_MAX lignes par liste ; au-delà, « Alle n zeigen » (onAlle(schluessel) : l'hôte rend la liste entière
 *  en passant `alle` = [..., schluessel]). Un profil porte plus de 1 000 gestes : on ne les dessine jamais tous d'office. */
export const ZEILEN_MAX = 24;
function kappen(liste, schluessel, alle) { return alle && alle.includes(schluessel) ? liste : liste.slice(0, ZEILEN_MAX); }
function Mehr({ n, gezeigt, schluessel, onAlle }) {
  if (n <= gezeigt) return null;
  return typeof onAlle === "function"
    ? <button type="button" className="pi-knopf pi-mehr" onClick={() => onAlle(schluessel)}>Alle {zahlText(n)} zeigen</button>
    : <p className="pi-leer">+{zahlText(n - gezeigt)} weitere</p>;
}

function AblaufListe({ liste, onZiel, ablaufZiel }) {
  const zielVon = (a) => {
    if (typeof onZiel !== "function" || typeof ablaufZiel !== "function") return null;
    try { const z = ablaufZiel(a.ablaufId || a.id); return typeof z === "string" && z.startsWith("ablauf:") ? z : null; } catch { return null; }
  };
  return (
    <ul className="pi-liste">{liste.map((a, i) => { const ziel = zielVon(a); return (
      <li key={`${a.ablaufId || a.id || "ablauf"}-${i}`} className="pi-zeile" style={{ display: "block" }}>
        <span className="pi-t">{umlautText(a.name || a.ablaufId)}</span>{" "}
        <span className="pi-k">{istZahl(a.laufend) ? `${zahlText(a.laufend)} laufend` : NG}</span>
        {ziel && <>{" "}<button type="button" className="pi-link" onClick={() => onZiel(ziel)} data-art="ablauf"
          aria-label={`Ablauf öffnen: ${umlautText(a.name || a.ablaufId)}`}>Ablauf öffnen<span aria-hidden="true"> ↗</span></button></>}
        {Array.isArray(a.schritte) && a.schritte.length > 0 && (
          <ol className="pi-schritte">{a.schritte.map((s, i) => (
            <li key={`${s.nr}-${i}`} className="pi-schritt" data-offen={istZahl(s.offen) && s.offen > 0 ? "" : undefined}>
              {s.nr}. {schrittText(s.titel)}{istZahl(s.offen) && s.offen > 0 ? <> · <b>{zahlText(s.offen)} offen</b></> : null}
            </li>
          ))}</ol>
        )}
      </li>
    ); })}</ul>
  );
}

function SignalListe({ liste, innen, onZiel }) {
  return (
    <ul className="pi-liste">{liste.map((s, i) => (
      <li key={`${s.code || s.id || "signal"}-${i}`} className="pi-zeile" style={{ "--pi-z": istZahl(s.anzahl) && s.anzahl > 0 ? "var(--pi-warn)" : "var(--pi-leise)" }}>
        <span className="pi-t">{umlautText(form1220(s.titel || s.code))}</span>
        <span className="pi-zustand" data-ton={istZahl(s.anzahl) && s.anzahl > 0 ? "warn" : "neutral"}><span aria-hidden="true">{istZahl(s.anzahl) && s.anzahl > 0 ? "◷ " : "· "}</span>{istZahl(s.anzahl) ? zahlText(s.anzahl) : NG}</span>
        {(s.objekte || []).slice(0, 3).map((id, i) => <LinkKnopf key={`${id}-${i}`} innen={innen} nach={id} art="signal" onZiel={onZiel} />)}
      </li>
    ))}</ul>
  );
}

/** Au-delà de KARTEN_MAX objets d'une même sorte, la vue passe des cartes à la liste. */
export const KARTEN_MAX = 12;
/** Au plus LINKS_MAX liens par carte ; le reste est compté (« +n weitere »). */
export const LINKS_MAX = 6;
/** Au-delà de OFFEN_MAX objets en tout, seule la première sorte est dépliée (un grand intérieur reste lisible). */
export const OFFEN_MAX = 24;

/** Une ligne de la table zuordnung.gen.json : filter → ce qui correspond dans l'intérieur. */
export function trifft(filter, was, x) {
  if (!filter || typeof filter !== "object" || !x) return false;
  const f = filter, el = typeof f.element === "string" ? f.element : null;
  const nackt = el ? el.replace(/^[a-z0-9]+\./, "") : null;
  if (was === "objekt") {
    if (f.art && x.art !== f.art) return false;
    if (f.zustand && x.zustand !== f.zustand) return false;
    if (f.titel && !String(x.titel || "").includes(f.titel)) return false;
    if (el && !(x.id === el || x.id === `element:${el}` || String(x.id || "").endsWith(`:${nackt}`))) return false;
    return Boolean(f.art || f.zustand || f.titel || el);
  }
  if (was === "ablauf") return Boolean(el && (x.ablaufId === el || x.ablaufId === nackt));
  if (was === "signal") return Boolean((f.code && x.code === f.code) || (el && (x.code === el || x.code === nackt)));
  if (was === "geste") return Boolean(el && (x.gesteId === el || x.gesteId === nackt));
  return false;
}
export const ANKER = Object.freeze(["stand", "objekte", "ablaeufe", "signale", "gesten"]);

export default function InnenAnsicht({ innen, pfad = [], onZiel, onZurueck, thema, nacht = false, objektRender, vorObjekten, nachObjekten, titelZusatz,
  anker = null, filter = null, aktionen = null, alle = null, onAlle = null, standZusatz = null, ablaufZiel = null }) {
  const I = innen && typeof innen === "object" ? innen : { verweigert: true };
  const stand = I.stand && typeof I.stand === "object" ? I.stand : {};
  const titel = I.titel || (pfad.length ? pfad[pfad.length - 1].titel : "Innen");
  const objekteListe = Array.isArray(I.objekte);   // lesenInnenBaustelle rend un objet : la vue spéciale le dessine
  const objekte = objekteListe ? I.objekte.filter((o) => o && typeof o === "object") : [];
  const alleLinks = Array.isArray(I.links) ? I.links : [];
  const linksVon = (id) => kastenLinks1220(I, alleLinks.filter((l) => l.von === id));   // P-INNEN-LIENS-KASTEN (fix:planspiel_innen_liens_kasten_1220, AUS : le même tableau)
  const gruppen = [];
  for (const o of objekte) {
    const art = typeof o.art === "string" && o.art ? o.art : "objekt";
    let g = gruppen.find((x) => x.art === art);
    if (!g) { g = { art, liste: [] }; gruppen.push(g); }
    g.liste.push(o);
  }
  const ctx = { name: (id) => zielName(I, id), wert: wertText };
  // anker / filter (table zuordnung.gen.json) : les éléments qui correspondent passent devant et sont marqués ;
  // la section du anker est dépliée et porte id="pi-<anker>" (l'hôte y fait défiler).
  const ank = ANKER.includes(anker) ? anker : null;
  const tObj = new Set(objekte.filter((o) => trifft(filter, "objekt", o)));
  for (const g of gruppen) g.liste.sort((a, b) => Number(tObj.has(b)) - Number(tObj.has(a)));
  gruppen.sort((a, b) => Number(b.liste.some((o) => tObj.has(o))) - Number(a.liste.some((o) => tObj.has(o))));
  // un lecteur peut rendre la chaîne « nicht gelesen » à la place d'un tableau : elle est montrée telle quelle
  const alsText = (v) => (typeof v === "string" && v ? v : Array.isArray(v) ? null : NG);
  const ablaufText = alsText(I.ablaeufe), signalText = alsText(I.signale), gestenText = alsText(I.gesten);
  const ablaeufe = laufendZeilen(I, Array.isArray(I.ablaeufe) ? I.ablaeufe.filter(Boolean) : []);   // ROUGES 19.12 : « 0 laufend » par ligne → « nicht gelesen » si une source n'est pas lue (clé AUS : telle quelle)
  const signale = Array.isArray(I.signale) ? I.signale.filter(Boolean) : [];
  const gesten = Array.isArray(I.gesten) ? I.gesten.filter(Boolean) : [];
  const nicht = Array.isArray(I.nichtGelesen) ? I.nichtGelesen : [];
  const tAbl = ablaeufe.filter((a) => trifft(filter, "ablauf", a));
  const tSig = signale.filter((x) => trifft(filter, "signal", x));
  const tGes = gesten.filter((x) => trifft(filter, "geste", x));
  const trefferZahl = tObj.size + tAbl.length + tSig.length + tGes.length;
  const filterAktiv = Boolean(filter && typeof filter === "object" && Object.keys(filter).length);
  const laufend = ablaeufe.filter((a) => istZahl(a.laufend) && a.laufend > 0);
  // 19.12 : aucun Ablauf ne court PARCE QUE leur compte n'est pas lu → « nicht gelesen », jamais 0 pour une lecture tombée
  const laufendNG = laufend.length === 0 && ablaeufe.some((a) => !istZahl(a.laufend)) ? NG : "";
  const ruhend = ablaeufe.filter((a) => !laufend.includes(a));
  const aktiv = signale.filter((x) => istZahl(x.anzahl) && x.anzahl > 0);
  const still = signale.filter((x) => !aktiv.includes(x));
  const signalSumme = signalText ? signalText : signale.every((s) => istZahl(s.anzahl)) ? signale.reduce((s, x) => s + x.anzahl, 0) : NG;
  const pfadVoll = pfad.length ? pfad : [{ titel: "Stadt" }, { titel }];
  // « Zurück » toujours présent : onZurueck, sinon l'étape précédente du fil (onZiel), sinon inerte
  const vorher = pfadVoll.length > 1 ? pfadVoll[pfadVoll.length - 2] : null;
  const zurueck = typeof onZurueck === "function" ? () => onZurueck()
    : vorher && vorher.ziel && typeof onZiel === "function" ? () => onZiel(vorher.ziel) : null;

  return (
    <section className="pi-innen" data-thema={thema === "dunkel" || thema === "hell" ? thema : undefined} data-nacht={nacht ? "" : undefined} aria-label={`Innen: ${titel}`}>
      <style>{innenCss()}</style>
      <div className="pi-rahmen">
        <nav className="pi-leiste" aria-label="Pfad">
          <button type="button" className="pi-knopf" disabled={!zurueck} title={knopfGrundRest(!zurueck, "Schon auf der obersten Ebene")} aria-disabled={zurueck ? undefined : "true"} onClick={zurueck || undefined}><span aria-hidden="true">←</span> Zurück</button>
          <ol className="pi-pfad">
            {pfadVoll.map((p, i) => {
              const letzt = i === pfadVoll.length - 1;
              return (
                <li key={`${i}${p.titel}`} style={{ display: "contents" }}>
                  {i > 0 && <span className="pi-sep" aria-hidden="true">›</span>}
                  <button type="button" className="pi-krumel" aria-current={letzt ? "page" : undefined}
                    onClick={!letzt && p.ziel && typeof onZiel === "function" ? () => onZiel(p.ziel) : undefined}>{p.titel}</button>
                </li>
              );
            })}
          </ol>
          {aktionen && <span className="pi-aktionen">{aktionen}</span>}
          <span className="pi-kw" title="Kalenderwoche der Lesung">{kwText(stand.kw)}</span>
        </nav>

        {I.verweigert ? (
          <div className="pi-verweigert" role="status">Kein Recht auf dieses Innere.</div>
        ) : (
          <>
            <header className="pi-kopf" id={ank === "stand" ? "pi-stand" : undefined}>
              <h1>{titel}{titelZusatz}</h1>
              <p className="pi-stand">Stand: gelesen am {stand.heute && stand.heute !== NG ? datumText(stand.heute) : NG} · {kwText(stand.kw)}</p>
              {standZusatz != null && standZusatz !== false ? standZusatz : null}
              <div className="pi-zahlen">
                {objekteListe && <div className="pi-zahl"><b>{objekteNichtGelesen(I, objekte) || zahlText(objekte.length)}</b><span>Objekte</span></div>}
                <div className="pi-zahl"><b>{ablaufText || laufendNichtGelesen(I, laufend) || laufendNG || zahlText(laufend.length)}</b><span>Abläufe laufen</span></div>
                <div className="pi-zahl"><b>{signaleNichtGelesen(I, signale) || (istZahl(signalSumme) ? zahlText(signalSumme) : signalText || NG)}</b><span>Signale</span></div>
                <div className="pi-zahl"><b>{gestenText || zahlText(gesten.length)}</b><span>Gesten</span></div>
              </div>
            </header>

            {filterAktiv && (
              <p className="pi-auswahl" role="status">
                {trefferZahl > 0 ? `Auswahl: ${zahlText(trefferZahl)} ${trefferZahl === 1 ? "Treffer" : "Treffer"} hervorgehoben` : "Keine Auswahl gefunden – das ganze Innere wird gezeigt."}
              </p>
            )}

            {vorObjekten}

            {objekteListe && <Teil id={ank === "objekte" ? "pi-objekte" : undefined} titel="Objekte" anzahl={keineEintraege1220(I, objekte) ? 0 : objekteNichtGelesen(I, objekte) || objekte.length} leer={keineEintraege1220(I, objekte) || (objekteNichtGelesen(I, objekte) ? "Objekte: nicht gelesen." : "Keine Objekte gelesen.")} kinder={gruppen.length ? gruppen.map((g, gi) => (
              <Teil key={`${g.art}-${gi}`} titel={label(ART_TEXT, g.art)} anzahl={g.liste.length}
                offen={g.liste.some((o) => tObj.has(o)) || (tObj.size === 0 && g.liste.length <= KARTEN_MAX && (objekte.length <= OFFEN_MAX || gi === 0))} kinder={
                g.liste.length <= KARTEN_MAX ? (
                  <div className="pi-karten">{g.liste.map((o, oi) => {
                    const eigen = typeof objektRender === "function" ? objektRender(o, ctx) : null;
                    return eigen ? <div key={o.id || oi} style={{ display: "contents" }}>{eigen}</div> : <ObjektKarte key={o.id || oi} innen={I} o={o} onZiel={onZiel} links={linksVon(o.id)} treffer={tObj.has(o)} />;
                  })}</div>
                ) : (
                  <><ul className="pi-liste">{kappen(g.liste, `objekte:${g.art}`, alle).map((o, oi) => {
                    const eigen = typeof objektRender === "function" ? objektRender(o, ctx) : null;
                    return eigen ? <li key={o.id || oi} className="pi-zeile">{eigen}</li> : <ObjektZeile key={o.id || oi} innen={I} o={o} onZiel={onZiel} links={linksVon(o.id)} treffer={tObj.has(o)} />;
                  })}</ul>
                  <Mehr n={g.liste.length} gezeigt={kappen(g.liste, `objekte:${g.art}`, alle).length} schluessel={`objekte:${g.art}`} onAlle={onAlle} /></>
                )} />
            )) : null} />}

            {nachObjekten}

            <Teil id={ank === "ablaeufe" ? "pi-ablaeufe" : undefined} titel="Abläufe" anzahl={ablaufText || laufendNichtGelesen(I, ablaeufe) || ablaeufeZahl1220(ablaeufe.length, { innen: I, laufend, ng: laufendNG, zahl: zahlText(laufend.length) })} offen={laufend.length > 0 || tAbl.length > 0 || ank === "ablaeufe"} leer={ablaufText || (laufendNichtGelesen(I, ablaeufe) ? "Abläufe: nicht gelesen." : "Keine Abläufe.")} kinder={ablaeufe.length ? (
              <>
                {tAbl.length > 0 && <div className="pi-treffer-block"><AblaufListe liste={tAbl} onZiel={onZiel} ablaufZiel={ablaufZiel} /></div>}
                {laufend.length > 0 ? <AblaufListe liste={laufend} onZiel={onZiel} ablaufZiel={ablaufZiel} /> : <p className="pi-leer">Kein Ablauf läuft.</p>}
                {ruhend.length > 0 && <Teil titel="Ruhend oder nicht gelesen" anzahl={ruhend.length} offen={false} kinder={<>
                  <AblaufListe liste={kappen(ruhend, "ablaeufe", alle)} onZiel={onZiel} ablaufZiel={ablaufZiel} />
                  <Mehr n={ruhend.length} gezeigt={kappen(ruhend, "ablaeufe", alle).length} schluessel="ablaeufe" onAlle={onAlle} /></>} />}
              </>
            ) : null} />

            <Teil id={ank === "signale" ? "pi-signale" : undefined} titel="Signale" anzahl={signaleNichtGelesen(I, signale) || (istZahl(signalSumme) ? signalSumme : NG)} offen={aktiv.length > 0 || tSig.length > 0 || ank === "signale"} leer={signalText || (signaleNichtGelesen(I, signale) ? "Signale: nicht gelesen." : "Keine Signale.")} kinder={signale.length ? (
              <>
                {tSig.length > 0 && <div className="pi-treffer-block"><SignalListe liste={tSig} innen={I} onZiel={onZiel} /></div>}
                {aktiv.length > 0 ? <SignalListe liste={aktiv} innen={I} onZiel={onZiel} /> : <p className="pi-leer">Kein Signal steht an.</p>}
                {still.length > 0 && <Teil titel="Ohne Signal oder nicht gelesen" anzahl={still.length} offen={false} kinder={<>
                  <SignalListe liste={kappen(still, "signale", alle)} innen={I} onZiel={onZiel} />
                  <Mehr n={still.length} gezeigt={kappen(still, "signale", alle).length} schluessel="signale" onAlle={onAlle} /></>} />}
              </>
            ) : null} />

            <Teil id={ank === "gesten" ? "pi-gesten" : undefined} titel="Gesten" anzahl={gestenText || gesten.length} offen={tGes.length > 0 || ank === "gesten"} leer={gestenText || "Keine Gesten."} kinder={gesten.length ? (
              <><ul className="pi-liste">{kappen([...tGes, ...gesten.filter((g) => !tGes.includes(g))], "gesten", alle).map((g, i) => (
                <li key={`${g.gesteId || g.id || "geste"}-${i}`} className={tGes.includes(g) ? "pi-zeile pi-treffer" : "pi-zeile"} data-treffer={tGes.includes(g) ? "" : undefined}>
                  <span className="pi-t">{umlautText(form1220(g.titel || g.gesteId))}</span>
                  {Array.isArray(g.fuer) && g.fuer.length > 0 && <span className="pi-k">für {zahlText(g.fuer.length)}</span>}
                  {typeof g.link === "string" && g.link.startsWith("/") ? <a className="pi-knopf" href={g.link}>Öffnen <span aria-hidden="true">→</span></a> : <span className="pi-k">kein Link</span>}
                </li>
              ))}</ul>
              <Mehr n={gesten.length} gezeigt={kappen(gesten, "gesten", alle).length} schluessel="gesten" onAlle={onAlle} /></>
            ) : null} />

            {nicht.length > 0 && <div aria-label="Nicht gelesen">{nicht.map((n, i) => <p key={`${n.id}-${i}`} className="pi-nicht">{nichtGelesenKlar(nichtGelesenAnzeige(n), n && n.id)}</p>)}</div>}
          </>
        )}
      </div>
    </section>
  );
}
