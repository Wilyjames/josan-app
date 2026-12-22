// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · modell.js — les modes de l'écran Zwilling et le poste de direction, en modèle PUR.
//   · 10.2 le poste de direction : une phrase, une valeur, un périmètre, une action ; les Einsatzzusagen en trois états ; la
//     décision choisie (rôle en défaut, conditions, temps restant, qui, relais) ; la frise des horizons ;
//   · 10.3 les quatre modes (Unternehmen, Karte, Szenarien, Organisation) ; ce que chacun allume dans la ville ;
//   · 10.7 une période non lue reste « nicht gelesen », jamais la valeur d'une autre période, jamais un 0.
//  Les règles sont celles de l'app : l'état d'une équipe vient de lesen/engagement1221.js, la phrase du haut de
//  v2/ansicht/lageKopf.js et v2/ansicht/lagekopf/modell.js. Ici : aucune horloge, aucune lecture, aucune écriture, aucun nom de personne.
// ============================================================
import { lageKopf } from "../../../../v2/ansicht/lageKopf.js";
import { folgeText, wocheText } from "../../../../v2/ansicht/lagekopf/modell.js";
import { schichtSegment, berlinMinuten, berlinTeile, plusTage, istIsoTag } from "../../../../v2/kern/zeit.js";

export const NICHT_GELESEN = "nicht gelesen";
export const SIMULATION_SATZ = "Simulation · keine Änderungen am Einsatzplan";
export const MODI = Object.freeze([
  { id: "lage", kurz: "Lage", titel: "Lage", satz: "Was braucht jetzt eine Entscheidung?" },
  { id: "unternehmen", kurz: "Unternehmen", titel: "Unternehmen", satz: "Welche Dienste stehen an, und woran hängen sie?" },
  { id: "karte", kurz: "Karte", titel: "Karte und Abhängigkeiten", satz: "Welche Baustelle hängt wovon ab?" },
  { id: "szenarien", kurz: "Szenarien", titel: "Szenarien", satz: "Was willst du wissen?" },
  { id: "organisation", kurz: "Organisation", titel: "Organisation", satz: "Wer hält was, und wo steht es?" },
].map(Object.freeze));
export const istModus = (m) => MODI.some((x) => x.id === m);

