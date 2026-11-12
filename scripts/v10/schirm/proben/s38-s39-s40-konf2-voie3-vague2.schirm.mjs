// ============================================================
//  05/06.09.2026 (nuit) — S38 · CONFIRMATION KONF2, voie3, VAGUE 2 (apres
//  le correcteur, S38.fix.json dans 2026-09-05-KONF2). Ordre de le propriétaire
//  (19h50) : ne PAS rejouer le scenario, construire la situation MINIMALE
//  qui declenche les 4 lignes repariert[] du correcteur (procuration
//  tauschAnwenden : stellvertretend+erfasstVon ecrits, akteurPerson jamais
//  un role, ligne (5) enfin jouee a l'ecran, les deux portes s'accordent).
//
//  RECON (lauf precedent, meme fichier) : le domaine bestaetigung porte
//  encore Teamleiter=true (laisse ouvert par le passage precedent) ;
//  P-KETTE-MA2-V5 (temoin de voie5, S29/S30) est deja pose sur une ligne de
//  B-A2-04 cette semaine (candidat "planbar" trouve par balayage de 7 noms,
//  seul a passer). Reutilise comme cote A du tausch (Antragsteller) : zero
//  document Pflicht a fabriquer. Cote B (Kollege) : temoin neuf,
//  P-KETTE-S38-V3B, sans document ni Kasten (tauschAnwenden ne verifie pas
//  darfEingeplantWerden — lu au code, App.jsx l.2550-2650).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, groupes, eintraege } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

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

async function abmelden(page, o) {
  const clic = await klickText(page, "Abmelden");
  if (clic) {
    await o.attendre(1200);
    const boite = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
    if (boite) { await klickText(page, "Trotzdem abmelden") || await klickText(page, "Abmelden") || await klickText(page, "Ja"); await o.attendre(1200); }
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

async function creerTemoin(page, o, { nom, email }) {
  await profilWechseln(page, o, "Administrator");
  const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!navS.ok) return { ok: false, phase: "nav", navS };
  await o.attendre(1800);
  const ligneDejaLa = await page.evaluate(() => [...document.querySelectorAll("input")].some((e) => e.value === "Neuer Mitarbeiter"));
  const addClic = ligneDejaLa ? true : await klickText(page, "+ Mitarbeiter");
  await o.attendre(1200);
  if (!addClic) return { ok: false, phase: "add-clic" };
  const rempli = await page.evaluate((nom2, email2) => {
    const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === "Neuer Mitarbeiter");
    if (!nameInp) return { ok: false, indice: "aucun input value=Neuer Mitarbeiter" };
    const row = nameInp.closest("tr");
    const emailInp = row ? row.querySelector("input[type=email]") : null;
    if (!emailInp) return { ok: false, indice: "champ e-mail introuvable" };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(nameInp, nom2); nameInp.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(emailInp, email2); emailInp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, nom, email);
  await o.attendre(1000);
  if (!rempli.ok) return { ok: false, phase: "champs", rempli };
  const inviteClic = await page.evaluate((email2) => {
    const emailInp = [...document.querySelectorAll("input[type=email]")].find((e) => e.value === email2);
    const row = emailInp && emailInp.closest("tr");
    if (!row) return { ok: false, indice: "ligne introuvable" };
    const btn = [...row.querySelectorAll("button")].find((b) => /Einladen/i.test(b.innerText || ""));
    if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null };
    btn.click(); return { ok: true };
  }, email);
  await o.attendre(3000);
  if (!inviteClic.ok) return { ok: false, phase: "invite", inviteClic };
  const resetClic = await page.evaluate((email2) => {
    const emailInp = [...document.querySelectorAll("input[type=email]")].find((e) => e.value === email2);
    const row = emailInp && emailInp.closest("tr");
    if (!row) return { ok: false, indice: "ligne introuvable" };
    const btn = [...row.querySelectorAll("button")].find((b) => /Reset/i.test(b.innerText || ""));
    if (!btn) return { ok: false, indice: "bouton Reset absent" };
    btn.click(); return { ok: true };
  }, email);
  await o.attendre(1200);
  if (!resetClic.ok) return { ok: false, phase: "reset-clic", resetClic };
  await klickModalOk(page);
  await o.attendre(1500);
  const geheim = await page.evaluate(() => { const inp = document.querySelector(".frage-geheim input.inp"); return inp ? inp.value : null; });
  await klickModalOk(page);
  await o.attendre(1000);
  return { ok: !!geheim, phase: "done", pw: geheim, nom, email };
}

