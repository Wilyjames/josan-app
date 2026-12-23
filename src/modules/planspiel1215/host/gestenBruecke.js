// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — le pont entre « Einstellen » de la ville et les gestes EXISTANTS (lot H2, gesten/).
//  Une clé de la ville + une valeur → l'entrée du geste. Probe : rien n'est écrit. Ja : le geste de l'app, avec ses droits.
//  Seuls Geschäftsführung et Administrator règlent, ET seulement avec le droit lu chez le serveur (gesten/rechte.js).
//  Une clé sans geste : la ville ne propose que l'essai (rien n'est enregistré). Lohn, Machbarkeit, Lexoffice : gris.
// ============================================================
import { planspielRechteAn } from "../../../lib/planspielRechtPult1223.js";
import { geste as gesteVon, zuordnen } from "../gesten/index.js";
import { lesungAus, zeileVon } from "../gesten/autonomie.js";
import { STUFEN } from "../../zwillingRegler/etape7/stand.js";
import { abgeleitetJeBahnhof, alleListe, bedingungZiel, QUELLE_TEXT } from "../gesten/soll.js";
import { q1SollOptionen } from "../../zwillingRegler/q1Konzept/rechnen.js"; import { einFensterAn } from "../../../lib/einFenster1222.js"; import { berlinTag } from "../../../lib/dates.js";

/** Pur : (clé de la ville, valeur) → { id, eingabe } ou null (pas de geste pour cette clé). */
export function eingabeAus(k, v, quellen = {}) {
  const key = String(k || "");
  let m;
  if (key === "soll.gesamt" || (m = /^soll\.glied\.([2-57])$/.exec(key))) {   // jamais Glied 6 (paie), ni Glied 1 (contrat)
    const n = Number(v);
    return { id: "soll", eingabe: { ziel: m ? `glied:${m[1]}` : "gesamt", geste: "ersetzen", wert: Number.isFinite(n) ? Math.round(n * 10) / 1000 : null, abgeleitet: null } };
  }
  if (bedingungZiel(key)) return { id: "soll", eingabe: { ziel: bedingungZiel(key), geste: "ersetzen", wert: v == null || v === "" ? null : Number(v), abgeleitet: null } };   // C2-PLAN-REGLER 22.12. (fix:soll_bedingung_1222)
  // PLANSPIEL A2 17.12. (clé planspiel:soll_gesten_1217) : bestätigen / zurück / alle — la valeur exacte vient de la règle du
  //  Leitstand sur les lignes lues (comme « Übernehmen » du Leitstand), jamais du chiffre arrondi affiché
  if ((m = /^soll\.bestaetigen\.glied\.([2-57])$/.exec(key))) {
    const x = abgeleitetJeBahnhof(sollQuellen(quellen)).find((b) => b.nr === Number(m[1])) || null;
    return { id: "soll", eingabe: { ziel: `glied:${m[1]}`, geste: "bestaetigen", wert: x ? x.wert : null, abgeleitet: x ? { wert: x.wert, quelle: x.quelle } : null } };
  }
  if ((m = /^soll\.zurueck\.glied\.([2-57])$/.exec(key))) return { id: "soll", eingabe: { ziel: `glied:${m[1]}`, geste: "zuruecksetzen", wert: null } };
  if (key === "soll.alle_bestaetigen") return { id: "soll", eingabe: { ziel: "alle", geste: "bestaetigen", liste: alleListe(sollQuellen(quellen)) } };
  if (key === "selbst.global") return { id: "selbst", eingabe: { stufe: v == null ? null : Number(v) } };
  if ((m = /^selbst\.bereich\.([a-z_]+)$/.exec(key))) return { id: "selbst", eingabe: { stufe: v == null || v === "" ? null : Number(v), bereich: m[1] } };
  if ((m = /^frist\.(objektiv|schritt|relance|vorwarnung|veraltet)\.(.+)$/.exec(key))) {
    const liste = quellen.regler && Array.isArray(quellen.regler.fristen) ? quellen.regler.fristen : [];
    const da = liste.find((f) => f && f.art === m[1] && f.element === m[2] && (f.portee || "firma") === "firma");
    return { id: "fristen", eingabe: { art: m[1], element: m[2], portee: "firma", wert: v == null ? null : Number(v), einheit: (da && da.einheit) || "werktage" } };
  }
  if ((m = /^profil\.([a-z]+)\.vertretung$/.exec(key))) return { id: "vertretung", eingabe: { profil: m[1], vertretung: v || null } };
  if ((m = /^autonomie\.([A-Za-z0-9_:.-]{1,120})$/.exec(key))) return { id: "autonomie", eingabe: { id: m[1], stufe: v == null || v === "" ? null : Number(v) } };
  return null;
}