const liste = (x) => (Array.isArray(x) ? x : []);
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
export const stdText = (n) => (zahl(n) == null ? NICHT_GELESEN : `${(Math.round(n * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Std.`);
export const anzahlText = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const tagText = (iso) => (istIsoTag(iso) ? `${TAGE[new Date(`${iso}T12:00:00Z`).getUTCDay()]} ${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : NICHT_GELESEN);

// ------------------------------------------------------------ les Dienste (une Einsatzzusage = un service, une équipe entière)
export const STUFEN = Object.freeze({
  blockiert: { wort: "blockiert", zeichen: "✕", ton: "rot" },
  fragil: { wort: "fragil", zeichen: "!", ton: "gold" },
  bereit: { wort: "bereit", zeichen: "✓", ton: "ok" },
});
const RANG = { blockiert: 0, fragil: 1, bereit: 2 };
const STUFE_VON = { verhindert: "blockiert", wackelt: "fragil", bereit: "bereit" };
/** Où chaque condition se règle : le bâtiment de la ville, le profil qui la tient, l'écran existant et le verbe du geste (10.4). */
export const KNOTEN = Object.freeze({
  Funktionen: { ort: "prof.einsatzleiter", profil: "einsatzleiter", ansicht: "plan", verb: "Funktion besetzen" },
  "Bestätigungen": { ort: "g3", profil: "einsatzleiter", ansicht: "unbest", verb: "Bestätigung nachfassen" },
  "Fahrer und Fahrzeug": { ort: "prof.fuhrpark", profil: "fuhrpark", ansicht: "fuhrpark", verb: "Fahrzeug prüfen" },
  Material: { ort: "prof.material", profil: "material", ansicht: "material", verb: "Material bereitstellen" },
  Unterkunft: { ort: "prof.unterkunft", profil: "unterkunft", ansicht: "unterkunft", verb: "Bett prüfen" },
  "Durchführung": { ort: "g4", profil: "einsatzleiter", ansicht: "durchfuehrung", verb: "Durchführung feststellen" },
  "Nachweis (LN)": { ort: "g5", profil: "lnb", ansicht: "ln", verb: "Nachweis einholen" },
});

/** « beginnt in 14 Std. » : le temps qui reste pour agir ; un service commencé n'a plus d'option. */
export function restText(beginn, ende, jetzt) {
  if (!Number.isInteger(beginn) || !Number.isInteger(jetzt)) return { min: null, text: `Uhrzeit ${NICHT_GELESEN}` };
  const m = beginn - jetzt;
  if (m <= 0) return { min: 0, text: Number.isInteger(ende) && ende <= jetzt ? "Dienst ist vorbei" : "Dienst läuft: jetzt nur noch Ersatz möglich" };
  if (m < 60) return { min: m, text: `noch ${m} Min. bis zum Dienst` };
  const h = Math.floor(m / 60);
  return { min: m, text: h < 48 ? `noch ${h} Std. bis zum Dienst` : `noch ${Math.floor(h / 24)} Tage bis zum Dienst` };
}

/** Les Einsatzzusagen lues (lesen/engagement1221.js) → les services du poste, avec leur temps et leurs conditions. */
export function diensteAus(zusagen, { jetzt = null, bauIds = {} } = {}) {
  return liste(zusagen).map((e) => {
    const uhr = /^(\d{2}:\d{2})–(\d{2}:\d{2})$/.exec(String(e.plage || ""));
    let seg; try { seg = uhr ? schichtSegment(e.iso, uhr[1], uhr[2]) : null; } catch { seg = null; }
    const stufe = STUFE_VON[e.team && e.team.art] || "fragil";
    const knoten = liste(e.warum).filter((k) => KNOTEN[k.knoten]);
    const offen = knoten.filter((k) => k.zustand === "offen").map((k) => ({ ...KNOTEN[k.knoten], knoten: k.knoten, text: k.text, wer: k.wer || null }));
    const ungeprueft = knoten.filter((k) => k.zustand === "unbekannt").map((k) => ({ ...KNOTEN[k.knoten], knoten: k.knoten, text: k.text, wer: k.wer || null }));
    const luecken = liste(e.posten).filter((p) => !p.besetzt).map((p) => p.funktion), wartet = liste(e.posten).filter((p) => p.besetzt && !p.bestaetigt).map((p) => p.funktion);
    return { id: e.id, baustelle: e.baustelle, bau: bauIds[e.baustelle] || null, iso: e.iso, tag: tagText(e.iso), plage: e.plage, stufe, satz: e.satz, stunden: zahl(e.teamStd),
      bedroht: e.bedroht ? zahl(e.bedroht.erweitert) : null, bestaetigtStd: liste(e.posten).reduce((s, p) => s + (p.besetzt && p.bestaetigt ? zahl(p.stunden) || 0 : 0), 0), funktionen: liste(e.posten).map((p) => p.funktion), luecken, wartet, offen, ungeprueft,
      geprueft: knoten.filter((k) => k.zustand === "geprüft").map((k) => k.knoten),
      beginn: seg ? seg.von : null, ende: seg ? seg.bis : null, vorbei: seg && jetzt != null ? seg.bis <= jetzt : !!e.vorbei, rest: restText(seg ? seg.von : null, seg ? seg.bis : null, jetzt) };
  });
}
/** Le plus en danger d'abord, puis le plus proche. */
export const ordnen = (l) => [...l].sort((a, b) => RANG[a.stufe] - RANG[b.stufe] || (a.beginn ?? 9e15) - (b.beginn ?? 9e15) || a.baustelle.localeCompare(b.baustelle, "de"));
export const zaehlen = (l) => l.reduce((z, d) => { z[d.stufe] += 1; return z; }, { blockiert: 0, fragil: 0, bereit: 0 });

// ------------------------------------------------------------ 10.2 · le poste de direction
/** La frise : ce que l'app a lu pour chaque horizon. `gelesenBis` : le dernier jour couvert par une semaine lue. */
export function fries(dienste, { jetzt = null, gelesenVon = null, gelesenBis = null } = {}) {
  if (!Number.isInteger(jetzt)) return [];
  const heute = berlinTeile(jetzt).tag, morgen = berlinMinuten(plusTage(heute, 1));
  const S = [
    { key: "rueck", wort: "Rückblick", von: null, bis: jetzt, drin: (d) => d.vorbei },
    { key: "heute", wort: "Heute", von: heute, bis: null, tag: heute, drin: (d) => !d.vorbei && d.beginn != null && d.beginn < morgen },
    { key: "h24", wort: "24 Std.", min: 1440 }, { key: "t7", wort: "7 Tage", min: 7 * 1440 }, { key: "t30", wort: "30 Tage", min: 30 * 1440 }, { key: "t90", wort: "90 Tage", min: 90 * 1440 },
  ];
  return S.map((s) => {
    const ende = s.min ? berlinTeile(jetzt + s.min).tag : s.key === "heute" ? heute : null;
    const ganz = ende ? !!gelesenBis && gelesenBis >= ende : !!gelesenVon;
    const l = dienste.filter(s.drin || ((d) => !d.vorbei && d.beginn != null && d.beginn < jetzt + s.min));
    const gelesen = ende ? !!gelesenBis && gelesenBis >= heute : !!gelesenVon;
    return { key: s.key, wort: s.wort, gelesen, anzahl: gelesen ? l.length : null, nichtBereit: gelesen ? l.filter((d) => d.stufe !== "bereit").length : null,
      hinweis: !gelesen ? NICHT_GELESEN : ganz ? (s.key === "rueck" ? `ab ${tagText(gelesenVon)}` : null) : `nur bis ${tagText(gelesenBis)} gelesen` };
  });
}
export function imHorizont(dienste, key, jetzt) {
  if (key === "rueck") return dienste.filter((d) => d.vorbei);
  const l = dienste.filter((d) => !d.vorbei), min = { h24: 1440, t7: 7 * 1440, t30: 30 * 1440, t90: 90 * 1440 }[key];
  if (!Number.isInteger(jetzt)) return l;
  const bis = key === "heute" ? berlinMinuten(plusTage(berlinTeile(jetzt).tag, 1)) : min ? jetzt + min : null;
  return bis == null ? l : l.filter((d) => d.beginn != null && d.beginn < bis);
}

export const HORIZONT_WORT = Object.freeze({ rueck: "Rückblick", heute: "heute", h24: "nächste 24 Std.", t7: "nächste 7 Tage", t30: "nächste 30 Tage", t90: "nächste 90 Tage" });
/** La phrase du haut (v2/ansicht/lageKopf.js) sur les heures de l'horizon choisi : planifiées contre confirmées. Sans service : rien à compter. */
export function horizontKopf(dienste, wort) {
  if (!dienste.length) return { gemessen: false, satz: "Kein Dienst im Plan", zahl: wort, quote: null };
  const summe = (f) => Math.round(dienste.reduce((s, d) => s + (f(d) || 0), 0) * 100) / 100;
  return lageKopf({ glieder: [{ nr: 2, gemessen: true, wirksam: summe((d) => d.stunden) }, { nr: 3, gemessen: true, wirksam: summe((d) => d.bestaetigtStd) }] }, wort);
}
const kopfGlieder = (glieder) => liste(glieder).map((g) => ({ nr: g.nr, gemessen: zahl(g.wert) != null, wirksam: zahl(g.wert), wert: zahl(g.wert) == null ? NICHT_GELESEN : stdText(g.wert), geschaetzt: false }));
/** « Alle Quellen gelesen » seulement si c'est vrai ; sinon les sources à rétablir, par leur nom. */
export function quellenStand(quellen) {
  const q = liste(quellen && quellen.eintraege);
  if (!q.length) return { stand: "offen", text: `Stand der Daten ${NICHT_GELESEN}`, offen: [] };
  const offen = q.filter((x) => x.zustand !== "gelesen" && x.zustand !== "nicht erlaubt");
  return { stand: offen.length ? (offen.some((x) => x.kritisch) ? "rot" : "offen") : "ok", offen: offen.map((x) => ({ titel: x.titel, zustand: x.zustand })),
    text: offen.length ? `Nicht vollständig gelesen: ${offen.map((x) => x.titel).join(", ")}` : `Alles gelesen (${q.length} von ${q.length})` };
}

/**
 * Le poste. e : { zusagen, glieder, kw, quellen, jetzt, bezug: { jetzt, gelesen, text }, gelesenVon, gelesenBis, bauIds, vertretung }
 * wahl : { horizont, stufe, auswahl } → le modèle de l'écran ; période pas lue → { gelesen: false, grund }.
 */
export function lageBild(e, { horizont = "t7", stufe = null, auswahl = null } = {}) {
  const bezug = (e && e.bezug) || { jetzt: true, gelesen: false, text: "" };
  if (!e || !bezug.gelesen) return { gelesen: false, grund: `${bezug.text || "Woche"}: Wochenplan ${NICHT_GELESEN}.`, dienste: [] };
  const alle = diensteAus(e.zusagen, e), sicht = bezug.jetzt ? imHorizont(alle, horizont, e.jetzt) : alle, zaehler = zaehlen(sicht);
  const gefiltert = ordnen(sicht.filter((d) => !stufe || (stufe === "pruefen" ? d.ungeprueft.length > 0 : d.stufe === stufe)));
  const gewaehlt = alle.find((d) => d.id === auswahl) || null;
  return {
    gelesen: true, kopf: horizontKopf(sicht, bezug.jetzt ? HORIZONT_WORT[horizont] : bezug.text), folge: `Bisher${e.kw ? ` (${e.kw})` : ""}: ${folgeText(kopfGlieder(e.glieder))}`, woche: bezug.jetzt ? wocheText(e.jetzt) : bezug.text, art: !bezug.jetzt ? bezug.art || "Geplant" : horizont === "rueck" ? "Festgestellt" : "Geplant",
    quellen: quellenStand(e.quellen), zaehler: { ...zaehler, pruefen: sicht.filter((d) => d.ungeprueft.length).length }, gesamt: sicht.length,
    fries: bezug.jetzt ? fries(alle, e) : [], dienste: gefiltert, alle, gewaehlt: gewaehlt ? entscheidung(gewaehlt, e) : null,
  };
}

/** Le volet de décision : ce qui manque, qui le lève, son relais, le temps qui reste, les gestes par leur verbe. */
export function entscheidung(d, { vertretung = {}, namen = {} } = {}) {
  const alle = [...d.offen.map((x) => ({ ...x, zustand: "offen" })), ...d.ungeprueft.map((x) => ({ ...x, zustand: "nicht geprüft" }))];
  const erste = alle[0] || null, relais = erste ? vertretung[erste.profil] || null : null;
  return { ...d, rolle: d.luecken.length ? `Es fehlt: ${d.luecken.join(", ")}` : d.wartet.length ? `Noch nicht bestätigt: ${d.wartet.join(", ")}` : "Alle Funktionen besetzt und bestätigt",
    bedingungen: alle, wer: erste ? namen[erste.profil] || erste.wer : null, relais: relais ? namen[relais] || relais : null,
    gesten: alle.filter((x, i, l) => l.findIndex((y) => y.ansicht === x.ansicht) === i).map((x) => ({ verb: x.verb, ansicht: x.ansicht, ort: x.ort, knoten: x.knoten, offen: x.zustand === "offen" })) };
}

// ------------------------------------------------------------ 10.3 · ce qu'un mode allume dans la ville
/** Une marque par Baustelle : l'état le plus grave et combien de services. */
export function marken(dienste) {
  const m = {};
  for (const d of dienste) { if (!d.bau) continue; (m[d.bau] ||= []).push(d); }
  return Object.fromEntries(Object.entries(m).map(([id, l]) => { const z = zaehlen(l), s = z.blockiert ? "blockiert" : z.fragil ? "fragil" : "bereit"; return [id, { stufe: s, anzahl: z[s], text: `${z[s]} ${STUFEN[s].wort} von ${anzahlText(l.length, "Dienst", "Diensten")}` }]; }));
}
/** Les étiquettes des bâtiments : combien de services attendent ce lieu ; `nur` : seulement les conditions ouvertes. */
export function orteLast(dienste) {
  const o = {};
  for (const d of dienste) {
    for (const x of d.offen) (o[x.ort] ||= { offen: new Set(), pruefen: new Set() }).offen.add(d.id);
    for (const x of d.ungeprueft) (o[x.ort] ||= { offen: new Set(), pruefen: new Set() }).pruefen.add(d.id);
  }
  return Object.fromEntries(Object.entries(o).map(([id, v]) => [id, { offen: v.offen.size, pruefen: v.pruefen.size }]));
}
export const lastText = (l) => [l.offen ? `${anzahlText(l.offen, "Dienst wartet", "Dienste warten")}` : null, !l.offen && l.pruefen ? `${anzahlText(l.pruefen, "Dienst", "Dienste")} nicht geprüft` : null].filter(Boolean).join(" · ");

/** Karte : une Baustelle et ce dont ses services dépendent — chaque lien va au bâtiment qui le tient. */
export function abhaengigkeiten(dienste, bau, { tag = null, funktion = null } = {}) {
  const l = ordnen(dienste.filter((d) => (!bau || d.bau === bau || d.baustelle === bau) && (!tag || d.iso === tag) && (!funktion || d.funktionen.includes(funktion))));
  const links = [];
  for (const [knoten, k] of Object.entries(KNOTEN)) {
    const offen = l.filter((d) => d.offen.some((x) => x.knoten === knoten)), pruefen = l.filter((d) => d.ungeprueft.some((x) => x.knoten === knoten)), gut = l.filter((d) => d.geprueft.includes(knoten));
    if (!offen.length && !pruefen.length && !gut.length) continue;
    links.push({ knoten, ort: k.ort, ansicht: k.ansicht, verb: k.verb, zustand: offen.length ? "offen" : pruefen.length ? "pruefen" : "ok", anzahl: offen.length || pruefen.length || gut.length,
      text: offen.length ? `${offen.length} von ${l.length} offen` : pruefen.length ? `${pruefen.length} von ${l.length} nicht geprüft` : "geprüft" });
  }
  const naechste = l.filter((d) => !d.vorbei && d.stufe !== "bereit").sort((a, b) => (a.beginn ?? 9e15) - (b.beginn ?? 9e15))[0] || null;
  return { dienste: l, links, folge: naechste ? `${naechste.tag} · ${naechste.plage}: ${STUFEN[naechste.stufe].wort}. ${naechste.satz}` : "Kein kommender Dienst ist gefährdet." };
}

// ------------------------------------------------------------ Unternehmen · seit dem letzten Besuch
export const abdruck = (dienste) => Object.fromEntries(dienste.filter((d) => !d.vorbei).map((d) => [d.id, d.stufe]));
/** Ce qui a changé depuis l'empreinte gardée ; null = première visite. Un service passé entre-temps n'est pas un changement. */
export function seitBesuch(vorher, dienste) {
  if (!vorher || typeof vorher !== "object") return null;
  const jetzt = dienste.filter((d) => !d.vorbei);
  return ordnen(jetzt.filter((d) => vorher[d.id] !== d.stufe)).map((d) => ({ dienst: d, vorher: STUFEN[vorher[d.id]] ? STUFEN[vorher[d.id]].wort : "neu im Plan", jetzt: STUFEN[d.stufe].wort }));
}

// ------------------------------------------------------------ Szenarien : la question métier d'abord
export const FRAGEN = Object.freeze([
  { id: "ausfall", frage: "Was passiert, wenn jemand oder ein Fahrzeug ausfällt?", wo: "Was wäre, wenn?", weg: { frage: "wenn" }, orte: ["org.sim", "prof.einsatzleiter", "prof.fuhrpark"] },
  { id: "krise", frage: "Mehrere Störungen zugleich: was halten wir?", wo: "Störungen", weg: { innen: "rk.stoerung" }, orte: ["rk.stoerung", "org.sim"] },
  { id: "neu", frage: "Eine neue Baustelle: schaffen wir sie, und an welchem Tag?", wo: "Störungen", weg: { innen: "rk.stoerung" }, orte: ["rk.stoerung", "bs.B"] },
  { id: "ziel", frage: "Was brauchen wir, um ein Ziel zu erreichen?", wo: "Regler", weg: { innen: "zw.tuerme" }, orte: ["zw.tuerme", "org.sim"] },
  { id: "ablauf", frage: "Was löst ein Ereignis alles aus?", wo: "Was läuft?", weg: { frage: "laeuft" }, orte: ["netz", "org.haende"] },
  { id: "plan", frage: "Welcher Wochenplan ist besser?", wo: "Zwilling-Steuerung", weg: { ansicht: "zwilling_regler" }, orte: ["org.sim", "g2"] },
].map(Object.freeze));

// ------------------------------------------------------------ Organisation · les lieux qui portent chaque travail (10.3)
export const ORGANISATION = Object.freeze([
  { id: "kalender", wort: "Kalender und Fristen", ort: "ort.zeit" }, { id: "ablaeufe", wort: "Aufträge und Abläufe", ort: "netz" },
  { id: "ziele", wort: "Ziele", ort: "zw.tuerme" }, { id: "lernen", wort: "Lernen", ort: "org.gedaechtnis" },
  { id: "berichte", wort: "Berichte", ansicht: "tagesberichte_team" }, { id: "regeln", wort: "Rollen und Regeln", ansicht: "zwilling_regler" },
].map(Object.freeze));
/** Ce que chaque profil tient en ce moment : services qui l'attendent, services qu'il doit encore vérifier, sa Vertretung. */
export function organisationBild(dienste, profile, { vertretung = {}, namen = {} } = {}) {
  const offenVon = (p) => dienste.filter((d) => !d.vorbei && d.offen.some((x) => x.profil === p)).length, pruefVon = (p) => dienste.filter((d) => !d.vorbei && d.ungeprueft.some((x) => x.profil === p)).length;
  const haelt = new Set(Object.values(KNOTEN).map((k) => k.profil));
  return liste(profile).map((p) => ({ profil: p, name: namen[p] || p, traegt: haelt.has(p), offen: haelt.has(p) ? offenVon(p) : null, pruefen: haelt.has(p) ? pruefVon(p) : null, vertretung: vertretung[p] ? namen[vertretung[p]] || vertretung[p] : null }))
    .sort((a, b) => (b.offen || 0) - (a.offen || 0) || (b.pruefen || 0) - (a.pruefen || 0) || a.name.localeCompare(b.name, "de"));
}

/** 10.1 : les quatre portes existantes, et ce qu'elles portent en premier. */
export const TUEREN = Object.freeze([
  { ansicht: "cockpit", wort: "Cockpit · Lage", modus: "lage" }, { ansicht: "tagesberichte_team", wort: "Digitaler Zwilling", modus: "unternehmen" },
  { ansicht: "mein_zwilling", wort: "Mein digitaler Zwilling", modus: "platz" }, { ansicht: "zwilling_regler", wort: "Zwilling-Steuerung", modus: "organisation" },
].map(Object.freeze));
