// ============================================================
//  05.09.2026 (soir) — S29/S30/S31 · CONFIRMATION KONF2, voie5.
//
//  ORDRE DE LE PROPRIÉTAIRE (19h50) : ne PAS rejouer les scenarios, confirmer
//  SEULEMENT les lignes repariert[] des .fix.json a l'ecran. Cette sonde
//  construit, pour chaque ligne, la situation MINIMALE qui la declenche.
//
//  S31 (droit retire pendant une session vivante — App.jsx rechteSpur) :
//  bascule le domaine "Fuhrpark" hors standard (retire le role "fuhrpark"),
//  lit la cloche du profil Fuhrpark, PUIS REND LE STANDARD via le bouton
//  dedie de l'ecran (jamais un retoggle manuel — le bouton "Standard" est
//  la porte que la maison offre pour ce geste). Domaine choisi pour son
//  faible trafic (jamais "plan", en usage actif par l'Einsatzleitung).
//
//  S29/S30 (Anträge — Tausch qui entfallen, Vorschuss) exigent un
//  Mitarbeiter connectable : aucun Antrag ne se depose autrement que par
//  le portail du Mitarbeiter lui-meme (aucune porte Dispo ne cree
//  d'Antrag en son nom, verifie par grep). Le seul temoin partage
//  (p-rolle-mitarbeiter) n'a pas de fiche liee et est PARTAGE par les 14
//  voies cette nuit — collision. On seme donc un temoin DEDIE,
//  P-KETTE-MA2-V5, par l'ecran (Stammdaten > + Mitarbeiter > Einladen >
//  Passwort zuruecksetzen), jamais par API.
//
//  ── 05.09.2026 (soir), LE CORRECTEUR DE S29 AJOUTE CE MOT, ET RIEN
//  D'AUTRE : cette sonde reste le proces-verbal de ce qui a ete joue, on
//  ne la reecrit pas. Le ROUGE de S29(2) est un FAUX ROUGE D'INSTRUMENT,
//  et TROIS causes le portent — une seule avait ete vue :
//   (a) le second homme n'est pas requis. Un Tausch « — egal — » nait
//       `beantragt` (repository.js l.311), un etat OUVERT, et la cascade
//       prend TOUTES les ouvertes : le compte `p-rolle-mitarbeiter`
//       suffisait, et une fiche portant SON e-mail le relie
//       (`maStartZiel`, lib/profil-laden.js l.128 — par mitarbeiter_id OU
//       par e-mail) sans jamais appeler admin-accounts ;
//   (b) l.380-392 : le <select> « Welche Schicht » n'est JAMAIS touche.
//       L'Antrag part donc avec `schichtRef: null`
//       (MaSonstigeAntraege.jsx l.176) et AUCUN storno ne peut le faire
//       tomber. Meme avec un compte, ce lauf aurait lu « pas d'entfallen »
//       et accuse le code ;
//   (c) l.285 : le Kasten est seme TROIS SEMAINES plus loin, alors que
//       l'ecran d'Antrag du Mitarbeiter ne connait QUE la semaine
//       d'aujourd'hui (App.jsx l.13432, `weekIndexForDate`).
//  La route corrigee vit dans `s29-kaskade-konf2-nachmessung.schirm.mjs`.
//  Le banc qui la tient : src/modules/antraege/__tests__/
//  agenten-konf2-S29-der-tausch-den-die-sonde-nie-anlegte.test.js.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 150));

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
    const boite = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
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

// Clique le dernier bouton de la boite `.m-actions` ouverte — le geste
// « OK / Speichern / Ja, zuruecksetzen » quel que soit son libelle exact
// (Bestaetigen.jsx : Abbrechen est TOUJOURS le premier bouton quand deux
// existent, jamais le second).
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

