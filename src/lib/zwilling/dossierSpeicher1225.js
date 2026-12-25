// ============================================================
//  LE DOSSIER EN MAIN (ZWILLING-SMART-1, 25.12.2026) — un seul à la fois, en mémoire et dans sessionStorage : la ville (même origine, même onglet) lit le même. Contrat : dossier1225.js.
//  Le nom de la case ne porte ni personne ni lieu. Il s'efface avec l'onglet, et au changement de profil dès que le nouveau profil n'a pas le droit de le voir.
//  WER = { drole, id } : la session (loesen/ausfuehren.js#werJetzt).
// ============================================================
import { ansichtenVon } from "../roles.js";
import { dienstVon } from "./loesen/vertrag.js";
import { verlaufAkteur } from "../akteurKarte.js";
import { dossierRein, empreinte } from "./dossier1225.js";

export const DOSSIER_FACH = "josan-dossier-1225";
/** Le service d'une chose → l'écran que le profil doit avoir. Un trou au planning est au planning, quel que soit celui qui décide. */
const SICHT = Object.freeze({ lohn: ["lohnmonat"], verwaltung: ["dokumente"], einsatzleiter: ["plan"], fuhrpark: ["fzliste"], kraftstoff: ["fuel"], material: ["material"], lnb: ["ln"], qm: ["qmcockpit"], unterkunft: ["unterkunft"], fahrgemeinschaft: ["fahrgemeinschaft"], statistiker: ["rentab"], projektmanager: ["projekte"], teamleiter: ["durchfuehrung"], chefin: ["entscheidungen"] });
const ART_SICHT = Object.freeze({ niemand: ["plan"], abwesend: ["abwesenheiten"] });
const dienst = (d) => dienstVon(d.art, d.dinge), sache = (art, x) => `${art}|${typeof x === "string" ? x : (x && x.id) || ""}`;
/** 25.12. (gemeldet von FONCTIONS-2) : zwölf Zeilen kamen ohne Knopf in die Stadt, weil ihre Ursache einem anderen Dienst gehört (« Schritt im Ablauf », « Aufgabe », « Rechnung nicht bezahlt »).
 *  Was in der EIGENEN Liste dieser Person steht, mit denselben Knöpfen, darf auch als Dossier aufgehen (loesen1225.js#loesenVon trägt es ein). Lohn und Abwesenheiten : nur mit ihrer Ansicht, wie vorher. */
const LISTE = new Map(), wessen = (wer) => `${wer.drole}|${personVon(wer) || ""}`;
export function dossierGelistet(art, dinge, wer) { if (!wer || !wer.drole) return; const k = wessen(wer), l = LISTE.get(k) || new Set(); if (!LISTE.has(k)) { LISTE.clear(); LISTE.set(k, l); } for (const x of dinge || []) l.add(sache(art, x)); }
const nieGelistet = (d) => !!ART_SICHT[d.art] || dienst(d) === "lohn";
const gelistet = (d, wer) => { const l = wer && wer.drole && LISTE.get(wessen(wer)); return !!l && Array.isArray(d.dinge) && d.dinge.length > 0 && !nieGelistet(d) && d.dinge.every((x) => l.has(sache(d.art, x))); };
export const dossierDarf = (d, wer) => ansichtDa(d, wer) || (!!d && gelistet(d, wer));
function ansichtDa(d, wer) { const s = (d && (ART_SICHT[d.art] || SICHT[dienstVon(d.art, d.dinge)])) || null; if (!s || !wer || !wer.drole) return false; try { const m = ansichtenVon(wer.drole) || []; return s.some((v) => m.includes(v)); } catch { return false; } }

/** Wer das Dossier hält : ihre Nummer, sonst ein kurzes Kennzeichen ihres Kontos (nie die Adresse selbst) ; nichts bekannt : null. */
const personVon = (wer) => { if (wer && wer.id) return String(wer.id); let mail = wer && wer.email; if (!mail) try { mail = (verlaufAkteur() || {}).email; } catch { mail = ""; } return mail ? `k:${empreinte(String(mail).trim().toLowerCase())}` : null; };
/** Ein anderes Profil (seine Knöpfe und Sachen sind andere), oder beide Personen bekannt und verschieden. */
const fremd = (r, wer) => { const b = personVon(wer); return (r.drole || null) !== (wer.drole || null) || !!r.id && !!b && r.id !== b; };
const hoerer = new Set(); let hier = null;
const fach = () => { try { return globalThis.sessionStorage || null; } catch { return null; } };   // fermé par le navigateur : la mémoire suffit
const melden = () => { for (const f of [...hoerer]) try { f(); } catch (e) { console.warn("[dossier]", e && e.message); } };
function roh() { const s = fach(); if (!s) return hier; try { const t = s.getItem(DOSSIER_FACH); return t ? JSON.parse(t) : hier && hier.nurHier ? hier : null; } catch { return hier; } }

/** Garder ce dossier (null : l'oublier). → le dossier gardé, ou null s'il n'est pas entier ou pas pour ce profil. */
export function dossierMerken(dossier, wer) {
  const d = dossier && dossierRein(dossier), gut = d && dossierDarf(d, wer) ? d : null, s = fach(); hier = gut ? { drole: wer.drole, id: personVon(wer), d: gut, ...(ansichtDa(gut, wer) ? {} : { gelistet: true }) } : null;   // neu geladen ist die Liste noch leer : das Fach weiß, woher es kam
  try { if (s) { if (hier) s.setItem(DOSSIER_FACH, JSON.stringify(hier)); else s.removeItem(DOSSIER_FACH); } } catch { if (hier) hier.nurHier = true; try { s.removeItem(DOSSIER_FACH); } catch { /* rien à effacer */ } }   // plein : cette page le garde, la ville n'a pas un ancien
  melden(); return gut;
}
/** Le dossier en main pour cette session. Autre profil, autre personne, ou plus le droit : il est effacé. */
export function dossierLesen(wer) {
  const r = roh(), d = r && dossierRein(r.d); if (!d) return null; if (!wer || !wer.drole) return null; if (!fremd(r, wer) && (dossierDarf(d, wer) || (r.gelistet === true && !nieGelistet(d)))) return d;
  dossierMerken(null, wer); return null;
}
/** Prévenu à chaque changement, ici ou dans l'autre page du même onglet (la ville). → arrêter */
export function dossierAbonnieren(f) {
  const auf = (e) => { if (e && (e.key === DOSSIER_FACH || e.key === null)) f(); }; hoerer.add(f); const w = typeof window === "undefined" ? null : window; if (w) w.addEventListener("storage", auf);
  return () => { hoerer.delete(f); if (w) w.removeEventListener("storage", auf); };
}
