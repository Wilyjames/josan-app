// ============================================================
//  PROJEKTIERUNG · LA FICHE D'INSTRUCTION D'UNE SCHICHT (calcul pur)
//
//  Ce que la Projektierung donne à la Schicht : le soir d'avant, la
//  Sicherungsaufsicht et les postes reçoivent UNE fiche par Schicht, tirée du
//  dossier — ce qui vaut cette nuit-là, et rien d'autre.
//
//  Rien n'est inventé : la fiche reprend le plan calculé (logic.js) et le plan
//  lu (siplaModell). Ce que le dossier ne porte pas reste un champ vide à
//  remplir à la main (Notruf, Fahrdienstleiter, Erste Hilfe) ou ressort comme
//  Hinweis (hinweisTextEinweisung.js). Aucun numéro de téléphone, aucune
//  heure, aucun signal n'est supposé.
// ============================================================
import { ZUSTAND, HINWEIS_ART, ausgabeStatus, hinweisArt, hinweisSchluessel, modellMitKorrekturen, planVon } from "./dossier.js";
import { STATUS_VOLLSTAENDIG, VOLLSTAENDIG_WORT } from "./ausgabeStatus.js";
import { geltung } from "./wochenplan.js";
import { hinweisText, hinweisBezug } from "./hinweisText.js";
import { einschaltstellenVon } from "./weichen.js";
import { EINWEISUNG_TEXT } from "./hinweisTextEinweisung.js";

/** Les mots de la fiche (document remis au chantier, en allemand). */
export const VERFAHREN_WORT = Object.freeze({
  sperrung: "Gleissperrung",
  handschalter: "Warnsystem, Einschaltung von Hand (HFE)",
  technisch: "Warnsystem, technische Einschaltung (TD)",
  absperrposten: "Absperrposten",
  feste_absperrung: "Feste Absperrung",
  benachrichtigung: "Benachrichtigung",
  sicherungsposten: "Sicherungsposten",
  posten: "Sicherungsposten",
});
export const POSTEN_WORT = Object.freeze({
  aussenposten: "Außenposten", zwischenposten: "Zwischenposten", innenposten: "Innenposten",
  ueberwachungsposten: "Überwachungsposten", handschalter: "Sicherungsposten mit Handschalter (HFE)", absperrposten: "Absperrposten",
});
/** Les rubriques que le chantier remplit à la main : la fiche n'en connaît aucune valeur. */
export const HAND_FELDER = Object.freeze([
  { id: "notruf", label: "Notruf / Notfallleitstelle" },
  { id: "fahrdienstleiter", label: "Fahrdienstleiter (Stellwerk, Rufnummer)" },
  { id: "ersteHilfe", label: "Erste Hilfe (Ersthelfer, Verbandkasten)" },
  { id: "sicherungsaufsicht", label: "Sicherungsaufsicht" },
  { id: "treffpunkt", label: "Zugang / Treffpunkt für Rettungskräfte" },
]);
/** Alertes acquittées qui ne regardent que le dossier, pas le terrain. */
const NUR_PAPIER = /^(system_|profil_|systemgrenze_|ausgabe_|parameter_|warngeber_aufstellregel|mehrere_blaetter|tabelle31_|anlage)/;
/** Le Sicherungsplan nomme-t-il un signal Ro 1, Ro 2 ou Ro 3 ? */
const RO = /\bRo\s?([123])\b/g;
const UNTERSCHRIFTEN_MIN = 10;
const UNTERSCHRIFTEN_MAX = 24;

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const km = (x) => (istZahl(x) ? x.toFixed(3).replace(".", ",") : null);
const schaltText = (ol) => (ol.schaltKmVon != null ? ` von km ${km(ol.schaltKmVon)} bis km ${km(ol.schaltKmBis)}` : "");
const schutzText = (ol) => (ol.schutzabstandM != null ? `, Schutzabstand ${String(ol.schutzabstandM).replace(".", ",")} m` : "");
const schluessel = (g) => `${g.art}${g.nr}`;
const datumText = (iso) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : null;
};
const text = (x) => (typeof x === "string" && x.trim() ? x.trim() : null);