export const probe = {
  nom: "s38-konf2-voie3-vague2-swap",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/S38.fix.json (korrektor) — lignes repariert[] 1-4",
  joue: async (page, o) => {
    const bilan = {};
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif au depart");

    // DIAG rapide : ou vit vraiment "Zugaenge" ? (l'ordre de la maison cite
    // "master -> Zugaenge -> Einladen", jamais "Stammdaten").
    try {
      const grp = await groupes(page);
      o.mesure("s38v2_menu_groupes", grp);
      for (const g of grp) {
        const navTest = await naviZu(page, o, g, "Zugänge");
        if (navTest.ok) { o.mesure("s38v2_zugaenge_groupe", g); break; }
      }
      const entr = await eintraege(page);
      o.mesure("s38v2_menu_entrees_ouvertes", entr);
    } catch (e) { bilan.diag_menu_exception = String(e).slice(0, 300); }

    const A_NOM = "P-KETTE-MA2-V5", A_EMAIL = "p-kette-ma2-v5@josan-test.invalid";
    // B REUTILISE un temoin DEJA invite par une autre voie ce soir
    // (P-KETTE-MA2-V4) — une invitation NEUVE (admin-accounts) a rendu 400
    // au premier essai (quota d'e-mails d'invitation probablement epuise
    // apres cinq voies ce soir) ; un Reset sur un compte deja enregistre est
    // un geste different (pas d'e-mail neuf), et ne depend pas de ce quota.
    const B_NOM = "P-KETTE-MA2-V4", B_EMAIL = "p-kette-ma2-v4@josan-test.invalid";

    // ---- 1) mot de passe FRAIS pour A et B (temoins DEJA invites par
    // d'autres voies ce soir — seul un Reset est tente, aucune invitation
    // neuve).
    let pwA = null;
    try {
      const r = await creerEtResetSeul(page, o, A_EMAIL, A_NOM);
      pwA = r.pw; bilan.reset_A = r;
      o.ok(!!pwA, `A (${A_NOM}) — mot de passe temporaire obtenu${pwA ? "" : " — ECHEC : " + JSON.stringify(r)}`);
    } catch (e) { bilan.reset_A_exception = String(e && e.stack || e).slice(0, 400); }

    let pwB = null;
    try {
      const r = await creerEtResetSeul(page, o, B_EMAIL, B_NOM);
      pwB = r.pw; bilan.reset_B = r;
      o.ok(!!pwB, `B (${B_NOM}) — mot de passe temporaire obtenu${pwB ? "" : " — ECHEC : " + JSON.stringify(r)}`);
    } catch (e) { bilan.reset_B_exception = String(e && e.stack || e).slice(0, 400); }

    o.mesure("s38v2_identifiants", { A_NOM, A_EMAIL, pwA: !!pwA, B_NOM, B_EMAIL, pwB: !!pwB });
    if (!pwA || !pwB) { o.mesure("s38v2_bilan", { ...bilan, arret: "identifiants manquants" }); return; }

    // ---- 3) revoquer le droit Teamleiter AVANT le tausch (etat de depart net).
    try {
      await profilWechseln(page, o, "Administrator");
      const navSD = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSD.ok) {
        await o.attendre(1800);
        const etat0 = await lireCaseTeamleiterBestaetigung(page);
        bilan.droit_avant = etat0;
        if (etat0.checked === true) {
          await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tr")];
            const row = rows.find((r) => { const b = r.querySelector("td b"); return b && /Bestätigung/i.test(b.textContent || ""); });
            const label = [...row.querySelectorAll("label")].find((l) => { const s = l.querySelector("span"); return s && s.textContent.trim() === "Teamleiter"; });
            label.querySelector("input[type=checkbox]").click();
          });
          await o.attendre(1200);
        }
        const etat1 = await lireCaseTeamleiterBestaetigung(page);
        bilan.droit_revoque = etat1;
        o.ok(etat1.checked === false, `droit « bestaetigung » Teamleiter REVOQUE avant le tausch (checked=${etat1.checked})`);
      }
    } catch (e) { bilan.revoque_exception = String(e && e.stack || e).slice(0, 400); }

    // ---- 4) A : Antrag Schicht-Tausch, cible B.
    let antragCorps = null;
    try {
      await abmelden(page, o);
      const loginA = await anmeldenAls(page, o, A_EMAIL, pwA);
      bilan.login_A = loginA;
      o.ok(loginA.ok, `A — connexion aboutit${loginA.ok ? "" : ` — ${JSON.stringify(loginA.etat)}`}`);
      if (loginA.ok) {
        await o.attendre(1500);
        await klickText(page, "Anträge");
        await o.attendre(1500);
        const clicTausch = await klickText(page, "Schicht-Tausch") || await klickText(page, "Tausch");
        bilan.A_clic_tausch = clicTausch;
        if (clicTausch) {
          await o.attendre(1200);
          const schichtOptions = await page.evaluate(() => {
            const sels = [...document.querySelectorAll("select.inp")];
            const s1 = sels[0]; return s1 ? [...s1.options].map((op) => ({ v: op.value, t: op.textContent.trim() })) : [];
          });
          bilan.A_schicht_options = schichtOptions;
          const schichtVal = (schichtOptions.find((x) => x.v) || {}).v || null;
          if (schichtVal) {
            await page.evaluate((v) => {
              const sels = [...document.querySelectorAll("select.inp")];
              const sel = sels[0];
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, v); sel.dispatchEvent(new Event("change", { bubbles: true }));
            }, schichtVal);
            await o.attendre(700);
          }
          const zielOptions = await page.evaluate(() => {
            const sels = [...document.querySelectorAll("select.inp")];
            const s2 = sels[1]; return s2 ? [...s2.options].map((op) => ({ v: op.value, t: op.textContent.trim() })) : [];
          });
          bilan.A_ziel_options_count = zielOptions.length;
          const zielB = zielOptions.find((x) => new RegExp(B_NOM.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(x.t));
          bilan.A_ziel_trouve = !!zielB;
          if (zielB) {
            await page.evaluate((v) => {
              const sels = [...document.querySelectorAll("select.inp")];
              const sel = sels[1];
              const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
              setter.call(sel, v); sel.dispatchEvent(new Event("change", { bubbles: true }));
            }, zielB.v);
            await o.attendre(500);
          }
          const grundChamp = await page.$("textarea");
          if (grundChamp) await grundChamp.type("P-KETTE-S38-KONF2-V3 — confirmation vague2, ligne repariert du correcteur", { delay: 5 });
          const envoye = await klickText(page, "Antrag senden") || await klickText(page, "Senden");
          bilan.A_envoye = envoye;
          await o.attendre(2000);
          antragCorps = (await corps(page)).slice(0, 600);
          bilan.A_corps_apres = antragCorps;
          o.ok(!!schichtVal && !!zielB && envoye, `A — Antrag Schicht-Tausch envoye, schicht=${!!schichtVal} ziel=${!!zielB} envoye=${!!envoye}`);
        }
      }
    } catch (e) { bilan.A_exception = String(e && e.stack || e).slice(0, 500); }

    // ---- 5) B : accepte.
    try {
      await abmelden(page, o);
      const loginB = await anmeldenAls(page, o, B_EMAIL, pwB);
      bilan.login_B = loginB;
      o.ok(loginB.ok, `B — connexion aboutit${loginB.ok ? "" : ` — ${JSON.stringify(loginB.etat)}`}`);
      if (loginB.ok) {
        await o.attendre(1500);
        await klickText(page, "Anträge");
        await o.attendre(1500);
        const corpsAvant = await corps(page);
        bilan.B_corps_avant = corpsAvant.slice(0, 500);
        const clicJa = await klickText(page, "Ich tausche mit dir");
        bilan.B_clic_ja = clicJa;
        await o.attendre(1800);
        const corpsApres = await corps(page);
        bilan.B_corps_apres = corpsApres.slice(0, 500);
        o.ok(!!clicJa, "B — bouton « Ich tausche mit dir » trouve et clique");
      }
    } catch (e) { bilan.B_exception = String(e && e.stack || e).slice(0, 500); }

    // ---- 6) Teamleiter : Genehmigen, PUIS refus attendu (droit revoque).
    let toastRefus = null, toastAccepte = null;
    try {
      await abmelden(page, o);
      const geste = await page.goto(o.base, { waitUntil: "networkidle2" });
      void geste;
      await o.attendre(1000);
      await klickText(page, "Administrator");
      await o.attendre(1500);
      const rt = await profilWechseln(page, o, "Teamleiter");
      bilan.role_teamleiter = rt;
      if (rt.ok) {
        const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        bilan.nav_antraege_admin = navA;
        if (navA.ok) {
          await o.attendre(1800);
          const carteTexte = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            return it ? (it.innerText || "").replace(/\s+/g, " ").slice(0, 400) : null;
          }, "P-KETTE-S38-KONF2-V3");
          bilan.carte_avant_genehmigen = carteTexte;
          const clicGen = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            if (!it) return { ok: false, motif: "carte introuvable" };
            const btn = [...it.querySelectorAll("button")].find((b) => /Genehmigen/i.test(b.innerText || ""));
            if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null };
            btn.click(); return { ok: true };
          }, "P-KETTE-S38-KONF2-V3");
          bilan.clic_genehmigen = clicGen;
          await o.attendre(1800);
          const carteApresGen = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            return it ? (it.innerText || "").replace(/\s+/g, " ").slice(0, 500) : null;
          }, "P-KETTE-S38-KONF2-V3");
          bilan.carte_apres_genehmigen = carteApresGen;
          o.ok(!!clicGen.ok, `Teamleiter — « Genehmigen » clique sur la carte du tausch (${JSON.stringify(clicGen)})`);

          // ---- Tentative SANS le droit : refus attendu.
          const clicUmsetzenRefus = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            if (!it) return { ok: false, motif: "carte introuvable" };
            const btn = [...it.querySelectorAll("button")].find((b) => /Tausch jetzt im Plan eintragen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton absent" };
            if (btn.disabled) return { ok: false, disabled: true };
            btn.click(); return { ok: true };
          }, "P-KETTE-S38-KONF2-V3");
          bilan.clic_umsetzen_refus = clicUmsetzenRefus;
          await o.attendre(1500);
          toastRefus = (await corps(page)).slice(-500);
          bilan.toast_apres_refus = toastRefus;
          o.ok(/fehlt das Schreibrecht f[üu]r Best[äa]tigungen/i.test(toastRefus || ""),
            `refus attendu lu (droit revoque) : phrase exacte presente=${/fehlt das Schreibrecht f[üu]r Best[äa]tigungen/i.test(toastRefus || "")}`);
        }
      }
    } catch (e) { bilan.genehmigen_exception = String(e && e.stack || e).slice(0, 500); }

    // ---- 7) Administrator : re-accorder le droit.
    try {
      await profilWechseln(page, o, "Administrator");
      const navSD2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (navSD2.ok) {
        await o.attendre(1800);
        const etatAvantRegrant = await lireCaseTeamleiterBestaetigung(page);
        if (etatAvantRegrant.checked === false) {
          await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tr")];
            const row = rows.find((r) => { const b = r.querySelector("td b"); return b && /Bestätigung/i.test(b.textContent || ""); });
            const label = [...row.querySelectorAll("label")].find((l) => { const s = l.querySelector("span"); return s && s.textContent.trim() === "Teamleiter"; });
            label.querySelector("input[type=checkbox]").click();
          });
          await o.attendre(1200);
        }
        const etatRegrant = await lireCaseTeamleiterBestaetigung(page);
        bilan.droit_regrant = etatRegrant;
        o.ok(etatRegrant.checked === true, `droit « bestaetigung » Teamleiter RE-ACCORDE (checked=${etatRegrant.checked})`);
      }
    } catch (e) { bilan.regrant_exception = String(e && e.stack || e).slice(0, 400); }

    // ---- 8) Teamleiter a nouveau : applique reellement.
    let verlaufTexte = null;
    try {
      const rt2 = await profilWechseln(page, o, "Teamleiter");
      bilan.role_teamleiter_2 = rt2;
      if (rt2.ok) {
        const navA2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navA2.ok) {
          await o.attendre(1800);
          const clicUmsetzenOk = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            if (!it) return { ok: false, motif: "carte introuvable" };
            const btn = [...it.querySelectorAll("button")].find((b) => /Tausch jetzt im Plan eintragen/i.test(b.innerText || ""));
            if (!btn) return { ok: false, motif: "bouton absent (deja umgesetzt ?)", texteCarte: (it.innerText || "").slice(0, 300) };
            if (btn.disabled) return { ok: false, disabled: true };
            btn.click(); return { ok: true };
          }, "P-KETTE-S38-KONF2-V3");
          bilan.clic_umsetzen_ok = clicUmsetzenOk;
          await o.attendre(2000);
          toastAccepte = (await corps(page)).slice(-500);
          bilan.toast_apres_acceptation = toastAccepte;
          const carteFinale = await page.evaluate((marqueur) => {
            const items = [...document.querySelectorAll(".kf-item")];
            const it = items.find((x) => (x.innerText || "").includes(marqueur));
            return it ? (it.innerText || "").replace(/\s+/g, " ").slice(0, 400) : null;
          }, "P-KETTE-S38-KONF2-V3");
          bilan.carte_finale = carteFinale;
          o.ok(/Tausch im Plan eingetragen/i.test(toastAccepte || "") || /umgesetzt/i.test(carteFinale || ""),
            `application REELLE reussie apres octroi du droit (toast/etat : ${JSON.stringify({ toastAccepte: (toastAccepte || "").slice(-200), carteFinale })})`);
        }
      }
    } catch (e) { bilan.umsetzen_exception = String(e && e.stack || e).slice(0, 500); }

    // ---- 9) Verlauf + Bestätigungen : l'acteur nomme, jamais le salarie.
    try {
      await profilWechseln(page, o, "Administrator");
      const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      if (navV.ok) {
        await o.attendre(2000);
        const c = await corps(page);
        const i = c.search(/bestaetigt|best[äa]tigt/i);
        verlaufTexte = i >= 0 ? c.slice(Math.max(0, i - 150), i + 350) : c.slice(0, 400);
        bilan.verlauf_lu = verlaufTexte;
        const akteurEstA = new RegExp(A_NOM.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(verlaufTexte);
        const akteurEstB = new RegExp(B_NOM.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(verlaufTexte);
        bilan.verlauf_cite_A = akteurEstA;
        bilan.verlauf_cite_B = akteurEstB;
        o.mesure("s38v2_verlauf_extrait", verlaufTexte);
      }
      const navB = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
      if (navB.ok) {
        await o.attendre(1800);
        const c2 = await corps(page);
        const i2 = c2.indexOf(B_NOM);
        bilan.bestaetigungen_ligne_B = i2 >= 0 ? c2.slice(i2, i2 + 200) : "absent du board (deja bestaetigt — hors Unbestaetigt)";
      }
    } catch (e) { bilan.verlauf_exception = String(e && e.stack || e).slice(0, 400); }

    o.mesure("s38v2_bilan", bilan);
  },
};

