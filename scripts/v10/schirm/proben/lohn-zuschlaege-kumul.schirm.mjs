// ============================================================
//  SCHIRM · TEST 48 (ZUSCHLÄGE) — nuit, dimanche, cumul.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.783-790 — « Teste les
//  majorations : nuit, dimanche, férié, cumuls. Vérifie qu'une règle
//  modifiée ne réécrit pas les mois clos. » Wortlaut 159 (numéros de
//  Lohnart fixes — n°292).
//
//  LE TÉMOIN : T14-MA-B — UN VRAI SALARIÉ (docs/TEST-ULTIME/SZENARIEN.md
//  TEST 68, « T14-MA-B, vrai salarié ») dont ce Revier a d'abord cru,
//  À TORT, qu'il s'agissait d'un compte de test synthétique. CORRIGÉ
//  AVANT D'ÉCRIRE (sonde diagnostic t14-check, lue puis retirée) :
//  c'est un employé réel — MAIS docs/TEST-ULTIME/TEST-DATA.md (l.16,
//  18-19, 22) établit que la campagne l'utilise DEPUIS TEST 45 comme
//  TÉMOIN PERMANENT de la paie, sous une discipline documentée et
//  répétée par CHAQUE tick qui l'a touché : poser Std (Grundlohn) et
//  Vertrag À L'ÉCRAN, mesurer, puis RESTAURER EXACTEMENT l'état lu
//  avant geste (Std vide, « — kein Vertrag — » — son état de repos
//  documenté). Cette sonde suit la MÊME discipline, geste pour geste,
//  et ne s'écarte jamais du principe : LIRE l'état avant d'agir,
//  jamais le supposer (leçon du 27.08, sondes P-R01-*).
//
//  L'Einsatz du 23.08 (So 18:00–02:00, code 100 SI, Baustelle
//  « P-TEST48-ZUSCHLAG ») est un objet de campagne CONSERVÉ (TEST-DATA
//  l.21, « à supprimer à la clôture du TEST 48 ») — cette sonde ne le
//  crée pas, elle le RELIT.
//
//  CE QUE CETTE SONDE NE JOUE PAS, ET POURQUOI : le cumul TRIPLE
//  (+ Feiertag) exigerait de modifier la liste GLOBALE des jours
//  fériés (sd.zuschlaege.feiertage) — un réglage qui gouverne le
//  calendrier de TOUS les Mitarbeiter réels, pas seulement le témoin.
//  Hors du périmètre resserré de cette sonde ; déjà établi à l'écran
//  par la campagne v6 (SZENARIEN.md, TEST 48 ②bis) si une preuve est
//  requise plus tard.
//
//  LA CLAUSE « une règle modifiée ne réécrit pas les mois clos »
//  N'EST PAS REJOUÉE À L'ÉCRAN ICI : la jouer exigerait de modifier une
//  RÈGLE de Zuschlag (pourcentage) — un réglage GLOBAL qui gouverne la
//  paie de tous les Mitarbeiter réels sous contrat, y compris pendant
//  l'intervalle où la règle est temporairement changée. Interdit à un
//  tick de mesure même réversible (cf. n°371 : le moteur dépose un
//  constat, il n'écrit jamais sur une grille qui gouverne l'argent
//  réel). La garantie existe et est bancée : `state:monatsabschluss`
//  fige le brut à la clôture (abschluss.test.js, « le brut du mois,
//  figé » ; n°240 ; n°232), indépendante des règles vivantes.
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const MA = "T14-MA-B";
const MONAT = "2026-08";
const TAG = "23.08.";
const RATE_SEMIS = "18";

async function versStundenloehne(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
    await klickText(page, "Stundenlöhne", { genau: true });
    let ok = false;
    for (let i = 0; i < 12 && !ok; i++) {
      await o.attendre(800);
      ok = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /STUNDENLÖHNE.*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

const lireStdZeile = (page, name) => page.evaluate((name) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENLÖHNE.*JE MITARBEITER/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const tr = [...s.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(name));
  if (!tr) return { existe: false };
  const input = tr.querySelectorAll("td")[3].querySelector("input");
  return { existe: true, std: input.value };
}, name);

const setzeStd = (page, name, wert) => page.evaluate((name, wert) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENLÖHNE.*JE MITARBEITER/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const tr = [...s.querySelectorAll("tbody tr")].find((r) => (r.querySelector("td.b") || {}).innerText.startsWith(name));
  const input = tr.querySelectorAll("td")[3].querySelector("input");
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(input, wert);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  input.dispatchEvent(new Event("blur", { bubbles: true }));
  return input.value;
}, name, wert);

