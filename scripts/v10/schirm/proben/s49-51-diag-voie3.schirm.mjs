// Diagnostic rapide (lecture seule, aucune ecriture) pour prepararer les
// sondes reelles S49/S50/S51 — voie3, 05.09.2026.
import { preambule, atteindre, roleOuAdmin, corpsTexte, boutonsVisibles, selectsVisibles, profilWechseln } from "./_s49-51-voie3-gemeinsam.mjs";

export const probe = {
  nom: "s49-51-diag-voie3",
  braucht: "sitzung",
  origine: "diagnostic prealable S49-S51 (voie3)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "DIAG"))) return;

    // Wochenplan : chercher le Kasten P-S41-BAHNHOF-NORD, KW37 et KW38.
    const rE = await roleOuAdmin(page, o, "diag", "Einsatzleitung");
    const plan = await atteindre(page, o, "diag_plan", "PLANUNG", "Wochenplan", rE.role);
    if (plan.ok) {
      o.mesure("diag_plan_bahnhof_present", (plan.corps || "").includes("BAHNHOF"));
      o.mesure("diag_plan_kowalski_present", (plan.corps || "").includes("KOWALSKI"));
      o.mesure("diag_plan_boutons", await boutonsVisibles(page));
      // chercher un selecteur de semaine (KW)
      o.mesure("diag_plan_kw_texte", ((plan.corps||"").match(/KW\s?\d\d/g)||[]).slice(0,10));
    }

    // Kraftstoff Leitstand
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "diag", "Kraftstoff");
    const fuel = await atteindre(page, o, "diag_fuel", "PLANUNG", "Kraftstoff", rK.role);
    if (fuel.ok) {
      o.mesure("diag_fuel_kowalski_present", (fuel.corps || "").includes("KOWALSKI"));
      o.mesure("diag_fuel_ka0413_present", (fuel.corps || "").includes("0413"));
      o.mesure("diag_fuel_boutons", await boutonsVisibles(page));
    }

    // Mitarbeiter role — voir le Stepper Kraftstoff
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "diag", "Mitarbeiter");
    o.mesure("diag_mitarbeiter_role_obtenu", rM.role);
    if (/Mitarbeiter$/.test(rM.role) && !/substitue/.test(rM.role)) {
      await o.attendre(1200);
      const c = await corpsTexte(page);
      o.mesure("diag_ma_corps", c.slice(0, 900));
      o.mesure("diag_ma_boutons", await boutonsVisibles(page));
    }

    // Stammdaten — troupe complete
    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "diag_stamm", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) {
      o.mesure("diag_stamm_bahnhof", (stamm.corps||"").includes("BAHNHOF"));
      o.mesure("diag_stamm_kowalski", (stamm.corps||"").includes("KOWALSKI"));
      o.mesure("diag_stamm_linden", (stamm.corps||"").includes("LINDEN"));
      o.mesure("diag_stamm_fz412", (stamm.corps||"").includes("412"));
    }
  },
};
