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
//  3. LA GRILLE ABSENZEN & LOHN (négatif à l'origine, LECTURE SEULE —
//     cette grille gouverne la paie de Mitarbeiter RÉELS, interdite à un
//     tick de mesure, cf. n°371/K-0030). CE VOLET A CHANGÉ DE SUJET, et
//     l'en-tête le dit plutôt que de l'effacer : au 03.09.2026, relu dans
//     LohnBereich.jsx, `setAbsenzRegel` (≈ l.1031) ET `absenzStandard`
//     (≈ l.1039) sont TOUS DEUX précédés d'un `journal(...)` — « absenz-
//     regel geaendert » et « absenz-regeln standard », avec vertragsart,
//     kategorie, vorher et nachher. Le mal du n°371 EST guéri à la
//     source. Ce que la sonde peut encore prouver sans toucher la grille
//     est donc étroit, et elle ne prétend pas davantage : elle CONSIGNE
//     ce que le Verlauf porte sur ces mots-là. Prouver le témoin du
//     PROCHAIN clic demanderait de cliquer — interdit ici ; c'est nommé
//     dans `offen`.
//
// ------------------------------------------------------------
//  03.09.2026 · CE QUE CE TICK D'ADAPTATION A CORRIGÉ DANS L'INSTRUMENT
//  (aucune ligne d'application n'a bougé) :
//   · K-1414 / K-1417 — la sonde CHOISIT SON MOIS avant d'exporter. Elle
//     lisait le CSV de n'importe quel mois où l'écran avait atterri ; le
//     jour où l'atterrissage suit les données (février 2027 le 02.09),
//     elle attestait « qui, quand, quel mois » d'un mois qu'elle n'avait
//     pas choisi. Elle recule maintenant par `monatSuchenNachLabel`
//     (outil partagé `lohn-monat-suchen.mjs`) jusqu'au MOIS COURANT.
//   · DATE EN DUR — l'assertion « l'entrée dit QUEL MOIS est parti »
//     testait `/2026-/`. Vrai jusqu'au 31.12.2026, faux le 1er janvier à
//     minuit, et muette sur le mois. Le mois courant se lit à l'horloge
//     (`new Date().toISOString().slice(0, 7)`), et l'assertion compare
//     désormais `monat: AAAA-MM` du témoin au mois RÉELLEMENT ouvert.
//   · SOL NON RENDU — le Grundlohn du témoin était remis en place dans
//     le fil normal du volet 1. Toute exception entre l'écriture et la
//     restauration (un écran qui ne se rend pas, un sélecteur disparu)
//     laissait le compte P-R01-* à +1 pour toutes les sondes suivantes.
//     La restauration vit maintenant dans un `finally`.
//   · LECTURES QUI LEVAIENT — `liesGrundlohn`, `ecrireGrundlohn` et les
//     deux réglages du filtre de domaine déréférençaient sans garde
//     (`(… || {}).innerText.startsWith`, `sel.value` sur un `sel` nul) :
//     une section absente tuait la sonde entière au lieu de rougir une
//     assertion. Chacune rend un constat nommé.
//   · FILTRE DE DOMAINE — il se choisissait par le TEXTE de l'option
//     (« 💶 Lohn »), qui passe par `tt()` et change avec la langue. Il se
//     choisit par la VALEUR (`lohn`), qui est la clé du domaine.
// ============================================================
import { klickText, wartenAuf, wartenAufMenue } from "../../gemeinsam.mjs";
import { portenHandlung, VERLAUF_GRUNDLOHN } from "./_lesbar.mjs";
import { grundlohnBasisHerstellen, grundlohnSolZurueckgeben } from "../semis-soll.mjs";
// K-1414/K-1417 (02-03.09) : le mois se CHOISIT avant de lire, et le mois
// courant se lit à l'horloge. Les deux gestes vivent dans l'outil partagé —
// une sonde qui s'en refait une copie chez elle est la même dette, écrite deux
// fois (`monatJetzt` y est exporté depuis le 03.09).
import { monatJetzt, monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MA_TEMOIN = "P-R01-TZ80-OHNE-Z";
// Le libellé du mois courant tel que la barre `.mp` l'écrit. Il se dérive de
// l'HORLOGE, jamais d'une constante : « August 2026 » écrit à la main était vrai
// jusqu'au 31.08 et rouge le 1er septembre (banc
// v10.keine-sonde-friert-ein-datum-ein). La locale est fixée à l'allemand parce
// que toute cette sonde lit déjà l'écran allemand (« LOHN-MONAT — AUTOMATISCH »,
// « Stundenlöhne ») : si l'app tournait dans une autre langue, c'est la sonde
// entière qui serait aveugle, pas ce seul libellé.
const moisCourantLabel = () =>
  new Date().toLocaleDateString("de-DE", { month: "long", year: "numeric" });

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
  return attendreSection(page, o, /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/, 8, 700);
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
// 03.09 — `(… || {}).innerText.startsWith(…)` LÈVE quand la cellule manque :
// `undefined.startsWith` n'est pas « ligne absente », c'est la sonde qui meurt
// et le SOL du témoin qui reste en l'air. Toute lecture de cellule passe par
// `|| ""`, et l'absence rend `null` — un fait, pas une exception.
const liesGrundlohn = (page, ma) => page.evaluate((ma) => {
  const secS = [...document.querySelectorAll("section.sec")]
    .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!secS) return null;
  const tr = [...secS.querySelectorAll("tbody tr")]
    .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
  if (!tr) return null;
  const input = (tr.querySelectorAll("td")[3] || { querySelector: () => null }).querySelector("input");
  return input ? input.value : null;
}, ma);
async function ecrireGrundlohn(page, ma, valeur) {
  return page.evaluate((ma, valeur) => {
    const secS = [...document.querySelectorAll("section.sec")]
      .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!secS) return null;
    const tr = [...secS.querySelectorAll("tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
    if (!tr) return null;
    const input = (tr.querySelectorAll("td")[3] || { querySelector: () => null }).querySelector("input");
    if (!input) return null;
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
      .find((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
    if (!secS) return;
    const tr = [...secS.querySelectorAll("tbody tr")]
      .find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(ma));
    const input = tr && (tr.querySelectorAll("td")[3] || { querySelector: () => null }).querySelector("input");
    if (input) input.focus();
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
      // ============================================================
      //  03.09 — LE SOL SE REND DANS UN `finally`, TOUJOURS.
      //  Le rendu vivait dans le fil normal, après les lectures du Verlauf :
      //  une seule exception entre l'écriture et lui (un écran qui ne se rend
      //  pas, un `.vlf-filter select` disparu, la page qui renavigue sous une
      //  `page.evaluate`) laissait le Grundlohn de P-R01-TZ80-OHNE-Z à
      //  `avant + 1` — et TOUTES les sondes suivantes du couloir mesuraient
      //  sur ce résidu, exactement la faute que le n°431/K-0498 a payée en
      //  lisant « 19 → 18 » là où l'étalon disait « 17 → 18 ». Une sonde qui
      //  écrit doit rendre son sol même quand elle meurt.
      // ============================================================
      try {
        const surV1 = await naviVerlauf(page, o);
        o.ok(surV1, "l'écran VERLAUF — WER HAT WAS GETAN se rend");
        if (surV1) {
          await suchen(page, MA_TEMOIN);
          await o.attendre(900);
          const entrees = await liesEntrees(page);
          o.mesure("a13_verlauf_apres_edition", entrees);
          // 03.09.2026 (K-1397) — le motif etait /grundlohn geaendert/ contre un
          //  libelle qui vaut « Grundlohn geändert » : casse ET umlaut. Il ne
          //  pouvait matcher aucune entree, et la sonde accusait l'app en
          //  imprimant les entrees qui existaient. On replie les deux cotes.
          const temoin = (entrees || []).find((e) => portenHandlung(e.aktion, VERLAUF_GRUNDLOHN));
          o.ok(!!temoin, `une entrée « grundlohn geaendert » existe pour ${MA_TEMOIN} — lu: ${JSON.stringify(entrees)}`);
          if (temoin) {
            o.ok(temoin.meta.includes(String(avant)) && temoin.meta.includes(cible),
              `l'entrée porte l'ANCIEN (${avant}) ET le NOUVEAU (${cible}) — lu: ${JSON.stringify(temoin.meta)}`);
            o.ok(/👤/.test(temoin.meta) && !/👤\s*System/i.test(temoin.meta),
              `l'entrée nomme un ACTEUR réel, pas « System » — lu: ${JSON.stringify(temoin.meta)}`);
          }
        }
      } finally {
        // ---------- SOL RENDU ----------
        // Le rendu ne doit JAMAIS masquer la faute qui l'a déclenché : s'il
        // échoue à son tour, il le CONSIGNE et laisse remonter l'exception
        // d'origine (un `catch` muet ici rendrait un vert sur un sol sali).
        const surStunden2 = await naviStundenloehne(page, o);
        o.mesure("a13_sol_rendu_ecran_atteint", surStunden2);
        if (surStunden2) {
          // n°431 : vers la CONSTANTE, pas vers « avant ».
          await grundlohnSolZurueckgeben({
            ma: MA_TEMOIN,
            lire: (ma) => liesGrundlohn(page, ma),
            ecrire: (ma, v) => ecrireGrundlohnAvecFocus(page, ma, v),
            attendre: (ms) => o.attendre(ms), o, praefix: "a13",
          });
        } else {
          o.ok(false, `le SOL de ${MA_TEMOIN} n'a PAS pu être rendu : l'écran STUNDENLÖHNE ne s'est pas rendu après l'écriture (valeur laissée : ${cible})`);
        }
      }
      const surV2 = await naviVerlauf(page, o);
      if (surV2) {
        await suchen(page, MA_TEMOIN);
        await o.attendre(900);
        const entreesApresRestauration = await liesEntrees(page);
        o.mesure("a13_verlauf_apres_restauration", entreesApresRestauration);
        const nb = (entreesApresRestauration || []).filter((e) => portenHandlung(e.aktion, VERLAUF_GRUNDLOHN)).length;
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
        // ============================================================
        //  03.09 · K-1414/K-1417 — LA SONDE CHOISIT LE MOIS QU'ELLE EXPORTE.
        //  `csv()` (LohnBereich.jsx ≈ l.311) exporte `mk`, le mois de la barre
        //  `.mp`, et le témoin le nomme (`ref.monat`). Cette sonde cliquait CSV
        //  sur le mois où l'écran avait atterri — et l'atterrissage suit les
        //  données (février 2027 le 02.09). Elle attestait donc « quel mois est
        //  parti » d'un mois qu'elle n'avait pas choisi, et le jour où
        //  l'atterrissage change, la même ligne d'application vaut vert ou
        //  rouge au hasard. On se porte sur le MOIS COURANT — celui que K-1417
        //  garantit présent dans la barre — et l'échec, s'il vient, NOMME les
        //  mois visités au lieu d'accuser l'application.
        // ============================================================
        const moisVoulu = moisCourantLabel();
        const auf = await monatSuchenNachLabel(page, o, new RegExp(moisVoulu, "i"));
        o.mesure("a13_mois_choisi_avant_export", auf);
        o.ok(auf.trouve, auf.trouve
          ? `la barre des mois se porte sur le mois courant (${moisVoulu})`
          : monatFehlschlagSatz(`le mois courant (${moisVoulu})`, auf));
        const clicOk = await page.evaluate(() => {
          const s = [...document.querySelectorAll("section.sec")].find((x) => /LOHN-MONAT — AUTOMATISCH/.test((x.querySelector(".sec-t") || {}).innerText || ""));
          const btn = s && [...s.querySelectorAll("button")].find((b) => (b.innerText || "").trim() === "CSV");
          if (!btn) return false; btn.click(); return true;
        });
        o.ok(clicOk, "le bouton CSV de LOHN-MONAT se clique");
        await o.attendre(1800);
        const surV3 = await naviVerlauf(page, o);
        if (surV3) {
          // 03.09 — LE DOMAINE SE CHOISIT PAR SA CLÉ, PAS PAR SON LIBELLÉ.
          // `<option value={d}>{dIc(d)} {dLabel(d)}</option>` (VerlaufView.jsx
          // ≈ l.254) : la valeur est la clé du domaine (`lohn`), le texte passe
          // par `tt()` et suit la langue de l'écran. Chercher « Lohn » dans le
          // TEXTE, c'était faire dépendre le filtre de la langue active. Et
          // `s`/`sel` peuvent manquer : un déréférencement nu tuait la sonde
          // au lieu de rendre un fait.
          const filtreOk = await page.evaluate(() => {
            const s = [...document.querySelectorAll("section.sec")]
              .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
            const sel = s && s.querySelector(".vlf-filter select");
            if (!sel) return "aucun select de domaine";
            const opt = [...sel.options].find((x) => x.value === "lohn");
            if (!opt) return `aucune option « lohn » — vues : ${[...sel.options].map((x) => x.value).join(",")}`;
            sel.value = opt.value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          });
          o.ok(filtreOk === true, `le filtre de domaine se porte sur « lohn » — lu: ${JSON.stringify(filtreOk)}`);
          await o.attendre(900);
          await suchen(page, "");
          await o.attendre(900);
          const apresExport = await liesEntrees(page);
          o.mesure("a13_verlauf_domaine_lohn_apres_export", apresExport);
          // 04.09.2026 (17 h, Porte --deploy) : la PREMIÈRE entrée « export csv » n'est pas
          // forcément LA MIENNE — une sonde voisine (e-ln-lohn-ecrans, Lohnbuchhaltung,
          // 2027-02) venait d'exporter une minute avant, et le témoin se lisait sur son
          // export à elle. On cherche d'abord l'export DU MOIS ATTENDU ; à défaut, la
          // première entrée reste — et l'assertion du mois dira, elle, ce qui manque.
          const monatGesucht = monatJetzt();
          const istExport = (e) => /export/i.test(e.aktion) && /csv/i.test(e.aktion);
          const exportTrace = (apresExport || []).find((e) => istExport(e) && ((e.bezug || "") + " " + (e.meta || "")).includes(monatGesucht))
            || (apresExport || []).find(istExport);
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
            // ============================================================
            //  03.09 — « QUEL MOIS » SE COMPARE AU MOIS OUVERT, PAS À 2026.
            //  L'assertion testait `/2026-/` : vraie pour n'importe quel mois
            //  de 2026, et FAUSSE le 1er janvier 2027 à minuit sans qu'une
            //  ligne de l'application ait bougé — la faute exacte que le banc
            //  v10.keine-sonde-friert-ein-datum-ein garde depuis le 02.09.
            //  `exportSpur` range `monat: AAAA-MM` (LohnBereich.jsx ≈ l.312) et
            //  `refText` le rend dans `.vlf-ref` : on lit donc CE mois-là et on
            //  le confronte au mois courant tiré de l'horloge — la seule
            //  comparaison qui prouve que le témoin dit le bon mois, et non
            //  qu'il dit une année.
            // ============================================================
            const attendu = monatJetzt();
            const lu = ((exportTrace.bezug || "") + " " + (exportTrace.meta || ""))
              .match(/(\d{4}-\d{2})/);
            o.mesure("a13_export_mois_attendu", attendu);
            o.mesure("a13_export_mois_lu", lu ? lu[1] : null);
            o.ok(!!lu, `l'entrée d'export dit QUEL MOIS est parti (une clé AAAA-MM) — lu: ${JSON.stringify(exportTrace.bezug)}`);
            // Le mois nommé n'est exigible que si la sonde a bien pu SE PORTER
            // sur le mois courant : sinon elle a exporté le mois où l'écran
            // était, et lui reprocher de le dire serait accuser l'application
            // d'une cécité d'instrument (K-1414).
            if (lu && auf.trouve) {
              o.ok(lu[1] === attendu,
                `le témoin nomme le mois RÉELLEMENT exporté (${attendu}) — lu: ${lu[1]} · bezug: ${JSON.stringify(exportTrace.bezug)}`);
            } else if (lu) {
              o.mesure("a13_export_mois_non_verifiable",
                `mois courant non atteint dans la barre (dernier ouvert : ${auf.mois || "?"}) — le témoin dit ${lu[1]}, aucun verdict sur l'application`);
            }
          }
        }
      }
    } finally {
      // 03.09 — UN CATCH NE MANGE PLUS L'ERREUR. Le nettoyage reste
      // best-effort (un dossier temporaire qui survit ne fausse aucune
      // mesure), mais l'échec se CONSIGNE : sinon un profil de mesure qui
      // n'arrive plus à nettoyer son couloir remplit le disque en silence,
      // et personne ne sait par quoi.
      try { rmSync(dossierDl, { recursive: true, force: true }); }
      catch (e) { o.mesure("a13_nettoyage_dossier_temp_echoue", `${dossierDl} — ${String(e).slice(0, 160)}`); }
    }

    // ============================================================
    //  3. LA GRILLE ABSENZEN & LOHN — LECTURE SEULE (n°371/K-0030 : la
    //     modifier serait toucher la paie de Mitarbeiter RÉELS, interdit
    //     à un tick de mesure). On lit son état, et on relit le Verlauf
    //     — exactement la méthode de K-0030, rejouée aujourd'hui.
    //
    //  03.09 — CE VOLET NE MESURE PLUS UN MANQUE : IL EST GUÉRI À LA SOURCE.
    //  Relu ce soir dans LohnBereich.jsx, `setAbsenzRegel` (≈ l.1031) et
    //  `absenzStandard` (≈ l.1039) sont précédés d'un `journal(...)` qui porte
    //  vertragsart, kategorie, vorher et nachher. Les recherches ci-dessous
    //  restent donc des CONSIGNATIONS (`o.mesure`) et non des assertions : sans
    //  clic — interdit ici — aucune entrée neuve ne peut naître, et exiger
    //  qu'il en existe déjà une ferait rougir l'application pour le seul motif
    //  que personne n'a touché la grille depuis le dernier archivage.
    // ============================================================
    const surKond = await naviLohnAutomatisch(page, o, "Konditionen");
    o.ok(surKond, "l'écran KONDITIONEN se rend (lecture seule, aucun clic sur la grille)");
    if (surKond) {
      await page.screenshot({ path: "v10-r01-a13-konditionen-grille-non-touchee.jpeg", type: "jpeg", quality: 70 });
    }
    const surV4 = await naviVerlauf(page, o);
    if (surV4) {
      // Le filtre laissé sur « lohn » par le volet 2 doit être RENDU à « tous
      // les domaines », sinon les trois recherches ci-dessous cherchent dans un
      // sous-ensemble sans le dire. `s`/`sel` peuvent manquer : gardés.
      const filtreRendu = await page.evaluate(() => {
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => /VERLAUF — WER HAT WAS GETAN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
        const sel = s && s.querySelector(".vlf-filter select");
        if (!sel) return "aucun select de domaine";
        if (sel.value) { sel.value = ""; sel.dispatchEvent(new Event("change", { bubbles: true })); }
        return true;
      });
      o.mesure("a13_filtre_domaine_rendu_a_tous", filtreRendu);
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
