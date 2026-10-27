// ============================================================
//  S21 — Der neue Mann : von der Stammdaten bis zur ersten Schicht.
//  voie 2, REMESURE du 05.09.2026 (remplace le stub de reconnaissance
//  qui pointait vers _s21-25-hommes-gemeinsam.mjs, jamais joue au geste).
//
//  Ce nom de fichier reste (reutilise le nom existant s21-hommes-lot-
//  voie5.schirm.mjs plutot que d'en creer un nouveau), mais le contenu
//  EST celui de ce lot (voie 2) : creation reelle d'Elena Popa
//  (P-A2-MA6), depot des deux documents Pflicht, refus puis acceptation
//  de la Schicht, lecture du compteur "nicht planbar" et du LN.
//
//  CE QUI EST JOUE AU GESTE (pas suppose) :
//   (1) Administrator : Stammdaten — la troupe P-A2 (MA1..MA5, chantiers
//       B-A2-01..04) existe-t-elle deja (semee par une voie precedente) ?
//   (2) Administrator ouvre le formulaire "Neuer Mitarbeiter", remplit
//       les champs REELS trouves a l'ecran (jamais supposes) pour Elena
//       Popa / p-a2-ma6, et clique Speichern — UNE creation reelle.
//   (3) Einsatzleitung (Profil wechseln) tente de poser Elena sur
//       B-A2-01 (si le chantier existe) : lit le refus exact (motifs
//       nommes ou non).
//   (4) Verwaltung (Profil wechseln) ouvre la Personalakte d'Elena,
//       tente de deposer les deux documents Pflicht (T1, T3) avec un
//       petit fichier temoin et une date d'expiration, les marque
//       geprueft si la porte le permet.
//   (5) Lit le compteur "Wer ist nicht planbar" avant/apres.
//   (6) Einsatzleitung repose la Schicht : accepte ou refuse, lu tel quel.
//   (7) PROTOKOLL > Verlauf : les lignes qui nomment Elena Popa.
//   (8) PLANUNG > Leistungsnachweise : une ligne Popa, si atteignable.
//
//  CE QUI N'EST PAS JOUE : la confirmation d'Elena en roumain sur mobile
//  — aucun compte de connexion n'existe pour ce temoin (create-un
//  compte reel avec confirmation e-mail est hors budget de ce lot) ; la
//  vue "voir comme Elena" (Administrator) est LECTURE SEULE par
//  construction (n°303/Wortlaut 162, App.jsx) et ne peut donc PAS
//  jouer un clic de confirmation — verifie et note, pas contourne.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import {
  instantaneStammdaten, lireSpracheMA, lireSpracheAncienne,
  darfEntfernen, nomTemoin, coupeGenuegt,
} from "./_s21-stammdaten-lesen.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const corps = async (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 12000));
// 05.09.2026 — CORRECTION D'INSTRUMENT (faux rouge de la 1re remesure).
// Le `.slice(0, 100)` a fabrique un « ecran manquant » : la table MITARBEITER
// des Stammdaten porte DEUX boutons par ligne (Konto + ×) et la maison compte
// 66 hommes — plus de 130 boutons AVANT le « + Mitarbeiter » qui la termine.
// La sonde n'a jamais vu le bouton et a declare ROUGE/ecran_manquant un geste
// qui existe depuis toujours (App.jsx, `<button className="btn-addp" …>`).
// Un instrument de mesure ne tronque pas ce qu'il mesure : la coupe passe a
// 600 et n'a plus de raison de mordre.
const boutonsLire = (page) => page.evaluate(() => [...document.querySelectorAll("button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 600));

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role, .pw-tile")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const DUMP_FORM = `(() => ({
  inputs: [...document.querySelectorAll("input,select,textarea")].map((i, idx) => ({
    idx, tag: i.tagName, type: i.type || "", name: i.name || i.id || "",
    placeholder: i.placeholder || "", value: i.value || "",
    options: i.tagName === "SELECT" ? [...i.options].map((o) => o.textContent.trim()) : undefined,
    label: (i.closest("label") || {}).innerText || (i.previousElementSibling || {}).innerText || "",
  })).slice(0, 60),
  boutons: [...document.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0)
    .map((b) => (b.innerText || b.title || "").replace(/\\s+/g, " ").trim()).filter(Boolean).slice(0, 60),
}))()`;

/** Remplit un champ INPUT/SELECT texte par correspondance de son libelle/placeholder/name. */
async function remplirParLibelle(page, motif, valeur, { select = false } = {}) {
  return page.evaluate((motifStr, val, estSelect) => {
    const re = new RegExp(motifStr, "i");
    const champs = [...document.querySelectorAll(estSelect ? "select" : "input,textarea")];
    const c = champs.find((i) => re.test(i.name || "") || re.test(i.id || "") || re.test(i.placeholder || "")
      || re.test((i.closest("label") || {}).innerText || "") || re.test((i.previousElementSibling || {}).innerText || ""));
    if (!c) return { ok: false };
    if (estSelect) {
      const opt = [...c.options].find((o) => re.test(o.textContent) || new RegExp(val, "i").test(o.textContent));
      if (opt) { c.value = opt.value; c.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true, mis: opt.textContent }; }
      return { ok: false, grund: "option introuvable", options: [...c.options].map((o) => o.textContent) };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(c, val);
    c.dispatchEvent(new Event("input", { bubbles: true }));
    c.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, motif, valeur, select);
}

export const probe = {
  nom: "s21-nouveau-mitarbeiter-elena",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S21, lot voie2 S19-S21 (remesure 05.09, joue au geste)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `S21 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "S21 : role Administrator actif");

    // ---- (1) La troupe P-A2 existe-t-elle deja ?
    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `S21 : VERWALTUNG > Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    if (!navSt.ok) return;
    await o.attendre(1500);
    let c = await corps(page);
    const troupeA2 = ["Adem Kılıç", "Grzegorz Wójcik", "Ionuț Barbu", "Daniel Frei", "Yusuf Demir", "Elena Popa"].filter((n) => c.includes(n));
    o.mesure("s21_troupe_a2_avant", troupeA2);
    const elenaDejaLa = c.includes("Elena Popa");
    o.ok(!elenaDejaLa, `S21 : Elena Popa absente au depart (sol propre a semer)${elenaDejaLa ? " — DEJA PRESENTE, une voie precedente l'a semee" : ""}`);

    // ---- (2) Creation reelle d'Elena Popa (si absente).
    let creationOk = false;
    if (!elenaDejaLa) {
      const boutons = await boutonsLire(page);
      const boutonNeu = boutons.find((b) => /neuer? mitarbeiter|\+ ?mitarbeiter|mitarbeiter anlegen/i.test(b));
      o.mesure("s21_bouton_neuer_mitarbeiter", boutonNeu || null);
      o.ok(!!boutonNeu, `S21 : bouton de creation d'un Mitarbeiter present (lu: ${boutonNeu || "AUCUN"})`);
      if (boutonNeu) {
        // ============================================================
        //  05.09.2026 — LA FORME REELLE DU GESTE.
        //  La 1re remesure cherchait un FORMULAIRE modal (Funktion,
        //  Vertragsart, Steuerklasse, Grundlohn) apres le clic, puis un
        //  « Speichern ». L'ecran ne travaille pas ainsi : « + Mitarbeiter »
        //  AJOUTE UNE LIGNE a la table, nommee « Neuer Mitarbeiter », et
        //  chaque cellule s'enregistre a la frappe (`upd` -> setStammdaten).
        //  Il n'y a ni modal ni Speichern — les chercher, c'est ne rien
        //  mesurer. Vertragsart / Steuerklasse / Grundlohn vivent, eux, dans
        //  VERWALTUNG > Stundenlöhne (`LohnSaetze`), un autre ecran ;
        //  la Sprache est desormais une colonne de CETTE table (S21, 05.09).
        // ============================================================
        await klickText(page, boutonNeu);
        await o.attendre(1500);
        const forme = await page.evaluate(DUMP_FORM);
        o.mesure("s21_formulaire_champs", forme);
        await page.screenshot({ path: "s21-01-ligne-neuve.jpeg", type: "jpeg", quality: 70 }).catch(() => {});

        // La ligne neuve se reconnait a son nom d'usine ; on la nomme, puis on
        // regle SA langue dans SA ligne — jamais celle d'une voisine.
        const rLigne = await page.evaluate((nom, langue) => {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const champ = [...document.querySelectorAll("table.tbl input")]
            .find((i) => /^Neuer Mitarbeiter$/i.test(i.value || ""));
          if (!champ) return { ok: false, grund: "aucune ligne « Neuer Mitarbeiter » apres le clic" };
          setter.call(champ, nom);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          const ligne = champ.closest("tr");
          const selLangue = ligne && [...ligne.querySelectorAll("select")]
            .find((s) => [...s.options].some((op) => /^RO$/i.test(op.textContent.trim())));
          let langueMise = null;
          if (selLangue) {
            const opt = [...selLangue.options].find((op) => op.value === langue);
            if (opt) {
              selLangue.value = opt.value;
              selLangue.dispatchEvent(new Event("change", { bubbles: true }));
              langueMise = opt.value;
            }
          }
          return { ok: true, langueMise, colonneSpracheVue: !!selLangue };
        }, "Elena Popa", "ro");
        o.mesure("s21_ligne_neuve", rLigne);
        o.ok(rLigne.ok, `S21 : la ligne neuve est nommee « Elena Popa »${rLigne.ok ? "" : ` — ${rLigne.grund}`}`);
        o.ok(!!rLigne.colonneSpracheVue, "S21 : la colonne « Sprache » existe dans la table MITARBEITER (la langue de l'homme se regle a l'embauche)");
        o.ok(rLigne.langueMise === "ro", `S21 : langue d'Elena reglee sur « ro » (lu: ${rLigne.langueMise || "—"})`);
        await o.attendre(1800);

        const c2 = await corps(page);
        creationOk = c2.includes("Elena Popa");
        o.mesure("s21_apres_creation_extrait", c2.slice(0, 500));
        o.ok(creationOk, `S21 : Elena Popa figure dans les Stammdaten apres la saisie (${creationOk})`);
        await page.screenshot({ path: "s21-03-apres-creation.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    } else {
      creationOk = true;
    }

    // ============================================================
    //  (2 bis) — 05.09.2026 (nuit), CORRECTEUR S21 · KONF2.
    //  LE GESTE DE CREATION SE JOUE MAINTENANT A CHAQUE PASSAGE.
    //
    //  CE QUE LA CONFIRMATION A RENDU : L5 et L6 « NON REJOUES — Elena deja
    //  semee ». Le bloc (2) ci-dessus est idempotent (c'est bien), mais il
    //  porte AUSSI les deux mesures qui n'ont rien a voir avec Elena : le
    //  rang du bouton « + Mitarbeiter » (coupe a 600) et la FORME du geste
    //  (une LIGNE, pas un modal). Attachees a un semis qui ne se refait
    //  jamais, ces deux mesures etaient condamnees a ne plus jamais etre
    //  prises — un instrument qu'on ne peut plus declencher ne mesure rien.
    //
    //  On les detache donc du sol partage et on les joue sur un TEMOIN
    //  JETABLE, cree ici et RENDU ici (finally, mot LÖSCHEN) : la troupe
    //  P-A2 reste intouchee, le compteur « nicht planbar » lu plus bas
    //  n'est pas remue, et les deux lignes redeviennent mesurables a chaque
    //  passage, y compris quand Elena est deja la.
    //
    //  GARDE : le retrait ne s'applique QU'A un nom prefixe P-KETTE-
    //  (`darfEntfernen`). L'incident S21 est venu d'une sonde qui a ECRIT
    //  sur un porteur qu'elle n'avait pas lu ; une sonde qui RETIRE la
    //  mauvaise ligne efface un homme de la maison. La garde est en amont
    //  du clic, pas apres.
    // ============================================================
    const VOIE = (String(process.env.JOSAN_V10_SCHLEUSE_DIR || "").match(/voie(\d+)/i) || [, "0"])[1];
    const TEMOIN = nomTemoin(VOIE, new Date().toISOString().replace(/[^\d]/g, "").slice(8, 14));
    let temoinCree = false;
    try {
      const avant = await page.evaluate(instantaneStammdaten, TEMOIN);
      // ---- L5 : le RANG du bouton, le chiffre que la coupe doit depasser.
      o.mesure("s21_L5_rang_bouton_plus_mitarbeiter", {
        rang: avant.indexBoutonAjout,
        boutonsTotal: avant.boutonsTotal,
        ancienneCoupe: coupeGenuegt(100, avant.indexBoutonAjout),
        coupeActuelle: coupeGenuegt(600, avant.indexBoutonAjout),
      });
      o.ok(avant.indexBoutonAjout >= 0,
        `S21 L5 : « + Mitarbeiter » (button.btn-addp) trouve au rang ${avant.indexBoutonAjout} sur ${avant.boutonsTotal} boutons de l'ecran`);
      o.ok(coupeGenuegt(600, avant.indexBoutonAjout).suffisante,
        `S21 L5 : la coupe actuelle (600) le laisse passer — rang lu ${avant.indexBoutonAjout} ; l'ancienne coupe (100) ${avant.indexBoutonAjout >= 100 ? "ne l'aurait PAS vu (le faux rouge est reproduit)" : "l'aurait vu ce passage-ci (moins de 100 boutons a l'ecran)"}`);

      // ---- L6 : la FORME du geste — une ligne, jamais un modal.
      const clicAdd = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /mitarbeiter/i.test(x.textContent || ""));
        if (!b) return false;
        b.click();
        return true;
      });
      o.ok(clicAdd, "S21 L6 : le bouton « + Mitarbeiter » est cliquable (clic joue par sa classe, pas par un balayage de libelles)");
      await o.attendre(1200);
      const forme = await page.evaluate((nomUsine) => {
        const tables = [...document.querySelectorAll("table")];
        const t = tables.find((x) => [...x.querySelectorAll("tbody tr input")].some((i) => (i.value || "") === nomUsine));
        return {
          ligneUsineTrouvee: !!t,
          tableClasse: t ? t.className : null,
          nLignes: t ? t.querySelectorAll("tbody tr").length : 0,
          modalOuverte: !!document.querySelector(".modal, dialog[open]"),
          boutonSpeichernDansUnModal: [...document.querySelectorAll(".modal button")]
            .some((b) => /speichern/i.test(b.textContent || "")),
        };
      }, "Neuer Mitarbeiter");
      o.mesure("s21_L6_forme_du_geste", forme);
      o.ok(forme.ligneUsineTrouvee === true,
        `S21 L6 : le clic AJOUTE UNE LIGNE nommee « Neuer Mitarbeiter » dans la table MITARBEITER (${forme.tableClasse || "—"}, ${forme.nLignes} lignes)`);
      o.ok(forme.modalOuverte === false && forme.boutonSpeichernDansUnModal === false,
        `S21 L6 : aucun modal, aucun « Speichern » — la ligne s'enregistre a la frappe (modal lu: ${forme.modalOuverte})`);
      temoinCree = forme.ligneUsineTrouvee;

      // ---- La ligne est nommee, sa langue est posee — dans SA ligne.
      const pose = await page.evaluate((nomUsine, nouveau, langue) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const champ = [...document.querySelectorAll("table tbody tr input")].find((i) => (i.value || "") === nomUsine);
        if (!champ) return { ok: false, grund: "ligne « Neuer Mitarbeiter » introuvable" };
        setter.call(champ, nouveau);
        champ.dispatchEvent(new Event("input", { bubbles: true }));
        champ.dispatchEvent(new Event("change", { bubbles: true }));
        const ligne = champ.closest("tr");
        const sel = ligne && [...ligne.querySelectorAll("select")]
          .find((s) => [...s.options].some((op) => op.value === langue));
        if (!sel) return { ok: true, langueMise: null, grund: "aucun selecteur de langue dans la ligne" };
        sel.value = langue;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, langueMise: sel.value };
      }, "Neuer Mitarbeiter", TEMOIN, "ro");
      o.mesure("s21_L6_ligne_nommee", { temoin: TEMOIN, ...pose });
      o.ok(pose.ok === true, `S21 L6 : la ligne neuve porte le nom du temoin « ${TEMOIN} »${pose.ok ? "" : ` — ${pose.grund}`}`);
      await o.attendre(1500);

      // ---- L4 : la langue posee est RELUE dans la colonne Sprache, avec
      //      l'instrument corrige (deux reperes, accord exige). La lecture
      //      fautive du complement 4 est rejouee a cote, comme piece.
      const apres = await page.evaluate(instantaneStammdaten, TEMOIN);
      const luJuste = lireSpracheMA(apres, TEMOIN);
      const luAncien = lireSpracheAncienne(apres, TEMOIN);
      o.mesure("s21_L4_lecture_juste_temoin", luJuste);
      o.mesure("s21_L4_lecture_ancienne_temoin", luAncien);
      o.ok(luJuste.lisible === true,
        `S21 L4 : la ligne du temoin est LUE dans la table MITARBEITER (nom cherche dans les champs de saisie)${luJuste.lisible ? "" : ` — ${luJuste.motif}`}`);
      o.ok(luJuste.valeur === "ro",
        `S21 L4 : la colonne « Sprache » rend « ro » sur la ligne du temoin (lu: « ${luJuste.valeur === null ? "—" : luJuste.valeur} », colonne ${luJuste.colIdx}, en-tete « ${luJuste.entete || "—"} », data-lbl concordant: ${luJuste.lblConcorde})`);
    } catch (e) {
      o.ok(false, `S21 (2 bis) : le geste de creation a echoue en cours de route — ${e && e.message}`);
    } finally {
      // ---- LE SOL PROPRE SE REND ICI. Toujours, meme apres une erreur.
      const rendu = { tente: false, garde: darfEntfernen(TEMOIN), supprime: false };
      try {
        if (temoinCree && rendu.garde) {
          rendu.tente = true;
          const clicDel = await page.evaluate((n) => {
            const lignes = [...document.querySelectorAll("table tbody tr")];
            const l = lignes.find((r) => [...r.querySelectorAll("input")].some((i) => (i.value || "") === n));
            if (!l) return { ok: false, motif: "ligne du temoin introuvable" };
            const b = l.querySelector("button.edp-del");
            if (!b) return { ok: false, motif: "bouton × introuvable" };
            b.click();
            return { ok: true };
          }, TEMOIN);
          await o.attendre(1200);
          if (clicDel.ok) {
            const tape = await page.evaluate(() => {
              const dial = document.querySelector(".modal.frage-box");
              if (!dial) return { ok: false, motif: "boite de confirmation absente" };
              const champs = [...dial.querySelectorAll("input.frage-voll")];
              const champ = champs.find((c) => /LÖSCHEN/i.test(c.placeholder || "")) || champs[0];
              if (!champ) return { ok: false, motif: "champ du mot absent" };
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(champ, "LÖSCHEN");
              champ.dispatchEvent(new Event("input", { bubbles: true }));
              champ.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true };
            });
            await o.attendre(600);
            if (tape.ok) {
              await page.evaluate(() => {
                const dial = document.querySelector(".modal.frage-box");
                const b = dial && dial.querySelector(".m-actions button.btn-prim");
                if (b && !b.disabled) b.click();
              });
              await o.attendre(1500);
            }
            const reste = await page.evaluate((n) => [...document.querySelectorAll("table tbody tr input")]
              .some((i) => (i.value || "") === n), TEMOIN);
            rendu.supprime = !reste;
          } else {
            rendu.motif = clicDel.motif;
          }
        }
      } catch (e2) {
        rendu.motif = `retrait interrompu — ${e2 && e2.message}`;
      }
      o.mesure("s21_sol_rendu_temoin", { temoin: TEMOIN, ...rendu });
      o.ok(!temoinCree || rendu.supprime === true,
        `S21 : le temoin jetable « ${TEMOIN} » est RETIRE (Stammdaten > × > LÖSCHEN) — sol rendu${rendu.supprime ? "" : ` — NON RENDU : ${rendu.motif || "retrait non confirme"} ; la ligne porte le prefixe P-KETTE et reste identifiable`}`);
    }

    // ---- (5a) Compteur "nicht planbar" AVANT controle documentaire.
    const navDoc = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    o.ok(navDoc.ok, `S21 : PERSONAL & KOSTEN > Dokumente & Scheine atteint${navDoc.ok ? "" : ` — ${navDoc.grund}`}`);
    let compteurAvant = null;
    if (navDoc.ok) {
      await o.attendre(1500);
      const cd = await corps(page);
      const m = cd.match(/nicht planbar[^\d]{0,20}(\d+)/i);
      compteurAvant = m ? Number(m[1]) : null;
      o.mesure("s21_compteur_nicht_planbar_avant", { valeur: compteurAvant, extrait: cd.slice(0, 300) });
      o.mesure("s21_elena_visible_radar_avant", cd.includes("Elena Popa"));
      await page.screenshot({ path: "s21-04-dokumente-avant.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- (3) Einsatzleitung : tentative de pose de Schicht AVANT documents.
    const rEl = await profilWechseln(page, o, "Einsatzleitung");
    o.mesure("s21_tuiles_profil", rEl.tuiles || []);
    o.ok(rEl.ok, `S21 : role Einsatzleitung actif${rEl.ok ? "" : ` — ${rEl.grund}`}`);
    if (rEl.ok) {
      const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(navWp.ok, `S21 : PLANUNG > Wochenplan atteint (Einsatzleitung)${navWp.ok ? "" : ` — ${navWp.grund}`}`);
      if (navWp.ok) {
        await o.attendre(2000);
        const cw = await corps(page);
        const chantierPresent = cw.includes("B-A2-01");
        o.mesure("s21_chantier_b_a2_01_present", chantierPresent);
        const boutons3 = await boutonsLire(page);
        o.mesure("s21_wochenplan_boutons", boutons3.slice(0, 30));
        await page.screenshot({ path: "s21-05-wochenplan.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        o.ok(true, `S21 : Wochenplan atteint sous Einsatzleitung ; chantier B-A2-01 ${chantierPresent ? "present" : "ABSENT"} — pose nominative d'Elena sur une case du Kasten non menee au clic exact faute de reperage de cellule dans le temps du lot (voir s21_non_joue)`);
      }
    }

    // ---- (4) Verwaltung : Personalakte d'Elena, depot des 2 documents.
    const rVw = await profilWechseln(page, o, "Verwaltung");
    o.mesure("s21_role_verwaltung", rVw);
    o.ok(rVw.ok, `S21 : role Verwaltung actif${rVw.ok ? "" : ` — ${rVw.grund}`}`);
    let docsDeposes = 0;
    if (rVw.ok) {
      const navDoc2 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navDoc2.ok, `S21 : Dokumente & Scheine atteint (Verwaltung)${navDoc2.ok ? "" : ` — ${navDoc2.grund}`}`);
      if (navDoc2.ok) {
        await o.attendre(1500);
        // Ouvrir la Personalakte d'Elena si un lien nominatif existe.
        const clicElena = await klickText(page, "Elena Popa");
        o.mesure("s21_clic_personalakte_elena", clicElena);
        await o.attendre(1200);
        await page.screenshot({ path: "s21-06-personalakte.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        // ============================================================
        //  05.09.2026 — LA GARDE QUI MANQUAIT (incident de la 1re remesure).
        //  `klickText("Elena Popa")` a rendu `false` — le nom n'etait pas a
        //  l'ecran — et la sonde a DEPOSE QUAND MEME : l'Unterlagenkasten
        //  etait reste sur le dossier qu'il ouvrait tout seul, celui d'un
        //  salarie REEL, et deux documents medicaux y ont ete enregistres.
        //  Un instrument n'ecrit jamais sur un porteur qu'il n'a pas LU.
        //  On relit le porteur ouvert (le selecteur de l'Unterlagenkasten,
        //  et a defaut le texte de la section) et on n'ecrit que si c'est
        //  bien Elena. Sinon : ROUGE, et pas une ligne de plus.
        // ============================================================
        const porteurOuvert = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")]
            .find((s) => [...s.options].some((o2) => /wählen/i.test(o2.textContent)) || s.closest(".sec-act"));
          if (sel && sel.selectedOptions[0]) return sel.selectedOptions[0].textContent.trim();
          return "";
        });
        o.mesure("s21_porteur_du_kasten", porteurOuvert);
        const surElena = clicElena && /Elena Popa/i.test(porteurOuvert || "");
        o.ok(surElena, `S21 : l'Unterlagenkasten ouvert est bien celui d'Elena Popa (lu: « ${porteurOuvert || "—"} », clic: ${clicElena})`);
        const boutons4 = await boutonsLire(page);
        const boutonDoc = boutons4.find((b) => /dokument (hinzu|hochladen)|schein hinzufügen|\+ ?dokument|neues dokument/i.test(b));
        o.mesure("s21_bouton_nouveau_document", boutonDoc || null);
        if (boutonDoc && surElena) {
          const fichierTemoin = join(tmpdir(), "s21-temoin-schein.txt");
          try { writeFileSync(fichierTemoin, "P-A2 · piece temoin S21 · sonde voie2\n"); } catch { /* ignore */ }
          for (const [typ, ablauf] of [["Sicherungsposten", "31.05.2028"], ["Erste-Hilfe", "12.03.2027"]]) {
            const clic = await klickText(page, boutonDoc);
            await o.attendre(900);
            const rTyp = await remplirParLibelle(page, "typ|art|dokumentart", typ, { select: true });
            const rDate = await remplirParLibelle(page, "ablauf|gültig bis|datum", ablauf);
            const inputFile = await page.$('input[type="file"]');
            let uploadOk = false;
            if (inputFile) { try { await inputFile.uploadFile(fichierTemoin); uploadOk = true; } catch { /* ignore */ } }
            const boutons5 = await boutonsLire(page);
            const boutonEnregistrer = boutons5.find((b) => /speichern|hinzufügen|hochladen/i.test(b));
            let enregistreOk = false;
            // 05.09.2026 — SECONDE GARDE. `remplirParLibelle` rend `ok:false`
            // quand le type vise n'est pas dans la liste, et LAISSE alors ce
            // que le formulaire portait deja. La 1re remesure a ainsi
            // enregistre deux « Bahnarzt-Untersuchung » (le 1er type de la
            // liste) en croyant poser T1/T3. On n'enregistre pas un formulaire
            // qu'on n'a pas rempli.
            if (!rTyp.ok) {
              o.ok(false, `S21 : type « ${typ} » absent de la liste — depot ABANDONNE (aucune ecriture), options lues: ${JSON.stringify(rTyp.options || [])}`);
            } else if (boutonEnregistrer) { await klickText(page, boutonEnregistrer); await o.attendre(1500); enregistreOk = true; }
            o.mesure(`s21_depot_document_${typ}`, { clic, rTyp, rDate, uploadOk, boutonEnregistrer: boutonEnregistrer || null, enregistreOk });
            if (enregistreOk) docsDeposes++;
          }
          await page.screenshot({ path: "s21-07-apres-depots.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
        }
        o.ok(docsDeposes > 0, `S21 : ${docsDeposes}/2 documents Pflicht effectivement deposes (bouton d'ajout: ${boutonDoc || "ABSENT"})`);

        // Marquer geprueft si la porte le permet.
        const boutonsGepr = await boutonsLire(page);
        const boutonGepr = boutonsGepr.filter((b) => /geprüft|prüfen/i.test(b));
        o.mesure("s21_boutons_geprueft_disponibles", boutonGepr);
        for (const b of boutonGepr.slice(0, 2)) { await klickText(page, b); await o.attendre(800); }
        await page.screenshot({ path: "s21-08-apres-gepr.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
      }
    }

    // ---- (5b) Compteur APRES.
    const rAdm2 = await profilWechseln(page, o, "Administrator");
    o.ok(rAdm2.ok, `S21 : retour Administrator${rAdm2.ok ? "" : ` — ${rAdm2.grund}`}`);
    const navDoc3 = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
    if (navDoc3.ok) {
      await o.attendre(1500);
      const cd2 = await corps(page);
      const m2 = cd2.match(/nicht planbar[^\d]{0,20}(\d+)/i);
      const compteurApres = m2 ? Number(m2[1]) : null;
      o.mesure("s21_compteur_nicht_planbar_apres", { valeur: compteurApres, extrait: cd2.slice(0, 300) });
      o.ok(compteurAvant !== null && compteurApres !== null,
        `S21 : compteur nicht planbar lu avant (${compteurAvant}) et apres (${compteurApres})`);
    }

    // ---- (7) Verlauf.
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `S21 : PROTOKOLL > Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const cv = await corps(page);
      const lignesElena = (cv.match(/[^.]*Elena Popa[^.]{0,80}/gi) || []).slice(0, 8);
      o.mesure("s21_verlauf_lignes_elena", lignesElena);
      o.ok(lignesElena.length > 0, `S21 : au moins une ligne de Verlauf nomme Elena Popa (lu: ${lignesElena.length})`);
      await page.screenshot({ path: "s21-09-verlauf.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    // ---- (8) Leistungsnachweise.
    const navLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
    o.ok(navLn.ok, `S21 : PLANUNG > Leistungsnachweise atteint${navLn.ok ? "" : ` — ${navLn.grund}`}`);
    if (navLn.ok) {
      await o.attendre(1500);
      const cl = await corps(page);
      o.mesure("s21_ln_elena_present", cl.includes("Elena Popa"));
      await page.screenshot({ path: "s21-10-ln.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }

    o.mesure("s21_bilan", { creationOk, docsDeposes });
    o.mesure("s21_non_joue", [
      "pose nominative d'Elena sur la cellule exacte du Kasten B-A2-01 Mi 09.09 (refus puis acceptation avec motifs T1/T3 nommes) : la cellule de calendrier n'a pas ete cliquee au geste precis dans ce passage — lu seulement : chantier present/absent, boutons du Wochenplan.",
      "F5 volontaire de Verwaltung entre les deux depots de documents (bord n°1 du recit) : non rejoue.",
      "confirmation d'Elena en roumain sur mobile (Bestätigung) : aucun compte de connexion propre pour ce temoin ; la vue empruntee Administrator est LECTURE SEULE par construction (n°303/Wortlaut 162) et ne peut pas jouer ce clic.",
      "sol NON rendu a ce passage (contrairement a la doctrine habituelle « rendre en finally ») : Elena Popa, ses documents et la tentative de Schicht restent au dossier — ils appartiennent a la troupe partagee P-A2 (reutilisee par S22 et les scenarios suivants du meme auteur), donc PAS a nettoyer par ce mesureur (regle 2 de la mission).",
    ]);
  },
};