/** Ce dont la Probe de chaque geste a besoin, pris dans les lectures déjà faites. */
function probeQuellen(id, q) {
  if (id === "soll") return { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [] };
  if (id === "selbst") return { lesen: q.selbst || null };
  if (id === "fristen") return { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] };
  if (id === "vertretung") return { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] };
  if (id === "autonomie") return { lesen: q.autonomie || null };
  return {};
}
/** La lecture que le « Ja » du geste reçoit (Selbstständigkeit : zwilling_selbststaendigkeit_lesen ; ligne : zwilling_autonomie_lesen). */
const jaLesen = (id, q) => (id === "autonomie" ? q.autonomie || null : q.selbst || null);

const ok = (r) => !!r && !r.fehler;
// Décision REPRISE/Chefin du 15.12. : tout ce qui touche la paie reste GRIS ici (Soll Lohn, Frist vorschuss_2t, Vertretung et
// Träger de la paie), même si l'app permet à la Leitung de les régler ailleurs.
const LOHN_RE = /lohn|paie|vorschuss|soll\.glied\.6$/i;

/**
 * Le pont donné à la ville (window.PL_APP.einstellen).
 *  art(k)   → "geste" | "grau" | null
 *  darf(k)  → vrai si ce profil peut enregistrer cette clé dans l'app
 *  probe(k, v) → { ok, satz } (rien n'est écrit)
 *  ja(k, v)    → Promise<{ ok, satz }> (le geste de l'app ; ensuite l'hôte relit)
 */
export function einstellenBauen({ profil, quellen = {}, rechte = {}, nachher = null, gesten = gesteVon, zuordnenFn = zuordnen } = {}) {
  const q = quellen || {};
  const fuer = (k, v) => { if (LOHN_RE.test(String(k || ""))) return null; const z = zuordnenFn(k); if (!z || z.grau) return null; const e = eingabeAus(k, v, q); if (!e) return null; const g = gesten(e.id); return g ? { g, e } : null; };
  return {
    art(k) { if (LOHN_RE.test(String(k || ""))) return "grau"; const z = zuordnenFn(k); if (z && z.grau) return "grau"; return fuer(k, null) ? "geste" : null; },
    darf(k) { const f = fuer(k, null); return !!f && f.g.darf(profil, rechte) === true; },
    probe(k, v) {
      const f = fuer(k, v); if (!f) return { ok: false, satz: "" };
      try { const r = f.g.probe(f.e.eingabe, probeQuellen(f.e.id, q)); return { ok: !!(r && r.ok), satz: (r && (r.satz || r.nein)) || "" }; } catch { return { ok: false, satz: "Probe nicht möglich." }; }
    },
    async ja(k, v) {
      const f = fuer(k, v); if (!f) return { ok: false, satz: "Das wird in der App eingestellt." };
      let r = null;
      try { r = await f.g.ja(f.e.eingabe, { profil, rechte, lesen: jaLesen(f.e.id, q) }); } catch { r = { fehler: true }; }
      if (!ok(r)) { let t = ""; try { t = f.g.neinText(r); } catch { t = ""; } return { ok: false, satz: t || "Nicht gespeichert — bitte erneut versuchen." }; }
      try { if (nachher) await nachher(); } catch { /* la relecture peut échouer : le geste, lui, est fait */ }
      return { ok: true, satz: "In der App gespeichert." };
    },
  };
}

// ---------- REPRISE 16.12. (Chefin) : « Wie selbstständig bei diesem Signal » sur la fiche d'un signal ou d'une ligne ----------
export const AUTONOMIE_NAME = Object.freeze({ signal: "Wie selbstständig bei diesem Signal", zeile: "Wie selbstständig bei dieser Zeile" });
// une ligne de paie : clé qui porte « lohn » → grise partout (LOHN_RE ici et dans einstellen/steuerung.js), jamais réglée
const lohnZeile = (z) => !!z && (z.m === "lohn" || z.d === "lohn" || (Array.isArray(z.v) && z.v[0] === "lohn"));

