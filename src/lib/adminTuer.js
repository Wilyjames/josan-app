// ============================================================
//  V9a (17.12.2026, B5) — LA PORTE admin-accounts HORS DE LA FENÊTRE.
//  `callAdmin` et le Vorführmodus (`demoAdmin`) vivaient seulement dans KontoView (legacy/App.jsx) : aucun geste du
//  Zwilling ne pouvait atteindre les Zugänge. Ce module en est la copie fidèle, appelable sans fenêtre :
//   · live : `supabase.functions.invoke("admin-accounts")` avec la même Frist (adminMitFrist) et la même lecture
//     d'erreur (adminAntwortFehler : status, grund) ; le serveur trace au Verlauf (AUD-D01-G1-009), comme avant ;
//   · Vorführmodus (`sessionStorage.josan_demo === "1"`) : le même monde simulé, mêmes refus (429 versand_limit,
//     409 konto_besteht, 404 kein_konto, 409 schon_aktiv). **Choix noté** : ce monde est propre au module ; la liste
//     ouverte dans KontoView garde le sien (App.jsx ne gagne aucune ligne).
//  Gardes reprises de KontoView : on ne se désactive, ne se supprime, ni ne se retire Administrator ET
//  Geschäftsführung à soi-même ; la cloche « Zugang deaktiviert / gelöscht / Recht entzogen » part après l'écriture.
//  Chargé SEULEMENT par wirkung/zugangTuer.js, sous la clé ADMIN_TUER_SCHALTER (AUS) : AUS → rien de neuf.
//  `supabase.js` s'importe à l'appel (import dynamique, comme backup.js).
// ============================================================
import { adminAntwortFehler } from "./kontenFehler.js";
import { adminMitFrist, mailGleich } from "../modules/verwaltung/einladung.js";
import { slug } from "./format.js";
import { rechtEntzogenNotif } from "../modules/notifications/ereignisse.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { SCHREIB_BEREICHE, darfSchreiben, DROLE_LABEL } from "./roles.js";

export const ADMIN_TUER_SCHALTER = "vernetzung:admin_tuer_1217";
const txt = (v) => (v == null ? "" : String(v).trim());
const uid = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2));

/** Le Vorführmodus de la session (même lecture que App.jsx). */
export function vorfuehrmodus() {
  try { return typeof sessionStorage !== "undefined" && sessionStorage.getItem("josan_demo") === "1"; } catch { return false; }
}

// ---------- Vorführmodus : copie de demoAdmin (legacy/App.jsx) ----------
let DEMO_KONTEN = null;
const DEMO_VERSAND_LIMIT = 6;
let DEMO_GESENDET = 0;
const fehler = (text, status, grund) => Object.assign(new Error(text), { status, grund });
/** Banc seulement : remet le monde simulé à zéro. */
export function _demoZuruecksetzen() { DEMO_KONTEN = null; DEMO_GESENDET = 0; }

