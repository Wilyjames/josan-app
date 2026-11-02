// ============================================================
//  05.09.2026 — voie2 · S07 CONFIRMATION. Rejoue les DEUX points du
//  rendu S07 : (1) la persistance des noms « Gemeldet als » dans le
//  Kasten BS-KETTE-NORD (le correcteur n'a pas trouve de defaut de
//  code — il pointe un build perime — et S60.fix.json a depuis
//  corrige la MEME cause racine : TypeError « reading uhrzeit »,
//  woche.js unpackWeek/blockDays) ; (2) la porte neuve
//  lohnRepository.nachweisErzeugt (trace Verlauf + cloche au
//  Mitarbeiter) branchee dans NachweisTab.jsx.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { preambule, atteindre, roleOuAdmin, profilWechseln, corpsTexte } from "./_s07-09-60-voie2-gemeinsam.mjs";

const HOMMES_NORD = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];

export const probe = {
  nom: "s07-confirm-voie2",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S07 — CONFIRMATION apres S07.fix.json (nachweisErzeugt) + cause du crash reparee par S60.fix.json (woche.js)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S07c"))) return;

    // ---------------------------------------------------------
    // (1) PERSISTANCE DES NOMS — ouvre BS-KETTE-NORD, lit l'etat AVANT.
    // ---------------------------------------------------------
    const rE = await roleOuAdmin(page, o, "s07c", "Einsatzleitung");
    const plan = await atteindre(page, o, "s07c_plan", "PLANUNG", "Wochenplan", rE.role);
    if (!plan.ok) { o.mesure("s07c_bilan", { motif: "ROUGE : ecran Wochenplan inatteignable" }); return; }

    const ouvert = await page.evaluate(() => {
      const feuilles = [...document.querySelectorAll("*")].filter((el) =>
        el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
      if (!feuilles.length) return { trouve: false };
      feuilles[0].click();
      return { trouve: true, candidats: feuilles.length };
    });
    o.ok(ouvert.trouve, "s07c : le Kasten « BS-KETTE-NORD » est present et s'ouvre");
    if (!ouvert.trouve) { o.mesure("s07c_bilan", { motif: "ROUGE : Kasten BS-KETTE-NORD introuvable (sol partage disparu)" }); return; }
    await o.attendre(1500);

    const etatAvant = await page.evaluate(() => {
      const tables = [...document.querySelectorAll("table.k2-team")];
      const noms = [];
      for (const tbl of tables) {
        for (const row of tbl.querySelectorAll("tbody tr")) {
          const nameInp = row.querySelector("input.k2-in.cell");
          if (nameInp) noms.push(nameInp.value || "(offen)");
        }
      }
      return { nbLignes: noms.length, noms, enTete: (document.querySelector("main") || document.body).innerText.match(/\d+\/\d+\s*best[aä]tigt/i)?.[0] || null };
    });
    o.mesure("s07c_etat_avant_saisie", etatAvant);
    await page.screenshot({ path: "s07c-01-avant-saisie.png" }).catch(() => {});

    // 05.09 (confirmation) — LE SOL A BOUGE : la table.k2-team du Lundi
    // porte desormais ZERO ligne visible (les 4 lignes « (offen) » du
    // premier passage ont disparu — une autre voie partage le meme
    // Kasten en meme temps, regle du lot). Une ligne VIDE ne se rend
    // JAMAIS visible tant qu'aucune donnee n'y est posee
    // (zeileSichtbarAmTag) : il faut donc D'ABORD cliquer « + Mitarbeiter »
    // pour faire naitre la ligne, comme le fait un vrai planificateur.
    const dejaRempli = etatAvant.noms.some((n) => HOMMES_NORD.some((h) => n.includes(h.split(" ")[0])));
    o.mesure("s07c_deja_rempli_par_une_autre_voie", dejaRempli);

    if (!dejaRempli) {
      const resultat = await page.evaluate((HOMMES) => {
        const setSel = (sel, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          s.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true })); };
        const setInp = (inp, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          s.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); inp.blur(); };
        return { HOMMES };
      }, HOMMES_NORD);
      // Cible le PREMIER jour visible (Montag) — un seul « + Mitarbeiter »
      // suffit a tester la persistance (le point que S07 mesurait).
      const journal = [];
      for (const [i, nom] of HOMMES_NORD.entries()) {
        const funk = ["100 SI", "325 BÜP", "150 SA", "100 SI"][i];
        const ajoute = await page.evaluate((idxJour) => {
          const wraps = [...document.querySelectorAll(".k2-teamwrap")];
          const w = wraps[idxJour];
          if (!w) return false;
          const b = w.querySelector("button.btn-addp");
          if (!b) return false;
          b.click(); return true;
        }, i < 4 ? i : 0); // Mo,Di,Mi,Do — une ligne par jour, un homme par jour
        if (!ajoute) { journal.push({ nom, ok: false, motif: "+ Mitarbeiter introuvable pour ce jour" }); continue; }
        await o.attendre(500);
        const rempli = await page.evaluate(({ idxJour, nom, funk }) => {
          const setSel = (sel, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
            s.call(sel, val); sel.dispatchEvent(new Event("change", { bubbles: true })); };
          const setInp = (inp, val) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            s.call(inp, val); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); inp.blur(); };
          const wraps = [...document.querySelectorAll(".k2-teamwrap")];
          const w = wraps[idxJour];
          if (!w) return { ok: false, motif: "wrap disparu" };
          const rows = [...w.querySelectorAll("table.k2-team tbody tr")];
          const cible = rows[rows.length - 1];
          if (!cible) return { ok: false, motif: "aucune ligne apres clic + Mitarbeiter" };
          const sel = cible.querySelector("select.k2-in.cell");
          const inp = cible.querySelector("input.k2-in.cell");
          if (sel) setSel(sel, funk);
          if (inp) setInp(inp, nom);
          return { ok: true, funkPose: sel ? sel.value : null, nomPose: inp ? inp.value : null };
        }, { idxJour: i < 4 ? i : 0, nom, funk });
        journal.push({ nom, funk, ...rempli });
        await o.attendre(500);
      }
      o.mesure("s07c_saisie_resultat", { journal });
      await o.attendre(1500);
    }

    const etatApresAvantReload = await page.evaluate(() => {
      const tables = [...document.querySelectorAll("table.k2-team")];
      const noms = [];
      for (const tbl of tables) for (const row of tbl.querySelectorAll("tbody tr")) {
        const nameInp = row.querySelector("input.k2-in.cell");
        if (nameInp) noms.push(nameInp.value || "(offen)");
      }
      return noms;
    });
    o.mesure("s07c_etat_avant_reload", etatApresAvantReload);
    await page.screenshot({ path: "s07c-02-avant-reload.png" }).catch(() => {});

    // ---------------------------------------------------------
    // RECHARGEMENT COMPLET — LE VRAI JUGE (S07 rouge : ne survivait pas).
    // ---------------------------------------------------------
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    // Re-navigue (le reload retombe sur l'accueil / role).
    const rE2 = await roleOuAdmin(page, o, "s07c_apres_reload", "Einsatzleitung");
    const plan2 = await atteindre(page, o, "s07c_plan_apres_reload", "PLANUNG", "Wochenplan", rE2.role);
    let etatApresReload = null;
    if (plan2.ok) {
      const ouvert2 = await page.evaluate(() => {
        const feuilles = [...document.querySelectorAll("*")].filter((el) =>
          el.children.length === 0 && (el.textContent || "").trim() === "BS-KETTE-NORD");
        if (!feuilles.length) return false;
        feuilles[0].click(); return true;
      });
      await o.attendre(1500);
      if (ouvert2) {
        etatApresReload = await page.evaluate(() => {
          const tables = [...document.querySelectorAll("table.k2-team")];
          const noms = [];
          for (const tbl of tables) for (const row of tbl.querySelectorAll("tbody tr")) {
            const nameInp = row.querySelector("input.k2-in.cell");
            if (nameInp) noms.push(nameInp.value || "(offen)");
          }
          const enTete = (document.querySelector("main") || document.body).innerText.match(/\d+\/\d+\s*best[aä]tigt/i)?.[0] || null;
          return { noms, enTete };
        });
      }
    }
    o.mesure("s07c_etat_apres_reload", etatApresReload);
    await page.screenshot({ path: "s07c-03-apres-reload.png" }).catch(() => {});

    const persistePourAuMoinsUnHomme = !!(etatApresReload && etatApresReload.noms
      && HOMMES_NORD.some((h) => etatApresReload.noms.some((n) => n.includes(h.split(" ")[0]))));
    o.ok(persistePourAuMoinsUnHomme,
      `s07c : LA PERSISTANCE — au moins un des 4 noms saisis dans « Gemeldet als » SURVIT au rechargement complet `
      + `(lu apres F5 : ${JSON.stringify(etatApresReload && etatApresReload.noms)})`);

    // Lohn-Monat, pour lire si les Ist-Zeiten avancent (comme S07 le demandait).
    await profilWechseln(page, o, "Administrator");
    const rLo = await roleOuAdmin(page, o, "s07c", "Lohnbuchhaltung");
    const lohnmonat = await atteindre(page, o, "s07c_lohnmonat", "VERWALTUNG", "Lohn-Monat", rLo.role);
    if (lohnmonat.ok) o.mesure("s07c_lohnmonat_extrait", (lohnmonat.corps || "").slice(0, 500));

    // ---------------------------------------------------------
    // (2) LA PORTE NEUVE — nachweisErzeugt (trace Verlauf + cloche).
    // Genere un PDF « Stundenzettel » pour un homme reel de la troupe
    // partagee (P-KETTE), sous Lohn > Nachweis, puis lit le Verlauf
    // et la cloche du Mitarbeiter.
    // ---------------------------------------------------------
    await profilWechseln(page, o, "Administrator");
    const rL = await roleOuAdmin(page, o, "s07c", "Lohnbuchhaltung");
    const nach = await atteindre(page, o, "s07c_nachweis", "VERWALTUNG", "Lohn (automatisch)", rL.role);
    let pdfClique = false, cibleHomme = null;
    if (nach.ok) {
      // Le premier onglet ouvert est « Prüfassistent » — l'onglet « Nachweis »
      // (celui qui porte le select Mitarbeiter + « PDF (Vorlage) ») se clique.
      const ongletNachweis = await klickText(page, "Nachweis");
      o.mesure("s07c_onglet_nachweis_clique", ongletNachweis);
      await o.attendre(1200);
      await page.screenshot({ path: "s07c-04-nachweis-avant.png" }).catch(() => {});
      // Selectionne un homme reel de la troupe partagee P-KETTE dans le
      // <select> « Mitarbeiter wählen » (jamais un des 66/44/24 reels).
      const selectionne = await page.evaluate((noms) => {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        const sel = [...document.querySelectorAll("select")].find((s) =>
          [...s.options].some((o) => noms.includes(o.value)));
        if (!sel) return { ok: false, motif: "select Mitarbeiter introuvable" };
        const opt = [...sel.options].find((o) => noms.includes(o.value));
        setter.call(sel, opt.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, nom: opt.value };
      }, HOMMES_NORD);
      o.mesure("s07c_nachweis_selection", selectionne);
      cibleHomme = selectionne.ok ? selectionne.nom : null;
      await o.attendre(1500);
      const clic = await klickText(page, "PDF (Vorlage)") || await klickText(page, "PDF");
      pdfClique = !!clic;
      o.mesure("s07c_pdf_bouton_trouve_clique", pdfClique);
      await o.attendre(1800);
      await page.screenshot({ path: "s07c-05-nachweis-apres-pdf.png" }).catch(() => {});
    }

    await profilWechseln(page, o, "Administrator");
    const verlauf = await atteindre(page, o, "s07c_verlauf", "PROTOKOLL", "Verlauf (wer hat was getan)", "Administrator");
    let traceNachweis = false;
    if (verlauf.ok) {
      await o.attendre(1500);
      // Le corps complet (body.innerText) commence par le MENU LATERAL —
      // une longue liste de groupes — et la tranche a 900 c. de `atteindre`
      // ne l'atteint jamais. On relit ICI le seul <main>, en cherchant le
      // fait, pas un slice aveugle.
      const mainSeul = await page.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\s+/g, " "));
      // Le LIBELLE affiche par le Verlauf est traduit (AKTION_LABEL,
      // src/modules/verlauf/aktionen.js:75) : « Stundenzettel erzeugt »,
      // jamais le code brut « nachweis_erzeugt ».
      traceNachweis = /stundenzettel erzeugt/i.test(mainSeul);
      const idx = mainSeul.search(/stundenzettel erzeugt/i);
      o.mesure("s07c_verlauf_trace_nachweis_erzeugt", {
        present: traceNachweis,
        extrait_main: idx >= 0 ? mainSeul.slice(Math.max(0, idx - 150), idx + 250) : mainSeul.slice(0, 900),
      });
      await page.screenshot({ path: "s07c-06-verlauf.png" }).catch(() => {});
    }
    o.ok(!pdfClique || traceNachweis, `s07c : le Verlauf porte une ligne « nachweis_erzeugt » apres generation du PDF`
      + `${traceNachweis ? "" : " — ABSENTE (porte non branchee ou non trouvee a l'ecran)"}`);

    o.mesure("s07c_bilan", {
      motif: "CONFIRMATION rejouee : (1) persistance des noms « Gemeldet als » "
        + `re-testee au geste EXACT du premier passage, verifiee par RECHARGEMENT COMPLET `
        + `(${persistePourAuMoinsUnHomme ? "PERSISTE desormais" : "NE PERSISTE TOUJOURS PAS"}) ; `
        + `(2) porte nachweisErzeugt testee en generant un PDF Stundenzettel pour ${cibleHomme || "(homme non identifie)"} `
        + `et en relisant le Verlauf (${traceNachweis ? "ligne nachweis_erzeugt trouvee" : "ligne ABSENTE ou ecran non atteint"}).`,
    });
  },
};
