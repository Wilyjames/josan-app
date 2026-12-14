// ============================================================
//  Z1 / AUTO-LN lot 2 (14.12.2026) — « ALS NACHTRAG ERFASSEN » D'UNE MEHRLEISTUNG GEMELDET, SANS CLIC (katalog 4a6424522d).
//  Une Mehrleistung déclarée au Kasten (status « gemeldet ») d'UN SEUL projet devient un Nachtrag « erfasst » sans montant
//  (nachtragAusMehrleistung : betrag 0 — le montant reste le geste du Projektmanager), par la porte du bouton :
//  projekteRepository.nachtragErfassen (clientRequestId « ml:<id> » : rejoué, il retrouve SON Nachtrag) puis
//  mehrleistungUebernehmen (même Nachtrag = rien à refaire). Réversible (le Nachtrag erfasst se modifie ou se storniert) :
//  tout de suite. Rattachée à 0 ou à plusieurs projets : rien ne part, la carte du projet la garde pour un humain.
//  Jamais : un montant, un statut de Nachtrag au-delà d'« erfasst », la paie.
// ============================================================
import { schluesselSauber } from "./regeln.js";

export const ART_ML = "nachtrag_aus_mehrleistung";
const txt = (v) => (v == null ? "" : String(v).trim());

/** Le projet unique d'une Mehrleistung (projektId d'abord, sinon la règle du projet), sinon null. */
export function mlProjekt(m, projekte, desProjekts) {
  const liste = (projekte || []).filter((p) => p && p.id && !p.archiviert);
  if (m && m.projektId) return liste.find((p) => p.id === m.projektId) || null;
  const treffer = liste.filter((p) => desProjekts([m], p).length === 1);
  return treffer.length === 1 ? treffer[0] : null;
}

/** Les Nachträge à poser maintenant, et les lignes du registre qui n'ont plus de raison. */
export function mehrleistungPlanen({ mehrleistungen = [], projekte = [], offen = [], desProjekts } = {}) {
  const neu = [];
  const lebt = new Map();
  for (const m of mehrleistungen || []) {
    if (!m || !m.id || m.status !== "gemeldet") continue;
    const p = mlProjekt(m, projekte, desProjekts);
    if (!p) continue;
    lebt.set(txt(m.id), p);
    neu.push({ art: ART_ML, schluessel: schluesselSauber(`ml:${m.id}`),
      titel: `Nachtrag erfasst · ${txt(p.name || p.titel || p.nr) || "Projekt"} · ${txt(m.beschreibung) || "Mehrleistung"}`.slice(0, 200),
      grund: "Mehrleistung vom Einsatz gemeldet — als Nachtrag ohne Betrag erfasst; den Betrag setzt der Projektmanager",
      daten: { mehrleistung: txt(m.id), projekt: txt(p.id) }, m, projekt: p });
  }
  const entfallen = [];
  for (const v of offen || []) {
    if (!v || v.stand !== "vorgemerkt" || v.art !== ART_ML) continue;
    if (!lebt.has(txt(v.daten && v.daten.mehrleistung))) entfallen.push({ id: v.id, grund: "Mehrleistung schon übernommen oder keinem Projekt eindeutig zugeordnet" });
  }
  return { neu, entfallen };
}

/**
 * Un passage. `erfassen(m, projekt)` → { id, nr } : la porte du bouton (nachtragErfassen + mehrleistungUebernehmen).
 * Idempotent : le registre ne fait naître l'action qu'une fois ; la porte du Nachtrag retrouve le sien au rejeu.
 */
export async function mehrleistungLauf({ mehrleistungen, projekte, desProjekts, register, erfassen, budget = 25 } = {}) {
  const out = { vorgemerkt: 0, ausgefuehrt: 0, entfallen: 0, fehler: 0 };
  if (!register || typeof erfassen !== "function" || typeof desProjekts !== "function") return out;
  let h;
  try { h = await register.heute(); } catch { out.fehler++; return out; }
  const offen = [...((h && h.einspruch_offen) || []), ...((h && h.faellig) || [])];
  const plan = mehrleistungPlanen({ mehrleistungen, projekte, offen, desProjekts });
  for (const e of plan.entfallen) {
    if (budget-- <= 0) return out;
    try { const r = await register.entfallen(e.id, e.grund); if (r && r.ok) out.entfallen++; } catch { out.fehler++; }
  }
  for (const n of plan.neu) {
    if (budget-- <= 0) return out;
    try {
      const v = await register.vormerken(n);
      if (v && v.neu) out.vorgemerkt++;
      if (!v || v.stand !== "vorgemerkt" || !v.faellig) continue;
      const r = await erfassen(n.m, n.projekt);
      if (!r || !r.id) { out.fehler++; continue; }
      const a = await register.ausgefuehrt(v.id, { nachtrag: txt(r.id), nr: txt(r.nr) });
      if (a && a.ok) out.ausgefuehrt++;
    } catch { out.fehler++; }
  }
  return out;
}
