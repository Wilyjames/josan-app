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

export const CHECKIN_STATUS = [
  { key: "unterwegs", api: "unterwegs", label: "🚗 unterwegs", toast: "🚗 unterwegs gemeldet" },
  { key: "vorort", api: "vor_ort", label: "🟢 vor Ort", toast: "🟢 vor Ort gemeldet" },
  { key: "feierabend", api: "feierabend", label: "🏁 feierabend", toast: "🏁 Feierabend gemeldet" },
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

export async function statusMelden({ ref, status, startIso = null, baustelle = null }) {
  const s = CHECKIN_STATUS.find((x) => x.key === status);
  if (!s) return { ok: false, fehler: "Status unbekannt" };
  if (DEMO) return { ok: true, demo: true };   // V-21 (11.11.2026) : en démo, la confirmation seule — plus de toast « Demo » sous « Ich bin vor Ort » (chemin prod inchangé)
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("ma_status_melden",
      { p_ref: ref, p_status: s.api, p_start: startIso || null, p_baustelle: baustelle || null });
    if (error) {
      const m = String(error.message || "");
      const k = Object.keys(FEHLER).find((x) => m.includes(x));
      return { ok: false, fehler: k ? FEHLER[k] : "Status nicht gespeichert" };
    }
    return { ok: true, zeile: data };
  } catch { return { ok: false, fehler: "Status nicht gespeichert" }; }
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
