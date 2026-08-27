// ============================================================
//  SCHIRM · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ) — LE CALCUL, SON
//  HÉRITAGE, SA PROVENANCE VISIBLE.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.748-756 — « Vérifie le
//  calcul, l'héritage d'un taux, et que la provenance est visible —
//  hérité ou saisi. » Wortlaut 37 (montants réglés dans l'app, par
//  Mitarbeiter) et 122 (le Funktionszusatz dépend de l'homme, pas
//  seulement de la fonction).
//
//  CE QUE LA SONDE PROUVE :
//    · le taux d'un Mitarbeiter pour une fonction, quand rien n'est saisi
//      pour CETTE fonction, HÉRITE de Grundlohn + Funktionszusatz — lu
//      dans src/lib/lohn.js `rateFor`/`zusatzFuer` (l.345-378) ;
//    · la provenance de ce taux hérité est VISIBLE à l'écran, pas
//      seulement calculée en coulisse : le placeholder porte le montant,
//      le title porte la décomposition « 15 € + 3,5 € = 18,5 €/h » ;
//    · un Funktionszusatz réglé pour UN Mitarbeiter (P-R01-VOLLZEIT, code
//      325 BÜP) n'affecte que lui — le compteur « N× eigen » sous le
//      code compte au moins lui.
//
//  RÉ-EXÉCUTION (SCHIRM = preuve REJOUABLE) : le semis (Wortlaut 174+175)
//  RESTE d'un lauf à l'autre — la sonde ne suppose donc jamais un état
//  vierge. Premier passage : elle POSE 3,50 €/h et le mesure. Passages
//  suivants : elle LIT ce qui est déjà là et vérifie que le calcul tient
//  toujours pour CETTE valeur — la preuve porte sur le MÉCANISME, pas
//  sur un compteur qui ne peut plus repartir de zéro une fois le semis
//  posé. Le code choisi (325 BÜP) portait « — » avant le tout premier
//  passage (mesuré, scripts/v10/tmp/test43-lire-etat.mjs) : la sonde ne
//  touche AUCUN barème global (les 13 AUSGANGSWERT restent vides) et ne
//  dérange donc aucun Mitarbeiter réel.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA = "P-R01-VOLLZEIT";
const CODE = "325";
const ZUSATZ_PAR_DEFAUT = 3.5;

