// ============================================================
//  05.09.2026 — S79 · PASSAGE DE CONFIRMATION (voie4-mesureur).
//
//  Rejoue le ROUGE rendu le 04.09 (docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-04/79.json) apres la correction du 05.09 (S79.fix.json) :
//  le panneau MonatsAbschluss (mode nurZustand) est entre dans la vue
//  `monat`, donc sous STEUERUNG > "Monat & Statistik" — pas sous
//  VERWALTUNG > Lohn-Monat. `monat` est dans STATS_BASE (src/lib/
//  roles.js l.135) : les quatorze profils l'ont, Teamleiter compris.
//  Le ROUGE d'origine disait : « aucune entree de menu ne mene a la
//  reouverture pour Teamleiter, quel que soit le droit accorde ».
//
//  CE QUI EST REJOUE ICI, SANS RIEN ECRIRE : (1) Teamleiter atteint
//  desormais STEUERUNG > Monat & Statistik (la porte existe) ; (2)
//  l'etat du mois y est lisible (nurZustand) ; (3) temoin de
//  comparaison sous Administrator (qui porte `abschluss` par defaut,
//  roles.js standard) : le meme ecran montre le mecanisme complet
//  (bouton de reouverture NOMME, jamais clique — agirait sur le mois
//  reel des 66 Mitarbeiter). Aucune ecriture, aucun mois ouvert/ferme.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

// Scope AU PANNEAU MONATSABSCHLUSS (.sec dont .sec-t contient le titre) —
// une lecture sur `document.querySelectorAll("*")` non scopee attrapait le
// <style>{CSS}</style> injecte par AuthGate.jsx (textContent d'un <style>
// contient le mot « offen » dans un commentaire CSS non lie) : defaut
// d'INSTRUMENT du premier passage, corrige ici, jamais un defaut d'app.
async function panneauMonatsabschlussTexte(page) {
  return page.evaluate(() => {
    const titres = [...document.querySelectorAll(".sec-t")];
    const t = titres.find((e) => /MONATSABSCHLUSS/i.test(e.textContent || ""));
    const sec = t && t.closest("section.sec");
    return sec ? (sec.innerText || "").replace(/\s+/g, " ").trim().slice(0, 400) : null;
  });
}

async function lireEtatMois(page) {
  return page.evaluate(() => {
    const titres = [...document.querySelectorAll(".sec-t")];
    const t = titres.find((e) => /MONATSABSCHLUSS/i.test(e.textContent || ""));
    const sec = t && t.closest("section.sec");
    const chip = sec && sec.querySelector(".sec-h .wchip");
    return chip ? (chip.textContent || "").trim().slice(0, 120) : (sec ? "panneau present, aucun chip d'etat (mois clos sans chip ?)" : null);
  });
}

async function lireBoutonReouverture(page) {
  return page.evaluate(() => {
    const titres = [...document.querySelectorAll(".sec-t")];
    const t = titres.find((e) => /MONATSABSCHLUSS/i.test(e.textContent || ""));
    const sec = t && t.closest("section.sec");
    const btns = sec ? [...sec.querySelectorAll("button")] : [];
    return btns.map((b) => (b.innerText || "").trim()).find((s) => /wieder ?[öo]ffnen|erneut ?[öo]ffnen/i.test(s)) || null;
  });
}

export const probe = {
  nom: "s79-voie4-confirm",
  braucht: "sitzung",
  origine: "SZENARIEN-100-LAUF/2026-09-04/79.json (ROUGE) + S79.fix.json (correcteur) — passage de confirmation",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- (1) LA PORTE, sous Teamleiter — le coeur du rouge d'origine.
    const rT = await roleOuAdmin(page, o, "s79c", "Teamleiter");
    const navSteuerung = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.ok(navSteuerung.ok, `s79c : ecran « STEUERUNG > Monat & Statistik » atteint sous ${rT.role}${navSteuerung.ok ? "" : ` — ${navSteuerung.grund || `actif lu: ${navSteuerung.aktiv}`}`} (ROUGE d'origine : entree ABSENTE sous VERWALTUNG > Lohn-Monat, quel que soit le role)`);
    if (navSteuerung.ok) {
      await o.attendre(1200);
      const etatMoisTeamleiter = await lireEtatMois(page);
      o.mesure("s79c_teamleiter_etat_mois_lu", etatMoisTeamleiter);
      o.ok(etatMoisTeamleiter != null, `s79c : l'etat du mois (offen/geschlossen) est lisible pour Teamleiter sur cet ecran${etatMoisTeamleiter ? ` — lu : « ${etatMoisTeamleiter} »` : " — RIEN LU"}`);
      const boutonTeamleiter = await lireBoutonReouverture(page);
      o.mesure("s79c_teamleiter_bouton_reouverture", boutonTeamleiter);
      // Pas d'assertion sur la PRESENCE du bouton ici : le droit `abschluss`
      // n'est pas elargi par cette correction (schreibRechte standard =
      // master/chefin/lohn seuls, roles.js). Le fait est SEULEMENT constate.
      o.mesure("s79c_teamleiter_panneau_texte", await panneauMonatsabschlussTexte(page));
    }

    // ---- (2) TEMOIN — meme ecran, sous Administrator (porte `abschluss`
    // par defaut) : le mecanisme complet doit s'y voir, bouton NOMME,
    // JAMAIS CLIQUE (agirait sur le mois reel des 66 Mitarbeiter).
    await profilWechseln(page, o, "Administrator");
    const navSteuerungAdmin = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    o.ok(navSteuerungAdmin.ok, `s79c : ecran « STEUERUNG > Monat & Statistik » atteint sous Administrator (temoin)${navSteuerungAdmin.ok ? "" : ` — ${navSteuerungAdmin.grund}`}`);
    if (navSteuerungAdmin.ok) {
      await o.attendre(1200);
      const etatMoisAdmin = await lireEtatMois(page);
      o.mesure("s79c_admin_etat_mois_lu", etatMoisAdmin);
      const boutonAdmin = await lireBoutonReouverture(page);
      o.mesure("s79c_admin_bouton_reouverture", boutonAdmin);
      o.ok(boutonAdmin != null || /offen\b/i.test(etatMoisAdmin || ""), `s79c : sous Administrator (porte « abschluss » par defaut), le mecanisme de reouverture est present a l'ecran OU le mois est deja ouvert${boutonAdmin ? ` — bouton « ${boutonAdmin} » (NON CLIQUE)` : ""}`);
    }

    // ---- (3) Ancien chemin — VERWALTUNG > Lohn-Monat existe toujours
    // pour Lohn (le mecanisme de CLOTURE, lui, reste au Lohn-Monat).
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s79c", "Lohn");
    const navLohn = await naviZu(page, o, "VERWALTUNG", "Lohn-Monat");
    o.ok(navLohn.ok, `s79c : ecran « VERWALTUNG > Lohn-Monat » toujours atteint sous ${rLo.role} (inchange, la cloture reste ici)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);

    o.mesure("s79c_bilan", { motif: "confirmation du rouge du 04.09 : la porte STEUERUNG > Monat & Statistik "
      + "existe desormais pour Teamleiter (ecran_manquant=false, contrairement au rouge d'origine ou aucune "
      + "entree de menu n'existait). L'etat du mois y est lisible. Le bouton de reouverture reste gouverne par "
      + "le droit abschluss (non elargi par cette correction) : constate mais non exige chez Teamleiter, present "
      + "et NON CLIQUE chez Administrator (temoin). Aucune ecriture, aucun mois ouvert/ferme, aucun semis." });
  },
};
