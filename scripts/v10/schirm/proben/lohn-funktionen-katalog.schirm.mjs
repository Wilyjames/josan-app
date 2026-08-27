// ============================================================
//  SCHIRM · TEST 44 (CODES DES FONCTIONS) — FERMETURE FORMELLE.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.757-762 (verbatim) —
//  « Vérifie chaque code, son libellé, son tarif, son effet sur la
//  paie. » TEST 43 avait effleuré ce test EN PASSANT (deux codes sur
//  treize, 325 et 375) et KAMPAGNE-STAND le disait « EFFLEURÉ, PAS
//  FERMÉ : verifie par LECTURE, aucune assertion programmee ecrite ».
//  Cette sonde couvre les TREIZE codes du catalogue, sur TROIS surfaces
//  distinctes, en LECTURE SEULE — aucun bareme global, aucun taux
//  individuel n'est touche.
//
//  CE QUE LA SONDE PROUVE :
//    · CHAQUE CODE : les 13 en-tetes (code + kuerzel) de la table
//      FUNKTIONSZUSATZ et de la table STUNDENLÖHNE (Lohn > Stundenlöhne)
//      correspondent, DANS L'ORDRE, au catalogue source
//      (src/lib/funktionen.js FUNKTIONS_KATALOG) ;
//    · SON LIBELLE : le damier du Nachweis (Lohn automatisch > Nachweis)
//      est la SEULE surface qui porte le NOM COMPLET de la fonction (le
//      title de chaque colonne, NachweisTab.jsx l.281) — verifie pour
//      les 13 codes, dans l'ordre ;
//    · SON TARIF : la ligne AUSGANGSWERT (FUNKTIONSZUSATZ) est lisible
//      et numerique pour les 13 codes (aucun code ne rend une cellule
//      cassee) — valeurs relevees en mesure, jamais jugees (reglage de
//      Wilfrid, pas une donnee du code) ;
//    · SON EFFET SUR LA PAIE : sur UN temoin sans aucun bareme propre
//      (P-R01-GERING36, deja etabli par TEST 43 comme "temoin" pour le
//      code 375 — verifie ici pour les 13), le taux herite
//      (rateFor/zusatzFuer, src/lib/lohn.js) et sa decomposition visible
//      dans le title sont arithmetiquement coherents POUR CHACUN DES 13
//      CODES, pas seulement les deux deja testes.
//
//  RE-EXECUTION : sonde 100% lecture (P-R01-GERING36 n'a jamais recu de
//  bareme propre, cf. TEST 43) — aucun etat a poser, aucune regression
//  possible d'un lauf a l'autre.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";

const MA_TEMOIN = "P-R01-VOLLZEIT";
const MA_SANS_BAREME = "P-R01-GERING36";

