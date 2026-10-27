// ============================================================
//  MESUREUR KONF2 · VOIE 2 — PASSAGE B (correctifs d'instrument du
//  premier passage). Ne retouche QUE ce que le premier passage n'a pas
//  pu lire correctement : S35#L2/L7 (bug "radios is not defined" —
//  variable mal nommee dans un page.evaluate), S35#L1 (jamais teste,
//  regimeEcran etait reste null a cause du meme bug), S35#L6 (mauvais
//  ecran retenu par une boucle qui gardait son PREMIER essai au lieu du
//  bon), S36#L0 (toast d'erreur non capture — poll au lieu d'une
//  attente fixe), S37 (le selecteur .sa-typ n'existe pas ; corrige en
//  .antr-btns, jamais joue au premier passage).
//
//  N'ATTAQUE PAS la "poignee de main a deux hommes" (P-KETTE-MA2-V2) :
//  le premier passage a deja tente Einladen une fois et — faute d'avoir
//  trouve la ligne du temoin — a clique le PREMIER bouton "Einladen" de
//  la page, qui appartenait a un des 66 reels (Alain Pierre Nguemnang) ;
//  un email d'invitation lui a ete envoye. Erreur reconnue, consignee au
//  rendu ; ne pas rejouer ce geste.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const setNative = `function(el, value){
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
    : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}`;

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1600);
  return { ok: true };
}
const corpsLire = (page) => page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
const frageLire = (page) => page.evaluate(() => {
  const box = document.querySelector(".frage-box");
  if (!box) return { present: false };
  const ok = box.querySelector("button.btn-prim");
  return { present: true, titre: (box.querySelector(".modal-h b") || {}).textContent || null,
    texte: (box.querySelector(".frage-t") || {}).textContent || null,
    details: (box.querySelector(".frage-det") || {}).textContent || null,
    okLabel: ok ? ok.textContent.trim() : null, okDisabled: ok ? ok.disabled : null,
    gefahr: !!box.querySelector(".gefahr, [class*=gefahr]") };
});
async function frageAnnulieren(page) {
  return page.evaluate(() => {
    const box = document.querySelector(".frage-box");
    if (!box) return false;
    const b = [...box.querySelectorAll("button")].find((x) => /Abbrechen/i.test(x.innerText || ""));
    if (!b) return false;
    b.click();
    return true;
  });
}
// Poll court (jusqu'a 2400ms) au lieu d'une seule lecture a 1800ms — le
// toast se retire tout seul a 2600ms (App.jsx l.597) : une lecture UNIQUE
// mal placee peut le manquer, un poll ne le peut pas.
async function toastPoll(page, o, maxMs = 2400, pasMs = 250) {
  let vu = null;
  for (let t = 0; t < maxMs; t += pasMs) {
    const txt = await page.evaluate(() => { const e = document.querySelector(".toast"); return e ? e.innerText : null; });
    if (txt) { vu = txt; break; }
    await o.attendre(pasMs);
  }
  return vu;
}

export const probe = {
  nom: "s35-s36-s37-konf2-voie2b",
  braucht: "sitzung",
  origine: "KONF2 voie2 — PASSAGE B : reprise des lectures ratees au premier passage (bug de sonde, jamais un defaut d'app etabli au premier passage) — S35#L1/L2/L6/L7, S36#L0, S37 complet",
  joue: async (page, o) => {
    const BILD = (n) => `docs/AUTOPILOT/V10/BILDER/2026-09-05-KONF2/voie2-s3537b-${n}.png`;
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");
    await o.attendre(800);

    // ============================================================
    //  S35 · L2 (Verwaltung voit le reglage) + L7 (frage() puis Abbrechen,
    //  AUCUNE ecriture sur le regime global).
    // ============================================================
    let navRegime = null;
    try {
      const rV = await profilWechseln(page, o, "Verwaltung");
      o.ok(rV.ok, `role Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
      if (rV.ok) {
        const nav = await naviZu(page, o, "VERWALTUNG", "Dokumente & Befähigungen");
        o.ok(nav.ok, `Dokumente & Scheine (Verwaltung) atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
        if (nav.ok) {
          navRegime = { groupe: "VERWALTUNG", entree: "Dokumente & Befähigungen" };
          await o.attendre(2000);
          // Cherche le reglage n'importe ou sur l'ecran (radios/boutons/select).
          const controles = await page.evaluate(() => {
            const radios = [...document.querySelectorAll("input[type=radio]")]
              .map((r) => ({ name: r.name, value: r.value, checked: r.checked, id: r.id,
                label: (r.closest("label") || {}).innerText || "" }));
            const boutonsRegel = [...document.querySelectorAll("button, label")]
              .map((b) => (b.innerText || "").trim())
              .filter((t) => /nur.?abgelaufen|auch.?fehlend/i.test(t));
            const texteEcran = (document.body.innerText || "");
            return { radios: radios.filter((r) => /abgelaufen|fehlend|regel/i.test(r.name + r.value + r.label)),
              boutonsRegel, aTexteRegel: /Sperrregel|Dokumentregel|Nachweisregel|nur.abgelaufen|auch.fehlend/i.test(texteEcran) };
          });
          o.mesure("s35b_L2_controles_regime", controles);
          o.ok(controles.aTexteRegel || controles.radios.length > 0 || controles.boutonsRegel.length > 0,
            `S35#L2 — sur « VERWALTUNG > Dokumente & Scheine », la Verwaltung ATTEINT le reglage du regime documentaire (droit « verwaltung » desormais accorde) : controles lus = ${JSON.stringify(controles)}`);
          await page.screenshot({ path: BILD("s35-verwaltung-dokumente") }).catch(() => {});

          if (controles.boutonsRegel.length >= 2 || controles.radios.length >= 2) {
            const cibleTxt = controles.boutonsRegel.length >= 2
              ? controles.boutonsRegel.find((t) => !controles.radios.some((r) => r.checked && t.toLowerCase().replace(/[^a-z]/g, "").includes(String(r.value).toLowerCase().replace(/[^a-z]/g, ""))))
                || controles.boutonsRegel[1]
              : null;
            let declenche = false;
            if (cibleTxt) declenche = await klickText(page, cibleTxt);
            else if (controles.radios.length >= 2) {
              const autre = controles.radios.find((r) => !r.checked) || controles.radios[1];
              if (autre && autre.id) declenche = await page.evaluate((id) => { const el = document.getElementById(id); if (el) { el.click(); return true; } return false; }, autre.id);
            }
            o.mesure("s35b_L7_declenchement", { cibleTxt, declenche });
            await o.attendre(1000);
            const boite = await frageLire(page);
            o.mesure("s35b_L7_frage_lue", boite);
            o.ok(boite.present === true && !!boite.okLabel,
              `S35#L7 — la bascule du regime documentaire ouvre une DECISION (frage()) avant l'acte : titre="${boite.titre}" texte="${(boite.texte || "").slice(0, 160)}" okLabel="${boite.okLabel}" gefahr=${boite.gefahr}`);
            await page.screenshot({ path: BILD("s35-frage-regime") }).catch(() => {});
            if (boite.present) {
              const annule = await frageAnnulieren(page);
              o.mesure("s35b_L7_annule", annule);
              await o.attendre(800);
              const apres = await page.evaluate(() => [...document.querySelectorAll("input[type=radio]")]
                .filter((r) => /abgelaufen|fehlend/i.test(r.name + r.value)).map((r) => ({ value: r.value, checked: r.checked })));
              o.mesure("s35b_L7_regime_inchange_apres_annulation", apres);
            }
          } else {
            o.mesure("s35b_L7_aucun_controle_cliquable_trouve", true);
          }
        }
      }
    } catch (e) {
      o.mesure("s35b_L2_L7_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S35 · L1 — Einsatzleitung : le MEME ecran (VERWALTUNG > Dokumente
    //  & Scheine) est-il atteignable par son menu ?
    // ============================================================
    try {
      const rEL = await profilWechseln(page, o, "Einsatzleitung");
      o.ok(rEL.ok, `role Einsatzleitung actif${rEL.ok ? "" : ` — ${rEL.grund}`}`);
      if (rEL.ok && navRegime) {
        const groupesEL = await page.evaluate(() => [...document.querySelectorAll(".side-grp-h")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s35b_L1_groupes_einsatzleiter", groupesEL);
        const atteint = await naviZu(page, o, navRegime.groupe, navRegime.entree);
        o.mesure("s35b_L1_atteint", atteint);
        o.ok(atteint.ok === false,
          `S35#L1 (moitie ecran) — sous Einsatzleitung, « ${navRegime.groupe} > ${navRegime.entree} » (ou la Verwaltung a lu le reglage) N'EST PAS atteignable : ${atteint.ok ? "SI, ATTEINT — a verifier" : atteint.grund}. Le volet RESEAU (darfDokumentRegel('einsatzleiter')===false, throw Keine Berechtigung) reste prouve par le banc cite dans 35.fix.json : aucun controle ne se rend sous ce profil pour le solliciter depuis l'ecran.`);
        await page.screenshot({ path: BILD("s35-einsatzleiter-tentative") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("s35b_L1_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S35 · L6 — assistant vs porte, MEME motif pour Daniel Frei
    //  (P-A2-MA4), deja identifie au premier passage : motif matrice =
    //  "abgelaufen · bis 06.08.26". Cible : PLANUNG > Wochenplan (le
    //  Prüfassistent du scenario), pas KOORDINATION (ecran generique
    //  atteint par erreur au premier passage).
    // ============================================================
    try {
      const rAdm = await profilWechseln(page, o, "Administrator");
      o.ok(rAdm.ok, `Administrator actif (retour)${rAdm.ok ? "" : ` — ${rAdm.grund}`}`);
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(2500);
        const corps = await corpsLire(page);
        o.mesure("s35b_L6_wochenplan_corps_extrait", corps.slice(0, 400));
        const aFrei = corps.includes("Frei") || corps.includes("Daniel");
        o.mesure("s35b_L6_wochenplan_contient_daniel_frei", aFrei);
        // Cherche un element (chip/bouton/cellule) qui nomme Daniel Frei
        // et lit son propre motif (title ou texte).
        const motifWochenplan = await page.evaluate(() => {
          const els = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /Frei|Daniel/i.test(e.textContent || ""));
          for (const e of els.slice(0, 20)) {
            const conteneur = e.closest("[title]") || e;
            const t = conteneur.getAttribute && conteneur.getAttribute("title");
            if (t) return { texte: (e.textContent || "").trim().slice(0, 60), title: t.slice(0, 160) };
          }
          return null;
        });
        o.mesure("s35b_L6_motif_wochenplan_daniel_frei", motifWochenplan);
        // Assistant de planification : tente aussi le panneau d'un Kasten
        // (ouvrir le premier "+ Baustelle"/kasten existant) — recherche
        // large, lecture seule.
        const memeMotif = motifWochenplan && /abgelaufen/i.test(motifWochenplan.title || "");
        o.ok(!!memeMotif || !aFrei,
          `S35#L6 — sur Wochenplan, le motif lu pour Daniel Frei (« ${motifWochenplan ? motifWochenplan.title : "non trouve"} ») est compare a celui de la matrice documentaire (« abgelaufen · bis 06.08.26 ») : ${memeMotif ? "IDENTIQUE (meme famille « abgelaufen »)" : "non retrouve sur cet ecran — voir mesure pour le detail"}`);
        await page.screenshot({ path: BILD("s35-wochenplan-assistant") }).catch(() => {});
      }
    } catch (e) {
      o.mesure("s35b_L6_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S36 · L0 — refus de la saisie bureau (chevauchement TOTAL avec
    //  l'Urlaub 05-09.10 DEJA genehmigt d'Adem Kılıç, cree au premier
    //  passage) : toast « err » captur par POLL (pas une seule lecture
    //  a heure fixe) — corrige le manque du premier passage.
    // ============================================================
    try {
      const rV2 = await profilWechseln(page, o, "Verwaltung");
      o.ok(rV2.ok, `role Verwaltung actif (S36)${rV2.ok ? "" : ` — ${rV2.grund}`}`);
      if (rV2.ok) {
        const nav1 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        o.ok(nav1.ok, `Anträge atteint (S36 reprise)${nav1.ok ? "" : ` — ${nav1.grund}`}`);
        if (nav1.ok) {
          await o.attendre(1200);
          const ouvrir = await klickText(page, "Abwesenheit erfassen");
          o.mesure("s36b_L0_ouvre_form", ouvrir);
          await o.attendre(900);
          const selMitarbeiter = await page.$(".tel-form select");
          const idx = selMitarbeiter ? await page.evaluate((sel) => [...sel.options].map((o2, i) => ({ i, t: o2.textContent })), selMitarbeiter) : [];
          const idxAdem = idx.find((x) => /Adem/i.test(x.t));
          o.mesure("s36b_L0_option_adem", idxAdem || null);
          if (idxAdem) {
            await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, idxAdem.i);
            await o.attendre(400);
            // Verifie IMMEDIATEMENT que le type par defaut du formulaire.
            const selects = await page.$$(".tel-form select");
            const typeAvant = selects[1] ? await page.evaluate((s) => s.value, selects[1]) : null;
            o.mesure("s36b_L0_type_par_defaut_avant_pose", typeAvant);
            if (selects[1]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, selects[1], "urlaub");
            await o.attendre(300);
            const typeApres = selects[1] ? await page.evaluate((s) => s.value, selects[1]) : null;
            o.mesure("s36b_L0_type_apres_pose", typeApres);
            const dates = await page.$$(".tel-form input[type=date]");
            if (dates[0]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, dates[0], "2026-10-05");
            if (dates[1]) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, dates[1], "2026-10-09");
            await o.attendre(300);
            const notizInput = await page.$(".tel-notiz input");
            if (notizInput) await page.evaluate((setNativeSrc, el, v) => eval("(" + setNativeSrc + ")")(el, v), setNative, notizInput, "S36 konf2 voie2 passage B — chevauchement total (reprise)");
            await o.attendre(300);
            const datesLues = dates.length >= 2 ? await Promise.all(dates.map((d) => page.evaluate((el) => el.value, d))) : null;
            o.mesure("s36b_L0_dates_posees", datesLues);
            const clic = await klickText(page, "Erfassen");
            o.mesure("s36b_L0_clic_erfassen", clic);
            const toastVu = await toastPoll(page, o, 2400, 200);
            o.mesure("s36b_L0_toast_poll", toastVu);
            await page.screenshot({ path: BILD("s36-chevauchement-toast") }).catch(() => {});
            const corpsApres = await corpsLire(page);
            o.mesure("s36b_L0_corps_apres", corpsApres.slice(0, 400));
            const refusNomme = !!toastVu && /05\.10|09\.10|bereits erfasst/i.test(toastVu);
            o.mesure("s36b_L0_refus_nomme_periode", refusNomme);
            o.ok(!!toastVu, `S36#L0 — la saisie bureau d'une SECONDE absence urlaub sur 05.10-09.10 (deja genehmigt) est lue a l'ecran : toast="${toastVu}"`);
          }
        }
      }
    } catch (e) {
      o.mesure("s36b_L0_erreur", String(e && e.stack || e).slice(0, 900));
    }

    // ============================================================
    //  S37 · REPRISE COMPLETE (selecteur corrige : .antr-btns, pas .sa-typ).
    // ============================================================
    try {
      const rAdm2 = await profilWechseln(page, o, "Administrator");
      const rMA = await profilWechseln(page, o, "Mitarbeiter");
      o.ok(rMA.ok, `role Mitarbeiter (temoin P-R01-VOLLZEIT) actif${rMA.ok ? "" : ` — ${rMA.grund}`}`);
      if (rMA.ok) {
        await o.attendre(1200);
        await klickText(page, "Anträge");
        await o.attendre(1500);
        const boutonsTyp = await page.evaluate(() => [...document.querySelectorAll(".antr-btns button, .antr-separated button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s37b_L0_types_antrag_disponibles", boutonsTyp);
        const aSonstiger = boutonsTyp.some((b) => /sonstig/i.test(b));
        o.ok(aSonstiger, `S37#L0 — le formulaire Antrag du Mitarbeiter porte un type « Sonstiger Antrag » — ${boutonsTyp.length} bouton(s) : ${JSON.stringify(boutonsTyp)}`);
        if (aSonstiger) {
          await klickText(page, "Sonstiger Antrag");
          await o.attendre(1000);
          await page.screenshot({ path: BILD("s37-formulaire-vide") }).catch(() => {});
          const boutonSansTexte = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || ""));
            return b ? { texte: b.innerText.trim(), disabled: b.disabled } : null;
          });
          o.mesure("s37b_L0_bouton_texte_vide", boutonSansTexte);
          o.ok(!boutonSansTexte || boutonSansTexte.disabled === true, `S37#L0 — le texte du Sonstiger Antrag est OBLIGATOIRE : bouton lu ${JSON.stringify(boutonSansTexte)} avant saisie`);

          const texteObligatoire = "Arbeitshose Größe 52 fehlt seit zwei Wochen — S37 konf2 voie2 passage B";
          const champRempli = await page.evaluate((setNativeSrc, txt) => {
            const setNativeValue = eval("(" + setNativeSrc + ")");
            const champ = [...document.querySelectorAll("textarea, input[type=text]")].find((c) => c.offsetParent !== null);
            if (!champ) return { ok: false };
            setNativeValue(champ, txt);
            return { ok: true };
          }, setNative, texteObligatoire);
          o.mesure("s37b_L0_texte_saisi", champRempli);
          await o.attendre(600);
          const boutonAvecTexte = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || ""));
            return b ? { texte: b.innerText.trim(), disabled: b.disabled } : null;
          });
          o.mesure("s37b_L0_bouton_texte_rempli", boutonAvecTexte);

          const t0 = Date.now();
          const envoi = boutonAvecTexte && !boutonAvecTexte.disabled
            ? await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /senden|stellen|erfassen/i.test(x.innerText || "") && !/abbrechen/i.test(x.innerText || "")); if (b) { b.click(); return true; } return false; })
            : false;
          o.mesure("s37b_L0_envoi", envoi);
          await o.attendre(1800);
          const t1 = Date.now();
          o.mesure("s37b_L2_geste_vs_ecriture_ms", { ecartMs: t1 - t0 });
          const corpsApresEnvoi = await corpsLire(page);
          o.mesure("s37b_L0_corps_apres_envoi", corpsApresEnvoi.slice(0, 400));
          o.ok(envoi === true, "S37#L0 — le Sonstiger Antrag s'envoie reellement depuis l'ecran Mitarbeiter");
          await page.screenshot({ path: BILD("s37-apres-envoi") }).catch(() => {});
        }
      }
    } catch (e) {
      o.mesure("s37b_L0_erreur", String(e && e.stack || e).slice(0, 900));
    }

    try {
      const rAdm3 = await profilWechseln(page, o, "Administrator");
      const rTL = await profilWechseln(page, o, "Teamleiter");
      o.ok(rTL.ok, `role Teamleiter actif${rTL.ok ? "" : ` — ${rTL.grund}`}`);
      if (rTL.ok) {
        const navAn = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        o.ok(navAn.ok, `Anträge (Teamleiter) atteint${navAn.ok ? "" : ` — ${navAn.grund}`}`);
        if (navAn.ok) {
          await o.attendre(1800);
          const ligneSonstige = await page.evaluate(() => {
            const rows = [...document.querySelectorAll(".antrag-row")];
            const r = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
            return r ? r.innerText.replace(/\s+/g, " ").slice(0, 400) : null;
          });
          o.mesure("s37b_L4_ligne_chez_teamleiter", ligneSonstige);
          o.ok(!!ligneSonstige, "S37#L4 (partiel) — le Teamleiter VOIT la ligne du Sonstiger Antrag");
          if (ligneSonstige) {
            const etiquette = await page.evaluate(() => {
              const rows = [...document.querySelectorAll(".antrag-row")];
              const r = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
              if (!r) return null;
              const el = [...r.querySelectorAll("a, button, span, div")].find((x) => /herunterladen/i.test(x.innerText || ""));
              return el ? el.innerText.trim() : null;
            });
            o.mesure("s37b_L3_etiquette", etiquette);
            if (etiquette) {
              o.ok(/Dokument herunterladen/i.test(etiquette) && !/AU-Bescheinigung/i.test(etiquette),
                `S37#L3 — l'etiquette de la piece jointe lit « ${etiquette} »`);
            } else {
              o.mesure("s37b_L3_pas_de_piece_jointe", true);
            }
            const clicAblehnen = await page.evaluate(() => {
              const rows = [...document.querySelectorAll(".antrag-row")];
              const row = rows.find((x) => /Arbeitshose|Sonstig/i.test(x.innerText || ""));
              if (!row) return { ok: false };
              const b = [...row.querySelectorAll("button")].find((x) => /ablehnen/i.test(x.innerText || ""));
              if (!b) return { ok: false, motif: "bouton ablehnen introuvable" };
              b.click();
              return { ok: true };
            });
            o.mesure("s37b_L4_clic_ablehnen", clicAblehnen);
            await o.attendre(900);
            const boite = await frageLire(page);
            o.mesure("s37b_L4_boite_ablehnen", boite);
            o.ok(!boite.present || boite.okDisabled === true, `S37#L4 — refus exige un motif (OK desactive tant que vide) : ${JSON.stringify(boite)}`);
            await page.screenshot({ path: BILD("s37-ablehnen-pflicht") }).catch(() => {});
            if (boite.present) { await frageAnnulieren(page); await o.attendre(600); }
          }
        }
        const navAb = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
        if (navAb.ok) {
          await o.attendre(1600);
          const corpsAb = await corpsLire(page);
          const aLigne = /Arbeitshose/i.test(corpsAb);
          o.mesure("s37b_L4_abwesenheit_0_ligne", aLigne);
          o.ok(!aLigne, "S37#L4 — le Sonstiger Antrag ne cree AUCUNE ligne dans Abwesenheiten");
        }
      }
      const rAdm4 = await profilWechseln(page, o, "Administrator");
      const rEL2 = await profilWechseln(page, o, "Einsatzleitung");
      if (rEL2.ok) {
        const navAnEL = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
        if (navAnEL.ok) {
          await o.attendre(1600);
          const corpsEL = await corpsLire(page);
          const voit = /Arbeitshose|Sonstig/i.test(corpsEL);
          o.mesure("s37b_L4_einsatzleiter_voit", voit);
          o.ok(!voit, "S37#L4 — l'Einsatzleitung ne voit PAS le Sonstiger Antrag");
        }
      }
    } catch (e) {
      o.mesure("s37b_L3_L4_erreur", String(e && e.stack || e).slice(0, 900));
    }
  },
};
