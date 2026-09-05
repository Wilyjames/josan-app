import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function wocheWaehlen(page, teilstring) {
  return page.evaluate((t) => {
    const sel = document.querySelector('select[aria-label="Woche wählen"]');
    if (!sel) return { ok: false, raison: "select absent" };
    const opts = [...sel.options].map((o) => o.text);
    const idx = opts.findIndex((x) => x.includes(t));
    if (idx < 0) return { ok: false, raison: `« ${t} » absent`, opts };
    sel.value = String(idx); sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, choisi: opts[idx] };
  }, teilstring);
}

async function dialogRepondre(page, o, texte) {
  await o.attendre(700);
  const etat = await page.evaluate(() => {
    const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
    if (!bg) return { da: false };
    return { da: true, texte: (bg.innerText || "").replace(/\s+/g, " ").trim().slice(0, 220) };
  });
  if (!etat.da) return { ok: false, raison: "aucun dialogue" };
  if (texte) {
    await page.evaluate((t) => {
      const bg = document.querySelector(".modal-bg[role=dialog]") || document.querySelector("[role=dialog]") || document.querySelector(".modal-bg");
      const champ = bg.querySelector("textarea, input:not([type=hidden])");
      if (champ) {
        const proto = champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value").set.call(champ, t);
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
    valider.click(); return { ok: true, texte: (valider.innerText || "").trim() };
  });
  return { ok: true, dialogTexte: etat.texte, clique };
}

export const probe = {
  nom: "s04-confirmation2",
  braucht: "sitzung",
  origine: "S04 — 2e passage (les 4 fiches Mitarbeiter existent desormais en Stammdaten, semees entretemps par une voie parallele ou par moi). Seme les postes Do/Fr, verifie leur persistance par un rechargement REEL, saisit l'Ist de Marek, lit la Differenz, decide « Situation bestaetigen ».",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    await o.attendre(2000);
    await wocheWaehlen(page, "37");
    await o.attendre(2200);
    await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); }
    });
    await o.attendre(1800);

    const nomsPar = { Donnerstag: ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"], Freitag: ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"] };
    const semis = await page.evaluate((nomsPar) => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      if (!cible) return { ok: false };
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      const out = {};
      for (const [jourNom, noms] of Object.entries(nomsPar)) {
        const jour = [...conteneur.querySelectorAll(".k2-day")].find((j) => (j.querySelector(".k2-dn")?.textContent || "") === jourNom);
        if (!jour) { out[jourNom] = { ok: false }; continue; }
        const lignes = [...jour.querySelectorAll("table.k2-team tbody tr")];
        lignes.forEach((tr, i) => {
          const inp = tr.querySelector('td input[placeholder="Name …"]');
          if (!inp || noms[i] == null) return;
          setter.call(inp, noms[i]);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          inp.dispatchEvent(new Event("change", { bubbles: true }));
        });
        out[jourNom] = { ok: true, n: lignes.length };
      }
      return { ok: true, out };
    }, nomsPar);
    o.mesure("s04b_semis", semis);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    await o.attendre(1500);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-panneau-seme2.png", fullPage: true }).catch(() => {});

    const relu = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const out = {};
      for (const jour of conteneur.querySelectorAll(".k2-day")) {
        const nom = jour.querySelector(".k2-dn")?.textContent || "?";
        out[nom] = [...jour.querySelectorAll('table.k2-team tbody tr td input[placeholder="Name …"]')].map((i) => i.value);
      }
      return out;
    });
    o.mesure("s04b_relu_immediat", relu);
    o.ok((relu.Donnerstag || []).filter(Boolean).length === 4, `4 noms lus immediatement sur Donnerstag — ${JSON.stringify(relu.Donnerstag)}`);

    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(2500);

    await page.goto(o.base, { waitUntil: "networkidle2" });
    await aufDerMaison(page, o);
    await assurerAdministrator(page, o);
    await naviZu(page, o, "PLANUNG", "Wochenplan");
    await o.attendre(2000);
    await wocheWaehlen(page, "37");
    await o.attendre(2200);
    await page.evaluate(() => {
      const el = [...document.querySelectorAll("*")].filter((e) => (e.textContent || "").trim() === "BS-KETTE-NORD" && e.children.length === 0);
      const cible = el.find((e) => !e.closest("nav")) || el[0];
      if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); }
    });
    await o.attendre(1800);
    const persiste = await page.evaluate(() => {
      const cible = [...document.querySelectorAll("input.k2-name")].find((i) => i.value === "BS-KETTE-NORD");
      if (!cible) return { ok: false };
      let conteneur = cible.closest("div"); let p = 0;
      while (conteneur && p < 8 && conteneur.querySelectorAll(".k2-day").length === 0) { conteneur = conteneur.parentElement; p++; }
      const out = {};
      for (const jour of conteneur.querySelectorAll(".k2-day")) {
        const nom = jour.querySelector(".k2-dn")?.textContent || "?";
        out[nom] = [...jour.querySelectorAll('table.k2-team tbody tr td input[placeholder="Name …"]')].map((i) => i.value);
      }
      return { ok: true, out };
    });
    o.mesure("s04b_persiste_apres_reload", persiste);
    const doPersiste = persiste.ok && (persiste.out.Donnerstag || []).filter(Boolean).length === 4;
    o.ok(doPersiste, `4 noms persistent sur Donnerstag apres rechargement reel — ${JSON.stringify(persiste.out)}`);

    if (doPersiste) {
      await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || "")); if (b) b.click(); });
      await o.attendre(1500);
      const navD = await naviZu(page, o, "KOMMUNIKATION", "Durchführung");
      o.ok(navD.ok, "Durchfuehrung atteint");
      await o.attendre(2000);
      await wocheWaehlen(page, "37");
      await o.attendre(2500);
      const carteDo = await page.evaluate(() => {
        const cartes = [...document.querySelectorAll(".pkx-card")];
        const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
        return { nCartes: cartes.length, trouve: !!c, cartes: cartes.map((k) => (k.querySelector(".pkx-h")?.textContent || "").slice(0, 80)) };
      });
      o.mesure("s04b_carte_donnerstag", carteDo);
      o.ok(carteDo.trouve, `carte Praesenz-Kontrolle Donnerstag trouvee — ${JSON.stringify(carteDo.cartes)}`);
      await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-praesenz-kw37.png", fullPage: true }).catch(() => {});

      if (carteDo.trouve) {
        await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          const von = ligne && ligne.querySelector('input[aria-label="Ist von"]');
          if (von) { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(von, "13:00"); von.dispatchEvent(new Event("input", { bubbles: true })); von.dispatchEvent(new Event("blur", { bubbles: true })); }
        });
        await o.attendre(1200);
        await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          const bis = ligne && ligne.querySelector('input[aria-label="Ist bis"]');
          if (bis) { Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(bis, "23:40"); bis.dispatchEvent(new Event("input", { bubbles: true })); bis.dispatchEvent(new Event("blur", { bubbles: true })); }
        });
        await o.attendre(1500);
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-ist-saisi2.png", fullPage: true }).catch(() => {});
        const diffLue = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const ligne = [...c.querySelectorAll(".pkx-row")].find((r) => /Marek Nowak/.test(r.innerText || ""));
          return ligne ? (ligne.innerText || "").replace(/\s+/g, " ").trim() : null;
        });
        o.mesure("s04b_diff_lue", diffLue);
        o.ok(!!diffLue && /Differenz/.test(diffLue), `Differenz lisible sur la ligne Marek — « ${diffLue} »`);

        const decisionClic = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          const btn = c && [...c.querySelectorAll("button")].find((b) => /Situation best.tigen/i.test(b.innerText || ""));
          if (!btn) return { ok: false };
          btn.click(); return { ok: true };
        });
        o.mesure("s04b_decision_clic", decisionClic);
        if (decisionClic.ok) {
          const dial = await dialogRepondre(page, o, "Verspätung Bauzug, vom Kunden bestätigt");
          o.mesure("s04b_decision_dialog", dial);
          await o.attendre(1500);
        }
        await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-apres-decision2.png", fullPage: true }).catch(() => {});
        const carteFinale = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".pkx-card")];
          const c = cartes.find((k) => /BS-KETTE-NORD/.test(k.innerText || "") && /^Do\b/.test((k.querySelector(".pkx-tag")?.textContent || "").trim()));
          return c ? (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 1000) : null;
        });
        o.mesure("s04b_carte_finale", carteFinale);
      }
    }
  },
};