/**
 * Pur : la ligne « Einstellen » (forme longue de einstellungen-*.json) du niveau d'autonomie d'une ligne du catalogue.
 * heute = la Stufe lue (zwilling_autonomie_lesen) ; au-dessus de la Grenze lue et Stufe 5 : Schloss. Pas lue : « nicht gelesen ».
 * Lue mais sans cette ligne : null (rien à régler). Lohn : clé « autonomie.lohn.<id> » → grise.
 */
export function autonomieEinstellung(katalogId, autonomie = null, { art = "signal", lohn = false } = {}) {
  const id = String(katalogId || "");
  if (!/^[A-Za-z0-9_:.-]{1,120}$/.test(id)) return null;
  const l = lesungAus(autonomie);
  const z = l ? zeileVon(l, id) : null;
  if (l && !z) return null;
  const grenze = z && typeof z.grenze === "number" ? z.grenze : null;
  const paie = lohn || lohnZeile(z) || /lohn/i.test(id);
  const start = z ? Math.min(z.art === "aktion" ? 2 : 1, grenze ?? 4) : null;   // le départ du serveur (zwilling_autonomie_stufe)
  return {
    key: paie ? `autonomie.lohn.${id}` : `autonomie.${id}`,
    name: AUTONOMIE_NAME[art] || AUTONOMIE_NAME.signal,
    art: "stufe",
    einheit: null,
    start,
    heute: z && typeof z.stufe === "number" ? z.stufe : null,
    optionen: STUFEN.map((s) => ({ w: s.n, n: s.name, zu: s.n === 5 || (grenze != null && s.n > grenze) })),
    regeln: [grenze != null ? `Höchstens Stufe ${grenze} für diese Zeile.` : "Die Grenze dieser Zeile: nicht gelesen.", "Über Stufe 2 erst mit gemessenem Verlauf. Stufe 5 gibt es noch nicht."],
    fenster: "",
  };
}

/** La Stufe lue d'une clé « autonomie.<id> » (null : pas lue). */
export function autonomieWert(key, autonomie) {
  const m = /^autonomie\.(?!lohn\.)([A-Za-z0-9_:.-]{1,120})$/.exec(String(key || ""));
  if (!m) return undefined;
  const z = zeileVon(autonomie, m[1]);
  return z && typeof z.stufe === "number" ? z.stufe : null;
}

/**
 * Les lignes que l'app ajoute à l'onglet « Einstellen » d'un élément de la ville :
 *  · « sig.<regel> » : la ligne du catalogue lue par le lecteur des signaux (O2, `katalogZeile`) ;
 *  · « kat.<katalogId> » : la fiche d'une ligne du catalogue.
 * Tout le reste : [] (la ville d'hier).
 */
export function einstellenZusatz(elementId, { lesen = null, autonomie = null, lohn = false } = {}) {
  const e = String(elementId || "");
  let m;
  if ((m = /^sig\.(.+)$/.exec(e))) {
    const s = lesen && lesen.signale && Array.isArray(lesen.signale.eintraege) ? lesen.signale.eintraege.find((x) => x && x.art === "signal" && x.id === m[1]) : null;
    if (!s || !s.katalogZeile) return [];
    const z = autonomieEinstellung(s.katalogZeile, autonomie, { art: "signal", lohn: lohn || /lohn|monat_nicht_abschliessbar/.test(m[1]) });
    return z ? [z] : [];
  }
  if ((m = /^kat\.([A-Za-z0-9_:.-]{1,120})$/.exec(e))) {
    const z = autonomieEinstellung(m[1], autonomie, { art: "zeile", lohn });
    return z ? [z] : [];
  }
  return [];
}

// ---------- PLANSPIEL A2 17.12. (Chefin) : le Soll d'un Bahnhof dans la ville — bestätigen / zurück / alle ----------
//  Clé planspiel:soll_gesten_1217 (lue dans la carte read_from déjà lue, aucune lecture de plus). AUS : [] partout, la ville d'hier.
//  « Ersetzen » existe déjà (soll.glied.N, −/+). Ici : « Abgeleiteten Wert bestätigen » tant que le Soll n'est pas de la Leitung,
//  « Abgeleiteten Wert nehmen » quand il l'est (comme le Leitstand), et « Alle abgeleiteten Sollwerte bestätigen ».
//  Le setter est celui du Leitstand (gesten/soll.js → zwilling_leitstand_soll_setzen → zwilling_soll_setzen) : le serveur juge
//  (Leitung 42501, Bahnhof non mesuré 23514). Jamais Bahnhof 1 (contrat), jamais Bahnhof 6 (Freigabe, proche de la paie).
export const SOLL_GESTEN_SCHALTER = "planspiel:soll_gesten_1217";
export const sollGestenAn = (karte) => { try { return !!karte && typeof karte === "object" && karte[SOLL_GESTEN_SCHALTER] === "an"; } catch { return false; } };

