// ============================================================
//  r363.6 · K1-UNTERKUNFT-NAVI — DER UNTERKUNFT-BEDARF, PERSON FÜR PERSON.
//  Pur, ohne React : die Bank liest es so, wie der Schirm es zeigt.
//
//  Inhaber 31.10. ~09:25Z (diktiert, über den Koordinator) : « Tous les
//  éléments doivent être donnés au Unterkunft Manager pour qu'il puisse
//  trouver rapidement le logement à tous ceux qui ont été choisis. Et il doit
//  avoir un système de navigation par calendrier … Il faut qu'il ait plus
//  d'outils pour pouvoir rapidement trouver le Unterkunft à la personne. »
//
//  WER BRAUCHT EINE UNTERKUNFT ? Keine zweite Regel : `maHausStatus`
//  (logic.js), dieselbe wie die Spalte 🏠 im Wochenplan und « Bedarf aus dem
//  Plan » (kwBelegung.js). Je eingeplantem Tag eine Stufe ; die Person ist
//    offen      — mindestens ein Tag « fehlt » (weit weg, kein Bett) ;
//    pruefen    — eine Adresse fehlt (Start oder Baustelle), Urteil unmöglich ;
//    versorgt   — jeder Tag mit Bett (auch « andere Baustelle », mit Hinweis) ;
//    ohne_bedarf— nah genug, kein Bett nötig.
//  Die KW ist die des Hauses (`modulNavigation.js`), der Plan wird gelesen wie
//  in `planImKw` (kwBelegung.js) — kein zweiter Wochenschlüssel.
//
//  Nichts wird hier geschrieben : `sammelZuweisen` ruft die Tür, die der
//  Schirm ihm REICHT (`unterkunftZuordnen`), und sagt, was sie meldet. Die Links zu Karte/Route sind nur ADRESSEN in
//  einer URL, die der Mensch selbst öffnet : kein Schlüssel, kein Aufruf.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { adresseZerlegen } from "../../lib/baustellen-adresse.js"; import { plzVon } from "../../lib/geoNaehe.js";
import { kwAus, kwVon, kwSchluessel, kwVerschieben, kwLabel, zahlDe, datumDe, einheitFuer } from "../gemeinsam/modulNavigation.js";
import { planImKw, kwTage, einsatzAdresse } from "./kwBelegung.js";
import { maHausStatus, maUnterkunftAm, koepfeAm, belegungAm, hausKonfliktSatz, bettKonfliktSatz } from "./logic.js";
import { tt } from "../../i18n.js"; import { naechteVollAn, MAX_TAGE_LISTE, MAX_TAGE_GESTERN } from "../../lib/naechteVoll1222.js"; import { heuteIso } from "../../lib/dates.js"; import { abHeute } from "../../lib/abHeute1223.js";

export const BEDARF_STATUS = Object.freeze({
  offen: "Offen — braucht ein Bett",
  pruefen: "Adresse fehlt — prüfen",
  versorgt: "Versorgt",
  ohne_bedarf: "Kein Bedarf (nah)",
});
/** Die Ordnungen der Sicht — eine Stelle, damit die gemeinsame Ordnungsleiste sie übernehmen kann. */
export const BEDARF_ORDNUNGEN = Object.freeze([
  { id: "baustelle", label: "Baustelle" }, { id: "status", label: "Status" }, { id: "keine", label: "Liste" },
]);
/** Was als « noch zu tun » zählt (Block « Neue Anfragen », Filter « offen »). */
export const BEDARF_OFFEN = Object.freeze(["offen", "pruefen"]);

