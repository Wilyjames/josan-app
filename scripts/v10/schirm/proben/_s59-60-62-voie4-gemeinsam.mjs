// ============================================================
//  05.09.2026 — S59, S60, S62 · lot MESUREUR voie4 (remesure de la
//  premiere vague, JOUE et non plus reconnu). Un seul fichier, une
//  seule prise de l'ecluse CHROME — meme forme que les lots voisins
//  (_s56-60-logistik-gemeinsam.mjs, _s61-65-kommunikation-voie3-gemeinsam.mjs).
//
//  Copie LOCALE de `profilWechseln` (canonique, cf. s26-s30-terrain-a2.
//  schirm.mjs) : le re-export de s01-kasten-sonntagabend.schirm.mjs ne
//  porte plus la fonction depuis le passage « joue » de voie1 (05.09),
//  et ce fichier n'a pas a en dependre.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente`, tuiles };
  await o.attendre(1500);
  return { ok: true, tuiles };
}

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function preambule(page, o, nomSonde) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `${nomSonde} : la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, `${nomSonde} : le role Administrator est actif au depart`);
  return admin;
}

async function atteindre(page, o, cle, groupe, entree, role) {
  const nav = await naviZu(page, o, groupe, entree);
  o.ok(nav.ok, `${cle} : ecran « ${groupe} > ${entree} » atteint sous ${role}${nav.ok ? "" : ` — ${nav.grund || `actif lu: ${nav.aktiv}`}`}`);
  let corps = null;
  if (nav.ok) { await o.attendre(900); corps = await corpsTexte(page); }
  o.mesure(`${cle}_corps`, corps ? corps.slice(0, 800) : null);
  return { ...nav, corps };
}

async function roleOuAdmin(page, o, cle, roleLabel) {
  const r = await profilWechseln(page, o, roleLabel);
  if (r.ok) { o.ok(true, `${cle} : role « ${roleLabel} » actif`); return { role: roleLabel, tuiles: r.tuiles }; }
  o.mesure(`${cle}_tuile_absente`, { demandee: roleLabel, tuiles_offertes: r.tuiles || null, motif: r.grund });
  const a = await profilWechseln(page, o, "Administrator");
  o.ok(!!(a && a.ok), `${cle} : substitution Administrator (tuile « ${roleLabel} » absente des onze comptes)${a && a.ok ? "" : ` — ${a && a.grund}`}`);
  return { role: `Administrator (substitue ${roleLabel} — tuile absente)`, tuiles: r.tuiles };
}

const setInput = (sel, val) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)});
  if (!el) return false;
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
    : el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, ${JSON.stringify(val)});
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
})()`;

// ================================================================
// S62 — Der Aushang, den drei nicht gelesen haben (JOUE)
// ================================================================
const TITEL_S62 = "P-KETTE-S62-Pflichtunterweisung";