/** Les signaux Ro 1 à Ro 3 que le plan nomme lui-même, dans l'ordre. */
function roSignale(plan, modell, blaetter) {
  const quellen = [
    plan.abschnitt3 && plan.abschnitt3.signalZeile, ...blaetter.map((b) => b.warnsignal),
    ...Object.values((modell && modell.texte) || {}),
  ].filter((x) => typeof x === "string");
  const aus = new Set();
  for (const q of quellen) for (const m of q.matchAll(RO)) aus.add(`Ro ${m[1]}`);
  return [...aus].sort();
}

/**
 * La fiche d'une Schicht.
 * @param {object} dossier  le dossier (dossier.js)
 * @param {object} plan     résultat calculé (planVon) — recalculé s'il manque
 * @param {object} modell   plan lu corrigé — refait s'il manque
 * @param {object} schicht  une Schicht de schichtenZumPlan() : { wi, bi, tag, datum, baustelle, imZeitraum } ;
 *                          `von`/`bis` (heures) sont repris s'ils existent, jamais supposés
 * @param {object} [optionen] { haus }
 * @returns {object} la fiche, avec `hinweise: [{ code, … }]`
 */
export function einweisungFuerSchicht(dossier, plan, modell, schicht, { haus, status } = {}) {
  const d = dossier || {};
  const m = modell || (d.modell ? modellMitKorrekturen(d.modell, d.korrekturen) : null);
  const p = plan || (d.modell ? planVon(d, { haus: haus || {} }) : null);
  const s = schicht || {};
  const hinweise = [];
  if (!m || !m.kopf || !p) return { fehler: "kein_sicherungsplan", hinweise: [{ code: "kein_sicherungsplan" }] };
  const kopf = m.kopf;
  const erstes = (m.abschnitte1 || [])[0] || {};
  const blaetter = p.blaetter || [];
  const weitere = p.weitere || {};

  // ── En-tête et état ────────────────────────────────────────
  const g = geltung(kopf);
  const imZeitraum = g && s.datum ? s.datum >= g.von && s.datum <= g.bis : (s.imZeitraum ?? null);
  const geprueft = d.zustand === ZUSTAND.GEPRUEFT || d.zustand === ZUSTAND.EXPORTIERT;
  // Planification terminée, tous les Hinweise traités (ausgabeStatus.js) : la fiche n'est plus un
  // Entwurf. Elle ne se dit pas « geprüft » pour autant : cela reste à la deuxième personne.
  const abgeschlossen = !geprueft && (status || ausgabeStatus(d, { haus: haus || {} })) === STATUS_VOLLSTAENDIG;
  if (!geprueft && !abgeschlossen) hinweise.push({ code: "dossier_nicht_geprueft", zustand: d.zustand || null });
  if (!s.datum) hinweise.push({ code: "schicht_ohne_datum" });
  if (imZeitraum === false) hinweise.push({ code: "schicht_ausserhalb_geltung", datum: s.datum, von: g ? g.von : null, bis: g ? g.bis : null });
  else if (imZeitraum == null && s.datum) hinweise.push({ code: "geltung_unbekannt" });
  // Le premier et le dernier jour, le plan ne vaut qu'à partir de / jusqu'à son heure.
  let grenze = null;
  if (g && imZeitraum && s.datum === g.von && g.vonZeit) grenze = { art: "ab", uhrzeit: g.vonZeit };
  if (g && imZeitraum && s.datum === g.bis && g.bisZeit) grenze = { art: "bis", uhrzeit: g.bisZeit, ...(grenze ? { abUhrzeit: grenze.uhrzeit } : {}) };
  if (grenze) hinweise.push({ code: "schicht_am_grenztag", ...grenze });
  const von = text(s.von);
  const bis = text(s.bis);
  if (!von || !bis) hinweise.push({ code: "schichtzeit_fehlt" });
  if (!text(kopf.betra)) hinweise.push({ code: "betra_fehlt" });

  const kopfzeile = {
    datum: s.datum || null, datumText: datumText(s.datum), von, bis,
    ort: text(s.baustelle) || null,
    auftragsort: erstes.ort === "freie_strecke" ? "Freie Strecke" : text(erstes.betriebsstelle),
    strecke: text(erstes.strecke), gleis: text(erstes.gleis),
    kmVon: istZahl(erstes.kmVon) ? erstes.kmVon : null, kmBis: istZahl(erstes.kmBis) ? erstes.kmBis : null,
    arbeiten: text(erstes.arbeiten),
    sicherungsplanNr: kopf.nummer || null, ausgabe: kopf.ausgabe != null ? String(kopf.ausgabe) : null,
    version: istZahl(d.version) ? d.version : null, betra: text(kopf.betra),
    gueltigVon: kopf.inKraft || null, gueltigBis: kopf.ausserKraft || null,
  };
  const zustand = {
    zustand: d.zustand || null, geprueft, abgeschlossen, imZeitraum, grenze,
    pruefer: geprueft && d.pruefer ? d.pruefer.name || null : null,
    // La fiche ne vaut comme instruction que contrôlée ET dans la validité.
    gueltig: geprueft && imZeitraum === true,
  };

  // ── Par voie ───────────────────────────────────────────────
  const blattZu = (name) => blaetter.find((b) => (b.schutzgleise || []).includes(name)) || null;
  const gleise = (m.gleise || []).map((gl, i) => {
    const id = schluessel(gl);
    const zeile = (p.tabelle31 || [])[i] || {};
    const r = (p.rechnungen || []).find((x) => x.gleis === id) || {};
    const name = gl.name || id;
    const b = blattZu(name);
    const verfahren = r.verfahren || null;
    const wort = verfahren ? VERFAHREN_WORT[verfahren] || (String(verfahren).startsWith("feste_absperrung") ? VERFAHREN_WORT.feste_absperrung : String(verfahren).startsWith("sperrung") ? VERFAHREN_WORT.sperrung : verfahren) : null;
    if (!verfahren) hinweise.push({ code: "massnahme_unbekannt", gleis: id });
    const as = r.as && istZahl(r.as.meter) ? r.as.meter : istZahl(zeile.annaeherungsstrecke) ? zeile.annaeherungsstrecke : null;
    return {
      gleis: id, art: gl.art, name,
      gesperrt: zeile.sperrung === "Ja" ? true : zeile.sperrung === "Nein" ? false : null,
      vKmh: istZahl(gl.vArbeitKmh) ? gl.vArbeitKmh : null, vZulKmh: istZahl(gl.vZulKmh) ? gl.vZulKmh : null,
      fahrten: typeof gl.fahrten === "boolean" ? gl.fahrten : null,
      massnahmeNr: gl.massnahme ?? null, verfahren, massnahme: wort,
      warnung: r.warnung === true,
      annaeherungsstreckeM: as, fristS: istZahl(r.fristS) ? r.fristS : null, raeumzeitS: istZahl(r.raeumzeitS) ? r.raeumzeitS : null,
      einschaltung: b ? b.einschaltung || null : null,
      einschaltpunkte: b ? [b.links, b.rechts].filter((x) => x && istZahl(x.beginnKm)).map((x) => ({
        seite: x === b.links ? "links" : "rechts", km: x.beginnKm, arbeitsstelleKm: x.km, annaeherungsstreckeM: x.annaeherungsstreckeM,
      })) : [],
    };
  });

  // ── Le Warnsystem ──────────────────────────────────────────
  const systemBlaetter = blaetter.filter((b) => b.blattArt === "warnsystem");
  const ro = roSignale(p, m, blaetter);
  const warnsystem = systemBlaetter.length ? {
    blaetter: systemBlaetter.map((b) => ({
      schutzgleise: b.schutzgleise || [],
      typ: b.system ? [b.system.hersteller, b.system.baureihe].filter(Boolean).join(" ") || null : null,
      profil: b.system ? b.system.id : null,
      einschaltung: b.einschaltung || null, einschaltArt: b.einschaltArt || null,
      warngeberGesamt: b.warngeber ? b.warngeber.gesamt : null, warngeberJeRichtung: b.warngeber ? b.warngeber.jeRichtung : null,
      zentrale: b.zentrale || null, warnsignal: b.warnsignal || null, pegelDbA: istZahl(b.warnsignalpegelDbA) ? b.warnsignalpegelDbA : null,
    })),
    // Le signal donné : Ro 1 à Ro 3 seulement si le plan les nomme ; sinon le mot du plan, tel quel.
    roSignale: ro,
    signalLautPlan: (p.abschnitt3 && p.abschnitt3.signalZeile) || null,
  } : null;
  if (!warnsystem && gleise.some((x) => x.warnung)) hinweise.push({ code: "warnung_ohne_warnsystem" });
  if (warnsystem) {
    if (!ro.length) hinweise.push({ code: "ro_signal_nicht_im_plan", wortlaut: warnsystem.signalLautPlan || warnsystem.blaetter[0].warnsignal || null });
    if (warnsystem.blaetter.some((b) => !b.typ)) hinweise.push({ code: "warnsystem_typ_offen" });
  }

  // ── Les postes et leurs places ─────────────────────────────
  const posten = [];
  for (const b of systemBlaetter.filter((x) => x.einschaltArt === "handschalter")) {
    for (const [seite, x] of [["links", b.links], ["rechts", b.rechts]]) {
      if (x && istZahl(x.beginnKm)) posten.push({ funktion: "handschalter", seite, km: x.beginnKm, vorschlag: false, gleis: (b.schutzgleise || []).join(" / ") });
    }
    // Chaque itinéraire par aiguilles a son poste : sans lui, l'équipe en oublierait un.
    const fahrwege = b.fahrwegPunkte || einschaltstellenVon(b, blaetter.indexOf(b), (d.optionen || {}).handschalter, { werte: (p.regelwerk || {}).werte }).punkte;
    for (const f of fahrwege) posten.push({ funktion: "handschalter", seite: f.seite, km: istZahl(f.beginnKm) ? f.beginnKm : null, vorschlag: false, gleis: f.vonNach || f.name || "" });
  }
  for (const pp of weitere.postenplaene || []) {
    const gleis = ((pp.blatt && pp.blatt.schutzgleise) || []).join(" / ");
    for (const x of pp.posten || []) posten.push({ funktion: x.funktion, seite: x.seite || null, km: istZahl(x.km) ? x.km : null, vorschlag: x.vorschlag === true, gleis });
    if (pp.anzahl && pp.anzahl.gesamt == null) hinweise.push({ code: "postenzahl_offen", gleis });
  }
  for (const a of weitere.absperrposten || []) {
    if (istZahl(a.anzahl)) posten.push({ funktion: "absperrposten", seite: null, km: null, vorschlag: false, gleis: a.name || a.gleis || "", anzahl: a.anzahl });
  }
  if (posten.some((x) => x.vorschlag)) hinweise.push({ code: "postenstandort_vorschlag" });

  // ── Feste Absperrung ───────────────────────────────────────
  const fa = [...(weitere.festeAbsperrungen || [])];
  for (const f of p.festeAbsperrungen || []) if (!fa.some((x) => x.gleis === f.gleis)) fa.push(f);
  const festeAbsperrung = fa.filter((f) => !f.fehler).map((f) => ({
    gleis: f.gleis, name: f.name || f.gleis,
    kmVon: istZahl(f.kmVon) ? f.kmVon : null, kmBis: istZahl(f.kmBis) ? f.kmBis : null, laengeM: istZahl(f.laengeM) ? f.laengeM : null,
    abstandM: istZahl(f.abstandIstM) ? f.abstandIstM : istZahl(f.abstandRegelM) ? f.abstandRegelM : null,
    oeffnungen: Array.isArray(f.oeffnungen) ? f.oeffnungen.length : 0,
  }));

  // ── Comportement à l'avertissement ─────────────────────────
  const raum = text(m.texte && m.texte["2.10"]) || text(p.abschnitt3 && p.abschnitt3["3.4"]);
  const mitWarnung = gleise.some((x) => x.warnung);
  if (mitWarnung && !raum) hinweise.push({ code: "sicherheitsraum_fehlt" });
  const raeumzeiten = gleise.map((x) => x.raeumzeitS).filter(istZahl);
  const verhalten = {
    raeumen: mitWarnung,
    sicherheitsraum: raum, // le côté de dégagement = le Sicherheitsraum du plan (2.10), mot pour mot
    raeumzeitS: raeumzeiten.length ? Math.max(...raeumzeiten) : null,
    gleisquerung: text(m.texte && m.texte["2.11"]),
  };

  // ── Oberleitung, Tunnel ────────────────────────────────────
  const ol = weitere.oberleitung && !weitere.oberleitung.fehler ? weitere.oberleitung : null;
  const oberleitung = ol ? {
    ausgeschaltet: ol.ausgeschaltet === true,
    schaltKmVon: istZahl(ol.schaltKmVon) ? ol.schaltKmVon : null, schaltKmBis: istZahl(ol.schaltKmBis) ? ol.schaltKmBis : null,
    // Le nombre de terres : les lieux saisis, sinon le nombre saisi ; sans l'un ni l'autre, inconnu (jamais « 0 »).
    erdungen: Array.isArray(ol.erdungen) && ol.erdungen.length ? ol.erdungen.length : istZahl(ol.erdungsgarniturenAnzahl) && ol.erdungsgarniturenAnzahl > 0 ? ol.erdungsgarniturenAnzahl : null, signale: Array.isArray(ol.signale) ? ol.signale.length : 0,
    schutzabstandM: istZahl(ol.schutzabstandM) ? ol.schutzabstandM : null,
  } : null;
  const tu = weitere.tunnel && weitere.tunnel.betroffen ? weitere.tunnel : null;
  const tunnel = tu ? { kmVon: tu.kmVon, kmBis: tu.kmBis, nischen: tu.nischen ?? null, arbeitsunterbrechung: tu.arbeitsunterbrechung === true } : null;

  // ── Les Hinweise acquittés qui concernent le terrain ───────
  const quittiert = d.quittiert || {};
  const gesehen = new Set();
  const quittierteHinweise = [];
  for (const h of p.hinweise || []) {
    const k = hinweisSchluessel(h);
    const q = quittiert[k];
    if (!q || gesehen.has(k) || hinweisArt(h.code) !== HINWEIS_ART.ZU_QUITTIEREN || NUR_PAPIER.test(h.code)) continue;
    gesehen.add(k);
    quittierteHinweise.push({ code: h.code, schluessel: k, bezug: hinweisBezug(h), text: hinweisText(h), bemerkung: text(q.bemerkung) });
  }

  // ── À la main, et la liste de présence ─────────────────────
  const handfelder = HAND_FELDER.map((f) => ({ ...f, wert: "" }));
  const koepfe = (istZahl(weitere.versicherte) ? weitere.versicherte : 0) + posten.reduce((n, x) => n + (x.anzahl || 1), 0) + 2;
  const zeilen = Math.min(UNTERSCHRIFTEN_MAX, Math.max(UNTERSCHRIFTEN_MIN, koepfe));
  const unterweisung = { zeilen: Array.from({ length: zeilen }, (_, i) => ({ nr: i + 1, name: "", funktion: "", unterschrift: "" })) };

  return { kopf: kopfzeile, zustand, gleise, warnsystem, posten, festeAbsperrung, verhalten, oberleitung, tunnel, quittierteHinweise, handfelder, unterweisung, hinweise };
}

