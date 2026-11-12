// ROUGE VOULU : le monde de banc des parcours (weltBauen) avance les lundis de 7×86400000 ms ; après le passage à l'heure d'hiver (25.10.2026) chaque « lundi » des semaines est un DIMANCHE 23 h (« 08.11-14.11.26 », jours affichés « Di 02.11.26 » pour un lundi) — à verdir par la correction dans scripts/r33/boot-bank/welt.mjs:103
//
// PARCOURS 072 (11.11.2026). Ce n'est pas une faute de l'app (src/lib/dates.js:564 a déjà corrigé ce
// piège) mais de l'OUTIL : toutes les fenêtres de parcours qui jouent ce monde voient des semaines
// décalées d'un jour et risquent de le rapporter comme faute de l'app.
// Correction exacte, l. 103 : `const montag = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7);`
// (même nombre de lignes ; le jour civil avance, l'heure reste minuit local).
import { describe, it, expect } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

describe("PARCOURS 072 · le monde de banc : chaque semaine commence un LUNDI", () => {
  it("toutes les clefs plan:week:<tag> portent un lundi, même après le changement d'heure", async () => {
    const { db, tags } = await weltBauen();
    try {
      const faux = [];
      for (const tag of tags) {
        const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
        const m = new Date(w.monday);
        if (m.getDay() !== 1) faux.push(`${tag} (lundi = ${m.toString().slice(0, 15)})`);
      }
      expect(faux, "semaines dont le « lundi » n'est pas un lundi").toEqual([]);
    } finally { await db.close(); }
  }, 120000);
});