export const probe = {
  nom: "s29-30-31-konf2-voie5",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/{29,30,31}.fix.json — lignes repariert[] uniquement, voie5",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session du couloir arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    //  S31 — App.jsx rechteSpur : cloche au profil dont le droit change.
    //  Domaine « Fuhrpark », role « fuhrpark » — faible trafic, un temoin
    //  de role dedie existe deja (p-rolle-fuhrpark).
    // ============================================================
    try {
      const navS31 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS31.ok, `S31 — ecran « VERWALTUNG > Stammdaten » atteint${navS31.ok ? "" : ` — ${navS31.grund}`}`);
      if (navS31.ok) {
        await o.attendre(1800);
        const lireLigneFuhrpark = () => page.evaluate(() => {
          const rows = [...document.querySelectorAll("table.tbl tr")];
          const row = rows.find((r) => { const b = r.querySelector("td b"); return b && b.textContent.trim() === "Fuhrpark"; });
          if (!row) return { trouve: false };
          const label = [...row.querySelectorAll("label")].find((l) => { const s = l.querySelector("span"); return s && s.textContent.trim() === "Fuhrpark"; });
          const cb = label ? label.querySelector("input[type=checkbox]") : null;
          const standardBtn = [...row.querySelectorAll("button")].find((b) => /Standard/i.test(b.innerText || ""));
          return { trouve: true, checkboxTrouvee: !!cb, checked: cb ? cb.checked : null, standardPresent: !!standardBtn, rowTexte: (row.innerText || "").replace(/\s+/g, " ").slice(0, 220) };
        });
        const avant = await lireLigneFuhrpark();
        o.mesure("s31_fuhrpark_avant", avant);

        if (avant.trouve && avant.checkboxTrouvee && avant.checked === true) {
          const toggled = await page.evaluate(() => {
            const rows = [...document.querySelectorAll("table.tbl tr")];
            const row = rows.find((r) => { const b = r.querySelector("td b"); return b && b.textContent.trim() === "Fuhrpark"; });
            const label = [...row.querySelectorAll("label")].find((l) => { const s = l.querySelector("span"); return s && s.textContent.trim() === "Fuhrpark"; });
            const cb = label.querySelector("input[type=checkbox]");
            cb.click();
            return true;
          });
          o.mesure("s31_fuhrpark_toggle_off_clic", toggled);
          await o.attendre(1500);
          const apres = await lireLigneFuhrpark();
          o.mesure("s31_fuhrpark_apres_toggle", apres);
          o.ok(apres.trouve && apres.checked === false && apres.standardPresent === true,
            `S31 — la case « Fuhrpark » du domaine Fuhrpark se decoche et fait apparaitre le bouton « Standard »`
            + ` (checked=${apres.checked}, standardPresent=${apres.standardPresent})`);
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s31-01-fuhrpark-override.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

          // ---- Bascule sur le profil Fuhrpark, lit la cloche.
          const rf = await profilWechseln(page, o, "Fuhrpark");
          o.mesure("s31_profil_fuhrpark_bascule", rf);
          if (rf.ok) {
            await o.attendre(1500);
            const bellClic = await page.evaluate(() => { const b = document.querySelector(".nbell"); if (!b) return false; b.click(); return true; });
            o.mesure("s31_bell_clic", bellClic);
            await o.attendre(1200);
            const panelTxt = await page.evaluate(() => { const p = document.querySelector(".nbell-panel"); return p ? (p.innerText || "").replace(/\s+/g, " ").slice(0, 700) : null; });
            o.mesure("s31_fuhrpark_glocke_texte", panelTxt);
            o.ok(!!panelTxt && /schreibrecht|recht/i.test(panelTxt || ""), `S31 — la cloche du profil Fuhrpark porte un message de droit modifie${panelTxt ? "" : " — panneau absent ou vide"}`
              + (panelTxt ? ` (lu : « ${panelTxt.slice(0, 160)} »)` : ""));
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s31-02-fuhrpark-glocke.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }

          // ---- Retour Administrator, revert par le bouton « Standard ».
          const rAdmin = await profilWechseln(page, o, "Administrator");
          o.mesure("s31_retour_administrator", rAdmin);
          const navS31b = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          if (navS31b.ok) {
            await o.attendre(1800);
            const revertClic = await page.evaluate(() => {
              const rows = [...document.querySelectorAll("table.tbl tr")];
              const row = rows.find((r) => { const b = r.querySelector("td b"); return b && b.textContent.trim() === "Fuhrpark"; });
              const btn = row && [...row.querySelectorAll("button")].find((b) => /Standard/i.test(b.innerText || ""));
              if (!btn) return { ok: false };
              btn.click(); return { ok: true };
            });
            o.mesure("s31_revert_standard_clic", revertClic);
            await o.attendre(1500);
            const finalState = await lireLigneFuhrpark();
            o.mesure("s31_fuhrpark_final", finalState);
            o.ok(finalState.trouve && finalState.checked === true && finalState.standardPresent === false,
              `S31 — le domaine Fuhrpark est revenu au standard apres « Standard » (checked=${finalState.checked}, standardPresent=${finalState.standardPresent})`);
          } else {
            o.mesure("s31_revert_echec_navigation", navS31b);
          }
        } else {
          o.mesure("s31_precondition_absente", avant);
        }
      }
    } catch (e) {
      o.mesure("s31_exception", String(e && e.stack || e).slice(0, 500));
      o.ok(false, `S31 — exception pendant la phase : ${String(e).slice(0, 200)}`);
    }

    // ============================================================
    //  TEMOIN P-KETTE-MA2-V5 — Stammdaten > + Mitarbeiter > Einladen >
    //  Passwort zuruecksetzen. Sert S29 (Tausch) et S30 (Vorschuss).
    // ============================================================
    const TEMOIN_NOM = "P-KETTE-MA2-V5";
    const TEMOIN_EMAIL = "p-kette-ma2-v5@josan-test.invalid";
    let temoinPw = null;
    try {
      await profilWechseln(page, o, "Administrator");
      const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      o.ok(navS.ok, `Temoin — ecran « VERWALTUNG > Stammdaten » atteint${navS.ok ? "" : ` — ${navS.grund}`}`);
      if (navS.ok) {
        await o.attendre(1800);
        // Une ligne "Neuer Mitarbeiter" vide peut deja trainer d'un essai
        // precedent (K-2931) : on ne double pas la ligne, on la reprend.
        const ligneDejaLa = await page.evaluate(() => [...document.querySelectorAll("input")].some((e) => e.value === "Neuer Mitarbeiter"));
        o.mesure("temoin_ligne_deja_presente", ligneDejaLa);
        const addClic = ligneDejaLa ? true : await klickText(page, "+ Mitarbeiter");
        o.mesure("temoin_add_clic", addClic);
        await o.attendre(1200);
        if (addClic) {
          // K-2931 : la ligne neuve se trouve par sa VALEUR PAR DEFAUT
          // (neuerMitarbeiterMitSpur -> name:"Neuer Mitarbeiter"), jamais par
          // "derniere ligne de table.tbl" — la page Stammdaten porte plusieurs
          // tables .tbl (Schreibrechte, PSA, LohnSaetze...) et « la derniere
          // ligne » visait la mauvaise table au premier essai (hasName:false).
          const rempli = await page.evaluate((nom, email) => {
            const nameInp = [...document.querySelectorAll("input")].find((e) => e.value === "Neuer Mitarbeiter");
            if (!nameInp) return { ok: false, hasName: false, hasEmail: false, indice: "aucun input value=Neuer Mitarbeiter" };
            const row = nameInp.closest("tr");
            const emailInp = row ? row.querySelector('input[type=email]') : null;
            if (!emailInp) return { ok: false, hasName: true, hasEmail: false };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(nameInp, nom); nameInp.dispatchEvent(new Event("input", { bubbles: true }));
            setter.call(emailInp, email); emailInp.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true };
          }, TEMOIN_NOM, TEMOIN_EMAIL);
          o.mesure("temoin_champs_remplis", rempli);
          await o.attendre(1000);
          if (rempli.ok) {
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s2930-01-temoin-fiche.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            const inviteClic = await page.evaluate((email) => {
              const emailInp = [...document.querySelectorAll("input[type=email]")].find((e) => e.value === email);
              const row = emailInp && emailInp.closest("tr");
              if (!row) return { ok: false, indice: "ligne du temoin introuvable par e-mail" };
              const btn = [...row.querySelectorAll("button")].find((b) => /Einladen/i.test(b.innerText || ""));
              if (!btn || btn.disabled) return { ok: false, disabled: btn ? btn.disabled : null, present: !!btn };
              btn.click(); return { ok: true };
            }, TEMOIN_EMAIL);
            o.mesure("temoin_invite_clic", inviteClic);
            await o.attendre(3000);
            if (inviteClic.ok) {
              await o.attendre(1500);
              const resetClic = await page.evaluate((email) => {
                const emailInp = [...document.querySelectorAll("input[type=email]")].find((e) => e.value === email);
                const row = emailInp && emailInp.closest("tr");
                if (!row) return { ok: false, indice: "ligne du temoin introuvable par e-mail" };
                const btn = [...row.querySelectorAll("button")].find((b) => /Reset/i.test(b.innerText || ""));
                if (!btn) return { ok: false, indice: "bouton Reset absent — le compte n'est peut-etre pas encore Eingel." };
                btn.click(); return { ok: true };
              }, TEMOIN_EMAIL);
              o.mesure("temoin_reset_clic", resetClic);
              await o.attendre(1200);
              if (resetClic.ok) {
                const confirmReset = await klickModalOk(page);
                o.mesure("temoin_reset_confirm", confirmReset);
                await o.attendre(1500);
                const geheim = await page.evaluate(() => {
                  const inp = document.querySelector(".frage-geheim input.inp");
                  return inp ? inp.value : null;
                });
                temoinPw = geheim;
                o.mesure("temoin_mot_de_passe_lu", !!geheim);
                o.ok(!!geheim, `Temoin — un mot de passe temporaire est affiche a l'ecran apres « Passwort zuruecksetzen »${geheim ? "" : " — ABSENT"}`);
                try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s2930-02-temoin-motdepasse.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
                await klickModalOk(page);
                await o.attendre(1000);
              }
            }
          }
        }
      }
    } catch (e) {
      o.mesure("temoin_exception", String(e && e.stack || e).slice(0, 500));
      o.ok(false, `Temoin — exception pendant la creation : ${String(e).slice(0, 200)}`);
    }
    o.mesure("temoin_bilan", { nom: TEMOIN_NOM, email: TEMOIN_EMAIL, motDePasseLu: !!temoinPw });

    // ============================================================
    //  KASTEN TEMOIN — Wochenplan, une case P-KETTE-MA2-V5 sur un jour
    //  d'une semaine future (hors des semaines des 66 reels).
    // ============================================================
    let kastenOk = false;
    try {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `Kasten — ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(2000);
        // Avance de quelques semaines pour rester loin de toute semaine active des 66 reels.
        for (let i = 0; i < 3; i++) { await klickText(page, "❯") || await klickText(page, "›") || await klickText(page, "Nächste"); await o.attendre(700); }
        const slots = await page.evaluate(() => [...document.querySelectorAll(".wm-slot")].map((e, i) => ({ i, texte: (e.innerText || "").trim(), rendu: e.getClientRects().length > 0 })).filter((x) => x.rendu));
        o.mesure("kasten_slots_disponibles", slots.slice(0, 10));
        const cible = await page.evaluate(() => {
          const els = [...document.querySelectorAll(".wm-slot")].filter((e) => e.getClientRects().length > 0);
          if (!els[0]) return false;
          els[0].scrollIntoView({ block: "center" }); els[0].click(); return true;
        });
        o.mesure("kasten_slot_clic", cible);
        await o.attendre(2000);
        if (cible) {
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s2930-03-kasten-ouvert.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          const champsOuverts = await page.evaluate(() => ({
            inputs: [...document.querySelectorAll("input")].map((e) => ({ ph: e.placeholder || "", al: e.getAttribute("aria-label") || "", type: e.type, val: (e.value || "").slice(0, 30) })).filter((x) => x.ph || x.al).slice(0, 30),
            boutons: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 60),
          }));
          o.mesure("kasten_champs_ouverts", champsOuverts);
          // Titre du Kasten — K-2931 : le PREMIER champ texte visible etait la
          // barre de recherche globale (« Suchen — Baustelle... »), pas le
          // titre du Kasten ouvert. On vise le placeholder exact.
          const titreOk = await page.evaluate((nom) => {
            const cand = [...document.querySelectorAll("input")].find((e) => (e.placeholder || "").startsWith("Baustellen-Name"));
            if (!cand) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(cand, nom); cand.dispatchEvent(new Event("input", { bubbles: true }));
            cand.dispatchEvent(new Event("blur", { bubbles: true }));
            return true;
          }, TEMOIN_NOM);
          o.mesure("kasten_titre_pose", titreOk);
          await o.attendre(800);
          const addMaClic = await klickText(page, "+ Mitarbeiter") || await klickText(page, "Mitarbeiter");
          o.mesure("kasten_add_mitarbeiter_clic", addMaClic);
          await o.attendre(1200);
          if (addMaClic) {
            const nomPose = await page.evaluate((nom) => {
              const zones = [...document.querySelectorAll("input, [contenteditable], select")].filter((e) => e.offsetParent);
              const cand = zones.reverse().find((e) => e.tagName === "INPUT" && (e.type === "text" || !e.type));
              if (!cand) return { ok: false };
              if (cand.tagName === "INPUT") {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
                setter.call(cand, nom); cand.dispatchEvent(new Event("input", { bubbles: true }));
              }
              return { ok: true, tag: cand.tagName };
            }, TEMOIN_NOM);
            o.mesure("kasten_ma_nom_pose", nomPose);
            await o.attendre(1000);
            // Option de la liste (autocomplete) si elle apparait — sinon le texte libre reste.
            await klickText(page, TEMOIN_NOM);
            await o.attendre(800);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s2930-04-kasten-ma-pose.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            const corpsApres = await corpsLire(page);
            kastenOk = corpsApres.includes(TEMOIN_NOM);
            o.mesure("kasten_contient_temoin", kastenOk);
            // Ferme le panneau (✕) pour forcer le retour a la grille, ou la
            // carte .wm-card doit desormais porter le nom dans son equipe.
            await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "✕"); if (b) b.click(); });
            await o.attendre(1200);
            const carteApresFermeture = await page.evaluate((nom) => {
              const cartes = [...document.querySelectorAll(".wm-card")];
              const c = cartes.find((e) => (e.innerText || "").includes(nom));
              return { nbCartes: cartes.length, trouvee: !!c, texteCarte: c ? (c.innerText || "").replace(/\s+/g, " ").slice(0, 200) : null };
            }, TEMOIN_NOM);
            o.mesure("kasten_carte_apres_fermeture", carteApresFermeture);
          }
        }
      }
    } catch (e) {
      o.mesure("kasten_exception", String(e && e.stack || e).slice(0, 500));
    }
    o.mesure("kasten_bilan", { pose: kastenOk });

    // ============================================================
    //  COTE TEMOIN — connexion, Schicht-Tausch (S29) + Vorschuss (S30).
    // ============================================================
    let tauschStatut = null, vorschussPose = false;
    if (temoinPw) {
      try {
        await abmelden(page, o);
        const login = await anmeldenAls(page, o, TEMOIN_EMAIL, temoinPw);
        o.mesure("temoin_login", login);
        o.ok(login.ok, `Temoin — connexion ${TEMOIN_EMAIL} aboutit${login.ok ? "" : ` — ${JSON.stringify(login.etat || login.grund)}`}`);
        if (login.ok) {
          await o.attendre(1500);
          const corpsInit = await corpsLire(page);
          o.mesure("temoin_ecran_initial", corpsInit.slice(0, 300));
          try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s2930-05-temoin-portail.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }

          const navAntr = await klickText(page, "Anträge");
          o.mesure("temoin_nav_antraege", navAntr);
          await o.attendre(1500);

          // ---- Schicht-Tausch (S29).
          const clicTausch = await klickText(page, "Schicht-Tausch") || await klickText(page, "Tausch");
          o.mesure("temoin_clic_tausch", clicTausch);
          if (clicTausch) {
            await o.attendre(1200);
            const grundChamp = await page.$("textarea");
            if (grundChamp) await grundChamp.type("P-KETTE-MA2-V5 — confirmation KONF2 voie5, ligne repariert S29(2)", { delay: 5 });
            const envoye = await klickText(page, "Antrag senden") || await klickText(page, "Senden");
            o.mesure("s29_tausch_envoye", envoye);
            await o.attendre(2000);
            const corpsApres = await corpsLire(page);
            o.mesure("s29_tausch_corps_apres", corpsApres.slice(0, 500));
            tauschStatut = (corpsApres.match(/beantragt|pr[üu]fung|kollege/i) || [])[0] || null;
            o.mesure("s29_tausch_statut_lu", tauschStatut);
          }

          // ---- Vorschuss (S30).
          await klickText(page, "Zurück");
          await o.attendre(800);
          await klickText(page, "Anträge");
          await o.attendre(1000);
          const clicVorschuss = await klickText(page, "Vorschuss");
          o.mesure("temoin_clic_vorschuss", clicVorschuss);
          if (clicVorschuss) {
            await o.attendre(1200);
            const betragChamp = await page.$("input[inputmode=decimal], input[type=number]");
            if (betragChamp) {
              await betragChamp.type("300", { delay: 20 });
              const grundChamp2 = await page.$("textarea");
              if (grundChamp2) await grundChamp2.type("P-KETTE-MA2-V5 — Miete (confirmation KONF2 voie5, S30)", { delay: 5 });
              const envoye2 = await klickText(page, "Antrag senden") || await klickText(page, "Senden");
              o.mesure("s30_vorschuss_envoye", envoye2);
              await o.attendre(2000);
              const corpsApres2 = await corpsLire(page);
              o.mesure("s30_vorschuss_corps_apres", corpsApres2.slice(0, 400));
              vorschussPose = /300/.test(corpsApres2);
              o.ok(vorschussPose, `S30 — le Vorschuss de 300 EUR apparait apres envoi${vorschussPose ? "" : " — ABSENT"}`);
            } else {
              o.mesure("s30_champ_betrag_absent", true);
            }
          }
        }
      } catch (e) {
        o.mesure("temoin_flux_exception", String(e && e.stack || e).slice(0, 500));
      }
    } else {
      o.mesure("temoin_flux_saute", "aucun mot de passe temoin lu — la creation du temoin a echoue plus haut");
    }

    // ============================================================
    //  RETOUR ADMINISTRATOR (via re-login) — S29(1)/(2) : storno sans
    //  puis avec Grund ; S30(1) : garde de role sur l'Abzug.
    // ============================================================
    try {
      await abmelden(page, o);
      await o.attendre(1000);
      // Le coffre DPAPI n'est utilisable qu'au premier chargement (fenetre
      // reelle) : apres un Abmelden explicite, on retente la meme fenetre —
      // si la reconnexion automatique ne revient pas, le motif est nomme.
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(1500);
      const retourMaison = await aufDerMaison(page, o, 15);
      o.mesure("retour_administrator_maison", retourMaison);
      if (retourMaison.ok) {
        o.ok(await assurerAdministrator(page, o), "retour — le role Administrator est actif");

        if (kastenOk) {
          // ---- Chefin : storno SANS Grund puis AVEC Grund.
          const rc = await profilWechseln(page, o, "Geschäftsführung");
          o.mesure("s29_profil_chefin", rc);
          if (rc.ok) {
            const navWp2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
            if (navWp2.ok) {
              await o.attendre(2000);
              for (let i = 0; i < 3; i++) { await klickText(page, "❯") || await klickText(page, "›") || await klickText(page, "Nächste"); await o.attendre(700); }
              const ouvert = await page.evaluate((nom) => {
                const cartes = [...document.querySelectorAll(".wm-card")];
                const c = cartes.find((e) => (e.innerText || "").includes(nom));
                if (!c) return { ok: false, nbCartes: cartes.length };
                c.scrollIntoView({ block: "center" }); c.click(); return { ok: true };
              }, TEMOIN_NOM);
              o.mesure("s29_kasten_reouvert", ouvert);
              await o.attendre(1500);
              // Statut -> Storniert (select le plus probable dans la zone du jour).
              const statutMis = await page.evaluate(() => {
                for (const s of document.querySelectorAll("select")) {
                  const opt = [...s.options].find((o2) => /storniert/i.test(o2.textContent || ""));
                  if (opt) { s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true, via: "select" }; }
                }
                return { ok: false };
              });
              o.mesure("s29_statut_storniert_pose", statutMis);
              await o.attendre(1500);
              const boiteGrund = await page.evaluate(() => !!document.querySelector(".modal-bg [role=dialog], .modal-bg"));
              o.mesure("s29_boite_grund_ouverte", boiteGrund);
              if (boiteGrund) {
                const labelLu = await page.evaluate(() => { const l = document.querySelector(".frage-lbl"); return l ? l.innerText.trim() : null; });
                o.mesure("s29_grund_label_lu", labelLu);
                o.ok(!!labelLu && /Grund.*Pflicht/i.test(labelLu), `S29(1) — le label du champ motif lit « Grund (Pflicht) »${labelLu ? ` (lu : « ${labelLu} »)` : " — ABSENT"}`);
                // Essai OK a VIDE — doit rester refuse.
                const essaiVide = await klickModalOk(page);
                o.mesure("s29_ok_essai_vide", essaiVide);
                o.ok(essaiVide.disabled === true, `S29(1) — le bouton OK reste desarme sans texte de motif${essaiVide.disabled ? "" : " — IL S'EST ARME SANS TEXTE"}`);
                try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29-01-grund-pflicht-vide.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
                // Remplit le motif, confirme.
                const ta = await page.$(".frage-voll, textarea.inp");
                if (ta) await ta.type("Kundenabsage Fwd — confirmation KONF2 voie5", { delay: 5 });
                await o.attendre(500);
                const okAvecTexte = await klickModalOk(page);
                o.mesure("s29_ok_avec_texte", okAvecTexte);
                await o.attendre(2000);
                try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29-02-storniert-avec-grund.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
              }
            }
          }

          // ---- Anträge : entfallen + motif + badge (S29 (2)).
          const rAdmin2 = await profilWechseln(page, o, "Administrator");
          o.mesure("s29_retour_admin_pour_lecture", rAdmin2);
          const navA = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
          o.ok(navA.ok, `S29(2) — ecran « Anträge » atteint${navA.ok ? "" : ` — ${navA.grund}`}`);
          if (navA.ok) {
            await o.attendre(2000);
            const corpsA = await corpsLire(page);
            o.mesure("s29_antraege_corps_final", corpsA.slice(0, 900));
            const entfallenLu = /entfallen/i.test(corpsA) && corpsA.includes(TEMOIN_NOM);
            o.ok(entfallenLu, `S29(2) — la ligne du temoin porte le statut « entfallen »${entfallenLu ? "" : " — NON LU"}`);
            const motifLu = /Kundenabsage Fwd/i.test(corpsA);
            o.ok(motifLu, `S29(2) — le motif de la Chefin est visible sur la ligne entfallen${motifLu ? "" : " — ABSENT"}`);
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s29-03-antrag-entfallen.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }
          const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
          o.ok(navV.ok, `S29(2) — ecran « Verlauf » atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
          if (navV.ok) {
            await o.attendre(2000);
            const corpsV = await corpsLire(page);
            o.mesure("s29_verlauf_corps", corpsV.slice(0, 900));
            const traceStorno = corpsV.includes(TEMOIN_NOM) && /storniert|entfallen/i.test(corpsV);
            o.ok(traceStorno, `S29(2) — le Verlauf porte une trace du storno/entfallen pour le temoin${traceStorno ? "" : " — NON LUE"}`);
          }
        } else {
          o.mesure("s29_kasten_indisponible", "le Kasten temoin n'a pas ete confirme pose plus haut — S29(1)/(2) non joues au geste");
        }

        // ---- S30(1) : garde de role sur l'Abzug — einsatzleiter refuse, lohn passe.
        if (vorschussPose) {
          const navLohnEl = await (async () => {
            const r = await profilWechseln(page, o, "Einsatzleitung");
            o.mesure("s30_profil_einsatzleiter", r);
            if (!r.ok) return { ok: false };
            return naviZu(page, o, "LOHN", "Lohn-Monat");
          })();
          o.mesure("s30_nav_lohn_el", navLohnEl);
          if (navLohnEl.ok) {
            await o.attendre(2000);
            const corpsEl = await corpsLire(page);
            const boutonsEl = await boutonsLire(page);
            const boutonAbziehenEl = boutonsEl.find((b) => /abgezogen|abziehen/i.test(b));
            o.mesure("s30_el_bouton_abziehen", boutonAbziehenEl || null);
            o.ok(!boutonAbziehenEl, `S30(1) — le bouton de coupe du Vorschuss n'est pas offert au profil Einsatzleitung${boutonAbziehenEl ? " — PRESENT" : ""}`);
            o.mesure("s30_el_corps", corpsEl.includes(TEMOIN_NOM) ? "temoin visible" : "temoin absent de ce mois");
            try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30-01-einsatzleiter-lohn.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
          }

          const rL = await profilWechseln(page, o, "Lohnbuchhaltung");
          o.mesure("s30_profil_lohn", rL);
          if (rL.ok) {
            const navLohn = await naviZu(page, o, "LOHN", "Lohn-Monat");
            o.ok(navLohn.ok, `S30(1) — ecran « LOHN > Lohn-Monat » atteint (Lohnbuchhaltung)${navLohn.ok ? "" : ` — ${navLohn.grund}`}`);
            if (navLohn.ok) {
              await o.attendre(2000);
              const boutonsLohn = await boutonsLire(page);
              const boutonAbziehenLohn = boutonsLohn.find((b) => /abgezogen|abziehen/i.test(b));
              o.mesure("s30_lohn_bouton_abziehen", boutonAbziehenLohn || null);
              o.mesure("s30_lohn_corps", (await corpsLire(page)).slice(0, 700));
              try { await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/s30-02-lohnbuchhaltung-lohn.jpeg", type: "jpeg", quality: 70 }); } catch { /* pas bloquant */ }
            }
          }
        } else {
          o.mesure("s30_vorschuss_indisponible", "le Vorschuss temoin n'a pas ete confirme depose — S30(1) non joue au geste");
        }
      }
    } catch (e) {
      o.mesure("retour_administrator_exception", String(e && e.stack || e).slice(0, 500));
      o.ok(false, `Retour Administrator — exception : ${String(e).slice(0, 200)}`);
    }

    o.mesure("bilan_final", { kastenOk, tauschStatut, vorschussPose, temoinPwLu: !!temoinPw });
  },
};
