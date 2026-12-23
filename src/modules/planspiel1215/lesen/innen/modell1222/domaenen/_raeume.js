// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — LES PIÈCES des sept domaines (CONTRAT-INNEN-1222, précision du Chef 09:08Z : l'intérieur d'un vrai
//  bâtiment ; « une pièce = une étape du travail », reliées par des couloirs de l'entrée à la sortie). Pur : ni lecture, ni dessin.
//  La forme est celle des autres domaines 1222 (W3) :
//   · achse.stufen[i] = { id, name, moebel, text (ce qui s'y fait), raum: { name, moebel, wort }, leer } dans l'ORDRE du travail ; `moebel` = la forme dessinée, `wort` = le
//     meuble en allemand ; `leer` = la phrase d'une pièce vide, ou ce qui n'est pas lu ; null si la pièce est occupée ;
//   · achse.gaenge = les couloirs { von, nach, art: weiter | direkt | zurueck, name? } ; eingang / ausgang = { domaene, name }, les bâtiments voisins ;
//   · objekt.tuer = { nach, name, grund, wer } pour un objet BLOQUÉ : la porte fermée devant laquelle il est arrêté ; sinon null ;
//   · inhalte = les Abläufe, signaux et gestes de l'intérieur d'aujourd'hui, chacun dans la pièce de son étape.
// ============================================================
import { txt, liste, istObj } from "../../_innen.js";

const NG = "nicht gelesen";
const KEINE_SCHICHT = "Gerade hält hier keine Schicht.", KEINE_BAUSTELLE = "Gerade hält hier keine Baustelle.", NIEMAND = "Gerade hält hier niemand.";
const R = (id, name, moebel, leer, quellen = []) => Object.freeze({ id, name, moebel, leer, quellen: Object.freeze(quellen) });

/** Le chemin d'une Schicht : wochenplan, baustellen, baustelle, mitarbeiter. */
export const SCHICHT_RAEUME = Object.freeze([
  R("bedarf", "Bedarf", "Auftragstafel", KEINE_SCHICHT, ["weeks"]),
  R("besetzung", "Besetzung", "Wochentafel", KEINE_SCHICHT, ["weeks", "sperren"]),
  R("bestaetigung", "Bestätigung", "Telefontisch", KEINE_SCHICHT, ["weeks", "bestaetigungen"]),
  R("vorbereitung", "Vorbereitung", "Materialregal", KEINE_SCHICHT, ["weeks"]),
  R("bereit", "Bereit zur Abfahrt", "Schlüsselbrett", KEINE_SCHICHT, ["weeks"]),
  R("einsatz", "Einsatz", "Einsatztafel", KEINE_SCHICHT, ["weeks", "durchfuehrung"]),
  R("nachweis", "Nachweis", "Prüftisch", KEINE_SCHICHT, ["weeks", "lnStaende", "lnDigital"]),
  R("ablage", "Ablage", "Aktenschrank", "Diese Woche ist noch nichts vollständig abgeschlossen.", ["weeks"]),
]);
const mitText = (T, extra = {}) => Object.freeze(T.map((r) => (extra[r.id] ? Object.freeze({ ...r, ...extra[r.id] }) : r)));
const BAUSTELLEN_RAEUME = mitText(SCHICHT_RAEUME, { bedarf: { leer: KEINE_BAUSTELLE }, besetzung: { leer: KEINE_BAUSTELLE }, bestaetigung: { leer: KEINE_BAUSTELLE }, vorbereitung: { leer: KEINE_BAUSTELLE }, ablage: { leer: KEINE_BAUSTELLE }, bereit: { leer: KEINE_BAUSTELLE }, einsatz: { leer: KEINE_BAUSTELLE }, nachweis: { leer: KEINE_BAUSTELLE } });
const BAUSTELLE_RAEUME = mitText(SCHICHT_RAEUME, { vorbereitung: { leer: "Kein Material, kein Bett und kein Fahrzeug ist eingetragen.", quellen: ["weeks", "unterkunft", "fahrzeuge"] }, nachweis: { leer: "Kein Nachweis und kein Tagesbericht ist offen.", quellen: ["weeks", "lnStaende", "lnDigital", "tagesberichte"] } });

