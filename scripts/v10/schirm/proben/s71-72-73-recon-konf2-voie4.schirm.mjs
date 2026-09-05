// ============================================================
// RECON — 06.09.2026, mesureur KONF2 voie4, lot S71/S72/S73.
// Sonde de reconnaissance UNIQUEMENT (ne seme rien) : quelle identite
// porte le couloir, quels groupes de menu sont offerts, l'onglet
// « Profil wechseln » propose-t-il bien les hats Kraftstoff/Material/
// Einsatzleiter/Unterkunft, et le compte p-rolle-mitarbeiter est-il
// toujours orphelin (S73.fix.json, offen).
//
// CONSTAT DU PREMIER PASSAGE (06.09, 00h~) : la porte "Profil wählen"
// est apparue en POLONAIS ("Wybierz profil") — reglage partage
// (ui.lang, spiegelSchreiben server-side, PAS localStorage) laisse par
// une autre voie/scenario ce soir (S70/S72 testent tr/pl). aufDerMaison
// (framework, non modifiable) ne reconnait que le allemand. Cette
// sonde pose donc SON PROPRE prealable, insensible a la langue (classes
// CSS .pw-tile, jamais un texte traduit), et repose "Deutsch" via le
// select.lang-sel AVANT toute navigation par libelle allemand (naviZu) —
// exactement le geste que s47-voie4-confirm/s100v2-confirm-admin font
// deja ailleurs dans ce depot (seRemettreEnDeutsch).
// ============================================================
import { naviZu, groupes } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function maisonQuelleQueSoitLaLangue(page, o, sekunden = 30) {
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      tuiles: [...document.querySelectorAll(".pw-tile")].length,
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion" };
    if (etat.nav) return { ok: true, wo: "barre laterale" };
    if (etat.tuiles > 0) return { ok: true, wo: `porte de choix de profil (${etat.tuiles} tuiles, langue quelconque)` };
    await o.attendre(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 200));
  return { ok: false, grund: `rien reconnu en ${sekunden}s — dernier ecran : « ${dernier} »` };
}

async function reposerAllemand(page, o) {
  const etatAvant = await page.evaluate(() => {
    const sel = document.querySelector("select.lang-sel");
    return sel ? sel.value : null;
  });
  o.mesure("recon_langue_avant", etatAvant);
  if (etatAvant && etatAvant !== "de") {
    await page.evaluate(() => {
      const sel = document.querySelector("select.lang-sel");
      if (!sel) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, "de");
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    await o.attendre(1500);
  }
  const etatApres = await page.evaluate(() => {
    const sel = document.querySelector("select.lang-sel");
    return sel ? sel.value : null;
  });
  o.mesure("recon_langue_apres", etatApres);
  return etatApres;
}

export const probe = {
  nom: "s71-72-73-recon-konf2-voie4",
  braucht: "sitzung",
  origine: "reconnaissance mesureur KONF2 voie4",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await maisonQuelleQueSoitLaLangue(page, o, 30);
    o.ok(maison.ok, `recon : la session arrive connectee${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    if (maison.wo.startsWith("porte")) {
      const clicAdmin = await klickText(page, "Administrator");
      o.mesure("recon_clic_administrator_sur_porte", clicAdmin);
      await o.attendre(1800);
    }
    const nav1 = await page.evaluate(() => !!document.querySelector(".side-nav"));
    o.ok(nav1, `recon : barre laterale rendue apres choix Administrator${nav1 ? "" : " — TOUJOURS ABSENTE"}`);

    o.mesure("recon_langue_forcee", await reposerAllemand(page, o));

    const groupesLus = await groupes(page);
    o.mesure("recon_groupes_menu_apres_de", groupesLus);
    o.ok(groupesLus.some((g) => /PROTOKOLL/i.test(g)), `recon : le menu est bien en allemand (groupe PROTOKOLL lu)${groupesLus.some((g) => /PROTOKOLL/i.test(g)) ? "" : ` — groupes lus : ${JSON.stringify(groupesLus)}`}`);

    // Quelles tuiles « Profil wechseln » sont offertes (hats internes) ?
    const bascule = await klickText(page, "Profil wechseln");
    o.mesure("recon_bouton_profil_wechseln", bascule);
    if (bascule) {
      await o.attendre(1200);
      const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
      o.mesure("recon_tuiles_profil_wechseln", tuiles);
      await klickText(page, "Administrator");
      await o.attendre(1200);
    }

    // Stammdaten > SCHREIBRECHTE ligne Kraftstoff (etat actuel, lecture seule).
    const stamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.mesure("recon_stammdaten_nav", stamm);
    if (stamm.ok) {
      await o.attendre(900);
      const ligneKraftstoff = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        return { checkboxes: [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked })) };
      });
      o.mesure("recon_schreibrechte_kraftstoff_actuel", ligneKraftstoff);
      const listeAnsicht = await page.evaluate(() => {
        const h = [...document.querySelectorAll("*")].find((e) => /MITARBEITER-ANSICHT/i.test(e.textContent || "") && e.children.length < 4);
        if (h) h.scrollIntoView({ block: "center" });
        return h ? (h.closest("section, div")?.innerText || "").replace(/\s+/g, " ").slice(0, 600) : "section ABSENTE de cet ecran";
      });
      o.mesure("recon_mitarbeiter_ansicht_section", listeAnsicht);
    }

    // Kraftstoff Leitstand — etat actuel (lecture) sous le hat Kraftstoff.
    const rK = await klickText(page, "Profil wechseln");
    if (rK) { await o.attendre(1000); await klickText(page, "Kraftstoff"); await o.attendre(1200); }
    const fuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.mesure("recon_leitstand_nav_sous_kraftstoff_hat", fuel);
    if (fuel.ok) {
      await o.attendre(900);
      o.mesure("recon_leitstand_corps", await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200)));
      o.mesure("recon_leitstand_boutons", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40)));
    }
    await klickText(page, "Profil wechseln"); await o.attendre(900); await klickText(page, "Administrator"); await o.attendre(900);

    // Anschlaege / SchwarzesBrett — etat actuel.
    const brett = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.mesure("recon_mitteilungen_nav", brett);
    if (brett.ok) {
      await o.attendre(900);
      o.mesure("recon_brett_onglet_clic", await klickText(page, "Schwarzes Brett") || await klickText(page, "Aushänge") || await klickText(page, "Anschläge"));
      await o.attendre(900);
      o.mesure("recon_brett_corps", await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1800)));
    }

    // Fuhrpark Fahrzeugliste — etat actuel des libelles des boutons Speichern.
    const fzl = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.mesure("recon_fahrzeugliste_nav", fzl);
    if (fzl.ok) {
      await o.attendre(900);
      o.mesure("recon_fahrzeugliste_boutons_speichern", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter((t) => /speichern/i.test(t))));
    }
  },
};
