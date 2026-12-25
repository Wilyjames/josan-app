// Der nachgestellte Server der Aufträge (Zustände wie zwilling_auftrag_*), für die Bänke von Concept 1 n° 6.
import { vi } from "vitest";
export function server() {
  const db = new Map(); let n = 0;
  const nach = (id, von, status, mehr = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status }, mehr); return { ...a }; };
  return { db, alle: () => [...db.values()], bekannt: async ({ p_schluessel }) => [...db.values()].filter((x) => p_schluessel.includes(x.schluessel)).map((x) => ({ ...x })),
    anlegen: async (a) => { n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, schritt: a.p_schritt, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z, neu: true }; },
    lesen: async ({ p_status }) => [...db.values()].filter((x) => p_status.includes(x.status)).map((x) => ({ ...x })),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => nach(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    reservieren: async ({ p_id }) => { const a = db.get(p_id); return a && a.status === "faellig" ? { reserviert: true, marke: `m-${p_id}` } : { reserviert: false, grund: "vergeben" }; },
    abschliessen: async ({ p_id, p_ok, p_ergebnis }) => nach(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    ja: async ({ p_id }) => nach(p_id, ["wartet_ja"], "faellig"), nein: async ({ p_id }) => nach(p_id, ["wartet_ja", "einspruch_frist"], "abgelehnt"),
    rueckgaengig: async ({ p_id }) => nach(p_id, ["ausgefuehrt"], "rueckgaengig"),
    hebungHalt: vi.fn(async ({ p_id }) => ({ ...db.get(p_id) })), tick: () => { for (const x of db.values()) if (x.status === "einspruch_frist") x.status = "faellig"; } };
}