export async function demoAdmin(body, sd) {
  if (DEMO_KONTEN === null) {
    const mas = (sd && sd.mitarbeiter) || [];
    DEMO_KONTEN = mas.slice(0, 2).map((m, i) => ({ id: "dk-" + m.id, email: m.email || slug(m.name) + "@josan.app", role: "mitarbeiter", drole: null, mitarbeiter_id: m.id, aktiv: true, confirmed: i === 0, created_at: "" }));
    DEMO_KONTEN.push({ id: "dk-el", email: "einsatzleitung@josan.app", role: "disposition", drole: "einsatzleiter", aktiv: true, confirmed: true, created_at: "" });
    DEMO_KONTEN.push({ id: "dk-master", email: "master@josan.local", role: "disposition", drole: "master", droles: ["master"], aktiv: true, confirmed: true, created_at: "" });
  }
  const a = body.action;
  if (a === "list") return { profiles: DEMO_KONTEN.slice() };
  if (a === "invite") {
    if (DEMO_GESENDET >= DEMO_VERSAND_LIMIT) throw fehler("Das Versand-Limit für Einladungs-E-Mails ist erreicht. Die bereits verschickten Einladungen sind unterwegs; die übrigen bitte später erneut senden.", 429, "versand_limit");
    if (DEMO_KONTEN.some((p) => mailGleich(p.email, body.email))) throw fehler("Für diese E-Mail besteht schon ein Konto — die Einladung lässt sich erneut senden statt ein zweites Konto anzulegen.", 409, "konto_besteht");
    DEMO_GESENDET++;
    DEMO_KONTEN = [...DEMO_KONTEN.filter((p) => !(body.mitarbeiter_id && p.mitarbeiter_id === body.mitarbeiter_id && !p.confirmed && String(p.email || "").toLowerCase() !== String(body.email || "").trim().toLowerCase())),
      { id: "dk-" + uid(), email: body.email, role: body.role, drole: body.drole || null, mitarbeiter_id: body.mitarbeiter_id || null, aktiv: true, confirmed: false, created_at: "" }];
    return { ok: true, delivery: "smtp_accepted" };
  }
  if (a === "reinvite") {
    const ziel = String(body.email || "").trim().toLowerCase();
    const p = DEMO_KONTEN.find((x) => String(x.email || "").toLowerCase() === ziel);
    if (!p) throw fehler("Kein Konto zu dieser E-Mail — bitte normal einladen.", 404, "kein_konto");
    if (p.confirmed) throw fehler("Dieses Konto ist bereits aktiv — eine Einladung erneut zu senden ändert nichts.", 409, "schon_aktiv");
    if (DEMO_GESENDET >= DEMO_VERSAND_LIMIT) throw fehler("Das Versand-Limit für E-Mails ist erreicht. Bitte später erneut senden.", 429, "versand_limit");
    DEMO_GESENDET++;
    return { ok: true, delivery: "smtp_accepted", art: "passwort_link" };
  }
  if (a === "setRole") { DEMO_KONTEN = DEMO_KONTEN.map((p) => (p.id === body.userId ? { ...p, role: "disposition", drole: body.drole, droles: [body.drole] } : p)); return { ok: true }; }
  if (a === "setDroles") { const dl = [...new Set(body.droles || [])]; DEMO_KONTEN = DEMO_KONTEN.map((p) => (p.id === body.userId ? { ...p, role: "disposition", drole: dl[0] || p.drole, droles: dl } : p)); return { ok: true }; }
  if (a === "setActive") { DEMO_KONTEN = DEMO_KONTEN.map((p) => (p.id === body.userId ? { ...p, aktiv: !!body.aktiv } : p)); return { ok: true }; }
  if (a === "delete") { DEMO_KONTEN = DEMO_KONTEN.filter((p) => p.id !== body.userId); return { ok: true }; }
  return { ok: true };
}

// ---------- L'appel : copie de callAdmin (KontoView) ----------
let client = null;
/** Banc seulement : un client de remplacement (functions.invoke, auth.getSession). */
export function _adminClientSetzen(c) { client = c || null; }
async function supa() { if (client) return client; const { supabase } = await import("../supabase.js"); return supabase; }

export async function adminAufruf(body, { sd = null } = {}) {
  if (vorfuehrmodus()) return demoAdmin(body, sd);
  const s = await supa();
  const { data: d, error } = await adminMitFrist(s.functions.invoke("admin-accounts", { body }));
  if (error) throw await adminAntwortFehler(error);
  if (d && d.error) throw new Error(d.error);
  return d;
}

