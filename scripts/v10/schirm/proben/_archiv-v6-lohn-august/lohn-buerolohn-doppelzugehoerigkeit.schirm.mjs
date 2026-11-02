// ============================================================
//  SCHIRM · TEST 50 (BÜROLOHN ET DOUBLE APPARTENANCE) — un Mitarbeiter
//  bureau ET chantier.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.798-806, verbatim — « Un
//  Mitarbeiter bureau et chantier. Vérifie : deux Nachweise · deux
//  exports · deux comptes d'heures · un jour de congé ne compte jamais
//  deux fois · rien ne se mélange. »
//
//  L'ÉTALON HISTORIQUE (défauts n°276/n°277, campagne v6, CLOS) : un
//  Mitarbeiter réel (T4-MA-STORNO) avait vu son PDF de série FUSIONNER
//  Baustelle et Büro (148,00 € au lieu de 88,00 + 60,00 séparés) avant
//  correctif. Cette sonde REJOUE la même famille de clauses (Wortlaut
//  143 : « deux Nachweise indépendants … jamais un total commun »),
//  mais sur un Mitarbeiter P-R01-* (Wortlaut 174 : jamais un salarié
//  réel touché), au niveau de l'écran Nachweis (pas du PDF — canal sous
//  réserve depuis le n°275/276 pour les proben SCHIRM sans lecteur PDF).
//
//  SEMIS DE CE TICK (posé hors de cette sonde, REJOUÉ ici, jamais
//  recréé — scripts/v10/tmp/r01-t50-*.mjs, non committés, scratch) :
//    · P-R01-BUERO (Vollzeit 168h, Grundlohn 20 €/h) reçoit un EINSATZ
//      Baustelle réel (pas un Ausfall) le Mo 24.08.2026 07:00-15:00,
//      fonction 100 SI, sur la Baustelle P-R01-AUSFALLTEST déjà ouverte
//      par le TEST 49 — aucune Baustelle neuve créée. La Schicht a dû
//      être CONFIRMÉE (Bestätigungen → Rückmeldung erfassen →
//      Validieren, stellvertretend par l'Einsatzleitung : une Schicht
//      normale, contrairement à un Ausfall, n'entre au Nachweis qu'une
//      fois confirmée — nachweis.js l.211, hint d'écran).
//    · Un jour Büro validé le Di 25.08.2026, 5h (le jour Büro du
//      21.12.2026, posé par TEST 45, n'est pas touché).
//    · Un Urlaub le Mi 26.08.2026 (Anträge → Abwesenheit erfassen,
//      Geschäftsführung, auto-genehmigt — Wortlaut 96).
//  Aucun Mitarbeiter réel touché ; aucune Baustelle réelle touchée.
//
// ------------------------------------------------------------
//  03.09.2026 — CE QUE CE TICK D'ADAPTATION A CORRIGÉ DANS L'INSTRUMENT.
//
//  Rien de l'écran n'a changé cette nuit : la vérification ligne à ligne
//  contre src/modules/lohn/components/NachweisTab.jsx et
//  src/modules/lohn/nachweis.js rend les MÊMES classes, les MÊMES
//  libellés et le MÊME ordre de colonnes. Ce qui a changé, c'est ce que
//  la sonde savait d'elle-même. Cinq cécités, toutes de la famille
//  K-1414 (« une sonde ne déduit pas un défaut de l'application de sa
//  propre cécité ») :
//
//   ① LE MOIS ÉTAIT POSÉ SANS JAMAIS ÊTRE RELU. `.kf-lt-akt select[1]`
//     ne porte QUE les mois qui comptent un Einsatz, plus le mois
//     ouvert (NachweisTab.jsx : `monate`, dérivé de `einsaetze`) — les
//     jours Büro n'y ajoutent RIEN. Poser « 2026-08 » sur un menu qui ne
//     l'offre pas laisse la valeur à «  », l'écran reste sur son mois
//     d'atterrissage, et les quatre étalons du document Baustelle
//     rougissent en accusant l'application d'un mélange qui n'a pas eu
//     lieu. Le choix se RELIT désormais, et l'échec NOMME les options
//     rencontrées — exactement ce que K-1414 exige de la barre `.mp`,
//     porté ici au menu déroulant qui en tient lieu sur cet écran.
//     (« 2026-08 » RESTE écrit : c'est le mois du SEMIS, un étalon daté,
//     ce que le banc v10.keine-sonde-friert-ein-datum-ein autorise
//     explicitement. Le mois courant, lui, se lirait à l'horloge —
//     `monatJetzt()` de lohn-monat-suchen.mjs. Cette sonde ne le lit pas.)
//   ② LA ZONE DE LECTURE RETOMBAIT SUR `document.body`. Une section
//     STUNDENZETTEL non rendue faisait lire les hints, les panneaux et
//     les tables d'un AUTRE écran — un verdict sur rien. Absente, la
//     zone se dit absente.
//   ③ DEUX ACCÈS À UN TABLEAU VIDE FAISAIENT MOURIR LA SONDE.
//     `toggles[0].actif` sur une liste vide (le cas où le choix
//     Baustelle/Büro ne s'affiche PAS — la panne que la sonde cherche)
//     jetait un TypeError : le rapport portait « exception: … » au lieu
//     de la phrase qui explique. Le défaut visé se rendait donc illisible.
//   ④ LA BASCULE VERS LE BÜRO AVALAIT SON PROPRE ÉCHEC (`btn && btn.click()`).
//     Bouton absent = aucun clic, aucune plainte, et TOUTES les mesures
//     « Büro » qui suivent lues sur le document Baustelle : la clause
//     centrale du TEST 50 (« un jour de congé ne compte jamais deux
//     fois ») pouvait passer au VERT en n'ayant jamais quitté le premier
//     document.
//   ⑤ LES DEUX EXPORTS LISAIENT UN TOAST À L'AVEUGLE, après un sommeil
//     de 1500 ms. Le toast du premier export vit encore quand le second
//     se déclenche (App.jsx l.1145, `class="toast "+type`) : le second
//     verdict pouvait recopier le premier. Le geste attend maintenant
//     que l'écran soit NET, puis qu'un toast PARAISSE — et les deux
//     blocs jumeaux deviennent un seul helper.
//
//  Et un `finally` : la photo se prend même quand la sonde meurt en
//  chemin. Une mesure qui échoue est justement celle qu'on veut voir.
//
//  CADRE DE LA NUIT (02-03.09.2026, HORS moteur) : 32 agents de mesure
//  ont relevé 245 défauts (73 graves, registre K-1452..K-1524 ; dossier
//  des règles K-1525 clos par K-1542), 45 agents de réparation en ont
//  réparé la quasi-totalité (docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md).
//  Leurs preuves vivent dans src/**/__tests__/agenten-<territoire>-*.test.js
//  et se lisent à l'envers : `it.fails(...)` PASSE tant que le défaut
//  existe et se retourne en `it(...)` à la réparation. Un « expected
//  fail » au bilan vitest N'EST PAS un rouge — cette sonde ne lit aucun
//  bilan vitest, mais quiconque relit son rapport à côté d'un run de la
//  suite (~770 fichiers, ~10 700 tests, 6 à 10 min) doit le savoir.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";