async function versNachweis(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1500);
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
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function waehleMitarbeiter(page, name) {
  await page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sel = s.querySelector(".kf-lt-akt select");
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, name);
}
async function waehleMonat(page, monat) {
  await page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const sels = s.querySelectorAll(".kf-lt-akt select");
    const sel = sels[1];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, monat);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }, monat);
}

const lireTagZeile = (page, tag) => page.evaluate((tag) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const trs = [...s.querySelectorAll("table.tbl tbody tr")];
  const row = trs.find((r) => {
    const tds = r.querySelectorAll("td");
    return tds[1] && tds[1].innerText.trim() === tag;
  });
  if (!row) return { existe: false };
  const tds = [...row.querySelectorAll("td")].map((t) => t.innerText.trim());
  return { existe: true, als: tds[2], von: tds[3], bis: tds[4], std: tds[6], uez: tds[7], nz: tds[8], sz: tds[9], fz: tds[10] };
}, tag);

const lireZuschlagZeile = (page, kuerzel) => page.evaluate((kuerzel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim().startsWith(kuerzel + " – "));
  if (!tr) return { existe: false };
  const tds = [...tr.querySelectorAll("td")].map((t) => t.innerText.trim());
  return { existe: true, label: tds[0], stunden: tds[1], summe: tds[3] };
}, kuerzel);

