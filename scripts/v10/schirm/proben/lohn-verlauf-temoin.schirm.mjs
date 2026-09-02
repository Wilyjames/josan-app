// ============================================================
//  SCHIRM · R01 · A13 (LA TRACE) — REVIERE.md, verbatim : « Chaque
//  réglage de paie change avec témoin (mécanique du n°226 : ancien,
//  nouveau, règle, champ, auteur) ; chaque export laisse qui et
//  quand ; le Verlauf du Mitarbeiter dit son mois. »
//
//  TROIS VOLETS :
//
//  1. LE CAS QUI MARCHE (positif, sur un compte P-R01-* réversible) —
//     un Grundlohn édité dans STUNDENLÖHNE JE MITARBEITER (le champ
//     est câblé par `spur()`, LohnBereich.jsx) laisse une entrée
//     Verlauf « grundlohn geaendert » avec vorher/nachher/mitarbeiter/
//     acteur — puis le SOL RENDU laisse lui-même une seconde entrée.
//
//  2. UN EXPORT LAISSE QUI ET QUAND (positif depuis n°378 ; l'assertion
//     était écrite à l'envers, verte sur le vide, jusqu'au 28.08 — cf.
//     K-0039). Geste : un export réel mais inoffensif (un export est une
//     LECTURE en mémoire, doctrine A7) sur LOHN-MONAT — AUTOMATISCH,
//     puis relecture du Verlauf filtré sur le domaine « lohn ». Le
//     Wortlaut de A13 promet « qui et quand » pour un export au même
//     titre que pour un réglage : la sonde l'EXIGE désormais, et rougit
//     tant qu'aucune entrée d'export ne porte l'acteur.
//
//  3. LA GRILLE ABSENZEN & LOHN N'A JAMAIS DE TÉMOIN (négatif, LECTURE
//     SEULE — cette grille gouverne la paie de Mitarbeiter RÉELS,
//     interdite à un tick de mesure, cf. n°371/K-0030) — `setAbsenzRegel`
//     et `absenzStandard` (LohnBereich.jsx) n'appellent ni `journal()`
//     ni `spur()`. C'est la mécanique qui explique pourquoi n°371 a pu
//     rester dix jours sans auteur ni date : le mal n'est pas guéri, la
//     même grille resterait aussi muette pour le PROCHAIN clic.
// ============================================================
import { klickText, wartenAuf, wartenAufMenue } from "../../gemeinsam.mjs";
import { grundlohnBasisHerstellen, grundlohnSolZurueckgeben } from "../semis-soll.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MA_TEMOIN = "P-R01-TZ80-OHNE-Z";

async function attendreSection(page, o, muster, essais = 10, pas = 700) {
  for (let i = 0; i < essais; i++) {
    const ok = await page.evaluate((m) => [...document.querySelectorAll("section.sec")]
      .some((s) => new RegExp(m).test((s.querySelector(".sec-t") || {}).innerText || "")), muster.source);
    if (ok) return true;
    await o.attendre(pas);
  }
  return false;
}
async function segment(page, o, label) {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((b) => (b.innerText || "").trim() === label);
    if (!btn) return false;
    btn.scrollIntoView({ block: "center" }); btn.click(); return true;
  }, label);
  await o.attendre(1200);
  return ok;
}
// Titre affiché une fois l'onglet vraiment atteint — pas le nom du bouton
// (« Konditionen » n'apparaît dans AUCUN sec-t, cf. leçon TEST46/A5 sur les
// libellés d'écran qui diffèrent du texte du bouton qui y mène).
const TITRE_ONGLET = {
  "Lohn-Monat": /LOHN-MONAT — AUTOMATISCH/,
  "Konditionen": /ABSENZEN & LOHN/,
};
const TOUS_ONGLETS = /LOHN-MONAT — AUTOMATISCH|LOHN-KLÄRUNG|NACHWEIS|MONATSABSCHLUSS|ABSENZEN & LOHN|ZUSCHLÄGE ÜZ/;
// « Lohn (automatisch) » (segments : Lohn-Monat, Konditionen, …) et
// « Stundenlöhne » sont DEUX ITEMS DISTINCTS du menu latéral (groupe
// VERWALTUNG, App.jsx) — pas un onglet dans l'autre. Le premier jet de
// cette sonde les confondait (ROUGE : « Stundenlöhne » n'est PAS un
// `.seg2` de Lohn (automatisch), c'est sa propre entrée de menu).
async function naviLohnAutomatisch(page, o, tab) {
  await klickText(page, "Lohn");
  await o.attendre(1000);
  await klickText(page, "Lohn (automatisch)", { genau: true });
  const pret = await attendreSection(page, o, TOUS_ONGLETS);
  if (!pret) return false;
  await segment(page, o, tab);
  const cible = TITRE_ONGLET[tab];
  if (cible) return attendreSection(page, o, cible, 8, 500);
  return true;
}
async function naviStundenloehne(page, o) {
  await klickText(page, "Lohn");
  await o.attendre(1000);
  await klickText(page, "Stundenlöhne", { genau: true });
  return attendreSection(page, o, /STUNDENLÖHNE.*JE MITARBEITER/, 8, 700);
}
async function naviVerlauf(page, o) {
  const clicOk = await klickText(page, "Verlauf (wer hat was getan)", { genau: true });
  const ok = await attendreSection(page, o, /VERLAUF — WER HAT WAS GETAN/, 12, 700);
  if (!ok) {
    const titres = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .map((s) => (s.querySelector(".sec-t") || {}).innerText || null));
    o.mesure("a13_diag_verlauf_clic", clicOk);
    o.mesure("a13_diag_verlauf_titres", titres);
  }
  return ok;
}
const suchen = (page, texte) => page.evaluate((texte) => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const input = s.querySelector(".vlf-such");
  if (!input) return null;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, texte);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}, texte);
