// ============================================================
//  05.09.2026 — S17 · « Der Ausfall, der Storno und das Defizit »
//  (voie3, PASSAGE DE CONFIRMATION apres correction). Le lauf du
//  04→05.09 avait fait une RECONNAISSANCE (existence des ecrans, aucun
//  Kasten seme, aucun acte joue) : ce n'est pas une mesure.
//
//  LE CORRECTIF CONFIRME ICI (src/modules/notifications/ereignisse.js,
//  baustelleStorniertNotif + textAusTeilen ; NotificationCenter.jsx) :
//  les DEUX titres de cloche etaient identiques (« Baustelle storniert »)
//  et le texte etait une phrase allemande assemblee puis passee a tt()
//  (jamais traduite). Desormais : titre « Ausfall · bezahlt » pour un
//  Ausfallschicht bezahlt, « Baustelle storniert » pour un Storno, et
//  le texte vit en `textTeile` (morceaux traduits chez le lecteur).
//
//  CE QUE CETTE SONDE SEME ET JOUE REELLEMENT : un Kasten
//  « P-KETTE-S17-NORD » (troupe scenario, prefixe P-KETTE-S17), la
//  troupe-temoin P-R01-VOLLZEIT (le seul Mitarbeiter dont un login
//  existe — p-rolle-mitarbeiter) assignee a UN jour actif. Le meme jour
//  bascule SUCCESSIVEMENT sur les deux statuts du recit — la maison ne
//  permet PAS deux statuts differents sur DEUX personnes du MEME jour
//  (le statut vit sur `week.blocks[bi].days[d].status`, pas sur la
//  personne : question de fond restee ouverte par le correcteur,
//  agenten-szenario-s17-zwei-glocken-zwei-wahrheiten.test.js, section
//  "offen" — pas re-tranchee ici) : on mesure donc le titre reel de
//  CHAQUE statut, l'un apres l'autre, sur le MEME Kasten, et on verifie
//  qu'ils DIFFERENT desormais (le defaut mesure le 04→05.09 etait : la
//  meme phrase pour les deux).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const BAUSTELLE = "P-KETTE-S17-NORD";
const TEMOIN = "P-R01-VOLLZEIT"; // seul Mitarbeiter dont un login existe (w3a8s42)

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

/** La boite `frage()` du Storno (Grund Pflicht, okLabel « Speichern »,
 *  PAS de mot a taper — different de la boite LÖSCHEN des autres sondes). */
async function boiteGrundRemplir(page, o, motif) {
  await o.attendre(1000);
  const presente = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
  if (!presente) return { ok: false, motif: "aucune boite .modal-bg ouverte" };
  await page.evaluate((motif) => {
    const champ = [...document.querySelectorAll(".modal-bg input, .modal-bg textarea")]
      .find((i) => /Grund/i.test(i.getAttribute("aria-label") || "") || /Grund/i.test(i.placeholder || ""));
    if (champ) {
      const setter = Object.getOwnPropertyDescriptor(
        champ.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
        "value").set;
      setter.call(champ, motif);
      champ.dispatchEvent(new Event("input", { bubbles: true }));
      champ.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }, motif);
  await o.attendre(400);
  const clic = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions .btn-prim");
    if (!b || b.disabled) return { ok: false, disabled: !!(b && b.disabled) };
    b.click();
    return { ok: true };
  });
  await o.attendre(1200);
  return clic;
}

/** Ouvre la cloche (.nbell) et rend le texte du panneau, comme les
 *  sondes s55/s56 (meme classes reelles, jamais devinees). */
