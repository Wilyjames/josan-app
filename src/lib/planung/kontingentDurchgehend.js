// ============================================================
//  20.11.2026 · PLANUNG NACH VERTRAG — DURCHGEHEND (ordre du propriétaire :
//  « Où est-ce qu'on peut cliquer sur Für diese Woche ? Où sont les écrans ? »).
//  Interrupteur `planung:vertrag_kontingent_durchgehend_1120`, AUS par défaut,
//  et seulement avec `planung:vertrag_kontingent_1119` AN.
//
//  Le hotfix du 19.11 (vertragsKontingent.js) avait trois limites :
//   1. la tolérance de 15 % était écrite en dur ;
//   2. le blocage n'était jugé qu'à l'écran (`setP`) ;
//   3. le déblocage vivait dans la page.
//  Sous la NOUVELLE clé :
//   A. LA TOLÉRANCE est un réglage d'entreprise (read_from, écran « Planung nach
//      Vertrag », RPC vertrag_kontingent_regelung_setzen) : vertragsKontingent.js
//      (`kontingentToleranz`) la lit pour la pastille, les messages et le blocage.
//   B. LE DÉBLOCAGE DURABLE : chaque Freigabe est enregistrée au serveur (table
//      vertrag_kontingent_freigaben, RPC vertrag_kontingent_freigabe_setzen /
//      _zuruecknehmen, droit sonder.vertrag_kontingent_freigabe), relue au
//      chargement des semaines, retirable. Le serveur écrit la ligne du Verlauf.
//   C. LA PORTE D'ÉCRITURE. `kontingentSchreibTor` est appelée par la porte de
//      la semaine (`wocheAblage.ablegen`, data/repositories/planung.js), juste
//      après la porte ArbZG : TOUT chemin qui pose des personnes dans une semaine
//      (écran, import, copie, assistant en lot, Übernahme, chaîne, nouvelle
//      semaine…) passe par elle. Une écriture qui fait MONTER les heures d'une
//      personne au-delà de la tolérance, sans Freigabe pour (personne, semaine),
//      est refusée EN ENTIER, avec la liste des personnes et l'endroit où
//      débloquer. Jamais bloqué : la tolérance, sans contrat, un nom inconnu,
//      un retrait, un geste qui n'ajoute pas d'heures. Le blocage lui-même reste
//      la clé du 19.11 (`…_sperre_1119`), que l'écran allume et éteint.
//
//  AUS : la porte rend `null` sans rien lire, le hörer ne fait rien, aucune
//  lecture ne part — l'app d'hier. Rien ici n'écrit la paie (le quota est LU).
// ============================================================
import { kontingentAn, kontingentSperreAn, kontingentUrteil, kontingentText, kontingentFreigabe,
  kontingentFreigabeVormerken, kontingentFreigabeEntfernen, kontingentFreigabenErsetzen, kontingentFreigabeEreignis,
  _kontingentFreigabeHoererSetzen, kontingentToleranz, durchgehendSchalterAn, kontingentWochenMerken, kontingentMonatAn, kontingentWochenErgaenzen,
  KONTINGENT_DURCHGEHEND_SCHALTER, KONTINGENT_FREIGABE_WO, KONTINGENT_TEXT, STUFE } from "./vertragsKontingent.js";
import { weekAuslastung, weekEinsaetze, geplanteSchicht } from "../woche.js";
import { namensSchluessel, clean } from "../format.js";
import { maByName } from "../lohn.js"; import { weekTagFor } from "../dates.js";

export { KONTINGENT_DURCHGEHEND_SCHALTER };
/** Au plus tant de semaines par lecture (la RPC refuse au-delà). */
export const FREIGABEN_JE_LESUNG = 60;
const PAUSE_NACH_FEHLER_MS = 60000;
export const FREIGABE_RPC = Object.freeze({ lesen: "vertrag_kontingent_freigaben_lesen", setzen: "vertrag_kontingent_freigabe_setzen",
  zuruecknehmen: "vertrag_kontingent_freigabe_zuruecknehmen" });

/** L'écran, la Freigabe durable et la relecture : la clé durchgehend ET la clé principale du 19.11. */
export function kontingentDurchgehendAn(schalter = null) {
  try { return durchgehendSchalterAn(schalter) && kontingentAn(schalter); } catch { return false; }
}
/** La porte d'écriture : en plus, le blocage (clé `…_sperre_1119`). */
export function durchgehendSperreAn(schalter = null) {
  try { return kontingentDurchgehendAn(schalter) && kontingentSperreAn(schalter); } catch { return false; }
}