const liesEntrees = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  return [...s.querySelectorAll(".vlf-liste .vlf-e")].map((e) => ({
    aktion: (e.querySelector(".vlf-akt") || {}).innerText || "",
    meta: (e.querySelector(".vlf-e-m") || {}).innerText || "",
    zeit: (e.querySelector(".vlf-zeit") || {}).innerText || "",
    bezug: (e.querySelector(".vlf-ref") || {}).innerText || "",
  }));
});
const liesGrundlohn = (page, ma) => page.evaluate((ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return null;
  const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
  if (!tr) return null;
  const input = tr.querySelectorAll("td")[3].querySelector("input");
  return input ? input.value : null;
}, ma);
async function ecrireGrundlohn(page, ma, valeur) {
  return page.evaluate((ma, valeur) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
    const input = tr.querySelectorAll("td")[3].querySelector("input");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(input, String(valeur));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    // React 19 implémente onBlur via l'évènement natif BUBBLANT « focusout »
    // (délégation au conteneur racine), pas via « blur » (qui ne bulle pas et
    // n'est écouté par rien ici) — un `dispatchEvent(new Event("blur"))` ne
    // déclenche donc JAMAIS `spur().onBlur`. Un vrai `input.blur()` déclenche
    // la perte de focus réelle du navigateur, qui émet « blur » ET « focusout »
    // comme évènements de confiance — c'est la seule méthode fiable ici.
    input.blur();
    return input.value;
  }, ma, valeur);
}
// n°226 : `spur()` lit la valeur AU FOCUS (React onFocus, via un vrai
// `element.focus()` natif — `dispatchEvent(new Event("focus"))` ne traverse
// pas fiablement le système synthétique de React, `focus` ne bulle pas dans
// le DOM) — il faut donc poser le focus AVANT de changer la valeur, sinon
// `spurVorher[k]` capture déjà la valeur cible.
async function ecrireGrundlohnAvecFocus(page, ma, valeur) {
  await page.evaluate((ma) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
    tr.querySelectorAll("td")[3].querySelector("input").focus();
  }, ma);
  await new Promise((r) => setTimeout(r, 150));
  return ecrireGrundlohn(page, ma, valeur);
}
// LEÇON DE PROFIL (BAUJOURNAL 27.08 soir, A5) : le rôle actif est un état
// CLIENT persistant qui survit d'un lauf à l'autre, et peut être plus étroit
// que ce que la session PERMET — mesuré ici même : le rôle hérité portait
// VERWALTUNG (Lohn) mais pas PROTOKOLL (Verlauf). On ne suppose donc jamais
// le rôle : on l'ÉLARGIT explicitement avant de compter sur un groupe de
// menu absent.
async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("a13_diag_profil_bascule_absente", true); return false; }
    // n°387 (28.08) : on attend l'ECRAN DE CHOIX, pas 1200 ms. Cette
    // fonction dormait un temps fixe puis lisait : dans la course
    // chargee de la Porte du 28.08 (P7, 543 s), elle a repondu « pas
    // d'Administrator » sur une production ou il y en avait un, et la
    // meme sonde rejouee seule a rendu 18/18. Le menu met de 2,2 s a
    // 8,1 s a se rendre — mesure le meme matin.
    await wartenAuf(page, () => !document.querySelector(".side-nav"), 20);
  }
  await klickText(page, "Administrator");
  // Le menu doit etre FINI (dernier groupe TEAM) avant qu'on conclue
  // quoi que ce soit de l'absence d'un groupe.
  await wartenAufMenue(page, 45);
  return wartenAuf(page, () => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())), 20);
}

