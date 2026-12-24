// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — LES LECTURES D'UN INTÉRIEUR : elles tiennent, et une source absente dit POURQUOI
//  (clé fix:planspiel_innen_grund_1222, AUS par défaut ; fiche docs/schalter/fix-planspiel-innen-grund-1222.md).
//  AVANT : les couches de host/innen*.js rendent null sans motif (droit, panne, source jamais branchée : même « nicht gelesen ») ;
//  et une clé du magasin tombée rend une liste VIDE (sGet ne jette pas) : « Keine Einträge. » alors que rien n'a été lu.
//  AN, autour des mêmes lectures, sans lecture neuve ni droit élargi ni écriture :
//   · au plus FRIST_MS par intérieur, un nouvel essai après un échec passager ;
//   · une source dont la clé est tombée n'est plus une liste vide : la dernière valeur bonne de ce compte, ce profil, ce jour,
//     avec SON heure ; sinon « nicht gelesen » et le motif ;
//   · chaque source manquante : « kein Recht », « keine Quelle » (avec ce qui la réparerait), « nicht gelesen » + motif ;
//   · toutes lues et vides : « Noch nichts erfasst. ».
//  AUS : la chaîne de lecture est appelée telle quelle et le modèle rendu est le même objet.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";
import { kontoAktuell } from "../../../../../lib/storage.js";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { quellenStand, GRUND_TEXT, FRIST_MS, GLEICH_NOCHMAL_MS } from "../quellen/halten.js";
import { quelleWort } from "../../../lesen/innen/quelleWort.js";
import { leerKurz } from "./leer.js";
import { liveSatz } from "./live.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
import { innenModell1222An } from "../../innenW3Lesen1222.js";
export { leerKurz };

export const INNEN_GRUND_SCHALTER = "fix:planspiel_innen_grund_1222";
export function innenGrundAn(an = schalterAn) { try { return an(INNEN_GRUND_SCHALTER) === true; } catch { return false; } }

/** domaine → source → les vues exigées par la lecture (les mêmes que dans host/innen*.js, jamais plus) et ses clés du magasin.
 *  `server: true` : le serveur décide du droit et son refus arrive sans motif. */
const s = (sicht, key, server = false) => Object.freeze({ sicht, key, server });
export const INNEN_QUELLEN = Object.freeze({
  kraftstoff: { leitstand: s([], ["state:fuelreq"]), fahrzeuge: s([], ["state:fuhrpark"]) },
  fuhrpark: { uebersicht: s([], ["state:fuhrpark"]), fahrten: s([], ["state:fuhrpark", "state:fuelreq"]) },
  material: { uebersicht: s([], ["state:material"]), verwaltung: s(["psakleidung"], ["state:verwaltung"]) },
  unterkunft: { unterkuenfte: s([], ["state:unterkunft"]) },
  fahrgemeinschaft: { fahrgemeinschaften: s([], ["state:fahrgemeinschaften"]), vorschlaege: s([], ["state:fahrgemeinschaft_vorschlaege"]), probleme: s([], ["state:fahrgemeinschaft_probleme"]) },
  qm: { nichtkonformitaeten: s([], ["state:nichtkonformitaeten"]), auditmappen: s(["auditmappe"], ["state:auditmappen"]), schulungen: s(["schulungen"], ["state:verwaltung"]), unfaelle: s([], [], true) },
  antraege: { antraege: s(["antr"], ["state:sonstige_antraege"]) },
  finanzen: { rechnreg: s([], ["state:rechnreg"]) },
  kommunikation: { nachrichten: s([], ["state:dispomsgs"], true), faeden: s([], ["state:dispomsgs"], true) },
  verwaltung: { verwaltung: s([], ["state:verwaltung"]) },
  berichte: { tbStand: s(["berichte"], [], true) },
  wochenplan: { sperren: s(["plan"], ["state:antraege"]) },
  mitarbeiter: { antraege: s(["antr"], ["state:sonstige_antraege"]), tankanfragen: s(["fuel"], ["state:fuelreq"]), tagesberichte: s(["berichte", "stamm"], [], true), ln: s(["ln"], ["state:ln"]),
    unterkunft: s(["unterkunft"], ["state:unterkunft"]), fahrgemeinschaft: s(["fahrgemeinschaft"], ["state:fahrgemeinschaft"]), nachrichten: s(["msgs"], ["state:msgs"]) },
  baustelle: { fahrzeuge: s(["fzliste"], ["state:fuhrpark"]), tagesberichte: s(["berichte", "stamm"], [], true), ln: s(["ln"], ["state:ln"]), unterkunft: s(["unterkunft"], ["state:unterkunft", "state:unterkunft_zuordnungen"]) },
});
/** Les sources communes, lues par la ville : leur motif est celui de la ville (quellen/halten.js). */
const VON_STADT = Object.freeze({ weeks: "leitstand", schichten: "leitstand", material: "leitstand", lager: "leitstand", plan: "leitstand", baustellen: "baustellenNamen", mitarbeiter: "innenStamm", dossiers: "dossiers", live: "netzVerlauf" });
/** Aucune lecture de l'app ne la rend à un intérieur : dite telle quelle, avec ce qui la réparerait (pour le relevé, pas pour l'écran). */
export const OHNE_QUELLE = Object.freeze({
  "qm.einweisungen": { text: "Dafür gibt es noch keine eigene Liste.", reparatur: "Eine eigene Liste der Einweisungen (Person, Datum, Baustelle, gültig bis) ; aujourd'hui elles ne se déduisent que du Wochenplan." },
});