function lireCaseTeamleiterBestaetigung(page) {
  return page.evaluate(() => {
    const rows = [...document.querySelectorAll("table.tbl tr")];
    const row = rows.find((r) => { const b = r.querySelector("td b"); return b && /Bestätigung/i.test(b.textContent || ""); });
    if (!row) return { trouve: false };
    const label = [...row.querySelectorAll("label")].find((l) => { const s = l.querySelector("span"); return s && s.textContent.trim() === "Teamleiter"; });
    const cb = label ? label.querySelector("input[type=checkbox]") : null;
    return { trouve: true, checked: cb ? cb.checked : null };
  });
}

async function creerEtResetSeul(page, o, email, nomAffiche) {
  const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
  if (!navS.ok) return { ok: false, phase: "nav", navS };
  await o.attendre(1800);
  // "Zugaenge" (Einladen/Reset) est un ONGLET DANS Stammdaten, jamais une
  // entree de menu a part (absente du menu — mesure ce lauf) : on le clique
  // s'il existe, sans echouer s'il est deja actif (autre libelle d'onglet).
  await klickText(page, "Zugänge");
  await o.attendre(1200);
  // La ligne SAUVEGARDEE ne porte plus forcement un <input type=email> (mode
  // lecture apres rechargement) : on cherche par TEXTE de ligne (nom ou
  // e-mail), sur TOUTES les correspondances (un nom peut etre duplique —
  // "MEHRERE MITARBEITER MIT DIESEM NAMEN" deja lu au recon), et on clique
  // le premier bouton Reset trouve parmi elles.
  // La page Stammdaten porte PLUSIEURS <table class="tbl"> (identite,
  // Lohnsaetze, Schreibrechte, ...) — un nom seul matche aussi une ligne de
  // reglages de paie ("kein Vertrag", "Geringfügig 36 h") SANS bouton Reset.
  // On scope donc D'ABORD a la table qui porte reellement "Einladen"/"Reset".
  // Diagnostic LARGE (toute ligne du document, pas seulement table.tbl) —
  // un compte deja actif ("Eingel.") peut porter un verbe different de
  // "Reset" (le commentaire de la sonde voisine le nommait deja comme
  // hypothese : "le compte n'est peut-etre pas encore Eingel.").
  const diag = await page.evaluate((email2, nom2) => {
    const rows = [...document.querySelectorAll("tr")]
      .filter((r) => (r.textContent || "").includes(email2) || (nom2 && (r.textContent || "").includes(nom2)));
    return { nRowsTrouvees: rows.length,
      rows: rows.map((r) => ({ texte: (r.innerText || "").replace(/\s+/g, " ").slice(0, 260),
        boutons: [...r.querySelectorAll("button")].map((b) => ({ t: (b.innerText || "").trim(), title: b.title || null, disabled: !!b.disabled })) })) };
  }, email, nomAffiche || "");
  const resetClic = await page.evaluate((email2, nom2) => {
    const rows = [...document.querySelectorAll("tr")]
      .filter((r) => (r.textContent || "").includes(email2) || (nom2 && (r.textContent || "").includes(nom2)));
    for (const row of rows) {
      const btn = [...row.querySelectorAll("button")].find((b) =>
        /Reset|zur[üu]cksetzen|Passwort/i.test(b.innerText || "") || /Reset|zur[üu]cksetzen|Passwort/i.test(b.title || ""));
      if (btn && !btn.disabled) { btn.click(); return { ok: true, surLigne: (row.innerText || "").slice(0, 150), boutonTexte: btn.innerText || btn.title }; }
    }
    return { ok: false, indice: "aucune ligne (parmi " + rows.length + ") ne porte de bouton Reset/Passwort actif" };
  }, email, nomAffiche || "");
  if (!resetClic.ok) return { ok: false, phase: "reset-clic", resetClic, diag };
  await o.attendre(1200);
  await klickModalOk(page);
  await o.attendre(1500);
  const geheim = await page.evaluate(() => { const inp = document.querySelector(".frage-geheim input.inp"); return inp ? inp.value : null; });
  await klickModalOk(page);
  await o.attendre(1000);
  return { ok: !!geheim, pw: geheim, diag };
}
