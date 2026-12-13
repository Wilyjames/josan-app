// ============================================================
//  Z1 · C16 (13.12.2026) — LE FIL DE L'OBJET (concept ch. 5 geste 6 : « toute l'histoire d'une personne, d'une Schicht
//  ou d'un projet, tous modules confondus » ; ch. 7 « Verbunden devient le fil de l'objet » ; ch. 12 vitesse Schicht ;
//  clé zwilling:concept_reste_1213).
//
//  Hier, la bande n'ouvrait que la Schicht ou la Baustelle (le volet Verbunden), jamais une personne ni un projet.
//  Ici, un fil chronologique unique, bâti sur ce que l'app a déjà mesuré :
//   · Wochenplan (Einsatzsteuerung) : chaque Schicht, passée et à venir, ses heures ;
//   · Bestätigung : confirmée ou non ;
//   · Durchführung : le constat, avec son heure et son auteur quand l'état est lu ;
//   · Leistungsnachweise : reçu, contrôlé, refusé, avec leurs heures ;
//   · la file de décisions (tous modules) : les faits ouverts qui portent sur l'objet, avec leurs heures en jeu ;
//   · la file du serveur : les événements du ch. 13 sur l'objet (Planänderung, Neuer Auftrag, Baustellenende…).
//  LA PAIE ET LA SANTÉ RESTENT DEHORS : aucun taux, aucun montant, aucun Zeitbefund, aucun fait protégé
//  (GESCHUETZT : Lohn, Abwesenheit, Krankmeldung). Un écran de paie n'ouvre aucun fil.
//  Pour une Schicht, en tête : la « vitesse Schicht » (ch. 12) — besetzt, bestätigt, Bedingungen grün.
// ============================================================
import { gleicherName, clean } from "../../../lib/format.js";
import { ZWILLING_GESCHUETZT } from "../../../lib/entscheidungen.js";
import { GESCHUETZT } from "../../zwillingZustand/zustand.js";
import { stundenFuerFakt } from "./effekt.js";
import { berlinTag } from "../../../lib/dates.js";

