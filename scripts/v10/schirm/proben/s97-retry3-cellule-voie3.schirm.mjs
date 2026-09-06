// ============================================================
//  06.09.2026 — voie3 · RETRY 3, cible UNIQUEMENT S97 repariert[2..5]
//  (la course sur UNE cellule). Le Kasten P-KETTE-S97-RETRY-V3 existe
//  deja (cree au retry2) mais apres F5 il se rend COLLAPSED : il faut
//  cliquer dessus pour ouvrir son panneau avant qu'un <input> n'existe.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastTexte = (page) => page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
const ouvrirKasten = (page, nom) => page.evaluate((nom) => {
  const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && (e.textContent || "").includes(nom));
  const cible = el ? (el.closest("button") || el.closest("[role=button]") || el.closest(".kasten") || el.closest(".k2") || el.parentElement) : null;
  if (!cible) return { ok: false };
  cible.scrollIntoView({ block: "center" }); cible.click();
  return { ok: true };
}, nom);
const trouverChamp = (page, nom) => page.evaluate((nom) => {
  const direct = [...document.querySelectorAll("input")].find((i) => i.value && i.value.includes(nom));
  if (direct) return { ok: true, via: "input.value" };
  return { ok: false, inputsVus: [...document.querySelectorAll("input")].map((i) => ({ v: (i.value || "").slice(0, 30), ph: i.placeholder })).slice(0, 20) };
}, nom);
const ecrireChamp = (page, nom, val) => page.evaluate((nom, val) => {
  const c = [...document.querySelectorAll("input")].find((i) => i.value && i.value.includes(nom));
  if (!c) return { ok: false };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(c, val); c.dispatchEvent(new Event("input", { bubbles: true }));
  return { ok: true };
}, nom, val);

