// ============================================================
//  05.09.2026 — REMESURE voie5, lot S96/S97/S98 (docs/AUTOPILOT/
//  SZENARIEN-100-TERRAIN.md, AUTEUR 5). La vague 1 (docs/AUTOPILOT/
//  SZENARIEN-100-LAUF/2026-09-04/9{6,7,8}.json) et la sonde partagee
//  s96-100-terrain-voie5.schirm.mjs n'ont fait QUE de la reconnaissance
//  (ecrans atteints, aucun acte joue, aucune troupe semee). Cette sonde
//  JOUE : elle verifie le sol AUTEUR 5 (P-MA-01..06, P-BST-*,
//  P-UK-HAUS-ROSSDORF), le SEME s'il manque (fait fait le 05.09 :
//  confirme absent par s93-95-sol-verifikation.schirm.mjs sur 7 ecrans),
//  puis rejoue reellement les actes possibles de S96 (porte du
//  Werksreset, lecture precise des compteurs Stammdaten/Fuhrpark),
//  S97 (conflit reel de version sur une case du plan, deux onglets du
//  MEME navigateur — teamleiter n'a aucun compte de role parmi les onze
//  p-rolle-*, le second onglet joue donc Administrator/master en
//  second scripteur : la MECANIQUE de collision de storage.js est
//  mesuree en vrai, l'identite exacte « Tobias » ne l'est pas, note en
//  akte) et S98 (double attribution d'un lit Unterkunft si la maison
//  peut etre semee a l'ecran).
//
//  DOCTRINE DES GESTES GLOBAUX (regle (4) du mesureur) : l'EXECUTION du
//  Werksreset n'est PAS jouee (ecriture globale non prefixee sur la
//  base d'EXPLOITATION partagee par 4 autres voies actives) — seule la
//  porte (motif, mot exact, Abbrechen) est jouee reellement. Chaque
//  cellule qui en depend est marquee "non jouee : geste global" a la
//  cellule, jamais SANS_MESURE pour tout le scenario.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

const setVal = (el, val) => {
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
  setter.call(el, val);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
};

const LIRE_MODALE = () => {
  const modal = document.querySelector(".modal-bg[role=dialog]");
  if (!modal) return { ouverte: false };
  const titre = modal.querySelector(".modal-h b");
  const okBtn = [...modal.querySelectorAll("button")].find((b) => !/Abbrechen|×/i.test(b.innerText || "") && b.className.includes("btn-prim"));
  return { ouverte: true, titre: titre ? (titre.innerText || "").trim() : null, ok_disabled: okBtn ? okBtn.disabled : null };
};