const MA = "P-R01-BUERO";
//  ÉTALON DATÉ, PAS « LE MOIS COURANT » : le semis du TEST 50 est planté
//  les 24/25/26.08.2026. Ce mois-là ne bouge pas avec l'horloge, et le
//  banc v10.keine-sonde-friert-ein-datum-ein le permet nommément (③).
const MONAT = "2026-08";
const LIB_BAUSTELLE = "🛠 Nachweis Baustelle";
const LIB_BUERO = "🏢 Nachweis Büro";

//  La section du STUNDENZETTEL porte TOUT ce que cette sonde lit : le
//  menu Mitarbeiter/Monat, le choix Baustelle/Büro, les hints, le
//  tableau journalier et les panneaux (NachweisTab.jsx l.206-406). Le
//  geste est recopié dans chaque `evaluate` — comme chez les sondes
//  sœurs du Nachweis : une fonction envoyée au navigateur ne ferme sur
//  RIEN de ce module, et le passer en TEXTE à `eval` mettrait la sonde à
//  la merci d'une politique de contenu (CSP) qui, elle, peut changer.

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

// ------------------------------------------------------------
//  ① 03.09.2026 — LE CHOIX SE POSE, PUIS SE RELIT.
//
//  `monate` (NachweisTab.jsx) n'est bâti que sur les mois des Einsätze,
//  plus le mois déjà ouvert. Un jour Büro seul n'ouvre AUCUN mois. Le
//  setter natif sur une valeur qu'aucune <option> ne porte laisse le
//  select à «  » sans lever quoi que ce soit : l'écran reste sur son
//  mois d'atterrissage et la sonde mesure un autre mois en croyant tenir
//  le sien. On rend donc CE QUI A ÉTÉ VU (les options des deux menus) et
//  CE QUI A PRIS (les valeurs relues après le change) — l'appelant en
//  fait une assertion, jamais une supposition.
// ------------------------------------------------------------
async function waehleMitarbeiterUndMonat(page, o, name, monat) {
  const poser = (page, idx, wert) => page.evaluate((i, w) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { zone: false };
    const sels = [...s.querySelectorAll(".kf-lt-akt select")];
    const sel = sels[i];
    if (!sel) return { zone: true, select: false, anzahl: sels.length };
    const options = [...sel.querySelectorAll("option")].map((o) => o.value);
    if (!options.includes(w)) return { zone: true, select: true, angeboten: false, options };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, w);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { zone: true, select: true, angeboten: true, options };
  }, idx, wert);

  const ma = await poser(page, 0, name);
  await o.attendre(1200);
  // Le menu des mois se REBÂTIT quand le Mitarbeiter change : on ne le
  // touche qu'après, et on relit ses options telles qu'elles sont ALORS.
  const mo = await poser(page, 1, monat);
  await o.attendre(1200);

  const relu = await page.evaluate(() => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return null;
    const sels = [...s.querySelectorAll(".kf-lt-akt select")];
    return { mitarbeiter: sels[0] ? sels[0].value : null, monat: sels[1] ? sels[1].value : null };
  });

  return { ma, mo, relu };
}