// ---------- Les dépendances (l'app par défaut ; un banc les remplace) ----------
let bank = {};
async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || String(error));
  return data;
}
const lesenStd = (wochen) => (bank.lesen || ((w) => rpc(FREIGABE_RPC.lesen, { p_wochen: w })))(wochen);
const setzenStd = (f) => (bank.setzen || ((x) => rpc(FREIGABE_RPC.setzen, { p_woche: x.woche, p_ma_ref: x.maRef, p_name: x.name || null,
  p_ist_min: Number.isFinite(x.istMin) ? x.istMin : null, p_soll_min: Number.isFinite(x.sollMin) ? x.sollMin : null, p_von_name: x.von || null })))(f);
const zurueckStd = (f) => (bank.zuruecknehmen || ((x) => rpc(FREIGABE_RPC.zuruecknehmen, { p_woche: x.woche, p_ma_ref: x.maRef, p_von_name: x.von || null })))(f);
async function protokollStd(e) {
  if (bank.protokoll) return bank.protokoll(e);
  const { logEreignis } = await import("../verlauf.js");
  return logEreignis(e);
}

// ---------- Les Stammdaten et les semaines de l'écran (posées par App.jsx) ----------
let sdAktuell = null; let wochenAktuell = new Map();
const geladen = new Set();
let pauseBis = 0;

/** App.jsx, à chaque changement de `data` : retient les Stammdaten (la porte d'écriture n'en a pas
 *  d'autres) et, sous AN, relit une fois les Freigaben durables des semaines chargées. */
export function kontingentDurchgehendMerken({ sd = null, weeks = null, dispo = true } = {}) {
  sdAktuell = sd || null; dispoAktuell = dispo !== false; kontingentWochenMerken(weeks); wochenAktuell = new Map((weeks || []).filter((w) => w && clean(w.tag)).map((w) => [clean(w.tag), w]));   // HF2b 20.11 : les semaines de l'écran, base de la porte quand la page n'en a pas
  if (!dispo || !kontingentDurchgehendAn()) return null; kontingentMonateVorladen();   // 22.11 (8) : les semaines du mois que la page n'a pas (clé du mois ; AUS : rien) · HF2b 20.11 : un Mitarbeiter ne lit pas les Freigaben (la RPC les réserve à la Disposition : 403)
  if (Date.now() < pauseBis) return null;
  const tags = [...new Set((weeks || []).map((w) => clean(w && w.tag)).filter((t) => t && !geladen.has(t)))];
  if (!tags.length) return null;
  return kontingentFreigabenLaden(tags).catch((e) => {
    pauseBis = Date.now() + PAUSE_NACH_FEHLER_MS;
    console.warn("[kontingent] Freigaben nicht gelesen", (e && e.message) || e);
  });
}

const zeileZuFreigabe = (z) => ({ maRef: z.ma_ref, woche: z.woche, name: z.name || "", von: z.von_name || z.von_drole || "",
  am: z.angelegt_am || null, istMin: z.ist_min ?? null, sollMin: z.soll_min ?? null });

/** Lit les Freigaben durables des semaines `tags` et les pose dans la page (elles remplacent les durables
 *  déjà lues de ces semaines). Rend le nombre lu. Une lecture tombée lève (rien n'est marqué lu). */
export async function kontingentFreigabenLaden(tags, { lesen = null } = {}) {
  const liste = [...new Set((tags || []).map(clean).filter(Boolean))];
  let n = 0;
  for (let i = 0; i < liste.length; i += FREIGABEN_JE_LESUNG) {
    const teil = liste.slice(i, i + FREIGABEN_JE_LESUNG);
    const zeilen = ((await (lesen || lesenStd)(teil)) || []).filter((z) => z && clean(z.ma_ref) && clean(z.woche));
    kontingentFreigabenErsetzen(teil, zeilen.map(zeileZuFreigabe));
    n += zeilen.length;
    for (const t of teil) geladen.add(t);
  }
  return n;
}

/** L'écran (tableau « Woche », panneau de la pastille) : enregistre une Freigabe au serveur, puis la pose
 *  dans la page. Lève si le serveur refuse (droit, réseau) : rien n'est posé. Le serveur écrit le Verlauf. */
