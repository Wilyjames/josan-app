// ============================================================
//  05.09.2026 — voie4 · NETTOYAGE DU SOL PROPRE A S71 (rule (3)) : le
//  Kasten « P-KETTE-S71-BAU » et le Mitarbeiter temoin « P-KETTE-S71-FAHRER »
//  n'ont pas ete rendus par la sonde de jeu (le clic d'ouverture du Kasten a
//  echoue au moment du rendu). Ce fichier REESSAIE, avec un reperage plus
//  large (tous les boutons de la page, pas seulement ceux d'une « carte »
//  scopee), puis relit l'ecran pour verifier.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function boiteConfirmer(page, o, cle, wort = null) {
  await o.attendre(500);
  const presente = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 260) : null;
  });
  o.mesure(`${cle}_boite_texte`, presente);
  if (presente == null) return { ok: false, grund: "aucune boite" };
  if (wort) {
    await page.evaluate((w) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
      const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
      if (inp) { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; s.call(inp, w); inp.dispatchEvent(new Event("input", { bubbles: true })); }
    }, wort);
    await o.attendre(300);
  }
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
    if (!bg) return false;
    const btns = [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || ""));
    const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
    const cible = nonAnnuler[nonAnnuler.length - 1];
    if (!cible) return false;
    cible.click();
    return true;
  });
  await o.attendre(700);
  return { ok: clique, texte: presente };
}

export const probe = {
  nom: "zz-voie4-sol-aufraeumen",
  braucht: "sitzung",
  origine: "nettoyage S71 (voie4) — Kasten P-KETTE-S71-BAU + Mitarbeiter P-KETTE-S71-FAHRER",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { o.ok(false, `session non vivante — ${maison.grund}`); return; }
    await assurerAdministrator(page, o);

    // ---- Kasten P-KETTE-S71-BAU.
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (nav.ok) {
      await o.attendre(1500);
      const present = (await corpsTexte(page)).includes("P-KETTE-S71-BAU");
      o.mesure("zz_kasten_present_avant", present);
      if (present) {
        // Clique TOUS les elements portant le texte (le premier peut etre un
        // libelle non cliquable) jusqu'a ce qu'un panneau s'ouvre ("Zuklappen"
        // ou un bouton 🗑 apparaisse).
        let ouvert = false;
        for (let essai = 0; essai < 5 && !ouvert; essai++) {
          ouvert = await page.evaluate((i) => {
            const els = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").includes("P-KETTE-S71-BAU"));
            const cible = els[i];
            if (!cible) return false;
            cible.scrollIntoView({ block: "center" });
            cible.click();
            return true;
          }, essai);
          await o.attendre(900);
          const panneauOuvert = await page.evaluate(() => /Zuklappen/i.test(document.body.innerText || "")
            || [...document.querySelectorAll("button")].some((b) => /🗑/.test(b.innerText || "")));
          o.mesure(`zz_essai_ouverture_${essai}`, { clique: ouvert, panneauOuvert });
          if (!panneauOuvert) ouvert = false;
        }
        // Cherche un bouton de suppression DU KASTEN ENTIER — sur TOUTE la
        // page (pas une carte scopee), en excluant les 🗑 par-jour/par-homme
        // (ceux-la vivent dans <tr>, le Kasten entier est probablement au
        // niveau du panneau/header k2).
        const dumpBoutons = await page.evaluate(() => [...document.querySelectorAll("button")]
          .map((b) => (b.innerText || "").trim()).filter(Boolean).filter((t) => /löschen|entfernen|🗑|löschen|delete/i.test(t)));
        o.mesure("zz_boutons_suppression_candidats", dumpBoutons);
        const supprClic = await page.evaluate(() => {
          const btns = [...document.querySelectorAll("button")].filter((b) => /löschen|entfernen|🗑/i.test(b.innerText || "") && !b.disabled);
          // Prefere un bouton HORS tableau (donc au niveau du panneau, pas d'une ligne).
          const horsTr = btns.find((b) => !b.closest("tr"));
          const cible = horsTr || btns[btns.length - 1];
          if (!cible) return false;
          cible.scrollIntoView({ block: "center" });
          cible.click();
          return true;
        });
        o.mesure("zz_kasten_suppression_clic", supprClic);
        if (supprClic) {
          const boite = await boiteConfirmer(page, o, "zz_kasten", "LÖSCHEN");
          o.mesure("zz_kasten_boite", boite.texte);
        }
        await o.attendre(1200);
      }
      const corpsFin = await corpsTexte(page);
      const dispar = !corpsFin.includes("P-KETTE-S71-BAU");
      o.ok(dispar, `nettoyage : le Kasten « P-KETTE-S71-BAU » a disparu du Wochenplan${dispar ? "" : " — TOUJOURS PRESENT malgre la reessai"}`);
    }

    // ---- Mitarbeiter temoin P-KETTE-S71-FAHRER.
    await page.evaluate(() => {}); // no-op, garde la meme page
    const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav2.ok, `ecran Stammdaten atteint${nav2.ok ? "" : ` — ${nav2.grund}`}`);
    if (nav2.ok) {
      await o.attendre(1200);
      const present2 = (await corpsTexte(page)).includes("P-KETTE-S71-FAHRER");
      o.mesure("zz_temoin_present_avant", present2);
      if (present2) {
        const supprMa = await page.evaluate(() => {
          const inp = [...document.querySelectorAll("input")].find((i) => i.value === "P-KETTE-S71-FAHRER");
          const ligne = inp && inp.closest("tr, .ma-row, [class*=row]");
          const btn = ligne && [...ligne.querySelectorAll("button")].find((b) => /×|löschen|entfernen/i.test(b.innerText || ""));
          if (!btn) return false; btn.click(); return true;
        });
        o.mesure("zz_temoin_suppression_clic", supprMa);
        if (supprMa) { const boite = await boiteConfirmer(page, o, "zz_temoin", "LÖSCHEN"); o.mesure("zz_temoin_boite", boite.texte); }
        await o.attendre(900);
      }
      const corpsFin2 = await corpsTexte(page);
      const dispar2 = !corpsFin2.includes("P-KETTE-S71-FAHRER");
      o.ok(dispar2, `nettoyage : le Mitarbeiter temoin « P-KETTE-S71-FAHRER » a disparu des Stammdaten${dispar2 ? "" : " — TOUJOURS PRESENT"}`);
    }
  },
};