// ------------------------------------------------------------
//  ② 03.09.2026 — PLUS DE REPLI SUR `document.body`. Le repli faisait
//  lire les hints et les tables de n'importe quel écran resté monté, et
//  rendait un verdict sur des éléments sans rapport. Zone absente = la
//  lecture le DIT (`zone:false`), et l'appelant s'arrête.
//
//  ⑤ Le tableau JOURNALIER se reconnaît à sa première colonne — « Tag ».
//  Le CSS met les en-têtes en capitales : `innerText` rend le RENDU
//  (« TAG »), jamais le texte source JSX. On compare donc en majuscules,
//  et on ne se fie plus au seul mot « DATUM » — le damier des compteurs
//  qui précède ne porte, lui, que des codes de fonction.
// ------------------------------------------------------------
const lireEcran = (page) => page.evaluate(() => {
  const zone = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!zone) return { zone: false };
  const toggles = [...zone.querySelectorAll(".anw-btns button")].map((b) => ({ texte: b.innerText.trim(), actif: b.className.includes("on") }));
  const hints = [...zone.querySelectorAll(".hint")].map((h) => h.innerText);
  const panelNamens = (nom) => [...zone.querySelectorAll(".ln-panel")]
    .find((p) => new RegExp("^" + nom + "$").test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const panel = panelNamens("Lohnkosten");
  const gesamtTr = panel && [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt");
  const gesamt = gesamtTr ? [...gesamtTr.querySelectorAll("td")].pop().innerText.trim() : null;
  const table = [...zone.querySelectorAll("table.tbl")].find((t) => {
    const th = t.querySelector("thead th");
    return th && th.innerText.trim().toUpperCase() === "TAG";
  });
  const jours = table ? [...table.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim())) : null;
  const kopf = (zone.querySelector(".ln-panel") || {}).innerText || null;
  // Le panneau AZK ENTIER : « deux comptes d'heures » se prouve en les
  // comparant, pas en espérant qu'un hint conditionnel soit là.
  const azkPanel = panelNamens("AZK");
  const azk = azkPanel ? azkPanel.innerText.trim() : null;
  return { zone: true, toggles, hints, gesamt, jours, kopf, azk };
});

