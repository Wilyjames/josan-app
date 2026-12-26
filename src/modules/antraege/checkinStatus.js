// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — LE CHECK-IN À STATUT (maquette
//  MA-App v21, carte du jour, « Dein Status ») : 🚗 unterwegs · 🟢 vor Ort ·
//  🏁 feierabend.
//   · statusMelden(...) : RPC ma_status_melden (20261108208100) — le serveur
//     horodate et n'écrit QUE pour le compte connecté (la référence porte
//     son maId) ; la Schicht, son début et sa Baustelle viennent du PLAN
//     (relecture C.aud-droits km7h) : startIso / baustelle envoyés ici sont
//     ignorés par le serveur. « vor Ort » passe AUSSI par checkinBuchen (ses gardes) :
//     c'est l'écran qui enchaîne les deux.
//   · statusLesen(seit) : RPC ma_status_lesen — l'Einsatzleitung.
//   · checkinStatusStufe(minuten) : pünktlich ≤ 0, knapp ≤ toleranzMinuten
//     de la notation (5), sinon « verspätet +n′ ». Le chiffre n'est pas copié.
//  Une clef NEUVE : ni state:anwesen ni zeitbefund — rien ne va à la paie.
// ============================================================
import { dauerWort } from "./logic.js"; import { DEMO } from "../../lib/storage.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { verlaufAkteur } from "../../lib/verlauf.js"; import { REGEL, vorabRpc } from "../../lib/refusVorab1218.js";   // P015-F5 · F-080-8
import { NOTATION_REGELN_STANDARD } from "../notation/logic.js";
import { statusParken, statusNachsenden, statusWartende, netzFehlt, statusHierMerken, statusHierWartend, statusAngekommen, statusNeu, statusNichtMehrNeu } from "./statusWarteschlange.js"; import { gesteFrist } from "../../lib/storage.js"; import { kontoSchnell, nichtWarten } from "./statusVorlegen1226.js"; import { netzStummAn } from "../../lib/netzStumm1223.js";   // MA-TELEFON 23.12 : sans réseau, le geste attend avec son heure

export const CHECKIN_STATUS = [
  { key: "unterwegs", api: "unterwegs", label: "🚗 Unterwegs", toast: "🚗 Unterwegs gemeldet" },
  { key: "vorort", api: "vor_ort", label: "🟢 Vor Ort", toast: "🟢 Vor Ort gemeldet" },
  { key: "feierabend", api: "feierabend", label: "🏁 Feierabend", toast: "🏁 Feierabend gemeldet" },
];

/** La classe de ponctualité de la carte du jour. `toleranz` = celle des règles de notation. */
export function checkinStatusStufe(minuten, toleranz = NOTATION_REGELN_STANDARD.puenktlichkeit.toleranzMinuten) {
  const m = Number(minuten);
  if (!Number.isFinite(m) || m <= 0) return { stufe: "puenktlich", label: "pünktlich" };
  if (m <= toleranz) return { stufe: "knapp", label: "knapp" };
  return { stufe: "verspaetet", label: `verspätet · ${dauerWort(m)}` };
}

/** Le statut courant d'une ligne serveur (le dernier geste fait). */
export function aktuellerStatus(z) {
  if (!z) return null;
  if (z.feierabendAm) return "feierabend";
  if (z.vorOrtAm) return "vorort";
  if (z.unterwegsAm) return "unterwegs";
  return null;
}

const FEHLER = {
  "erst vor Ort melden": "Bitte zuerst „vor Ort“ melden.",
  "nur für die eigene Schicht": "Nur für deine eigene Schicht.",
  "nur für Mitarbeiter": "Dein Konto ist noch nicht mit deiner Personalakte verbunden. Bitte sag der Verwaltung Bescheid.",
  "Schicht nicht im Plan": "Diese Schicht steht nicht im Plan.",
  "Schicht findet nicht statt": "Diese Schicht findet nicht statt.",
};

const kontoVon = async (supabase) => { const s = await supabase.auth.getSession(); return (s && s.data && s.data.session && s.data.session.user && s.data.session.user.id) || null; };
/** MA-TELEFON 23.12.2026 — ce qui attend part (retour du réseau, ouverture de l'écran). */
export async function wartendeStatusSenden() {
  if (DEMO || !statusWartende().length || (typeof navigator !== "undefined" && navigator.onLine === false)) return 0;
  try {
    const { supabase } = await import("../../supabase.js");
    const konto = await kontoVon(supabase); if (!konto) return 0;
    return await statusNachsenden({ konto, rufen: (x) => supabase.rpc("ma_status_nachmelden", { p_ref: x.ref, p_status: (CHECKIN_STATUS.find((s) => s.key === x.status) || {}).api, p_am: x.am }) });
  } catch { return 0; }
}
if (typeof window !== "undefined" && window.addEventListener) { window.addEventListener("online", () => { setTimeout(wartendeStatusSenden, 1500); }); setTimeout(wartendeStatusSenden, 4000); }