const WT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** « 2026-10-26 » → « Mo 26.10. ». */
export function tagKurz(iso) {
  const t = String(iso || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return "";
  const d = new Date(`${t}T12:00:00Z`);
  return `${WT[(d.getUTCDay() + 6) % 7]} ${t.slice(8, 10)}.${t.slice(5, 7)}.`;
}

/** Die Tage einer Person als kurze Reihe : « Mo–Fr » oder « Mo, Mi, Do ». */
export function tageReihe(tage = [], kwTageListe = []) {
  const idx = (tage || []).map((t) => kwTageListe.indexOf(t)).filter((i) => i >= 0).sort((a, b) => a - b);
  if (!idx.length) return "";
  const zusammenhaengend = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (zusammenhaengend && idx.length >= 3) return `${WT[idx[0]]}–${WT[idx[idx.length - 1]]}`;
  return idx.map((i) => WT[i]).join(", ");
}

/** Die Adresse in Teilen, und « was fehlt » in Worten. */
function adresseLage(adresse) {
  const a = clean(adresse);
  const z = adresseZerlegen(a);
  return { adresse: a, plz: clean(z.plz), ort: clean(z.ort), vollstaendig: !!(a && z.plz && z.ort) };
}

// ---------------- Adress-Schnittstellen : NUR LINKS ----------------
const enc = (s) => encodeURIComponent(clean(s));
/** « In Karte öffnen » — OpenStreetMap-Suche mit der Adresse. Ohne Adresse : "". */
export function kartenLink(adresse) {
  return clean(adresse) ? `https://www.openstreetmap.org/search?query=${enc(adresse)}` : "";
}
/** « Route Baustelle → Unterkunft » — Google-Maps-Route (Auto), nur URL. */
export function routenLink(von, nach) {
  return clean(von) && clean(nach)
    ? `https://www.google.com/maps/dir/?api=1&origin=${enc(von)}&destination=${enc(nach)}&travelmode=driving` : "";
}
/** « Unterkünfte in der Nähe suchen » — Suche rund um die Baustellen-Adresse, nur URL. */
export function naeheSuchLink(adresse, wort = "Monteurzimmer") {
  return clean(adresse) ? `https://www.google.com/maps/search/${enc(`${wort} in der Nähe von ${clean(adresse)}`)}` : "";
}

// ---------------- externe Geodienste : SCHALTER, Standard AUS ----------------
/** Gerätelokale Einstellung (Präfix « app: », wie die Navigation). Kein Schlüssel im Code. */
export const GEO_SCHALTER_SCHLUESSEL = "app:uk-bedarf:geo-extern";
export const GEO_STANDARD = Object.freeze({ aktiv: false, anbieter: "" });
export function geoEinstellungLesen(speicher) {
  try {
    const s = speicher || globalThis.localStorage;
    const roh = s && s.getItem(GEO_SCHALTER_SCHLUESSEL);
    const j = roh ? JSON.parse(roh) : null;
    return j && typeof j === "object" ? { aktiv: j.aktiv === true, anbieter: clean(j.anbieter) } : { ...GEO_STANDARD };
  } catch { return { ...GEO_STANDARD }; }
}
export function geoEinstellungSetzen(neu, speicher) {
  const w = { aktiv: !!(neu && neu.aktiv), anbieter: clean(neu && neu.anbieter) };
  try { const s = speicher || globalThis.localStorage; if (s) s.setItem(GEO_SCHALTER_SCHLUESSEL, JSON.stringify(w)); } catch { /* gerätelokal, darf scheitern */ }
  return w;
}
/**
 * Der HAKEN für einen echten Geodienst (Geocoding, Buchungsportal). Ohne
 * Schalter, oder ohne Adapter, wird NICHTS aufgerufen und nichts gesendet.
 * @param {string} adresse
 * @param {{einstellung?:{aktiv:boolean}, adapter?:(adresse:string)=>Promise<any>}} opt
 */
export async function externeSuche(adresse, { einstellung = GEO_STANDARD, adapter = null } = {}) {
  if (!einstellung || einstellung.aktiv !== true) return { aufgerufen: false, grund: "Externe Geodienste sind ausgeschaltet." };
  if (typeof adapter !== "function") return { aufgerufen: false, grund: "Kein Geodienst angebunden (kein Schlüssel hinterlegt)." };
  if (!clean(adresse)) return { aufgerufen: false, grund: "Keine Adresse." };
  return { aufgerufen: true, ergebnis: await adapter(clean(adresse)) };
}

// ---------------- der Bedarf einer KW ----------------
/**
 * @returns {{ kw, schluessel, label, tage, personen, baustellen, summe }}
 */
export function ukBedarf({ kw, weeks = [], unterkuenfte = [], mitarbeiter = [], baustellenAdr = {}, regeln = null, abTag = "" } = {}) {
  const k = kwAus(kw) || kwVon(new Date());
  const tage = kwTage(k);
  const maVon = (n) => (mitarbeiter || []).find((x) => x && gleicherName(x.name, n)) || null;
  const personen = planImKw(weeks, k).map((p) => (abTag ? { ...p, tage: p.tage.filter((t) => t >= abTag) } : p)).filter((p) => !abTag || p.tage.length).map((p) => {
    const ma = maVon(p.name);
    const bAdr = adresseLage(einsatzAdresse(p.kastenAdr, baustellenAdr, p.baustelle));
    const st = new Set(); const haeuser = new Map(); let andere = false; const urteilVon = abHeute({ von: p.tage[0] || "", bis: p.tage[p.tage.length - 1] || "" }).von;   // ressourcen:zuweisen_ab_heute_1223 : un lit pris aujourd'hui couvre les jours qui restent (AUS : toute la semaine)
    for (const t of p.tage.filter((x) => x >= urteilVon)) {
      const r = maHausStatus({ maStart: (ma && ma.start) || "", baustellenAdr: bAdr.adresse, unterkuenfte, maIdOderName: p.name,
        datum: t, baustelle: p.baustelle, regeln });
      st.add(r.stufe);
      if (r.stufe === "andere_baustelle") andere = true;
      const uh = maUnterkunftAm(unterkuenfte, p.name, t);
      if (uh && uh.unterkunft) haeuser.set(uh.unterkunft.id, uh.unterkunft);
    }
    const status = st.has("fehlt") ? "offen" : st.has("pruefung") ? "pruefen"
      : (st.has("vorhanden") || st.has("andere_baustelle")) ? "versorgt" : "ohne_bedarf";
    const fehlt = [];
    if (!bAdr.adresse) fehlt.push("Baustellen-Adresse");
    else if (!bAdr.vollstaendig) fehlt.push("PLZ/Ort der Baustelle");
    if (!clean(ma && ma.start)) fehlt.push("Startadresse");
    else if (status === "pruefen" && bAdr.vollstaendig && !plzVon(ma.start)) fehlt.push("PLZ/Ort der Startadresse");   // JUMEAU-3 25.12 : la règle compare deux codes postaux ; il manque celui de la personne, et personne ne le disait
    const zeiten = [...new Set(p.tage.map((t) => p.zeiten && p.zeiten[t]).filter(Boolean))];
    const unterkunft = [...haeuser.values()][0] || null;
    return {
      id: `${p.baustelle}\u0000${p.name}`, name: p.name, maId: (ma && ma.id) || null,
      baustelle: p.baustelle, baustellenAdresse: bAdr.adresse, plz: bAdr.plz, ort: bAdr.ort,
      tage: p.tage, von: p.tage[0] || "", bis: p.tage[p.tage.length - 1] || "", naechte: p.tage.length,
      tageText: tageReihe(p.tage, tage), zeiten, status, andereBaustelle: andere,
      unterkunft: unterkunft ? { id: unterkunft.id, name: clean(unterkunft.name), adresse: clean(unterkunft.adresse) } : null,
      fehlt, kw: kwSchluessel(k),
    };
  }).sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de") || a.name.localeCompare(b.name, "de"));

  const je = new Map();
  for (const p of personen) {
    const b = je.get(p.baustelle) || { baustelle: p.baustelle, adresse: p.baustellenAdresse, plz: p.plz, ort: p.ort,
      personen: 0, offen: 0, pruefen: 0, versorgt: 0, ohneBedarf: 0, von: p.von, bis: p.bis };
    b.personen += 1;
    if (p.status === "offen") b.offen += 1; else if (p.status === "pruefen") b.pruefen += 1;
    else if (p.status === "versorgt") b.versorgt += 1; else b.ohneBedarf += 1;
    if (p.von && p.von < b.von) b.von = p.von;
    if (p.bis && p.bis > b.bis) b.bis = p.bis;
    je.set(p.baustelle, b);
  }
  const baustellen = [...je.values()].sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));
  const zaehle = (s) => personen.filter((p) => p.status === s).length;
  return { kw: k, schluessel: kwSchluessel(k), label: kwLabel(k), tage, personen, baustellen,
    summe: { personen: personen.length, offen: zaehle("offen"), pruefen: zaehle("pruefen"),
      versorgt: zaehle("versorgt"), ohneBedarf: zaehle("ohne_bedarf"), baustellen: baustellen.length } };
}