// ------------------------------------------------------------
//  ④ 03.09.2026 — UNE BASCULE QUI N'A PAS EU LIEU DOIT LE DIRE.
//  `btn && btn.click()` rendait le bouton manquant indiscernable d'un
//  bouton cliqué : toutes les mesures « Büro » suivantes étaient alors
//  celles du document Baustelle, et la clause centrale du TEST 50
//  pouvait virer au VERT sans avoir jamais changé de document. On rend
//  le geste ET les libellés rencontrés, puis on ATTEND que le bouton
//  visé porte réellement la marque `on` — le repeint de React n'est pas
//  instantané, et un sommeil fixe n'est pas une preuve.
// ------------------------------------------------------------
async function basculerVers(page, o, libelle) {
  const clic = await page.evaluate((lbl) => {
    const btns = [...document.querySelectorAll(".anw-btns button")];
    const libelles = btns.map((b) => b.innerText.trim());
    const btn = btns.find((b) => b.innerText.trim() === lbl);
    if (!btn) return { clique: false, libelles };
    btn.click();
    return { clique: true, libelles };
  }, libelle);
  if (!clic.clique) return { ...clic, actif: false };
  let actif = false;
  for (let i = 0; i < 8 && !actif; i++) {
    await o.attendre(400);
    actif = await page.evaluate((lbl) => [...document.querySelectorAll(".anw-btns button")]
      .some((b) => b.innerText.trim() === lbl && b.className.includes("on")), libelle);
  }
  return { ...clic, actif };
}

// ------------------------------------------------------------
//  ⑤ 03.09.2026 — LE TOAST S'ATTEND, IL NE SE DORT PAS, et les deux
//  exports jumeaux tiennent en un seul geste.
//
//  Deux mesures du même écran à 4 s d'intervalle : le toast du PREMIER
//  export vit encore quand le SECOND se déclenche (App.jsx l.1145). Un
//  sommeil de 1500 ms puis un `querySelector(".toast")` recopiait donc
//  le verdict précédent — un vert emprunté. On attend d'abord l'écran
//  NET (aucun toast), on clique, puis on attend qu'un toast PARAISSE.
//  Les deux attentes sont bornées et rendent ce qu'elles ont vu.
// ------------------------------------------------------------
async function pdfExportieren(page, o, quoi) {
  const toastLire = () => page.evaluate(() => {
    const t = document.querySelector(".toast");
    return t ? { texte: t.innerText, type: t.className } : null;
  });
  let net = false;
  for (let i = 0; i < 15 && !net; i++) {
    net = !(await toastLire());
    if (!net) await o.attendre(600);
  }
  const clic = await page.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((b) => (b.innerText || "").includes("PDF (Vorlage)"));
    if (!btn) return { ok: false, motif: "bouton PDF absent" };
    btn.click();
    return { ok: true };
  });
  let toast = null;
  if (clic.ok) {
    for (let i = 0; i < 15 && !toast; i++) {
      await o.attendre(500);
      toast = await toastLire();
    }
  }
  return { quoi, ecranNet: net, clic, toast };
}

