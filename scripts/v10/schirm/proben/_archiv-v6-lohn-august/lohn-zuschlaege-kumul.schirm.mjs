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
//
//  ------------------------------------------------------------
//  RÉVISION DE LA NUIT DU 02→03.09.2026 — CE QUI A CHANGÉ SOUS LA SONDE.
//  Cette nuit, HORS du moteur, 32 agents de mesure ont déposé 245 constats
//  (73 graves confirmés, registre K-1452..K-1524 ; le dossier des règles
//  K-1525 est clos par K-1542, le propriétaire ayant retenu toutes les
//  recommandations), puis 45 agents de réparation en ont refermé la
//  quasi-totalité (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md).
//  Leurs bancs vivent sous src/**/__tests__/agenten-<territoire>-*.test.js
//  et prouvent un défaut par `it.fails(...)` : le test PASSE tant que le
//  défaut existe et se RETOURNE en `it(...)` à la réparation. Qui rapproche
//  un bilan vitest de cette suite (~770 fichiers, ~10 700 tests, 6 à 10 min)
//  d'un rapport SCHIRM compte donc des « expected fail » qui NE SONT PAS
//  des rouges. Cette sonde, elle, ne lit AUCUN bilan vitest : elle mesure à
//  l'écran, et ne rend rouge que ce qu'elle a lu de ses yeux.
//
//  QUATRE FAITS DE CETTE NUIT TOUCHENT CE QUE CETTE SONDE FAIT :
//   · K-1417 — la barre des mois porte TOUJOURS le mois courant. L'écran
//     Lohn-Monat n'ouvre donc PAS sur août 2026 : il ouvre là où l'horloge
//     et les données le posent, et il porte des lignes. Chercher « une
//     ligne au nom du témoin » la trouvait alors DANS LE MAUVAIS MOIS,
//     puis le jour « 23.08 » manquait : une cécité d'instrument rendue
//     comme un défaut de l'application. Corrigé § 3 ci-dessous.
//   · K-1414 — un étalon DATÉ exige SON mois, pas une ligne qui lui
//     ressemble (12,66 € et 50,63 € ne valent qu'en août 2026). La sonde
//     va donc à « August 2026 » par `monatSuchenNachLabel` AVANT de lire ;
//     `monatMitZeileSuchen` reste le second filet, et l'échec NOMME les
//     mois visités.
//   · Le <select> de mois du Nachweis ne porte que les mois qui ont des
//     données : écrire « 2026-08 » dans un <select> sans cette option ne
//     fait RIEN, en silence. La sonde RELIT ce que le sélecteur a pris.
//   · Le geste du Grundlohn touche un salarié RÉEL : la restauration est
//     passée dans un `finally`. Avant, une exception entre la pose et la
//     restauration laissait T14-MA-B à 18 €/h sur la grille de paie.
//  Q25 (« + Mitarbeiter » ne pré-choisit plus 100 SI, la carte dit
//  « (offen) ») est SANS effet ici : cette sonde ne crée aucun Einsatz,
//  elle RELIT l'objet de campagne P-TEST48-ZUSCHLAG semé par la v6.
//  ------------------------------------------------------------
//  MATIN DU 03.09.2026 — LA CAMPAGNE EST FINIE, LES 31 RÈGLES SONT POSÉES.
//  Les chiffres du paragraphe ci-dessus datent de la nuit : à jour, ce sont
//  245 défauts mesurés, 194 réparés par 45 agents, 37 refusés (scénario sans
//  producteur → tests SAINS), puis 42 agents un par banc (146 preuves
//  réparées, 39 saines, 13 laissées, 31 questions). Registre : 69 des 73
//  clefs de campagne FERMÉES, 4 ouvertes (K-1462, K-1463, K-1468, K-1469).
//  La suite : ~790 fichiers, ~10 975 tests verts et SEPT « expected fail »
//  (98 la nuit dernière, 469 le 02.09) — un expected fail n'est toujours PAS
//  un rouge, et cette sonde n'en lit aucun.
//
//  QUATRE DES 31 RÈGLES PASSENT PRÈS D'ICI, AUCUNE NE DÉPLACE UN ÉTALON :
//   · Q10 — le damier du Stundenzettel peut ouvrir une colonne « (offen) »
//     quand des heures n'ont pas de code (NachweisTab.jsx l.327, et le PDF
//     depuis ce matin). Elle vit dans le PREMIER `table.tbl` de la section ;
//     `lireTagZeile` lit le TABLEAU JOURNALIER par ses index fixes (Tag,
//     Datum, als, von, bis, Pause, Std., ÜZ, NZ, SZ, FZ) — aucune colonne ne
//     glisse. Vérifié le 03.09, pas supposé.
//   · Q4 — la section Lohn-Monat porte une mention d'arrondi de plus, en
//     `.hint` (LohnBereich.jsx l.450). Un `.hint` n'est pas une `tr.lm-row` :
//     ni la recherche du témoin ni la lecture du détail n'en souffrent.
//   · Q49 — l'arrondi ne touche désormais QUE l'Auszahlung ; Brutto, Zuschläge
//     et le « Gesamt Einsatz » d'une ligne dépliée restent AU CENTIME. Les
//     trois étalons de cette sonde (12,66 · 50,63 · 198,29) sont des chiffres
//     de BRUT : ils ne bougent pas, quel que soit le réglage Brutto-Rundung.
//   · Q11 — le Lohn-Monat peut désormais porter des lignes sans Einsatz
//     (Brutto 0,00 €, Auszahlung négative) nées d'une seule retenue. Elles
//     s'ajoutent aux `tr.lm-row` : la recherche par NOM reste juste, mais un
//     comptage de lignes ne serait plus la même population qu'hier.
//  ------------------------------------------------------------
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";
// 03.09.2026 · K-1414 — l'étalon daté exige SON mois. Import SÉPARÉ à
// dessein : le banc v10.die-sonde-waehlt-ihren-monat-bevor-sie-liest ④
// épingle la ligne ci-dessus mot pour mot ; on ajoute à côté au lieu de
// réécrire ce qu'un banc tient.
import { monatSuchenNachLabel } from "../../lohn-monat-suchen.mjs";