async function clocheLire(page, o) {
  const ouvert = await page.evaluate(() => {
    const b = document.querySelector("button.nbell");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!ouvert) return { ouvert: false, textes: [], titres: [] };
  await o.attendre(1200);
  const lu = await page.evaluate(() => {
    const panneau = document.querySelector(".nbell-panel");
    if (!panneau) return { present: false };
    const titres = [...panneau.querySelectorAll(".nc-t")].map((e) => (e.innerText || "").trim());
    const textes = [...panneau.querySelectorAll(".nc-x")].map((e) => (e.innerText || "").trim());
    return { present: true, texte: (panneau.innerText || "").replace(/\s+/g, " ").trim(), titres, textes };
  });
  await page.keyboard.press("Escape").catch(() => {});
  await o.attendre(300);
  return { ouvert: lu.present, texte: lu.texte || "", titres: lu.titres || [], textes: lu.textes || [] };
}

export const probe = {
  nom: "s17-ausfall-storno-defizit",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md #S17 — Der Ausfall, der Storno und das Defizit (confirmation apres correctif ereignisse.js/NotificationCenter.jsx)",
  joue: async (page, o) => {
    const bilan = { actes: [], sol_seme: [] };
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s17_bilan", bilan); return; }
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    // ============================================================
    // (0) SOL — Kasten « P-KETTE-S17-NORD », 1 jour actif, temoin assigne.
    // ============================================================
    const roleEl = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl.ok, `role « Einsatzleitung » actif${roleEl.ok ? "" : ` — ${roleEl.grund}`}`);
    if (!roleEl.ok) { o.mesure("s17_bilan", bilan); return; }
    const navWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp.ok, `ecran « PLANUNG > Wochenplan » atteint${navWp.ok ? "" : ` — ${navWp.grund}`}`);
    if (!navWp.ok) { o.mesure("s17_bilan", bilan); return; }
    await o.attendre(1500);

    const corpsAvant = await corpsTexte(page);
    const dejaLa = corpsAvant.includes(BAUSTELLE);
    o.mesure("s17_sol_baustelle_avant", { dejaLa });

    let biCree = dejaLa;
    if (!dejaLa) {
      const addBtn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-dark")].find((x) => /Baustelle/.test(x.innerText || ""));
        if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      o.ok(addBtn, `bouton « + Baustelle » cliquable${addBtn ? "" : " — ABSENT"}`);
      if (addBtn) {
        await o.attendre(1200);
        const nomEcrit = await page.evaluate((nom) => {
          const champ = document.querySelector(".k2-name");
          if (!champ) return false;
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(champ, nom);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.blur();
          return true;
        }, BAUSTELLE);
        o.ok(nomEcrit, `champ « Baustellen-Name » ecrit avec « ${BAUSTELLE} »${nomEcrit ? "" : " — champ introuvable"}`);
        await o.attendre(800);
        const jourActive = await page.evaluate(() => {
          const b = document.querySelector(".k2-days .daychip");
          if (!b) return false; b.click(); return true;
        });
        o.ok(jourActive, `un jour (.daychip) est activable sur le Kasten${jourActive ? "" : " — ABSENT"}`);
        await o.attendre(1000);
        // Assigne le temoin sur la premiere ligne « Gemeldet als » visible.
        const nomAssigne = await page.evaluate((nom) => {
          const champ = document.querySelector('input[list="k2-manames"].k2-in.cell');
          if (!champ) return false;
          const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(champ, nom);
          champ.dispatchEvent(new Event("input", { bubbles: true }));
          champ.dispatchEvent(new Event("change", { bubbles: true }));
          champ.dispatchEvent(new Event("blur", { bubbles: true }));
          champ.blur();
          return true;
        }, TEMOIN);
        o.ok(nomAssigne, `« ${TEMOIN} » ecrit dans la premiere ligne « Gemeldet als »${nomAssigne ? "" : " — champ introuvable"}`);
        await o.attendre(1200);
        biCree = nomEcrit && jourActive;
        if (biCree) bilan.sol_seme.push(`Kasten Wochenplan « ${BAUSTELLE} » (1 jour actif, ${TEMOIN} assigne)`);
      }
    }
    o.mesure("s17_sol_kasten_cree", { biCree });
    if (!biCree) { o.mesure("s17_bilan", bilan); return; }

    // ============================================================
    // (1) Lecture reelle du selecteur de Status (options du DOM).
    // ============================================================
    const optionsStatus = await page.evaluate(() => [...document.querySelectorAll("select.k2-in.st-sel option")]
      .map((o2) => (o2.textContent || "").trim()).filter(Boolean));
    o.mesure("s17_options_status", optionsStatus);
    const aBezahlt = optionsStatus.some((s) => /Ausfallschicht bezahlt/i.test(s));
    const aStorniert = optionsStatus.some((s) => /^Storniert$/i.test(s));
    o.ok(aBezahlt, `option « Ausfallschicht bezahlt » presente dans le selecteur${aBezahlt ? "" : " — ABSENTE"}`);
    o.ok(aStorniert, `option « Storniert » presente dans le selecteur${aStorniert ? "" : " — ABSENTE"}`);

    // ============================================================
    // (2) ACTE — bascule le jour sur « Ausfallschicht bezahlt ».
    // ============================================================
    const poseStatus = async (valeur, motif) => page.evaluate((valeur) => {
      const sel = document.querySelector("select.k2-in.st-sel");
      if (!sel) return false;
      sel.value = valeur;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, valeur).then(async (ok) => {
      if (!ok) return { ok: false };
      await o.attendre(900);
      const boite = await boiteGrundRemplir(page, o, motif);
      return { ok: true, boite };
    });

    const s1 = await poseStatus("Ausfallschicht bezahlt", "S17 confirmation — Ali prevenu trop tard, route deja faite");
    o.ok(s1.ok, `statut « Ausfallschicht bezahlt » pose sur le jour${s1.ok ? "" : " — selecteur introuvable"}`);
    o.mesure("s17_pose_bezahlt", s1);
    await o.attendre(1500);

    // ============================================================
    // (3) Lecture de la cloche sous le role Mitarbeiter (temoin).
    // ============================================================
    const roleMa1 = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMa1.ok, `role « Mitarbeiter » (temoin) actif${roleMa1.ok ? "" : ` — ${roleMa1.grund}`}`);
    let titreBezahlt = null, texteBezahlt = null;
    if (roleMa1.ok) {
      const cloche1 = await clocheLire(page, o);
      o.mesure("s17_cloche_apres_bezahlt", cloche1);
      const ligneBs = cloche1.titres.findIndex((t, i) => (cloche1.textes[i] || "").includes(BAUSTELLE) || /Ausfall|storniert/i.test(t));
      titreBezahlt = ligneBs >= 0 ? cloche1.titres[ligneBs] : (cloche1.titres[0] || null);
      texteBezahlt = ligneBs >= 0 ? cloche1.textes[ligneBs] : (cloche1.textes[0] || null);
      o.ok(cloche1.ouvert, `panneau de notifications ouvrable sous le role Mitarbeiter${cloche1.ouvert ? "" : " — bouton cloche introuvable"}`);
      o.ok(!!titreBezahlt && /Ausfall/i.test(titreBezahlt || ""),
        `titre de la cloche apres « Ausfallschicht bezahlt » : « ${titreBezahlt}» — attendu « Ausfall · bezahlt »`
        + (titreBezahlt && /Ausfall/i.test(titreBezahlt) ? "" : " — NE CONTIENT PAS « Ausfall »"));
    }

    // ============================================================
    // (4) ACTE — meme jour, bascule sur « Storniert ».
    // ============================================================
    const roleEl2 = await profilWechseln(page, o, "Einsatzleitung");
    o.ok(roleEl2.ok, `retour role « Einsatzleitung »${roleEl2.ok ? "" : ` — ${roleEl2.grund}`}`);
    if (roleEl2.ok) {
      await naviZu(page, o, "PLANUNG", "Wochenplan");
      await o.attendre(1500);
      // Rouvre le Kasten (le detail se replie parfois au changement de role).
      await page.evaluate((nom) => {
        const cartes = [...document.querySelectorAll(".k2")];
        const carte = cartes.find((c) => (c.innerText || "").includes(nom));
        if (carte) { const h = carte.querySelector(".k2-titre, .k2-head, button"); if (h) h.click(); }
      }, BAUSTELLE);
      await o.attendre(1000);
    }
    const s2 = await poseStatus("Storniert", "S17 confirmation — Ionut prevenu a temps");
    o.ok(s2.ok, `statut « Storniert » pose sur le meme jour${s2.ok ? "" : " — selecteur introuvable"}`);
    o.mesure("s17_pose_storniert", s2);
    await o.attendre(1500);

    // ============================================================
    // (5) Lecture de la cloche — le titre doit DIFFERER du precedent.
    // ============================================================
    const roleMa2 = await profilWechseln(page, o, "Mitarbeiter");
    o.ok(roleMa2.ok, `role « Mitarbeiter » (temoin) actif (2e lecture)${roleMa2.ok ? "" : ` — ${roleMa2.grund}`}`);
    let titreStorniert = null;
    if (roleMa2.ok) {
      const cloche2 = await clocheLire(page, o);
      o.mesure("s17_cloche_apres_storniert", cloche2);
      const ligneBs2 = cloche2.titres.findIndex((t, i) => (cloche2.textes[i] || "").includes(BAUSTELLE) || /Ausfall|storniert/i.test(t));
      titreStorniert = ligneBs2 >= 0 ? cloche2.titres[ligneBs2] : (cloche2.titres[0] || null);
      o.ok(cloche2.ouvert, `panneau de notifications ouvrable (2e lecture)${cloche2.ouvert ? "" : " — bouton cloche introuvable"}`);
      o.ok(!!titreStorniert && /storniert/i.test(titreStorniert || ""),
        `titre de la cloche apres « Storniert » : « ${titreStorniert} » — attendu « Baustelle storniert »`
        + (titreStorniert && /storniert/i.test(titreStorniert) ? "" : " — NE CONTIENT PAS « storniert »"));
    }

    // ============================================================
    // (6) LE VERDICT DU CORRECTIF — les deux titres DOIVENT DIFFERER
    //     (le defaut mesure le 04→05.09 : la MEME phrase pour les deux).
    // ============================================================
    const titresDifferent = !!(titreBezahlt && titreStorniert && titreBezahlt !== titreStorniert);
    o.mesure("s17_titres_compares", { titreBezahlt, titreStorniert, titresDifferent });
    o.ok(titresDifferent,
      `LES DEUX TITRES DIFFERENT (« ${titreBezahlt} » ≠ « ${titreStorniert} ») — le defaut du 04→05.09 etait une seule et meme phrase pour les deux`
      + (titresDifferent ? "" : " — IDENTIQUES (defaut non corrige, ou non mesure)"));

    // Cellules non jouees ce passage, nommees plutot qu'evacuees :
    bilan.actes.push({ acte: "Lohn-Monat Ali 148,50 € / Ionut 0,00 €", verdikt: "NON JOUE — tenu par banc (agenten-szenario-s17…, cas 1-4), non rejoue a l'ecran par manque de temps dans ce passage" });
    bilan.actes.push({ acte: "Material / Unterkunft / Fahrgemeinschaft (cascade)", verdikt: "NON JOUE — meme raison, deja NON LUE au lauf precedent, S17.fix.json rapporte les portes VERIFIEES DANS LE CODE (faux_rouges), jamais rejouees a l'ecran" });
    bilan.actes.push({ acte: "Defizit-Analyse 166,50 € / Verursacher KD-NORD", verdikt: "NON JOUE — doctrine ecrite (statistik/logic.js l.964) dit qu'une journee a recette nulle est « erloesFehlt », jamais « defizit » : question ouverte pour le propriétaire (S17.fix.json, offen), non re-jouee ici" });
    bilan.actes.push({ acte: "Deux statuts sur DEUX PERSONNES du MEME jour", verdikt: "STRUCTURELLEMENT IMPOSSIBLE (ouvert) — status vit sur week.blocks[bi].days[d].status, pas sur la personne (S17.fix.json, offen) ; cette sonde bascule donc LE MEME jour successivement, pour lire les deux titres" });

    o.mesure("s17_bilan", bilan);
  },
};
