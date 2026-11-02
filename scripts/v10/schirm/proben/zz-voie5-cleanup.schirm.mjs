// Passe de VERIFICATION + NETTOYAGE final, apres le lauf s75/s77/s89-voie5-
// terrain : plusieurs sols n'ont pas ete confirmes rendus par leur propre
// sonde (deletion "TOUJOURS PRESENT"). Cette sonde lit l'etat REEL de
// chaque objet et, s'il reste, le supprime pour de vrai — jamais un
// SANS_MESURE de confort. Fichier temporaire, non compte parmi les trois
// scenarios mesures (nom prefixe zz- pour trier apres, filtre distinct).
import { preambule, atteindre, klickText, profilWechseln } from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";

export const probe = {
  nom: "zz-voie5-cleanup-verification",
  braucht: "sitzung",
  origine: "nettoyage de fin de lot voie5 (S75/S77/S89) — verification reelle + suppression des restes",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "ZZ"))) return;

    // ---- (1) Stammdaten : compter les LIGNES reelles (pas des occurrences
    // de texte en pleine page) pour chaque temoin, et supprimer le reste.
    const stamm = await atteindre(page, o, "zz_stammdaten", "VERWALTUNG", "Stammdaten", "Administrator");
    if (stamm.ok) {
      for (const nom of ["P-KETTE-S75-ZEUGE", "P-KETTE-S89-ZEUGE"]) {
        let lignes = await page.evaluate((n) => [...document.querySelectorAll("table.tbl tbody tr")]
          .filter((tr) => (tr.innerText || "").includes(n)).length, nom);
        o.mesure(`zz_lignes_reelles_${nom}`, lignes);
        let garde = 0;
        while (lignes > 0 && garde < 6) {
          const supprime = await page.evaluate((n) => {
            const rows = [...document.querySelectorAll("table.tbl tbody tr")];
            const r = rows.find((tr) => (tr.innerText || "").includes(n));
            const btn = r && (r.querySelector("button.edp-del") || [...r.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "×"));
            if (!btn) return false;
            btn.click();
            return true;
          }, nom);
          o.mesure(`zz_del_clic_${nom}_${garde}`, supprime);
          if (!supprime) break;
          await o.attendre(600);
          // La suppression d'un Mitarbeiter ouvre une boite `frage()` —
          // meme forme que les autres confirmations de la maison.
          const boiteTexte = await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
            return bg ? (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) : null;
          });
          o.mesure(`zz_del_boite_${nom}_${garde}`, boiteTexte);
          if (boiteTexte != null) {
            await page.evaluate(() => {
              const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
              const btns = bg ? [...bg.querySelectorAll("button")].filter((b) => !/×/.test(b.innerText || "")) : [];
              const nonAnnuler = btns.filter((b) => !/abbrechen|annuler|cancel/i.test(b.innerText || "") && !b.disabled);
              const cible = nonAnnuler[nonAnnuler.length - 1];
              if (cible) cible.click();
            });
            await o.attendre(900);
          }
          lignes = await page.evaluate((n) => [...document.querySelectorAll("table.tbl tbody tr")]
            .filter((tr) => (tr.innerText || "").includes(n)).length, nom);
          garde++;
        }
        o.mesure(`zz_lignes_restantes_apres_nettoyage_${nom}`, lignes);
        o.ok(lignes === 0, `zz : plus aucune ligne « ${nom} » dans Stammdaten (nettoyage repete jusqu'a 0)${lignes === 0 ? "" : ` — ${lignes} ligne(s) restante(s), a traiter a la main`}`);
      }

      // Schreibrechte Kraftstoff — doit etre TRUE (droit du role d'origine).
      const kraftstoffEtat = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        return [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked }));
      });
      o.mesure("zz_schreibrechte_kraftstoff_etat", kraftstoffEtat);
      const kraftstoffOk = kraftstoffEtat && kraftstoffEtat.find((c) => c.role === "Kraftstoff")?.checked === true;
      if (!kraftstoffOk) {
        const restaure = await page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tbody tr")];
          const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
          const btn = r && [...r.querySelectorAll("button")].find((b) => /standard/i.test(b.innerText || ""));
          if (!btn) return false;
          btn.click();
          return true;
        });
        o.mesure("zz_schreibrechte_kraftstoff_restaure_clic", restaure);
        await o.attendre(800);
      }
      const kraftstoffEtatFinal = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /^Kraftstoff$/i.test((tr.querySelector("td")?.innerText || "").trim()));
        if (!r) return null;
        return [...r.querySelectorAll("input[type=checkbox]")].map((c) => ({ role: (c.closest("label")?.innerText || "").trim(), checked: c.checked }));
      });
      o.mesure("zz_schreibrechte_kraftstoff_etat_final", kraftstoffEtatFinal);
      const kraftstoffOkFinal = kraftstoffEtatFinal && kraftstoffEtatFinal.find((c) => c.role === "Kraftstoff")?.checked === true;
      o.ok(!!kraftstoffOkFinal, `zz : le droit d'ecriture « Kraftstoff » du role Kraftstoff est bien RENDU (checked=true)${kraftstoffOkFinal ? "" : " — TOUJOURS RETIRE, geste global non rendu"}`);
    }

    // ---- (2) Notation : le barème est-il bien au standard (gut=80) ?
    await profilWechseln(page, o, "Administrator");
    const rT = await klickText(page, "Profil wechseln") ? null : null; // noop, garde le flux simple
    const notation = await atteindre(page, o, "zz_notation", "PLANUNG", "Notation & Stellungnahme", "Administrator");
    if (notation.ok) {
      const ouvert = await klickText(page, "Bewertungsregeln");
      o.mesure("zz_bareme_editor_ouvert", ouvert);
      if (ouvert) {
        await o.attendre(500);
        const lu = await page.evaluate(() => {
          const item = [...document.querySelectorAll(".kf-item.blau")].find((d) => /Bewertungsregeln/i.test(d.innerText || ""));
          if (!item) return null;
          const seuils = item.querySelectorAll(".fp-form")[0];
          const seuilGutInp = seuils ? seuils.querySelectorAll("input.inp")[1] : null;
          const deltaForm = item.querySelectorAll(".fp-form")[1];
          const deltaLnInp = deltaForm ? [...deltaForm.querySelectorAll("input[type=number]")][0] : null;
          const eigen = /✓/.test(item.querySelector("button")?.innerText || "") || /eigen/i.test(item.innerText || "");
          return { seuilGut: seuilGutInp ? seuilGutInp.value : null, deltaLn: deltaLnInp ? deltaLnInp.value : null, texteEntete: (item.querySelector("button")?.innerText || "").trim() };
        });
        o.mesure("zz_bareme_etat_actuel", lu);
        const auStandard = lu && lu.seuilGut === "80";
        o.ok(!!auStandard, `zz : le barème (seuil « gut ») est au standard (80) — lu : « ${lu && lu.seuilGut} »${auStandard ? "" : " — PAS AU STANDARD, a corriger"}`);
        if (!auStandard) {
          const resetClic = await klickText(page, "Standard");
          o.mesure("zz_bareme_reset_clic_correctif", resetClic);
          if (resetClic) {
            await page.evaluate(() => {
              const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
              const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
              if (inp) { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(inp, "ZURÜCKSETZEN"); inp.dispatchEvent(new Event("input", { bubbles: true })); }
            });
            await new Promise((r) => setTimeout(r, 300));
            await page.evaluate(() => {
              const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
              const btns = bg ? [...bg.querySelectorAll("button")].filter((b) => !/×|abbrechen/i.test(b.innerText || "")) : [];
              const cible = btns[btns.length - 1];
              if (cible) cible.click();
            });
            await o.attendre(900);
          }
        }
      }
    }

    // ---- (3) Wochenplan : le Kasten P-KETTE-S77 traine-t-il encore ?
    await profilWechseln(page, o, "Administrator");
    const wp = await atteindre(page, o, "zz_wochenplan", "PLANUNG", "Wochenplan", "Administrator");
    if (wp.ok) {
      let present = (wp.corps || "").includes("P-KETTE-S77");
      o.mesure("zz_kasten_s77_present", present);
      let garde = 0;
      while (present && garde < 4) {
        const ouvre = await klickText(page, "P-KETTE-S77");
        await o.attendre(700);
        const supprClic = await page.evaluate(() => {
          const detail = document.getElementById("k2-detail");
          const btn = detail && [...detail.querySelectorAll(".k2-hbtns button.danger")][0];
          if (!btn) return false;
          btn.click();
          return true;
        });
        if (supprClic) {
          await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
            const inp = bg && bg.querySelector("input:not([readonly]):not([type=hidden])");
            if (inp) { const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(inp, "LÖSCHEN"); inp.dispatchEvent(new Event("input", { bubbles: true })); }
          });
          await new Promise((r) => setTimeout(r, 300));
          await page.evaluate(() => {
            const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]");
            const btns = bg ? [...bg.querySelectorAll("button")].filter((b) => !/×|abbrechen/i.test(b.innerText || "")) : [];
            const cible = btns[btns.length - 1];
            if (cible) cible.click();
          });
          await o.attendre(1500);
        }
        const corps = await page.evaluate(() => document.body.innerText || "");
        present = corps.includes("P-KETTE-S77");
        garde++;
      }
      o.mesure("zz_kasten_s77_present_final", present);
      o.ok(!present, `zz : le Kasten P-KETTE-S77 a disparu du Wochenplan${present ? " — TOUJOURS PRESENT" : ""}`);
    }
  },
};
