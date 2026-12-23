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
import { DEMO } from "../../lib/storage.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { verlaufAkteur } from "../../lib/verlauf.js";   // P015-F5 · F-080-8
import { NOTATION_REGELN_STANDARD } from "../notation/logic.js";
import { statusParken, statusNachsenden, statusWartende, netzFehlt } from "./statusWarteschlange.js";   // MA-TELEFON 23.12 : sans réseau, le geste attend avec son heure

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
  return { stufe: "verspaetet", label: `verspätet +${Math.round(m)}′` };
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
  "nur für Mitarbeiter": "Nur für Mitarbeiter.",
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

/** `wartet: true` = pas de réseau : gardé sur le téléphone, part tout seul. */
export async function statusMelden({ ref, status, startIso = null, baustelle = null, getippt = null }) {
  const s = CHECKIN_STATUS.find((x) => x.key === status);
  if (!s) return { ok: false, fehler: "Status unbekannt" };
  if (DEMO) return { ok: true, demo: true };   // V-21 (11.11.2026) : en démo, la confirmation seule — plus de toast « Demo » sous « Ich bin vor Ort » (chemin prod inchangé)
  const am = getippt || new Date().toISOString();   // getippt (D20) : l'heure de la touche, quand un autre envoi passe avant
  const warten = async (err) => { try { const { supabase } = await import("../../supabase.js"); if (netzFehlt(err) && statusParken({ konto: await kontoVon(supabase), ref, status, am })) return { ok: true, wartet: true }; } catch { /* le mot d'échec ci-dessous */ } return null; };
  try {
    const { supabase } = await import("../../supabase.js");
    await wartendeStatusSenden();   // l'ordre : un « vor Ort » qui attend passe avant « Feierabend » (hors ligne : rien ne part, le geste se gare ci-dessous)
    const { data, error } = await supabase.rpc("ma_status_melden",
      { p_ref: ref, p_status: s.api, p_start: startIso || null, p_baustelle: baustelle || null });
    if (error) {
      const w = await warten(error); if (w) return w;
      const m = String(error.message || "");
      const k = Object.keys(FEHLER).find((x) => m.includes(x));
      return { ok: false, fehler: k ? FEHLER[k] : "Status nicht gespeichert" };
    }
    return { ok: true, zeile: data };
  } catch (e) { return (await warten(e)) || { ok: false, fehler: "Status nicht gespeichert" }; }
}

/** MA-1 (23.12) : « Vor Ort » a été noté par l'équipe ; en touchant « Feierabend » la personne le confirme, à CETTE heure (ma_status_nachmelden :
 *  mêmes gardes que ma_status_melden, le premier geste garde son heure). MA-RECETTE D20 : jamais « maintenant » à la place — sans réseau, l'heure de
 *  l'équipe attend sur le téléphone, avant le « Feierabend » qui la suit ; tout autre refus se dit, et rien n'est écrit. */
export async function vorOrtBestaetigen({ ref, am }) {
  if (DEMO) return { ok: true, demo: true };
  if (!ref || !am) return { ok: false, fehler: "Status nicht gespeichert" };
  let fehler = null;
  try {
    const { supabase } = await import("../../supabase.js");
    const { error } = await supabase.rpc("ma_status_nachmelden", { p_ref: ref, p_status: "vor_ort", p_am: am });
    if (!error) return { ok: true };
    fehler = error;
  } catch (e) { fehler = e; }
  try {
    const { supabase } = await import("../../supabase.js");
    if (netzFehlt(fehler) && statusParken({ konto: await kontoVon(supabase), ref, status: "vorort", am })) return { ok: true, wartet: true };
  } catch { /* le refus ci-dessous */ }
  const m = String((fehler && fehler.message) || ""), k = Object.keys(FEHLER).find((x) => m.includes(x));
  return { ok: false, fehler: k ? FEHLER[k] : "Status nicht gespeichert" };
}

export async function statusLesen(seit = null) {
  if (DEMO) return null; const d = (verlaufAkteur() || {}).drole; if (d && !darfSchreiben("plan", d, schreibRechteAktuell())) return null;   // F-080-8 (11.11.2026) : le profil connecté n'écrit pas le plan — la RPC le refuserait (403), on ne la demande pas
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("ma_status_lesen", { p_seit: seit });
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