/** PLAN 1222 (fix:ein_fenster_1222) : les rangs 2 (contrat) et 3 (échéances) du Soll, comme au Leitstand ; clé AUS : rien. */
const rang23 = (d) => { if (!d || !einFensterAn()) return {}; try { return { optionen: q1SollOptionen(d, berlinTag(new Date())) }; } catch { return {}; } };
/** Les lectures dont la règle du Leitstand a besoin, prises dans les lectures déjà faites (zwilling_soll_lesen, zwilling_kette_woche_lesen). */
export function sollQuellen(q = {}) {
  const d = q && q.leitstand ? q.leitstand : null;
  const h = d && d.historie ? d.historie : null;
  return { soll: q && q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [], historie: h && Array.isArray(h.zeilen) ? h.zeilen : [], montagHeute: h && h.montag_heute ? h.montag_heute : null, ...rang23(d) };
}

const pzt = (x) => `${String(Math.round(Number(x) * 1000) / 10).replace(".", ",")} %`;

/** Les valeurs « heute » des lignes A2 (texte lisible) ; undefined pour toute autre clé. */
export function sollGestenWert(key, q = {}) {
  const k = String(key || "");
  let m;
  if (!/^soll\.(bestaetigen|zurueck)\.glied\.[2-57]$/.test(k) && k !== "soll.alle_bestaetigen") return undefined;
  const b = abgeleitetJeBahnhof(sollQuellen(q));
  if ((m = /\.glied\.([2-57])$/.exec(k))) {
    const x = b.find((y) => y.nr === Number(m[1]));
    return x ? `${pzt(x.wert)} · ${QUELLE_TEXT[x.quelle] || "nicht gelesen"}${x.messbar === true ? "" : " · nicht gemessen"}` : null;
  }
  const n = alleListe(sollQuellen(q)).length;
  return n ? `${n} abgeleitet, noch nicht bestätigt` : "nichts offen";
}

/**
 * Pur : les lignes « Einstellen » A2 d'un élément de la ville (forme longue de einstellungen-*.json).
 * Un élément porte des Bahnhöfe s'il a une ligne soll.glied.N (N = 2, 3, 4, 5, 7) ; « alle » va avec soll.glied.* et soll.gesamt.
 */
export function sollZusatz(element, q = {}, { an = false } = {}) {
  if (!an || !element || !Array.isArray(element.einstellungen)) return [];
  const keys = element.einstellungen.map((e) => String((e && (e.key ?? e.k)) || ""));
  const nrs = [...new Set(keys.map((k) => /^soll\.glied\.([2-57])$/.exec(k)).filter(Boolean).map((m) => Number(m[1])))].sort((a, b) => a - b);
  const mitAlle = nrs.length > 0 || keys.includes("soll.gesamt");
  if (!mitAlle) return [];
  const b = new Map(abgeleitetJeBahnhof(sollQuellen(q)).map((x) => [x.nr, x]));
  const aus = [];
  for (const nr of nrs) {
    const x = b.get(nr);
    if (!x) continue;
    if (x.quelle === "leitung") {
      aus.push({ key: `soll.zurueck.glied.${nr}`, name: `Bahnhof ${nr} · Abgeleiteten Wert nehmen`, art: "wahl", einheit: null, start: null,
        optionen: [{ w: "zurueck", n: "Wert der Leitung ausschalten", zu: false }],
        regeln: ["Der Wert der Leitung wird ausgeschaltet; danach gilt wieder der abgeleitete Wert.", "Das geht immer, auch wenn der Bahnhof nicht gemessen wird."], fenster: "" });
    } else {
      const zu = x.messbar !== true;
      aus.push({ key: `soll.bestaetigen.glied.${nr}`, name: `Bahnhof ${nr} · Abgeleiteten Wert bestätigen`, art: "wahl", einheit: null, start: null,
        optionen: [{ w: Math.round(x.wert * 1000) / 10, n: `${pzt(x.wert)} übernehmen`, zu }],
        regeln: ["Der abgeleitete Wert gilt danach als Wert der Leitung (wie „Übernehmen“ im Leitstand).",
          zu ? "Dieser Bahnhof wird noch nicht gemessen: der Server nimmt es nicht an." : "Der Server prüft, ob der Bahnhof in den letzten 5 Wochen gemessen wurde."], fenster: "" });
    }
  }
  const liste = alleListe(sollQuellen(q));
  aus.push({ key: "soll.alle_bestaetigen", name: "Alle abgeleiteten Sollwerte bestätigen", art: "wahl", einheit: null, start: null,
    optionen: [{ w: "alle", n: liste.length ? `${liste.length} ${liste.length === 1 ? "Bahnhof" : "Bahnhöfe"} übernehmen` : "Nichts zu bestätigen", zu: !liste.length }],
    regeln: ["Jeder gemessene Bahnhof, dessen Wert nicht von der Leitung kommt, wird einzeln übernommen — genau wie „Übernehmen“ im Leitstand.",
      "Bahnhof 1 (Vertrag) und Bahnhof 6 (Freigabe) nie. Beim ersten Nein des Servers hört es auf."], fenster: "" });
  return aus;
}