export const RAEUME = Object.freeze({
  wochenplan: SCHICHT_RAEUME, baustellen: BAUSTELLEN_RAEUME, baustelle: BAUSTELLE_RAEUME,
  berichte: Object.freeze([
    R("kommt", "Noch nicht fällig", "Wartebank", "Kein Nachweis kommt noch in dieser Woche.", ["weeks"]),
    R("frueher", "Rückstand", "Rückstandsregal", "Aus früheren Wochen ist nichts offen.", ["weeks", "lnStaende", "lnDigital"]),
    R("tagesberichte", "Tagesberichte", "Schreibpult", "Kein Tagesbericht ist offen.", ["tbStand"]),
    R("offen", "Nachweis einholen", "Posteingang", "Kein Nachweis ist einzuholen.", ["weeks", "lnStaende", "lnDigital"]),
    R("pruefung", "LN-Management", "Prüftisch", "Kein Nachweis wartet auf die Prüfung.", ["weeks", "lnStaende"]),
    R("korrektur", "Korrektur", "Rückgabefach", "Kein Nachweis ist zurückgegeben.", ["weeks", "lnStaende"]),
    R("fertig", "Archiv", "Aktenschrank", "Diese Woche ist noch nichts vollständig abgeschlossen.", ["weeks"]),
  ]),
  mitarbeiter: Object.freeze([
    R("abwesend", "Abwesend", "Garderobe", "Niemand ist die ganze Zeit ohne Schicht abwesend.", ["sperren", "mitarbeiter"]),
    R("frei", "Wartet auf eine Schicht", "Wartebank", "Jede verfügbare Person hat eine Schicht.", ["weeks", "sperren", "mitarbeiter"]),
    R("besetzung", "Einteilung", "Wochentafel", NIEMAND, ["weeks", "sperren"]),
    R("bestaetigung", "Bestätigung", "Telefontisch", NIEMAND, ["weeks", "bestaetigungen"]),
    R("bereit", "Einsatzbereit", "Schlüsselbrett", NIEMAND, ["weeks"]),
    R("einsatz", "Heute im Einsatz", "Einsatztafel", NIEMAND, ["weeks"]),
    R("nachweis", "Nachweis", "Abgabefach", NIEMAND, ["weeks", "lnStaende", "lnDigital"]),
    R("ablage", "Woche erledigt", "Aktenschrank", NIEMAND, ["weeks"]),
  ]),
  mitarbeiterEine: Object.freeze([
    R("anmeldung", "Anmeldung", "Postfach", "Kein Antrag und keine Nachricht in dieser Woche.", ["antraege", "nachrichten"]),
    R("bedarf", "Schichtzeit", "Auftragstafel", KEINE_SCHICHT, ["weeks"]),
    R("besetzung", "Einteilung", "Wochentafel", KEINE_SCHICHT, ["weeks", "sperren"]),
    R("bestaetigung", "Bestätigung", "Telefontisch", KEINE_SCHICHT, ["weeks", "bestaetigungen"]),
    R("vorbereitung", "Bett und Fahrt", "Schlafplatz und Fahrtafel", "Kein Bett und keine Fahrt ist eingetragen.", ["unterkunft", "fahrgemeinschaft"]),
    R("bereit", "Bereit zur Abfahrt", "Schlüsselbrett", KEINE_SCHICHT, ["weeks"]),
    R("einsatz", "Einsatz", "Einsatztafel", KEINE_SCHICHT, ["weeks", "durchfuehrung"]),
    R("nachweis", "Nachweis und Beleg", "Abgabefach", "Kein Bericht, kein Beleg und kein Nachweis ist offen.", ["weeks", "lnStaende", "tagesberichte", "tankanfragen"]),
    R("ablage", "Ablage", "Aktenschrank", "Diese Woche ist noch nichts vollständig abgeschlossen.", ["weeks"]),
  ]),
  sakra: Object.freeze([
    R("ohne_sakra", "Sakra bestimmen", "Wochentafel", "Jede kommende Schicht hat einen Sakra.", ["weeks"]),
    R("bereit", "Vor der Schicht", "Ausrüstungsschrank", "Keine kommende Schicht mit Sakra.", ["weeks"]),
    R("heute", "Heute vor Ort", "Einsatztafel", "Heute führt kein Sakra eine Schicht.", ["weeks"]),
    R("nachweis", "Nachweis einholen", "Schreibpult", "Kein Nachweis ist einzuholen.", ["weeks", "lnStaende", "lnDigital"]),
    R("pruefung", "LN-Management", "Prüftisch", "Kein Nachweis wartet auf die Prüfung.", ["weeks", "lnStaende"]),
    R("fertig", "Nachweis angenommen", "Aktenschrank", "Noch kein Nachweis angenommen.", ["weeks", "lnStaende", "lnDigital"]),
  ]),
  projekte: Object.freeze([
    R("aufsetzen", "Projekt aufsetzen", "Zeichentisch", "Kein Projekt ist aufzusetzen, und keine Baustelle ist ohne Projekt.", ["projekte", "weeks"]),
    R("ruht", "Ohne Schicht diese Woche", "Projektregal", "Jedes laufende Projekt hat Schichten.", ["projekte", "weeks"]),
    R("laeuft", "Läuft diese Woche", "Projekttafel", "Kein Projekt hat diese Woche eine Schicht.", ["projekte", "weeks"]),
    R("nt_vorbereiten", "Nachtrag vorbereiten", "Schreibtisch", "Kein Nachtrag ist vorzubereiten.", ["nachtraege"]),
    R("nt_kunde", "Nachtrag beim Kunden", "Besprechungstisch", "Kein Nachtrag wartet auf den Kunden.", ["nachtraege"]),
    R("nt_abrechnen", "Nachtrag abrechnen", "Rechnungstisch", "Kein Nachtrag ist abzurechnen.", ["nachtraege"]),
    R("fertig", "Abgeschlossen", "Aktenschrank", "Diese Woche ist nichts abgeschlossen.", ["projekte", "nachtraege"]),
  ]),
});