/** L'e-mail du compte connecté (garde « pas soi-même ») ; "" si inconnue — en Vorführmodus : le compte master simulé. */
async function eigeneMail() {
  if (vorfuehrmodus()) return "master@josan.local";
  try { const s = await supa(); const r = await s.auth.getSession(); return txt(r && r.data && r.data.session && r.data.session.user && r.data.session.user.email).toLowerCase(); } catch { return ""; }
}
async function nichtSelbst(email, was) {
  const ich = await eigeneMail();
  if (!ich) throw new Error("Angemeldetes Konto unbekannt — " + was + " nur von Hand");
  if (txt(email).toLowerCase() === ich) throw new Error("Den eigenen Zugang " + was + " geht nicht");
}
const entzugText = (name, wer, art) => (txt(name) ? txt(name) + " — " : "")
  + (art === "geloescht" ? "Dein Zugang wurde gelöscht. Du kannst dich nicht mehr anmelden, alle Rechte sind entzogen."
    : "Dein Zugang wurde deaktiviert. Du kannst dich nicht mehr anmelden und verlierst alle Rechte, bis er wieder aktiviert wird.")
  + (txt(wer) ? " (geändert von " + txt(wer) + ")" : "");
function meldeZugangEntzug(kontoId, name, wer, art) {
  const n = rechtEntzogenNotif({ kontoId, name, wer });
  if (!n) return;
  n.text = entzugText(name, wer, art);
  notificationsRepository.sende(n).catch(() => {});
}

// ---------- Les quatre gestes ----------
/** setActive — garde : pas soi-même ; cloche au retrait. */
export async function zugangAktivSetzen({ userId, email, name = "", aktiv }, wer) {
  if (!txt(userId)) throw new Error("Konto fehlt");
  await nichtSelbst(email, aktiv ? "aktivieren" : "deaktivieren");
  await adminAufruf({ action: "setActive", userId, aktiv: !!aktiv });
  if (!aktiv) meldeZugangEntzug(userId, name, wer, "deaktiviert");
  return { userId, aktiv: !!aktiv };
}
/** setDroles — garde : on garde Administrator ou Geschäftsführung pour soi ; le serveur refuse une liste périmée (409 veraltet). */
export async function zugangRollenSetzen({ userId, email, name = "", droles, vorher }, wer) {
  const neu = [...new Set((droles || []).map(txt).filter(Boolean))];
  const alt = [...new Set((vorher || []).map(txt).filter(Boolean))];
  if (!txt(userId)) throw new Error("Konto fehlt");
  if (!neu.length) throw new Error("Mindestens eine Rolle wählen");
  const ich = await eigeneMail();
  if (!ich) throw new Error("Angemeldetes Konto unbekannt — Rollen nur von Hand");
  if (txt(email).toLowerCase() === ich && !neu.some((r) => r === "master" || r === "chefin")) throw new Error("Du musst Administrator oder Geschäftsführung behalten, sonst verlierst du den Zugang.");
  await adminAufruf({ action: "setDroles", userId, droles: neu, vorher_droles: alt });
  for (const d of alt.filter((x) => !neu.includes(x))) {
    const verloren = Object.keys(SCHREIB_BEREICHE).filter((b) => darfSchreiben(b, d, null) && !neu.some((r) => darfSchreiben(b, r, null)));
    const n = rechtEntzogenNotif({ kontoId: userId, name: txt(name), drole: DROLE_LABEL[d] || d, bereich: verloren.map((b) => (SCHREIB_BEREICHE[b] && SCHREIB_BEREICHE[b].label) || b).join(", "), wer });
    if (n) notificationsRepository.sende(n).catch(() => {});
  }
  return { userId, droles: neu, vorher: alt };
}
/** invite — un rôle de la Disposition ; le courrier parti ne se rappelle pas (plafond 3). */
export async function zugangEinladen({ email, drole }) {
  if (!txt(email)) throw new Error("E-Mail eingeben");
  if (!txt(drole)) throw new Error("Rolle fehlt");
  const origin = typeof location !== "undefined" ? location.origin : undefined;
  return adminAufruf({ action: "invite", email: txt(email), role: "disposition", drole: txt(drole), redirectTo: origin });
}
/** delete — garde : pas soi-même ; définitif (plafond 3) ; cloche. */
export async function zugangLoeschen({ userId, email, name = "" }, wer) {
  if (!txt(userId)) throw new Error("Konto fehlt");
  await nichtSelbst(email, "löschen");
  await adminAufruf({ action: "delete", userId });
  meldeZugangEntzug(userId, name, wer, "geloescht");
  return { userId };
}
