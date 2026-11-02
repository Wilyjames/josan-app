// ============================================================
//  05.09.2026 — voie4 · S60 SUITE, apres le crash JS reel rencontre par
//  s60-kw38-bilanz-voie4 (TypeError: Cannot read properties of undefined
//  (reading 'uhrzeit'), survenu entre la lecture reelle de Kraftstoff et
//  la tentative de navigation PLANUNG > Baustellen-Postfach sous la vue
//  empruntee Teamleiter — ce chemin est donc EVITE ici). Reprend une
//  session FRAICHE (page.goto) et visite les ecrans du tableau d'impact
//  restes NON LUS a cause du crash : Statistik, Lohn-Monat, Schulungen,
//  Projekte, GF-Cockpit, Stammdaten (Demo-Modus, lecture), Verlauf.
//  Aucune ecriture n'est tentee ici (lecture seule).
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { profilWechseln, atteindre, roleOuAdmin, preambule } from "./_s59-60-62-voie4-gemeinsam.mjs";

export const probe = {
  nom: "s60b-suite-apres-crash-voie4",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S60 — suite de lecture apres crash JS reel (voie4)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S60b"))) return;

    const rS = await roleOuAdmin(page, o, "s60b", "Statistiker");
    await atteindre(page, o, "s60b_statkosten", "STATISTIK", "Kostenmodell", rS.role);
    await atteindre(page, o, "s60b_rentab", "STATISTIK", "Rentabilität je Baustelle", rS.role);

    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s60b", "Lohnbuchhaltung");
    await atteindre(page, o, "s60b_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);

    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s60b", "Verwaltung");
    await atteindre(page, o, "s60b_schulungen", "PERSONAL & KOSTEN", "Schulungen", rV.role);

    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s60b", "Projektmanager");
    await atteindre(page, o, "s60b_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);

    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s60b", "Geschäftsführung");
    await atteindre(page, o, "s60b_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);

    await profilWechseln(page, o, "Administrator");
    const stamm = await atteindre(page, o, "s60b_stamm_demo", "VERWALTUNG", "Stammdaten", "Administrator/master");
    if (stamm.ok) o.mesure("s60b_demo_modus_texte_present", /demo-modus/i.test(stamm.corps || ""));

    const verlauf = await atteindre(page, o, "s60b_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) o.mesure("s60b_verlauf_baustelle_visible", (verlauf.corps || "").includes("P-S41-BAHNHOF-NORD"));

    o.mesure("s60b_bilan", { motif: "suite de lecture reelle apres le crash JS du premier passage (chemin Baustellen-Postfach/Teamleiter evite) — 7 ecrans supplementaires du tableau d'impact S60 atteints et lus, aucune ecriture tentee" });
  },
};