/** Ce qui se fait dans une pièce, en une phrase. */
const TEXT = Object.freeze({
  bedarf: "Hier steht, welche Schicht wann gebraucht wird.", besetzung: "Hier bekommt jede Schicht ihre Personen. Niemand darf abwesend oder doppelt eingeteilt sein.", bestaetigung: "Hier sagt jede eingeteilte Person zu.",
  vorbereitung: "Hier werden Einweisung, Material, Bett und Fahrt geklärt.", bereit: "Hier wartet, was vollständig ist und nur noch auf seinen Tag wartet.", einsatz: "Hier wird gearbeitet. Danach wird festgestellt, wer gearbeitet hat.", nachweis: "Hier wird jede gearbeitete Stunde belegt.", ablage: "Hier liegt, was fertig ist oder nicht stattfindet.",
  kommt: "Hier wartet der Nachweis, bis die Schicht vorbei ist.", frueher: "Hier liegen die offenen Nachweise der früheren Wochen.", tagesberichte: "Hier schreibt das Büro seine Tagesberichte.", offen: "Hier wird der fehlende Nachweis geholt.", pruefung: "Hier prüft das LN-Management den Nachweis.", korrektur: "Hier wird ein abgelehnter Nachweis verbessert. Danach wird er erneut geprüft.", fertig: "Hier liegt, was abgeschlossen ist.",
  abwesend: "Hier steht, wer diese Woche genehmigt abwesend ist und keine Schicht hat.", frei: "Hier wartet, wer verfügbar ist und noch keine Schicht hat.", anmeldung: "Hier kommen Anträge, Nachrichten und Abwesenheiten an.",
  ohne_sakra: "Hier bekommt jede Schicht ihren Sakra.", heute: "Hier führt der Sakra seine Schicht.",
  aufsetzen: "Hier bekommt ein Auftrag seine Nummer, seinen Zeitraum und seine Stunden.", ruht: "Hier wartet ein Projekt ohne Schicht in dieser Woche.", laeuft: "Hier wird diese Woche gearbeitet.", nt_vorbereiten: "Hier wird die Mehrleistung belegt.", nt_kunde: "Hier entscheidet der Kunde.", nt_abrechnen: "Hier wird der genehmigte Nachtrag abgerechnet.",
});
const ORT = (domaene, name) => Object.freeze({ domaene, name });
/** Les bâtiments voisins : d'où vient le travail, où il va. */
const NACHBARN = Object.freeze({
  wochenplan: [ORT("projekte", "Projekte"), ORT("berichte", "Berichte und LN-Management")], baustellen: [ORT("wochenplan", "Wochenplan"), ORT("berichte", "Berichte und LN-Management")],
  baustelle: [ORT("wochenplan", "Wochenplan"), ORT("berichte", "Berichte und LN-Management")], berichte: [ORT("baustelle", "Baustellen"), ORT("finanzen", "Finanzen")],
  mitarbeiter: [ORT("verwaltung", "Verwaltung"), ORT("wochenplan", "Wochenplan")], mitarbeiterEine: [ORT("wochenplan", "Wochenplan"), ORT("berichte", "Berichte und LN-Management")],
  sakra: [ORT("wochenplan", "Wochenplan"), ORT("berichte", "Berichte und LN-Management")], projekte: [ORT("verwaltung", "Verwaltung"), ORT("finanzen", "Finanzen")],
});
const Z = (von, nach, name) => Object.freeze({ von, nach, art: "zurueck", name });
/** Les renvois en arrière : de vrais retours du travail, pas des décorations. */
const ZURUECK = Object.freeze({
  wochenplan: [Z("bestaetigung", "besetzung", "Bei Ablehnung: Ersatz einteilen")], baustellen: [Z("bestaetigung", "besetzung", "Bei Ablehnung: Ersatz einteilen")], baustelle: [Z("bestaetigung", "besetzung", "Bei Ablehnung: Ersatz einteilen")],
  berichte: [Z("korrektur", "pruefung", "Nach der Korrektur: erneut prüfen")], mitarbeiter: [Z("bestaetigung", "besetzung", "Bei Ablehnung: Ersatz einteilen")], mitarbeiterEine: [Z("bestaetigung", "besetzung", "Bei Ablehnung: Ersatz einteilen")],
  sakra: [Z("pruefung", "nachweis", "Bei Ablehnung: Korrektur einholen")], projekte: [Z("nt_kunde", "nt_vorbereiten", "Bei Rückfragen: Nachtrag überarbeiten")],
});

