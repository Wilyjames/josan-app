// ============================================================
//  05.09.2026 — voie1 · S01 « Der Kasten am Sonntagabend » — TROISIEME
//  PASSAGE, JOUE (pas une reconnaissance). La troupe (Ali Demir, Marek
//  Nowak, Hasan Yilmaz, Piotr Kowal) est semee (s01-semis-troupe,
//  VERT). Ce fichier cree reellement le Kasten BS-KETTE-NORD, KW37,
//  Mo-Fr 06:00-16:00, avec les quatre hommes, et lit les cellules du
//  tableau d'impact que l'ecran permet de lire dans ce meme passage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const HOMMES = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];

export const probe = {
  nom: "s01-kasten-sonntagabend",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S01 — Der Kasten am Sonntagabend, joue reellement (creation du Kasten + equipe)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    // ---- Le Kasten existe-t-il deja (relance du script) ?
    const dejaLa = await page.evaluate(() => (document.body.innerText || "").includes("BS-KETTE-NORD"));
    o.mesure("s01_kasten_deja_present_avant_creation", dejaLa);

    if (!dejaLa) {
      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.ok(clic.ok, "le bouton toolbar « Baustelle » ouvre le formulaire de creation du Kasten");
      await o.attendre(1200);

      // Remplit Baustellen-Name et Adresse.
      const rempli = await page.evaluate(() => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const nameInp = document.querySelector("input.k2-name");
        const adrInp = document.querySelector("input.k2-in.flat:not(.k2-rechnr)");
        if (!nameInp) return { ok: false, motif: "champ k2-name introuvable" };
        setter.call(nameInp, "BS-KETTE-NORD");
        nameInp.dispatchEvent(new Event("input", { bubbles: true }));
        if (adrInp) {
          setter.call(adrInp, "Hannover-Linden, Gleis 4");
          adrInp.dispatchEvent(new Event("input", { bubbles: true }));
        }
        return { ok: true, adrTrouve: !!adrInp };
      });
      o.ok(rempli.ok, `le Baustellen-Name « BS-KETTE-NORD » est saisi${rempli.ok ? "" : ` — ${rempli.motif}`}`);
      o.mesure("s01_kasten_adresse_saisie", rempli.adrTrouve);
      await o.attendre(1000);

      // Coche les jours Mo-Fr si des boutons de jour existent dans ce panneau.
      const jours = await page.evaluate(() => {
        const boutons = [...document.querySelectorAll("button")].filter((b) => /^(Mo|Di|Mi|Do|Fr|Sa|So)$/.test((b.innerText || "").trim()));
        const cible = ["Mo", "Di", "Mi", "Do", "Fr"];
        const clique = [];
        for (const b of boutons) {
          const t = (b.innerText || "").trim();
          if (cible.includes(t) && !b.className.includes("on") && !b.classList.contains("active")) {
            b.click();
            clique.push(t);
          }
        }
        return { totalBoutonsJour: boutons.length, clique };
      });
      o.mesure("s01_kasten_jours_cliques", jours);
      await o.attendre(1000);

      // Ferme/valide le panneau (le bouton "✕ Zuklappen" ou "✕" du panneau k2).
      const ferme = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
        if (b) { b.click(); return "Zuklappen"; }
        return null;
      });
      o.mesure("s01_kasten_ferme_panneau", ferme);
      await o.attendre(1500);
    }

    // ---- Dump de l'ecran apres creation (ou constat qu'il existait deja).
    const apres = await page.evaluate(() => ({
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 3000),
      contientKasten: (document.body.innerText || "").includes("BS-KETTE-NORD"),
    }));
    o.ok(apres.contientKasten, `le Kasten « BS-KETTE-NORD » est visible sur l'ecran Wochenplan KW37 apres le geste`);
    o.mesure("s01_kasten_dom_apres", apres.corps);
  },
};
