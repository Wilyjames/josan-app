import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function wocheWaehlen(page, o, teilstring) {
  return page.evaluate((t) => {
    const sel = document.querySelector('select[aria-label="Woche wählen"]');
    if (!sel) return { ok: false, raison: "select absent" };
    const opts = [...sel.options].map((o) => o.text);
    const idx = opts.findIndex((x) => x.includes(t));
    if (idx < 0) return { ok: false, raison: `« ${t} » absent des options`, opts };
    sel.value = String(idx);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, choisi: opts[idx] };
  }, teilstring);
}

async function dialogRepondre(page, o, texte) {
  await o.attendre(600);
  const etat = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
    if (!bg) return { da: false };
    return { da: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 200) };
  });
  if (!etat.da) return { ok: false, raison: "aucun dialogue ouvert" };
  if (texte) {
    await page.evaluate((t) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
      const champ = bg.querySelector("textarea, input:not([type=hidden])");
      if (champ) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value") ? Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set : Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(champ, t);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }, texte);
    await o.attendre(400);
  }
  const clique = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
    const boutons = [...bg.querySelectorAll("button")];
    const valider = boutons.find((b) => /btn-prim/.test(b.className)) || boutons.filter((b) => !/m-x/.test(b.className)).slice(-1)[0];
    if (!valider || valider.disabled) return { ok: false, disabled: valider ? valider.disabled : null };
    valider.click();
    return { ok: true, texte: (valider.innerText || "").trim() };
  });
  return { ok: true, dialogTexte: etat.texte, clique };
}

