// ============================================================
//  05.09.2026 — SUITE de s100v2-confirm-admin : le premier passage a
//  trouve le groupe VERWALTUNG PRESENT dans le menu Einsatzleitung
//  (contrairement a ce que le mesureur d'origine de S35 avait note, et
//  a ce que le correcteur avait tenu pour doctrine n156). Cette sonde
//  precise LEQUEL des faits est vrai : le groupe est-il visible parce
//  qu'il porte une autre entree (lohnauto, DISPO_ALLOW einsatzleiter
//  l.184 de src/lib/roles.js), ou l'entree « Stammdaten » elle-meme
//  est-elle atteignable ?
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes, eintraege } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s100v2-confirm-el",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/35.json + 35.fix.json — precision sur l'acces Einsatzleitung a VERWALTUNG",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const rEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(rEl.ok, `role « Einsatzleitung » actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
    if (!rEl.ok) return;

    const gs = await groupes(page);
    o.mesure("s35b_groupes_einsatzleitung", gs);
    o.ok(gs.some((g) => /VERWALTUNG/i.test(g)), "S35 (precision) : le groupe VERWALTUNG est visible dans le menu Einsatzleitung");

    // Ouvre PRECISEMENT le groupe VERWALTUNG et lit ses entrees.
    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("s35b_nav_stammdaten_einsatzleitung", nav);
    o.ok(!nav.ok, `S35 (precision) : sous Einsatzleitung, l'entree « Stammdaten » N'est PAS atteignable dans le groupe VERWALTUNG (regime documentaire hors de portee)${nav.ok ? " — ATTEIGNABLE, contredit la doctrine n156" : ""}`);
    o.mesure("s35b_entrees_verwaltung_einsatzleitung", nav.eintraege || null);

    await profilWechseln(page, o, "Administrator");
    o.mesure("s35b_bilan", {
      motif: "le groupe VERWALTUNG est visible sous Einsatzleitung parce qu'il porte au moins une autre entree "
        + "(lohnauto — suivi Lohn-Auto, DISPO_ALLOW einsatzleiter) ; ceci ne contredit pas la doctrine n156 si "
        + "« Stammdaten » elle-meme reste absente de ce groupe pour ce role — voir s35b_entrees_verwaltung_einsatzleitung.",
    });
  },
};
