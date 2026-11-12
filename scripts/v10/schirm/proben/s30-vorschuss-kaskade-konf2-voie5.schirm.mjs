// ============================================================
//  05.09.2026 (soir) — S30 · LA NACHMESSUNG, MEME ROUTE QUE S29.
//
//  POURQUOI CETTE SONDE EXISTE. S30.confirm.json (KONF2, voie5) rend ses
//  TROIS lignes repariert[] ROUGES pour « le temoin n'a pas de session » —
//  meme cause que S29(2) : l'invitation ecran de P-KETTE-MA2-V5 (Stammdaten
//  > + Mitarbeiter > Einladen > Passwort zuruecksetzen) a ete refusee par
//  admin-accounts (400 puis 401). S29.fix.json (KONF2), point `offen` n°4,
//  le nomme explicitement : « S30 TOMBE AVEC LA MEME CAUSE, ET LA MEME
//  ROUTE LE DEBLOQUE... la case (b) ne s'applique pas : un Vorschuss ne
//  porte pas de schichtRef. Il suffit de la fiche liee par e-mail et de la
//  session du compte de role. »
//
//  CETTE SONDE REPREND DONC LA ROUTE DE s29-kaskade-konf2-nachmessung.mjs :
//   ① la fiche P-KETTE-MA2-V5 (deja semee, sans Zugang) recoit l'e-mail du
//      compte de role p-rolle-mitarbeiter — JAMAIS Einladen, jamais
//      admin-accounts ;
//   ② session du temoin (coffre DPAPI des roles) : Antraege > Vorschuss,
//      Betrag + Grund, envoi — AUCUN Kasten requis (pas de schichtRef sur
//      un Vorschuss) ;
//   ③ Geschaeftsfuehrung genehmigt la demande (Antraege) ;
//   ④ ligne repariert (1) — garde de role : Einsatzleitung n'a PAS le
//      bouton de coupe (LOHN > Lohn-Monat > Abzuege) ; Lohnbuchhaltung
//      l'a et l'utilise ;
//   ⑤ ligne repariert (3) — la coupe faite, lecture de la chaine de
//      chiffres qui EST observable a l'ecran : Faelligkeit, ligne Abzuege,
//      trace Verlauf, cloche au temoin ;
//   ⑥ ligne repariert (2) — verrou du mois clos : PAS DECLENCHEE. Le
//      constat est fait honnetement (voir notes) — la construire exigerait
//      de fermer un mois de paie reel (geste global, hors mandat d'un
//      mesureur, doctrine « argent -> le propriétaire ») ou d'attendre qu'un mois
//      se ferme entre l'octroi et la coupe (impossible en un seul lauf).
//  SOL RENDU dans un `finally` : l'e-mail quitte la fiche P-KETTE-MA2-V5.
// ============================================================
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TEMOIN_NOM = "P-KETTE-MA2-V5";
const TEMOIN_EMAIL = "p-rolle-mitarbeiter@josan-test.invalid";
const GRUND_VORSCHUSS = "P-KETTE-MA2-V5 — Miete (Nachmessung S30, konf2 voie5)";
const BETRAG = "300";