/** Le modèle 1222 lit les Einweisungen dans le Wochenplan (host/innenW3Lesen1222.js#einweisungen) : la phrase « noch nicht in der App » n'est vraie que sans lui. */
const gelesenSeit1222 = (domaene, id, an) => domaene === "qm" && id === "einweisungen" && innenModell1222An(an);

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => (v == null ? "" : String(v).trim());
const FMT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const uhr = (iso) => { const d = new Date(iso || ""); return Number.isNaN(d.getTime()) ? null : FMT.format(d); };

/** Le motif d'une clé tombée, d'après l'état HTTP que lib/leseFehler.js garde. */
export function keyMotiv(f) {
  const st = Number(f && f.status) || 0, roh = String((f && f.roh) || "");
  if (st === 401 || st === 403) return { zustand: "kein_recht", grund: "recht", nochmal: false };
  if (st === 408 || st === 504 || /timeout|57014|zeitüber/i.test(roh)) return { zustand: "nicht_gelesen", grund: "langsam", nochmal: true };
  if (st === 0 && typeof navigator !== "undefined" && navigator.onLine === false) return { zustand: "nicht_gelesen", grund: "offline", nochmal: true };
  return { zustand: "nicht_gelesen", grund: "fehler", nochmal: true };
}

// ---------- la dernière valeur bonne : un seul compte, profil et jour à la fois ----------
let RAUM = "", GUT = new Map();
let PORTEN = null;
const porten = () => PORTEN || { konto: kontoAktuell, fehler: leseFehlerFuer, stadt: quellenStand, jetzt: () => new Date().toISOString(), warten: (ms) => new Promise((ok) => setTimeout(ok, ms)), frist: FRIST_MS };
/** Bancs : portes partielles ; null = les vraies. Oublie tout. */
export function _innenGrundBanc(p = null) { PORTEN = null; const echt = porten(); PORTEN = p ? { ...echt, ...p } : null; RAUM = ""; GUT = new Map(); }

const gefallen = (P, keys) => { try { return keys.length ? P.fehler(keys) : null; } catch { return null; } };

/**
 * `kette()` = les lectures d'hier d'un intérieur (host/innen.js), `basis` = les sources déjà lues par la ville.
 * → les sources du lecteur ; AN : + `quellenGrund` { source: { zustand, grund, gelesenAm } }. AUS : le résultat de `kette()` lui-même.
 */