/** La porte suivante quand ce n'est pas la pièce d'à côté : un Nachweis à venir va à « Nachweis einholen », un Tagesbericht droit au Archiv… */
const TUER_NACH = Object.freeze({
  berichte: { kommt: "offen", frueher: "fertig", tagesberichte: "fertig", pruefung: "fertig", korrektur: "pruefung" }, projekte: { aufsetzen: "laeuft", ruht: "laeuft", laeuft: "fertig", nt_abrechnen: "fertig" }, mitarbeiter: { abwesend: "besetzung" },
});

/** Le mot du meuble → sa forme dessinée (_vertrag.js#MOEBEL du socle). */
export const FORM = Object.freeze({ Auftragstafel: "tafel", Wochentafel: "tafel", Telefontisch: "telefon", Materialregal: "regal", Schlüsselbrett: "hof", Einsatztafel: "gleis", Prüftisch: "buero", Aktenschrank: "akten", Wartebank: "bank", Rückstandsregal: "regal", Schreibpult: "buero", Posteingang: "schalter", Rückgabefach: "schalter", Garderobe: "bank", Abgabefach: "schalter", Postfach: "schalter", "Schlafplatz und Fahrtafel": "betten", Zeichentisch: "buero", Projektregal: "regal", Projekttafel: "tafel", Schreibtisch: "buero", Besprechungstisch: "buero", Rechnungstisch: "buero", Ausrüstungsschrank: "regal" });

