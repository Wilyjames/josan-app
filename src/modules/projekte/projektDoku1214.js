// ============================================================
//  DOK · PROJEKT-DOKUMENTATION (14.12.2026) — LA LOGIQUE PURE du document hebdomadaire d'une Baustelle.
//  Clé : read_from["projekte:dokumentation_1214"] = "an" (AUS : l'onglet n'existe pas, rien n'est lu).
//  Fiche : docs/schalter/projekte-dokumentation-1214.md · serveur : 20261214100000_projekt_dokumentation.sql
//
//  Un document = un projet × une Baustelle (un Los du projet ; sans Lose, une Baustelle du plan) × une KW (lundi →
//  dimanche, jour de BERLIN). Il se CALCULE sur l'état ACTUEL de la planification (`weekEinsaetze`, la seule source
//  du Ist d'un projet) et des données déjà saisies dans l'app — aucune donnée n'est inventée ; une rubrique sans
//  source le dit (« Keine Einträge in dieser Woche »).
//   · Personal : qui, quel jour, quelle fonction, de quand à quand, combien d'heures (heures NETTES du plan, pause
//     du plan déduite) — jamais un montant, jamais une donnée de paie.
//   · Anmerkungen : les Bemerkungen des Schichten (Schicht-Detail) + les ajouts tapés avant « Speichern ».
//   · Anweisungen : les Hinweise des Schichten (Sicherheit, Organisation …), l'Einweisung, Betra, SiPla, Art der
//     Arbeit, Unterlagen, le Hinweis du Kasten (state:hinweise) + les ajouts tapés avant « Speichern ».
//   · Material : les mouvements PLANIFIÉS des Kästen de la Baustelle (jour annulé ou Ausfall : rien ne sort).
//   · Bautagebuch : Leistung, Behinderungen, Mängel, Wetter des jours (si le module est ouvert).
//   · Leistungsnachweise : l'état du LN de chaque Schicht-Tag (state:ln).
//   · Nachträge : ceux du Los (ref lv:<Los>) créés ou bougés dans la semaine.
//   · Abweichungen : Storniert / Ausfall de la semaine.
//  Le gabarit PDF (bleu nuit, doré, crème — les couleurs de `export/brand.js`) sort par `lib/dokument/pdf.js`.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { weekEinsaetze, niemandVorOrt, zusatzNormalisieren, hinweisFuer } from "../../lib/woche.js";
import { dayDate, berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { clean, zahlAusDe } from "../../lib/format.js";
import { gehoertZuProjekt } from "./logic.js";
import { losCode } from "./nachtragModell.js"; import { betreffAnzeige } from "./kandidatenGruppen.js";
import { stundenText } from "../tagesbericht/logic.js";   // DOKFIX (14.12) : le formateur de la maison, « 7,5 Std. » (jamais « h »)

export const PROJEKT_DOKU_SCHALTER = "projekte:dokumentation_1214";
export const projektDokuAn = () => { try { return schalterAn(PROJEKT_DOKU_SCHALTER) === true; } catch { return false; } };

export const DOKU_MODELL = 1;
export const LEER_TEXT = "Keine Einträge in dieser Woche";
export const ZONEN_STANDARD = Object.freeze([{ zone: "k1", funktion: "Baustellenkoordination" }]);
export const MAX_ZONEN = 6;
const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const norm = (x) => clean(x).toLowerCase();
const isoTag = (x) => /^\d{4}-\d{2}-\d{2}$/.test(String(x || "")) ? String(x) : "";

/** « 2026-12-14 » → « 14.12.2026 » (pur, sans fuseau : c'est déjà un jour de Berlin). */
export const deDatum = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
/** Un instant → « 14.12.2026, 08:05 » à l'heure de Berlin. */
export function deZeit(ts) {
  const d = new Date(String(ts || ""));
  if (isNaN(d)) return "";
  return d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ------------------------------------------------------------
//  LA KW — lundi → dimanche, arithmétique de DATES (UTC), jamais d'heure locale.
// ------------------------------------------------------------
/** Le jour ISO (AAAA-MM-JJ, jour de Berlin) → sa KW ISO. */
export function kwVon(iso) {
  const t = isoTag(iso); if (!t) return null;
  const [j, mo, d] = t.split("-").map(Number);
  const x = new Date(Date.UTC(j, mo - 1, d));
  const wt = (x.getUTCDay() + 6) % 7;                       // 0 = lundi
  const montag = berlinTagPlus(t, -wt);
  const donnerstag = new Date(Date.UTC(j, mo - 1, d - wt + 3));
  const jahr = donnerstag.getUTCFullYear();
  const w1 = new Date(Date.UTC(jahr, 0, 4));
  const nr = 1 + Math.round(((donnerstag - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);   // la formule de lib/dates.js#isoWeek
  const sonntag = berlinTagPlus(montag, 6);
  const kw = `${jahr}-W${String(nr).padStart(2, "0")}`;
  return { kw, jahr, nr, montag, sonntag, label: `KW ${nr}/${jahr}`, zeitraum: `${deDatum(montag)} – ${deDatum(sonntag)}` };
}
/** « 2026-W51 » → la KW (ou null). */
export function kwAusSchluessel(k) {
  const m = /^(\d{4})-W(\d{2})$/.exec(String(k || "")); if (!m) return null;
  const jahr = +m[1], nr = +m[2];
  const j4 = new Date(Date.UTC(jahr, 0, 4));
  const montag1 = berlinTagPlus(`${jahr}-01-04`, -((j4.getUTCDay() + 6) % 7));
  const r = kwVon(berlinTagPlus(montag1, (nr - 1) * 7));
  return r && r.kw === `${jahr}-W${m[2]}` ? r : null;
}
/** La semaine ÉCOULÉE (celle que le bouton du lundi documente). */
export const kwVorwoche = (heuteIso) => kwVon(berlinTagPlus(isoTag(heuteIso), -7));

/** Le jour de Berlin d'un Einsatz (robuste au fuseau de l'appareil : `monday` est un instant). */
export function einsatzTag(week, tag) {
  const d = week ? dayDate(week.monday, tag) : null;
  return d ? berlinTag(d) : "";
}

// ------------------------------------------------------------
//  LES BAUSTELLEN DU PROJET
// ------------------------------------------------------------
/** Les Baustellen documentables : les Lose du projet (un document par Los) ; sans Lose, les Baustellen du plan
 *  rattachées au projet (n° de projet, A-Nr, sinon nom). `{ id, titel, projektNr, los }` */
/** L'onglet « Dokumentation » du MODULE (ordre Z1 14.12, Q1) : les projets à choisir — d'abord ceux à PLUSIEURS
 *  Baustellen (Offenbach en tête), puis les autres ; les archivés jamais. Pur : { projekt, anzahl } triés. */
export function dokuProjektListe(projekte = [], weeks = []) {
  const ofb = (p) => /offenbach/i.test(`${p.titel || ""} ${p.kunde || ""}`);
  return (Array.isArray(projekte) ? projekte : []).filter((p) => p && p.id && !p.archiviert)
    .map((p) => ({ projekt: p, anzahl: baustellenDesProjekts(p, weeks).length }))
    .sort((a, b) => (b.anzahl > 1) - (a.anzahl > 1) || ofb(b.projekt) - ofb(a.projekt) || b.anzahl - a.anzahl
      || String(a.projekt.titel || "").localeCompare(String(b.projekt.titel || ""), "de"));
}

export function baustellenDesProjekts(projekt, weeks = []) {
  if (!projekt) return [];
  const lose = (Array.isArray(projekt.lose) ? projekt.lose : []).filter(Boolean);
  if (lose.length) {
    return lose.map((los, i) => ({
      id: `los:${clean(los.id) || i + 1}`, los,
      titel: `Los ${losCode(los, i)}${clean(los.titel) ? ` · ${clean(los.titel)}` : ""}`,
      kurz: `Los ${losCode(los, i)}`,   // l'onglet (comme les onglets Los du Nachtrag-Tracker) ; le titre entier en infobulle et sur la feuille
      projektNr: clean(los.projektNr),
      schluessel: [los.projektNr, ...(Array.isArray(los.rechnungsSchluessel) ? los.rechnungsSchluessel : [])].map(norm).filter(Boolean),
    }));
  }
  const map = new Map();
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    for (const e of weekEinsaetze(w)) {
      if (!gehoertZuProjekt(projekt, e)) continue;
      const k = baustellenSchluessel(e);
      if (!map.has(k)) map.set(k, { id: `bst:${k}`, titel: clean(e.baustelle) || "—", kurz: clean(e.baustelle) || "—", projektNr: clean(e.pnr), schluessel: [], los: null });
    }
  }
  return [...map.values()].sort((a, b) => a.titel.localeCompare(b.titel, "de"));
}
const baustellenSchluessel = (e) => (norm(e.pnr) || norm(e.anr) || norm(e.baustelle) || "—").replace(/[^a-z0-9äöüß._-]+/g, "-").slice(0, 120);

/** Cet Einsatz appartient-il à CETTE Baustelle du projet ? (Los : n° du Los, comme einsatzProjektLos ① ; le reste
 *  du projet ne va dans aucun Los.) */
export function gehoertZurBaustelle(projekt, baustelle, e) {
  if (!projekt || !baustelle || !e) return false;
  if (baustelle.los) { const p = norm(e.pnr); return !!p && baustelle.schluessel.includes(p); }
  return gehoertZuProjekt(projekt, e) && `bst:${baustellenSchluessel(e)}` === baustelle.id;
}

// ------------------------------------------------------------
//  LE CONTENU
// ------------------------------------------------------------
const LN_WORT = { hochgeladen: "hochgeladen", geprueft: "geprüft", "geprüft": "geprüft", bestaetigt: "bestätigt", abgelehnt: "abgelehnt", fehlt: "fehlt", offen: "offen" };
const lnWort = (st) => { const s = clean(st); return LN_WORT[s] || s || "nicht erfasst"; };
const KAT_WORT = { sicherheit: "Sicherheit", dokumente: "Dokumente", material: "Material", organisation: "Organisation", sonstiges: "Sonstiges" };
const EINWEISUNG_WORT = { zu_tun: "offen", erledigt: "erledigt", nicht_noetig: "nicht nötig" };

/**
 * Le document d'une Baustelle pour une KW, sur l'état ACTUEL des données.
 * @param {object} a
 * @param {object} a.projekt     le projet (state:projekte)
 * @param {object} a.baustelle   une entrée de `baustellenDesProjekts`
 * @param {string} a.kw          « 2026-W50 »
 * @param {object[]} a.weeks     les semaines DÉPLIÉES du plan
 * @param {object[]} [a.nachtraege]   state:nachtraege
 * @param {object} [a.hinweise]  state:hinweise (Hinweis du Kasten)
 * @param {object} [a.ln]        state:ln (clé `${weekTag}|${bi}|${d}`)
 * @param {object[]} [a.bautagebuch]  entrées du Bautagebuch de la période (module ouvert), sinon []
 * @param {string} [a.jetzt]     instant du calcul (ISO)
 */
export function dokuInhalt({ projekt, baustelle, kw, weeks = [], nachtraege = [], hinweise = {}, ln = {}, bautagebuch = [], jetzt = null } = {}) {
  const K = kwAusSchluessel(kw);
  if (!projekt || !baustelle || !K) return null;
  const inKw = (iso) => !!iso && iso >= K.montag && iso <= K.sonntag;
  const personal = [], abweichungen = [], tage = new Map(), anmerkungen = [], anweisungen = [], materialListe = [], lnZeilen = [];
  let ort = "";
  for (const w of weeks || []) {
    if (!w || !w.blocks) continue;
    for (const e of weekEinsaetze(w)) {
      if (!gehoertZurBaustelle(projekt, baustelle, e)) continue;
      const iso = einsatzTag(w, e.tag);
      if (!inKw(iso)) continue;
      const tk = `${w.tag}|${e.block}|${e.tag}`;
      if (!tage.has(tk)) tage.set(tk, { w, bi: e.block, d: e.tag, iso, baustelle: clean(e.baustelle) });
      if (!ort) ort = clean(w.blocks[e.block] && w.blocks[e.block].addr);
      const label = clean(e.wirk && e.wirk.label);
      const zaehlt = !!(e.wirk && (e.wirk.zaehlt || e.unbestaetigt)) && !/Ausfall/.test(label);
      if (!zaehlt) {
        abweichungen.push({ datum: iso, tag: TAGE[e.tag] || "", name: clean(e.name), funktion: clean(e.funktion), grund: label || clean(e.status) || "nicht durchgeführt" });
        continue;
      }
      personal.push({ datum: iso, tag: TAGE[e.tag] || "", name: clean(e.name), funktion: clean(e.funktion), von: clean(e.von), bis: clean(e.bis),
        stunden: R2((+e.net || 0) / 60), stand: e.unbestaetigt ? "unbestätigt" : e.durchgefuehrt ? "durchgeführt" : "geplant" });
    }
  }
  const nachDatum = (a, b) => String(a.datum).localeCompare(String(b.datum)) || String(a.von || "").localeCompare(String(b.von || "")) || String(a.name || "").localeCompare(String(b.name || ""), "de");
  personal.sort(nachDatum); abweichungen.sort(nachDatum);

  // les jours de la Baustelle : Zusatz (Bemerkungen, Hinweise …), Material, LN, Hinweis du Kasten
  const material = new Map(); const kastenGesehen = new Set(); const gesehen = new Set();
  const dazu = (liste, x) => { const k = `${x.datum}|${norm(x.text)}`; if (!x.text || gesehen.has(k)) return; gesehen.add(k); liste.push(x); };
  for (const t of [...tage.values()].sort((a, b) => a.iso.localeCompare(b.iso) || a.bi - b.bi)) {
    const b = t.w.blocks[t.bi] || {}; const D = (b.days && b.days[t.d]) || {};
    const z = zusatzNormalisieren(D.z) || {};
    for (const x of z.bemerkungen || []) dazu(anmerkungen, { datum: t.iso, text: clean(x.text), von: clean(x.autor), quelle: "Schicht" });
    for (const x of z.hinweise || []) dazu(anweisungen, { datum: t.iso, text: clean(x.text), art: `${KAT_WORT[x.kategorie] || "Hinweis"}${x.kritisch ? " · kritisch" : ""}`, quelle: "Schicht" });
    if (z.einweisung) dazu(anweisungen, { datum: t.iso, text: `Einweisung ${z.einweisung.pflicht === false ? "nicht erforderlich" : "erforderlich"}${z.einweisung.status ? ` (${EINWEISUNG_WORT[z.einweisung.status] || z.einweisung.status})` : ""}`, art: "Einweisung", quelle: "Schicht" });
    for (const [f, art] of [["artDerArbeit", "Art der Arbeit"], ["betra", "Betra"], ["sipla", "SiPla"], ["unterlagen", "Unterlagen"]])
      if (z[f]) dazu(anweisungen, { datum: t.iso, text: clean(z[f]), art, quelle: "Schicht" });
    const kk = `${t.w.tag}|${t.bi}`;
    if (!kastenGesehen.has(kk)) {
      kastenGesehen.add(kk);
      const h = clean(hinweisFuer(hinweise, { tag: t.w.tag, bi: t.bi }));
      if (h) dazu(anweisungen, { datum: t.iso, text: h, art: "Hinweis zur Baustelle", quelle: "Plan" });
      for (const m of b.mat || []) {
        const name = clean(m && m.name); if (!name) continue;
        const md = Number.isFinite(+m.tag) ? +m.tag : 0;
        const mIso = einsatzTag(t.w, md); if (!inKw(mIso)) continue;
        const mD = (b.days && b.days[md]) || {}; if (niemandVorOrt(mD.status)) continue;
        const q = zahlAusDe(m.menge); const menge = q == null ? 1 : q; const einheit = clean(m.einheit);
        const k = `${norm(name)}\u0000${norm(einheit)}`;
        const alt = material.get(k) || { name, einheit, menge: 0, tage: new Set() };
        alt.menge = R2(alt.menge + menge); alt.tage.add(mIso); material.set(k, alt);
      }
    }
    const lnE = ln && typeof ln === "object" ? ln[`${t.w.tag}|${t.bi}|${t.d}`] : null;
    lnZeilen.push({ datum: t.iso, tag: TAGE[t.d] || "", schicht: t.baustelle || clean(baustelle.titel), stand: ln === null ? "Quelle nicht lesbar" : lnWort(lnE && lnE.st) });   // null : le LN n'a pas pu être lu (on ne dit pas « fehlt »)
  }
  for (const m of material.values()) materialListe.push({ name: m.name, menge: m.menge, einheit: m.einheit, tage: [...m.tage].sort().map(deDatum).join(", ") });
  materialListe.sort((a, b) => a.name.localeCompare(b.name, "de"));

  // Bautagebuch (module ouvert) : les entrées des jours de la Baustelle
  const btb = [];
  const tagSchluessel = new Set([...tage.values()].map((t) => `${t.w.tag}|${t.bi}|${t.d}`));
  for (const r of Array.isArray(bautagebuch) ? bautagebuch : []) {
    if (!r || typeof r !== "object") continue;
    const k = `${clean(r.week_tag ?? r.weekTag)}|${r.block ?? r.bi}|${r.tag_index ?? r.tagIndex ?? r.d}`;
    if (!tagSchluessel.has(k)) continue;
    const datum = isoTag(String(r.tag || r.datum || "").slice(0, 10));
    const teile = [];
    if (clean(r.leistung)) teile.push(`Leistung: ${clean(r.leistung)}`);
    for (const x of Array.isArray(r.behinderungen) ? r.behinderungen : []) if (clean(x && x.text)) teile.push(`Behinderung: ${clean(x.text)}`);
    for (const x of Array.isArray(r.maengel) ? r.maengel : []) if (clean(x && x.text)) teile.push(`Mangel: ${clean(x.text)}`);
    if (clean(r.wetter)) teile.push(`Wetter: ${clean(r.wetter)}${clean(r.temperatur) ? `, ${clean(r.temperatur)} °C` : ""}`);
    for (const text of teile) btb.push({ datum, text });
  }
  btb.sort((a, b) => a.datum.localeCompare(b.datum));

  // Nachträge du Los (ou du projet sans Lose) touchés dans la semaine
  const nt = [];
  for (const n of Array.isArray(nachtraege) ? nachtraege : []) {
    if (!n || n.projektId !== projekt.id) continue;
    if (baustelle.los && clean(n.ref) !== `lv:${clean(baustelle.los.id)}`) continue;   // sans Lose : les Nachträge du projet
    const momente = [n.ts, n.antragDatum, ...((Array.isArray(n.verlauf) ? n.verlauf : []).map((v) => v && (v.ts || v.zeit)))]
      .map((x) => (x ? berlinTag(x) : "")).filter(inKw);
    if (!momente.length) continue;
    nt.push({ nr: clean(n.nr), betreff: clean(n.betreff), status: clean(n.status), datum: momente.sort()[0] });
  }
  nt.sort((a, b) => a.nr.localeCompare(b.nr, "de"));

  // la somme
  const personen = new Set(personal.map((p) => p.name).filter(Boolean));
  const jeFunktion = new Map();
  for (const p of personal) jeFunktion.set(p.funktion || "—", R2((jeFunktion.get(p.funktion || "—") || 0) + p.stunden));
  return {
    modell: DOKU_MODELL,
    projekt: { id: projekt.id, titel: clean(projekt.titel), kunde: clean(projekt.kunde), pnr: clean(projekt.pnr) },
    baustelle: { id: baustelle.id, titel: clean(baustelle.titel), projektNr: clean(baustelle.projektNr), ort },
    kw: { kw: K.kw, label: K.label, montag: K.montag, sonntag: K.sonntag, zeitraum: K.zeitraum },
    stand: jetzt ? String(jetzt) : null,
    summe: { personen: personen.size, schichten: personal.length, stunden: R2(personal.reduce((s, p) => s + p.stunden, 0)),
      jeFunktion: [...jeFunktion.entries()].sort((a, b) => a[0].localeCompare(b[0], "de")).map(([funktion, stunden]) => ({ funktion, stunden })) },
    personal, abweichungen, anmerkungen, anweisungen, material: materialListe, bautagebuch: btb, leistungsnachweise: lnZeilen, nachtraege: nt,
    ergaenzung: { anmerkungen: "", anweisungen: "" },
  };
}

/** Les ajouts tapés avant « Speichern » (texte libre, borné). Ne touche à rien d'autre. */
export function mitErgaenzung(inhalt, { anmerkungen = "", anweisungen = "" } = {}) {
  if (!inhalt) return inhalt;
  const b = (s) => String(s == null ? "" : s).replace(/\r/g, "").slice(0, 4000);
  return { ...inhalt, ergaenzung: { anmerkungen: b(anmerkungen), anweisungen: b(anweisungen) } };
}

/** Les zones de signature : nettoyées, 1 à 6, identifiants uniques. */
export function zonenNorm(zonen) {
  const out = []; const ids = new Set();
  for (const z of Array.isArray(zonen) ? zonen : []) {
    const f = clean(z && z.funktion).slice(0, 120); if (!f) continue;
    let id = typeof (z && z.zone) === "string" && /^[a-z0-9_-]{1,24}$/.test(z.zone) ? z.zone : `k${out.length + 1}`;
    let i = out.length + 1; while (ids.has(id)) id = `k${++i}`;
    // le nom du coordinateur prévu (facultatif, ordre de la propriétaire 14.12) : affiché sur la carte, pré-rempli dans le pad
    const nm = clean(z && z.name).slice(0, 120);
    ids.add(id); out.push(nm ? { zone: id, funktion: f, name: nm } : { zone: id, funktion: f });
    if (out.length >= MAX_ZONEN) break;
  }
  return out.length ? out : ZONEN_STANDARD.map((z) => ({ ...z }));
}

/** Ajoute une zone sous un identifiant libre (P1, 23.12 : k1, k3 + une neuve ne donne pas deux k3). */
export function zoneDazu(zonen, funktion) {
  const da = new Set((zonen || []).map((z) => z.zone)); let i = (zonen || []).length + 1; while (da.has(`k${i}`)) i += 1;
  return [...(zonen || []), { zone: `k${i}`, funktion }];
}

/** Les fassungen enregistrées d'UNE Baustelle et d'UNE KW : la vivante (ou null) et l'historique (ersetzt). */
export function dokuStand(liste, { baustelle, kw }) {
  const meine = (Array.isArray(liste) ? liste : []).filter((d) => d && d.baustelle === baustelle && d.kw === kw)
    .sort((a, b) => (b.fassung || 0) - (a.fassung || 0));
  return { lebend: meine.find((d) => d.zustand !== "ersetzt") || null, historie: meine.filter((d) => d.zustand === "ersetzt") };
}
/** Le mot d'état d'une fassung, pour l'écran. */
export function zustandWort(d) {
  if (!d) return "Vorschau · nicht gespeichert";
  if (d.zustand === "ersetzt") return `Ersetzt am ${deZeit(d.ersetztAm)}`;
  if (d.zustand === "unterschrieben") return `Unterschrieben · eingefroren seit ${deZeit(d.unterschriebenAm)}`;
  const n = (d.unterschriften || []).length, z = (d.zonen || []).length;
  return n ? `Teilweise unterschrieben (${n}/${z}) · eingefroren` : `Gespeichert am ${deZeit(d.geaendertAm)} · noch nicht unterschrieben`;
}

// ------------------------------------------------------------
//  LE GABARIT ET LE DOCUMENT DU MOTEUR PDF (lib/dokument/pdf.js)
// ------------------------------------------------------------
const zelle = (v) => { const s = clean(v); return s || "—"; };   // une cellule vide n'est pas un « zu ergänzen » : la source n'a rien
const leer = (rows, feld) => (rows.length ? rows : [{ leer: true, [feld]: LEER_TEXT }]);   // `leer` : les autres cellules restent blanches (moteur, case « frei »)

/** Le gabarit : en-tête, rubriques, une zone de signature par coordinateur. Une DONNÉE, pas du code. */
export function dokuGabarit(inhalt, zonen = ZONEN_STANDARD) {
  const tab = (titel, tabelle, spalten) => ({ art: "tabelle", titel, tabelle, spalten });
  return {
    id: "projekt-dokumentation", version: "1214", titel: "Projekt-Dokumentation",
    untertitel: inhalt ? `${inhalt.baustelle.titel} · ${inhalt.kw.label}` : null,
    kopf: [{ feld: "projekt", label: "Projekt" }, { feld: "kunde", label: "Auftraggeber" }, { feld: "baustelle", label: "Baustelle" },
      { feld: "projektNr", label: "Projekt-Nr." }, { feld: "kw", label: "Kalenderwoche" }, { feld: "zeitraum", label: "Zeitraum" },
      { feld: "ort", label: "Ort" }, { feld: "stand", label: "Stand der Planung" }],
    abschnitte: [
      { art: "felder", titel: "Zusammenfassung", felder: [{ feld: "personen", label: "Personen" }, { feld: "schichten", label: "Schichten" },
        { feld: "stunden", label: "Stunden (Plan, netto)" }, { feld: "jeFunktion", label: "Stunden je Funktion" }] },
      tab("Personal", "personal", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "name", label: "Name", gewicht: 4 }, { feld: "funktion", label: "Funktion", gewicht: 3 },
        { feld: "zeit", label: "Zeit", gewicht: 2.4 }, { feld: "stunden", label: "Std.", gewicht: 1.3, ausrichtung: "right" }, { feld: "stand", label: "Stand", gewicht: 2.2 }]),
      tab("Anmerkungen", "anmerkungen", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "text", label: "Anmerkung", gewicht: 9 }, { feld: "von", label: "Von", gewicht: 3 }]),
      tab("Anweisungen", "anweisungen", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "art", label: "Art", gewicht: 3 }, { feld: "text", label: "Anweisung", gewicht: 9 }]),
      tab("Material", "material", [{ feld: "name", label: "Material", gewicht: 6 }, { feld: "menge", label: "Menge", gewicht: 2, ausrichtung: "right" }, { feld: "einheit", label: "Einheit", gewicht: 2 }, { feld: "tage", label: "Tage", gewicht: 5 }]),
      tab("Bautagebuch", "bautagebuch", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "text", label: "Eintrag", gewicht: 12 }]),
      tab("Leistungsnachweise", "leistungsnachweise", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "schicht", label: "Schicht", gewicht: 8 }, { feld: "stand", label: "Stand", gewicht: 4 }]),
      tab("Nachträge", "nachtraege", [{ feld: "nr", label: "Nr.", gewicht: 2 }, { feld: "betreff", label: "Betreff", gewicht: 8 }, { feld: "status", label: "Status", gewicht: 3 }]),
      tab("Abweichungen (Storno, Ausfall)", "abweichungen", [{ feld: "datum", label: "Datum", gewicht: 2 }, { feld: "name", label: "Name", gewicht: 5 }, { feld: "grund", label: "Grund", gewicht: 6 }]),
      { art: "hinweis", text: "Erstellt aus dem aktuellen Stand der Planung der Josan-App. Stunden = Plan-Stunden netto (Pause des Plans abgezogen); keine Lohnabrechnung." },
    ],
    unterschriften: zonenNorm(zonen).map((z) => ({ id: z.zone, label: `${z.funktion}${z.name ? ` · ${z.name}` : ""} — Name, Datum, Unterschrift`, art: "zone" })),
  };
}

