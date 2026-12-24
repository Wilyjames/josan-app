// JOSAN · source des questions KOORDINATION (S1-FRAGEN) : la même lecture que Aufgaben, Überwachung et Ziele. Lecture seule ; une lecture tombée rend null.
import { verlaufAkteur } from "../../../../lib/verlauf.js";

export const QUELLEN = {
  async kooListe(ctx) {
    const { koordinationRepository } = await import("../../../koordination/repository.js"), a = verlaufAkteur() || {};
    const d = await koordinationRepository.uebersicht({ drole: ctx.drole || "", akteur: a.name || "" });
    return d && !d.leseFehler && Array.isArray(d.todos) && Array.isArray(d.ziele) ? { todos: d.todos, ziele: d.ziele } : null;
  },
  /** RECHT 8 (Chef, 24.12.2026, 18:44) — was auf die Geschäftsführung wartet : je Titel die Zahl, vom SERVER (zwilling_wartet_auf_gf_1224, Migration 20261224010600 : nie Lohn, nie Gesundheit, kein Inhalt).
   *  Gelesen für die vier Profile, die der Server erlaubt : dieselbe Zahl für alle. Lesung gefallen, Funktion nicht da, nicht erlaubt : null. */
  async gfWartet(ctx) {
    if (!ctx || !["teamleiter", "chefin", "master", "qm"].includes(ctx.drole)) return null;
    try { const { supabase } = await import("../../../../supabase.js"); const { data, error } = await supabase.rpc("zwilling_wartet_auf_gf_1224"); if (error || !Array.isArray(data)) return null;
      return data.map((z) => ({ titel: String(z.titel || ""), anzahl: Number(z.anzahl) || 1, frist: z.frist ? String(z.frist).slice(0, 10) : "" })).filter((z) => z.titel); } catch { return null; }
  },
};