export const probe = {
  nom: "s04-play-confirmation",
  braucht: "sitzung",
  origine: "S04 — PASSAGE DE CONFIRMATION (voie2). Rejoue reellement : seme les 4 postes nommes Do+Fr sur BS-KETTE-NORD KW37, met Do en 13:00-23:00, saisit l'Ist de Marek Nowak (13:00-23:40) depuis la Praesenz-Kontrolle (desormais atteignable via KW37 grace au WeekPicker du fix S04), lit la Differenz affichee, decide « Situation bestaetigen ».",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // ---- 1) Wochenplan KW37 : seme les postes + l'horaire du Donnerstag ----
    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, `Wochenplan atteint${navW.ok ? "" : ` — ${navW.grund}`}`);
    await o.attendre(2000);
    const semaine1 = await wocheWaehlen(page, o, "37");
    o.ok(semaine1.ok, `KW37 choisie sur Wochenplan${semaine1.ok ? "" : ` — ${JSON.stringify(semaine1)}`}`);
    await o.attendre(2000);

    const carteCliquee = await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (!cible) return { ok: false, nCandidats: el.length };
      cible.scrollIntoView({ block: "center" }); cible.click();
      return { ok: true };
    });
    o.ok(carteCliquee.ok, "panneau BS-KETTE-NORD ouvert (KW37)");
    await o.attendre(1800);

    // Horaire du Donnerstag -> 13:00-23:00 (sol requis par S04.fix.json/offen).
    const heureDo = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === "Donnerstag");
      if (!jour) return { ok: false };
      const inp = jour.querySelector("input.k2-in.t");
      if (!inp) return { ok: false, raison: "input horaire absent" };
      const avant = inp.value;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, "13:00-23:00");
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      inp.dispatchEvent(new Event("blur", { bubbles: true }));
      return { ok: true, avant, apres: inp.value };
    });
    o.mesure("s04_heure_donnerstag", heureDo);
    o.ok(heureDo.ok, `Donnerstag mis a 13:00-23:00${heureDo.ok ? "" : ` — ${JSON.stringify(heureDo)}`}`);
    await o.attendre(1000);

    // Postes nommes : Donnerstag ET Freitag (Freitag sert a S05).
    const nomsPar = { Donnerstag: ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"],
      Freitag: ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"] };
    const semis = await page.evaluate((nomsPar) => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const out = {};
      for (const [jourNom, noms] of Object.entries(nomsPar)) {
        const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === jourNom);
        if (!jour) { out[jourNom] = { ok: false, raison: "section jour absente" }; continue; }
        const lignes = [...jour.querySelectorAll("table.k2-team tbody tr")];
        const faits = lignes.map((tr, i) => {
          const inp = tr.querySelector('td input[placeholder="Name …"]');
          if (!inp || noms[i] == null) return { i, ok: false };
          setter.call(inp, noms[i]);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
          inp.dispatchEvent(new Event("blur", { bubbles: true }));
          return { i, ok: true, nom: noms[i], relu: inp.value };
        });
        out[jourNom] = { ok: true, nLignes: lignes.length, faits };
      }
      return out;
    }, nomsPar);
    o.mesure("s04_semis_postes", semis);
    o.ok(!!(semis.Donnerstag && semis.Donnerstag.ok), "postes Donnerstag semes");
    o.ok(!!(semis.Freitag && semis.Freitag.ok), "postes Freitag semes (pour S05)");
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-panneau-seme.png", fullPage: true }).catch(() => {});

    // Ferme le panneau.
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(2000);

    // ---- 2) Durchfuehrung (Praesenz-Kontrolle) : saisit l'Ist de Marek ----
    const navD = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
    o.ok(navD.ok, `Durchfuehrung atteint${navD.ok ? "" : ` — ${navD.grund}`}`);
    await o.attendre(2000);
    const semaine2 = await wocheWaehlen(page, o, "37");
    o.ok(semaine2.ok, `KW37 choisie sur Durchfuehrung${semaine2.ok ? "" : ` — ${JSON.stringify(semaine2)}`}`);
    await o.attendre(2500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-durchfuehrung-kw37.png", fullPage: true }).catch(() => {});

    const carteDo = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".pkx-card")];
      const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
      return { nCartes: cartes.length, trouve: !!c, texte: c ? (c.innerText || "").replace(/\s+/g, " ").slice(0, 800) : null,
        toutesLesCartes: cartes.map((k) => (k.querySelector(".pkx-h")?.textContent || "").replace(/\s+/g, " ").slice(0, 100)) };
    });
    o.mesure("s04_carte_donnerstag", carteDo);
    o.ok(carteDo.trouve, `carte Praesenz-Kontrolle Donnerstag BS-KETTE-NORD trouvee${carteDo.trouve ? "" : ` — cartes vues: ${JSON.stringify(carteDo.toutesLesCartes)}`}`);

    if (carteDo.trouve) {
      // Saisit Ist von / Ist bis sur la ligne Marek Nowak de cette carte.
      const saisieIst = await page.evaluate(() => {
        const cartes = [...document.querySelectorAll(".pkx-card")];
        const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
        if (!c) return { ok: false };
        const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
        if (!ligne) return { ok: false, raison: "ligne Marek Nowak absente", lignesVues: [...c.querySelectorAll(".pkx-row")].map((r) => (r.innerText || "").slice(0, 60)) };
        const von = ligne.querySelector('input[aria-label="Ist von"]');
        const bis = ligne.querySelector('input[aria-label="Ist bis"]');
        if (!von || !bis) return { ok: false, raison: "champs Ist von/bis absents (darf/zu ?)", ligneTexte: (ligne.innerText || "").slice(0, 200) };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(von, "13:00"); von.dispatchEvent(new Event("input", { bubbles: true }));
        return { ok: true, etape: "von-pose" };
      });
      o.mesure("s04_saisie_ist_von", saisieIst);
      if (saisieIst.ok) {
        await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          const von = ligne.querySelector('input[aria-label="Ist von"]');
          von.dispatchEvent(new Event("blur", { bubbles: true }));
        });
        await o.attendre(1200);
        const saisieBis = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          const bis = ligne.querySelector('input[aria-label="Ist bis"]');
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(bis, "23:40"); bis.dispatchEvent(new Event("input", { bubbles: true }));
          bis.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        });
        o.mesure("s04_saisie_ist_bis", saisieBis);
        await o.attendre(1800);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-ist-saisi.png", fullPage: true }).catch(() => {});

        // Lit la Differenz affichee sur la ligne Marek.
        const diffLue = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          return { ligneTexte: (ligne.innerText || "").replace(/\s+/g, " ").trim() };
        });
        o.mesure("s04_diff_lue", diffLue);
        o.ok(/\+0:40|Differenz/.test(diffLue.ligneTexte), `Differenz +0:40 lisible en clair sur la ligne Marek — lu: « ${diffLue.ligneTexte} »`);

        // Decide : "Situation bestaetigen".
        const decisionClic = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const btn = [...c.querySelectorAll("button")].find((b) => /Situation best.tigen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, boutons: [...c.querySelectorAll("button")].map((b) => b.innerText) };
          btn.click();
          return { ok: true };
        });
        o.mesure("s04_decision_clic", decisionClic);
        if (decisionClic.ok) {
          const dial = await dialogRepondre(page, o, "Verspätung Bauzug, vom Kunden bestätigt");
          o.mesure("s04_decision_dialog", dial);
          await o.attendre(1500);
        }
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-apres-decision.png", fullPage: true }).catch(() => {});
        const carteFinale = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          return c ? (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 900) : null;
        });
        o.mesure("s04_carte_finale", carteFinale);
      }
    }
  },
};