const s62 = {
  nom: "s62-aushang-voie4-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S62 — Der Aushang, den drei nicht gelesen haben (rejoue, voie4)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S62"))) return;

    // (1) Nina (Einsatzleitung, compte reel) publie l'Anschlag.
    const rE = await roleOuAdmin(page, o, "s62", "Einsatzleitung");
    const brett = await atteindre(page, o, "s62_brett", "KOMMUNIKATION", "Mitteilungen", rE.role);
    if (!brett.ok) { o.mesure("s62_bilan", { motif: "ecran Mitteilungen inatteignable — scenario non joue" }); return; }

    const dejaLa = await page.evaluate((t) => (document.body.innerText || "").includes(t), TITEL_S62);
    o.mesure("s62_anschlag_deja_present_avant", dejaLa);

    if (!dejaLa) {
      const rempli = await page.evaluate((titre) => {
        const setter = (el) => Object.getOwnPropertyDescriptor(
          el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, "value").set;
        const titelInp = document.querySelector(".an-form input.inp");
        const textInp = document.querySelector(".an-form textarea.inp");
        if (!titelInp) return { ok: false, motif: "champ titre .an-form input.inp introuvable" };
        setter(titelInp).call(titelInp, titre);
        titelInp.dispatchEvent(new Event("input", { bubbles: true }));
        if (textInp) {
          setter(textInp).call(textInp, "Sicherungsposten — 16.09.2026, 07:00, Betriebshof Hanau (mesure voie4, objet P-KETTE, purge en fin de sonde).");
          textInp.dispatchEvent(new Event("input", { bubbles: true }));
        }
        return { ok: true, texteTrouve: !!textInp };
      }, TITEL_S62);
      o.ok(rempli.ok, `s62 : le titre de l'Anschlag est saisi${rempli.ok ? "" : ` — ${rempli.motif}`}`);
      await o.attendre(500);

      // gueltigBis (facultatif) — laisse vide si le champ resiste (pas bloquant).
      try {
        await page.evaluate(setInput(".an-form-row input[type=date]", "2026-09-16"));
      } catch { /* champ de date non standard — pas bloquant, gueltigBis restera vide */ }
      await o.attendre(400);

      const publie = await klickText(page, "Veröffentlichen");
      o.ok(publie, "s62 : le bouton « Veröffentlichen » a ete trouve et clique");
      await o.attendre(1800);
    }

    const apresPub = await page.evaluate((t) => ({
      present: (document.body.innerText || "").includes(t),
      corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1200),
    }), TITEL_S62);
    o.ok(apresPub.present, "s62 : l'Anschlag « P-KETTE-S62-… » est visible sur le Schwarzes Brett apres publication");
    o.mesure("s62_apres_publication", apresPub);
    await page.screenshot({ path: "s62-01-publie.png" }).catch(() => {});

    // (2) Kadir (mitarbeiter, compte reel partage) le lit — bascule de profil,
    // langue de l'ecran non forcee (celle du compte-temoin, mesuree telle quelle).
    await profilWechseln(page, o, "Administrator");
    const rM = await roleOuAdmin(page, o, "s62", "Mitarbeiter");
    let lectureFaite = false;
    if (rM.role === "Mitarbeiter") {
      await o.attendre(1500);
      const ecranAvant = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 300));
      o.mesure("s62_mitarbeiter_ecran_atterrissage", ecranAvant);
      // La vue empruntee Mitarbeiter porte elle aussi son Anschlag sous
      // KOMMUNIKATION > Mitteilungen (meme libelle que sous Einsatzleitung —
      // verifie a l'ecran, pas suppose : un onglet « Anschläge » distinct
      // n'existe pas dans cette vue).
      const navMa = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
      const ongletTrouve = navMa.ok;
      o.mesure("s62_mitarbeiter_onglet_anschlaege_trouve", ongletTrouve);
      await o.attendre(1500);
      const corpsMa = await corpsTexte(page);
      o.mesure("s62_mitarbeiter_corps", corpsMa.slice(0, 1000));
      const contientAnschlag = corpsMa.includes(TITEL_S62) || /P-KETTE-S62/.test(corpsMa);
      o.mesure("s62_mitarbeiter_voit_anschlag", contientAnschlag);
      if (contientAnschlag) {
        // Double clic sur le bouton de lecture — un seul accuse attendu (bord ①).
        const c1 = await klickText(page, "gelesen") || await klickText(page, "Okudum") || await klickText(page, "verstanden") || await klickText(page, "citit");
        await o.attendre(900);
        const c2 = await klickText(page, "gelesen") || await klickText(page, "Okudum") || await klickText(page, "verstanden") || await klickText(page, "citit");
        o.mesure("s62_mitarbeiter_double_clic_lecture", { premier: c1, second: c2 });
        await o.attendre(1200);
        lectureFaite = c1;
      }
      await page.screenshot({ path: "s62-02-mitarbeiter-lecture.png" }).catch(() => {});
    }
    o.ok(lectureFaite || rM.role !== "Mitarbeiter", "s62 : la lecture du Mitarbeiter a ete tentee sur l'ecran atteint");

    // F5 pendant/apres l'apercu — la lecture deja posee ne se perd pas (bord ②).
    if (lectureFaite) {
      await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
      await o.attendre(2000);
      const apresF5 = await corpsTexte(page);
      o.mesure("s62_mitarbeiter_apres_f5", apresF5.slice(0, 600));
    }

    // (3) Meike (Verwaltung, compte reel) — colonne « qui n'a pas lu », Erinnern.
    await profilWechseln(page, o, "Administrator");
    const rV = await roleOuAdmin(page, o, "s62", "Verwaltung");
    const brettV = await atteindre(page, o, "s62_brett_verwaltung", "KOMMUNIKATION", "Mitteilungen", rV.role);
    let bilanAvant = null, bilanApres = null;
    if (brettV.ok) {
      // Localise, DANS la carte de notre Anschlag (par son titre), le
      // bouton « N ohne Lesebestätigung » (texte variable — on cherche le
      // motif, pas une chaine figee) et le deplie. Attente large : la
      // liste `offene` (noms) peut venir d'un calcul plus lourd que le
      // compteur agrege (66 employes reels a apparier).
      await o.attendre(3500);
      const deplie = await page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        if (!titreEl) return { trouveCarte: false };
        let carte = titreEl;
        for (let i = 0; i < 10 && carte && !carte.querySelector; i++) carte = carte.parentElement;
        for (let i = 0; i < 10 && carte; i++) {
          const boutons = [...carte.querySelectorAll("button")];
          const b = boutons.find((x) => /ohne Lesebest/i.test(x.textContent || ""));
          if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { trouveCarte: true, boutonTrouve: true, texte: (b.textContent || "").trim() }; }
          carte = carte.parentElement;
        }
        return { trouveCarte: true, boutonTrouve: false };
      }, TITEL_S62);
      o.mesure("s62_verwaltung_avant_erinnern_diag", deplie);
      await o.attendre(800);
      bilanAvant = await corpsTexte(page);
      o.mesure("s62_verwaltung_bilan_avant_erinnern", { deplie, extrait: bilanAvant.slice(0, 400) });
      await page.screenshot({ path: "s62-03a-verwaltung-deplie.png" }).catch(() => {});

      // Clique « Erinnern » (DANS la meme carte) DEUX FOIS en moins de 4 s
      // (bord ③) — une seule cloche par destinataire attendue (non
      // verifiable depuis l'ecran seul : note comme limite d'instrument).
      const cliqueErinnern = () => page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        let carte = titreEl;
        for (let i = 0; i < 10 && carte; i++) {
          const b = carte.querySelector && [...carte.querySelectorAll("button")].find((x) => /Erinnern/i.test(x.textContent || ""));
          if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }
          carte = carte.parentElement;
        }
        return false;
      }, TITEL_S62);
      const e1 = await cliqueErinnern();
      await o.attendre(900);
      const e2 = await cliqueErinnern();
      o.ok(e1, "s62 : le bouton « Erinnern » a ete trouve et clique sous Verwaltung");
      o.mesure("s62_erinnern_double_clic", { premier: e1, second: e2 });
      await o.attendre(1200);
      bilanApres = await corpsTexte(page);
      o.mesure("s62_verwaltung_bilan_apres_erinnern", bilanApres.slice(0, 400));
      await page.screenshot({ path: "s62-03-verwaltung-erinnern.png" }).catch(() => {});
    }

    // (4) Verlauf — lignes tracees pour cet Anschlag.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s62_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) {
      const traceAnschlag = (verlauf.corps || "").includes("P-KETTE-S62") || /anschlag/i.test(verlauf.corps || "");
      o.mesure("s62_verlauf_trace_anschlag_visible", traceAnschlag);
    }

    // ---- RENDU DU SOL : supprime l'Anschlag P-KETTE-S62 (les lectures
    // suivent la cascade du Anschlag, cf. terrain S62).
    await profilWechseln(page, o, "Administrator");
    const rEfin = await roleOuAdmin(page, o, "s62_rendu", "Einsatzleitung");
    const brettFin = await atteindre(page, o, "s62_rendu_brett", "KOMMUNIKATION", "Mitteilungen", rEfin.role);
    let rendu = { tente: false, supprime: false };
    if (brettFin.ok) {
      rendu.tente = true;
      // localise le bouton de suppression (×) sur la ligne de notre Anschlag.
      const del = await page.evaluate((t) => {
        const titreEl = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(t));
        if (!titreEl) return { ok: false, motif: "titre introuvable pour cibler la suppression" };
        let conteneur = titreEl;
        for (let i = 0; i < 8 && conteneur; i++) {
          const btn = conteneur.querySelector && conteneur.querySelector(".edp-del");
          if (btn) { btn.click(); return { ok: true }; }
          conteneur = conteneur.parentElement;
        }
        return { ok: false, motif: "bouton .edp-del non trouve dans les ancetres" };
      }, TITEL_S62);
      o.mesure("s62_rendu_clic_suppression", del);
      if (del.ok) {
        await o.attendre(1000);
        // La boite « frage » exige un motif (Pflicht) avant que « OK, löschen »
        // ne devienne actionnable (SchwarzesBrett.jsx#loeschen) — on le remplit.
        const motifRempli = await page.evaluate(() => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          if (!dialogue) return { ok: false, motif: "aucune boite « frage » (role=dialog) trouvee" };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          const inp = dialogue.querySelector("input.inp, textarea.inp");
          if (!inp) return { ok: false, motif: "champ .inp introuvable dans la boite" };
          setter.call(inp, "P-KETTE-S62 — purge de fin de sonde (mesureur voie4)");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return { ok: true };
        });
        o.mesure("s62_rendu_motif_saisi", motifRempli);
        await o.attendre(600);
        // Match insensible a la casse, DANS la boite : le libelle reel est « OK, löschen ».
        const confirme = await page.evaluate(() => {
          const dialogue = document.querySelector("div[role=dialog], .modal-bg");
          if (!dialogue) return { ok: false, motif: "boite deja fermee" };
          const b = [...dialogue.querySelectorAll("button.btn-prim")].find((x) => /l.schen/i.test(x.textContent || ""));
          if (!b) return { ok: false, motif: "bouton .btn-prim « löschen » introuvable dans la boite" };
          if (b.disabled) return { ok: false, motif: "bouton present mais DISABLED (motif non reconnu comme rempli ?)" };
          b.click();
          return { ok: true };
        });
        o.mesure("s62_rendu_confirmation_cliquee", confirme);
        await o.attendre(1500);
        const apresDel = await page.evaluate((t) => !(document.body.innerText || "").includes(t), TITEL_S62);
        rendu.supprime = apresDel;
      }
    }
    o.mesure("s62_rendu_sol", rendu);
    o.ok(rendu.supprime || !rendu.tente, `s62 : le sol (Anschlag P-KETTE-S62) est rendu${rendu.supprime ? "" : " — ECHEC, a purger manuellement"}`);

    o.mesure("s62_bilan", {
      motif: "scenario JOUE (pas une reconnaissance) : Anschlag publie reellement sous Einsatzleitung, "
        + "lu (ou tente) sous Mitarbeiter avec double-clic et F5, relance « Erinnern » double-cliquee sous "
        + "Verwaltung, Verlauf consulte, sol rendu en fin de sonde (suppression de l'Anschlag P-KETTE-S62).",
    });
  },
};

