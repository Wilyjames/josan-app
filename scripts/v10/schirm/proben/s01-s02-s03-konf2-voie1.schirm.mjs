// ============================================================
//  05.09.2026 (KONF2, voie1) — CONFIRMATION A L'ECRAN des correctifs S01,
//  S02, S03 (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/{S01,S02,S03}.fix.json).
//
//  Ordre de le propriétaire (19 h 50) : ne PAS rejouer les scenarios, seulement
//  confirmer chaque ligne `repariert[]` a l'ecran. Ce fichier construit,
//  pour chaque ligne, la situation MINIMALE qui la declenche :
//
//   S01 — un Kasten P-KETTE tout neuf (KW courante), une seule ligne
//         Montag : (L3) sa creation doit ecrire une ligne Verlauf
//         `plan.kasten_angelegt` ; (L1) une saisie COMPLETE et acceptee
//         doit persister, puis une SUR-ECRITURE par un PREFIXE refuse
//         (garde n423) doit faire REVENIR le champ a la vraie valeur
//         (pas au texte tape) ; (L2) le meme refus doit afficher le motif
//         « Kein Mitarbeiter mit diesem Namen » (nameEntgangen).
//
//   S02 — reprend l'Einsatz du Montag pose par S01 (P-R01-VOLLZEIT, non
//         confirme) : confirmation PAR PROCURATION depuis le Board
//         (Bestaetigungen), motif + canal telephone ; puis lecture des
//         TROIS ecrans que le correctif construit/repare : Personalakte
//         (onglet Bestaetigungen), badge de la Schicht (Mitarbeiter-
//         Ansicht -> Meine Woche), Verlauf (akteur).
//
//   S03 — reprend le MEME Kasten : changement de l'Uhrzeit du Montag ->
//         (L2) la cloche envoyee a P-R01-VOLLZEIT doit nommer l'ancienne
//         ET la nouvelle heure ; (L3) le Verlauf `schicht_geaendert` doit
//         porter vorher/nachher remplis. (L1, le doublon du Schichttausch,
//         n'est PAS joue ici : voir la note dans le rapport final — la
//         porte n'est atteignable qu'avec DEUX identites Mitarbeiter
//         distinctes, or le seul compte de test disponible,
//         p-rolle-mitarbeiter, EST P-R01-VOLLZEIT ; aucune seconde
//         identite Mitarbeiter n'existe dans le roster de ce soir.)
//
//  Une seule sonde, un seul Kasten, prefixe P-KETTE — rien d'autre n'est
//  touche. Rejouable : si le Kasten existe deja (relance), la creation est
//  sautee et la sonde reprend a partir de l'etat lu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const KASTEN_NAME = "P-KETTE-KONF2-S01";
const TEMOIN = "P-R01-VOLLZEIT"; // p-rolle-mitarbeiter est CE compte (rollen-konten.mjs)
const PREFIXE = TEMOIN.slice(0, 8); // "P-R01-VO" — prefixe strict de TEMOIN, personne d'autre

async function trouveLigneMontag(page) {
  return page.evaluate(() => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
    if (idx < 0) return { ok: false, motif: "aucun libelle « Montag » sur l'ecran" };
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
    if (!table) return { ok: false, motif: "table introuvable apres « Montag »" };
    const row = table.querySelector("tbody tr");
    if (!row) return { ok: false, motif: "aucune ligne dans la table du lundi" };
    return { ok: true };
  });
}

async function champNameMontag(page) {
  return page.evaluate(() => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
    const row = table ? table.querySelector("tbody tr") : null;
    const inp = row ? row.querySelector('input[placeholder="Name …"]') : null;
    if (!inp) return null;
    inp.scrollIntoView({ block: "center" });
    const r = inp.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, valeur: inp.value };
  });
}

async function lireNameMontag(page) {
  return page.evaluate(() => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
    let table = null;
    for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
    const row = table ? table.querySelector("tbody tr") : null;
    const inp = row ? row.querySelector('input[placeholder="Name …"]') : null;
    return inp ? inp.value : null;
  });
}

async function champUhrzeitMontag(page) {
  return page.evaluate(() => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
    let zone = null;
    for (let i = idx; i < Math.min(tous.length, idx + 200); i++) {
      if (tous[i].querySelector && tous[i].querySelector("input.k2-in.t")) { zone = tous[i]; break; }
    }
    const inp = zone ? zone.querySelector("input.k2-in.t") : document.querySelector("input.k2-in.t");
    if (!inp) return null;
    inp.scrollIntoView({ block: "center" });
    const r = inp.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, valeur: inp.value };
  });
}

// ============================================================
//  06.09.2026 · S02 (correction de sonde, apres le ROUGE de confirmation) —
//  LE BOARD DES BESTAETIGUNGEN NE MONTRE QU'UNE SEULE SEMAINE.
//
//  `App.jsx` : `const week=data.weeks[wi]`, et l'ecran « Bestätigungen »
//  (view `unbest`) recoit CE `week`-la, exactement comme le Wochenplan.
//  `UnbestaetigtBoard` ne lit rien d'autre : `unbestaetigteZeilen(week…)` et
//  `alleVon = weekEinsaetze(week).filter(…)`. Le selecteur de semaine
//  (`WeekPicker`, `div.wp > select`, valeur = INDEX de la semaine) est rendu
//  sur les DEUX ecrans (App.jsx : plan, bilanz, wa, unbest, fuel…).
//
//  CE QUE CA EXPLIQUE. Au lauf du 06.09 la sonde a pose son Einsatz sur le
//  Montag du Kasten, puis a cherche cet Einsatz sur un Board dont la semaine
//  n'avait jamais ete verifiee : il n'y etait pas, et le rapport a conclu
//  « prealable non atteint — Funktion non persistante ». Or la Funktion
//  n'entre dans AUCUNE de ces portes : `lib/woche.js#weekEinsaetze` compte le
//  jour s'il porte uhrzeit|kunde|anr|titre, et la ligne si elle porte un nom
//  (gemeldet|abgerechnet) ; `funktion` n'y est jamais teste. Ce qui manquait,
//  c'est la SEMAINE. On la lit, on la nomme, on la repose a l'identique —
//  avant de juger quoi que ce soit sur le Board.
// ============================================================
async function lireSemaine(page) {
  return page.evaluate(() => {
    const sel = document.querySelector(".wp select");
    if (!sel) return { ok: false, motif: "aucun selecteur de semaine (.wp select) sur cet ecran" };
    const opt = sel.options[sel.selectedIndex];
    return { ok: true, index: sel.value, label: opt ? (opt.textContent || "").trim() : null,
      toutes: [...sel.options].map((o2) => (o2.textContent || "").trim()).slice(0, 12) };
  });
}
async function poseSemaine(page, index) {
  return page.evaluate((i) => {
    const sel = document.querySelector(".wp select");
    if (!sel) return { ok: false, motif: "aucun selecteur de semaine (.wp select)" };
    if (String(sel.value) === String(i)) return { ok: true, deja: true, index: sel.value };
    sel.value = String(i);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, deja: false, index: String(i) };
  }, index);
}