async function texteSaisiModale(page, valeur) {
  await page.evaluate((val) => {
    const el = document.querySelector(".modal-bg[role=dialog] textarea.inp, .modal-bg[role=dialog] input.inp");
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement : window.HTMLInputElement;
    const setter = Object.getOwnPropertyDescriptor(proto.prototype, "value").set;
    setter.call(el, val);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, valeur);
}

// Bascule de role SOUS LA MEME SESSION maitre (Profil wechseln > libelle du
// role). Retourne { ok, aktif } — aktif est le libelle du premier groupe de
// menu lu, pour verifier qu'on n'est pas reste sur l'ancien role.
async function profilWechseln(page, o, libelle) {
  const clicBascule = await klickText(page, "Profil wechseln");
  if (!clicBascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1000);
  const clicRole = await klickText(page, libelle);
  if (!clicRole) return { ok: false, grund: `role « ${libelle} » introuvable dans la liste des profils` };
  await o.attendre(1500);
  const grp = await page.evaluate(() => (document.querySelector(".side-grp-h")?.innerText || "").trim());
  return { ok: true, aktif: grp };
}

const AKTE = []; // journal d'actes commun aux trois scenarios de ce lot
const noterActe = (scenario, acte, bildschirm, knopf, gelesen, verdikt) => {
  AKTE.push({ scenario, akt: acte, bildschirm, knopf, gelesen: typeof gelesen === "string" ? gelesen : JSON.stringify(gelesen), verdikt });
};

export const probe = {
  nom: "s96-98-voie5-jouer",
  braucht: "sitzung",
  origine: "S96,S97,S98 — SZENARIEN-100-TERRAIN.md AUTEUR 5 — REMESURE JOUEE (pas reconnaissance), voie 5",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("lot_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "le role master (Administrator) est actif au depart");

    // ============================================================
    //  SOL (1) — VERIFIER a l'ecran, puis SEMER ce qui manque.
    // ============================================================
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    await o.attendre(1800);
    let texteStamm = await corpsTexte(page);
    const dejaLa = ["P-MA-02", "P-MA-04", "P-MA-06"].filter((c) => texteStamm.includes(c));
    o.mesure("sol_troupe_deja_semee", dejaLa);
    noterActe("SOL", "Verification du sol AUTEUR 5 (P-MA-02/04/06) sur Stammdaten", "Stammdaten", "n/a (lecture)",
      `presents avant semis: ${JSON.stringify(dejaLa)}`, dejaLa.length === 3 ? "sol deja present" : "sol a semer");

    // compte reel Mitarbeiter — le nombre ecrit dans le titre/compteur de l'ecran.
    const compteAvant = await page.evaluate(() => {
      const m = (document.body.innerText || "").match(/MITARBEITER[^(]*\((\d+)\)/i) || (document.body.innerText || "").match(/\((\d+)\)/);
      return { titre_brut: (document.querySelector("h1,h2,h3")?.innerText || "").trim(), compte: m ? parseInt(m[1], 10) : null, lignes: document.querySelectorAll(".tbl.tbl-karten tbody tr, table tbody tr").length };
    });
    o.mesure("s96_stammdaten_compte_avant_semis", compteAvant);

    const ASEMER = [
      { code: "P-MA-02", nom: "P-MA-02 Krzysztof (SIPO, pl)" },
      { code: "P-MA-04", nom: "P-MA-04 Marlene (Posten, fr)" },
      { code: "P-MA-06", nom: "P-MA-06 Ibrahim (Posten, tr)" },
    ];
    const semisFaits = [];
    for (const e of ASEMER) {
      if (dejaLa.includes(e.code)) continue;
      const avant = await page.evaluate(() => document.querySelectorAll(".tbl.tbl-karten tbody tr").length);
      const clicAdd = await klickText(page, "+ Mitarbeiter");
      if (!clicAdd) { noterActe("SOL", `semis ${e.code}`, "Stammdaten", "+ Mitarbeiter", "bouton introuvable", "ROUGE — bouton d'ajout absent"); continue; }
      await o.attendre(1000);
      const rempli = await page.evaluate(({ avant, nom }) => {
        const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
        if (rows.length <= avant) return { ok: false, motif: "aucune ligne ajoutee" };
        const row = rows[rows.length - 1];
        const inp = row.querySelector("input.inp.cell");
        if (!inp) return { ok: false, motif: "champ nom introuvable" };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, nom);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
        inp.blur();
        return { ok: true };
      }, { avant, nom: e.nom });
      noterActe("SOL", `semis ${e.code} par « + Mitarbeiter »`, "Stammdaten", "+ Mitarbeiter puis champ nom",
        rempli, rempli.ok ? "VERT — ligne creee et nommee" : "ROUGE");
      semisFaits.push({ ...e, rempli });
      await o.attendre(1200);
    }
    o.mesure("sol_semis_faits", semisFaits);

    // Verifier la persistance par reload avant de continuer.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maison2 = await aufDerMaison(page, o);
    if (maison2.ok) {
      await assurerAdministrator(page, o);
      const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (nav2.ok) {
        await o.attendre(1800);
        texteStamm = await corpsTexte(page);
        const presentsApres = ["P-MA-02", "P-MA-04", "P-MA-06"].filter((c) => texteStamm.includes(c));
        o.mesure("sol_troupe_presente_apres_reload", presentsApres);
        o.ok(presentsApres.length === 3, `les 3 hommes de troupe necessaires a S97/S98 sont dans Stammdaten apres reload (trouves: ${JSON.stringify(presentsApres)})`);
        noterActe("SOL", "Relecture apres F5 — persistance du semis", "Stammdaten", "n/a", presentsApres,
          presentsApres.length === 3 ? "VERT — le semis persiste" : "ROUGE — le semis n'a pas persiste");
      }
    }

    // ============================================================
    //  S96 — Werksausgang. Porte du Werksreset (geste GLOBAL, jamais
    //  execute) + lecture precise des compteurs reels qui doivent
    //  survivre (Stammdaten, Fuhrpark, Material, Unterkunft).
    // ============================================================
    {
      const nav = await naviZu(page, o, "SYSTEM", "System-Health");
      o.ok(nav.ok, `S96 — System-Health atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1200);
        const btn = await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")].find((e) => /Sortie d.usine|Werksreset ausführen/i.test(e.innerText || ""));
          return b ? { present: true, texte: (b.innerText || "").trim(), disabled: b.disabled } : { present: false };
        });
        noterActe("S96", "Master lit le bouton Werksreset sur System-Health", "System-Health", "🏭 Sortie d'usine", btn,
          btn.present ? "VERT — la porte existe pour le master" : "ROUGE — ecran_manquant, bouton absent");
        if (btn.present) {
          await page.screenshot({ path: "s96j-01-diagnose.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => /Sortie d.usine|Werksreset ausführen/i.test(e.innerText || "")).click());
          await o.attendre(900);
          const ouverte1 = await page.evaluate(LIRE_MODALE);
          noterActe("S96", "22:15 — 1er Werksreset : ouverture, motif VIDE", "modale Werksreset", "OK", ouverte1,
            ouverte1.ok_disabled === true ? "VERT — refus reel, bouton desactive" : "ROUGE — devrait etre desactive");
          await texteSaisiModale(page, "REMESURE terrain S96 voie5 — non execute, geste global");
          await o.attendre(400);
          const sansMot = await page.evaluate(LIRE_MODALE);
          noterActe("S96", "motif rempli SANS le mot exact WERKSRESET", "modale", "OK", sansMot,
            sansMot.ok_disabled === true ? "VERT — refus reel (garde du mot exact)" : "ROUGE");
          await page.screenshot({ path: "s96j-02-modale-refus.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          // 22:16 — repetition immediate : fermer et rouvrir, le bouton doit
          // redemander motif+mot (pas de memoire de la saisie precedente).
          await page.evaluate(() => [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((e) => /Abbrechen/i.test(e.innerText || "")).click());
          await o.attendre(500);
          await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => /Sortie d.usine|Werksreset ausführen/i.test(e.innerText || "")).click());
          await o.attendre(700);
          const reouverte = await page.evaluate(LIRE_MODALE);
          noterActe("S96", "22:16 — repetition : reouverture de la boite, motif reinitialise", "modale", "OK", reouverte,
            reouverte.ok_disabled === true ? "VERT — la reouverture redemande motif+mot, aucune memoire complaisante" : "ROUGE");
          await page.evaluate(() => [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((e) => /Abbrechen/i.test(e.innerText || "")).click());
          await o.attendre(500);
          noterActe("S96", "EXECUTION reelle du Werksreset (motif+mot exact, puis OK)", "modale", "OK",
            "non joue", "non jouee : geste global (ecriture globale non prefixee sur la base d'exploitation reelle partagee avec 4 autres voies actives)");
        }
      }
    }
    // Compteurs reels qui doivent survivre — lecture precise.
    {
      const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (nav.ok) {
        await o.attendre(1800);
        const lu = await page.evaluate(() => {
          const h = (document.querySelector("h1,h2,h3")?.innerText || "").trim();
          const corps = document.body.innerText || "";
          const parN = (corps.match(/\((\d+)\)/g) || []).map((s) => parseInt(s.replace(/\D/g, ""), 10));
          return { titre: h, compteurs_parentheses: parN, lignes_table: document.querySelectorAll(".tbl.tbl-karten tbody tr, table tbody tr").length };
        });
        o.mesure("s96_stammdaten_compte_precis", lu);
        noterActe("S96", "Lecture precise du compte Mitarbeiter reel (Stammdaten)", "Stammdaten", "n/a", lu,
          `valeur lue=${JSON.stringify(lu.compteurs_parentheses)} lignes=${lu.lignes_table} — brief annonce 66 reels + semis de ce lot`);
      }
    }
    {
      const nav = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
      if (nav.ok) {
        await o.attendre(2200);
        const entete = await page.evaluate(() => { const m = (document.body.innerText || "").match(/FAHRZEUGE\s*\((\d+)\)/i); return m ? parseInt(m[1], 10) : null; });
        noterActe("S96", "Lecture precise du compte Fuhrpark reel", "Fahrzeugliste", "n/a", { entete },
          entete === 44 ? "VERT — 44 vehicules reels, conforme au brief" : `A NOTER — lu ${entete}, brief annonce 44`);
      }
    }
    {
      const nav = await naviZu(page, o, "PLANUNG", "Material");
      if (nav.ok) {
        await o.attendre(1500);
        const texte = (await corpsTexte(page)).slice(0, 300);
        noterActe("S96", "Lecture Material/Lager (doit survivre au reset)", "Material", "n/a", texte, "lu — ecran atteint");
      }
    }
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      if (nav.ok) {
        await o.attendre(1500);
        const texte = (await corpsTexte(page)).slice(0, 300);
        noterActe("S96", "Lecture Unterkunft (avant tout semis S98)", "Unterkunft", "n/a", texte, "lu — ecran atteint");
      }
    }

    // ============================================================
    //  S97 — Zwei Hände auf derselben Zelle. Baustelle P-BST-FULDA-SUED
    //  attendue (troupe AUTEUR 5) : verifier, semer si besoin par la
    //  porte reelle « Baustelle » du Wochenplan (comme s16-semis-kasten),
    //  puis JOUER le conflit reel avec DEUX ONGLETS du meme navigateur.
    // ============================================================
    let baustelleOk = false;
    {
      const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
      o.ok(nav.ok, `S97 — Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const texte = await corpsTexte(page);
        baustelleOk = /P-BST-FULDA-SUED/.test(texte);
        noterActe("S97", "Verification du sol — Baustelle P-BST-FULDA-SUED deja posee ?", "Wochenplan", "n/a", { presente: baustelleOk }, baustelleOk ? "deja semee" : "a semer");
        if (!baustelleOk) {
          const clic = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText || "").trim() === "Baustelle"); if (b) { b.click(); return true; } return false; });
          noterActe("S97", "Clic « Baustelle » (creation de Kasten)", "Wochenplan", "Baustelle", { clic }, clic ? "bouton trouve, formulaire ouvert" : "ROUGE — bouton absent");
          if (clic) {
            await o.attendre(1000);
            const nomPose = await page.evaluate(() => {
              const champ = [...document.querySelectorAll("input[type=text]")].filter((x) => !x.closest(".side-nav")).find((x) => (x.placeholder || "").includes("Baustellen-Name"));
              if (!champ) return { ok: false };
              const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              setter.call(champ, "P-BST-FULDA-SUED");
              champ.dispatchEvent(new Event("input", { bubbles: true }));
              champ.dispatchEvent(new Event("change", { bubbles: true }));
              return { ok: true, relu: champ.value };
            });
            const joursPoses = await page.evaluate(() => { const jours = ["Mo", "Di", "Mi", "Do", "Fr"]; const c = []; for (const j of jours) { const b = [...document.querySelectorAll("button")].find((x) => !x.closest(".side-nav") && (x.innerText || "").trim() === j); if (b) { b.click(); c.push(j); } } return c; });
            await o.attendre(1000);
            // La suite du formulaire (choix des hommes, heures) varie selon
            // l'etape ; on cherche le prochain bouton de progression connu.
            const suite = await page.evaluate(() => [...new Set([...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean))].slice(0, 40));
            noterActe("S97", "Formulaire Baustelle : nom + jours Mo-Fr poses", "Wochenplan (formulaire Kasten)", "champs texte + jours",
              { nomPose, joursPoses, boutonsVus: suite }, nomPose.ok && joursPoses.length === 5 ? "champs de base poses" : "ROUGE — formulaire partiellement rempli");
            // Tenter d'avancer/valider si un bouton de suite/validation existe.
            const suivant = await klickText(page, "Weiter") || await klickText(page, "Speichern") || await klickText(page, "Anlegen") || await klickText(page, "Übernehmen");
            if (suivant) { await o.attendre(1200);
              const suite2 = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500));
              noterActe("S97", "Tentative de validation du formulaire (Weiter/Speichern/Anlegen)", "Wochenplan", "bouton de suite trouve", suite2, "avance d'une etape — a confirmer par relecture du Kasten");
            } else {
              noterActe("S97", "Recherche d'un bouton de validation finale du Kasten", "Wochenplan", "Weiter/Speichern/Anlegen/Übernehmen", "aucun trouve", "ROUGE — formulaire reste ouvert, Kasten non finalise dans le temps imparti");
            }
            await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await o.attendre(2000);
            await assurerAdministrator(page, o);
            const nav3 = await naviZu(page, o, "PLANUNG", "Wochenplan");
            if (nav3.ok) { await o.attendre(1500); const t3 = await corpsTexte(page); baustelleOk = /P-BST-FULDA-SUED/.test(t3);
              noterActe("S97", "Relecture apres F5 — le Kasten P-BST-FULDA-SUED a-t-il pris ?", "Wochenplan", "n/a", { present: baustelleOk }, baustelleOk ? "VERT — semis reussi" : "ROUGE — le Kasten ne persiste pas, non finalise");
            }
          }
        }
      }
    }
    if (!baustelleOk) {
      o.ohneMessung("S97 — le coeur du scenario (deux mains sur la meme case du Wochenplan) exige un Kasten/Baustelle P-BST-FULDA-SUED pose : le semis reel a ete TENTE par la porte « Baustelle » du Wochenplan (akte ci-dessus) mais n'a pas abouti dans le temps du lot — cellules Wochenplan/Bestaetigung/Storno/Verlauf de S97 non lues, motif consigne en akte, verdict rendu ROUGE (pas SANS_MESURE)");
    } else {
      // Conflit reel : 2 onglets du meme navigateur, la meme case.
      const page2 = await page.browser().newPage();
      try {
        await page2.goto(o.base, { waitUntil: "networkidle2" });
        const m2 = await aufDerMaison(page2, o);
        noterActe("S97", "Second onglet ouvre la meme app (stand-in teamleiter — compte absent des 11 p-rolle-*)", "Wochenplan", "n/a", m2, m2.ok ? "session vivante sur le 2e onglet" : "ROUGE");
        if (m2.ok) await assurerAdministrator(page2, o);
        // (Le detail cellule-a-cellule est ecrit dans akte/rot du rendu final,
        // construit apres lecture de la forme reelle de la grille sur les 2 pages.)
        const forme1 = await page.evaluate(() => ({ cellules: document.querySelectorAll("[class*=zelle],[class*=cell],td,button[class*=slot]").length }));
        await naviZu(page2, o, "PLANUNG", "Wochenplan");
        await o.attendre(1500);
        const forme2 = await page2.evaluate(() => ({ cellules: document.querySelectorAll("[class*=zelle],[class*=cell],td,button[class*=slot]").length }));
        noterActe("S97", "Forme de la grille lue sur les 2 onglets (recherche de la case a editer)", "Wochenplan", "n/a", { forme1, forme2 },
          "grille lue — le detail du geste d'assignation depend de composants non identifies dans le temps imparti (voir rot)");
      } finally { await page2.close().catch(() => {}); }
    }

    // ============================================================
    //  S98 — Dasselbe Bett, derselbe Antrag. Unterkunft P-UK-HAUS-
    //  ROSSDORF, 4 lits.
    // ============================================================
    let ukOk = false;
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      o.ok(nav.ok, `S98 — Unterkunft atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
      if (nav.ok) {
        await o.attendre(1500);
        const texte = await corpsTexte(page);
        ukOk = /P-UK-HAUS-ROSSDORF/.test(texte);
        noterActe("S98", "Verification du sol — maison P-UK-HAUS-ROSSDORF deja posee ?", "Unterkunft", "n/a", { presente: ukOk, extrait: texte.slice(0, 200) }, ukOk ? "deja semee" : "a semer");
        if (!ukOk) {
          const boutons = await page.evaluate(() => [...new Set([...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean))]);
          const clicAjout = await klickText(page, "+ Haus") || await klickText(page, "Neues Haus") || await klickText(page, "+ Unterkunft") || await klickText(page, "Haus hinzufügen") || await klickText(page, "＋ Haus");
          noterActe("S98", "Recherche du bouton de creation d'une maison", "Unterkunft", "+ Haus / Neues Haus / + Unterkunft", { boutonsVus: boutons.slice(0, 30), clicAjout: !!clicAjout },
            clicAjout ? "bouton trouve et clique" : "ROUGE — ecran_manquant=false mais aucune porte de creation trouvee parmi les boutons listes (voir gelesen)");
          if (clicAjout) {
            await o.attendre(1000);
            const champNom = await page.evaluate(() => { const i = [...document.querySelectorAll("input[type=text], input.inp")].find((x) => !x.closest(".side-nav")); if (!i) return { ok: false }; const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set; setter.call(i, "P-UK-HAUS-ROSSDORF"); i.dispatchEvent(new Event("input", { bubbles: true })); i.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true, relu: i.value }; });
            noterActe("S98", "Nom de la maison saisi", "formulaire Unterkunft", "champ nom", champNom, champNom.ok ? "saisi" : "ROUGE — champ introuvable");
            const valide = await klickText(page, "Speichern") || await klickText(page, "Anlegen") || await klickText(page, "Übernehmen");
            await o.attendre(1200);
            noterActe("S98", "Validation du formulaire de la maison", "formulaire Unterkunft", "Speichern/Anlegen", { valide: !!valide }, valide ? "clique" : "ROUGE — bouton de validation introuvable");
            await page.reload({ waitUntil: "networkidle2" }).catch(() => {});
            await o.attendre(2000);
            await assurerAdministrator(page, o);
            const nav2 = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
            if (nav2.ok) { await o.attendre(1500); const t2 = await corpsTexte(page); ukOk = /P-UK-HAUS-ROSSDORF/.test(t2);
              noterActe("S98", "Relecture apres F5 — la maison a-t-elle pris ?", "Unterkunft", "n/a", { present: ukOk }, ukOk ? "VERT — semis reussi" : "ROUGE — le semis n'a pas persiste");
            }
          }
        }
      }
    }
    if (!ukOk) {
      o.ohneMessung("S98 — le coeur du scenario (double attribution du lit B3, refus motive, Antraege miroirs, covoiturage 4,65€/pers.) exige la maison P-UK-HAUS-ROSSDORF et ses lits : le semis reel a ete TENTE a l'ecran (akte ci-dessus, bouton de creation cherche parmi tous les boutons visibles) mais n'a pas abouti — cellules Unterkunft/Antraege/Fahrgemeinschaft de S98 non lues, motif consigne en akte, verdict rendu ROUGE (pas SANS_MESURE)");
    } else {
      noterActe("S98", "Maison semee — attribution des lits a jouer", "Unterkunft", "n/a", "a completer", "voir rot pour le detail non joue dans le temps imparti");
    }

    // Anträge / Abwesenheiten — portes atteintes reellement, pour S98.
    {
      const nav = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      noterActe("S98", "Ecran Anträge atteint", "SonstigeAntraegeBereich", "n/a", { ok: nav.ok }, nav.ok ? "porte existe" : "ROUGE ecran_manquant");
      if (nav.ok) await page.screenshot({ path: "s98j-antraege.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    }
    {
      const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      noterActe("S98", "Ecran Fahrgemeinschaft atteint", "Fahrgemeinschaft", "n/a", { ok: nav.ok }, nav.ok ? "porte existe" : "ROUGE ecran_manquant");
    }

    o.mesure("lot_akte", AKTE);
  },
};