const MA = "T14-MA-B";
// ÉTALON DATÉ, pas « le mois courant » : le semis de campagne vit le
// 23.08.2026 et les montants ne valent que là. Le banc
// v10.keine-sonde-friert-ein-datum-ein ne vise que la date en dur donnée
// POUR le mois d'aujourd'hui — celle-ci nomme le mois d'un semis.
const MONAT = "2026-08";
const MONAT_LABEL = /August 2026/i; // le même mois, tel que la barre l'écrit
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
        .some((s) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((s.querySelector(".sec-t") || {}).innerText || "")));
    }
    return ok;
  };
  let pret = await geste();
  if (!pret) pret = await geste();
  return pret;
}

//  03.09.2026 — CE QUI SE LIT DANS LA PAGE NE JETTE PLUS D'EXCEPTION NUE.
//  L'écran Stundenlöhne rend AUSSI des `tr.lm-det` (le tiroir « ± Zusätze »,
//  App.jsx:6038) qui n'ont pas de `td.b` : `(…||{}).innerText.startsWith(…)`
//  y devenait un TypeError, et la sonde mourait au lieu de rendre un rouge
//  qui se lit. Même règle pour la section absente : on rend `existe:false`
//  avec le MOTIF, jamais un silence.
const lireStdZeile = (page, name) => page.evaluate((name) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { existe: false, grund: "la section STUNDENLÖHNE n'est pas rendue" };
  const tr = [...s.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(name));
  if (!tr) return { existe: false, grund: `aucune ligne ne commence par « ${name} »` };
  const input = tr.querySelectorAll("td")[3] && tr.querySelectorAll("td")[3].querySelector("input");
  if (!input) return { existe: false, grund: "la colonne Std. (4e) ne porte pas de champ" };
  return { existe: true, std: input.value };
}, name);