/** Le motif du serveur, en mots pour la personne ; « » quand il n'en a pas. */
export const fehlerWort = (m) => FEHLER[Object.keys(FEHLER).find((x) => String(m || "").includes(x))] || "";
const ERST = "erst vor Ort melden";

/** `wartet: true` = pas de réseau : gardé sur le téléphone, part tout seul.
 *  MA-1 (D20) : `vorOrtAm` = l'arrivée déjà à l'écran (souvent notée par l'équipe). Si le serveur ne l'a pas, « Feierabend » la porte d'abord, à
 *  CETTE heure, jamais « maintenant » ; sans réseau les deux gestes attendent, dans l'ordre. `bleibt: true` = refusé, mais gardé et dit à l'écran. */
async function jetztMelden({ ref, status, startIso = null, baustelle = null, vorOrtAm = null, am = new Date().toISOString() }) {
  const s = CHECKIN_STATUS.find((x) => x.key === status);
  if (!s) return { ok: false, fehler: "Status unbekannt" };
  if (DEMO) return { ok: true, demo: true };   // V-21 (11.11.2026) : en démo, la confirmation seule — plus de toast « Demo » sous « Ich bin vor Ort » (chemin prod inchangé)
  const ende = status === "feierabend";
  const parken = async (supabase, abgelehnt = null) => { const konto = await kontoVon(supabase); return (!ende || !vorOrtAm || statusParken({ konto, ref, status: "vorort", am: vorOrtAm })) && statusParken({ konto, ref, status, am, abgelehnt }); };
  const warten = async (err) => { try { const { supabase } = await import("../../supabase.js"); if (netzFehlt(err) && await parken(supabase)) return { ok: true, wartet: true }; } catch { /* le mot d'échec ci-dessous */ } return null; };
  try {
    const { supabase } = await import("../../supabase.js");
    await wartendeStatusSenden();   // l'ordre : un « vor Ort » qui attend passe avant « Feierabend » (hors ligne : rien ne part, le geste se gare ci-dessous)
    let { data, error } = await supabase.rpc("ma_status_melden",
      { p_ref: ref, p_status: s.api, p_start: startIso || null, p_baustelle: baustelle || null });
    const nachgereicht = !!error && ende && !!vorOrtAm && String(error.message || "").includes(ERST);
    if (nachgereicht) {
      ({ error } = await supabase.rpc("ma_status_nachmelden", { p_ref: ref, p_status: "vor_ort", p_am: vorOrtAm }));
      if (!error) ({ data, error } = await supabase.rpc("ma_status_nachmelden", { p_ref: ref, p_status: s.api, p_am: am }));
    }
    if (error) {
      const w = await warten(error); if (w) return w;
      const m = String(error.message || ""), nein = ["22023", "42501"].includes(String(error.code));
      const bleibt = ende && !(m.includes(ERST) && !vorOrtAm) && await parken(supabase, nein ? m || "abgelehnt" : null);
      return { ok: false, fehler: fehlerWort(m) || "Status nicht gespeichert", ...(bleibt ? { bleibt: true } : {}) };
    }
    return { ok: true, zeile: data, ...(nachgereicht ? { vorOrtAm } : {}) };
  } catch (e) { return (await warten(e)) || { ok: false, fehler: "Status nicht gespeichert" }; }
}

/** A4 24.12 (ma:netz_stumm_1223) — LE RÉSEAU EST ANNONCÉ, MAIS RIEN NE PASSE : l'appel restait suspendu sans un mot, bouton compris. Après 4 s de silence le geste est
 *  gardé sur le téléphone, avec SON heure, et l'écran le dit ; il repart de lui-même. L'appel suspendu continue : s'il aboutit, le geste n'attend plus (le serveur
 *  garde le premier geste, un envoi répété ne change rien). AUS : la réponse seule, comme avant. */
export const STATUS_STILL_MS = 4000, STATUS_NOCHMAL_MS = 15000;
export async function statusMelden(a, { ms = STATUS_STILL_MS } = {}) {
  if (DEMO) return jetztMelden(a); if (nichtWarten()) return zuerstGelegt(a, ms);   // Z3 26.12 : fin du fichier
  if (!netzStummAn()) return jetztMelden(a);
  const am = new Date().toISOString(), lauf = jetztMelden({ ...a, am }); let uhr = null, hier = [], da = false;
  const still = new Promise((ok) => { uhr = setTimeout(async () => { try {
    const { supabase } = await import("../../supabase.js"), konto = await kontoVon(supabase);
    hier = [...(a.status === "feierabend" && a.vorOrtAm ? [{ konto, ref: a.ref, status: "vorort", am: a.vorOrtAm }] : []), { konto, ref: a.ref, status: a.status, am }];
    if (da || !hier.every(statusParken)) return;   // pas gardé : on n'annonce rien, on attend la réponse
    hier.forEach(statusHierMerken); nochmal(); ok({ ok: true, wartet: true, stumm: true });
  } catch { /* la réponse du serveur reste seule juge */ } }, ms); });
  lauf.then((r) => { da = true; if (r && r.ok && !r.wartet) hier.forEach(statusAngekommen); }, () => { da = true; }).finally(() => clearTimeout(uhr));
  return Promise.race([lauf, still]);
}
let nochmalUhr = null;
/** Sans événement « online » (le téléphone se croit en ligne) : un essai toutes les 15 s, tant qu'un geste de cette page attend. */
function nochmal() { if (nochmalUhr) return; nochmalUhr = setTimeout(() => { nochmalUhr = null; if (!statusHierWartend().length) return; wartendeStatusSenden().finally(() => {}); nochmal(); }, STATUS_NOCHMAL_MS); }
/** Ce que la personne lit quand son geste attend. */
export const wartetText = (r) => (r && r.stumm ? "Netz antwortet nicht. Gespeichert, wird automatisch gesendet." : "Kein Netz — wird automatisch gesendet, sobald Netz da ist.");