export async function innenHalten(domaene, kette, { basis = {}, rechte = null, profil = null, heute = "", an = schalterAn } = {}) {
  if (!innenGrundAn(an)) return kette();
  const P = porten(), plan = INNEN_QUELLEN[domaene] || {}, namen = Object.keys(plan);
  const konto = (() => { try { return P.konto(); } catch { return null; } })();
  const raum = `${konto || "-"}|${profil || "-"}|${heute || ""}`;
  if (raum !== RAUM) { RAUM = raum; GUT = new Map(); }
  const darf = (n) => plan[n].sicht.every((v) => Array.isArray(rechte) && rechte.includes(v));
  const nochmal = () => namen.some((n) => { const f = darf(n) && gefallen(P, plan[n].key); return !!f && keyMotiv(f).nochmal; });
  const lauf = (async () => {
    let q = await kette();
    if (nochmal()) { await P.warten(GLEICH_NOCHMAL_MS); q = await kette(); }
    return q;
  })();
  lauf.catch(() => {});
  let zeit = null;
  const zuLangsam = {};
  const q0 = await Promise.race([lauf, new Promise((ok) => { zeit = setTimeout(() => ok(zuLangsam), P.frist); })]);
  clearTimeout(zeit);
  const q = istObj(q0) && q0 !== zuLangsam ? { ...q0 } : { ...(istObj(basis) ? basis : {}) };
  if (raum !== RAUM) return q;   // compte ou profil changé en route : rien n'est gardé
  const am = { ...(istObj(q.quellenAm) ? q.quellenAm : {}) }, grund = {};
  for (const n of namen) {
    const k = `${domaene}.${n}`;
    if (!darf(n)) { GUT.delete(k); grund[n] = { zustand: "kein_recht", grund: "recht", gelesenAm: null }; continue; }
    const f = gefallen(P, plan[n].key);
    if (q[n] != null && !f) { am[n] = am[n] || P.jetzt(); if (konto) GUT.set(k, { wert: q[n], am: am[n] }); continue; }
    const m = q0 === zuLangsam ? { zustand: "nicht_gelesen", grund: "langsam" } : f ? keyMotiv(f) : { zustand: "nicht_gelesen", grund: plan[n].server ? "antwort" : "fehler" };
    // un vide sans motif d'un serveur qui décide du droit peut être un droit RETIRÉ : rien n'est gardé ; sans compte connu non plus
    const vielleichtRecht = m.zustand === "kein_recht" || m.grund === "antwort";
    if (vielleichtRecht) GUT.delete(k);
    const alt = konto && !vielleichtRecht ? GUT.get(k) : null;
    if (alt) { q[n] = alt.wert; am[n] = alt.am; grund[n] = { zustand: "gehalten", grund: m.grund, gelesenAm: alt.am }; }
    else { delete q[n]; delete am[n]; grund[n] = { zustand: m.zustand, grund: m.grund, gelesenAm: null }; }
  }
  // l'état live du Zwilling est lu par la ville pour la Leitung seulement (même règle que host/quellen.js)
  if (domaene === "zwilling" && !rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG)) { delete q.netzVerlauf; grund.live = { zustand: "kein_recht", grund: "recht", gelesenAm: null }; }
  // un profil dit ses écrans (ansichtenVon, la même règle que le menu de l'app) : l'hôte ne passait jamais cette fonction au lecteur
  if (domaene === "profil" && typeof q.ansichtenVon !== "function") q.ansichtenVon = ansichtenVon;
  q.quellenAm = am; q.quellenGrund = grund;
  return q;
}

const SATZ = { ...GRUND_TEXT, antwort: "Keine Antwort, oder dein Profil darf diese Daten nicht lesen." };

/** L'état d'une source que le modèle dit absente. */
function zustandVon(domaene, id, g, an) {
  if (g) return g;
  if (gelesenSeit1222(domaene, id, an)) return zustandVon(domaene, "weeks", null, an);   // C2-SPERRE 23.12 (I.5) : elles se lisent dans le Wochenplan ; ce qui manque est donc le Wochenplan, pas l'app
  if (OHNE_QUELLE[`${domaene}.${id}`]) return { zustand: "keine_quelle", grund: null, gelesenAm: null };
  const stadt = VON_STADT[id];
  if (stadt) { const e = (() => { try { return porten().stadt().find((x) => x && x.quelle === stadt) || null; } catch { return null; } })(); if (e && e.grund) return { zustand: e.zustand === "gehalten" ? "nicht_gelesen" : e.zustand, grund: e.grund, gelesenAm: null }; }
  return { zustand: "nicht_gelesen", grund: null, gelesenAm: null };
}
/** La phrase d'une source, en allemand simple. */
export function grundSatz(domaene, id, z) {
  const wort = quelleWort(id);
  if (z.zustand === "kein_recht") return `${wort}: kein Recht für dein Profil.`;
  if (z.zustand === "keine_quelle") return `${wort}: noch nicht in der App. ${OHNE_QUELLE[`${domaene}.${id}`].text}`;
  if (z.zustand === "aus") return `${wort}: ausgeschaltet.`;
  if (z.zustand === "gehalten") return `${wort}: Stand von ${uhr(z.gelesenAm) || "vorhin"}${uhr(z.gelesenAm) ? " Uhr" : ""}. Neu lesen ging gerade nicht.`;
  return `${wort}: nicht gelesen.${z.grund && SATZ[z.grund] ? ` ${SATZ[z.grund]}` : ""}`;
}

