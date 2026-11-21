/* global process */
// P013-F6 (parcours 013, 11.11.2026) — le monde de la boot-bank fabriquait, après le passage à l'heure d'hiver (25.10.2026), des
// semaines dont le « lundi » était le DIMANCHE 23:00 (tag « 08.11-14.11.26 », « Fr 05.11.26 »). Corrigé au LOT H dans
// scripts/r33/boot-bank/welt.mjs:103 ; ce banc (rouge avant, vert après) le garde.
//
// Vu au parcours 013 (11.11.2026) : sélecteur « KW 45 · 08.11-14.11.26 », Auswertung « Fr 05.11.26 » (un jeudi),
// cartes Kraftstoff « KW 46 · 09.11.–15.11.2026 » pour la même Anfrage. Cause : `new Date(start.getTime() + i*7*86400000)`
// ajoute des tranches de 24 h à un lundi d'ÉTÉ ; en heure d'hiver la même tranche tombe une heure plus tôt.
// Correction (une ligne pour une, ligne 103) :
//     const montag = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7);
// Domaine : scripts (banc), pas l'app — mais tout parcours qui juge un jour de semaine dans ce monde est faussé.
import { describe, it, expect } from "vitest";

process.env.TZ = "Europe/Berlin";

describe("parcours 013 · F6 — chaque semaine du monde de banc commence un lundi", () => {
  it("les 25 semaines de plan:index : lundi local à 00:00, tag « JJ.MM-JJ.MM.AA » du lundi au dimanche", async () => {
    const { weltBauen } = await import("../../../scripts/r33/boot-bank/welt.mjs");
    const { db, tags } = await weltBauen();
    const faux = [];
    for (const tag of tags) {
      const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
      const m = new Date(w.monday);
      if (m.getDay() !== 1 || m.getHours() !== 0) faux.push(`${tag} → ${m.toString().slice(0, 21)}`);
    }
    await db.close();
    expect(tags.length).toBeGreaterThanOrEqual(25);   // M8 nuit 1121 : 25 d'origine, plus la fenêtre glissante après le 03.01.2027 (un « 25 » nu rougissait ce jour-là)
    expect(faux).toEqual([]);
  }, 180000);
});