/** Le document du moteur : champs d'en-tête, tables (cellules jamais vides), signatures posées. */
/** Le nom du fichier téléchargé, lisible : « Wochenbericht_Los-1-Nord_KW50-2026 » (umlauts translittérés, rien d'autre que [A-Za-z0-9-_]). */
export function dokuAkte(inhalt) {
  if (!inhalt || !inhalt.kw) return null;
  const slug = (t) => String(t || "").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss")
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const bst = slug(inhalt.baustelle && inhalt.baustelle.titel) || "Baustelle";
  const m = /^(\d{4})-W(\d{2})$/.exec(String(inhalt.kw.kw || ""));
  return m ? `Wochenbericht_${bst}_KW${Number(m[2])}-${m[1]}` : `Wochenbericht_${bst}`;
}

export function dokuDokument(inhalt, { id = null, unterschriften = [], erstelltAm = null, fassung = 1 } = {}) {
  if (!inhalt) return null;
  const I = inhalt, d = (x) => deDatum(x) || "—";
  const plus = (liste, text, feld) => (clean(text) ? [...liste, ...String(text).split(/\n+/).map((t) => clean(t)).filter(Boolean).map((t) => ({ datum: "Ergänzung", [feld]: t, von: "", art: "Ergänzung" }))] : liste);
  const anm = plus(I.anmerkungen || [], I.ergaenzung && I.ergaenzung.anmerkungen, "text");
  const anw = plus(I.anweisungen || [], I.ergaenzung && I.ergaenzung.anweisungen, "text");
  return {
    id: id || `doku-${I.projekt.id}-${I.baustelle.id}-${I.kw.kw}`, vorlage: "projekt-dokumentation", vorlageVersion: "1214",
    akte: dokuAkte(I), version: Number(fassung) > 0 ? Number(fassung) : 1,
    erstelltAm: erstelltAm || I.stand || null,
    felder: {
      projekt: zelle(I.projekt.titel), kunde: zelle(I.projekt.kunde), baustelle: zelle(I.baustelle.titel), projektNr: zelle(I.baustelle.projektNr || I.projekt.pnr),
      kw: I.kw.label, zeitraum: I.kw.zeitraum, ort: zelle(I.baustelle.ort), stand: I.stand ? deZeit(I.stand) : "—",
      personen: String(I.summe.personen), schichten: String(I.summe.schichten), stunden: stundenText(I.summe.stunden),
      jeFunktion: I.summe.jeFunktion.length ? I.summe.jeFunktion.map((f) => `${f.funktion}: ${stundenText(f.stunden)}`).join(" · ") : LEER_TEXT,
    },
    tabellen: {
      personal: leer(I.personal.map((p) => ({ datum: `${p.tag} ${d(p.datum)}`, name: zelle(p.name), funktion: zelle(p.funktion), zeit: p.von && p.bis ? `${p.von}–${p.bis}` : "—", stunden: stundenText(p.stunden), stand: zelle(p.stand) })), "name"),
      anmerkungen: leer(anm.map((x) => ({ datum: x.datum === "Ergänzung" ? x.datum : d(x.datum), text: zelle(x.text), von: zelle(x.von) })), "text"),
      anweisungen: leer(anw.map((x) => ({ datum: x.datum === "Ergänzung" ? x.datum : d(x.datum), art: zelle(x.art), text: zelle(x.text) })), "text"),
      material: leer((I.material || []).map((m) => ({ name: zelle(m.name), menge: String(m.menge).replace(".", ","), einheit: zelle(m.einheit), tage: zelle(m.tage) })), "name"),
      bautagebuch: leer((I.bautagebuch || []).map((x) => ({ datum: d(x.datum), text: zelle(x.text) })), "text"),
      leistungsnachweise: leer((I.leistungsnachweise || []).map((x) => ({ datum: `${x.tag} ${d(x.datum)}`, schicht: zelle(x.schicht), stand: zelle(x.stand) })), "schicht"),
      nachtraege: leer((I.nachtraege || []).map((x) => ({ nr: zelle(x.nr), betreff: zelle(betreffAnzeige(x.betreff)), status: zelle(x.status) })), "betreff"),
      abweichungen: leer((I.abweichungen || []).map((x) => ({ datum: `${x.tag} ${d(x.datum)}`, name: zelle(x.name), grund: zelle(x.grund) })), "name"),
    },
    // Wortlaut 218/260 : seules les signatures DESSINÉES par une personne ; nom en clair et fonction sur la ligne
    unterschriften: (Array.isArray(unterschriften) ? unterschriften : []).filter((s) => s && s.bild && s.zone)
      .map((s) => ({ zone: s.zone, name: [clean(s.name), clean(s.funktion)].filter(Boolean).join(" · "), zeit: s.zeit, bild: s.bild })),
  };
}

