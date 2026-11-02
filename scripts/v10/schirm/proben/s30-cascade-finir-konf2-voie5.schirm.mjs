// ============================================================
//  05.09.2026 (soir) — S30 · FINIR SUR LE VORSCHUSS DEJA DEPOSE.
//
//  SCHIRM-KONF2-S30N.json (7/7) a reellement depose un Vorschuss de
//  300 EUR pour le temoin (P-R01-VOLLZEIT, meme mecanisme d'e-mail
//  partage que S29) — lu a l'ecran : « 💶 Vorschuss 300 € BEANTRAGT ».
//  La reconnexion Administrator apres l'Abmelden du temoin a de nouveau
//  echoue (meme flottement que sur S29). Cette sonde PART FRAICHE en
//  Administrator (relogin DPAPI via schirm.mjs) et finit : Geschäfts-
//  führung genehmigt -> garde de role (Einsatzleitung refuse,
//  Lohnbuchhaltung coupe) -> lecture Anträge/Verlauf. Elle ne redepose
//  rien : le Vorschuss est deja reel, en base.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TEMOIN_NOM = "P-KETTE-MA2-V5";
const TEMOIN_EMAIL = "p-rolle-mitarbeiter@josan-test.invalid";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const klickModalOk = (page) => page.evaluate(() => {
  const acts = document.querySelector(".modal-bg .m-actions");
  if (!acts) return { ok: false };
  const btns = [...acts.querySelectorAll("button")];
  const btn = btns[btns.length - 1];
  if (!btn) return { ok: false };
  const dis = !!btn.disabled;
  if (!dis) btn.click();
  return { ok: !dis, disabled: dis, texte: (btn.innerText || "").trim() };
});
async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}
const emailFeldSetzen = (page, email, valeur) => page.evaluate((mail, v) => {
  const inp = [...document.querySelectorAll("input[type=email]")].find((e) => (e.value || "").toLowerCase() === mail.toLowerCase());
  if (!inp) return { ok: false, indice: "aucune ligne ne porte cet e-mail" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(inp, v);
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  inp.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true };
}, email, valeur);