const setzeStd = (page, name, wert) => page.evaluate((name, wert) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /(?:STUNDENLÖHNE|STUNDENSÄTZE).*JE MITARBEITER/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const tr = [...s.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td.b") || {}).innerText || "").startsWith(name));
  if (!tr) return null;
  const input = tr.querySelectorAll("td")[3] && tr.querySelectorAll("td")[3].querySelector("input");
  if (!input) return null;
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

//  03.09.2026 — UN <select> NE PREND PAS CE QU'IL N'A PAS, ET SE TAIT.
//  NachweisTab ne propose que les mois qui portent des données
//  (NachweisTab.jsx:198-202, `monate`) et le Mitarbeiter n'est proposé que
//  s'il passe la recherche globale (l.229). Écrire une valeur absente de la
//  liste laisse le <select> où il est, SANS erreur : la sonde lisait alors
//  un AUTRE mois — la faute même de K-1414, par l'autre porte. Ces deux
//  gestes RENDENT donc ce que l'écran a réellement pris, et l'appelant en
//  fait une assertion nommée.
const waehleImSelect = (page, index, wert) => page.evaluate((index, wert) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { gesetzt: false, grund: "la section STUNDENZETTEL n'est pas rendue" };
  const sel = s.querySelectorAll(".kf-lt-akt select")[index];
  if (!sel) return { gesetzt: false, grund: `le ${index + 1}e <select> du Stundenzettel manque` };
  const optionen = [...sel.options].map((o) => o.value);
  if (!optionen.includes(wert)) {
    return { gesetzt: false, wert: sel.value, optionen, grund: `« ${wert} » n'est pas proposé` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, wert);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { gesetzt: sel.value === wert, wert: sel.value, optionen };
}, index, wert);

const waehleMitarbeiter = (page, name) => waehleImSelect(page, 0, name);
const waehleMonat = (page, monat) => waehleImSelect(page, 1, monat);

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

//  03.09.2026 — le panneau Lohnkosten n'existe QUE si un Mitarbeiter est
//  choisi et que le mois porte un document (NachweisTab.jsx, `{n && …}`).
//  Sans garde, `panel.querySelectorAll` jetait — un rouge sans phrase.
const lireZuschlagZeile = (page, kuerzel) => page.evaluate((kuerzel) => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { existe: false, grund: "la section STUNDENZETTEL n'est pas rendue" };
  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  if (!panel) return { existe: false, grund: "aucun panneau « Lohnkosten » — le document du mois est vide" };
  const tr = [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim().startsWith(kuerzel + " – "));
  if (!tr) return { existe: false, grund: `aucune ligne « ${kuerzel} – … » dans Lohnkosten` };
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
  if (!existe) { await row.dispose(); return { existe: false }; }
  await page.evaluate((el) => el.click(), row);
  // 03.09 : un JSHandle retenu garde un nœud DOM vivant côté navigateur —
  // sur une volée qui enchaîne les sondes, cela finit par peser.
  await row.dispose();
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
    //  03.09.2026 — TOUT CE QUI SUIT LA POSE VIT DANS UN `try`, ET LA
    //  RESTAURATION DANS SON `finally`. T14-MA-B est un salarié RÉEL : jusqu'ici,
    //  une exception entre la pose et le § 4 (un `page.evaluate` sur un écran
    //  qui renavigue suffit) laissait 18 €/h posés sur la grille de paie et le
    //  rapport ne le disait nulle part. Le sol se rend TOUJOURS, même quand la
    //  mesure meurt.
    const poseVal = await setzeStd(page, MA, RATE_SEMIS);
    o.mesure("std_pose", poseVal);
    o.ok(poseVal === RATE_SEMIS, `${MA} : Grundlohn posé à ${RATE_SEMIS} (lu ${poseVal})`);
    await o.attendre(1000);

    try {
    // ---------- 2. Nachweis : le damier du 23.08 et le panneau Lohnkosten ----------
    let pretNW = await versNachweis(page, o);
    o.ok(pretNW, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (pretNW) {
      const maGewaehlt = await waehleMitarbeiter(page, MA);
      o.mesure("nachweis_mitarbeiter_gewaehlt", maGewaehlt);
      o.ok(maGewaehlt && maGewaehlt.gesetzt,
        `le Stundenzettel a réellement pris ${MA} — ${(maGewaehlt && maGewaehlt.grund) || "lu « " + (maGewaehlt && maGewaehlt.wert) + " »"}`);
      await o.attendre(1000);
      // K-1414, par l'autre porte : un mois qu'on croit posé et qui ne l'est
      // pas fait lire un AUTRE mois. On relit ce que le <select> a pris, et
      // on ne conclut sur le damier que si c'est bien MONAT.
      const monatGewaehlt = await waehleMonat(page, MONAT);
      o.mesure("nachweis_monat_gewaehlt", monatGewaehlt);
      o.ok(monatGewaehlt && monatGewaehlt.gesetzt,
        `le Stundenzettel a réellement pris ${MONAT} — ${(monatGewaehlt && monatGewaehlt.grund) || "lu « " + (monatGewaehlt && monatGewaehlt.wert) + " »"}`
        + ` (mois proposés : ${((monatGewaehlt && monatGewaehlt.optionen) || []).join(", ") || "aucun"})`);
      await o.attendre(1800);

      const tagZeile = await lireTagZeile(page, TAG);
      o.mesure("damier_23_08", tagZeile);
      // 03.09 : les étalons ne se jugent QUE si l'écran est bien sur MONAT.
      // Sans cette garde, une cécité d'instrument (mois non pris) produisait
      // cinq rouges qui accusaient l'application — la faute exacte de K-1414.
      if (!(monatGewaehlt && monatGewaehlt.gesetzt)) {
        o.mesure("etalons_nachweis_non_juges", { grund: "l'écran n'est pas sur " + MONAT });
      } else {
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
    }

    // ---------- 3. Cross-surface : Lohn-Monat, ligne dépliée — même fait ----------
    let pretLM = await versLohnMonatEtChercher(page, o, MA);
    // 03.09.2026 · K-1417 + K-1414 — LE MOIS D'ABORD, LA LIGNE ENSUITE.
    // Depuis K-1417 la barre porte TOUJOURS le mois courant : l'écran ouvre sur
    // un mois qui a des lignes, et la recherche par nom y trouve son témoin
    // SANS être au bon mois. Les montants ci-dessous (12,66 / 50,63 / 198,29)
    // ne valent QU'EN AOÛT 2026 — c'est le mois qu'il faut, pas une ligne qui
    // ressemble au témoin (K-1414 : 165,00 € lu là où l'étalon vaut 88,00 €).
    // On y va donc explicitement, et l'échec le DIT au lieu d'accuser l'app.
    const auf = await monatSuchenNachLabel(page, o, MONAT_LABEL);
    o.mesure("lohnmonat_mois_de_l_etalon", auf);
    o.ok(auf.trouve, auf.trouve
      ? `la barre des mois est posée sur le mois de l'étalon (${auf.mois}, ${auf.zeilen} ligne(s))`
      : monatFehlschlagSatz(`le mois « ${MONAT_LABEL.source} »`, auf));
    // K-1414 / n°435 : l'écran n'ouvre pas forcément sur le mois du semis — la
    // barre des mois suit les données. Avant de conclure, on RECULE.
    let recul = null;
    if (!pretLM || auf.trouve) {
      recul = await monatMitZeileSuchen(page, o, MA);
      o.mesure("recul_barre_des_mois", recul);
      pretLM = recul.trouve;
    }
    o.ok(pretLM, pretLM
      ? `l'écran Lohn-Monat (module) se rend et retrouve ${MA}${recul ? " au mois " + recul.mois : " par la recherche"}`
      : monatFehlschlagSatz(MA, recul || {}));
    // Le témoin trouvé DANS UN AUTRE MOIS ne prouve rien de l'étalon : on le
    // dit, et on ne juge pas les montants sur un mois qui n'est pas le leur.
    const imEtalonMonat = !!(recul && recul.mois && MONAT_LABEL.test(recul.mois));
    if (pretLM && !imEtalonMonat) {
      o.mesure("temoin_hors_mois_de_l_etalon", { mois: recul && recul.mois, visites: recul && recul.visites });
    }
    if (pretLM && imEtalonMonat) {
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
    } finally {
      // ---------- 4. RESTAURATION — sol rendu, revérifié, QUOI QU'IL ARRIVE ----------
      //  03.09.2026 : ce bloc est un `finally`. La mesure peut mourir n'importe
      //  où au-dessus (contexte d'exécution perdu, écran qui renavigue) — la
      //  grille de paie d'un salarié RÉEL, elle, doit revenir à l'état LU avant
      //  le geste. Et si la restauration elle-même échoue, elle le CRIE : un
      //  catch muet ici laisserait 18 €/h posés sans que le rapport le dise.
      try {
        const pretRestore = await versStundenloehne(page, o);
        o.ok(pretRestore, "retour sur Stundenlöhne pour restaurer");
        if (pretRestore) {
          const restVal = await setzeStd(page, MA, avant.std);
          o.mesure("std_restaure", restVal);
          o.ok(restVal === avant.std, `${MA} : Grundlohn restauré à l'état lu avant geste ("${avant.std}") — lu "${restVal}"`);
          await o.attendre(1000);
          const apres = await lireStdZeile(page, MA);
          o.mesure("std_apres_restauration_rechargee", apres);
          o.ok(apres && apres.existe && apres.std === avant.std,
            `sol rendu, revérifié après rechargement implicite du champ — lu "${apres && apres.std}"`);
        } else {
          o.ok(false, `RESTAURATION IMPOSSIBLE : l'écran Stundenlöhne ne s'est pas rendu — ${MA} reste peut-être à ${RATE_SEMIS} €/h, À REMETTRE À LA MAIN ("${avant.std}")`);
        }
      } catch (e) {
        o.mesure("restauration_fehler", String(e).slice(0, 300));
        o.ok(false, `RESTAURATION EN ERREUR : ${String(e).slice(0, 200)} — ${MA} reste peut-être à ${RATE_SEMIS} €/h, À REMETTRE À LA MAIN ("${avant.std}")`);
      }
    }
  },
};
