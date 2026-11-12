// ============================================================
//  06.09.2026 — S30 · LA NACHMESSUNG, SONDE CORRIGEE (faux rouge d'instrument).
//
//  POURQUOI ELLE REMPLACE s30-cascade-finir-konf2-voie5.schirm.mjs.
//
//  Le passage du 05.09 (21 h 40) a rendu S30 ROUGE avec ce motif :
//  « la genehmigation n'a pas ete declenchee (carte introuvable parmi 12
//  Antraege a l'ecran de la Geschaeftsfuehrung) ». Le rapport le dit en
//  clair : SCHIRM-KONF2-S30N2-B.json — genehmigen_clic = { ok:false,
//  indice:"carte du temoin (beantragt) introuvable", nbCartes:12 }.
//
//  CE N'ETAIT PAS UN DEFAUT DE L'APPLICATION. C'ETAIT LE MAUVAIS REPERE.
//  Les deux sondes cherchaient une carte contenant « P-KETTE-MA2-V5 ».
//  Or le rapport de la sonde de depot (SCHIRM-KONF2-S30N.json) porte, dans
//  ses PROPRES mesures, la preuve que la session du temoin n'a jamais ete
//  ce nom-la :
//      temoin_ecran_initial = « P Guten Abend, P-R01-VOLLZEIT ... »
//  C'est la regle de `src/lib/profil-laden.js#maStartZiel` : la fiche se
//  resout par `mitarbeiter_id` D'ABORD, par e-mail SEULEMENT ENSUITE
//  (`(id && …find(x.id===id)) || (em && …find(x.email===em))`). Le compte
//  `p-rolle-mitarbeiter@josan-test.invalid` porte deja un `mitarbeiter_id`
//  qui designe P-R01-VOLLZEIT (S28.confirm.json, trois passages du soir :
//  « p-rolle-mitarbeiter reste lie a P-R01-VOLLZEIT »). Poser son e-mail sur
//  une SECONDE fiche ne deplace donc rien : la session ouvre P-R01-VOLLZEIT,
//  et l'Antrag part au nom de P-R01-VOLLZEIT. La carte cherchee ne pouvait
//  pas exister. La sonde de depot elle-meme l'ecrivait dans son en-tete
//  (« pour le temoin (P-R01-VOLLZEIT) ») sans en tirer la consequence.
//
//  TROIS CORRECTIONS D'INSTRUMENT, ET RIEN D'AUTRE :
//   ① LE NOM NE S'IMPOSE PAS, IL SE LIT. La sonde lit le nom que l'ecran
//      du temoin lui rend (« Guten Abend, <NOM> ») et c'est CE nom qui sert
//      de repere ensuite. Elle ne suppose plus quelle fiche a ete rejointe.
//   ② LA CARTE SE RECONNAIT A SA MARQUE, PAS A UN NOM PARTAGE. Le Grund
//      porte une marque unique (horodatee) ; c'est elle qui identifie la
//      carte chez la Geschaeftsfuehrung. Sept Vorschuesse de temoins
//      partagent deja la meme fiche (« MEINE VORSCHUESSE (7) », meme
//      rapport) : le nom seul ne designe personne.
//   ③ ON N'ATTEND PLUS UN DELAI, ON ATTEND L'ECRAN. `SonstigeAntraege-
//      Bereich` est un module CHARGE A LA DEMANDE (`faul(...)`, App.jsx
//      l.271) derriere une requete ; 2 200 ms fixes ne prouvent rien. La
//      sonde attend que la section « VORSCHUESSE ( » soit RENDUE, jusqu'a
//      25 s, et le dit si elle ne vient pas.
//   ④ LA DECISION 9 EST PREVUE. « Un Vorschuss par jour » (timeline.js) :
//      si le temoin a deja une demande ouverte du jour, le depot est REFUSE
//      avec son motif — c'est l'attendu, pas une panne. La sonde LIT ce
//      refus, puis reprend la demande ouverte DEJA la comme temoin de la
//      cascade, et le dit dans ses mesures.
//
//  CE QU'ELLE MESURE ENSUITE, inchange (30.fix.json, repariert 1..3) :
//   · Geschaeftsfuehrung genehmigt (⑫ du fix du 06.09 : la porte juge
//     desormais le role — le refus sous Einsatzleitung est aussi mesure) ;
//   · ligne (1) — LOHN > Lohn-Monat > Abzuege : pas de bouton de coupe sous
//     Einsatzleitung, bouton present et utilise sous Lohnbuchhaltung ;
//   · ligne (3) — Faelligkeit, ligne Abzuege, trace Verlauf, cloche ;
//   · ligne (2) — verrou du mois clos : NON DECLENCHEE (fermer un mois de
//     paie reel est un geste global, hors mandat d'un mesureur).
//
//  SOL. La sonde retire l'e-mail de la fiche dans un `finally` ET VERIFIE.
//  Les deux passages du 05.09 ont laisse le sol sale (`sol_rendu =
//  { videClic:{ok:true}, adresseEncorePresente:true }`) : le champ a ete
//  vide a l'ecran mais l'adresse etait encore lue ensuite. La sonde
//  reessaie, puis NOMME l'echec au lieu de le taire.
//
//  JE NE L'AI PAS JOUEE : je suis correcteur au banc (aucun navigateur,
//  aucun serveur). Elle est livree pour etre REJOUEE par une main qui a
//  Chrome — comme la sonde corrigee de S29 l'a ete ce soir, avec succes.
// ============================================================
import { join } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const FICHE_NOM = "P-KETTE-MA2-V5";
const TEMOIN_EMAIL = "p-rolle-mitarbeiter@josan-test.invalid";
const MARKE = `P-KETTE-S30K2B-${Date.now().toString(36).toUpperCase()}`;
const GRUND_VORSCHUSS = `${MARKE} — Miete (Nachmessung S30, konf2)`;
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