const RAUM_VON = { uhrzeit: "bedarf", eingeteilt: "besetzung", besetzt: "besetzung", anwesend: "besetzung", doppelt: "besetzung", ersatz: "besetzung", gilt: "besetzung", plan: "bestaetigung", bestaetigt: "bestaetigung", einweisung: "vorbereitung", material: "vorbereitung", problem: "vorbereitung", fahrt: "vorbereitung", durchgefuehrt: "einsatz", nachweis: "nachweis" };
const SPAET = new Set(["durchgefuehrt", "nachweis"]);
/** La condition qui arrête : la plus grave ; après la Schicht, ce qui vient après elle (Durchführung, Nachweis) passe d'abord. */
export function haltepunkt(B, vorbei = false) {
  // des Nachweise pas lus se disent (condition, « nicht gelesen » en bas) sans retenir la Schicht : leur porte est chez la Verwaltung
  const erste = (l, zs) => zs.map((z) => l.find((b) => b.zustand === z && !(z === "ohne" && b.id === "gilt"))).find(Boolean) || null;
  return (vorbei ? erste(B.filter((b) => SPAET.has(b.id)), ["blockiert", "offen"]) : null) || erste(B, ["blockiert", "offen", "ohne"]);
}
/** La pièce d'une Schicht (ou d'une personne) d'après ses conditions. `lage` : { tot, vorbei, heute }. */
export function raumNach(B, { tot = false, vorbei = false, heute = false } = {}) {
  if (tot) return "ablage";
  const h = haltepunkt(B, vorbei);
  if (vorbei && B.some((b) => SPAET.has(b.id))) { const s = SPAET.has(h && h.id) ? h : B.find((b) => SPAET.has(b.id) && b.zustand !== "ok"); return s ? RAUM_VON[s.id] : "ablage"; }
  return h ? RAUM_VON[h.id] || "bereit" : vorbei ? "ablage" : heute ? "einsatz" : "bereit";
}

const ABLAUF_RAUM = Object.freeze({
  schicht: [[/unterkunft|material|kasten_ausstatten|detail_pflegen/, "vorbereitung"], [/tagesbericht|_ln_/, "nachweis"], [/bestaetig|versand|planen_und_senden|plan_umbau/, "bestaetigung"], [/stornieren|loeschen/, "ablage"], [/ersatz|tausch|konflikt|wochenplan_aufbauen|assistent/, "besetzung"], [/./, "bedarf"]],
  berichte: [[/tagesbericht/, "tagesberichte"], [/pruefung/, "pruefung"], [/klaerung|eskalation/, "korrektur"], [/./, "offen"]],
  projekte: [[/nachtrag_beantragen|nachtrag_einreichen|mehrleistung/, "nt_vorbereiten"], [/nachtrag_entscheiden/, "nt_kunde"], [/nachtrag_abrechnen/, "nt_abrechnen"], [/abschluss/, "fertig"], [/kontrolle|verbrauch|doku|checkliste/, "laeuft"], [/./, "aufsetzen"]],
});
const SIGNAL_RAUM = Object.freeze({
  schicht: [[/^ln_|_ln$|bericht/, "nachweis"], [/bestaetig/, "bestaetigung"], [/planbar|verfueg/, "besetzung"], [/problem|pflicht/, "vorbereitung"], [/./, "bedarf"]],
  berichte: [[/bericht/, "tagesberichte"], [/ruecklauf/, "pruefung"], [/abgelehnt|korrektur/, "korrektur"], [/./, "offen"]],
  projekte: [[/rechnung/, "nt_abrechnen"], [/./, "laeuft"]],
});
const SATZ = { berichte: "berichte", projekte: "projekte" };
const raumFuer = (tafel, plan, id, stufen) => { const r = (tafel[SATZ[plan] || "schicht"].find(([re]) => re.test(txt(id))) || [])[1]; return stufen.some((s) => s.id === r) ? r : stufen[0] && stufen[0].id; };
export const raumFuerAblauf = (plan, id) => raumFuer(ABLAUF_RAUM, plan, id, RAEUME[plan]);
export const raumFuerSignal = (plan, id) => raumFuer(SIGNAL_RAUM, plan, id, RAEUME[plan]);