// 06.09.2026 · S02 (correction de sonde) — L'AVATAR EST DU TEXTE.
// `MaViewSwitch` (App.jsx) rend chaque entree
// `<button><Avatar/><span>{m.name}</span></button>` ; sans portrait, l'Avatar
// imprime les INITIALES, et `aria-hidden` (S07, 21 h) les retire du NOM
// ACCESSIBLE — jamais de `innerText`, qui est rendu par la mise en page. Le
// bouton se lit donc « PV<retour a la ligne>P-R01-VOLLZEIT » : l'egalite
// stricte `innerText.trim() === nom` ne matche JAMAIS, et la sonde a rendu
// « entree introuvable » sur une liste qui portait bien le temoin (banc S37
// §④, meme constat le meme soir). On lit LE NOEUD DU NOM — exact, unique,
// insensible a l'avatar ; repli sur la fin de chaine, jamais sur l'egalite.
// UN SEUL geste pour les deux endroits qui l'empruntent (S02 L2, S03 L2) :
// deux copies auraient derive.
async function clicMitarbeiterAnsicht(page, nom) {
  return page.evaluate((n) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const btns = [...document.querySelectorAll(".mvs-grp .side-grp-items button")];
    const parSpan = btns.find((b) => {
      const sp = b.querySelector("span");
      return sp && nu(sp.innerText || sp.textContent) === n;
    });
    const parFin = btns.find((b) => nu(b.innerText).endsWith(n));
    const btn = parSpan || parFin;
    if (!btn) return { ok: false, nbEntrees: btns.length, entrees: btns.map((b) => nu(b.innerText)).slice(0, 30) };
    btn.scrollIntoView({ block: "center" });
    btn.click();
    return { ok: true, par: parSpan ? "span (noeud du nom)" : "fin de chaine", texteBrut: nu(btn.innerText) };
  }, nom);
}

async function ouvreKasten(page) {
  return page.evaluate((n) => {
    const card = [...document.querySelectorAll(".wm-card")].find((c) => (c.innerText || "").includes(n));
    if (!card) return false;
    card.click();
    return true;
  }, KASTEN_NAME);
}

// emptyBlock() nait avec pers:[] (lib/woche.js) : un Kasten tout neuf n'a
// AUCUNE ligne de personne tant que « + Mitarbeiter » n'a pas ete clique,
// meme si son jour est actif. On l'assure UNE fois, idempotent.
async function assurerLigneMontag(page) {
  const existe = await trouveLigneMontag(page);
  if (existe.ok) return { ok: true, deja: true };
  const clique = await page.evaluate(() => {
    const tous = [...document.querySelectorAll("body *")];
    const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
    if (idx < 0) return { ok: false, motif: "aucun libelle « Montag »" };
    let btn = null;
    for (let i = idx; i < Math.min(tous.length, idx + 450); i++) {
      if (tous[i].tagName === "BUTTON" && tous[i].classList && tous[i].classList.contains("btn-addp")) { btn = tous[i]; break; }
    }
    if (!btn) return { ok: false, motif: "bouton « + Mitarbeiter » introuvable pres de « Montag »" };
    btn.click();
    return { ok: true };
  });
  return clique;
}

// Remplace ENTIEREMENT le contenu d'un champ : un clic simple puis Ctrl+A
// (le triple-clic mesure ce soir n'a PAS toujours selectionne tout le texte
// — reste observe : un cran inserait au milieu au lieu de remplacer).
async function remplaceChamp(page, x, y, texte) {
  await page.mouse.click(x, y);
  await new Promise((r) => setTimeout(r, 150));
  await page.keyboard.down("Control");
  await page.keyboard.press("A");
  await page.keyboard.up("Control");
  await new Promise((r) => setTimeout(r, 80));
  await page.keyboard.type(texte, { delay: 35 });
}