export async function kontingentFreigabeGeben({ maRef, woche, name = "", urteil = null, von = "" } = {}, { setzen = null } = {}) {
  if (!clean(maRef) || !clean(woche)) throw new Error("Freigabe: Woche und Mitarbeiter angeben.");
  const u = urteil || {};
  const z = await (setzen || setzenStd)({ woche: clean(woche), maRef: clean(maRef), name: clean(name), von: clean(von),
    istMin: Number.isFinite(u.istMin) ? u.istMin : null, sollMin: Number.isFinite(u.sollMin) ? u.sollMin : null });
  if (!z) throw new Error("Freigabe: Planung nach Vertrag ist aus.");
  return kontingentFreigabeVormerken({ ...zeileZuFreigabe({ ...z, ma_ref: z.ma_ref || maRef, woche: z.woche || woche }), dauerhaft: true });
}

/** Retire une Freigabe (serveur, puis page). Rend vrai si une Freigabe active a été retirée. Lève sur refus. */
export async function kontingentFreigabeZuruecknehmen({ maRef, woche, von = "" } = {}, { zuruecknehmen = null } = {}) {
  if (!clean(maRef) || !clean(woche)) return false;
  const r = await (zuruecknehmen || zurueckStd)({ woche: clean(woche), maRef: clean(maRef), von: clean(von) });
  if (!r) throw new Error("Freigabe: Planung nach Vertrag ist aus.");
  kontingentFreigabeEntfernen(maRef, woche);
  return !!r.zurueckgenommen;
}

/** Le hörer : une Freigabe posée par la question de `setP` (vertragsKontingent.kontingentFreigabeVormerken) part au
 *  serveur. Refus ou réseau : elle vaut pour cette session (comme le 19.11) et la trace part du client. */
export async function kontingentFreigabeSpeichern(e, urteil = null) {
  if (!e || !clean(e.maRef) || !clean(e.woche)) return false;
  try {
    await kontingentFreigabeGeben({ maRef: e.maRef, woche: e.woche, name: e.name, urteil, von: e.von });
    return true;
  } catch (err) {
    console.warn("[kontingent] Freigabe nicht gespeichert — gilt nur in dieser Sitzung", (err && err.message) || err);
    try { await protokollStd(kontingentFreigabeEreignis(e, urteil)); } catch { /* la trace du client, au mieux */ }
    return false;
  }
}
let letzteSpeicherung = Promise.resolve(null);
_kontingentFreigabeHoererSetzen((e, f) => {
  if (!kontingentDurchgehendAn()) return;
  letzteSpeicherung = kontingentFreigabeSpeichern(e, f && f.urteil);
});

// ---------- « Planung nach Vertrag öffnen » (la pastille → l'écran des Stammdaten) ----------
//  L'écran prend la demande à son montage ; elle vaut 10 s (le double montage du mode strict de React la voit aussi).
let anfrage = null;
export function planungNachVertragAnfordern(woche = "") { anfrage = { woche: clean(woche), bis: Date.now() + 10000 }; }
export function planungNachVertragAnfrageNehmen() { return anfrage && Date.now() < anfrage.bis ? { woche: anfrage.woche } : null; }