const tagKurz = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.` : ""; };

const txt = (v) => clean(v == null ? "" : String(v));
const R1 = (x) => Math.round(x * 10) / 10;
const geschuetzt = (regel) => GESCHUETZT.includes(regel) || ZWILLING_GESCHUETZT.includes(regel);

/** Les objets dont un fait ouvre le fil, dans l'ordre : Schicht, personne, projet. Jamais sur un écran de paie. */
export function fadenObjekte(e, { schutz = null } = {}) {
  if (!e || schutz === "lohn" || geschuetzt(e.regel)) return [];
  const out = [];
  if (txt(e.sid)) out.push({ art: "schicht", sid: txt(e.sid), name: txt(e.baustelle) });
  if (txt(e.person)) out.push({ art: "person", name: txt(e.person) });
  if (txt(e.baustelle)) out.push({ art: "projekt", name: txt(e.baustelle) });
  return out;
}

export const FADEN_ART = Object.freeze({ schicht: "Schicht", person: "Person", projekt: "Projekt" });

function passt(objekt, s) {
  if (objekt.art === "schicht") return s.sid === objekt.sid;
  if (objekt.art === "person") return gleicherName(s.name, objekt.name);
  if (objekt.art === "projekt") return s.baustelle === objekt.name;
  return false;
}
function faktPasst(objekt, f) {
  if (objekt.art === "schicht") return txt(f.sid) === objekt.sid;
  if (objekt.art === "person") return !!txt(f.person) && gleicherName(f.person, objekt.name);
  if (objekt.art === "projekt") return txt(f.baustelle) === objekt.name;
  return false;
}
function ereignisPasst(objekt, f) {
  const ref = txt(f.objekt_ref).toLowerCase();
  if (!ref) return false;
  if (objekt.art === "schicht") return ref === objekt.sid.toLowerCase();
  if (objekt.art === "person") return f.objekt_art === "person" && ref === objekt.name.toLowerCase();
  if (objekt.art === "projekt") return (f.objekt_art === "baustelle" || f.objekt_art === "projekt") && ref === objekt.name.toLowerCase();
  return false;
}

/**
 * Le fil d'un objet.
 * @param objekt  { art: "schicht"|"person"|"projekt", sid?, name? }
 * @param ctx     { schichten (planSchichten), faelle (la file), fakten (file du serveur), heute, jetzt }
 * @returns { objekt, eintraege: [{ zeit, tag, art, modul, text, stunden?, zukunft?, view? }], summe: { schichten, stunden,
 *            offen, offenStunden }, schicht?: { besetzt, bestaetigt, bedingungenGruen, offen } , gelesen: { plan, file, server } }
 */
export function objektFaden(objekt, { schichten = null, faelle = null, fakten = null, heute = "", jetzt = new Date() } = {}) {
  const o = objekt && typeof objekt === "object" ? objekt : null;
  if (!o || !FADEN_ART[o.art] || (o.art === "schicht" ? !txt(o.sid) : !txt(o.name))) return null;
  const obj = { art: o.art, sid: txt(o.sid), name: txt(o.name) };
  const jetztMs = jetzt instanceof Date ? jetzt.getTime() : Date.parse(jetzt);
  const eintraege = [];
  const eigene = Array.isArray(schichten) ? schichten.filter((s) => passt(obj, s)) : [];
  for (const s of eigene) {
    const zukunft = s.iso > txt(heute);
    const wer = obj.art === "person" ? s.baustelle : (s.name || "");
    eintraege.push({ zeit: s.ende || `${s.iso}T12:00:00Z`, tag: s.iso, art: "schicht", modul: "Einsatzsteuerung", view: "plan", zukunft,
      text: !s.geplant ? "Schicht ausgefallen oder storniert" : zukunft ? "Schicht geplant" : "Schicht", wer, stunden: s.geplant ? s.stunden : 0 });
    if (s.geplant && !s.bestaetigt) eintraege.push({ zeit: `${s.iso}T06:00:00Z`, tag: s.iso, art: "bestaetigung", modul: "Bestätigung", view: "unbest", text: "Noch nicht bestätigt", wer, zukunft });
    // Un constat ou un LN se date à SON heure (pas au jour de la Schicht) ; le jour de la Schicht suit dans la ligne.
    const fuer = `Schicht ${tagKurz(s.iso)}`;
    if (s.durchTs) eintraege.push({ zeit: s.durchTs, tag: berlinTag(s.durchTs) || s.iso, art: "durchfuehrung", modul: "Durchführung", view: "durchfuehrung", text: "Durchführung festgestellt", wer: [fuer, s.durchAkteur].filter(Boolean).join(" · ") });
    if (s.ln && s.ln.ts) eintraege.push({ zeit: s.ln.ts, tag: berlinTag(s.ln.ts) || s.iso, art: "ln", modul: "Leistungsnachweise", view: "ln", text: "Leistungsnachweis eingegangen", wer: `${fuer} · ${wer}` });
    if (s.ln && s.ln.pruefTs) eintraege.push({ zeit: s.ln.pruefTs, tag: berlinTag(s.ln.pruefTs) || s.iso, art: "ln", modul: "Leistungsnachweise", view: "ln", text: s.ln.st === "abgelehnt" ? "Leistungsnachweis abgelehnt" : "Leistungsnachweis geprüft", wer: `${fuer} · ${wer}` });
  }
  const offeneFaelle = Array.isArray(faelle) ? faelle.filter((f) => f && !f.nichtGemessen && !geschuetzt(f.regel) && faktPasst(obj, f)) : [];
  let offenStunden = null;
  for (const f of offeneFaelle) {
    const im = stundenFuerFakt(f, Array.isArray(schichten) ? schichten : [], { heute });
    if (im) offenStunden = R1((offenStunden || 0) + im.h);
    const zeit = (f.beleg && f.beleg.zeit) || (txt(f.tag) ? `${txt(f.tag).slice(0, 10)}T05:00:00Z` : null) || (Number.isFinite(jetztMs) ? new Date(jetztMs).toISOString() : null);
    eintraege.push({ zeit, tag: txt(f.tag).slice(0, 10) || null, art: "fakt", modul: "Entscheidungen", view: (f.aktion && f.aktion.view) || f.ziel || null,
      anker: (f.aktion && f.aktion.anker) || f.anker || null, text: txt(f.text), offen: true, stunden: im ? im.h : null, schwere: f.schwere || null });
  }
  const ereignisse = Array.isArray(fakten) ? fakten.filter((f) => f && !f.geschuetzt && !geschuetzt(f.regel) && ereignisPasst(obj, f)) : [];
  const offenIds = new Set(offeneFaelle.map((f) => txt(f.id)));
  for (const f of ereignisse) {
    if (offenIds.has(txt(f.id))) continue;   // le même fait, déjà en ligne comme « offen » : pas deux fois
    eintraege.push({ zeit: f.erste_am || null, tag: f.erste_am ? String(f.erste_am).slice(0, 10) : null, art: "ereignis", modul: "Zwilling", text: txt(f.titel) });
  }
  const t = (x) => { const v = Date.parse(String(x.zeit || "")); return Number.isFinite(v) ? v : 0; };
  eintraege.sort((a, b) => (t(b) - t(a)) || String(a.art).localeCompare(String(b.art)));
  const geplant = eigene.filter((s) => s.geplant);
  const summe = { schichten: geplant.length, stunden: R1(geplant.reduce((a, s) => a + (s.stunden || 0), 0)), offen: offeneFaelle.length, offenStunden };
  let schicht = null;
  if (obj.art === "schicht") {
    schicht = {
      besetzt: geplant.length > 0,
      bestaetigt: geplant.length > 0 && geplant.every((s) => s.bestaetigt),
      bedingungenGruen: Array.isArray(faelle) ? offeneFaelle.length === 0 : null,
      offen: offeneFaelle.length,
    };
  }
  return { objekt: obj, eintraege, summe, schicht,
    gelesen: { plan: Array.isArray(schichten), file: Array.isArray(faelle), server: Array.isArray(fakten) } };
}