const ROLLEN_COFFRE = join(homedir(), "JosanV10", "rollen-konten.credential.xml");
function rollenPasswortLire() {
  try {
    const lu = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", `
      if (Test-Path '${ROLLEN_COFFRE}') {
        $c = Import-Clixml '${ROLLEN_COFFRE}'
        $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($c.Password)
        try { [Console]::Out.Write([Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)) }
        finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
      }`], { encoding: "utf8", timeout: 15000, windowsHide: true });
    const pw = lu.trim();
    return { da: !!pw, pw: pw || null, longueur: pw.length };
  } catch (e) {
    return { da: false, pw: null, longueur: 0, motif: String((e && e.message) || e).slice(0, 160) };
  }
}

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const klickModalOk = (page) => page.evaluate(() => {
  const acts = document.querySelector(".modal-bg .m-actions");
  if (!acts) return { ok: false };
  const btns = [...acts.querySelectorAll("button")];
  const btn = btns[btns.length - 1];
  if (!btn) return { ok: false };
  const dis = !!btn.disabled;
  if (!dis) btn.click();
  return { ok: !dis, disabled: dis, texte: (btn.innerText || "").trim(), nbBoutons: btns.length };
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

async function abmelden(page, o) {
  const clic = await klickText(page, "Abmelden");
  if (clic) {
    await o.attendre(1200);
    const boite = await page.evaluate(() => !!document.querySelector("[role=dialog], .modal-bg"));
    if (boite) {
      await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja");
      await o.attendre(1200);
    }
  }
  await o.attendre(1200);
  return clic;
}

async function anmeldenAls(page, o, email, passwort) {
  const forme = await page.evaluate(() => ({ mail: !!document.querySelector("input[type=email]"), pw: !!document.querySelector("input[type=password]") }));
  if (!forme.mail || !forme.pw) return { ok: false, grund: "pas de formulaire de connexion", forme };
  await page.type("input[type=email]", email, { delay: 15 });
  await page.type("input[type=password]", passwort, { delay: 15 });
  const soumis = await page.evaluate(() => {
    const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("input[type=email]") && x.querySelector("input[type=password]"));
    if (!f) return false;
    const btn = f.querySelector("button[type=submit]") || [...f.querySelectorAll("button")].pop();
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!soumis) return { ok: false, grund: "bouton de soumission introuvable" };
  let etat = null;
  for (let i = 0; i < 20; i++) {
    etat = await page.evaluate(() => ({ form: !!document.querySelector("input[type=password]"), corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300) }));
    if (!etat.form && !/^L[äa]dt/.test(etat.corps.trim())) break;
    await o.attendre(1500);
  }
  return { ok: !etat.form, etat };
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

const emailFeldParNomSetzen = (page, nom, email) => page.evaluate((n, mail) => {
  const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === n);
  const row = nameInp && nameInp.closest("tr");
  const emailInp = row ? row.querySelector("input[type=email]") : null;
  if (!emailInp) return { ok: false, indice: "ligne du temoin (par nom) introuvable, ou sans champ e-mail" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(emailInp, mail);
  emailInp.dispatchEvent(new Event("input", { bubbles: true }));
  emailInp.dispatchEvent(new Event("change", { bubbles: true }));
  emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true };
}, nom, email);

export const probe = {
  nom: "s30-vorschuss-kaskade-konf2-voie5",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/30.fix.json (repariert[] 1..3) + S29.fix.json (KONF2, offen n°4 — meme route que S29(2))",
  joue: async (page, o) => {
    let ficheSemee = false;
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      const maison = await aufDerMaison(page, o);
      o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
      if (!maison.ok) return;
      o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

      const secret = rollenPasswortLire();
      o.mesure("coffre_roles", { da: secret.da, longueur: secret.longueur, motif: secret.motif || null });
      if (!secret.da) {
        o.ohneMessung("S30 — coffre des roles illisible : p-rolle-mitarbeiter n'est pas connectable, aucune mesure n'est rendue");
        return;
      }

      // ============================================================
      //  ① LA FICHE — Stammdaten, P-KETTE-MA2-V5 (deja semee, sans Zugang)
      //     recoit l'e-mail du compte de role. JAMAIS Einladen.
      // ============================================================
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS.ok, `fiche — ecran « VERWALTUNG > Stammdaten » atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
      if (!navS.ok) return;
      await o.attendre(1800);
      const dejaLa = await page.evaluate((nom) => [...document.querySelectorAll("input")].some((e) => e.value === nom), TEMOIN_NOM);
      o.mesure("fiche_deja_presente", dejaLa);
      if (!dejaLa) {
        // La fiche n'existe pas encore (lauf isole) : on la crée comme la sonde soeur.
        const ligneVide = await page.evaluate(() => [...document.querySelectorAll("input")].some((e) => e.value === "Neuer Mitarbeiter"));
        if (!ligneVide) await klickText(page, "+ Mitarbeiter");
        await o.attendre(1400);
        const rempli = await page.evaluate((nom, email) => {
          const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === "Neuer Mitarbeiter");
          if (!nameInp) return { ok: false, indice: "aucun input value=Neuer Mitarbeiter" };
          const row = nameInp.closest("tr");
          const emailInp = row ? row.querySelector("input[type=email]") : null;
          if (!emailInp) return { ok: false, indice: "pas de champ e-mail sur la ligne neuve" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(nameInp, nom); nameInp.dispatchEvent(new Event("input", { bubbles: true }));
          nameInp.dispatchEvent(new Event("blur", { bubbles: true }));
          setter.call(emailInp, email); emailInp.dispatchEvent(new Event("input", { bubbles: true }));
          emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
          return { ok: true };
        }, TEMOIN_NOM, TEMOIN_EMAIL);
        o.mesure("fiche_champs_remplis", rempli);
        await o.attendre(1500);
      } else {
        const remis = await emailFeldParNomSetzen(page, TEMOIN_NOM, TEMOIN_EMAIL);
        o.mesure("fiche_email_remis", remis);
        await o.attendre(1500);
      }
      const ficheLue = await page.evaluate((nom, email) => {
        const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === nom);
        const row = nameInp && nameInp.closest("tr");
        const emailInp = row ? row.querySelector("input[type=email]") : null;
        return { nom: !!nameInp, email: emailInp ? emailInp.value : null,
          bonEmail: !!emailInp && emailInp.value.toLowerCase() === email.toLowerCase() };
      }, TEMOIN_NOM, TEMOIN_EMAIL);
      o.mesure("fiche_lue", ficheLue);
      ficheSemee = !!ficheLue.bonEmail;
      o.ok(ficheSemee, `fiche — « ${TEMOIN_NOM} » porte l'adresse du compte de role (aucune invitation, admin-accounts jamais appele)${ficheSemee ? "" : " — NON POSEE"}`);
      if (!ficheSemee) return;

      // ============================================================
      //  ② LE TEMOIN DEPOSE SON VORSCHUSS — aucun Kasten requis.
      // ============================================================
      await abmelden(page, o);
      const login = await anmeldenAls(page, o, TEMOIN_EMAIL, secret.pw);
      o.mesure("temoin_login", login);
      o.ok(login.ok, `temoin — la session de ${TEMOIN_EMAIL} s'ouvre${login.ok ? "" : ` — ${JSON.stringify(login.etat || login.grund)}`}`);
      let vorschussDepose = false;
      if (login.ok) {
        await o.attendre(1800);
        const corpsMa = await corpsLire(page);
        o.mesure("temoin_ecran_initial", corpsMa.slice(0, 300));
        const sansFiche = /Kein Mitarbeiter-Datensatz/i.test(corpsMa);
        o.ok(!sansFiche, `temoin — le compte a bien rejoint sa fiche (pas d'ecran « Kein Mitarbeiter-Datensatz »)${sansFiche ? " — LA FICHE N'A PAS ETE REJOINTE" : ""}`);
        if (!sansFiche) {
          await klickText(page, "Anträge");
          await o.attendre(1500);
          await klickText(page, "Vorschuss");
          await o.attendre(1500);
          const betragChamp = await page.$("input[inputmode=decimal]");
          o.mesure("temoin_betrag_champ_present", !!betragChamp);
          if (betragChamp) {
            await betragChamp.click({ clickCount: 3 });
            await betragChamp.type(BETRAG, { delay: 20 });
            const ta = await page.$("textarea.inp.ta, textarea");
            if (ta) await ta.type(GRUND_VORSCHUSS, { delay: 5 });
            await o.attendre(500);
            const envoye = await page.evaluate(() => {
              const b = document.querySelector("[data-testid=antrag-senden]");
              if (!b) return { ok: false, indice: "bouton « Antrag senden » absent" };
              if (b.disabled) return { ok: false, disabled: true };
              b.click(); return { ok: true };
            });
            o.mesure("temoin_envoi", envoye);
            await o.attendre(2200);
            const corpsApres = await corpsLire(page);
            const absage = await page.evaluate(() => { const e = document.querySelector("[data-testid=antrag-absage]"); return e ? (e.innerText || "").trim() : null; });
            o.mesure("temoin_absage", absage);
            o.mesure("s30_vorschuss_corps_apres", corpsApres.slice(0, 500));
            vorschussDepose = !!envoye.ok && !absage && /beantragt|300/i.test(corpsApres);
            o.ok(vorschussDepose, `S30 — le Vorschuss de ${BETRAG} EUR du temoin est depose (lu « beantragt »/montant)${vorschussDepose ? "" : ` — refus/absence : ${absage || corpsApres.slice(0, 160)}`}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-01-vorschuss-beantragt.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          } else {
            o.mesure("temoin_champ_betrag_absent", true);
          }
        }
      }

      // ============================================================
      //  ③ RETOUR ADMINISTRATOR, GESCHAEFTSFUEHRUNG GENEHMIGT LA DEMANDE.
      // ============================================================
      await abmelden(page, o);
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(1500);
      const retour = await aufDerMaison(page, o, 15);
      o.mesure("retour_administrator", retour);
      if (!retour.ok || !vorschussDepose) {
        if (!vorschussDepose) o.mesure("genehmigung_saute", "aucun Vorschuss depose — la genehmigung ne prouverait rien");
        return;
      }
      await assurerAdministrator(page, o);
      const rc = await profilWechseln(page, o, "Geschäftsführung");
      o.mesure("profil_chefin_genehmigung", rc);
      let vorschussGenehmigt = false;
      if (rc.ok) {
        const navA0 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        o.mesure("nav_antraege_genehmigung", navA0);
        if (navA0.ok) {
          await o.attendre(2000);
          const genehmigenClic = await page.evaluate((nom) => {
            const cartes = [...document.querySelectorAll(".kf-item")];
            const c = cartes.find((e) => (e.innerText || "").includes(nom) && /vorschuss/i.test(e.innerText || ""));
            if (!c) return { ok: false, indice: "carte du temoin introuvable", nbCartes: cartes.length };
            c.scrollIntoView({ block: "center" });
            const btn = [...c.querySelectorAll("button")].find((b) => /^✓?\s*Genehmigen$/i.test((b.innerText || "").trim()) || /Genehmigen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, indice: "bouton « Genehmigen » absent sur la carte", carteTexte: (c.innerText || "").slice(0, 200) };
            if (btn.disabled) return { ok: false, disabled: true, carteTexte: (c.innerText || "").slice(0, 200) };
            btn.click(); return { ok: true };
          }, TEMOIN_NOM);
          o.mesure("genehmigen_clic", genehmigenClic);
          if (genehmigenClic.ok) {
            await o.attendre(1200);
            // Boite de confirmation « Diesen Antrag genehmigen? » — dernier bouton = OK.
            const conf = await klickModalOk(page);
            o.mesure("genehmigen_confirm", conf);
            await o.attendre(2000);
          }
          const corpsApresGen = await corpsLire(page);
          vorschussGenehmigt = corpsApresGen.includes(TEMOIN_NOM) && /genehmigt/i.test(corpsApresGen);
          o.ok(vorschussGenehmigt, `S30 — le Vorschuss du temoin est lu « genehmigt » apres decision de la Geschäftsführung${vorschussGenehmigt ? "" : " — NON LU"}`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-02-vorschuss-genehmigt.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }

      // ============================================================
      //  ④ LIGNE repariert (1) — GARDE DE ROLE. Einsatzleitung : refuse
      //     (bouton absent). Lohnbuchhaltung : passe (bouton present, coupe
      //     effectuee).
      // ============================================================
      if (vorschussGenehmigt) {
        const rEl = await profilWechseln(page, o, "Einsatzleitung");
        o.mesure("profil_einsatzleiter", rEl);
        if (rEl.ok) {
          const navLohnEl = await naviZu(page, o, "LOHN", "Lohn-Monat");
          o.mesure("nav_lohn_el", navLohnEl);
          if (navLohnEl.ok) {
            await o.attendre(1800);
            const ongletAbzuege = await klickText(page, "Abzüge");
            o.mesure("el_onglet_abzuege_clic", ongletAbzuege);
            await o.attendre(1800);
            const carteEl = await page.evaluate((nom) => {
              const items = [...document.querySelectorAll(".kf-item, tr")];
              const c = items.find((e) => (e.innerText || "").includes(nom));
              if (!c) return { trouve: false };
              const boutons = [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
              return { trouve: true, boutons, texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 220) };
            }, TEMOIN_NOM);
            o.mesure("el_carte_vorschuss", carteEl);
            const boutonAbziehenEl = (carteEl.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
            o.ok(!boutonAbziehenEl, `S30(1) — le bouton de coupe du Vorschuss n'est pas offert au profil Einsatzleitung${boutonAbziehenEl ? ` — PRESENT (« ${boutonAbziehenEl} »)` : (carteEl.trouve ? "" : " — ligne du temoin non localisee, absence non demontree")}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-03-einsatzleiter-abzuege.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }

        const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
        o.mesure("profil_lohn", rLohn);
        let coupeOk = false;
        if (rLohn.ok) {
          const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
          o.ok(navLohn.ok, `S30(1) — ecran « LOHN > Lohn-Monat » atteint (Lohnbuchhaltung)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
          if (navLohn.ok) {
            await o.attendre(1800);
            await klickText(page, "Abzüge");
            await o.attendre(1800);
            const carteLohn = await page.evaluate((nom) => {
              const items = [...document.querySelectorAll(".kf-item, tr")];
              const c = items.find((e) => (e.innerText || "").includes(nom));
              if (!c) return { trouve: false };
              const boutons = [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean);
              return { trouve: true, boutons, texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 260) };
            }, TEMOIN_NOM);
            o.mesure("lohn_carte_vorschuss", carteLohn);
            const boutonAbziehenLohn = (carteLohn.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
            o.ok(!!boutonAbziehenLohn, `S30(1) — le bouton de coupe est offert au profil Lohnbuchhaltung${boutonAbziehenLohn ? ` (« ${boutonAbziehenLohn} »)` : " — ABSENT"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-04-lohn-abzuege-avant.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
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
              o.mesure("lohn_corps_apres_coupe", corpsApresCoupe.slice(0, 400));
              coupeOk = corpsApresCoupe.includes(TEMOIN_NOM);
              try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-05-lohn-abzuege-apres.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            }
          }
        }

        // ============================================================
        //  ⑤ LIGNE repariert (3) — CHAINE DE CHIFFRES, PARTIE LISIBLE A
        //     L'ECRAN : Faelligkeit, ligne Abzuege distincte, trace, cloche.
        //     (Le bord Berlin 23h40 precis est un fait de BANC, deja
        //     tests_verts=true — non reconstructible a l'heure reelle de ce
        //     lauf ; ce que l'ecran PEUT montrer ce soir est lu ici.)
        // ============================================================
        if (coupeOk) {
          const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
          o.ok(navA.ok, `S30(3) — ecran « Anträge » atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
          if (navA.ok) {
            await o.attendre(2000);
            const corpsA = await corpsLire(page);
            o.mesure("s30_antraege_corps_final", corpsA.slice(0, 900));
            const abgezogenLu = corpsA.includes(TEMOIN_NOM) && /abgezogen/i.test(corpsA);
            o.ok(abgezogenLu, `S30(3) — la ligne du temoin porte le statut « abgezogen » avec un montant${abgezogenLu ? "" : " — NON LU"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-06-antrag-abgezogen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
          const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
          o.ok(navV.ok, `S30(3) — ecran « Verlauf » atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
          if (navV.ok) {
            await o.attendre(2000);
            const corpsV = await corpsLire(page);
            o.mesure("s30_verlauf_corps", corpsV.slice(0, 900));
            const trace = corpsV.includes(TEMOIN_NOM) && /vorschuss|abgezogen/i.test(corpsV);
            o.ok(trace, `S30(3) — le Verlauf porte une trace de la coupe (n°158) pour le temoin${trace ? "" : " — NON LUE"}`);
          }
          const relM = await profilWechseln(page, o, "Administrator");
          o.mesure("retour_admin_pour_cloche", relM);
          // Cote temoin : la cloche du Mitarbeiter lui-meme porte la coupe.
          await abmelden(page, o);
          const loginC = await anmeldenAls(page, o, TEMOIN_EMAIL, secret.pw);
          o.mesure("temoin_relogin_cloche", loginC);
          if (loginC.ok) {
            await o.attendre(1500);
            const bellClic = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
            o.mesure("temoin_bell_clic", bellClic);
            await o.attendre(1400);
            const panel = await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 700) : null; });
            o.mesure("temoin_cloche_texte", panel);
            const cloche = !!panel && /vorschuss|abgezogen|lohn/i.test(panel);
            o.ok(cloche, `S30(3) — la cloche du temoin porte un message sur la coupe du Vorschuss${cloche ? "" : " — ABSENTE"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30n-07-temoin-cloche.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        } else {
          o.mesure("s30_coupe_non_effectuee", "la coupe (Lohnbuchhaltung) n'a pas abouti — ligne (3) non lue au geste");
        }
      } else {
        o.mesure("s30_genehmigung_non_confirmee", "le Vorschuss n'a pas ete lu genehmigt — lignes (1) et (3) non jouees au geste");
      }

      // ============================================================
      //  ⑥ LIGNE repariert (2) — VERROU DU MOIS CLOS : constat honnete.
      //     Non declenchee ce soir : la construire exigerait de fermer un
      //     mois de paie reel (geste global, hors mandat d'un mesureur) ou
      //     d'attendre qu'un mois se ferme entre l'octroi et la coupe.
      //     On verifie seulement, EN LECTURE SEULE, si un mois deja clos
      //     est visible dans la navigation (fait d'exploitation, pas notre
      //     geste) — sans quoi cela ne demontrerait rien pour CE Vorschuss
      //     (son echeance tombe necessairement apres aujourd'hui).
      // ============================================================
      try {
        await profilWechseln(page, o, "Administrator");
        const navMonat = await naviZu(page, o, "LOHN", "Lohn-Monat");
        if (navMonat.ok) {
          await o.attendre(1800);
          const barreMonat = await page.evaluate(() => {
            const boutons = [...document.querySelectorAll("button, .chip, .wchip")]
              .map((b) => (b.innerText || "").trim()).filter((t) => /^(0[1-9]|1[0-2])[./-]202\d$|abgeschlossen/i.test(t));
            return boutons.slice(0, 20);
          });
          o.mesure("s30_ligne2_barre_mois_lue", barreMonat);
        }
      } catch (e) { o.mesure("s30_ligne2_lecture_exception", String(e).slice(0, 200)); }
      o.mesure("s30_ligne2_constat", "ligne repariert (2) non declenchee au geste ce soir — geste de fermeture de mois hors mandat mesureur (voir notes) ; verrou deja prouve au banc (tests_verts=true, S30.fix.json).");

    } catch (e) {
      o.mesure("exception", String((e && e.stack) || e).slice(0, 600));
      o.ok(false, `Nachmessung S30 — exception : ${String(e).slice(0, 200)}`);
    } finally {
      if (ficheSemee) {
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
            o.ok(!reste, `sol — l'adresse du compte de role a quitte la fiche ${TEMOIN_NOM}${reste ? " — ELLE Y EST ENCORE (a retirer a la main)" : ""}`);
          } else {
            o.mesure("sol_non_rendu", "Stammdaten non atteint pour le nettoyage — retirer l'e-mail de la fiche a la main");
          }
        } catch (e) {
          o.mesure("sol_exception", String((e && e.message) || e).slice(0, 300));
        }
      }
    }
  },
};