/** Le modèle : chaque source absente ou gardée dit son motif ; `quellenGrund` pour le dessin. AUS, refusé : le même objet. */
export function innenGrundDazu(domaene, modell, quellen, { an = schalterAn } = {}) {
  if (!innenGrundAn(an) || !istObj(modell) || modell.verweigert === true) return modell;
  const G = istObj(quellen) && istObj(quellen.quellenGrund) ? quellen.quellenGrund : {};
  const quellenGrund = {}, texte = [];
  const alt = Array.isArray(modell.nichtGelesen) ? modell.nichtGelesen : [];
  const live = domaene === "zwilling" && istObj(quellen) ? liveSatz(quellen.netzVerlauf) : null;
  if (live) texte.push(live);
  const nichtGelesen = alt.filter((n) => !(live && istObj(n) && n.id === "live")).map((n) => {
    const id = istObj(n) ? n.id : null;
    if (!id || n.text !== `${quelleWort(id)}: nicht gelesen.`) { if (id && id !== "kw" && txt(n.text)) texte.push(txt(n.text)); return n; }   // une phrase déjà écrite par le lecteur reste
    const z = zustandVon(domaene, id, G[id], an);
    // JUMEAU-1, 24.12. : avec le modèle 1222 les Einweisungen se lisent dans le Wochenplan. S'il est là et sans motif, elles sont lues : la phrase « nicht gelesen » était fausse.
    if (gelesenSeit1222(domaene, id, an) && !G[id] && z.zustand === "nicht_gelesen" && !z.grund && istObj(quellen) && Array.isArray(quellen.weeks)) return null;
    quellenGrund[id] = z;
    const text = grundSatz(domaene, id, z);
    texte.push(text);
    return { ...n, text };
  }).filter(Boolean);
  for (const [id, z] of Object.entries(G)) if (z.zustand === "gehalten") { quellenGrund[id] = z; const text = grundSatz(domaene, id, z); nichtGelesen.push({ id, text }); texte.push(text); }
  return { ...modell, nichtGelesen, quellenGrund, quellenTexte: texte };
}

/** Un profil réunit plusieurs domaines : un domaine vide dont la source n'est pas lue n'est pas « 0 Einträge ». AUS : le même objet. */
export function innenBereiche(modell, teile, { an = schalterAn } = {}) {
  if (!innenGrundAn(an) || !istObj(modell) || !istObj(modell.bild1221)) return modell;
  const texte = [...(modell.quellenTexte || [])], je = new Map();
  for (const t of Array.isArray(teile) ? teile : []) {
    const m = t && t.r && t.r.art === "innen" && istObj(t.r.modell) ? t.r.modell : null;
    if (!m || !istObj(m.quellenGrund)) continue;
    je.set(t.domaene, m);
    for (const x of m.quellenTexte || []) if (!texte.includes(x)) texte.push(x);
  }
  const domaenen = (modell.bild1221.domaenen || []).map((d) => {
    const m = je.get(d.domaene);
    return d.zustand === "gelesen" && d.anzahl === 0 && m && OFFEN.has(leerKurz(m, Object.keys(INNEN_QUELLEN[d.domaene] || {}).filter((n) => !OHNE_QUELLE[`${d.domaene}.${n}`]))) ? { ...d, zustand: "nicht gelesen", anzahl: null } : d;
  });
  // les Belege des domaines du profil, une fois chacun
  const belege = new Map(); for (const t of teile || []) for (const w of (t && t.r && istObj(t.r.modell) && t.r.modell.belege1222) || []) if (!belege.has(w.id)) belege.set(w.id, w);
  return { ...modell, quellenTexte: texte, bild1221: { ...modell.bild1221, domaenen }, ...(belege.size ? { belege1222: [...belege.values()] } : {}) };
}
const OFFEN = new Set(["Nicht gelesen.", "Nicht alles gelesen."]);
