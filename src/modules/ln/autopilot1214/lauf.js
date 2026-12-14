// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — UN PASSAGE DU LN-AUTOPILOT (sans React ; les portes sont données).
//  1. lit le registre (ln_autopilot_heute) ; 2. ce qui n'a plus de raison → entfallen ; 3. vormerkt le neuf (idempotent
//  au serveur : la même action ne naît qu'une fois, quel que soit l'onglet ou le compte) ; 4. exécute ce qui est échu
//  (réversible : tout de suite ; irréversible : après le délai d'Einspruch), par LA porte du bouton (mgmt.lnAnfordern),
//  puis le dit au registre (trace « automatisch » au Verlauf). Plafond : MAX_JE_LAUF actions par passage (comme le
//  moteur du Netz, 25). Jamais d'exception : une erreur se compte, le passage suivant reprend.
// ============================================================
import { lnAutopilotPlanen, ausfuehrungsZiel } from "./regeln.js";

export const MAX_JE_LAUF = 25;

export async function lnAutopilotLauf({ boxen = [], anfragen = [], nochOffen, register, anfordern, jetzt = new Date() } = {}) {
  const out = { vorgemerkt: 0, ausgefuehrt: 0, entfallen: 0, fehler: 0, heute: null };
  if (!register || typeof anfordern !== "function") return out;
  let h;
  try { h = await register.heute(); } catch { out.fehler++; return out; }
  const offen = [...((h && h.einspruch_offen) || []), ...((h && h.faellig) || [])];
  const plan = lnAutopilotPlanen({ boxen, anfragen, offen, jetzt, nochOffen });
  let budget = MAX_JE_LAUF;
  const weg = new Set();
  for (const e of plan.entfallen) {
    if (budget-- <= 0) break;
    try { const r = await register.entfallen(e.id, e.grund); if (r && r.ok) { out.entfallen++; weg.add(e.id); } } catch { out.fehler++; }
  }
  const faellig = new Map(((h && h.faellig) || []).filter((v) => v && !weg.has(v.id)).map((v) => [v.id, v]));
  for (const n of plan.neu) {
    if (budget <= 0) break;
    try {
      const v = await register.vormerken(n);
      if (v && v.neu) { out.vorgemerkt++; budget--; }
      if (v && v.faellig && v.stand === "vorgemerkt") faellig.set(v.id, v);
    } catch { out.fehler++; }
  }
  for (const v of faellig.values()) {
    if (budget-- <= 0) break;
    const ziel = ausfuehrungsZiel(v, { boxen });
    if (!ziel) continue;   // la box n'est pas dans la semaine ouverte : le passage d'une autre semaine la prendra
    try {
      const r = await anfordern(ziel.box);
      if (!r) { out.fehler++; continue; }
      const a = await register.ausgefuehrt(v.id, { anfrage: r.id || null, mahnungen: Number(r.mahnungen) || 0 });
      if (a && a.ok) out.ausgefuehrt++;
    } catch { out.fehler++; }
  }
  try { out.heute = await register.heute(); } catch { out.heute = h; }
  return out;
}
