// ============================================================
//  Z0 · 24.12.2026 — LE MATIN DE L'ADMINISTRATOR : les invitations qui attendent et la santé du serveur. PUR.
//  Rien n'est mesuré ici : la liste des comptes (admin-accounts « list », comme Stammdaten et Konto), les jobs du serveur
//  (zwilling_ueberwachung_stand, comme « Überwachung ») et les envois de LN (lnMailLaden, comme « LN-Versand »).
//  Pas lu = `null`, l'écran dit « nicht gelesen » ; jamais 0.
// ============================================================
import { einladungAnAlteAdresse } from "../../verwaltung/einladung.js";
import { zielZustand } from "../../stammdaten/kontoUmhaengen.js";
import { ueberwachungBild } from "../../v2/ansicht/ueberwachung/modell.js";
import { jobName } from "../../v2/ansicht/ueberwachung/namen1219.js";
import { SERVER_JOBS_1219, ueberwachungServerAnsichtAn } from "../../v2/ansicht/ueberwachung/server1219.js";
import { folgeVon } from "./folge.js";
import { berlinTag } from "../../../lib/dates.js";

const s = (v) => String(v ?? "").trim(), STD = 3600000, TAG = 24 * STD;
const zeit = (v) => { const t = Date.parse(v || ""); return Number.isFinite(t) ? t : null; };
export const SICHERUNG_JOB = "sicherung-taeglich";

/** Le dernier renvoi connu par compte, d'après le Verlauf des Zugänge. */
function gesendetVon(verlauf) {
  const je = new Map();
  for (const e of Array.isArray(verlauf) ? verlauf : []) {
    if (!e || !["einladung_erneut_gesendet", "zugang_eingeladen"].includes(e.aktion)) continue;
    let id; try { id = s((typeof e.ref === "string" ? JSON.parse(e.ref) : e.ref || {}).userId); } catch { id = ""; }
    const t = zeit(e.ts); if (id && t !== null && !(je.get(id) >= t)) je.set(id, t);
  }
  return je;
}

/**
 *  Les comptes invités qui ne se sont jamais connectés, le plus ancien envoi d'abord.
 *  `lage` : « frisch » (moins d'un jour) · « alt » (plus d'un jour : le lien ne vaut en général plus) · « adresse » (la fiche porte une autre
 *  adresse) · « akte » (fiche inactive ou sortie : rien à renvoyer). Un compte bloqué n'attend rien.
 *  @returns null (pas lu, ou le serveur ne sait pas qui s'est connecté) ou la liste
 */
export function einladungen(konten, { mitarbeiter = [], verlauf = null, jetzt = Date.now() } = {}) {
  if (!Array.isArray(konten) || konten.some((k) => k && k.statusUnbekannt)) return null;
  const je = gesendetVon(verlauf), heute = berlinTag(new Date(jetzt));
  return konten.filter((k) => k && !k.confirmed && k.aktiv !== false && s(k.email)).map((k) => {
    const akte = s(k.mitarbeiter_id) ? (mitarbeiter || []).find((m) => m && m.id === k.mitarbeiter_id) || null : null;
    const angelegt = zeit(k.created_at), zuletzt = Math.max(angelegt ?? -Infinity, je.get(s(k.id)) ?? -Infinity), am = Number.isFinite(zuletzt) ? zuletzt : null;
    const lage = akte && zielZustand(akte, heute) ? "akte" : akte && einladungAnAlteAdresse(k, akte) ? "adresse" : am !== null && jetzt - am < TAG ? "frisch" : "alt";
    return { id: s(k.id) || s(k.email), name: s(akte && akte.name) || s(k.name) || s(k.email), email: s(k.email), buero: k.role !== "mitarbeiter", am, tage: am === null ? null : Math.max(0, Math.floor((jetzt - am) / TAG)), lage };
  }).sort((a, b) => (a.am ?? 0) - (b.am ?? 0) || a.name.localeCompare(b.name, "de"));
}

/** Le plus long silence normal d'un job, d'après son horaire cron ; `null` = pas jugé (hebdomadaire, mensuel, forme inconnue). */
export function taktVon(plan) {
  const t = s(plan).split(/\s+/); if (t.length !== 5) return null;
  const [min, std, dom, mon, dow] = t; if (dom !== "*" || mon !== "*" || dow !== "*") return null;
  if (std === "*") { const n = /^(?:\*|\d+-\d+)\/(\d+)$/.exec(min); return min === "*" ? 60000 : n ? n[1] * 60000 : /^\d+(,\d+)*$/.test(min) ? STD : null; }
  return /^\d+$/.test(min) && /^\d+(,\d+)*$/.test(std) ? TAG : null;
}

const WORT = Object.freeze({ fehlgeschlagen: "fehlgeschlagen", stumm: "läuft nicht mehr", zu_lang: "dauerte zu lange" });
export const VERSUCHE = 3;   // après trois rejeux ratés, l'Administrator doit le voir ; avant, le serveur s'en occupe
/** Ce que le serveur répare lui-même (server_heilung_lesen) ; `null` = clé éteinte, refusé ou pas lu : l'écran juge comme hier. */
export function heilungBild(d, { jetzt = Date.now() } = {}) {
  if (!d || !Array.isArray(d.offen)) return null;
  const puls = zeit(d.puls), offen = new Map(d.offen.map((f) => [f.name, { grund: WORT[f.grund] || f.grund, seit: zeit(f.seit), versuche: Number(f.versuche) || 0, naechster: zeit(f.naechster), laeuft: !!f.laeuft, allein: f.allein !== false,
    rot: f.allein === false || Number(f.versuche) >= VERSUCHE }]));
  return { offen, geheilt: [...new Set((d.geheilt || []).map((f) => jobName(f.name)))], steht: puls === null || jetzt - puls > 5 * 60000 ? { seit: puls } : null };
}