export const probe = {
  nom: "lohn-buerolohn-doppelzugehoerigkeit",
  braucht: "sitzung",
  origine: "R01 · TEST 50 (BÜROLOHN ET DOUBLE APPARTENANCE)",
  joue: async (page, o) => {
    try {
      await page.goto(o.base, { waitUntil: "networkidle2" });
      await o.attendre(3000);
      const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
      o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
      if (!surLaMaison) return;

      const pret = await versNachweis(page, o);
      o.ok(pret, "l'écran Nachweis (Lohn automatisch) se rend");
      if (!pret) return;

      // ---------- 0. Le mois de l'étalon est bien CELUI QU'ON LIT ----------
      const choix = await waehleMitarbeiterUndMonat(page, o, MA, MONAT);
      o.mesure("choix_mitarbeiter_et_monat", choix);
      o.ok(!!choix.relu && choix.relu.mitarbeiter === MA,
        `le menu s'est posé sur ${MA} — relu ${JSON.stringify(choix.relu && choix.relu.mitarbeiter)}`
        + ` (options vues : ${JSON.stringify((choix.ma || {}).options)})`);
      o.ok(!!choix.relu && choix.relu.monat === MONAT,
        `le menu des mois s'est posé sur ${MONAT}, le mois du semis du TEST 50 — relu `
        + `${JSON.stringify(choix.relu && choix.relu.monat)} ; options offertes : `
        + `${JSON.stringify((choix.mo || {}).options)}. Le menu ne porte que les mois qui comptent `
        + "un Einsatz : un mois absent est un semis à replanter, PAS un défaut de l'application (K-1414)");
      // Sans le bon mois, tout ce qui suit mesurerait un AUTRE mois : on
      // s'arrête au lieu de rendre huit rougeurs qui ne disent rien.
      if (!choix.relu || choix.relu.monat !== MONAT || choix.relu.mitarbeiter !== MA) return;

      // ---------- 1. Le choix EXISTE : hatBeides (Wortlaut 143) ----------
      const baustelle = await lireEcran(page);
      o.mesure("nachweis_baustelle_aout", baustelle);
      o.ok(baustelle.zone, "la section STUNDENZETTEL est bien la zone lue (aucun repli sur un autre écran)");
      if (!baustelle.zone) return;
      o.ok(Array.isArray(baustelle.toggles) && baustelle.toggles.length === 2,
        `le choix « Nachweis Baustelle / Nachweis Büro » apparaît — ${MA} porte les DEUX (n°143 : « le choix n'apparaît que pour qui fait réellement les deux ») — lu ${JSON.stringify(baustelle.toggles)}`);
      // ③ jamais d'accès nu à [0] : la liste est VIDE dans le cas même que
      // cette sonde cherche, et un TypeError remplacerait la phrase par
      // « exception: … » au rapport.
      o.ok(!!(baustelle.toggles[0] && baustelle.toggles[0].actif && baustelle.toggles[0].texte.includes("Baustelle")),
        `le document Baustelle est actif par défaut — lu ${JSON.stringify(baustelle.toggles[0] || null)}`);

      // ---------- 2. Le bandeau du n°143 est là, mot pour mot ----------
      const banniere = (baustelle.hints || []).find((h) => /nie zusammengerechnet/.test(h));
      o.ok(!!banniere && /Zwei getrennte Nachweise/.test(banniere) && /ein Urlaubstag ist EIN Tag/.test(banniere),
        `le bandeau du n°143 est affiché mot pour mot — lu ${JSON.stringify(banniere)}`);

      // ---------- 3. Le document Baustelle : l'Einsatz réel + l'Urlaub, RIEN du Büro ----------
      // Colonnes du tableau journalier (NachweisTab.jsx l.294-296) :
      // 0 Tag · 1 Datum · 2 als · 3 von · 4 bis · 5 Pause · 6 Std. · 7 ÜZ …
      // « als » porte funktionsLabel(code) pour un Einsatz (« 100 SI ») et
      // le kuerzel de la catégorie sinon (« Urlaub », « Büro ») —
      // nachweis.js l.227/241, funktionen.js l.59-99.
      const ligneEinsatz = (baustelle.jours || []).find((r) => (r[1] || "").includes("24.08"));
      o.mesure("ligne_einsatz_baustelle_24_08", ligneEinsatz);
      o.ok(!!ligneEinsatz && /100 SI/.test(ligneEinsatz[2] || ""),
        `l'Einsatz réel du 24.08 (fonction 100 SI, confirmé stellvertretend) porte une ligne au document Baustelle — lu ${JSON.stringify(ligneEinsatz)}`);

      const ligneUrlaub = (baustelle.jours || []).find((r) => (r[1] || "").includes("26.08"));
      o.mesure("ligne_urlaub_baustelle_26_08", ligneUrlaub);
      o.ok(!!ligneUrlaub && /Urlaub/.test(ligneUrlaub[2] || "") && parseFloat((ligneUrlaub[6] || "0").replace(",", ".")) > 0,
        `l'Urlaub du 26.08 porte une ligne PAYÉE au document Baustelle (Wortlaut 143 : les absences y restent, même pour une double appartenance) — lu ${JSON.stringify(ligneUrlaub)}`);

      const ligneBuero25SurBaustelle = (baustelle.jours || []).find((r) => (r[1] || "").includes("25.08"));
      o.mesure("ligne_25_08_absente_du_baustelle", ligneBuero25SurBaustelle || null);
      o.ok(!ligneBuero25SurBaustelle,
        "le jour Büro du 25.08 NE PORTE AUCUNE ligne au document Baustelle — rien ne se mélange");

      o.mesure("gesamt_baustelle_aout", baustelle.gesamt);
      o.ok(baustelle.gesamt === "310,00 €",
        `Lohnkosten-Gesamt du document Baustelle = 15,5 h × 20 €/h (7,5 h Einsatz + 8 h Urlaub) — lu ${baustelle.gesamt}`);

      // ---------- 4. Bascule vers le document Büro ----------
      const versBuero = await basculerVers(page, o, LIB_BUERO);
      o.mesure("bascule_vers_buero", versBuero);
      o.ok(versBuero.clique && versBuero.actif,
        `le document Büro devient actif après le clic sur « ${LIB_BUERO} » — libellés rencontrés : ${JSON.stringify(versBuero.libelles)}`);
      // Sans bascule, tout ce qui suit relirait le document Baustelle et
      // rendrait un VERT emprunté sur la clause centrale du TEST 50.
      if (!versBuero.actif) return;
      const buero = await lireEcran(page);
      o.mesure("nachweis_buero_aout", buero);
      o.ok(buero.zone, "la section STUNDENZETTEL est toujours la zone lue après la bascule");
      if (!buero.zone) return;

      // ---------- 5. Le document Büro : SEUL le jour Büro, rien du chantier ----------
      const ligneBuero = (buero.jours || []).find((r) => (r[1] || "").includes("25.08"));
      o.mesure("ligne_buero_25_08", ligneBuero);
      o.ok(!!ligneBuero && /Büro/.test(ligneBuero[2] || ""),
        `le jour Büro du 25.08 (5 h) porte sa ligne au document Büro — lu ${JSON.stringify(ligneBuero)}`);

      const ligneEinsatzSurBuero = (buero.jours || []).find((r) => (r[1] || "").includes("24.08"));
      o.mesure("ligne_24_08_absente_du_buero", ligneEinsatzSurBuero || null);
      o.ok(!ligneEinsatzSurBuero, "l'Einsatz Baustelle du 24.08 NE PORTE AUCUNE ligne au document Büro");

      const ligneUrlaubSurBuero = (buero.jours || []).find((r) => (r[1] || "").includes("26.08"));
      o.mesure("ligne_urlaub_absente_du_buero", ligneUrlaubSurBuero || null);
      o.ok(!ligneUrlaubSurBuero,
        "L'URLAUB DU 26.08 N'APPARAÎT PAS UNE SECONDE FOIS au document Büro — un jour de congé ne compte jamais deux fois (clause centrale du TEST 50)");

      o.mesure("gesamt_buero_aout", buero.gesamt);
      o.ok(buero.gesamt === "100,00 €", `Lohnkosten-Gesamt du document Büro = 5 h × 20 €/h, JAMAIS additionné aux 310,00 € du chantier — lu ${buero.gesamt}`);

      // ---------- 6. Les deux comptes d'heures sont bien INDÉPENDANTS ----------
      // 03.09.2026 : la preuve se lit sur les DEUX panneaux AZK, pas sur un
      // hint conditionnel. « Kein Büro-Soll hinterlegt … Der Baustellen-
      // Vertrag gilt hier NICHT » (NachweisTab.jsx l.398) ne paraît que
      // quand `azk.ohneBueroSoll` est vrai — le jour où le semis posera des
      // Konditionen Büro, il DISPARAÎTRA sans qu'aucun défaut n'existe. Un
      // panneau qui disparaît ne doit pas rougir la clause qu'il illustrait :
      // ce qui se mesure, c'est que les deux comptes ne sont pas LE MÊME.
      o.mesure("azk_baustelle", baustelle.azk);
      o.mesure("azk_buero", buero.azk);
      o.ok(!!baustelle.azk && !!buero.azk && baustelle.azk !== buero.azk,
        "les deux documents portent DEUX comptes AZK distincts — jamais un seul recopié (clause « deux comptes d'heures » du TEST 50)");
      const hintBuero = (buero.hints || []).find((h) => /Baustellen-Vertrag gilt hier NICHT/.test(h));
      o.mesure("hint_buero_eigenes_soll", hintBuero || null);
      o.ok(!!hintBuero || !/Kein Büro-Soll/.test(buero.azk || ""),
        `tant que le Büro n'a pas ses propres Konditionen, l'écran le DIT et refuse le contrat de chantier ; s'il les a, le panneau chiffre son propre Soll — lu ${JSON.stringify(hintBuero)}`);
      const hintBaustelleAzk = (baustelle.hints || []).find((h) => /Unterdeckung/.test(h));
      o.mesure("hint_baustelle_unterdeckung", hintBaustelleAzk || null);
      o.ok(!!hintBaustelleAzk, "le compte AZK du chantier (en manque, 7,5 h Ist sous 168 h Soll) vit sur SA propre chaîne — deux comptes, jamais un seul");

      // ---------- 7. « deux exports » (clause du TEST 50) — le bouton PDF
      // marque chaque document de SA nature (nachweisPdf.js, n°277) et ne
      // plante pas. Le CONTENU du PDF reste sous réserve (n°275/276 : le
      // téléchargement sort du canal de mesure de cette sonde, qui n'arme
      // aucun intercepteur de download) — seul le geste et son toast sont
      // mesurés ici, jamais supposés.
      const expBuero = await pdfExportieren(page, o, "buero");
      o.mesure("export_pdf_buero", expBuero);
      o.ok(!!expBuero.clic.ok && !!expBuero.toast && /PDF erzeugt/.test(expBuero.toast.texte) && !/err/.test(expBuero.toast.type),
        `l'export PDF du document Büro se déclenche sans erreur — lu ${JSON.stringify(expBuero.toast)}`);

      const versBaustelle = await basculerVers(page, o, LIB_BAUSTELLE);
      o.mesure("retour_vers_baustelle", versBaustelle);
      o.ok(versBaustelle.clique && versBaustelle.actif,
        `le retour au document Baustelle se fait avant le second export — libellés rencontrés : ${JSON.stringify(versBaustelle.libelles)}`);
      if (!versBaustelle.actif) return;
      const expBaustelle = await pdfExportieren(page, o, "baustelle");
      o.mesure("export_pdf_baustelle", expBaustelle);
      o.ok(!!expBaustelle.clic.ok && !!expBaustelle.toast && /PDF erzeugt/.test(expBaustelle.toast.texte) && !/err/.test(expBaustelle.toast.type),
        `l'export PDF du document Baustelle se déclenche sans erreur, et sur SON PROPRE toast (l'écran a été attendu NET entre les deux) — lu ${JSON.stringify(expBaustelle.toast)}`);
    } finally {
      // 03.09.2026 — LA PHOTO SE PREND MÊME QUAND LA SONDE MEURT. Elle
      // était la dernière ligne du chemin heureux : toute sortie anticipée
      // (et toute exception) laissait le rapport sans l'image de l'écran —
      // justement le cas où on la regarde. Son propre `catch` : une photo
      // manquée ne doit jamais recouvrir l'erreur qui l'a précédée.
      try {
        await page.screenshot({ path: "v10-r01-test50-buerolohn-doppelzugehoerigkeit.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        o.mesure("photo_manquee", String(e).slice(0, 200));
      }
    }
  },
};