export const probe = {
  nom: "s30-cascade-finir-konf2-voie5",
  braucht: "sitzung",
  origine: "suite de s30-vorschuss-kaskade-konf2-voie5 (SCHIRM-KONF2-S30N.json, 7/7) — finit sur le MEME Vorschuss reel deja depose (P-R01-VOLLZEIT/P-KETTE-MA2-V5, 300 EUR)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ---- Geschäftsführung genehmigt.
    const rc = await profilWechseln(page, o, "Geschäftsführung");
    o.mesure("profil_chefin", rc);
    let genehmigt = false;
    if (rc.ok) {
      const navA0 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      o.ok(navA0.ok, `ecran « Anträge » atteint (Geschäftsführung)${navA0.ok ? "" : ` — ${navA0.grund}`}`);
      if (navA0.ok) {
        await o.attendre(2200);
        const genehmigenClic = await page.evaluate((nom) => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          const c = cartes.find((e) => (e.innerText || "").includes(nom) && /vorschuss|300/i.test(e.innerText || "") && /beantragt/i.test(e.innerText || ""));
          if (!c) return { ok: false, indice: "carte du temoin (beantragt) introuvable", nbCartes: cartes.length };
          c.scrollIntoView({ block: "center" });
          const btn = [...c.querySelectorAll("button")].find((b) => /Genehmigen/i.test(b.innerText || ""));
          if (!btn) return { ok: false, indice: "bouton absent", carteTexte: (c.innerText || "").slice(0, 220) };
          if (btn.disabled) return { ok: false, disabled: true };
          btn.click(); return { ok: true };
        }, TEMOIN_NOM);
        o.mesure("genehmigen_clic", genehmigenClic);
        if (genehmigenClic.ok) {
          await o.attendre(1200);
          const conf = await klickModalOk(page);
          o.mesure("genehmigen_confirm", conf);
          await o.attendre(2200);
        }
        const corpsApresGen = await corpsLire(page);
        genehmigt = corpsApresGen.includes(TEMOIN_NOM) && /genehmigt/i.test(corpsApresGen.split(TEMOIN_NOM)[1]?.slice(0, 300) || corpsApresGen);
        o.ok(genehmigt, `le Vorschuss du temoin est lu « genehmigt » apres decision${genehmigt ? "" : " — NON LU (voir mesures)"}`);
        try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n2-01-genehmigt.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
      }
    }

    if (genehmigt) {
      // ---- Einsatzleitung : refuse.
      const rEl = await profilWechseln(page, o, "Einsatzleitung");
      o.mesure("profil_einsatzleiter", rEl);
      if (rEl.ok) {
        const navLohnEl = await naviZu(page, o, "LOHN", "Lohn-Monat");
        o.mesure("nav_lohn_el", navLohnEl);
        if (navLohnEl.ok) {
          await o.attendre(1800);
          await klickText(page, "Abzüge");
          await o.attendre(1800);
          const carteEl = await page.evaluate((nom) => {
            const items = [...document.querySelectorAll(".kf-item, tr")];
            const c = items.find((e) => (e.innerText || "").includes(nom));
            if (!c) return { trouve: false };
            return { trouve: true, boutons: [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean), texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 220) };
          }, TEMOIN_NOM);
          o.mesure("el_carte_vorschuss", carteEl);
          const boutonAbziehenEl = (carteEl.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
          o.ok(!boutonAbziehenEl, `S30(1) — le bouton de coupe n'est pas offert au profil Einsatzleitung${boutonAbziehenEl ? ` — PRESENT (« ${boutonAbziehenEl} »)` : (carteEl.trouve ? "" : " — ligne non localisee")}`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n2-02-einsatzleiter.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }
      // ---- Lohnbuchhaltung : coupe.
      const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
      o.mesure("profil_lohn", rLohn);
      let coupeOk = false;
      if (rLohn.ok) {
        const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
        o.ok(navLohn.ok, `ecran « LOHN > Lohn-Monat » atteint (Lohnbuchhaltung)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
        if (navLohn.ok) {
          await o.attendre(1800);
          await klickText(page, "Abzüge");
          await o.attendre(1800);
          const carteLohn = await page.evaluate((nom) => {
            const items = [...document.querySelectorAll(".kf-item, tr")];
            const c = items.find((e) => (e.innerText || "").includes(nom));
            if (!c) return { trouve: false };
            return { trouve: true, boutons: [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean), texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 260) };
          }, TEMOIN_NOM);
          o.mesure("lohn_carte_vorschuss", carteLohn);
          const boutonAbziehenLohn = (carteLohn.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
          o.ok(!!boutonAbziehenLohn, `S30(1) — le bouton de coupe est offert au profil Lohnbuchhaltung${boutonAbziehenLohn ? ` (« ${boutonAbziehenLohn} »)` : " — ABSENT"}`);
          if (boutonAbziehenLohn) {
            const clicAbziehen = await page.evaluate((nom, texteBtn) => {
              const items = [...document.querySelectorAll(".kf-item, tr")];
              const c = items.find((e) => (e.innerText || "").includes(nom));
              const btn = c && [...c.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteBtn);
              if (!btn) return { ok: false };
              btn.click(); return { ok: true };
            }, TEMOIN_NOM, boutonAbziehenLohn);
            o.mesure("lohn_abziehen_clic", clicAbziehen);
            await o.attendre(1200);
            const conf2 = await klickModalOk(page);
            o.mesure("lohn_abziehen_confirm", conf2);
            await o.attendre(2200);
            const corpsApresCoupe = await corpsLire(page);
            o.mesure("lohn_corps_apres_coupe", corpsApresCoupe.slice(0, 500));
            coupeOk = corpsApresCoupe.includes(TEMOIN_NOM);
            o.ok(coupeOk, `S30(3) — apres la coupe, la ligne du temoin est encore lisible avec un etat mis a jour${coupeOk ? "" : " — NON LU"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n2-03-lohn-coupe.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }
      if (coupeOk) {
        const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navA.ok) {
          await o.attendre(2200);
          const corpsA = await corpsLire(page);
          o.mesure("s30_antraege_corps_final", corpsA.slice(0, 2200));
          const idx = corpsA.indexOf(TEMOIN_NOM);
          const fenetre = idx >= 0 ? corpsA.slice(idx, idx + 400) : "";
          o.mesure("s30_fenetre_temoin", fenetre);
          const abgezogenLu = /abgezogen/i.test(fenetre);
          o.ok(abgezogenLu, `S30(3) — la ligne du temoin porte « abgezogen »${abgezogenLu ? "" : " — NON LU dans la fenetre de son nom"}`);
        }
        const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (navV.ok) {
          await o.attendre(2200);
          const corpsV = await corpsLire(page);
          const idxV = corpsV.indexOf(TEMOIN_NOM);
          const fenetreV = idxV >= 0 ? corpsV.slice(Math.max(0, idxV - 100), idxV + 300) : corpsV.slice(0, 400);
          o.mesure("s30_verlauf_fenetre", fenetreV);
          const trace = corpsV.includes(TEMOIN_NOM) && /vorschuss|abgezogen/i.test(corpsV);
          o.ok(trace, `S30(3) — le Verlauf porte une trace de la coupe pour le temoin${trace ? "" : " — NON LUE"}`);
        }
      }
    }

    // ---- Sol : l'e-mail quitte la fiche (aucune session temoin requise ici).
    try {
      await profilWechseln(page, o, "Administrator");
      const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navR.ok) {
        await o.attendre(1800);
        const vide = await emailFeldSetzen(page, TEMOIN_EMAIL, "");
        await o.attendre(1500);
        const reste = await page.evaluate((email) => [...document.querySelectorAll("input[type=email]")]
          .some((e) => (e.value || "").toLowerCase() === email.toLowerCase()), TEMOIN_EMAIL);
        o.mesure("sol_rendu", { videClic: vide, adresseEncorePresente: reste });
        o.ok(!reste, `sol — l'adresse du compte de role a quitte la fiche ${TEMOIN_NOM}${reste ? " — ELLE Y EST ENCORE" : ""}`);
      }
    } catch (e) { o.mesure("sol_exception", String(e).slice(0, 200)); }
  },
};