/** La santé du serveur : la sauvegarde de la nuit, puis les autres tâches qui ne tournent pas. `null` = pas lu. */
export function serverBild(stand, { jetzt = Date.now(), heilung = null } = {}) {
  if (!stand || stand.fehler || !Array.isArray(stand.jobs)) return null;
  const roh = new Map(stand.jobs.map((j) => [j.name, j]));
  const zeilen = ueberwachungBild(stand, null, ueberwachungServerAnsichtAn() ? SERVER_JOBS_1219 : null).bereiche.flatMap((b) => b.server);
  const urteil = (z) => {
    const j = roh.get(z.durch || z.name), t = j ? zeit(j.zuletzt) : null, takt = j ? taktVon(j.zeitplan) : null;
    const grund = !j ? "nicht eingeplant" : j.aktiv === false ? "ausgeschaltet" : j.status === "failed" ? "fehlgeschlagen" : takt && t !== null && jetzt - t > 2 * takt + STD ? "läuft nicht mehr" : null;
    const basis = { id: z.name, name: jobName(z.name), am: t, folge: folgeVon(z.name) }, h = heilung && !heilung.steht ? heilung.offen.get(z.durch || z.name) : null;
    if (h) return { ...basis, grund: h.grund, seit: h.seit, versuche: h.versuche, naechster: h.naechster, laeuft: h.laeuft, allein: h.allein, repariert: !h.rot, rot: h.rot };
    return { ...basis, grund, rot: grund === "fehlgeschlagen" || grund === "läuft nicht mehr" };
  };
  const alle = zeilen.map(urteil), s0 = alle.find((x) => x.id === SICHERUNG_JOB) || { id: SICHERUNG_JOB, name: jobName(SICHERUNG_JOB), grund: "nicht eingeplant", am: null };
  // la sauvegarde se fait chaque nuit : plus de 26 heures sans elle, c'est une nuit manquée ; sans trace, on ne dit pas « gelaufen »
  const grund = s0.grund || (s0.am === null ? "ohne Lauf" : jetzt - s0.am > 26 * STD ? "läuft nicht mehr" : roh.get(SICHERUNG_JOB).status === "succeeded" ? null : "läuft gerade");
  return { heilung, sicherung: { ...s0, grund, rot: !!grund && grund !== "läuft gerade" },
    steht: alle.filter((x) => x.grund && x.id !== SICHERUNG_JOB).sort((a, b) => b.rot - a.rot || a.name.localeCompare(b.name, "de")), zahl: alle.length };
}

/** Les envois de LN en échec qu'aucun envoi réussi n'a remplacés (même projet, même période), et les adresses d'expéditeur refusées. */
export function versandBild(d) {
  if (!d || !Array.isArray(d.versand)) return null;
  const da = new Set(), key = (v) => `${s(v.projekt_key)}|${s(v.periode_schluessel).replace(/\|.*$/, "")}`, aus = [];
  for (const v of [...d.versand].sort((a, b) => Number(b.id) - Number(a.id))) { if (!v || da.has(key(v))) continue; if (v.status === "laeuft") continue; da.add(key(v)); if (v.status === "fehler") aus.push({ id: String(v.id), projekt: s(v.projekt_key), periode: s(v.periode_schluessel).replace(/\|.*$/, "").replace(/^\d{4}-W0?/, "KW "), am: zeit(v.angelegt_am) }); }
  return { fehler: aus, absender: (d.absender || []).filter((a) => a && a.aktiv !== false && a.testmail_status === "abgelehnt").length };
}

const n1 = (n, ein, mehr) => `${n} ${n === 1 ? ein : mehr}`;
/** La ligne fermée. `x` = { konten, server, versand } : `undefined` = on lit encore, `null` = pas lu. */
export function kopfSatz({ konten, server, versand }) {
  if (konten === undefined && server === undefined) return { text: "wird gelesen …", rot: false };
  const t = [], leer = [];
  if (konten) t.push(konten.length ? n1(konten.length, "Einladung wartet", "Einladungen warten") : "keine Einladung wartet"); else if (konten === null) leer.push("Einladungen");
  if (server) { if (server.sicherung.rot) t.push("Sicherung prüfen"); if (server.heilung && server.heilung.steht) t.push("Reparatur steht"); const n = server.steht.filter((x) => !x.repariert).length; if (n) t.push(n1(n, "Aufgabe steht", "Aufgaben stehen")); if (!n && !server.sicherung.rot) t.push("Server läuft"); } else if (server === null) leer.push("Server");
  const v = versand ? versand.fehler.length + versand.absender : 0; if (v) t.push(n1(v, "Versand gestört", "Versande gestört")); else if (versand === null) leer.push("Versand");
  return { text: [...t, leer.length ? `${leer.join(", ")}: nicht gelesen` : ""].filter(Boolean).join(" · "), rot: !!(server && (server.sicherung.rot || server.steht.some((x) => x.rot) || (server.heilung && server.heilung.steht))) || v > 0 };
}