/**
 * « Neue Anfragen » : die OFFENEN Personen (offen + prüfen) der laufenden und
 * der nächsten `wochen - 1` KW, geordnet nach Baustelle, dann KW.
 */
export function neueAnfragen({ ab, wochen = 4, ...rest } = {}) {
  const start = kwAus(ab) || kwVon(new Date());
  const abTag = kwAus(ab) ? "" : heuteIso();   // A4 23.12 : les jours passés de la semaine ne sont plus une « neue Anfrage » (« Mo, Di » le mercredi)
  const alle = [];
  for (let i = 0; i < Math.max(1, wochen); i++) {
    const k = kwVerschieben(start, i);
    const lage = ukBedarf({ ...rest, kw: k, abTag });
    for (const p of lage.personen) if (BEDARF_OFFEN.includes(p.status)) alle.push({ ...p, kwLabel: lage.label });
  }
  return alle.sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de") || a.kw.localeCompare(b.kw) || a.name.localeCompare(b.name, "de"));
}

/** Die Kalendertage von `von` bis `bis` (offen → nur `von`), höchstens 62 ; fix:naechte_voll_1222 AN : zehn Jahre. */
function tageVonBis(von, bis) {
  const out = []; if (!von) return out;
  let t = von; const ende = bis || von;
  const max = naechteVollAn() ? MAX_TAGE_LISTE : MAX_TAGE_GESTERN;
  while (t <= ende && out.length < max) { out.push(t); const d = new Date(`${t}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); t = d.toISOString().slice(0, 10); }
  return out;
}

/**
 * Die Häuser für eine Baustelle, sortiert nach Nähe, mit freien Betten im
 * Zeitraum. Ohne Koordinaten : dieselbe Baustelle (Haus dort eingetragen) →
 * gleiche PLZ → gleiche PLZ-Region (2 Ziffern) → gleicher Ort → Rest.
 * @returns {Array<{id,name,adresse,ort,plz,naehe,naeheText,plaetze,freiMin,kontakt,telefon,eigentuemer,kostenMonat,notiz}>}
 */
export function haeuserInDerNaehe({ baustelle = "", adresse = "", von = "", bis = "", tage = null, unterkuenfte = [], zuordnungen = [] } = {}) {
  const ziel = adresseLage(adresse);
  const naechte = Array.isArray(tage) && tage.length ? tage : tageVonBis(von, bis);
  const NAEHE_TEXT = ["an dieser Baustelle", "gleiche PLZ", "gleiche PLZ-Region", "gleicher Ort", "weiter weg / unbekannt"];
  return (unterkuenfte || []).filter((u) => u && clean(u.status || "Aktiv") !== "Beendet" && clean(u.status) !== "Nicht verfügbar").map((u) => {
    const h = adresseLage(u.adresse);
    const naehe = clean(baustelle) && clean(u.baustelle).toLowerCase() === clean(baustelle).toLowerCase() ? 0
      : ziel.plz && h.plz === ziel.plz ? 1
        : ziel.plz && h.plz && h.plz.slice(0, 2) === ziel.plz.slice(0, 2) ? 2
          : ziel.ort && h.ort && h.ort.toLowerCase() === ziel.ort.toLowerCase() ? 3 : 4;
    const plaetze = +u.plaetze || 0;
    const freiMin = naechte.length ? Math.min(...naechte.map((t) => plaetze - koepfeAm(u, t, zuordnungen))) : plaetze;
    return { id: u.id, name: clean(u.name), adresse: h.adresse, ort: h.ort, plz: h.plz, naehe, naeheText: NAEHE_TEXT[naehe],
      plaetze, freiMin: Math.max(0, freiMin), kontakt: clean(u.kontakt), telefon: clean(u.telefon), email: clean(u.email),
      eigentuemer: clean(u.eigentuemer), kostenMonat: +u.kostenMonat || 0, notiz: clean(u.notiz),
      entfernungKm: +u.entfernungKm || null };
  }).sort((a, b) => a.naehe - b.naehe || b.freiMin - a.freiMin || a.name.localeCompare(b.name, "de"));
}

/** Suche (Name, Baustelle, Ort, PLZ, Unterkunft) und Filter für `nav.treffer`. */
export const BEDARF_PERSON_SUCHFELDER = Object.freeze(["name", "baustelle", "ort", "plz", "baustellenAdresse", (p) => (p.unterkunft ? p.unterkunft.name : "")]);
export const BEDARF_PERSON_PRUEFER = Object.freeze({
  baustelle: (p, w) => p.baustelle === w,
  status: (p, w) => (w === "offen_alle" ? BEDARF_OFFEN.includes(p.status) : p.status === w),
});

// ---------------- Sammel-Zuweisen : mehrere Personen → ein Haus ----------------
//  r363.6 DELTA (K1-BAU-UKN2, ROT K4-PRÜFER-48 #43 6542285429) : die Tür
//  `unterkunftZuordnen` SCHREIBT (Regel 15 : Warnung, nie Blockade) und MELDET
//  in `auswirkungen` den doppelten Kopf (`haus_doppelt`, S53) und das doppelte
//  Bett (`bett_doppelt`, S98). Der Schirm nahm die Meldung nicht entgegen —
//  « n zugewiesen ✓ » war der einzige Toast. Hier wird sie je Person
//  gesammelt und nach der Schleife GESAGT, Haus vor Bett wie in
//  UnterkunftHaeuser.jsx ; dazu die Überbelegung.
//
//  r363.6 A1 (K1-PRÜFER-R19 #43 6542746581) : die Überbelegung wird JE NACHT
//  gerechnet — pro Nacht « schon da » (`koepfeAm`, dieselbe Zahl wie « frei »
//  neben dem Knopf) + « neu da » (die geschriebenen Personen, die diese Nacht
//  decken, gezählt wie `belegungAm`) gegen die Betten. Zwei Personen an
//  getrennten Nächten teilen sich ein Bett ohne Warnung ; gewarnt wird nur
//  für die Nächte, in denen es wirklich nicht reicht, und diese stehen im Satz.
/**
 * Die Nächte, in denen das Sammel-Zuweisen mehr Köpfe als Betten ergibt.
 * @param {{unterkunft:object, neue:Array<{von,bis}>, zuordnungen?:Array}} a
 * @returns {Array<{von:string,bis:string,koepfe:number,plaetze:number,ohne:number}>} zusammenhängende Nächte mit gleichen Zahlen
 */
export function ueberbelegungJeNacht({ unterkunft, neue = [], zuordnungen = [] } = {}) {
  const plaetze = +(unterkunft && unterkunft.plaetze) || 0;
  if (!unterkunft || !plaetze || !neue.length) return [];
  const tage = [...new Set(neue.flatMap((b) => tageVonBis(b.von, b.bis)))].sort();
  const stuecke = [];
  for (const t of tage) {
    const neu = neue.filter((b) => belegungAm({ belegungen: [b] }, t).length > 0).length;
    if (!neu) continue;
    const koepfe = koepfeAm(unterkunft, t, zuordnungen) + neu;
    const ohne = Math.min(neu, koepfe - plaetze);
    if (ohne <= 0) continue;
    const letzt = stuecke[stuecke.length - 1];
    const gestern = new Date(`${t}T12:00:00Z`); gestern.setUTCDate(gestern.getUTCDate() - 1);
    if (letzt && letzt.bis === gestern.toISOString().slice(0, 10) && letzt.koepfe === koepfe && letzt.ohne === ohne) letzt.bis = t;
    else stuecke.push({ von: t, bis: t, koepfe, plaetze, ohne });
  }
  return stuecke;
}

/**
 * @param {{haus:{id:string,name:string}, unterkunft?:object, zuordnungen?:Array, wahl:Array<{id,maId,name,von,bis}>,
 *   rufe:Object<string,string>, zuordnen:Function, akteur:string, drole:string, neuerRuf:()=>string}} a
 *   `rufe` ist das ref des Schirms : ein Schlüssel je Geste, bis die Tür antwortet (Idempotenz).
 *   `unterkunft` ist das Haus VOR dem Geste (aus den Props des Schirms) : daraus die Nächte.
 * @returns {Promise<{gut:number, erledigt:string[], fehler:string[], warnungen:Array<{name,art,satz}>, ueber:number, naechte:Array}>}
 */
export async function sammelZuweisen({ haus, unterkunft = null, zuordnungen = [], wahl = [], rufe, zuordnen, akteur, drole, neuerRuf }) {
  let gut = 0; const erledigt = [], fehler = [], warnungen = [], neue = [];
  for (const p of wahl) {
    const k = `${haus.id}\u0000${p.id}\u0000${p.von}`;
    if (!rufe[k]) rufe[k] = neuerRuf();
    try {
      const belegung = { maId: p.maId, name: p.name, von: p.von, bis: p.bis, bett: "", clientRequestId: rufe[k] };
      const r = await zuordnen({ unterkunftId: haus.id, akteur, drole, belegung });
      delete rufe[k]; gut += 1; erledigt.push(p.id); neue.push(belegung);
      const aw = (r && r.auswirkungen) || [];
      const h = aw.find((a) => a && a.was === "haus_doppelt");
      const b = aw.find((a) => a && a.was === "bett_doppelt");
      const satz = h ? hausKonfliktSatz(h.konflikte) : b ? bettKonfliktSatz(b.bett, b.konflikte) : "";
      if (satz) warnungen.push({ name: p.name, art: h ? "haus" : "bett", satz });
    } catch (e) { fehler.push(`${p.name}: ${(e && e.message) || tt("abgelehnt")}`); }
  }
  const naechte = ueberbelegungJeNacht({ unterkunft, neue, zuordnungen });
  return { gut, erledigt, fehler, warnungen, naechte, ueber: naechte.reduce((m, n) => Math.max(m, n.ohne), 0) };
}

/** Was der Schirm danach sagt : [Text, Typ] — Erfolg, dann die Warnungen der
 *  Tür (warn), dann die Überbelegung (warn), dann die Fehler (err). */
export function sammelMeldungen(haus, erg) {
  const m = [];
  if (erg.gut) m.push([`🏠 ${haus.name}: ${zahlDe(erg.gut)} ${tt("zugewiesen")} ✓`, "ok"]);
  if (erg.warnungen.length) m.push([erg.warnungen.map((w) => `${w.name}: ${w.satz}`).join(" · "), "warn"]);
  if (erg.ueber > 0) m.push([`⚠ ${haus.name}: ${tt("überbelegt")} · ` + erg.naechte.map((n) => `${n.von === n.bis ? datumDe(n.von) : `${datumDe(n.von)}–${datumDe(n.bis)}`}: `
    + `${zahlDe(n.koepfe)} ${tt("Köpfe auf")} ${zahlDe(n.plaetze)} ${tt(einheitFuer(n.plaetze, ["Bett", "Betten"]))} — ${zahlDe(n.ohne)} ${tt("ohne Bett")}`).join(" · "), "warn"]);
  if (erg.fehler.length) m.push([erg.fehler.join(" · "), "err"]);
  return m;
}

/** P069 (parcours 069) — LA PASTILLE COURTE D'UNE ANFRAGE. « Adresse fehlt »
 *  sortait aussi quand la Baustelle a son adresse et que c'est la Startadresse
 *  du Mitarbeiter qui manque ; le panneau Entscheidung dit alors « Startadresse
 *  ergänzen ». Même mot ici : on nomme l'adresse à compléter. */
export function bedarfStatusKurz(p, kurz = {}) {
  const s = p && p.status;
  const fehlt = (p && Array.isArray(p.fehlt)) ? p.fehlt : [];
  if (s === "pruefen" && fehlt.length === 1 && /Startadresse$/.test(fehlt[0])) return "Startadresse ergänzen";
  return kurz[s] || s;
}