// ---------- Le jugement d'une écriture (pur) ----------
const montagVon = (week) => {
  const m = week && week.monday; if (!m) return null;
  const s = String(m); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(m); if (isNaN(d)) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Les personnes que l'écriture `alt → neu` fait MONTER au-delà de la tolérance (sans regarder les Freigaben).
 *  Rend `[{ name, maRef, urteil, text }]`. Sans contrat, nom inconnu, tolérance, heures égales ou en baisse : rien. */
export function kontingentUeberschreitungen({ alt = null, neu = null, sd = null, toleranz = null, tt = (x) => x } = {}) {
  const out = [];
  if (!neu || !Array.isArray(neu.blocks) || !sd) return out;
  const vor = alt && Array.isArray(alt.blocks) ? weekAuslastung(alt) : {};
  const nach = weekAuslastung(neu);
  const montag = montagVon(neu);
  const personen = new Map();
  for (const e of weekEinsaetze(neu)) {
    if (!e || !e.name || !geplanteSchicht(e)) continue;
    const k = namensSchluessel(e.name);
    if (k && !personen.has(k)) personen.set(k, { name: e.name, maId: clean(e.maId) });
  }
  for (const [k, p] of personen) {
    const nachher = nach[k] || 0, vorher = vor[k] || 0;
    if (!(nachher > vorher)) continue;   // un retrait, un geste qui n'ajoute pas d'heures
    const ma = (p.maId && ((sd.mitarbeiter) || []).find((m) => m && clean(m.id) === p.maId)) || maByName(sd, p.name) || null;
    if (!ma) continue;   // un nom inconnu : la porte des personnes le juge déjà
    const u = kontingentUrteil(sd, ma, nachher, montag, toleranz, { week: neu, name: p.name, alt: alt && Array.isArray(alt.blocks) ? alt : null });   // HF 22.11 : contrat au mois → jugé au mois (clé planung:vertrag_kontingent_monat_1122)
    if (u.stufe !== STUFE.UEBER) continue;   // frei, toleranz, ohne_vertrag : jamais bloqué
    out.push({ name: p.name, maRef: clean(ma.id) || p.maId || p.name, urteil: u,
      text: `${kontingentText(u, tt)} — ${tt(KONTINGENT_TEXT.gesperrt)}` });
  }
  return out;
}

/**
 *  LA PORTE D'ÉCRITURE DE LA SEMAINE. `null` = l'écriture passe ; sinon le motif du refus (rien n'est écrit).
 *  Un lot (copie, import, assistant) est refusé EN ENTIER, avec la liste des personnes en cause : écarter
 *  des cases en silence changerait ce que l'utilisateur a demandé (une copie qui n'en est plus une).
 *  Avant de refuser, les Freigaben durables de la semaine sont relues (un autre poste a pu les donner).
 */
export async function kontingentSchreibTor({ tag = null, alt = null, neu = null, sd = null, schalter = null,
  lesen = null, tt = (x) => x } = {}) {
  if (!durchgehendSperreAn(schalter)) return null; if (!dispoAktuell && kontingentMonatAn(schalter)) return null;   // AUS : rien n'est lu ni jugé · HF 22.11 (4, clé planung:vertrag_kontingent_monat_1122) : un compte Mitarbeiter ne planifie personne, la porte ne l'arrête jamais
  const stamm = sd || sdAktuell;
  if (!stamm || !neu || !Array.isArray(neu.blocks)) return null;
  const woche = clean(neu.tag) || clean(tag) || montagVon(neu) || ""; await kontingentMonatSichern(neu, schalter);   // 22.11 (8) : le mois compté en entier (clé du mois ; AUS : aucune lecture)
  const basis = alt && Array.isArray(alt.blocks) ? alt : (wochenAktuell.get(woche) || null);   /* HF2b 20.11 (ordre du propriétaire) : SANS base de fusion, la porte jugeait chaque heure de la semaine comme neuve et refusait tout geste ; elle juge contre la semaine de l'écran (aucune relecture : le CAS du n°428 reste intact) — semaine inconnue de l'écran (copie, import vers une autre semaine) : tout est neuf, comme avant */
  const offen = kontingentUeberschreitungen({ alt: basis, neu, sd: stamm, toleranz: kontingentToleranz(schalter), tt });
  if (!offen.length) return null;
  if (offen.some((o) => !kontingentFreigabe(o.maRef, woche))) {
    try { await kontingentFreigabenLaden([woche], { lesen }); } catch { /* lecture tombée : seules les Freigaben déjà lues valent */ }
  }
  const rest = offen.filter((o) => !kontingentFreigabe(o.maRef, woche));
  if (!rest.length) return null;
  return `${rest.map((o) => `${o.name}: ${o.text}`).join("; ")} — ${tt(KONTINGENT_FREIGABE_WO)}`;
}

/** Bancs seulement. */
export function _durchgehendFuerBank({ lesen = null, setzen = null, zuruecknehmen = null, protokoll = null, sd = undefined, wochenLesen = null } = {}) {
  bank = { lesen, setzen, zuruecknehmen, protokoll, wochenLesen }; geladen.clear(); pauseBis = 0; anfrage = null; nachgeladen.clear(); kontingentWochenErgaenzen(null);
  if (sd !== undefined) sdAktuell = sd;
}
export function _durchgehendLetzteSpeicherung() { return letzteSpeicherung; }

// ============================================================
//  HOTFIX 22.11.2026 (4) · LE LOT EST JUGÉ AVANT L'ÉCRITURE ET AVANT LES NOTIFICATIONS.
//  Ordre du propriétaire : « Planung nach Vertrag créait des problèmes au niveau des Bestätigungen
//  et des comptes des travailleurs. »
//  Constat : Tag duplizieren, Übertragen et Team vom Vortag écrivent par `mut` puis préviennent
//  aussitôt chaque personne posée (« bitte bestätigen »). La porte ci-dessus ne jugeait qu'à
//  l'enregistrement : refusé, rien n'était au serveur, mais le Mitarbeiter avait déjà reçu la
//  demande de confirmer une Schicht qui n'existe pas.
//  `kontingentLotSperre` rend le MÊME motif que la porte (ou "" : le geste peut écrire), sans
//  attendre : l'écran le lit avant `mut`. Les Freigaben connues de la page valent.
//  `block` : le Kasten d'APRÈS, ou une fonction qui le construit (appelée seulement clé AN).
//  Sous read_from["planung:vertrag_kontingent_monat_1122"] ; éteinte : "" sans rien construire.
//  Un bloc qui ne se construit pas : "" (la porte d'écriture reste là).
// ============================================================
let dispoAktuell = true;
export function kontingentLotSperre({ week = null, bi = 0, block = null, sd = null, schalter = null, tt = (x) => x } = {}) {
  try {
    if (!kontingentMonatAn(schalter) || !durchgehendSperreAn(schalter)) return "";
    const stamm = sd || sdAktuell;
    if (!stamm || !week || !Array.isArray(week.blocks)) return "";
    const b = typeof block === "function" ? block() : block;
    if (!b) return "";
    const neu = { ...week, blocks: week.blocks.map((x, i) => (i === bi ? b : x)) };
    const woche = clean(week.tag) || montagVon(week) || "";
    const rest = kontingentUeberschreitungen({ alt: week, neu, sd: stamm, toleranz: kontingentToleranz(schalter), tt })
      .filter((o) => !kontingentFreigabe(o.maRef, woche));
    return rest.length ? `${rest.map((o) => `${o.name}: ${o.text}`).join("; ")} — ${tt(KONTINGENT_FREIGABE_WO)}` : "";
  } catch { return ""; }
}

// 22.11 (5) · L'ÉCRAN NE S'ÉCARTE PLUS DU SERVEUR. Refusée par la porte, la semaine restait modifiée à l'écran ;
// chaque geste suivant renvoyait la semaine entière, toujours refusée : plus rien ne s'enregistrait et tout
// disparaissait au rechargement. `kontingentWocheSperre` juge `alt → neu` (deux semaines) AVANT que l'écran change :
// même motif que la porte, ou "". Appelée par `updateWeek` et « Woche kopieren » (App.jsx). Compte Mitarbeiter,
// clé éteinte, blocage éteint, rien qui monte : "". Même clé (planung:vertrag_kontingent_monat_1122).
export function kontingentWocheSperre({ alt = null, neu = null, sd = null, schalter = null, tt = (x) => x } = {}) {
  try {
    if (!dispoAktuell || !kontingentMonatAn(schalter) || !durchgehendSperreAn(schalter)) return "";
    const stamm = sd || sdAktuell;
    if (!stamm || !neu || !Array.isArray(neu.blocks)) return "";
    const woche = clean(neu.tag) || montagVon(neu) || "";
    const rest = kontingentUeberschreitungen({ alt: alt && Array.isArray(alt.blocks) ? alt : null, neu, sd: stamm, toleranz: kontingentToleranz(schalter), tt })
      .filter((o) => !kontingentFreigabe(o.maRef, woche));
    return rest.length ? `${rest.map((o) => `${o.name}: ${o.text}`).join("; ")} — ${tt(KONTINGENT_FREIGABE_WO)}` : "";
  } catch { return ""; }
}

// ============================================================
//  HOTFIX 22.11.2026 (8) · LE MOIS EST COMPTÉ EN ENTIER À LA PORTE D'ÉCRITURE.
//  Le jugement au mois ne connaissait que les semaines chargées par la page (les premières secondes
//  après l'ouverture, une semaine d'archive) : un dépassement pouvait passer sans Freigabe.
//  Avant de juger, la porte lit les semaines du mois que la page n'a pas — UNE lecture groupée
//  (`wochenLesen`, sans toucher la base de fusion), gardée 2 minutes. Une semaine que la page tient
//  l'emporte toujours (elle porte les gestes pas encore relus). Lecture tombée : la porte juge avec
//  ce qu'elle connaît. Sous la clé planung:vertrag_kontingent_monat_1122 ; éteinte : aucune lecture.
// ============================================================
const nachgeladen = new Map();   // tag → { bis, woche }
const NACHGELADEN_MS = 120000;
/** Les tags des semaines qui touchent les mois civils de la semaine `week` (lundi → dimanche), dans l'ordre. */
export function monatsWochenTags(week) {
  const iso = montagVon(week); if (!iso) return [];
  const [j, m, t] = iso.split("-").map(Number); const mo = new Date(j, m - 1, t); if (isNaN(mo)) return [];
  const so = new Date(j, m - 1, t + 6); const tags = [];
  for (const [jj, mm] of [[mo.getFullYear(), mo.getMonth()], [so.getFullYear(), so.getMonth()]]) {
    const erster = new Date(jj, mm, 1); const letzter = new Date(jj, mm + 1, 0);
    const d = new Date(jj, mm, 1 - ((erster.getDay() + 6) % 7));
    for (; d <= letzter; d.setDate(d.getDate() + 7)) { const tag = weekTagFor(new Date(d)); if (tag && !tags.includes(tag)) tags.push(tag); }
  }
  return tags;
}
/** Lit ce qui manque du mois de `neu` et le donne au jugement. Rend le nombre de semaines lues (0 : rien à lire, clé éteinte). Ne lève jamais. */
export async function kontingentMonatSichern(neu, schalter = null) {
  try {
    if (!kontingentMonatAn(schalter) || !neu) return 0;
    const tags = monatsWochenTags(neu).filter((t) => t !== clean(neu.tag) && !wochenAktuell.has(t));
    const fehlen = tags.filter((t) => !(nachgeladen.has(t) && Date.now() < nachgeladen.get(t).bis));
    if (fehlen.length) {
      try {
        const lesen = bank.wochenLesen || (async (liste) => (await import("../../data/repositories/planung.js")).wochenLesen(liste, { basis: false }));
        const r = await lesen(fehlen);
        fehlen.forEach((t, i) => nachgeladen.set(t, { bis: Date.now() + NACHGELADEN_MS, woche: (r && r[i]) || null }));
      } catch { /* lecture tombée : on juge avec ce qu'on connaît */ }
    }
    extraSetzen();
    return fehlen.length;
  } catch { return 0; }
}

const extraSetzen = () => kontingentWochenErgaenzen([...nachgeladen.entries()].filter(([t, x]) => x && x.woche && !wochenAktuell.has(t)).map(([, x]) => x.woche));
/** À chaque changement des semaines de la page (Disposition) : précharge, sans attendre, les semaines des mois
 *  affichés que la page n'a pas — la pastille et les jugements de l'écran comptent alors le mois entier.
 *  Une lecture groupée, au plus 60 semaines, une seule fois par 2 minutes et par semaine. Ne lève jamais. */
export function kontingentMonateVorladen(schalter = null) {
  try {
    if (!kontingentMonatAn(schalter)) return null;
    const tags = new Set();
    for (const w of wochenAktuell.values()) for (const t of monatsWochenTags(w)) if (!wochenAktuell.has(t)) tags.add(t);
    const fehlen = [...tags].filter((t) => !(nachgeladen.has(t) && Date.now() < nachgeladen.get(t).bis)).slice(0, 60);
    extraSetzen();
    if (!fehlen.length) return null;
    fehlen.forEach((t) => nachgeladen.set(t, { bis: Date.now() + NACHGELADEN_MS, woche: null }));   // en vol : pas de seconde lecture
    const lesen = bank.wochenLesen || (async (liste) => (await import("../../data/repositories/planung.js")).wochenLesen(liste, { basis: false }));
    return Promise.resolve(lesen(fehlen)).then((r) => { fehlen.forEach((t, i) => nachgeladen.set(t, { bis: Date.now() + NACHGELADEN_MS, woche: (r && r[i]) || null })); extraSetzen(); return fehlen.length; })
      .catch(() => { fehlen.forEach((t) => nachgeladen.delete(t)); return 0; });
  } catch { return null; }
}