export async function statusLesen(seit = null) {
  if (DEMO) return null; const d = (verlaufAkteur() || {}).drole; if (d && !darfSchreiben("plan", d, schreibRechteAktuell())) return null;   // F-080-8 (11.11.2026) : le profil connecté n'écrit pas le plan — la RPC le refuserait (403), on ne la demande pas
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await vorabRpc("ma_status_lesen", REGEL.PLAN_SCHREIBEN, () => supabase.rpc("ma_status_lesen", { p_seit: seit }), { warten: true });
    if (error || !Array.isArray(data)) return null;
    return data;
  } catch { return null; }
}

/** Les lignes du Mitarbeiter connecté (RLS : les siennes seules), par référence. */
export async function eigeneStatusLesen(refs = []) {
  if (DEMO || !refs.length) return {};
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.from("ma_checkin_status")
      .select("zuweisung_ref, unterwegs_am, vor_ort_am, feierabend_am, minuten").in("zuweisung_ref", refs);
    if (error || !Array.isArray(data)) return {};
    return Object.fromEntries(data.map((z) => [z.zuweisung_ref,
      { unterwegsAm: z.unterwegs_am, vorOrtAm: z.vor_ort_am, feierabendAm: z.feierabend_am, minuten: z.minuten }]));
  } catch { return {}; }
}

/** P015-F5 (11.11.2026) — `ma_status_lesen` exige schreiben.plan : sans ce droit l'appel ne part pas (plus de 403 ni d'erreur console à chaque ouverture d'Anträge). */
export async function statusLesenFuer(drole, seit = null) {
  return drole && darfSchreiben("plan", drole, schreibRechteAktuell()) ? statusLesen(seit) : null;
}

// ============================================================
//  Z3 · 26.12.2026 (netz:nicht_warten_1226) — LE STATUT EST SUR LE TÉLÉPHONE AVANT L'ENVOI. Il n'y entrait qu'après l'échec, ou après 4 s de silence : l'app fermée
//  avant, « Unterwegs », « Vor Ort » ou « Feierabend » n'étaient nulle part au serveur, alors que l'écran les montrait. Ici : rangé d'abord, avec son heure ; retiré à la
//  réponse, oui ou non ; après `ms` sans réponse, ou si la personne s'en va, il attend comme un geste sans réseau. Le serveur garde le premier geste : jamais deux.
// ============================================================
async function zuerstGelegt(a, ms) {
  const am = new Date().toISOString(), konto = await kontoSchnell();
  const hier = [...(a.status === "feierabend" && a.vorOrtAm ? [{ konto, ref: a.ref, status: "vorort", am: a.vorOrtAm }] : []), { konto, ref: a.ref, status: a.status, am }];
  const schonDa = hier.map((x) => statusWartende().some((y) => y.konto === x.konto && y.ref === x.ref && y.status === x.status));   // attend depuis un geste d'avant : il reste visible et part le premier
  const neu = hier.filter((x, i) => !schonDa[i]); neu.forEach(statusNeu);
  if (!hier.every(statusParken)) { neu.forEach(statusAngekommen); return jetztMelden({ ...a, am }); }   // l'appareil ne garde rien : le chemin d'avant
  let still = false; const warten = () => { still = true; neu.forEach(statusNichtMehrNeu); hier.forEach(statusHierMerken); nochmal(); };
  const lauf = jetztMelden({ ...a, am }).then((r) => {
    if (r && r.wartet) { if (!still) warten(); } else if (r && r.ok) hier.forEach(statusAngekommen);
    else if (r && r.bleibt) neu.forEach(statusNichtMehrNeu); else if (!still) neu.forEach(statusAngekommen);   // un non à l'écran : rien ne reste ; un non tardif : le prochain essai l'écrit sur la ligne
    return r;
  });
  const frist = gesteFrist(ms, { kurzMs: ms, stille: false }), x = await Promise.race([lauf, frist.p.then(() => null)]); frist.aus();
  if (x) return x;
  if (!still) warten();
  return { ok: true, wartet: true, stumm: true };
}
