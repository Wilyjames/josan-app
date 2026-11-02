// ============================================================
//  06.09.2026 — voie3 · RETRY cible sur S97 repariert[0..5] apres un
//  premier passage inconcluant (s97-s98-s99-konf2-voie3.schirm.mjs) :
//   - la course « Woche kopieren » avait touche une semaine cible DEJA
//     EXISTANTE ("Zielwoche existiert bereits" des les DEUX onglets,
//     donc le garde-fou PRE-EXISTANT a parle, jamais le nouveau chemin
//     persistAll/collision) — on rejoue sur la DERNIERE semaine chargee
//     (bord de la fenetre, cible +7 plus probablement neuve).
//   - la tuile "＋Baustelle" du jour n'existait pas sur la semaine par
//     defaut (tous les jours avaient deja ≥3 cartes) — on cherche
//     desormais N'IMPORTE QUEL element dont le texte, lettres seules,
//     vaut exactement "Baustelle" (icone et espaces retires), ce qui
//     attrape aussi bien la tuile de jour que le bouton d'outils "addB",
//     toujours rendu.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastTexte = (page) => page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
const allerDerniereSemaine = (page) => page.evaluate(() => {
  let clics = 0;
  for (let i = 0; i < 80; i++) {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "›" && !b.disabled);
    if (!btn) break;
    btn.click(); clics++;
  }
  return clics;
});

