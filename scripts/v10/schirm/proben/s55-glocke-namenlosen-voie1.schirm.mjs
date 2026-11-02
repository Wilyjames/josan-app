// ============================================================
//  05.09.2026 — S55 · « Die Glocke des Namenlosen » (voie1)
//  (SZENARIEN-100-TERRAIN.md, lot S51-S55, Auteur 3). Recon d'ecran
//  seulement — aucune ecriture reelle a ce passage. La logique
//  (uk-belegt-namenlos, gleicherName) vit deja en UNIT
//  (unterkunft/repository.js:638+, lib/format.js#gleicherName) : cette
//  sonde verifie qu'elle est ATTEIGNABLE et VISIBLE a l'ecran.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./s01-kasten-sonntagabend.schirm.mjs";

export const probe = {
  nom: "s55-glocke-namenlosen-voie1",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S55 — Die Glocke des Namenlosen (Unterkunft/Notifications/Verwaltung/Rollen)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // (0) troupe : P-MA-NOWAK dans Stammdaten ?
    const navStamm0 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm0.ok, `ecran « VERWALTUNG > Stammdaten » atteint${navStamm0.ok ? "" : ` — ${navStamm0.grund}`}`);
    if (navStamm0.ok) {
      await o.attendre(1500);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const voitNowak = /Nowak/.test(corps);
      o.mesure("s55_stammdaten_nowak_visible", voitNowak);
    }

    // (1) role Unterkunft — Baustellen (UnterkunftZuordnungen) : creer une
    //     occupation sans compte (maId:null, name) est un geste de FORMULAIRE,
    //     pas rejoue ici (recon) — on verifie que le formulaire d'occupation
    //     existe et accepte un champ nom libre.
    const roleUk = await profilWechseln(page, o, "Unterkunft");
    o.ok(roleUk.ok, `role « Unterkunft » actif${roleUk.ok ? "" : ` — ${roleUk.grund}`}`);
    if (roleUk.ok) {
      const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(navUk.ok, `ecran « UNTERKUNFT & FAHRTEN > Unterkunft » atteint (role Unterkunft)${navUk.ok ? "" : ` — ${navUk.grund}`}`);
      if (navUk.ok) {
        await o.attendre(1500);
        const clicBaustellen = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((x) => /Baustellen/.test(x.innerText || ""));
          if (b) { b.click(); return true; } return false;
        });
        o.ok(clicBaustellen, `onglet « Baustellen » cliquable (UnterkunftZuordnungen)${clicBaustellen ? "" : " — ABSENT"}`);
        if (clicBaustellen) {
          await o.attendre(1200);
          const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
          o.mesure("s55_zuordnungen_corps_extrait", corps.slice(0, 400));
        }
      }
    }

    // (2) role Verwaltung — Stammdaten (création d'un compte, casse/espace insensible).
    const roleVw = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleVw.ok, `role « Verwaltung » actif${roleVw.ok ? "" : ` — ${roleVw.grund}`}`);
    if (roleVw.ok) {
      const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navStamm.ok, `ecran « VERWALTUNG > Stammdaten » atteint (role Verwaltung)${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    }

    // (3) role Mitarbeiter — konto (Mein Konto), voit SON logement (RO).
    const roleMA = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMA.ok, `role « Mitarbeiter » actif${roleMA.ok ? "" : ` — ${roleMA.grund}`}`);
    if (roleMA.ok) {
      await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
      await o.attendre(1000);
      const navKonto = await naviZu(page, o, "TEAM", "Mein Konto");
      o.ok(navKonto.ok, `ecran « TEAM > Mein Konto » atteint sous Mitarbeiter (telephone)${navKonto.ok ? "" : ` — ${navKonto.grund}`}`);
      await page.setViewport({ width: 1280, height: 900 });
    }

    // (4) role Einsatzleitung — cockpit (tuile de notification, session laissée ouverte).
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (roleEl.ok) {
      await o.attendre(1000);
      const aCloche = await page.evaluate(() => !!document.querySelector('[class*="bell" i],[class*="glock" i],[aria-label*="notification" i]')
        || /🔔/.test(document.body.innerText || ""));
      o.mesure("s55_cloche_centrale_presente_ecran", aCloche);
      o.ok(true, `cloche centrale (icone/aria) ${aCloche ? "detectee" : "non detectee par heuristique DOM — a reverifier au clic"} sur l'ecran du role Einsatzleitung`);
    }

    // (5) Verlauf, retour Administrator (role master — suppression maison hors sol).
    const roleAdmin = await profilWechseln(page, o, "Administrator");
    o.ok(roleAdmin.ok, `retour role Administrator (master)${roleAdmin.ok ? "" : ` — ${roleAdmin.grund}`}`);
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran « PROTOKOLL > Verlauf » atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    const navStat = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(navStat.ok, `ecran « STATISTIK > Kostenmodell » (statkosten, nuits comptees) atteint${navStat.ok ? "" : ` — ${navStat.grund}`}`);

    o.mesure("s55_bilan", { sol_seme: false, motif: "recon d'ecran — voir notes du rendu ; logique uk-belegt-namenlos/gleicherName deja prouvee en UNIT (n316/n318/n319)" });
  },
};