/** ③ On attend l'ECRAN, pas une horloge : le panneau des Antraege est un
 *  module charge a la demande derriere une requete. */
async function warteAufText(page, o, muster, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    const corps = await corpsLire(page);
    if (muster.test(corps)) return { ok: true, sekunden: i / 2 };
    await o.attendre(500);
  }
  return { ok: false, sekunden, corps: (await corpsLire(page)).slice(0, 300) };
}

const klickModalOk = (page) => page.evaluate(() => {
  const acts = document.querySelector(".modal-bg .m-actions");
  if (!acts) return { ok: false, indice: "aucune boite de confirmation" };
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

/** ① LE NOM SE LIT. L'ecran du Mitarbeiter salue la fiche REELLEMENT
 *  rejointe (« Guten Abend, <NOM> ») — c'est `maStartZiel` qui a tranche,
 *  pas nous. */
const gerufenerName = (page) => page.evaluate(() => {
  const t = (document.body.innerText || "").replace(/\s+/g, " ");
  const m = t.match(/Gu(?:ten|te)\s+\w+,\s*([^\s👋][^👋]*?)\s*👋/);
  return m ? m[1].trim() : null;
});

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
  if (!emailInp) return { ok: false, indice: "ligne de la fiche (par nom) introuvable, ou sans champ e-mail" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(emailInp, mail);
  emailInp.dispatchEvent(new Event("input", { bubbles: true }));
  emailInp.dispatchEvent(new Event("change", { bubbles: true }));
  emailInp.dispatchEvent(new Event("blur", { bubbles: true }));
  return { ok: true };
}, nom, email);

/** ② LA CARTE SE RECONNAIT A SA MARQUE. `repere` = la marque du Grund si le
 *  depot a reussi, sinon le couple nom + montant + « beantragt ». */
const karteFinden = (page, repere, nom) => page.evaluate((rep, n) => {
  const cartes = [...document.querySelectorAll(".kf-item")];
  const texte = (e) => (e.innerText || "").replace(/\s+/g, " ");
  const passt = (e) => {
    const t = texte(e);
    if (!/beantragt/i.test(t)) return false;
    if (rep && t.includes(rep)) return true;
    return !!n && t.includes(n) && /vorschuss/i.test(t) && /300/.test(t);
  };
  const c = cartes.find(passt);
  if (!c) {
    return { ok: false, indice: "carte introuvable", nbCartes: cartes.length,
      // Ce que l'ecran montrait VRAIMENT : sans cela, un rouge ne s'explique pas.
      vorschussKarten: cartes.map(texte).filter((t) => /vorschuss/i.test(t)).slice(0, 12) };
  }
  c.scrollIntoView({ block: "center" });
  const btn = [...c.querySelectorAll("button")].find((b) => /Genehmigen/i.test(b.innerText || ""));
  if (!btn) return { ok: false, indice: "bouton « Genehmigen » absent sur la carte", carteTexte: texte(c).slice(0, 240) };
  if (btn.disabled) return { ok: false, disabled: true, carteTexte: texte(c).slice(0, 240) };
  btn.click();
  return { ok: true, carteTexte: texte(c).slice(0, 240) };
}, repere, nom);

export const probe = {
  nom: "s30-kaskade-konf2-nachmessung",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/30.fix.json (repariert 1..3) + 2026-09-05-KONF2/S30.confirm.json (ROUGE) — sonde CORRIGEE : faux rouge d'instrument (mauvais repere de carte), preuve dans SCHIRM-KONF2-S30N.json#temoin_ecran_initial",
  joue: async (page, o) => {
    let ficheSemee = false;
    let maName = null;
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
      //  ① LA FICHE PORTE L'ADRESSE (aucune invitation, admin-accounts
      //     jamais appele) — mais on ne DECIDE pas quelle fiche sera
      //     rejointe : `maStartZiel` tranche, et on la LIRA.
      // ============================================================
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS.ok, `fiche — ecran « VERWALTUNG > Stammdaten » atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
      if (!navS.ok) return;
      await o.attendre(1800);
      const dejaLa = await page.evaluate((nom) => [...document.querySelectorAll("input")].some((e) => e.value === nom), FICHE_NOM);
      o.mesure("fiche_deja_presente", dejaLa);
      if (!dejaLa) {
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
        }, FICHE_NOM, TEMOIN_EMAIL);
        o.mesure("fiche_champs_remplis", rempli);
        await o.attendre(1500);
      } else {
        o.mesure("fiche_email_remis", await emailFeldParNomSetzen(page, FICHE_NOM, TEMOIN_EMAIL));
        await o.attendre(1500);
      }
      const ficheLue = await page.evaluate((nom, email) => {
        const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === nom);
        const row = nameInp && nameInp.closest("tr");
        const emailInp = row ? row.querySelector("input[type=email]") : null;
        return { nom: !!nameInp, email: emailInp ? emailInp.value : null,
          bonEmail: !!emailInp && emailInp.value.toLowerCase() === email.toLowerCase() };
      }, FICHE_NOM, TEMOIN_EMAIL);
      o.mesure("fiche_lue", ficheLue);
      ficheSemee = !!ficheLue.bonEmail;
      o.ok(ficheSemee, `fiche — « ${FICHE_NOM} » porte l'adresse du compte de role${ficheSemee ? "" : " — NON POSEE"}`);
      if (!ficheSemee) return;

      // ============================================================
      //  ② LE TEMOIN DEPOSE — et la sonde LIT quelle fiche il est.
      // ============================================================
      await abmelden(page, o);
      const login = await anmeldenAls(page, o, TEMOIN_EMAIL, secret.pw);
      o.mesure("temoin_login", login);
      o.ok(login.ok, `temoin — la session de ${TEMOIN_EMAIL} s'ouvre${login.ok ? "" : ` — ${JSON.stringify(login.etat || login.grund)}`}`);
      let repere = null;
      if (login.ok) {
        await o.attendre(1800);
        const corpsMa = await corpsLire(page);
        const sansFiche = /Kein Mitarbeiter-Datensatz/i.test(corpsMa);
        o.ok(!sansFiche, `temoin — le compte a rejoint une fiche${sansFiche ? " — ECRAN « Kein Mitarbeiter-Datensatz »" : ""}`);
        maName = await gerufenerName(page);
        o.mesure("temoin_fiche_rejointe", { nomLu: maName, ficheSemee: FICHE_NOM,
          // LE FAIT QUI A FABRIQUE LE FAUX ROUGE DU 05.09, mesure ici en clair.
          gleich: maName === FICHE_NOM,
          regel: "maStartZiel resout par mitarbeiter_id AVANT l'e-mail (src/lib/profil-laden.js)" });
        o.ok(!!maName, `temoin — le nom de la fiche rejointe est LU a l'ecran${maName ? ` (« ${maName} »)` : " — NON LU"}`);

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
            await o.attendre(2500);
            const absage = await page.evaluate(() => { const e = document.querySelector("[data-testid=antrag-absage]"); return e ? (e.innerText || "").trim() : null; });
            o.mesure("temoin_absage", absage);
            const corpsApres = await corpsLire(page);
            o.mesure("s30_meine_vorschuesse", corpsApres.slice(corpsApres.indexOf("MEINE VORSCH"), corpsApres.indexOf("MEINE VORSCH") + 600));

            if (envoye.ok && !absage && corpsApres.includes(MARKE)) {
              repere = MARKE;
              o.ok(true, `S30 — le Vorschuss de ${BETRAG} EUR est depose et LU a sa marque (« ${MARKE} »)`);
            } else if (absage && /Vorschuss-Antrag|Heute/i.test(absage)) {
              // ④ DECISION 9 : c'est l'ATTENDU, pas une panne. On reprend la
              //   demande du jour deja ouverte comme temoin de la cascade.
              repere = null;
              o.ok(true, `S30 — decision 9 tenue a la porte : le second Vorschuss du jour est refuse et le refus NOMME le premier (« ${absage.slice(0, 120)} »)`);
              o.mesure("s30_temoin_repris", "la demande ouverte du jour sert de temoin (repere = nom + 300 + beantragt)");
            } else {
              o.ok(false, `S30 — depot non confirme : ni marque lue, ni refus nomme (absage=${absage || "null"})`);
            }
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30nm-01-vorschuss.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }

      // ============================================================
      //  ③ RETOUR ADMINISTRATOR — LA GESCHAEFTSFUEHRUNG GENEHMIGT.
      // ============================================================
      await abmelden(page, o);
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(1500);
      const retour = await aufDerMaison(page, o, 20);
      o.mesure("retour_administrator", retour);
      if (!retour.ok) { o.ohneMessung("S30 — la session Administrator n'est pas revenue : la cascade ne peut pas etre jugee"); return; }
      await assurerAdministrator(page, o);

      // ⑫ (fix du 06.09) — LA PORTE JUGE LE ROLE. L'Einsatzleitung ne doit
      //    PAS pouvoir accorder un Vorschuss : bouton absent, et la carte le
      //    DIT (« Entscheidung: Geschäftsführung / Teamleiter »).
      const rEl0 = await profilWechseln(page, o, "Einsatzleitung");
      if (rEl0.ok) {
        const navEl = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navEl.ok) {
          const venu = await warteAufText(page, o, /VORSCH(Ü|UE)SSE\s*\(/i);
          o.mesure("el_section_vorschuesse", venu);
          const vue = await page.evaluate((nom) => {
            const c = [...document.querySelectorAll(".kf-item")]
              .find((e) => /vorschuss/i.test(e.innerText || "") && (!nom || (e.innerText || "").includes(nom)));
            if (!c) return { trouve: false };
            return { trouve: true,
              boutons: [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean),
              texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 260) };
          }, maName);
          o.mesure("el_karte_vorschuss", vue);
          const genehmigenEl = (vue.boutons || []).find((b) => /Genehmigen/i.test(b));
          o.ok(!genehmigenEl, `S30 ⑫ — l'Einsatzleitung ne se voit PAS offrir « Genehmigen » sur un Vorschuss${genehmigenEl ? " — PRESENT" : (vue.trouve ? "" : " — carte non localisee, absence non demontree")}`);
          if (vue.trouve)
            o.ok(/Geschäftsführung|Teamleiter/.test(vue.texte),
              `S30 ⑫ — la carte NOMME qui decide a la place${/Geschäftsführung|Teamleiter/.test(vue.texte) ? "" : ` — lu : « ${vue.texte} »`}`);
        }
      }

      const rc = await profilWechseln(page, o, "Geschäftsführung");
      o.mesure("profil_chefin", rc);
      let genehmigt = false;
      if (rc.ok) {
        const navA0 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        o.ok(navA0.ok, `ecran « Anträge » atteint (Geschäftsführung)${navA0.ok ? "" : ` — ${navA0.grund}`}`);
        if (navA0.ok) {
          const venu = await warteAufText(page, o, /VORSCH(Ü|UE)SSE\s*\(/i);
          o.mesure("gf_section_vorschuesse", venu);
          o.ok(venu.ok, `la section « VORSCHÜSSE » est RENDUE avant qu'on cherche la carte${venu.ok ? ` (${venu.sekunden}s)` : " — JAMAIS VENUE en 25s"}`);
          const clic = await karteFinden(page, repere, maName);
          o.mesure("genehmigen_clic", clic);
          o.ok(clic.ok, `la carte du temoin est TROUVEE et « Genehmigen » cliquable${clic.ok ? "" : ` — ${clic.indice || (clic.disabled ? "bouton inactif" : "?")}`}`);
          if (clic.ok) {
            await o.attendre(1200);
            o.mesure("genehmigen_confirm", await klickModalOk(page));
            await o.attendre(2500);
          }
          const corpsApresGen = await corpsLire(page);
          const idx = repere ? corpsApresGen.indexOf(repere) : corpsApresGen.indexOf(maName || "§§§");
          const fenetre = idx >= 0 ? corpsApresGen.slice(Math.max(0, idx - 200), idx + 300) : "";
          o.mesure("gf_fenetre_temoin", fenetre);
          genehmigt = /genehmigt/i.test(fenetre);
          o.ok(genehmigt, `S30 — le Vorschuss du temoin est lu « genehmigt » dans la fenetre de son repere${genehmigt ? "" : " — NON LU"}`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30nm-02-genehmigt.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }

      if (!genehmigt) { o.mesure("s30_cascade_arretee", "la genehmigung n'a pas abouti — lignes (1) et (3) non jouees au geste"); return; }

      // ============================================================
      //  ④ LIGNE repariert (1) — LA GARDE DE ROLE SUR LA COUPE.
      // ============================================================
      const rEl = await profilWechseln(page, o, "Einsatzleitung");
      o.mesure("profil_einsatzleiter", rEl);
      if (rEl.ok) {
        const navLohnEl = await naviZu(page, o, "LOHN", "Lohn-Monat");
        o.mesure("nav_lohn_el", navLohnEl);
        if (navLohnEl.ok) {
          await o.attendre(1500);
          await klickText(page, "Abzüge");
          await warteAufText(page, o, /Abz(ü|ue)ge/i, 15);
          const carteEl = await page.evaluate((nom) => {
            const items = [...document.querySelectorAll(".kf-item, tr")];
            const c = items.find((e) => nom && (e.innerText || "").includes(nom));
            if (!c) return { trouve: false, nbLignes: items.length };
            return { trouve: true, boutons: [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean),
              texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 240) };
          }, maName);
          o.mesure("el_carte_abzug", carteEl);
          const boutonEl = (carteEl.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
          o.ok(!boutonEl, `S30(1) — le bouton de coupe n'est pas offert a l'Einsatzleitung${boutonEl ? ` — PRESENT (« ${boutonEl} »)` : (carteEl.trouve ? "" : " — ligne non localisee")}`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30nm-03-einsatzleiter.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }

      const rLohn = await profilWechseln(page, o, "Lohnbuchhaltung");
      o.mesure("profil_lohn", rLohn);
      let coupeOk = false;
      if (rLohn.ok) {
        const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
        o.ok(navLohn.ok, `S30(1) — ecran « LOHN > Lohn-Monat » atteint (Lohnbuchhaltung)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
        if (navLohn.ok) {
          await o.attendre(1500);
          await klickText(page, "Abzüge");
          await warteAufText(page, o, /Abz(ü|ue)ge/i, 15);
          const carteLohn = await page.evaluate((nom) => {
            const items = [...document.querySelectorAll(".kf-item, tr")];
            const c = items.find((e) => nom && (e.innerText || "").includes(nom));
            if (!c) return { trouve: false, nbLignes: items.length };
            return { trouve: true, boutons: [...c.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean),
              texte: (c.innerText || "").replace(/\s+/g, " ").slice(0, 280) };
          }, maName);
          o.mesure("lohn_carte_abzug", carteLohn);
          const boutonLohn = (carteLohn.boutons || []).find((b) => /abgezogen|abziehen/i.test(b));
          o.ok(!!boutonLohn, `S30(1) — le bouton de coupe est offert a la Lohnbuchhaltung${boutonLohn ? ` (« ${boutonLohn} »)` : " — ABSENT"}`);
          if (boutonLohn) {
            const clicAbziehen = await page.evaluate((nom, texteBtn) => {
              const items = [...document.querySelectorAll(".kf-item, tr")];
              const c = items.find((e) => (e.innerText || "").includes(nom));
              const btn = c && [...c.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === texteBtn);
              if (!btn) return { ok: false };
              btn.click(); return { ok: true };
            }, maName, boutonLohn);
            o.mesure("lohn_abziehen_clic", clicAbziehen);
            await o.attendre(1200);
            o.mesure("lohn_abziehen_confirm", await klickModalOk(page));
            await o.attendre(2500);
            const corpsApresCoupe = await corpsLire(page);
            coupeOk = corpsApresCoupe.includes(maName);
            o.ok(coupeOk, `S30(3) — apres la coupe, la ligne du temoin est encore lisible${coupeOk ? "" : " — NON LUE"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30nm-04-lohn-coupe.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
        }
      }

      // ============================================================
      //  ⑤ LIGNE repariert (3) — CE QUE L'ECRAN PEUT MONTRER DE LA CHAINE.
      // ============================================================
      if (coupeOk) {
        const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navA.ok) {
          await warteAufText(page, o, /VORSCH(Ü|UE)SSE\s*\(/i);
          const corpsA = await corpsLire(page);
          const i = corpsA.indexOf(maName);
          const fen = i >= 0 ? corpsA.slice(Math.max(0, i - 150), i + 350) : "";
          o.mesure("s30_antraege_fenetre", fen);
          o.ok(/abgezogen/i.test(fen), `S30(3) — la ligne du temoin porte « abgezogen »${/abgezogen/i.test(fen) ? "" : " — NON LU"}`);
        }
        const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        if (navV.ok) {
          await o.attendre(2200);
          const corpsV = await corpsLire(page);
          const trace = corpsV.includes(maName) && /vorschuss|abgezogen/i.test(corpsV);
          const iv = corpsV.indexOf(maName);
          o.mesure("s30_verlauf_fenetre", iv >= 0 ? corpsV.slice(Math.max(0, iv - 120), iv + 320) : corpsV.slice(0, 320));
          o.ok(trace, `S30(3) — le Verlauf porte une trace de la coupe${trace ? "" : " — NON LUE"}`);
        }
        await profilWechseln(page, o, "Administrator");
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
          o.ok(!!panel && /vorschuss|abgezogen|lohn/i.test(panel),
            `S30(3) — la cloche du temoin porte la coupe${panel && /vorschuss|abgezogen|lohn/i.test(panel) ? "" : " — ABSENTE"}`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30nm-05-cloche.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
        }
      }

      o.mesure("s30_ligne2_constat",
        "ligne repariert (2) — verrou du mois de paie clos : NON DECLENCHEE au geste. La construire exigerait de fermer un mois de paie reel (geste global, doctrine « argent -> le propriétaire ») ou un delai entre l'octroi et la coupe impossible en un lauf. Verrou tenu au banc.");
    } catch (e) {
      o.mesure("exception", String((e && e.stack) || e).slice(0, 600));
      o.ok(false, `Nachmessung S30 — exception : ${String(e).slice(0, 200)}`);
    } finally {
      // SOL — et on VERIFIE, deux fois s'il le faut : les deux passages du
      // 05.09 ont laisse l'adresse sur la fiche en croyant l'avoir retiree.
      if (ficheSemee) {
        try {
          const forme = await page.evaluate(() => !!document.querySelector("input[type=password]"));
          if (forme) { await page.goto(o.base, { waitUntil: "networkidle2" }); await o.attendre(1500); }
          await profilWechseln(page, o, "Administrator");
          const navR = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          if (!navR.ok) { o.mesure("sol_non_rendu", "Stammdaten non atteint — retirer l'e-mail de la fiche a la main"); return; }
          let reste = true;
          for (let essai = 1; essai <= 2 && reste; essai++) {
            const vide = await emailFeldSetzen(page, TEMOIN_EMAIL, "");
            await o.attendre(2000);
            reste = await page.evaluate((email) => [...document.querySelectorAll("input[type=email]")]
              .some((e) => (e.value || "").toLowerCase() === email.toLowerCase()), TEMOIN_EMAIL);
            o.mesure(`sol_essai_${essai}`, { videClic: vide, adresseEncorePresente: reste });
          }
          o.ok(!reste, `sol — l'adresse du compte de role a quitte la fiche ${FICHE_NOM}${reste ? " — ELLE Y EST ENCORE, a retirer a la main" : ""}`);
        } catch (e) {
          o.mesure("sol_exception", String((e && e.message) || e).slice(0, 300));
        }
      }
    }
  },
};