// ------------------------------------------------------------
//  LES DROITS (miroir du serveur ; le serveur rejuge : 42501)
// ------------------------------------------------------------
/** Lire : le module Projekte ouvert au profil. Écrire / signer : un droit d'écriture du chantier. */
export function dokuRechte({ darf, recht, drole }) {
  const d = (b) => { try { return !!darf(b, drole); } catch { return false; } };
  const r = (n, std) => { try { return !!recht(n, drole, std); } catch { return false; } };
  const schreiben = d("projekte") || d("nachtrag") || d("plan") || r("baustellen.write", ["master", "chefin", "teamleiter", "einsatzleiter"]);
  return { lesen: true, erzeugen: schreiben, unterschreiben: schreiben };
}

// ------------------------------------------------------------
//  CE QUE L'ÉCRAN MONTRE — la règle « fidèle au plan ACTUEL, une seule version vivante, figé après signature ».
// ------------------------------------------------------------
const stabil = (v) => (Array.isArray(v) ? v.map(stabil) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabil(v[k])])) : v); const stabilText = (v) => (v === undefined ? "" : JSON.stringify(stabil(JSON.parse(JSON.stringify(v))))); const ohneStand = (i) => (i ? stabilText({ ...i, stand: null, ergaenzung: null }) : "");   /* AUTO-TERRAIN (14.12) : clés triées à toute profondeur (le jsonb du serveur les réordonne), tableaux dans l'ordre */
/** Deux contenus sont-ils les mêmes (hors instant de calcul et hors ajouts tapés) ? */
export const inhaltGleich = (a, b) => ohneStand(a) === ohneStand(b);