export const probe = {
  nom: "lohn-grundlohn-berechnung",
  braucht: "sitzung",
  origine: "R01 · TEST 43 (GRUNDLOHN ET FUNKTIONSZUSATZ), socle du scénario",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Stundenlöhne", { genau: true });
    // La section peut rendre après le clic (fetch async) : on attend le
    // fait, pas une durée fixe — la leçon du n°327bis (ne pas mesurer
    // depuis un DOM pas encore réel).
    let pret = false;
    for (let i = 0; i < 8 && !pret; i++) {
      await o.attendre(700);
      pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const etat = await page.evaluate((ma, code) => {
      const secs = [...document.querySelectorAll("section.sec")];
      const secZ = secs.find((s) => /FUNKTIONSZUSATZ/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const secS = secs.find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const headZ = [...secZ.querySelectorAll("thead th")].map((th) => th.innerText.trim().split("\n")[0]);
      const idxZ = headZ.indexOf(code);
      const eigen = secZ.querySelectorAll("tbody tr")[1].querySelectorAll("td")[idxZ].innerText.trim();
      const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
      const idx = headCodes.indexOf(code);
      const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
      const std = tr ? tr.querySelectorAll("td")[3].querySelector("input").value : null;
      const cell = tr ? tr.querySelectorAll("td")[4 + idx].querySelector("input") : null;
      const badge = tr ? (tr.querySelector("span.wchip") || {}).innerText || null : null;
      return { eigen, std, badge, valeur: cell ? cell.value : null, placeholder: cell ? cell.placeholder : null, title: cell ? cell.title : null };
    }, MA, CODE);
    o.mesure("etat_avant_semis", etat);
    o.ok(!!etat.std, `la ligne de ${MA} existe et porte un Grundlohn (lu: ${etat.std})`);
    if (!etat.std) return;
    const grundlohn = Number(etat.std);
    o.ok(etat.valeur === "", `${MA}, code ${CODE} : aucun taux explicite saisi (héritage attendu)`);

    const dejaPose = etat.eigen !== "—";
    o.mesure("deja_pose_par_un_run_precedent", dejaPose);
    if (dejaPose) {
      // Le semis a déjà été posé par un passage antérieur (Wortlaut
      // 174+175 : il RESTE). On lit sa valeur au lieu d'en supposer une.
      const zActuel = grundlohn + Number((etat.title.match(/\+ ([\d,]+) €/) || [, "0"])[1].replace(",", "."));
      o.ok(etat.placeholder === String(zActuel).replace(".", ","),
        `héritage DÉJÀ SEMÉ = Grundlohn + Zusatz posé (lu: ${etat.placeholder}, recalculé: ${zActuel})`);
    } else {
      o.ok(etat.eigen === "—", `code ${CODE} : zéro Mitarbeiter avec barème propre avant le semis (lu: ${etat.eigen})`);
      o.ok(etat.placeholder === String(grundlohn).replace(".", ","),
        `héritage AVANT semis = seul le Grundlohn (lu: ${etat.placeholder}, attendu: ${grundlohn})`);
    }

    const valeurAPoser = dejaPose ? null : ZUSATZ_PAR_DEFAUT;
    if (valeurAPoser != null) {
      const ouvert = await page.evaluate((ma) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
        const btn = tr.querySelector("button.linkbtn");
        if (!btn) return false;
        btn.click();
        return true;
      }, MA);
      o.ok(ouvert, `le bouton « ± Zusätze » de ${MA} existe et se clique`);
      await o.attendre(600);

      const pose = await page.evaluate((ma, code, valeur) => {
        const secS = [...document.querySelectorAll("section.sec")]
          .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        const rows = [...secS.querySelectorAll("tbody tr")];
        const i = rows.findIndex((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
        const detailRow = rows[i + 1];
        if (!detailRow || !detailRow.classList.contains("lm-det")) return { ok: false, motif: "pas de ligne de détail après la ligne du Mitarbeiter" };
        const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
        const idx = headCodes.indexOf(code);
        const cell = detailRow.querySelectorAll("td")[1 + idx].querySelector("input");
        if (!cell) return { ok: false, motif: "cellule de Zusatz introuvable" };
        const setI = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setI.call(cell, String(valeur));
        cell.dispatchEvent(new Event("input", { bubbles: true }));
        cell.dispatchEvent(new Event("change", { bubbles: true }));
        cell.dispatchEvent(new Event("blur", { bubbles: true }));
        return { ok: true, valeurEcrite: cell.value };
      }, MA, CODE, valeurAPoser);
      o.mesure("pose_zusatz", pose);
      o.ok(pose.ok, `le Funktionszusatz individuel (code ${CODE}, ${valeurAPoser} €) s'écrit dans le champ (${pose.motif || "ok"})`);
      await o.attendre(2500);
    }

    // ---------- LA RELECTURE : calcul, provenance, compteur — vrai dans
    // les DEUX cas (semis neuf ou déjà posé) ----------
    const apres = await page.evaluate((ma, code) => {
      const secs = [...document.querySelectorAll("section.sec")];
      const secZ = secs.find((s) => /FUNKTIONSZUSATZ/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const secS = secs.find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const headZ = [...secZ.querySelectorAll("thead th")].map((th) => th.innerText.trim().split("\n")[0]);
      const idxZ = headZ.indexOf(code);
      const eigenApres = secZ.querySelectorAll("tbody tr")[1].querySelectorAll("td")[idxZ].innerText.trim();
      const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
      const idx = headCodes.indexOf(code);
      const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
      const badge = (tr.querySelector("span.wchip") || {}).innerText || null;
      const cell = tr.querySelectorAll("td")[4 + idx].querySelector("input");
      return { eigenApres, badge, valeur: cell.value, placeholder: cell.placeholder, title: cell.title };
    }, MA, CODE);
    o.mesure("apres", apres);
    o.ok(apres.eigenApres !== "—", `code ${CODE} : au moins un Mitarbeiter avec barème propre (lu: ${apres.eigenApres})`);
    o.ok(!!apres.badge && /^±\d+$/.test(apres.badge), `${MA} porte un badge « ±N » sur sa ligne (lu: ${apres.badge})`);
    o.ok(apres.valeur === "", `${MA}, code ${CODE} : toujours AUCUN taux explicite (le Zusatz seul ne fixe pas la fonction)`);
    const zusatzLu = Number((apres.title.match(/[+−]\s*([\d,]+)\s*€/) || [, "0"])[1].replace(",", "."));
    const attendu = Math.round((grundlohn + zusatzLu) * 100) / 100;
    const attenduTxt = String(attendu).replace(".", ",");
    o.ok(apres.placeholder === attenduTxt,
      `LE CALCUL : ${grundlohn} € + ${zusatzLu} € = ${attendu} €/h, lu dans le placeholder (${apres.placeholder})`);
    o.ok(apres.title.includes(`${grundlohn} €`) && apres.title.includes(`${attenduTxt} €/h`),
      `LA PROVENANCE VISIBLE : le title porte la décomposition (lu: "${apres.title}")`);

    await page.screenshot({ path: "v10-r01-test43-grundlohn-heritage.jpeg", type: "jpeg", quality: 70 });
  },
};