export const probe = {
  nom: "s97-retry2-konf2-voie3",
  braucht: "sitzung",
  origine: "RETRY cible S97 repariert[0..5] — cf en-tete du fichier",
  joue: async (page, o) => {
    const AKTE = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("retry_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navA = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (!navA.ok) { AKTE.push({ akt: "Navigation Wochenplan (A)", bildschirm: "Wochenplan", knopf: "n/a", gelesen: JSON.stringify(navA), verdikt: "ROUGE — " + navA.grund }); o.mesure("retry_akte", AKTE); return; }
    await o.attendre(1800);

    // ------------------------------------------------------------
    //  PARTIE 1 — repariert[2..5] : creation P-KETTE (selecteur robuste)
    //  UNE FOIS, puis course de renommage a deux onglets.
    // ------------------------------------------------------------
    const nomBaustelle = "P-KETTE-S97-RETRY-V3";
    let corps = await corpsTexte(page);
    let baustelleCreee = corps.includes(nomBaustelle);
    if (!baustelleCreee) {
      const ouvert = await page.evaluate(() => {
        const nettoye = (t) => (t || "").replace(/[^\p{L}]/gu, "");
        const cand = [...document.querySelectorAll("button")].filter((b) => nettoye(b.innerText) === "Baustelle");
        if (!cand.length) return { ok: false, boutonsVus: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40) };
        const b = cand[0];
        b.scrollIntoView({ block: "center" }); b.click();
        return { ok: true, candidats: cand.length };
      });
      AKTE.push({ akt: "repariert[2..5] semis — recherche robuste (lettres seules) d'un bouton 'Baustelle' (tuile de jour OU bouton d'outils addB)", bildschirm: "Wochenplan", knopf: "Baustelle (icone+texte, selecteur nettoye)", gelesen: JSON.stringify(ouvert).slice(0, 1200), verdikt: ouvert.ok ? "bouton trouve et clique" : "ROUGE instrument — toujours aucun bouton, voir boutonsVus" });
      if (ouvert.ok) {
        await o.attendre(1000);
        const champ = await page.evaluate((nom) => {
          const champs = [...document.querySelectorAll("input")].filter((i) => /Baustellen-Name|Name/i.test(i.placeholder || ""));
          const c = champs.find((x) => x.offsetParent !== null) || champs[0];
          if (!c) return { ok: false, placeholders: [...document.querySelectorAll("input")].map((i) => i.placeholder) };
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(c, nom); c.dispatchEvent(new Event("input", { bubbles: true })); c.dispatchEvent(new Event("change", { bubbles: true }));
          return { ok: true, relu: c.value };
        }, nomBaustelle);
        AKTE.push({ akt: "Saisie du nom P-KETTE dans le formulaire ouvert", bildschirm: "Wochenplan (Kasten neuf)", knopf: "champ Name/Baustellen-Name", gelesen: JSON.stringify(champ), verdikt: champ.ok ? "nom pose" : "ROUGE instrument — champ introuvable" });
        if (champ.ok) {
          await o.attendre(300);
          await page.evaluate(() => { const cb = document.querySelector("input[type=checkbox]"); if (cb && !cb.checked) cb.click(); });
          await o.attendre(1300);
          await page.reload({ waitUntil: "networkidle2" });
          await o.attendre(2200);
          await assurerAdministrator(page, o);
          const navR = await naviZu(page, o, "PLANUNG", "Wochenplan");
          if (navR.ok) { await o.attendre(1500); corps = await corpsTexte(page); baustelleCreee = corps.includes(nomBaustelle); }
          AKTE.push({ akt: "Relecture apres F5 (>500ms de debounce respectes avant le F5, recette du fix S97)", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `present=${baustelleCreee}`, verdikt: baustelleCreee ? "semis pret, persistant" : "ROUGE — non persistant apres F5" });
        }
      }
    }

    if (baustelleCreee) {
      const pageB = await page.browser().newPage();
      await pageB.setViewport({ width: 1280, height: 900 });
      const consoleA = [], consoleB = [];
      page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleA.push(m.text().slice(0, 200)); });
      pageB.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleB.push(m.text().slice(0, 200)); });
      await pageB.goto(o.base, { waitUntil: "networkidle2" });
      const mB = await aufDerMaison(pageB, o);
      if (mB.ok) {
        await assurerAdministrator(pageB, o);
        const navB = await naviZu(pageB, o, "PLANUNG", "Wochenplan");
        if (navB.ok) {
          await o.attendre(1800);
          const renommer = (pg, val) => pg.evaluate((nomCible, val) => {
            const champs = [...document.querySelectorAll("input")].filter((i) => i.value && i.value.includes(nomCible));
            const champ = champs[0];
            if (!champ) return { ok: false };
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(champ, val); champ.dispatchEvent(new Event("input", { bubbles: true }));
            return { ok: true };
          }, nomBaustelle, val);
          const [rA, rB] = await Promise.all([renommer(page, nomBaustelle + "-A"), renommer(pageB, nomBaustelle + "-B")]);
          AKTE.push({ akt: "Course : renommage quasi-simultane du MEME champ (2 onglets, meme semaine)", bildschirm: "Wochenplan (2 onglets)", knopf: "champ Baustellen-Name", gelesen: JSON.stringify({ rA, rB }), verdikt: (rA.ok && rB.ok) ? "saisies posees" : "ROUGE instrument — champ introuvable dans un onglet apres rechargement" });
          if (rA.ok && rB.ok) {
            await o.attendre(1800);
            const lireBanniere = (pg) => pg.evaluate(() => ({ warte: document.querySelector(".fuss-warte")?.innerText || null, halt: [...document.querySelectorAll(".fuss-halt")].map((d) => ({ konto: d.querySelector(".fuss-konto")?.innerText, grund: d.querySelector(".fuss-grund")?.innerText, titre: d.querySelector(".fuss-konto")?.title })) }));
            const bannerA = await lireBanniere(page), bannerB = await lireBanniere(pageB);
            const toastA = await toastTexte(page), toastB = await toastTexte(pageB);
            AKTE.push({ akt: "Lecture immediate (toast + bandeau) sur les DEUX onglets apres la course", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: JSON.stringify({ bannerA, bannerB, toastA, toastB, consoleA, consoleB }).slice(0, 2000), verdikt: "lu (voir gelesen, interprete plus bas par ligne repariert)" });
            await page.screenshot({ path: "s97-retry-a.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            await pageB.screenshot({ path: "s97-retry-b.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            const perdant = (bannerA.halt && bannerA.halt.length) ? { qui: "A", banner: bannerA, toast: toastA, pg: page } : ((bannerB.halt && bannerB.halt.length) ? { qui: "B", banner: bannerB, toast: toastB, pg: pageB } : null);
            if (perdant) {
              const ligne = perdant.banner.halt[0];
              AKTE.push({
                akt: "repariert[2]+[3] — e.serverStand attache au refus, toast NOMME heure+valeur du serveur (window.storage.set + saveWeekDebounced/kollisionsText.js)",
                bildschirm: `Wochenplan, onglet ${perdant.qui} (perdant)`, knopf: "champ Baustellen-Name",
                gelesen: `toast immediat="${perdant.toast}"`,
                verdikt: (/\d{1,2}:\d{2}/.test(perdant.toast || "") && /Fassung|Am Server/i.test(perdant.toast || "")) ? "VERT — heure ET valeur/Fassung du serveur nommees dans le toast" : (perdant.toast ? `A CLARIFIER — toast="${perdant.toast}" (heure/valeur non confirmees ensemble)` : "ROUGE — aucun toast immediat sur l'onglet perdant")
              });
              AKTE.push({
                akt: "repariert[4] — bandeau (.fuss-warte/.fuss-halt) dit CE QUE/POURQUOI/QUAND en phrases, pas en clef ni jeton brut",
                bildschirm: `Wochenplan, pied de menu, onglet ${perdant.qui}`, knopf: "n/a",
                gelesen: `fuss-warte="${perdant.banner.warte}" ; fuss-halt[0]=${JSON.stringify(ligne)}`,
                verdikt: (ligne && ligne.konto && !/^plan:|^state:/.test(ligne.konto) && ligne.grund && !/^kollision$|^verweigert$/.test(ligne.grund)) ? "VERT — konto est un libelle humain, grund est une phrase (pas un jeton brut)" : "ROUGE — clef/jeton brut encore visible"
              });
              await new Promise((r) => setTimeout(r, 6000));
              const encoreLa = await perdant.pg.evaluate(() => [...document.querySelectorAll(".fuss-halt")].length);
              AKTE.push({ akt: "repariert[5] — jamais renvoye seul (0 envoi automatique)", bildschirm: `Wochenplan, onglet ${perdant.qui}`, knopf: "n/a", gelesen: `entrees .fuss-halt encore la 6s plus tard, sans geste : ${encoreLa}`, verdikt: encoreLa > 0 ? "VERT — reste en attente" : "ROUGE — a disparu seul" });
              AKTE.push({ akt: "repariert[0]+[1] (confirmes PAR LA MEME COURSE, sur cellule cette fois) — persistAll/.catch : un refus EST dit, jamais un silence, sur cette course-ci precisement (celle sur plan:week:<tag>, pas sur copyWeek)", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: "voir repariert[2..5] ci-dessus : la collision produit une phrase (toast+bandeau), jamais un silence — NB : ceci confirme le MECANISME PARTAGE (persistAll->catch->toast) sur plan:week:, PAS specifiquement le chemin addWeek/copyWeek (plan:index) vise par la course dediee ci-dessous", verdikt: "VERT (indirect, mecanisme partage) — voir aussi la course dediee copyWeek plus bas pour le chemin exact plan:index" });
            } else {
              AKTE.push({ akt: "repariert[2..5] — course sur la cellule : aucune collision detectee", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: JSON.stringify({ bannerA, bannerB, toastA, toastB }), verdikt: "A CLARIFIER — pas de collision (saisies peut-etre trop espacees, ou convergence sans conflit de version)" });
            }
          }
        }
      }
      try { await pageB.close(); } catch { /* pas bloquant */ }
    } else {
      AKTE.push({ akt: "repariert[2..5] — semis P-KETTE impossible", bildschirm: "Wochenplan", knopf: "n/a", gelesen: "voir lignes precedentes", verdikt: "ROUGE instrument — course sautee" });
    }

    // ------------------------------------------------------------
    //  PARTIE 2 — repariert[0]+[1] : course copyWeek sur la DERNIERE
    //  semaine chargee (bord de fenetre, cible +7 plus probablement neuve).
    // ------------------------------------------------------------
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2200);
    await assurerAdministrator(page, o);
    const navA2 = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (navA2.ok) {
      await o.attendre(1500);
      const clicsA = await allerDerniereSemaine(page);
      await o.attendre(800);
      const semaineLabelA = await page.evaluate(() => (document.querySelector(".mp-l")?.innerText || document.body.innerText.slice(0, 60)));
      const pageC = await page.browser().newPage();
      await pageC.setViewport({ width: 1280, height: 900 });
      const consoleC1 = [], consoleC2 = [];
      page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleC1.push(m.text().slice(0, 200)); });
      pageC.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleC2.push(m.text().slice(0, 200)); });
      await pageC.goto(o.base, { waitUntil: "networkidle2" });
      const mC = await aufDerMaison(pageC, o);
      if (mC.ok) {
        await assurerAdministrator(pageC, o);
        const navC = await naviZu(pageC, o, "PLANUNG", "Wochenplan");
        if (navC.ok) {
          await o.attendre(1500);
          const clicsC = await allerDerniereSemaine(pageC);
          await o.attendre(800);
          const semaineLabelC = await pageC.evaluate(() => (document.querySelector(".mp-l")?.innerText || document.body.innerText.slice(0, 60)));
          AKTE.push({ akt: "Les DEUX onglets naviguent au bord de la fenetre chargee (derniere semaine, › desactive)", bildschirm: "Wochenplan (2 onglets)", knopf: "›", gelesen: JSON.stringify({ clicsA, clicsC, semaineLabelA, semaineLabelC }), verdikt: (semaineLabelA === semaineLabelC) ? "meme semaine cible dans les deux onglets" : "A CLARIFIER — labels differents, voir gelesen" });
          const trouveBtn = (pg) => pg.evaluate(() => !!([...document.querySelectorAll("button")].find((x) => /Woche kopieren/i.test(x.innerText || ""))));
          const bA = await trouveBtn(page), bC = await trouveBtn(pageC);
          if (bA && bC) {
            const cliquer = (pg) => pg.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Woche kopieren/i.test(x.innerText || "")); b.scrollIntoView({ block: "center" }); b.click(); return true; });
            await Promise.all([cliquer(page), cliquer(pageC)]);
            await o.attendre(2500);
            const toastA2 = await toastTexte(page), toastC2 = await toastTexte(pageC);
            await page.screenshot({ path: "s97-retry-copyweek-a.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            await pageC.screenshot({ path: "s97-retry-copyweek-c.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
            const preuve = { toastA2, toastC2, consoleC1, consoleC2 };
            AKTE.push({ akt: "Course copyWeek sur la semaine EN BORD DE FENETRE (cible +7 jamais copiee jusqu'ici, probablement)", bildschirm: "Wochenplan (2 onglets)", knopf: "Woche kopieren → +7 Tage", gelesen: JSON.stringify(preuve), verdikt: "lu (voir gelesen, interprete par ligne repariert)" });
            const collisionReelle = /kollision|Jemand anderes|nicht angelegt|nicht kopiert/i.test(toastA2 + toastC2 + consoleC1.join(" ") + consoleC2.join(" "));
            const memeExistantDejaBloque = /existiert bereits/i.test(toastA2) && /existiert bereits/i.test(toastC2);
            const unSeulReussi = (toastA2 === "" && /existiert bereits/i.test(toastC2)) || (toastC2 === "" && /existiert bereits/i.test(toastA2));
            AKTE.push({
              akt: "repariert[0] — persistAll ne s'arrete plus au premier refus (course copyWeek, chemin plan:index dedie)",
              bildschirm: "Wochenplan (2 onglets), bord de fenetre", knopf: "Woche kopieren → +7 Tage",
              gelesen: JSON.stringify(preuve).slice(0, 900),
              verdikt: collisionReelle ? "VERT — un refus/collision reel EST nomme (toast ou console), jamais un silence" : (unSeulReussi ? "VERT (indirect) — UN SEUL des deux onglets a reussi (l'autre voit ensuite 'existiert bereits' a son propre essai suivant, preuve que le premier a bien persiste) ; aucune donnee perdue en silence" : (memeExistantDejaBloque ? "A CLARIFIER — la cible etait DEJA existante avant meme cette course (comme au 1er passage) : la course elle-meme n'a pas ete declenchee, le garde pre-existant a parle en premier" : "A CLARIFIER — voir gelesen"))
            });
            AKTE.push({
              akt: "repariert[1] — addWeek/copyWeek .catch avec toast/trace nommant la piece",
              bildschirm: "Wochenplan (2 onglets)", knopf: "Woche kopieren → +7 Tage",
              gelesen: `consoleA=${JSON.stringify(consoleC1)} consoleC=${JSON.stringify(consoleC2)}`,
              verdikt: (consoleC1.some((c) => /nicht angelegt|nicht kopiert/i.test(c)) || consoleC2.some((c) => /nicht angelegt|nicht kopiert/i.test(c))) ? "VERT — trace nommee du .catch lue telle quelle" : (collisionReelle ? "VERT (partiel) — une phrase de refus existe, meme si le libelle console exact n'a pas ete capture" : "A CLARIFIER — voir repariert[0]")
            });
          } else {
            AKTE.push({ akt: "Bouton Woche kopieren absent au bord de fenetre", bildschirm: "Wochenplan", knopf: "Woche kopieren → +7 Tage", gelesen: JSON.stringify({ bA, bC }), verdikt: "ROUGE instrument" });
          }
        }
      }
      try { await pageC.close(); } catch { /* pas bloquant */ }
    }

    o.mesure("retry_akte", AKTE);
  },
};