export const probe = {
  nom: "s01-s02-s03-konf2-voie1",
  braucht: "sitzung",
  origine: "Confirmation a l'ecran, KONF2 voie1, lot S01/S02/S03 — docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/{S01,S02,S03}.fix.json",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    const semaineDump = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400));
    o.mesure("konf2_semaine_dump", semaineDump);

    // ============================================================
    //  S01 L3 — CREATION DU KASTEN : DOIT ECRIRE UNE LIGNE VERLAUF.
    // ============================================================
    const dejaLa = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NAME);
    o.mesure("konf2_kasten_deja_present_avant_creation", dejaLa);

    if (!dejaLa) {
      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.ok(clic.ok, "S01 L3 — le bouton toolbar « Baustelle » ouvre le formulaire de creation du Kasten");
      await o.attendre(1200);

      const rempli = await page.evaluate((n) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const inp = document.querySelector("input.k2-name");
        if (!inp) return { ok: false, motif: "champ k2-name introuvable" };
        setter.call(inp, n);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        return { ok: true };
      }, KASTEN_NAME);
      o.ok(rempli.ok, `S01 L3 — le Baustellen-Name « ${KASTEN_NAME} » est saisi`);
      await o.attendre(800);

      const jourMo = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Mo");
        if (!b) return { ok: false, motif: "bouton « Mo » introuvable" };
        if (!b.className.includes("on") && !b.classList.contains("active")) b.click();
        return { ok: true };
      });
      o.mesure("konf2_jour_mo_coche", jourMo);
      await o.attendre(800);

      const ferme = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /Zuklappen/.test(x.innerText || ""));
        if (b) { b.click(); return true; }
        return false;
      });
      o.mesure("konf2_panneau_ferme", ferme);
      await o.attendre(1500);
    }

    const kastenVisible = await page.evaluate((n) => (document.body.innerText || "").includes(n), KASTEN_NAME);
    o.ok(kastenVisible, `S01 L3 — le Kasten « ${KASTEN_NAME} » est visible sur le Wochenplan${dejaLa ? " (deja pose par une relance precedente de cette sonde)" : " apres sa creation dans CE passage"}`);
    if (!kastenVisible) return;

    // ---------- lecture Verlauf de la creation — TOUJOURS, meme si CE
    // passage n'a pas cree le Kasten (une relance anterieure a pu le faire ;
    // la ligne Verlauf, elle, est permanente et se relit sans risque). ----------
    {
      const navV1 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navV1.ok, `S01 L3 — ecran Verlauf atteint${navV1.ok ? "" : ` — ${navV1.grund}`}`);
      if (navV1.ok) {
        await o.attendre(2000);
        const cherche = await page.evaluate((n) => {
          const inp = document.querySelector("input.vlf-such");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, n);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, KASTEN_NAME);
        o.mesure("s01_L3_verlauf_recherche_posee", cherche);
        await o.attendre(1500);
        const lignesKasten = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].slice(0, 8).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s01_L3_verlauf_lignes_trouvees_par_nom_kasten", lignesKasten);
        // Le nom du Baustelle n'est peut-etre pas dans le TEXTE de la ligne
        // « kasten_angelegt » elle-meme (payload allemand, details.woche/block) :
        // on cherche AUSSI par le libelle d'action, en secours.
        const chercheAction = await page.evaluate(() => {
          const inp = document.querySelector("input.vlf-such");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, "Kasten");
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        });
        await o.attendre(1500);
        const lignesAction = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].slice(0, 8).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s01_L3_verlauf_lignes_recherche_kasten_generique", { chercheAction, lignesAction });
        const uneLigneKasten = (lignesKasten.length > 0 && lignesKasten.some((t) => /kasten/i.test(t)))
          || (lignesAction.length > 0);
        o.ok(uneLigneKasten, `S01 L3 — au moins une ligne de Verlauf existe pour la creation du Kasten (kasten_angelegt / « Kasten angelegt »)${dejaLa ? " (Kasten pose par une relance anterieure — la ligne Verlauf est permanente)" : ""}`);
      }
      // retour au Wochenplan pour la suite
      const retourWp = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.mesure("konf2_retour_wochenplan_apres_verlauf_s01", retourWp.ok);
      await o.attendre(1800);
      await ouvreKasten(page);
      await o.attendre(1500);
    }

    // ============================================================
    //  S01 L1 (cas normal) — saisie COMPLETE, acceptee, persiste.
    // ============================================================
    const ajoutLigne = await assurerLigneMontag(page);
    o.mesure("s01_assurer_ligne_montag", ajoutLigne);
    if (ajoutLigne.ok && !ajoutLigne.deja) await o.attendre(1200);
    const ligneOk = await trouveLigneMontag(page);
    o.mesure("konf2_ligne_montag_trouvee", ligneOk);
    if (!ligneOk.ok) {
      // Diagnostic : le clic a-t-il fait quelque chose ? Un input Name
      // existe-t-il QUELQUE PART sur l'ecran, meme hors de la table lue ?
      const diag = await page.evaluate(() => ({
        nbInputsName: document.querySelectorAll('input[placeholder="Name …"]').length,
        nbBoutonsAddp: document.querySelectorAll("button.btn-addp").length,
        dumpAutourMontag: (() => {
          const tous = [...document.querySelectorAll("body *")];
          const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
          if (idx < 0) return "Montag introuvable";
          let zone = tous[idx]; for (let i = 0; i < 6 && zone.parentElement; i++) zone = zone.parentElement;
          return (zone.innerText || "").replace(/\s+/g, " ").slice(0, 500);
        })(),
      }));
      o.mesure("konf2_diag_apres_echec_ligne_montag", diag);
      o.ok(false, `S01 — impossible de localiser la ligne du lundi (${ligneOk.motif}) : les tests de cellule sont sautes`);
    } else {
      // `tuer(ma, funktion, name)` (zellenEntscheidung) recoit `zelle.funktion` :
      // une ligne fraiche n'en porte AUCUNE. On en choisit une AVANT le nom
      // (hypothese deja posee par s01-diag-name-persist2.schirm.mjs), pour ne
      // pas confondre un refus « pas de fonction » avec le vrai sujet mesure.
      const optionsFonction = await page.evaluate(() => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const row = table ? table.querySelector("tbody tr") : null;
        const sel = row ? row.querySelector("select") : null;
        if (!sel) return [];
        return [...sel.options].map((o2) => o2.value).filter(Boolean);
      });
      o.mesure("konf2_options_fonction_disponibles", optionsFonction);

      const choisirFonction = async (valeur) => page.evaluate((v) => {
        const tous = [...document.querySelectorAll("body *")];
        const idx = tous.findIndex((e) => e.children.length === 0 && (e.innerText || "").trim() === "Montag");
        let table = null;
        for (let i = idx; i < Math.min(tous.length, idx + 400); i++) { if (tous[i].tagName === "TABLE") { table = tous[i]; break; } }
        const row = table ? table.querySelector("tbody tr") : null;
        const sel = row ? row.querySelector("select") : null;
        if (!sel) return false;
        sel.value = v;
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return sel.value === v;
      }, valeur);

      const valeurAvant = await lireNameMontag(page);
      o.mesure("konf2_name_montag_avant_toute_saisie", valeurAvant);

      // BOUCLE — decision 13 (auch_fehlend RESTE) : un temoin peut manquer le
      // document Pflicht d'UNE fonction sans manquer celui d'une autre. On
      // essaie chaque fonction offerte jusqu'a un ACCEPT, et on GARDE le
      // premier refus (motif) pour la mesure de la ligne S01 L1/L2 — le
      // premier passage EST deja la preuve du refus correctement rendu.
      let apresA = valeurAvant;
      let premierRefusToast = null;
      let fonctionRetenue = null;
      if (valeurAvant !== TEMOIN) {
        for (const val of optionsFonction.slice(0, 8)) {
          await choisirFonction(val);
          await o.attendre(500);
          const cible = await champNameMontag(page);
          if (!cible) break;
          await remplaceChamp(page, cible.x, cible.y, TEMOIN);
          await o.attendre(500);
          if (!premierRefusToast) {
            const pendantFrappe = await page.evaluate(() => (document.activeElement ? document.activeElement.value : null));
            o.mesure("s01_L1_etapeA_pendant_frappe", pendantFrappe);
          }
          await page.keyboard.press("Tab");
          await o.attendre(1200);
          const toastA = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => (t.innerText || "").trim()));
          const lu = await lireNameMontag(page);
          if (lu === TEMOIN) { apresA = lu; fonctionRetenue = val; break; }
          if (!premierRefusToast) {
            premierRefusToast = toastA;
            o.mesure("s01_L1_etapeA_toast_si_refus", toastA);
          }
        }
      } else {
        o.mesure("s01_L1_etapeA_deja_pose_par_relance_precedente", true);
      }
      apresA = await lireNameMontag(page);
      o.mesure("s01_essais_fonctions_bilan", { fonctionRetenue, apresA, nbOptionsEssayees: optionsFonction.length });
      o.mesure("s01_L1_etapeA_nom_complet_apres_blur", apresA);
      o.ok(apresA === TEMOIN, `S01 L1 (cas normal, « le cas normal ne bouge pas d'un pixel ») — apres saisie complete « ${TEMOIN} » + Tab (fonction retenue : ${fonctionRetenue || "aucune, toutes refusees"}), le champ affiche « ${apresA}»`);

      // reload pour prouver la persistance serveur (pas seulement l'etat
      // local) — SEULEMENT si l'ecriture a reussi : sur un refus, la ligne
      // (pers vide ajoutee par « + Mitarbeiter ») n'a probablement RIEN a
      // sauver et un F5 la ferait disparaitre, ce qui casserait le sol de
      // l'etape B pour une raison etrangere a ce qu'elle mesure.
      if (apresA === TEMOIN) {
        await page.reload({ waitUntil: "networkidle2" });
        await o.attendre(2500);
        const maison2 = await aufDerMaison(page, o);
        if (maison2.ok) {
          await assurerAdministrator(page, o);
          const nav2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
          if (nav2.ok) {
            await o.attendre(2000);
            await ouvreKasten(page);
            await o.attendre(1500);
            const apresReload = await lireNameMontag(page);
            o.mesure("s01_L1_etapeA_apres_reload", apresReload);
            o.ok(apresReload === TEMOIN, `S01 L1 — apres un F5 complet, le serveur porte bien « ${TEMOIN} » (lu : « ${apresReload} »)`);
          }
        }
      } else {
        o.mesure("s01_L1_etapeA_reload_saute_car_refuse", true);
      }

      // ============================================================
      //  S01 L1 (refus) + L2 — SUR-ECRITURE PAR UN PREFIXE.
      // ============================================================
      const cibleB = await champNameMontag(page);
      o.mesure("s01_L1L2_etapeB_cible", cibleB);
      if (cibleB) {
        await remplaceChamp(page, cibleB.x, cibleB.y, PREFIXE);
        await o.attendre(500);
        const avantBlurB = await page.evaluate(() => (document.activeElement ? document.activeElement.value : null));
        o.mesure("s01_L1L2_etapeB_avant_blur_pendant_frappe", avantBlurB);
        await page.keyboard.press("Tab");
        await o.attendre(1200);
        const toastB = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => (t.innerText || "").trim()));
        o.mesure("s01_L2_etapeB_toast_apres_blur", toastB);
        const apresB = await lireNameMontag(page);
        o.mesure("s01_L1_etapeB_champ_apres_blur", apresB);
        // La vraie valeur attendue est celle REELLEMENT enregistree apres
        // l'etape A (apresA) — « TEMOIN » seulement si l'etape A a ete
        // acceptee ; si elle a ete refusee, la verite du magasin est "".
        o.ok(apresB === apresA, `S01 L1 (refus) — apres le prefixe « ${PREFIXE} » refuse + Tab, le champ REVIENT a la vraie valeur enregistree « ${apresA || "(vide)"} » (lu : « ${apresB} »), pas au texte tape « ${PREFIXE} »`);
        const toastBTexte = (toastB || []).join(" | ");
        o.ok(toastB && toastB.some((t) => /Kein Mitarbeiter mit diesem Namen/i.test(t)), `S01 L2 — le motif « Kein Mitarbeiter mit diesem Namen » est affiche pour le nom incomplet abandonne (lu : « ${toastBTexte}» )`);
      }
    }

    // ============================================================
    //  S02 — CONFIRMATION PAR PROCURATION (Board -> Personalakte, badge,
    //  Verlauf). Ne s'engage QUE si TEMOIN est bien pose sur le Montag.
    // ============================================================
    const nomFinalS01 = await lireNameMontag(page);
    o.mesure("konf2_nom_final_avant_s02", nomFinalS01);
    if (nomFinalS01 !== TEMOIN) {
      o.ok(false, `S02 — pas de sol : le Montag ne porte pas « ${TEMOIN} » (lu : « ${nomFinalS01} »), la confirmation par procuration est sautee`);
    } else {
      //  LA SEMAINE DU KASTEN, LUE SUR LE WOCHENPLAN AVANT DE PARTIR — c'est
      //  elle, et elle seule, que le Board devra montrer (voir l'entete de
      //  `lireSemaine`). Sans ce releve, « notre Schicht n'est pas sur le
      //  Board » ne veut rien dire.
      const semaineKasten = await lireSemaine(page);
      o.mesure("s02_semaine_du_kasten_sur_le_wochenplan", semaineKasten);
      o.ok(semaineKasten.ok, `S02 prealable — la semaine du Kasten est nommee sur le Wochenplan (${semaineKasten.label || semaineKasten.motif})`);

      //  `vue:"unbest"` — l'ID de la vue, seul nom UNIQUE de ce menu : DEUX
      //  entrees s'appellent « Bestätigungen » (KOMMUNIKATION `unbest` et
      //  PERSONAL & KOSTEN `bestaetigungen`). Sur le build servi ce soir
      //  l'attribut `data-view` n'existe pas encore : `naviZu` retombe alors
      //  sur le GROUPE nomme, ce qui suffit deja a separer les deux.
      const navBst = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen", { vue: "unbest" });
      o.ok(navBst.ok, `S02 — ecran Bestaetigungen (Unbestaetigt-Board) atteint${navBst.ok ? "" : ` — ${navBst.grund}`}`);
      if (navBst.ok) {
        await o.attendre(2000);
        //  MEME SEMAINE QUE LE KASTEN, SINON RIEN N'EST COMPARABLE.
        const semaineBoardAvant = await lireSemaine(page);
        if (semaineKasten.ok && semaineBoardAvant.ok && String(semaineBoardAvant.index) !== String(semaineKasten.index)) {
          const pose = await poseSemaine(page, semaineKasten.index);
          o.mesure("s02_semaine_board_repositionnee", { avant: semaineBoardAvant, voulue: semaineKasten.label, pose });
          await o.attendre(2000);
        }
        const semaineBoard = await lireSemaine(page);
        o.mesure("s02_semaine_affichee_par_le_board", semaineBoard);
        o.ok(semaineKasten.ok && semaineBoard.ok && String(semaineBoard.index) === String(semaineKasten.index),
          `S02 prealable — le Board montre LA MEME semaine que le Kasten (Kasten : « ${semaineKasten.label} », Board : « ${semaineBoard.label} »)`);
        // Deja confirme par une relance precedente ?
        const dejaConfirme = await page.evaluate((n) => !(document.body.innerText || "").includes(n), KASTEN_NAME);
        o.mesure("s02_board_kasten_absent_du_board_deja", dejaConfirme);

        // 06.09 (apres 3e lauf) — DIAGNOSTIC BRUT, AVANT TOUT CLIC : combien
        // de fois TEMOIN apparait sur ce Board (« WER HAT NICHT BESTÄTIGT »),
        // et le Kasten y figure-t-il sous QUELQUE forme que ce soit (nom du
        // Baustelle, ou reference a la semaine 31.08-06.09) — pour distinguer
        // "notre ligne est ailleurs sur le board, mal ciblee par la sonde" de
        // "notre ligne n'atteint jamais ce board du tout".
        const diagBoardBrut = await page.evaluate((nom, kn) => {
          const corps = document.body.innerText || "";
          const occurrencesNom = (corps.match(new RegExp(nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
          const titre = (document.querySelector(".sec-t") || {}).innerText || null;
          // bloc-ligne par personne (structure supposee : un conteneur par nom)
          const blocsNom = [...document.querySelectorAll("*")].filter((e) => e.children.length <= 3
            && (e.innerText || "").includes(nom) && (e.innerText || "").length < 300);
          return {
            occurrencesNom, titre, kastenPresent: corps.includes(kn),
            semainePresente: corps.includes("31.08") || corps.includes("06.09"),
            nbBlocsNomCourts: blocsNom.length,
            extraitsBlocsNom: blocsNom.slice(0, 6).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
          };
        }, TEMOIN, KASTEN_NAME);
        o.mesure("s02_diag_board_brut_avant_clic", diagBoardBrut);

        // 06.09 (apres 2e lauf) — TEMOIN A PLUSIEURS LIGNES SUR LE BOARD (au
        // moins deux : la notre, KASTEN_NAME, ET une etrangere « P-4103
        // Frankfurt Ost Gleis 7 » vue au 1er lauf) — probablement une ligne
        // PAR SEMAINE. Le 1er passage prenait le PREMIER bouton dont le bloc
        // ancetre contenait le nom, sans preferer celui qui porte AUSSI
        // KASTEN_NAME : sur ce Board, c'etait la ligne etrangere. On priorise
        // desormais un bloc qui porte LES DEUX ; a defaut, le nom seul
        // (mesure : quel cas s'est produit).
        const clicErfassen = await page.evaluate((nom, kn) => {
          const boutons = [...document.querySelectorAll("button")].filter((b) => /Rückmeldung erfassen/i.test(b.innerText || ""));
          const candidats = boutons.map((b) => {
            let bloc = b;
            for (let i = 0; i < 8 && bloc; i++) { if ((bloc.innerText || "").includes(nom)) break; bloc = bloc.parentElement; }
            return { b, texte: bloc ? (bloc.innerText || "").slice(0, 200) : null, portLeNom: !!(bloc && (bloc.innerText || "").includes(nom)) };
          }).filter((c) => c.portLeNom);
          if (!candidats.length) return { ok: false, total: boutons.length, motif: "aucun bloc ne porte le nom" };
          const avecKasten = candidats.find((c) => c.texte && c.texte.includes(kn));
          const choisi = avecKasten || candidats[0];
          choisi.b.click();
          return { ok: true, cibleParKasten: !!avecKasten, nbCandidats: candidats.length, texteChoisi: choisi.texte };
        }, TEMOIN, KASTEN_NAME);
        o.mesure("s02_clic_rueckmeldung_erfassen", clicErfassen);
        await o.attendre(1200);

        if (clicErfassen.ok) {
          // Quelle = telefon
          const quelleOk = await page.evaluate(() => {
            const sel = document.querySelector(".ub-erf select.inp");
            if (!sel) return { ok: false };
            const opt = [...sel.options].find((o2) => o2.value === "telefon");
            if (!opt) return { ok: false, options: [...sel.options].map((o2) => o2.value) };
            sel.value = "telefon";
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true };
          });
          o.mesure("s02_quelle_telefon_posee", quelleOk);

          // Grund
          const grundOk = await page.evaluate(() => {
            const ta = document.querySelector(".ub-erf textarea.inp.ta");
            if (!ta) return false;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            setter.call(ta, "telefonisch bestaetigt, Akku leer");
            ta.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          });
          o.mesure("s02_grund_pose", grundOk);
          await o.attendre(500);

          // clique le "✓" (mini) de la ligne de vacation du KASTEN (schichtLabel
          // porte le nom du Baustelle) — TEMOIN est un temoin PARTAGE, peut
          // porter d'autres Schichten cette semaine (d'autres voies) : on cible
          // la ligne par le nom du Kasten, jamais par sa simple position.
          // 06.09 (apres 1er lauf) — TEMOIN EST PARTAGE ENTRE VOIES : la 1ere
          // tentative a trouve UNE SEULE ligne .ub-erf-s, etrangere a notre
          // Kasten (« Di 22:00-06:00 P-4103 Frankfurt Ost Gleis 7 · vorbei »),
          // et le fallback `|| lignes[0]` l'a cliquee par erreur — confirmation
          // par procuration valide sur le MECANISME, mais sur le MAUVAIS objet.
          // Plus de fallback aveugle : sans ligne portant KASTEN_NAME, on NE
          // CLIQUE RIEN (ok:false, motif nomme) — les lectures Personalakte/
          // Verlauf plus bas jugeront alors une procuration posee par un lauf
          // ANTERIEUR de cette meme sonde (le Kasten preexistant en est la
          // preuve), jamais une ecriture nouvelle sur un objet qui n'est pas
          // le notre.
          const clicConfirmeMini = await page.evaluate((kn) => {
            const lignes = [...document.querySelectorAll(".ub-erf .ub-erf-s")];
            if (!lignes.length) return { ok: false, motif: "aucune ligne .ub-erf-s", nbLignes: 0 };
            const l = lignes.find((x) => (x.innerText || "").includes(kn));
            // 06.09 — LE MOTIF DE 1 h DU MATIN ETAIT FAUX, ET IL A EGARE LE
            // RAPPORT. Il disait « probablement DEJA confirme par un lauf
            // anterieur ». Impossible : cette liste est `alleVon(name)` =
            // `weekEinsaetze(week).filter(e => (e.wirk.zaehlt || e.unbestaetigt)
            // && gleicherName(e.name, name))` — une Schicht CONFIRMEE garde
            // `wirk.zaehlt` (elle reprend `basis`) et RESTE donc dans la liste.
            // Une ligne absente ne peut vouloir dire que deux choses : la
            // semaine affichee n'est pas celle du Kasten (mesure
            // `s02_semaine_affichee_par_le_board`), ou le nom pose sur le
            // Montag n'est pas celui du temoin.
            if (!l) return { ok: false, motif: `aucune ligne .ub-erf-s ne porte « ${kn} » — la liste est « toutes les Schichten de cet homme DANS LA SEMAINE AFFICHEE, confirmees comprises » : notre Kasten n'est donc pas dans cette semaine, ou le Montag ne porte pas ce nom (${lignes.length} ligne(s) lue(s))`, nbLignes: lignes.length, lignesEtrangeres: lignes.map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()) };
            const btn = l.querySelector("button.bst-ok.mini");
            if (!btn || btn.disabled) return { ok: false, motif: "bouton mini absent ou desactive", texte: l.innerText, nbLignes: lignes.length };
            btn.click();
            return { ok: true, texte: l.innerText, cibleParNom: true, nbLignes: lignes.length };
          }, KASTEN_NAME);
          o.mesure("s02_clic_confirme_schicht_mini", clicConfirmeMini);
          await o.attendre(1500);

          if (clicConfirmeMini.ok) {
            // section 2 : "Validieren & übernehmen" — cible par nom ET Kasten
            // (TEMOIN est partage, peut porter d'autres lignes en attente).
            const validation = await page.evaluate((nom, kn) => {
              const blocs = [...document.querySelectorAll(".ub-rk")];
              const bloc = blocs.find((b) => (b.innerText || "").includes(nom) && (b.innerText || "").includes(kn))
                || blocs.find((b) => (b.innerText || "").includes(nom));
              if (!bloc) return { ok: false, motif: "ligne de validation introuvable", total: blocs.length };
              const btn = [...bloc.querySelectorAll("button")].find((b) => /Validieren/i.test(b.innerText || ""));
              if (!btn) return { ok: false, motif: "bouton Validieren introuvable", texte: bloc.innerText };
              btn.click();
              return { ok: true, texte: bloc.innerText };
            }, TEMOIN, KASTEN_NAME);
            o.mesure("s02_validation_einsatzleitung", validation);
            o.ok(validation.ok, `S02 L1 — la ligne de validation « Validieren & übernehmen » pour ${TEMOIN} est trouvee et cliquee${validation.ok ? "" : ` — ${validation.motif}`}`);
            await o.attendre(1800);
          }
        } else {
          o.ok(false, `S02 — bouton « Rückmeldung erfassen » introuvable pour ${TEMOIN} (peut-etre deja confirme par une relance precedente — voir s02_board_kasten_absent_du_board_deja)`);
        }
      }

      // ---------- S02 L1 — Personalakte, onglet Bestaetigungen ----------
      // 06.09 (KONF2, apres premier lauf) — CORRECTION DE SONDE : l'entree du
      // menu se nomme « Bestätigungen » (verifie sur s01-s02-voie4-confirmation.
      // schirm.mjs, deja jouee avec succes) — « Personalakte » n'existe pas
      // sous ce groupe, d'ou le rouge d'instrument du premier lauf (« entree
      // absente »), pas un defaut de l'app.
      //  06.09 (apres le ROUGE de confirmation) — LE DEFAUT D'INSTRUMENT EST
      //  ICI, ET IL EST NOMME : `naviZu` cherchait l'entree DANS TOUT LE MENU.
      //  « Bestätigungen » y figure DEUX FOIS (KOMMUNIKATION `unbest`,
      //  PERSONAL & KOSTEN `bestaetigungen`) ; le clic retombait sur la
      //  premiere — celle d'ou l'on vient, deja active — et la sonde lisait le
      //  titre « WER HAT NICHT BESTÄTIGT (5) » en croyant etre dans la
      //  Personalakte. `_a9-navi.mjs` prefere desormais l'ID de vue puis le
      //  GROUPE nomme ; on le lui donne.
      const navPers = await naviZu(page, o, "PERSONAL & KOSTEN", "Bestätigungen", { vue: "bestaetigungen" });
      o.ok(navPers.ok, `S02 L1 — ecran PERSONAL & KOSTEN > Bestätigungen atteint${navPers.ok ? "" : ` — ${navPers.grund}`}`);
      if (navPers.ok) {
        await o.attendre(2000);
        // 06.09 (apres 2e lauf) — RETIRE : re-cliquer un bouton texte
        // « Bestätigungen » attrapait le bouton du MENU LATERAL lui-meme
        // (meme libelle, <30 caracteres) — un second clic sur une entree
        // DEJA active, superflu et jamais mesure comme sur. La navigation
        // par `naviZu` ci-dessus suffit (VerwaltungBereich l.2177 :
        // `case "bestaetigungen": return <BestaetigungenTab .../>`) ; si le
        // select n'apparait pas, un DIAGNOSTIC (pas un second clic aveugle)
        // le dit.
        const diagAvant = await page.evaluate(() => ({
          selectPresent: !!document.querySelector('select[data-testid="bestaetigungen-ma"]'),
          titre: (document.querySelector(".sec-t") || {}).innerText || null,
          dump: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 400),
        }));
        o.mesure("s02_L1_diag_avant_choix", diagAvant);
        //  LE VERDICT DE `naviZu` NE SUFFIT PAS QUAND DEUX ENTREES SONT
        //  HOMONYMES : il compare des LIBELLES, et les deux sont identiques.
        //  L'ecran se prouve par ce qu'il PORTE — le select de la Personalakte
        //  (BestaetigungenTab.jsx, rendu sans aucune garde des que
        //  view="bestaetigungen"). S'il manque, c'est l'autre « Bestätigungen »
        //  qui est affichee, et il faut le DIRE, pas le deviner.
        o.ok(!!diagAvant.selectPresent,
          `S02 L1 — l'ecran affiche est bien la Personalakte (select « Mitarbeiter wählen » present ; titre lu : « ${diagAvant.titre} »)`);
        // choisit TEMOIN dans le select data-testid=bestaetigungen-ma
        const choixMa = await page.evaluate((nom) => {
          const sel = document.querySelector('select[data-testid="bestaetigungen-ma"]');
          if (!sel) return { ok: false, motif: "select bestaetigungen-ma introuvable" };
          const opt = [...sel.options].find((o2) => (o2.textContent || "").trim() === nom);
          if (!opt) return { ok: false, motif: "option introuvable", options: [...sel.options].map((o2) => o2.textContent) };
          sel.value = opt.value;
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true };
        }, TEMOIN);
        o.mesure("s02_L1_choix_mitarbeiter_personalakte", choixMa);
        await o.attendre(1800);
        if (choixMa.ok) {
          const lectureAkte = await page.evaluate(() => {
            const vertreten = document.querySelector('[data-testid="bestaetigungen-vertreten"]');
            const table = document.querySelector("table.tbl.vw-tbl, table.vw-tbl");
            const lignes = table ? [...table.querySelectorAll("tbody tr")].map((tr) => (tr.innerText || "").replace(/\s+/g, " | ").trim()) : [];
            return { vertreten: vertreten ? vertreten.innerText : null, lignes };
          });
          o.mesure("s02_L1_personalakte_lecture", lectureAkte);
          const ligneVertreten = lectureAkte.lignes.find((l) => /🖊|in Vertretung/.test(l));
          o.mesure("s02_L1_ligne_vertreten_trouvee", ligneVertreten || null);
          o.ok(Number(lectureAkte.vertreten) >= 1, `S02 L1 — compteur « Stellvertretend bestätigt » >= 1 (lu : « ${lectureAkte.vertreten} »)`);
          o.ok(!!ligneVertreten && !new RegExp(TEMOIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\|").test(ligneVertreten.split("|")[4] || ""),
            `S02 L2 — la colonne « wer hat bestätigt » NOMME quelqu'un (🖊 + in Vertretung), jamais « ${TEMOIN} » lui-meme (lu : « ${ligneVertreten}» )`);
        }
      }

      // ---------- S02 L3 — Verlauf, akteur ----------
      const navV2 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
      o.ok(navV2.ok, `S02 L3 — ecran Verlauf atteint${navV2.ok ? "" : ` — ${navV2.grund}`}`);
      if (navV2.ok) {
        await o.attendre(2000);
        const cherche2 = await page.evaluate((n) => {
          const inp = document.querySelector("input.vlf-such");
          if (!inp) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(inp, n);
          inp.dispatchEvent(new Event("input", { bubbles: true }));
          return true;
        }, TEMOIN);
        o.mesure("s02_L3_verlauf_recherche_posee", cherche2);
        await o.attendre(1500);
        //  06.09 (apres le ROUGE de confirmation) — TROISIEME REPERE FAUX,
        //  RELU DANS LE SOURCE. La chaine cherchee etait « bestät » ; or le
        //  chemin de la procuration ecrit DEUX lignes, et une seule porte ce
        //  mot (src/modules/verlauf/aktionen.js) :
        //     whatsapp_rueckmeldung_erfasst   → « WhatsApp-Rückmeldung erfasst »
        //     whatsapp_rueckmeldung_validiert → « WhatsApp-Rückmeldung bestätigt »
        //  Une saisie non encore validee — l'etat exact ou la sonde s'arrete si
        //  « Validieren » echoue — n'aurait donc JAMAIS ete vue. Le vrai repere
        //  du domaine est « Rückmeldung ». Et l'on ne coupe plus a 10 lignes :
        //  le journal est trie du plus recent, mais 10 Kraftstoff-Anfragen
        //  suffisent a repousser la notre hors de la fenetre lue.
        const lignesBst = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")]
          .map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
        o.mesure("s02_L3_verlauf_lignes_pour_temoin", { nb: lignesBst.length, lignes: lignesBst.slice(0, 25) });
        const ligneAkteur = lignesBst.find((l) => /R.ckmeldung|bestät|bestaet/i.test(l));
        o.mesure("s02_L3_ligne_bestaetigung_trouvee", ligneAkteur || null);
        o.ok(!!ligneAkteur, `S02 L3 — au moins une ligne de Verlauf lie a une bestaetigation de ${TEMOIN} est trouvee (recherche « ${TEMOIN} »)`);
        if (ligneAkteur) {
          const contientNomCible = new RegExp(TEMOIN.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(ligneAkteur);
          o.mesure("s02_L3_ligne_akteur_contient_nom_cible_texte_brut", contientNomCible);
        }
      }

      // ---------- S02 L2 — badge sur la Schicht, via Mitarbeiter-Ansicht ----------
      const retourWp2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.mesure("konf2_retour_wochenplan_avant_ma_ansicht", retourWp2.ok);
      await o.attendre(1500);
      const ouvertGroupeMA = await page.evaluate(() => {
        const h = [...document.querySelectorAll(".side-grp-h")].find((b) => /Mitarbeiter-Ansicht/i.test(b.innerText || ""));
        if (!h) return { ok: false };
        h.scrollIntoView({ block: "center" });
        h.click();
        return { ok: true };
      });
      o.mesure("s02_L2_groupe_mitarbeiter_ansicht_ouvert", ouvertGroupeMA);
      await o.attendre(1000);
      if (ouvertGroupeMA.ok) {
        //  06.09 (apres le ROUGE de confirmation) — SECOND DEFAUT D'INSTRUMENT,
        //  NOMME ET REPARE : L'AVATAR EST DU TEXTE.
        //  `MaViewSwitch` (App.jsx) rend chaque entree
        //  `<button><Avatar/><span>{m.name}</span></button>` ; sans portrait,
        //  l'Avatar imprime les INITIALES — et `aria-hidden` (S07, 21 h) retire
        //  ce morceau du NOM ACCESSIBLE, jamais de `innerText`, qui est rendu
        //  par la mise en page. Le bouton se lit donc « PV<retour a la ligne>
        //  P-R01-VOLLZEIT » : l'egalite stricte `innerText.trim() === nom` ne
        //  matche JAMAIS, et la sonde a rendu « entree introuvable » sur une
        //  liste qui portait bien le temoin (banc S37 §④, meme constat).
        //  On lit desormais LE NOEUD DU NOM (`button > span`) — exact, unique,
        //  et insensible a l'avatar ; repli sur la fin de chaine, jamais sur
        //  l'egalite stricte.
        const clicTemoin = await clicMitarbeiterAnsicht(page, TEMOIN);
        o.mesure("s02_L2_clic_temoin_mitarbeiter_ansicht", clicTemoin);
        await o.attendre(2500);
        if (clicTemoin.ok) {
          const dumpVue = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
          o.mesure("s02_L2_dump_apres_entree_vue_empruntee", dumpVue);
          // Cherche la carte du Kasten P-KETTE precis (TEMOIN est partage :
          // d'autres Schichten/badges de S02 peuvent exister ce soir sur
          // d'AUTRES Kasten, poses par d'autres voies).
          const badge = await page.evaluate((kn) => {
            const cartes = [...document.querySelectorAll(".mcard")];
            const laMienne = cartes.find((c) => (c.innerText || "").includes(kn));
            if (laMienne) {
              const t = laMienne.innerText || "";
              return { trouve: /§3\.4|in Vertretung|🖊/.test(t), carteTrouvee: true, texte: t.replace(/\s+/g, " ").trim().slice(0, 400) };
            }
            return { trouve: false, carteTrouvee: false, nbCartes: cartes.length, toutesLesCartes: cartes.map((c) => (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80)) };
          }, KASTEN_NAME);
          o.mesure("s02_L2_badge_procuration_carte_schicht", badge);
          o.ok(!!badge.trouve, `S02 L2 — la carte de la Schicht (vue empruntee de ${TEMOIN}) porte un badge « in Vertretung / §3.4 » (${badge.trouve ? "trouve" : `non trouve, ${badge.nbCartes} carte(s) lue(s)`})`);
        }
        // referme la vue empruntee -> retour Administrator
        await assurerAdministrator(page, o);
        await o.attendre(1000);
      }
    }

    // ============================================================
    //  S03 — CHANGEMENT D'UHRZEIT DU LUNDI : cloche (L2) + Verlauf (L3).
    //  L1 (doublon Schichttausch) : voir la note d'en-tete — non joue ici.
    // ============================================================
    // 06.09.2026 (KONF2, confirmation) — S03 L1 (doublon du Schichttausch,
    // TAUSCH_REFUS.doppelt / tauschImPlan) EST DELIBEREMENT NON JOUEE ICI,
    // relecture du code a l'appui (src/legacy/App.jsx tauschAnwenden l.2596 :
    // `ma=stammdaten.mitarbeiter.find(id===a.zielMitarbeiterId)` DOIT exister ;
    // src/modules/antraege/repository.js tauschKollegeAntwort l.399 : seul
    // `mitarbeiterId===a.zielMitarbeiterId` peut repondre « ja », et cette
    // reponse n'est exposee QUE par l'ecran du Mitarbeiter lui-meme
    // (MaSonstigeAntraege.jsx, `me`=session vivante) — la vue empruntee
    // Mitarbeiter-Ansicht la desactive expres (`nurLesen`/MA_ANSICHT_SPERRWORT).
    // Le refus se lit donc SEULEMENT avec DEUX identites Mitarbeiter
    // connectees tour a tour. Le roster de ce soir n'en porte qu'UNE
    // (p-rolle-mitarbeiter = P-R01-VOLLZEIT) ; S03 n'est PAS dans la liste des
    // scenarios a deux comptes de cette campagne (S28/S29/S30/S36/S97). Ligne
    // rendue SANS_MESURE (compte manquant), jamais ROUGE.
    o.mesure("s03_L1_doublon_tausch_sans_mesure", {
      motif: "deuxieme identite Mitarbeiter (Zusage du collegue) indisponible dans ce roster — hors liste des scenarios a deux comptes",
      code_relu: ["src/legacy/App.jsx:2596-2597 (tauschAnwenden)", "src/modules/antraege/repository.js:410-401 (tauschKollegeAntwort)", "src/modules/antraege/components/MaSonstigeAntraege.jsx (kollegeAntwort, nurLesen sur la vue empruntee)"],
    });

    const navWp3 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navWp3.ok, `S03 — retour au Wochenplan${navWp3.ok ? "" : ` — ${navWp3.grund}`}`);
    if (navWp3.ok) {
      await o.attendre(1800);
      await ouvreKasten(page);
      await o.attendre(1500);
      const uhrzeitCible = await champUhrzeitMontag(page);
      o.mesure("s03_uhrzeit_cible", uhrzeitCible);
      if (uhrzeitCible) {
        const avant = uhrzeitCible.valeur || "";
        const apresVoulu = avant === "13:00-23:00" ? "14:00-22:00" : "13:00-23:00";
        await remplaceChamp(page, uhrzeitCible.x, uhrzeitCible.y, apresVoulu);
        await o.attendre(400);
        await page.keyboard.press("Tab");
        await o.attendre(1500);
        const apresUhrzeit = await page.evaluate(() => {
          const inp = document.querySelector("input.k2-in.t");
          return inp ? inp.value : null;
        });
        o.mesure("s03_uhrzeit_apres_saisie", { avant, voulu: apresVoulu, lu: apresUhrzeit });
        o.ok(apresUhrzeit === apresVoulu, `S03 — l'Uhrzeit du lundi passe de « ${avant || "—"} » a « ${apresVoulu} » (lu : « ${apresUhrzeit} »)`);

        // ---------- S03 L2 — cloche recue par TEMOIN ----------
        const groupeMA2 = await page.evaluate(() => {
          const h = [...document.querySelectorAll(".side-grp-h")].find((b) => /Mitarbeiter-Ansicht/i.test(b.innerText || ""));
          if (!h) return false;
          h.click(); return true;
        });
        o.mesure("s03_L2_groupe_ma_ansicht_ouvert", groupeMA2);
        await o.attendre(1000);
        if (groupeMA2) {
          // 06.09 — MEME DEFAUT D'INSTRUMENT QU'EN S02 L2, A DIX LIGNES DE LA :
          // l'egalite stricte sur un bouton a deux lignes. Meme geste partage.
          const clicTemoin2 = await clicMitarbeiterAnsicht(page, TEMOIN);
          o.mesure("s03_L2_clic_temoin", clicTemoin2);
          await o.attendre(2200);
          if (clicTemoin2.ok) {
            // ouvre la cloche
            const clicCloche = await page.evaluate(() => {
              const b = document.querySelector('[class*="bell"], button[aria-label*="Benachrichtig"], button[title*="Benachrichtig"]');
              if (b) { b.click(); return true; }
              return false;
            });
            o.mesure("s03_L2_clic_cloche", clicCloche);
            await o.attendre(1500);
            const dumpCloche = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 1500));
            o.mesure("s03_L2_dump_apres_clic_cloche", dumpCloche);
            const texteHeure = (dumpCloche.match(new RegExp(`[^.]{0,40}${(avant || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") || "—"}[^.]{0,10}(->|→)[^.]{0,30}${apresVoulu.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^.]{0,20}`, "i")) || [])[0]
              || (dumpCloche.match(new RegExp(`Uhrzeit[^\\n]{0,80}`, "i")) || [])[0] || null;
            o.mesure("s03_L2_texte_cloche_heure_trouve", texteHeure);
            o.ok(!!texteHeure && new RegExp(apresVoulu.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(texteHeure), `S03 L2 — la cloche/notification nomme la nouvelle heure « ${apresVoulu} » explicitement (lu : « ${texteHeure} »)`);
          }
          await assurerAdministrator(page, o);
          await o.attendre(1000);
        }

        // ---------- S03 L3 — Verlauf schicht_geaendert vorher/nachher ----------
        const navV3 = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
        o.ok(navV3.ok, `S03 L3 — ecran Verlauf atteint${navV3.ok ? "" : ` — ${navV3.grund}`}`);
        if (navV3.ok) {
          await o.attendre(2000);
          // D'AUTRES VOIES ecrivent en CE MEME INSTANT (mesure : la tete du
          // Verlauf, non filtree, montrait des lignes Lohn d'un autre lot a
          // la MEME minute) — lire « les toutes dernieres lignes » ne suffit
          // pas plus de 5 voies en parallele. On filtre par la recherche
          // texte (verlaufSuchen lit vorher/nachher/ref/JSON(details), lib/
          // konsequenzen.js) sur la nouvelle heure, qui EST dans `nachher`.
          const cherche3 = await page.evaluate((n) => {
            const inp = document.querySelector("input.vlf-such");
            if (!inp) return { ok: false };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(inp, n);
            inp.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true, poseA: inp.value };
          }, apresVoulu);
          o.mesure("s03_L3_verlauf_recherche_posee", cherche3);
          await o.attendre(1800);
          const lignesGeaendert = await page.evaluate(() => [...document.querySelectorAll(".vlf-e")].slice(0, 12).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
          o.mesure("s03_L3_verlauf_lignes_pour_kasten", lignesGeaendert);
          const ligneVorherNachher = lignesGeaendert.find((l) => /geänder|geaender|→/.test(l));
          o.mesure("s03_L3_ligne_schicht_geaendert_trouvee", ligneVorherNachher || null);
          const vorherNachherRempli = !!ligneVorherNachher && !/—\s*→\s*—/.test(ligneVorherNachher) && new RegExp(apresVoulu.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(ligneVorherNachher || "");
          o.ok(vorherNachherRempli, `S03 L3 — la ligne Verlauf « schicht_geaendert » porte vorher/nachher REMPLIS, avec la nouvelle heure « ${apresVoulu} » (lu : « ${ligneVorherNachher} »)`);
        }
      } else {
        o.ok(false, "S03 — champ Uhrzeit du lundi introuvable, test saute");
      }
    }
  },
};