/** Les fiches de plusieurs Schichten, dans l'ordre des dates. */
export function einweisungenFuerSchichten(dossier, plan, modell, schichten, optionen) {
  // L'état de sortie se calcule une fois pour toutes les fiches, pas une fois par Schicht.
  const mit = { ...(optionen || {}), status: (optionen && optionen.status) || (dossier ? ausgabeStatus(dossier, { haus: (optionen && optionen.haus) || {} }) : undefined) };
  return [...(schichten || [])].sort((a, b) => String(a.datum || "").localeCompare(String(b.datum || "")))
    .map((s) => einweisungFuerSchicht(dossier, plan, modell, s, mit));
}

const hinweisSatz = (h) => {
  const t = EINWEISUNG_TEXT[h.code];
  return typeof t === "function" ? t(h) : t || h.code;
};
const WARN_CODES = new Set(["dossier_nicht_geprueft", "schicht_ausserhalb_geltung", "geltung_unbekannt", "schicht_ohne_datum", "warnung_ohne_warnsystem", "sicherheitsraum_fehlt"]);
const zeit = (z) => (z && z.datum ? `${z.datum}${z.uhrzeit ? ` ${z.uhrzeit} Uhr` : ""}` : "—");

/**
 * La fiche mise en blocs de texte : la MÊME suite sert l'aperçu à l'écran et
 * le PDF, pour que l'un ne dise jamais autre chose que l'autre.
 * @returns {Array<{id, titel, warn?: boolean, zeilen: Array<{label?, wert, fett?, leer?}>}>}
 */