// ---------- PLANSPIEL A3 17.12. (Chefin) : l'Autopilot par domaine et la Netz-Stufe 0–3 d'un signal, depuis la ville ----------
//  Clé planspiel:autopilot_netz_1217 (carte read_from déjà lue). AUS : [] partout, aucune lecture de plus, la ville d'hier.
//  · Autopilot : le niveau d'un domaine EST la Selbstständigkeit de son Bereich (serveur autopilot_stufe → zwilling_selbst_wert,
//    20261214120200) ; lu par autopilot_stufen_lesen (Leitung seulement, clé AN seulement), réglé par le geste « selbst »
//    existant (zwilling_selbststaendigkeit_setzen, Geschäftsführung seule). Geld (Lexoffice) : jamais ici (décision de la Chefin).
//  · Netz : la Stufe 0–3 d'un signal (ligne « signal|<regel>|alle » de netz_motor_einstellungen), par le geste « netz »
//    existant : Grund → Simulieren → Übernehmen (netz_steuerung_simulation_melden puis netz_steuerung_anwenden). Plafond du
//    serveur (Schutz : 1 ; Lohn : 0) repris de steuerungElemente ; seuls les signaux que le Netz connaît ont une ligne.
import { steuerungElemente, STUFE_TEXT as NETZ_STUFE_TEXT } from "../../tagesbericht/netzSteuerung.js";
import { SELBST_BEREICHE, SELBST_STUFEN } from "../../zwillingRegler/selbst/selbst.js";