export const probe = {
  nom: "lohn-verlauf-temoin",
  braucht: "sitzung",
  origine: "R01 · A13 (LA TRACE) · n°226/n°371",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // Le rôle actif est un état CLIENT persistant (leçon A5) : cette sonde a
    // besoin à la fois du groupe VERWALTUNG (Lohn/Stundenlöhne) et du groupe
    // PROTOKOLL (Verlauf) — on élargit explicitement plutôt que de supposer
    // le rôle hérité d'un lauf antérieur.
    const aAdmin = await assurerAdministrator(page, o);
    o.ok(aAdmin, "le rôle Administrator est actif (groupe PROTOKOLL visible)");

    // ============================================================
    //  1. LE CAS QUI MARCHE — Grundlohn édité, témoin lu au Verlauf
    // ============================================================
    const surStunden = await naviStundenloehne(page, o);
    o.ok(surStunden, "la section STUNDENLÖHNE JE MITARBEITER se rend");
    let avant = null, cible = null;
    if (surStunden) {
      // n°431 — le témoin du Verlauf compare l'ANCIEN au NOUVEAU : si l'ANCIEN
      // est le résidu d'une sonde voisine plutôt que la valeur canonique, la
      // comparaison porte sur du sable et la sonde rougit pour la faute d'une
      // autre. C'est exactement ce que K-0498 a mesuré en direct (« 19 -> 18 »
      // attendu « 17 -> 18 »). On ÉTABLIT donc la base avant de mesurer.
      const base = await grundlohnBasisHerstellen({
        ma: MA_TEMOIN,
        lire: (ma) => liesGrundlohn(page, ma),
        ecrire: (ma, v) => ecrireGrundlohnAvecFocus(page, ma, v),
        attendre: (ms) => o.attendre(ms), o, praefix: "a13",
      });
      avant = base.basis;
      if (avant != null) {
        cible = String(Number(avant) + 1);
        const ecrit = await ecrireGrundlohnAvecFocus(page, MA_TEMOIN, cible);
        o.ok(ecrit === cible, `le champ accepte la nouvelle valeur (lu: ${ecrit})`);
        await o.attendre(1500);
      }
    }
    if (avant != null && cible != null) {
      const surV1 = await naviVerlauf(page, o);
      o.ok(surV1, "l'écran VERLAUF — WER HAT WAS GETAN se rend");
      if (surV1) {
        await suchen(page, MA_TEMOIN);
        await o.attendre(900);
        const entrees = await liesEntrees(page);
        o.mesure("a13_verlauf_apres_edition", entrees);
        const temoin = (entrees || []).find((e) => /grundlohn geaendert/.test(e.aktion));
        o.ok(!!temoin, `une entrée « grundlohn geaendert » existe pour ${MA_TEMOIN} — lu: ${JSON.stringify(entrees)}`);
        if (temoin) {
          o.ok(temoin.meta.includes(String(avant)) && temoin.meta.includes(cible),
            `l'entrée porte l'ANCIEN (${avant}) ET le NOUVEAU (${cible}) — lu: ${JSON.stringify(temoin.meta)}`);
          o.ok(/👤/.test(temoin.meta) && !/👤\s*System/i.test(temoin.meta),
            `l'entrée nomme un ACTEUR réel, pas « System » — lu: ${JSON.stringify(temoin.meta)}`);
        }
      }
      // ---------- SOL RENDU, et sa PROPRE trace ----------
      const surStunden2 = await naviStundenloehne(page, o);
      if (surStunden2) {
        // n°431 : vers la CONSTANTE, pas vers « avant ».
        await grundlohnSolZurueckgeben({
          ma: MA_TEMOIN,
          lire: (ma) => liesGrundlohn(page, ma),
          ecrire: (ma, v) => ecrireGrundlohnAvecFocus(page, ma, v),
          attendre: (ms) => o.attendre(ms), o, praefix: "a13",
        });
      }
      const surV2 = await naviVerlauf(page, o);
      if (surV2) {
        await suchen(page, MA_TEMOIN);
        await o.attendre(900);
        const entreesApresRestauration = await liesEntrees(page);
        o.mesure("a13_verlauf_apres_restauration", entreesApresRestauration);
        const nb = (entreesApresRestauration || []).filter((e) => /grundlohn geaendert/.test(e.aktion)).length;
        o.ok(nb >= 2, `le SOL RENDU laisse SA PROPRE trace (2e entrée « grundlohn geaendert ») — lu: ${nb} entrée(s)`);
      }
    }

    // ============================================================
    //  2. UN EXPORT LAISSE QUI ET QUAND — CSV du module Lohn-Monat
    // ============================================================
    const dossierDl = mkdtempSync(join(tmpdir(), "v10-a13-"));
    try {
      const cdp = await page.createCDPSession();
      await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: dossierDl });
      const surMonat = await naviLohnAutomatisch(page, o, "Lohn-Monat");
      o.ok(surMonat, "l'écran LOHN-MONAT — AUTOMATISCH se rend, avant l'export");
      if (surMonat) {
        const clicOk = await page.evaluate(() => {
          const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
          if (!btn) return false; btn.click(); return true;
        });
        o.ok(clicOk, "le bouton CSV de LOHN-MONAT se clique");
        await o.attendre(1800);
        const surV3 = await naviVerlauf(page, o);
        if (surV3) {
          await page.evaluate(() => {
            const s = [...document.querySelectorAll("section.sec")]
              .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const sel = s.querySelector(".vlf-filter select");
            const opt = [...sel.options].find((o) => /Lohn\b/.test(o.textContent));
            if (opt) { sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true })); }
          });
          await o.attendre(900);
          await suchen(page, "");
          await o.attendre(900);
          const apresExport = await liesEntrees(page);
          o.mesure("a13_verlauf_domaine_lohn_apres_export", apresExport);
          const exportTrace = (apresExport || []).find((e) => /export/i.test(e.aktion) && /csv/i.test(e.aktion));
          o.ok(!!exportTrace,
            `n°378 : le clic sur CSV laisse une entrée Verlauf « export csv » dans le domaine « lohn » (${(apresExport || []).length} entrées lues) — échantillon: ${JSON.stringify((apresExport || []).slice(0, 3))}`);
          // « qui et quand », les deux mots du Wortlaut : l'entrée nomme un
          // acteur réel (jamais « System ») et porte son horodatage.
          if (exportTrace) {
            o.mesure("a13_export_trace", exportTrace);
            o.ok(/👤/.test(exportTrace.meta) && !/👤\s*System/i.test(exportTrace.meta),
              `l'entrée d'export nomme QUI — lu: ${JSON.stringify(exportTrace.meta)}`);
            o.ok(!!(exportTrace.zeit || "").trim(),
              `l'entrée d'export porte QUAND — lu: ${JSON.stringify(exportTrace.zeit)}`);
            o.ok(/2026-/.test(exportTrace.bezug || "") || /2026-/.test(exportTrace.meta || ""),
              `l'entrée d'export dit QUEL MOIS est parti — lu: ${JSON.stringify(exportTrace.bezug)}`);
          }
        }
      }
    } finally {
      try { rmSync(dossierDl, { recursive: true, force: true }); } catch { /* nettoyage best-effort */ }
    }

    // ============================================================
    //  3. LA GRILLE ABSENZEN & LOHN — LECTURE SEULE (n°371/K-0030 : la
    //     modifier serait toucher la paie de Mitarbeiter RÉELS, interdit
    //     à un tick de mesure). On lit son état, et on relit le Verlauf
    //     — exactement la méthode de K-0030, rejouée aujourd'hui.
    // ============================================================
    const surKond = await naviLohnAutomatisch(page, o, "Konditionen");
    o.ok(surKond, "l'écran KONDITIONEN se rend (lecture seule, aucun clic sur la grille)");
    if (surKond) {
      await page.screenshot({ path: "v10-r01-a13-konditionen-grille-non-touchee.jpeg", type: "jpeg", quality: 70 });
    }
    const surV4 = await naviVerlauf(page, o);
    if (surV4) {
      await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const sel = s.querySelector(".vlf-filter select");
        if (sel.value) { sel.value = ""; sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      for (const mot of ["urlaub", "absenz-regel", "regel"]) {
        await suchen(page, mot);
        await o.attendre(900);
        const trouve = await liesEntrees(page);
        o.mesure(`a13_verlauf_recherche_${mot}`, trouve);
      }
    }

    await page.screenshot({ path: "v10-r01-a13-trace.jpeg", type: "jpeg", quality: 70 });
  },
};