const zahlOderNull = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null), link = (v) => (/^\//.test(txt(v)) ? txt(v) : null);
const KURZ = Object.freeze({ plan: "Planentwurf", uhrzeit: "Zeit fehlt", eingeteilt: "ohne Schicht", besetzt: "Person fehlt", anwesend: "abwesend", doppelt: "doppelt", gilt: "Nachweis gilt nicht", bestaetigt: "Zusage fehlt", einweisung: "Einweisung", material: "Material", problem: "Problem gemeldet", durchgefuehrt: "nicht eingetragen", nachweis: "Nachweis offen",
  nummer: "Nummer fehlt", zeitraum: "Zeitraum fehlt", vertrag: "Stunden fehlen", verbrauch: "über Vertrag", ausserhalb: "außer Zeitraum", schichten: "Schicht steht", belegt: "Nachweise offen", nachtraege: "Nachtrag offen", projekt: "ohne Projekt", team: "Team unvollständig", sakra: "ohne Sakra", deckt: "Nacht fehlt", stand: "zu klären", entschieden: "nicht entschieden", eingetragen: "noch leer", beleg: "Beleg fehlt", schicht: "ohne Schicht" });
/** L'étiquette : ce qui arrête, en deux mots ; la phrase entière est dans la fiche. */
export function kurzVon(B, zustand, { vorbei = false, sonst = null } = {}) {
  if (zustand === "ok") return sonst || "in Ordnung";
  const h = haltepunkt(B, vorbei); if (!h) return sonst || "ohne Stand";
  if (h.zustand === "ohne") return "nicht gelesen";
  if (h.id === "besetzt" && /niemand/.test(h.name)) return "niemand da";
  return h.id === "bestaetigt" && /abgelehnt/.test(h.name) ? "abgelehnt" : KURZ[h.id] || sonst || "offen";
}
const WEG = Object.freeze([["bedarf", "Bedarf"], ["besetzung", "Besetzung"], ["bestaetigung", "Bestätigung"], ["vorbereitung", "Vorbereitung"], ["einsatz", "Einsatz"], ["nachweis", "Nachweis"]]);
/** Le propre chemin d'une Schicht : l'état de chaque étape d'après ses conditions ; une étape sans condition est « kommt noch » ou n'existe pas ici. */
export function wegVon(B, { tot = false } = {}) {
  return WEG.map(([id, name]) => {
    const l = tot ? [] : B.filter((b) => RAUM_VON[b.id] === id), w = ["blockiert", "offen", "ohne"].map((z) => l.find((b) => b.zustand === z)).find(Boolean);
    if (l.length) return { name, text: w ? w.name : "erledigt", zustand: !w ? "ja" : w.zustand === "blockiert" ? "nein" : w.zustand === "ohne" ? "ng" : "offen" };
    return { name, text: tot ? "findet nicht statt" : id === "vorbereitung" ? "nichts eingetragen" : id === "einsatz" || id === "nachweis" ? "kommt noch" : "offen", zustand: tot || id === "vorbereitung" ? "entfaellt" : "offen" };
  });
}

/** Les Abläufe, les signaux et les gestes de l'intérieur d'aujourd'hui, chacun dans UNE pièce : [{ id, art, name, stufe, stand, anzahl, links,
 *  ziel, schritte? }]. `alt` absent ou refusé : rien. */
function heutigeInhalte(plan, stufen, alt) {
  if (!istObj(alt) || alt.verweigert === true) return [];
  const aus = [], ort = new Map(), dazu = (art, id, name, stufe, mehr = {}) => aus.push({ id: `${art}:${id}`, art, name: txt(name), stufe, stand: null, anzahl: null, links: [], ziel: null, ...mehr });
  if (plan !== "mitarbeiter" && plan !== "mitarbeiterEine") for (const a of liste(alt.ablaeufe)) {   // là, `ablaeufe` = les dossiers des personnes : des objets (vorgangObjekt)
    if (!istObj(a) || !txt(a.name)) continue;
    const s = raumFuer(ABLAUF_RAUM, plan, a.ablaufId, stufen);
    dazu("ablauf", txt(a.ablaufId), a.name, s, { anzahl: zahlOderNull(a.laufend), schritte: liste(a.schritte).filter(istObj).map((x) => ({ nr: x.nr, name: txt(x.titel), offen: zahlOderNull(x.offen) })) });
    for (const x of liste(a.schritte)) if (istObj(x) && !ort.has(txt(x.titel))) ort.set(txt(x.titel), s);
  }
  for (const g of liste(alt.signale)) if (istObj(g) && txt(g.code)) dazu("signal", txt(g.code), g.titel, raumFuer(SIGNAL_RAUM, plan, g.code, stufen), { anzahl: zahlOderNull(g.anzahl) });
  for (const g of liste(alt.gesten)) if (istObj(g) && txt(g.titel)) dazu("geste", txt(g.gesteId), g.titel, ort.get(txt(g.titel)) || stufen[0].id, { ziel: link(g.link) });
  return aus;
}

/** Le bâtiment d'un modèle : pièces dans l'ordre, couloirs, entrée, sortie, portes. `nur` = les pièces que le profil peut ouvrir. */
export function gebaeude(M, { plan, alt = null, fehlt = new Set(), wort = (n) => n, nur = null } = {}) {
  if (M.verweigert) return M;
  const T = RAEUME[plan].filter((r) => !nur || nur.includes(r.id)), idx = new Map(T.map((r, i) => [r.id, i])), da = new Set(M.objekte.map((o) => o.stufe));
  const stufen = T.map((r) => {
    const blind = r.quellen.filter((n) => fehlt.has(n)).map(wort);
    return { id: r.id, name: r.name, moebel: FORM[r.moebel], text: TEXT[r.id] || null, raum: { name: r.name, moebel: FORM[r.moebel], wort: r.moebel }, leer: da.has(r.id) ? null : blind.length ? `${[...new Set(blind)].join(", ")}: ${NG}.` : !M.objekte.length && M.leer ? M.leer : r.leer };
  });
  const inhalte = heutigeInhalte(plan, stufen, alt);
  const zurueck = ZURUECK[plan].filter((z) => idx.has(z.von) && idx.has(z.nach)), [rein, raus] = NACHBARN[plan];
  const objekte = M.objekte.map((o) => {
    const i = idx.get(o.stufe), k = (TUER_NACH[plan] || {})[o.stufe], nach = k && idx.has(k) ? k : T[i + 1] ? T[i + 1].id : null;
    // un objet qui a SON bâtiment (une Baustelle, une personne) : on y entre ; pas depuis lui-même
    const eigen = /^(baustelle|mitarbeiter):(.+)$/.exec(o.id), innen = eigen && !(plan === "mitarbeiterEine" && eigen[1] === "mitarbeiter") ? { ziel: o.id, titel: eigen[1] === "baustelle" ? "In diese Baustelle hineingehen" : "Woche dieser Person öffnen" } : null;
    const kurz = o.kurz || (/^(person|projekt|bett|material|antrag|fahrzeug|baustelle)$/.test(o.art) || KURZ[(haltepunkt(o.bedingungen) || {}).id] ? kurzVon(o.bedingungen, o.zustand) : null);
    return { ...o, ...(kurz ? { kurz } : {}), innen, tuer: o.zustand !== "blockiert" ? null : { nach, name: nach ? `Tür zu ${T[idx.get(nach)].name}` : `Ausgang zu ${raus.name}`, grund: o.grund, wer: o.verantwortlich || null } };
  });
  return { ...M, objekte, achse: { art: "fluss", stufen,
    gaenge: [...T.slice(1).map((r, i) => ({ von: T[i].id, nach: r.id, art: "weiter" })), ...Object.entries(TUER_NACH[plan] || {}).filter(([von, nach]) => idx.has(von) && idx.has(nach) && idx.get(nach) > idx.get(von) + 1).map(([von, nach]) => ({ von, nach, art: "direkt" })), ...zurueck.map((z) => ({ ...z }))] },
    eingang: { ...rein }, ausgang: { ...raus }, inhalte };
}