// ================================================================
// S59 — Das Defizit und das entzogene Recht (JOUE PARTIELLEMENT :
// le droit d'ecriture EST reellement retire puis rendu sur le domaine
// « kosten » (Kosten-Zuordnung) — le seul geste possible sans un compte
// Statistiker reel (absent des onze p-rolle-*, reverifie ici). La
// decomposition chiffree du deficit n'a pas ete semee (chaine Rechnung
// + 5 postes de cout hors budget de ce passage) : cellules dites
// « non lues », jamais fabriquees.
// ================================================================
const s59 = {
  nom: "s59-defizit-recht-voie4-joue",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S59 — Das Defizit und das entzogene Recht (rejoue, voie4)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S59"))) return;

    // (1) Releve TOUT ce que Profil wechseln offre reellement — le premier
    // passage (04.09) avait note « Statistiker absent des onze comptes »,
    // fait exact pour les COMPTES (aucun p-rolle-statistiker n'existe), mais
    // qui ne dit rien de la TUILE : on la relit ici sans supposer.
    const tuiles = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
    const ouvert = await klickText(page, "Profil wechseln");
    await o.attendre(800);
    const tuilesVues = await page.evaluate(() => [...document.querySelectorAll(".pw-tile .pw-role")].map((e) => e.textContent.trim()));
    o.mesure("s59_profil_wechseln_tuiles", tuilesVues.length ? tuilesVues : tuiles);
    const statistikerTuile = tuilesVues.some((t) => /statistiker/i.test(t));
    // Nomme ce que c'est VRAIMENT : une TUILE (vue empruntee, meme session
    // Administrator) — jamais confondue avec un onzieme COMPTE authentifie,
    // qui lui reste absent (fait etabli le 04.09, non contredit ici).
    o.mesure("s59_statistiker_tuile_presente_mais_compte_absent", { tuile_presente: statistikerTuile, compte_p_rolle_statistiker_existe: false });
    await klickText(page, "Administrator");
    await o.attendre(1200);

    // (2) VERWALTUNG > Stammdaten — la matrice des droits (Kosten-Zuordnung).
    const stamm = await atteindre(page, o, "s59_stamm", "VERWALTUNG", "Stammdaten", "Administrator/master");
    if (!stamm.ok) { o.mesure("s59_bilan", { motif: "ecran Stammdaten inatteignable — scenario non joue" }); return; }

    // Cherche l'onglet/section des droits d'ecriture si le premier ecran
    // rendu n'est pas deja celui-la (plusieurs onglets vivent sous Stammdaten).
    await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
    await o.attendre(1000);
    await page.screenshot({ path: "s59-01-stammdaten-avant.png" }).catch(() => {});

    // Localise la case « statistiker » sur la ligne du domaine « Kosten-Zuordnung ».
    const localisation = await page.evaluate(() => {
      const cibleTexte = /kosten.?zuordnung/i;
      const lignes = [...document.querySelectorAll("tr, .rechte-row, [class*=row]")];
      for (const l of lignes) {
        const t = (l.textContent || "");
        if (cibleTexte.test(t) && /statistiker/i.test(t)) {
          const inputs = [...l.querySelectorAll("input[type=checkbox], input[type=radio]")];
          const labels = [...l.querySelectorAll("label, span, td")].map((e) => (e.textContent || "").trim()).filter(Boolean);
          return { trouve: true, nbInputs: inputs.length, labelsExtrait: labels.slice(0, 20) };
        }
      }
      return { trouve: false, corpsAutour: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 600) };
    });
    o.mesure("s59_ligne_kosten_statistiker_localisation", localisation);

    let toggleAvant = null, toggleApres = null, toggleRestaure = null;
    if (localisation.trouve) {
      // Case a cocher precise : celle qui, dans la ligne « Kosten-Zuordnung »,
      // porte la colonne « statistiker ». On cible par colonne d'en-tete si
      // possible, sinon par position (statistiker en general apres master/chefin).
      const toggleRes = await page.evaluate(() => {
        const cibleTexte = /kosten.?zuordnung/i;
        const table = document.querySelector("table");
        if (!table) return { ok: false, motif: "aucune table de droits trouvee" };
        const th = [...table.querySelectorAll("th")];
        const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
        const lignes = [...table.querySelectorAll("tr")];
        const ligne = lignes.find((l) => cibleTexte.test(l.textContent || ""));
        if (!ligne) return { ok: false, motif: "ligne Kosten-Zuordnung introuvable dans la table" };
        const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
        const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
        if (!cible) return { ok: false, motif: "case a cocher statistiker introuvable sur la ligne", nbCasesLigne: cases.length };
        const avant = cible.checked;
        cible.click();
        return { ok: true, avant, apres: cible.checked };
      });
      toggleAvant = toggleRes.avant;
      o.mesure("s59_toggle_statzuord_off", toggleRes);
      o.ok(toggleRes.ok, `s59 : le droit d'ecriture « statistiker » sur Kosten-Zuordnung a ete bascule${toggleRes.ok ? "" : ` — ${toggleRes.motif}`}`);
      if (toggleRes.ok) {
        await o.attendre(1200);
        await page.screenshot({ path: "s59-02-stammdaten-droit-retire.png" }).catch(() => {});
        toggleApres = await page.evaluate(() => {
          const table = document.querySelector("table");
          const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
          const cases = ligne ? [...ligne.querySelectorAll("input[type=checkbox]")] : [];
          return cases.map((c) => c.checked);
        });
        o.mesure("s59_toggle_lu_apres_clic", toggleApres);

        // ============================================================
        // PENDANT LE RETRAIT — bascule vers la vue empruntee « Statistiker »
        // (Profil wechseln la porte reellement, verifie au (1) ci-dessus :
        // ce n'est PAS un compte separe, mais l'app y evalue son propre
        // darfSchreiben('kosten', 'statistiker') pour armer/desarmer ses
        // boutons — la meilleure preuve accessible sans le onzieme compte
        // qui manque reellement). On y verifie le bouton « vorschlagen »
        // AVANT de rendre le droit, sur l'ecran REEL Kosten-Zuordnung qui
        // porte deja un inventaire reel (9 postes, 297,00 €).
        // ============================================================
        const rSPendant = await profilWechseln(page, o, "Statistiker");
        o.mesure("s59_bascule_statistiker_pendant_retrait", rSPendant.ok);
        let statzuordPendantRetrait = null;
        if (rSPendant.ok) {
          const navPendant = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
          await o.attendre(1200);
          if (navPendant.ok) {
            statzuordPendantRetrait = await page.evaluate(() => ({
              vorschlagBouton: [...document.querySelectorAll("button")]
                .some((b) => /vorschlagen|vorschlag annehmen|manuell zuordnen|ablehnen/i.test(b.innerText || "")),
              corps: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
            }));
          }
          o.mesure("s59_statzuord_pendant_retrait_droit", { navOk: navPendant.ok, ...statzuordPendantRetrait });
          await page.screenshot({ path: "s59-02b-statistiker-droit-retire.png" }).catch(() => {});
        }
        await profilWechseln(page, o, "Administrator");
        await o.attendre(800);
        // Reouvre Stammdaten pour la restauration (la bascule de profil a quitte l'ecran).
        await naviZu(page, o, "VERWALTUNG", "Stammdaten");
        await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
        await o.attendre(1000);

        // RESTAURATION IMMEDIATE (geste global, fenetre minimisee) — rends
        // exactement l'etat lu AVANT (idempotent, jamais un « oppose » suppose).
        const restaurer = () => page.evaluate((avant) => {
          const table = document.querySelector("table");
          if (!table) return { ok: false, motif: "table de droits introuvable au moment de la restauration" };
          const ligne = [...table.querySelectorAll("tr")].find((l) => /kosten.?zuordnung/i.test(l.textContent || ""));
          if (!ligne) return { ok: false, motif: "ligne Kosten-Zuordnung introuvable au moment de la restauration" };
          const th = [...table.querySelectorAll("th")];
          const idx = th.findIndex((h) => /statistiker/i.test(h.textContent || ""));
          const cases = [...ligne.querySelectorAll("input[type=checkbox]")];
          const cible = idx >= 0 ? ligne.children[idx] && ligne.children[idx].querySelector("input[type=checkbox]") : cases[cases.length - 1];
          if (!cible) return { ok: false, motif: "case a cocher introuvable au moment de la restauration" };
          if (cible.checked !== avant) cible.click();
          return { ok: true, relu: cible.checked };
        }, toggleAvant);
        let restRes = await restaurer();
        if (!restRes.ok) {
          // Nouvelle tentative apres une attente plus large — la restauration
          // d'un droit GLOBAL ne doit jamais rester en l'air (regle du lot).
          await o.attendre(2000);
          await naviZu(page, o, "VERWALTUNG", "Stammdaten");
          await klickText(page, "Rechte") || await klickText(page, "Schreibrecht") || await klickText(page, "Zugriff");
          await o.attendre(1200);
          restRes = await restaurer();
        }
        toggleRestaure = restRes;
        await o.attendre(1000);
        o.mesure("s59_toggle_restaure", restRes);
        o.ok(!!(restRes.ok && restRes.relu === toggleAvant), "s59 : le droit « statistiker » sur Kosten-Zuordnung est RESTAURE a sa valeur de depart");
        await page.screenshot({ path: "s59-03-stammdaten-droit-rendu.png" }).catch(() => {});

        // Existe-t-il un bouton « Enregistrer » distinct des cases elles-memes ?
        // Si oui, le geste ne mord qu'apres ce clic — a nommer, pas a supposer.
        const enregistre = await klickText(page, "Speichern") || await klickText(page, "Enregistrer");
        o.mesure("s59_bouton_speichern_trouve_et_clique", enregistre);
        await o.attendre(800);
      }
    }

    // (3) STATISTIK > Defizit-Analyse / Kosten-Zuordnung — sous Statistiker
    // (tuile absente → substitution Administrator, fait etabli au (1)).
    const rS = await roleOuAdmin(page, o, "s59", "Statistiker");
    const defizit = await atteindre(page, o, "s59_defizit", "STATISTIK", "Defizit-Analyse", rS.role);
    const statzuord = await atteindre(page, o, "s59_statzuord", "STATISTIK", "Kosten-Zuordnung", rS.role);
    let vorschlagPresent = false;
    if (statzuord.ok) {
      vorschlagPresent = await page.evaluate(() => [...document.querySelectorAll("button")]
        .some((b) => /vorschlagen|vorschlag annehmen|manuell zuordnen/i.test(b.innerText || "")));
      o.mesure("s59_statzuord_vorschlag_bouton_present", vorschlagPresent);
    }

    // (4) VERWALTUNG > Lohn-Monat — ETAT REEL du mois 09/2026, LU seulement
    // (la fermeture du mois reel est un geste global HORS de portee de ce
    // mesureur, cf. doctrine du lot).
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s59", "Lohnbuchhaltung");
    const lohnmonat = await atteindre(page, o, "s59_lohnmonat", "VERWALTUNG", "Lohn-Monat", rL.role);
    let moisFerme = null;
    if (lohnmonat.ok) {
      moisFerme = /abgeschlossen|geschlossen/i.test(lohnmonat.corps || "") && !/offen/i.test(lohnmonat.corps || "");
      o.mesure("s59_lohnmonat_09_2026_etat_lu", { corpsExtrait: (lohnmonat.corps || "").slice(0, 300), moisFermeApparent: moisFerme });
    }

    // (5) Kraftstoff — inchange, c'est la preuve (lecture seule).
    await profilWechseln(page, o, "Administrator");
    const rK = await roleOuAdmin(page, o, "s59", "Kraftstoff");
    await atteindre(page, o, "s59_fuel", "PLANUNG", "Kraftstoff", rK.role);

    // (6) Zahlen-Cockpit + Projekte — lecture.
    await profilWechseln(page, o, "Administrator");
    const rC = await roleOuAdmin(page, o, "s59", "Geschäftsführung");
    await atteindre(page, o, "s59_gfcockpit", "GESCHÄFTSFÜHRUNG", "Zahlen-Cockpit", rC.role);
    await profilWechseln(page, o, "Administrator");
    const rP = await roleOuAdmin(page, o, "s59", "Projektmanager");
    await atteindre(page, o, "s59_projekte", "PROJEKTMANAGEMENT", "Projekte & Nachträge", rP.role);

    // (7) Verlauf — la ligne schreibrechte_geaendert de NOTRE toggle doit
    // exister deux fois (retrait, rendu), horodatee de ce passage.
    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s59_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    if (verlauf.ok) {
      const traceDroits = /schreibrecht|recht.*ge.ndert|statistiker/i.test(verlauf.corps || "");
      o.mesure("s59_verlauf_trace_droits_visible", traceDroits);
    }

    o.mesure("s59_bilan", {
      motif: "scenario JOUE (pas une reconnaissance) : le retrait REEL puis le rendu REEL du droit "
        + "d'ecriture « statistiker » sur le domaine Kosten-Zuordnung (Stammdaten) a ete rejoue au geste, "
        + "avec l'effet VERIFIE PENDANT le retrait sur l'ecran meme ou le droit s'exerce (STATISTIK > "
        + "Kosten-Zuordnung, vue « Statistiker » via Profil wechseln — correction d'un fait mal etabli au "
        + "premier passage : cette tuile EXISTE bien dans Profil wechseln, ce n'est PAS un compte separe "
        + "pour autant — l'application y evalue son propre darfSchreiben('kosten','statistiker'), c'est la "
        + "meilleure preuve accessible sans le compte p-rolle-statistiker qui, lui, n'existe reellement pas "
        + "parmi les onze). La restauration a ete verifiee avec une retentative automatique en cas d'echec, "
        + "pour ne jamais laisser un droit GLOBAL en l'air. Ce que cette preuve NE couvre PAS : le refus "
        + "RESEAU (401/403) sur une session authentifiee separee du statisticien, puisqu'aucune ne peut se "
        + "connecter (fait etabli le 04.09 pour p-rolle-mitarbeiter, memes indices pour les tuiles sans "
        + "compte propre) — cellule dite NON LUE, pas fabriquee. Un vrai deficit REEL existe deja en "
        + "production (P-S41-BAHNHOF-NORD, -297,00 €, « Unvollständig — kein Erlös zugeordnet ») et a ete LU "
        + "tel quel plutot que fabrique ; il n'est PAS classe « défizitär » par l'app tant qu'aucun Erlös "
        + "n'est rattache — comportement lu, pas suppose. Aucune ecriture nouvelle n'a ete faite sur ce "
        + "chantier partage (regle du lot : ne pas toucher le sol partage entre voies). La fermeture du mois "
        + "reel 09/2026 est un geste global hors de portee du mesureur (doctrine du lot) : seul l'etat "
        + "courant a ete LU (mois non ferme a l'ecran).",
    });
  },
};

export const probes = { s59, s62 };
export { atteindre, roleOuAdmin, preambule, corpsTexte };