// Copie verbatim de src/lib/funktionen.js FUNKTIONS_KATALOG — l'origine
// du SOLL de cette sonde, jamais lue par import (le navigateur ne charge
// que le bundle servi).
const FUNKTIONS_KATALOG = [
  { code: "100", kuerzel: "SI",      name: "Sicherungsposten" },
  { code: "150", kuerzel: "SA",      name: "Sakra" },
  { code: "175", kuerzel: "SA W",    name: "Sakra Weiche" },
  { code: "200", kuerzel: "ARB",     name: "Arbeiter" },
  { code: "225", kuerzel: "ARB W",   name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BE",      name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF",   name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS",     name: "Sakra Selbstsicherung" },
  { code: "325", kuerzel: "BÜP",     name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP",    name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB",     name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS B",  name: "ATWS-Bediener" },
  { code: "425", kuerzel: "WS HFE",  name: "Weichenschließer / HFE" },
];

const lireHeaderCodeKuerzel = (page, secMatcher, skip = 0) => page.evaluate((secMatcher, skip) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => new RegExp(secMatcher).test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return null;
  return [...sec.querySelectorAll("thead th")].slice(skip).map((th) => ({
    code: (th.innerText || "").trim().split(/\s+/)[0].trim(),
    kuerzel: (th.querySelector("small") || {}).innerText?.trim() || "",
    title: th.getAttribute("title") || "",
  }));
}, secMatcher, skip);

export const probe = {
  nom: "lohn-funktionen-katalog",
  braucht: "sitzung",
  origine: "R01 · TEST 44 (CODES DES FONCTIONS)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 1. Stundenlöhne : deux en-têtes, treize codes chacun ----------
    const versStundenloehne = async () => {
      await klickText(page, "Lohn");
      await o.attendre(1500);
      await klickText(page, "Stundenlöhne", { genau: true });
      let pret = false;
      for (let i = 0; i < 12 && !pret; i++) {
        await o.attendre(800);
        pret = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      return pret;
    };
    let pret = await versStundenloehne();
    if (!pret) pret = await versStundenloehne();
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const headZusatz = await lireHeaderCodeKuerzel(page, "^FUNKTIONSZUSATZ");
    const headStunden = await lireHeaderCodeKuerzel(page, "STUNDENLÖHNE.*JE MITARBEITER", 4);
    o.mesure("header_funktionszusatz", headZusatz);
    o.mesure("header_stundenloehne", headStunden);

    const matchKatalog = (lus) => Array.isArray(lus) && lus.length === FUNKTIONS_KATALOG.length
      && FUNKTIONS_KATALOG.every((f, i) => lus[i] && lus[i].code === f.code && lus[i].kuerzel === f.kuerzel
        && lus[i].title === `${f.code} ${f.kuerzel}`);
    o.ok(matchKatalog(headZusatz),
      `FUNKTIONSZUSATZ : les 13 codes+kuerzel, dans l'ordre, correspondent au catalogue source (lu: ${JSON.stringify(headZusatz)})`);
    o.ok(matchKatalog(headStunden),
      `STUNDENLÖHNE JE MITARBEITER : les 13 codes+kuerzel, dans l'ordre, correspondent au catalogue source (lu: ${JSON.stringify(headStunden)})`);

    // ---------- 2. Son tarif : l'AUSGANGSWERT des 13 codes est lisible ----------
    const ausgangswerte = await page.evaluate(() => {
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => /^FUNKTIONSZUSATZ/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const row = sec.querySelectorAll("tbody tr")[0];
      return [...row.querySelectorAll("input")].map((i) => ({ valeur: i.value, placeholder: i.placeholder }));
    });
    o.mesure("ausgangswerte_13_codes", ausgangswerte);
    o.ok(ausgangswerte.length === 13 && ausgangswerte.every((c) => c.valeur === "" || Number.isFinite(Number(c.valeur))),
      `SON TARIF : les 13 cellules AUSGANGSWERT se lisent, chacune vide ou numérique (lu: ${JSON.stringify(ausgangswerte)})`);

    // ---------- 3. Son effet sur la paie : le calcul tient pour les 13 codes,
    //    sur un témoin SANS aucun barème propre (établi par TEST 43) ----------
    const treize = await page.evaluate((ma, codes) => {
      const secS = [...document.querySelectorAll("section.sec")]
        .find((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || ""));
      const headCodes = [...secS.querySelectorAll("thead th")].slice(4).map((th) => th.innerText.trim().split("\n")[0]);
      const tr = [...secS.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(ma));
      if (!tr) return null;
      const std = tr.querySelectorAll("td")[3].querySelector("input").value;
      return codes.map((code) => {
        const idx = headCodes.indexOf(code);
        const cell = idx >= 0 ? tr.querySelectorAll("td")[4 + idx].querySelector("input") : null;
        return cell ? { code, std, valeur: cell.value, placeholder: cell.placeholder, title: cell.title } : { code, std, manquant: true };
      });
    }, MA_SANS_BAREME, FUNKTIONS_KATALOG.map((f) => f.code));
    o.mesure("effet_paie_13_codes_temoin", treize);
    o.ok(!!treize && treize.length === 13 && treize.every((c) => !c.manquant),
      `${MA_SANS_BAREME} : les 13 cellules de fonction existent (lu: ${treize ? treize.filter((c) => c.manquant).length : "?"} manquante(s))`);
    if (treize) {
      const grundlohn = Number(treize[0].std);
      const toutesSansOverride = treize.every((c) => c.valeur === "");
      o.ok(toutesSansOverride,
        `${MA_SANS_BAREME} : aucun taux explicite sur aucun des 13 codes (témoin d'héritage pur, lu: ${JSON.stringify(treize.map((c) => c.valeur))})`);
      const coherent = treize.map((c) => {
        const m = c.title.match(/([\d,]+)\s*€\s*([+−])\s*([\d,]+)\s*€\s*=\s*([\d,]+)\s*€\/h/);
        if (!m) return { code: c.code, ok: false, motif: `title illisible: "${c.title}"` };
        const base = Number(m[1].replace(",", "."));
        const signe = m[2] === "−" ? -1 : 1;
        const zu = Number(m[3].replace(",", "."));
        const total = Number(m[4].replace(",", "."));
        const attendu = Math.round((base + signe * zu) * 100) / 100;
        const placeholderNum = Number(String(c.placeholder).replace(",", "."));
        const ok = base === grundlohn && attendu === total && placeholderNum === total;
        return { code: c.code, ok, base, zu: signe * zu, total, placeholder: c.placeholder };
      });
      o.mesure("coherence_calcul_13_codes", coherent);
      o.ok(coherent.every((c) => c.ok),
        `SON EFFET SUR LA PAIE, pour les 13 codes : Grundlohn ± Zusatz = placeholder, cohérent partout (échecs: ${JSON.stringify(coherent.filter((c) => !c.ok))})`);
    }

    // ---------- 4. Son libellé : le damier du Nachweis porte le NOM COMPLET ----------
    const versNachweis = async () => {
      await klickText(page, "Lohn (automatisch)", { genau: true });
      await o.attendre(1500);
      await klickText(page, "Nachweis", { genau: true });
      let ok = false;
      for (let i = 0; i < 10 && !ok; i++) {
        await o.attendre(700);
        ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
          .some((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      }
      return ok;
    };
    let surNachweis = await versNachweis();
    if (!surNachweis) surNachweis = await versNachweis();
    o.ok(surNachweis, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (surNachweis) {
      await page.evaluate((name) => {
        const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        const sel = sec.querySelector(".kf-lt-akt select");
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, name);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }, MA_TEMOIN);
      await o.attendre(1800);

      const damier = await page.evaluate(() => {
        const sec = [...document.querySelectorAll("section.sec")].find((s) => /STUNDENZETTEL/.test((s.querySelector(".sec-t") || {}).innerText || ""));
        const tbl = sec.querySelectorAll("table.tbl")[0];
        if (!tbl) return null;
        return [...tbl.querySelectorAll("thead th")].slice(0, 13).map((th) => ({
          code: (th.innerText || "").trim().split(/\s+/)[0].trim(),
          kuerzel: (th.querySelector("small") || {}).innerText?.trim() || "",
          name: th.getAttribute("title") || "",
        }));
      });
      o.mesure("damier_nachweis_13_codes", damier);
      const nomsOk = !!damier && damier.length === 13
        && FUNKTIONS_KATALOG.every((f, i) => damier[i] && damier[i].code === f.code
          && damier[i].kuerzel.trim() === f.kuerzel && damier[i].name === f.name);
      o.ok(nomsOk,
        `SON LIBELLÉ : le damier du Nachweis (${MA_TEMOIN}) porte le NOM COMPLET des 13 fonctions, dans l'ordre (lu: ${JSON.stringify(damier)})`);
    }

    await page.screenshot({ path: "v10-r01-test44-funktionen-katalog.jpeg", type: "jpeg", quality: 70 });
  },
};