/**
 * @param {object|null} lebend      la fassung vivante enregistrée (ou null)
 * @param {object|null} berechnet   `dokuInhalt(...)` sur le plan ACTUEL
 * @param {object|null} ergaenzung  les ajouts en cours de frappe (null = ceux de la fassung, sinon vides)
 * → { inhalt, eingefroren, veraltet, unterschreibbar }
 *   · signée (même une seule zone) : le contenu ENREGISTRÉ, figé — le plan peut bouger, le document non ;
 *   · sinon : le contenu RECALCULÉ sur le plan actuel ; `veraltet` dit que l'enregistré n'est plus le plan (on ne
 *     signe pas un contenu qui n'est pas celui qu'on voit : il faut « Speichern » d'abord).
 */
export function dokuAnsicht({ lebend = null, berechnet = null, ergaenzung = null } = {}) {
  const signiert = !!(lebend && (lebend.zustand === "unterschrieben" || (lebend.unterschriften || []).length));
  if (signiert) return { inhalt: lebend.inhalt, eingefroren: true, veraltet: false, unterschreibbar: lebend.zustand === "gespeichert" };
  const erg = ergaenzung || (lebend && lebend.inhalt && lebend.inhalt.ergaenzung) || { anmerkungen: "", anweisungen: "" };
  const inhalt = berechnet ? mitErgaenzung(berechnet, erg) : null;
  const veraltet = !!(lebend && inhalt && (!inhaltGleich(lebend.inhalt, inhalt)
    || stabilText(lebend.inhalt.ergaenzung || {}) !== stabilText(inhalt.ergaenzung || {})));
  return { inhalt, eingefroren: false, veraltet, unterschreibbar: !!lebend && !veraltet };
}