async function versLohnMonatEtChercher(page, o, name) {
  const geste = async () => {
    await klickText(page, "Lohn-Monat", { genau: true });
    let ok = false;
    for (let i = 0; i < 10 && !ok; i++) {
      await o.attendre(700);
      ok = await page.evaluate(() => !!document.querySelector("input.search"));
    }
    if (!ok) return false;
    await page.evaluate((name) => {
      const inp = document.querySelector("input.search");
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(inp, name);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
    }, name);
    let trouve = false;
    for (let i = 0; i < 8 && !trouve; i++) {
      await o.attendre(500);
      trouve = await page.evaluate((name) => [...document.querySelectorAll("table.tbl tbody tr.lm-row")]
        .some((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase())), name);
    }
    return trouve;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

async function oeffneUndLiesDetail(page, o, name, tag) {
  const row = await page.evaluateHandle((name) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr.lm-row")]
      .filter((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase()));
    return rows[0] || null;
  }, name);
  const existe = await page.evaluate((el) => !!el, row);
  if (!existe) return { existe: false };
  await page.evaluate((el) => el.click(), row);
  await o.attendre(1200);
  const detail = await page.evaluate((name, tag) => {
    const rows = [...document.querySelectorAll("table.tbl tbody tr.lm-row")]
      .filter((r) => (r.innerText || "").toLowerCase().includes(name.toLowerCase()));
    if (!rows.length) return { existe: false };
    let node = rows[0].nextElementSibling;
    const dets = [];
    while (node && node.classList.contains("lm-det")) { dets.push(node); node = node.nextElementSibling; }
    const jour = dets.find((d) => (d.innerText || "").includes(tag.slice(0, 5)));
    if (!jour) return { existe: true, detailsCount: dets.length, jourTrouve: false };
    const tds = [...jour.querySelectorAll("td")].map((t) => t.innerText.trim());
    return { existe: true, jourTrouve: true, ligne: tds[0], zuschlaege: tds[4], gesamt: tds[5] };
  }, name, tag);
  return detail;
}

export const probe = {
  nom: "lohn-zuschlaege-kumul",
  braucht: "sitzung",
  origine: "R01 · TEST 48 (ZUSCHLÄGE)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    // ---------- 0. Stundenlöhne : LIRE l'état avant d'agir, jamais le supposer ----------
    let pret = await versStundenloehne(page, o);
    o.ok(pret, "la section STUNDENLÖHNE JE MITARBEITER & FUNKTION est rendue");
    if (!pret) return;

    const avant = await lireStdZeile(page, MA);
    o.mesure("std_avant_semis", avant);
    o.ok(avant && avant.existe, `${MA} existe à l'écran Stundenlöhne`);
    if (!avant || !avant.existe) return;

    // ---------- 1. Pose temporaire du Grundlohn (étalon v6 : 18 €/h) ----------
    const poseVal = await setzeStd(page, MA, RATE_SEMIS);
    o.mesure("std_pose", poseVal);
    o.ok(poseVal === RATE_SEMIS, `${MA} : Grundlohn posé à ${RATE_SEMIS} (lu ${poseVal})`);
    await o.attendre(1000);

    // ---------- 2. Nachweis : le damier du 23.08 et le panneau Lohnkosten ----------
    let pretNW = await versNachweis(page, o);
    o.ok(pretNW, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (pretNW) {
      await waehleMitarbeiter(page, MA);
      await o.attendre(1000);
      await waehleMonat(page, MONAT);
      await o.attendre(1800);

      const tagZeile = await lireTagZeile(page, TAG);
      o.mesure("damier_23_08", tagZeile);
      o.ok(tagZeile && tagZeile.existe, `${MA} porte une ligne le ${TAG} en ${MONAT} (objet de campagne P-TEST48-ZUSCHLAG, So 18:00–02:00)`);
      o.ok(tagZeile && Number(String(tagZeile.nz).replace(",", ".")) > 0,
        `le ${TAG} porte des heures de NUIT (NZ) — lu ${tagZeile && tagZeile.nz}`);
      o.ok(tagZeile && Number(String(tagZeile.sz).replace(",", ".")) > 0,
        `le ${TAG} porte des heures de DIMANCHE (SZ) — lu ${tagZeile && tagZeile.sz}`);

      const nzLigne = await lireZuschlagZeile(page, "NZ");
      o.mesure("lohnkosten_nz", nzLigne);
      o.ok(nzLigne && nzLigne.summe === "12,66 €",
        `Nachtzuschlag du mois = 12,66 € (étalon v6, 2,81 h × 18 € × 25 %) — lu ${nzLigne && nzLigne.summe}`);

      const szLigne = await lireZuschlagZeile(page, "SZ");
      o.mesure("lohnkosten_sz", szLigne);
      o.ok(szLigne && szLigne.summe === "50,63 €",
        `Sonntagszuschlag du mois = 50,63 € (étalon v6, 5,63 h × 18 € × 50 %) — lu ${szLigne && szLigne.summe}`);
    }

    // ---------- 3. Cross-surface : Lohn-Monat, ligne dépliée — même fait ----------
    let pretLM = await versLohnMonatEtChercher(page, o, MA);
    // K-1414 / n°435 : l'écran n'ouvre pas forcément sur le mois du semis — la
    // barre des mois suit les données. Avant de conclure, on RECULE.
    let recul = null;
    if (!pretLM) {
      recul = await monatMitZeileSuchen(page, o, MA);
      o.mesure("recul_barre_des_mois", recul);
      pretLM = recul.trouve;
    }
    o.ok(pretLM, pretLM
      ? `l'écran Lohn-Monat (module) se rend et retrouve ${MA}${recul ? " au mois " + recul.mois : " par la recherche"}`
      : monatFehlschlagSatz(MA, recul || {}));
    if (pretLM) {
      const detail = await oeffneUndLiesDetail(page, o, MA, TAG);
      o.mesure("lohnmonat_detail_23_08", detail);
      o.ok(detail && detail.jourTrouve, `la ligne dépliée porte un jour ${TAG}`);
      if (detail && detail.jourTrouve) {
        o.ok(/Nachtzuschlag\s*12,66\s*€/.test(detail.zuschlaege || ""),
          `Lohn-Monat, ligne dépliée : Nachtzuschlag 12,66 € — lu "${detail.zuschlaege}"`);
        o.ok(/Sonntagszuschlag\s*50,63\s*€/.test(detail.zuschlaege || ""),
          `Lohn-Monat, ligne dépliée : Sonntagszuschlag 50,63 € — lu "${detail.zuschlaege}"`);
        o.ok(detail.gesamt === "198,29 €",
          `Lohn-Monat, ligne dépliée : Gesamt Einsatz = 198,29 € (135,00 + 12,66 + 50,63, un seul arrondi par ligne — n°230) — lu ${detail.gesamt}`);
      }
    }
    await page.screenshot({ path: "v10-r01-test48-zuschlaege-kumul.jpeg", type: "jpeg", quality: 70 });

    // ---------- 4. RESTAURATION — sol rendu, revérifié ----------
    let pretRestore = await versStundenloehne(page, o);
    o.ok(pretRestore, "retour sur Stundenlöhne pour restaurer");
    if (pretRestore) {
      const restVal = await setzeStd(page, MA, avant.std);
      o.mesure("std_restaure", restVal);
      o.ok(restVal === avant.std, `${MA} : Grundlohn restauré à l'état lu avant geste ("${avant.std}") — lu "${restVal}"`);
      await o.attendre(1000);
      const apres = await lireStdZeile(page, MA);
      o.mesure("std_apres_restauration_rechargee", apres);
      o.ok(apres && apres.std === avant.std, `sol rendu, revérifié après rechargement implicite du champ — lu "${apres && apres.std}"`);
    }
  },
};