export function einweisungBloecke(e) {
  if (!e || e.fehler) return [];
  const k = e.kopf;
  const bloecke = [];
  const warnungen = e.hinweise.filter((h) => WARN_CODES.has(h.code));
  if (warnungen.length) bloecke.push({ id: "achtung", titel: "ACHTUNG", warn: true, zeilen: warnungen.map((h) => ({ wert: hinweisSatz(h), fett: true })) });

  bloecke.push({ id: "kopf", titel: "Schicht", zeilen: [
    { label: "Datum", wert: k.datumText || "—" },
    { label: "Schichtzeit", wert: k.von && k.bis ? `${k.von} – ${k.bis} Uhr` : "", leer: !(k.von && k.bis) },
    { label: "Ort", wert: [k.ort, k.auftragsort].filter(Boolean).join(" · ") || "—" },
    { label: "Strecke / Gleis", wert: [k.strecke, k.gleis].filter(Boolean).join(" · ") || "—" },
    { label: "Arbeitsstelle", wert: k.kmVon != null && k.kmBis != null ? `km ${km(k.kmVon)} bis km ${km(k.kmBis)}` : "—" },
    { label: "Arbeiten", wert: k.arbeiten || "—" },
    { label: "Sicherungsplan", wert: `${k.sicherungsplanNr || "—"}${k.version != null ? ` · Projektierung Version ${k.version}` : ""}${k.ausgabe ? ` · Ausgabe ${k.ausgabe}` : ""}` },
    { label: "Gültig", wert: `${zeit(k.gueltigVon)} bis ${zeit(k.gueltigBis)}` },
    { label: "Betra", wert: k.betra || "", leer: !k.betra },
    { label: "Stand der Projektierung", wert: e.zustand.geprueft ? `geprüft${e.zustand.pruefer ? ` (${e.zustand.pruefer})` : ""}` : e.zustand.abgeschlossen ? VOLLSTAENDIG_WORT : "NICHT GEPRÜFT", fett: !e.zustand.geprueft && !e.zustand.abgeschlossen },
  ] });

  bloecke.push({ id: "gleise", titel: "Gleise", zeilen: e.gleise.flatMap((g) => {
    const zustandWort = g.gesperrt === true ? "GESPERRT" : g.gesperrt === false ? "BEFAHREN" : "Sperrung ungeklärt";
    const erste = { label: g.art === "agl" ? "Arbeitsgleis" : "Nachbargleis", wert: `${g.name} — ${zustandWort}${g.gesperrt === false && g.vKmh != null ? `, ${g.vKmh} km/h` : ""}`, fett: true };
    const mehr = [{ label: "Sicherung", wert: g.massnahme || "—" }];
    if (g.annaeherungsstreckeM != null) mehr.push({ label: "Annäherungsstrecke", wert: `${g.annaeherungsstreckeM} m${g.fristS != null ? ` (Sicherheitsfrist ${g.fristS} s)` : ""}` });
    if (g.einschaltpunkte.length) mehr.push({ label: "Einschaltpunkte", wert: `${g.einschaltpunkte.map((p) => `${p.seite} km ${km(p.km)}`).join(" · ")}${g.einschaltung ? ` (${g.einschaltung})` : ""}` });
    return [erste, ...mehr];
  }) });

  if (e.warnsystem) {
    const zeilen = e.warnsystem.blaetter.flatMap((b) => [
      { label: "Für Gleis", wert: b.schutzgleise.join(" / ") || "—" },
      { label: "System", wert: b.typ || "", leer: !b.typ },
      { label: "Einschaltung", wert: b.einschaltung || "—" },
      { label: "Warngeber", wert: b.warngeberGesamt != null ? `${b.warngeberGesamt} (je Richtung ${b.warngeberJeRichtung})` : "—" },
      { label: "Zentrale", wert: b.zentrale || "—" },
    ]);
    zeilen.push(e.warnsystem.roSignale.length
      ? { label: "Warnsignal", wert: e.warnsystem.roSignale.join(", "), fett: true }
      : { label: "Warnsignal laut Plan", wert: [e.warnsystem.signalLautPlan, e.warnsystem.blaetter[0].warnsignal].filter(Boolean).join(" / ") || "—", fett: true });
    bloecke.push({ id: "warnsystem", titel: "Warnsystem", zeilen });
  } else bloecke.push({ id: "warnsystem", titel: "Warnsystem", zeilen: [{ wert: "Kein Warnsystem projektiert." }] });

  bloecke.push({ id: "posten", titel: "Posten und Standorte", zeilen: e.posten.length
    ? e.posten.map((p) => ({
      label: `${p.anzahl ? `${p.anzahl} × ` : ""}${POSTEN_WORT[p.funktion] || p.funktion}`,
      wert: [p.seite, p.km != null ? `km ${km(p.km)}` : null, p.vorschlag ? "Vorschlag, Standort legt die Sicherungsaufsicht fest" : null, p.gleis].filter(Boolean).join(" · ") || "—",
    }))
    : [{ wert: "Keine Posten projektiert." }] });

  if (e.festeAbsperrung.length) bloecke.push({ id: "fa", titel: "Feste Absperrung", zeilen: e.festeAbsperrung.map((f) => ({
    label: f.name,
    wert: [f.kmVon != null && f.kmBis != null ? `km ${km(f.kmVon)} bis km ${km(f.kmBis)}` : null, f.abstandM != null ? `Abstand zur Gleismitte ${String(f.abstandM).replace(".", ",")} m` : null,
      f.oeffnungen ? `${f.oeffnungen} Öffnung(en), zusätzlich gesichert` : null].filter(Boolean).join(" · ") || "—",
  })) });

  const v = e.verhalten;
  bloecke.push({ id: "verhalten", titel: "Verhalten bei Warnung", zeilen: v.raeumen ? [
    { wert: "Bei Warnsignal: Arbeit einstellen, Gleis sofort räumen, Sicherheitsraum aufsuchen.", fett: true },
    { label: "Sicherheitsraum (Räumseite)", wert: v.sicherheitsraum || "", leer: !v.sicherheitsraum, fett: true },
    ...(v.raeumzeitS != null ? [{ label: "Räumzeit", wert: `${v.raeumzeitS} s` }] : []),
    ...(v.gleisquerung ? [{ label: "Überqueren der Gleise", wert: v.gleisquerung }] : []),
  ] : [
    { wert: "Für diese Schicht ist keine Warnung vor Fahrten projektiert." },
    ...(v.sicherheitsraum ? [{ label: "Sicherheitsraum", wert: v.sicherheitsraum }] : []),
    ...(v.gleisquerung ? [{ label: "Überqueren der Gleise", wert: v.gleisquerung }] : []),
  ] });

  if (e.oberleitung) bloecke.push({ id: "oberleitung", titel: "Oberleitung", zeilen: [e.oberleitung.ausgeschaltet
    // « geerdet » ne s'écrit que si une terre est projetée : sinon la fiche dit que la mise à la terre reste à clarifier.
    ? e.oberleitung.erdungen != null ? { wert: `Ausgeschaltet und geerdet${schaltText(e.oberleitung)}, Bahnerdungen: ${e.oberleitung.erdungen}.` }
      : { wert: `Ausschaltung projektiert${schaltText(e.oberleitung)}. BAHNERDUNG NICHT ANGEGEBEN: Oberleitung gilt als unter Spannung${schutzText(e.oberleitung)}, bis die Erdung bestätigt ist.`, fett: true }
    : { wert: `Oberleitung steht UNTER SPANNUNG${schutzText(e.oberleitung)}.`, fett: true }] });
  if (e.tunnel) bloecke.push({ id: "tunnel", titel: "Tunnel", zeilen: [{
    wert: `Tunnel von km ${km(e.tunnel.kmVon)} bis km ${km(e.tunnel.kmBis)}${e.tunnel.nischen === false ? ", ohne Nischen" : ""}${e.tunnel.arbeitsunterbrechung ? " — Arbeitsunterbrechung bei Fahrten" : ""}.`,
  }] });

  if (e.quittierteHinweise.length) bloecke.push({ id: "hinweise", titel: "Hinweise aus der Projektierung", zeilen: e.quittierteHinweise.map((h) => ({
    label: h.bezug || undefined, wert: `${h.text}${h.bemerkung ? ` — ${h.bemerkung}` : ""}`,
  })) });
  const offen = e.hinweise.filter((h) => !WARN_CODES.has(h.code));
  if (offen.length) bloecke.push({ id: "offen", titel: "Vor Schichtbeginn klären", zeilen: offen.map((h) => ({ wert: hinweisSatz(h) })) });

  bloecke.push({ id: "hand", titel: "Vor Ort einzutragen", zeilen: e.handfelder.map((f) => ({ label: f.label, wert: "", leer: true })) });
  return bloecke;
}