export const AUTOPILOT_NETZ_SCHALTER = "planspiel:autopilot_netz_1217";
export const autopilotNetzAn = (karte) => { try { return !!karte && typeof karte === "object" && karte[AUTOPILOT_NETZ_SCHALTER] === "an"; } catch { return false; } };
// domaine des fenêtres → Bereich de la Selbstständigkeit (public.autopilot_bereich) ; sans geld
export const AUTOPILOT_BEREICH = Object.freeze({ netz: "ablaeufe", plan: "planung", terrain: "terrain", ln: "leistung", res: "ressourcen", verw: "konformitaet", komm: "kommunikation" });
const AUTOPILOT_NAME = Object.freeze({ netz: "Netz", plan: "Planung", terrain: "Terrain", ln: "LN", res: "Ressourcen", verw: "Verwaltung", komm: "Kommunikation" });
const AP_RE = /^autopilot\.stufe\.(netz|plan|terrain|ln|res|verw|komm)$/;
const NETZ_RE = /^netz\.signal\.([A-Za-z0-9_:.#-]{1,120})$/;

/** La saisie d'une ligne A3 (null pour toute autre clé). */
export function a3Eingabe(key, v, { grund = "" } = {}) {
  const k = String(key || "");
  let m;
  if ((m = AP_RE.exec(k))) return { id: "selbst", eingabe: { stufe: v == null || v === "" ? null : Number(v), bereich: AUTOPILOT_BEREICH[m[1]] } };
  if ((m = NETZ_RE.exec(k))) {
    const st = v == null || v === "" ? null : Number(v);
    return { id: "netz", eingabe: { entwurf: { werte: {}, stufen: Number.isInteger(st) ? { [`signal|${m[1]}|alle`]: st } : {} }, grund: String(grund || "") } };
  }
  return null;
}

/** La valeur « heute » d'une ligne A3 ; undefined pour toute autre clé. stufen = autopilot_stufen_lesen ({} : Autopilot aus). */
export function a3Wert(key, { stufen = null, verlauf = null } = {}) {
  const k = String(key || "");
  let m;
  if ((m = AP_RE.exec(k))) {
    if (!stufen || typeof stufen !== "object" || stufen.fehler) return null;
    if (!Object.keys(stufen).length) return "Autopilot aus";
    return Number.isInteger(stufen[m[1]]) ? stufen[m[1]] : null;
  }
  if ((m = NETZ_RE.exec(k))) {
    const s = netzSignal(verlauf, m[1]);
    return s ? (Number.isInteger(s.stufe) ? s.stufe : "Standard") : null;
  }
  return undefined;
}

function netzSignal(verlauf, regel) {
  if (!verlauf || typeof verlauf !== "object" || verlauf.fehler) return null;
  try { return steuerungElemente({ verlauf }).signale.find((s) => s.element === regel) || null; } catch { return null; }
}

/** Les lignes « Autopilot · <Domaine> · Stufe » d'un élément qui porte autopilot.meister ou autopilot.domaene.<d>. */
export function autopilotZusatz(element, { stufen = null, an = false } = {}) {
  if (!an || !element || !Array.isArray(element.einstellungen)) return [];
  const keys = element.einstellungen.map((e) => String((e && (e.key ?? e.k)) || ""));
  const ds = keys.includes("autopilot.meister") ? Object.keys(AUTOPILOT_BEREICH)
    : keys.map((k) => /^autopilot\.domaene\.([a-z]+)$/.exec(k)).filter((m) => m && AUTOPILOT_BEREICH[m[1]]).map((m) => m[1]);
  return [...new Set(ds)].map((d) => ({
    key: `autopilot.stufe.${d}`, name: `Autopilot · ${AUTOPILOT_NAME[d]} · Stufe`, art: "wahl", einheit: null, start: 2,
    optionen: SELBST_STUFEN.map((s) => ({ w: s.n, n: `Stufe ${s.n} · ${s.satz}`, zu: s.n === 5 })),
    regeln: ["Bis Stufe 2 schlägt der Autopilot nur vor; Stufe 3 bereitet vor und wartet auf „Ja“; ab Stufe 4 handelt er allein, mit Einspruchsfrist.",
      `Gestellt wird die Selbstständigkeit des Bereichs „${SELBST_BEREICHE[AUTOPILOT_BEREICH[d]]}“: ${planspielRechteAn() ? "nur der Administrator" : "nur die Geschäftsführung"}.`,
      stufen && typeof stufen === "object" && !stufen.fehler && !Object.keys(stufen).length ? "Der Autopilot ist gerade aus: die Stufe gilt, sobald er an ist." : "Lohn hat keinen Autopiloten."],
    fenster: "",
  }));
}

/** La ligne « Netz-Stufe bei diesem Signal » de la fiche « sig.<regel> » (seulement si le Netz connaît ce signal). */
export function netzZusatz(elementId, { verlauf = null, an = false } = {}) {
  const m = /^sig\.(.+)$/.exec(String(elementId || ""));
  if (!an || !m || !NETZ_RE.test(`netz.signal.${m[1]}`)) return [];
  const s = netzSignal(verlauf, m[1]);
  if (!s) return [];
  const max = s.grenze && Number.isInteger(s.grenze.max) ? s.grenze.max : 0;
  return [{
    key: `netz.signal.${m[1]}`, name: "Netz-Stufe bei diesem Signal", art: "wahl", einheit: null, start: null,
    optionen: [0, 1, 2, 3].map((n) => ({ w: n, n: NETZ_STUFE_TEXT[n], zu: n > max })),
    regeln: ["Erst einen Grund schreiben, dann simulieren, dann übernehmen: eine neue Version im Verlauf des Netzes.",
      max < 3 ? `Höchstens Stufe ${max} für dieses Signal (${(s.grenze && s.grenze.text) || "Schutz"}).` : "Ohne Schutz: bis Stufe 3."],
    fenster: "",
  }];
}