export const probe = {
  nom: "s97-retry3-cellule-voie3",
  braucht: "sitzung",
  origine: "RETRY 3 — S97 repariert[2..5], ouverture explicite du Kasten avant recherche du champ",
  joue: async (page, o) => {
    const AKTE = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("retry3_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    if (!nav.ok) { AKTE.push({ akt: "Navigation Wochenplan", bildschirm: "Wochenplan", knopf: "n/a", gelesen: JSON.stringify(nav), verdikt: "ROUGE — " + nav.grund }); o.mesure("retry3_akte", AKTE); return; }
    await o.attendre(1800);

    const nomBaustelle = "P-KETTE-S97-RETRY-V3";
    const presentA = (await corpsTexte(page)).includes(nomBaustelle);
    AKTE.push({ akt: "Reprise du Kasten P-KETTE cree au retry precedent", bildschirm: "Wochenplan", knopf: "n/a", gelesen: `present=${presentA}`, verdikt: presentA ? "toujours la" : "ROUGE — disparu, retry annule" });
    if (!presentA) { o.mesure("retry3_akte", AKTE); return; }

    const ouvA = await ouvrirKasten(page, nomBaustelle);
    await o.attendre(900);
    const champA = await trouverChamp(page, nomBaustelle);
    AKTE.push({ akt: "Ouverture du Kasten (onglet A) + recherche du champ Name editable", bildschirm: "Wochenplan (panneau Kasten)", knopf: "Kasten P-KETTE-S97-RETRY-V3", gelesen: JSON.stringify({ ouvA, champA }).slice(0, 900), verdikt: champA.ok ? "champ trouve" : "ROUGE instrument — voir inputsVus" });
    if (!champA.ok) { o.mesure("retry3_akte", AKTE); return; }

    const pageB = await page.browser().newPage();
    await pageB.setViewport({ width: 1280, height: 900 });
    const consoleA = [], consoleB = [];
    page.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleA.push(m.text().slice(0, 200)); });
    pageB.on("console", (m) => { if (m.type() === "warning" || m.type() === "error") consoleB.push(m.text().slice(0, 200)); });
    await pageB.goto(o.base, { waitUntil: "networkidle2" });
    const mB = await aufDerMaison(pageB, o);
    if (!mB.ok) { AKTE.push({ akt: "Onglet B", bildschirm: "connexion", knopf: "n/a", gelesen: JSON.stringify(mB), verdikt: "ROUGE instrument" }); o.mesure("retry3_akte", AKTE); await pageB.close(); return; }
    await assurerAdministrator(pageB, o);
    const navB = await naviZu(pageB, o, "PLANUNG", "Wochenplan");
    if (navB.ok) {
      await o.attendre(1800);
      const ouvB = await ouvrirKasten(pageB, nomBaustelle);
      await o.attendre(900);
      const champB = await trouverChamp(pageB, nomBaustelle);
      AKTE.push({ akt: "Ouverture du MEME Kasten (onglet B) + recherche du champ", bildschirm: "Wochenplan (panneau Kasten)", knopf: "Kasten P-KETTE-S97-RETRY-V3", gelesen: JSON.stringify({ ouvB, champB }).slice(0, 900), verdikt: champB.ok ? "champ trouve" : "ROUGE instrument" });
      if (champB.ok) {
        const [rA, rB] = await Promise.all([
          ecrireChamp(page, nomBaustelle, nomBaustelle + "-A"),
          ecrireChamp(pageB, nomBaustelle, nomBaustelle + "-B"),
        ]);
        AKTE.push({ akt: "Course : ecriture quasi-simultanee du MEME champ (2 onglets)", bildschirm: "Wochenplan (2 onglets, panneau Kasten)", knopf: "champ Name", gelesen: JSON.stringify({ rA, rB }), verdikt: (rA.ok && rB.ok) ? "saisies posees" : "ROUGE instrument" });
        if (rA.ok && rB.ok) {
          await o.attendre(1900);
          const lireBanniere = (pg) => pg.evaluate(() => ({ warte: document.querySelector(".fuss-warte")?.innerText || null, halt: [...document.querySelectorAll(".fuss-halt")].map((d) => ({ konto: d.querySelector(".fuss-konto")?.innerText, grund: d.querySelector(".fuss-grund")?.innerText, titre: d.querySelector(".fuss-konto")?.title })) }));
          const bannerA = await lireBanniere(page), bannerB = await lireBanniere(pageB);
          const toastA = await toastTexte(page), toastB = await toastTexte(pageB);
          await page.screenshot({ path: "s97-retry3-a.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          await pageB.screenshot({ path: "s97-retry3-b.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
          AKTE.push({ akt: "Lecture immediate (toast+bandeau) sur les deux onglets", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: JSON.stringify({ bannerA, bannerB, toastA, toastB, consoleA, consoleB }).slice(0, 2000), verdikt: "lu" });
          const perdant = (bannerA.halt && bannerA.halt.length) ? { qui: "A", banner: bannerA, toast: toastA, pg: page } : ((bannerB.halt && bannerB.halt.length) ? { qui: "B", banner: bannerB, toast: toastB, pg: pageB } : null);
          if (perdant) {
            const ligne = perdant.banner.halt[0];
            AKTE.push({
              akt: "repariert[2]+[3] — e.serverStand attache au refus (window.storage.set), toast NOMME heure+valeur (saveWeekDebounced/kollisionsText.js)",
              bildschirm: `Wochenplan, onglet ${perdant.qui} (perdant)`, knopf: "champ Name",
              gelesen: `toast immediat="${perdant.toast}"`,
              verdikt: (/\d{1,2}:\d{2}/.test(perdant.toast || "") && /Fassung|Am Server/i.test(perdant.toast || "")) ? "VERT — heure ET valeur/Fassung du serveur nommees" : (perdant.toast ? `A CLARIFIER — toast="${perdant.toast}"` : "ROUGE — aucun toast immediat")
            });
            AKTE.push({
              akt: "repariert[4] — bandeau (.fuss-warte/.fuss-halt) : CE QUE/POURQUOI/QUAND en phrases",
              bildschirm: `Wochenplan, pied de menu, onglet ${perdant.qui}`, knopf: "n/a",
              gelesen: `fuss-warte="${perdant.banner.warte}" ; fuss-halt[0]=${JSON.stringify(ligne)}`,
              verdikt: (ligne && ligne.konto && !/^plan:|^state:/.test(ligne.konto) && ligne.grund && !/^kollision$|^verweigert$/.test(ligne.grund)) ? "VERT — libelle humain + phrase, jamais clef/jeton brut" : "ROUGE — clef/jeton brut encore visible"
            });
            await new Promise((r) => setTimeout(r, 6000));
            const encoreLa = await perdant.pg.evaluate(() => [...document.querySelectorAll(".fuss-halt")].length);
            AKTE.push({ akt: "repariert[5] — jamais renvoye seul", bildschirm: `Wochenplan, onglet ${perdant.qui}`, knopf: "n/a", gelesen: `entrees .fuss-halt 6s plus tard, sans geste : ${encoreLa}`, verdikt: encoreLa > 0 ? "VERT — reste en attente" : "ROUGE — a disparu seul" });
            AKTE.push({ akt: "repariert[0]+[1] — persistAll/.catch : un refus EST dit (jamais un silence) sur cette course-ci — confirme le mecanisme PARTAGE (persistAll -> .catch -> toast/bandeau), pas specifiquement le chemin addWeek/copyWeek", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: "voir repariert[2..5] : phrase produite, jamais un silence", verdikt: "VERT (indirect, mecanisme partage — pas le chemin addWeek/copyWeek lui-meme)" });
          } else {
            AKTE.push({ akt: "repariert[2..5] — aucune collision detectee", bildschirm: "Wochenplan (2 onglets)", knopf: "n/a", gelesen: JSON.stringify({ bannerA, bannerB, toastA, toastB }), verdikt: "A CLARIFIER — pas de collision lue (saisies peut-etre convergees sans conflit de version, ou pas assez rapprochees)" });
          }
        }
      }
    }
    try { await pageB.close(); } catch { /* pas bloquant */ }
    o.mesure("retry3_akte", AKTE);
  },
};
