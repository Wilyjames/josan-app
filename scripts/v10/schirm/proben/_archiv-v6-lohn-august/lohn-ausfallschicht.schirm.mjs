// ============================================================
//  SCHIRM · TEST 49 (AUSFALLSCHICHT DANS LE LOHN) — traitement des
//  Ausfallschichten payées et non payées dans la paie du mois.
//
//  ORIGINE : docs/TEST-ULTIME-COMPLET.md l.791-797 — « Vérifie le
//  traitement des Ausfallschichten payées et non payées dans la paie du
//  mois. » Le défaut n°233 (payé) est CLOS depuis une campagne
//  antérieure (AUSFALL_BEZAHLT_ZUSCHLAEGE, src/lib/lohn.js l.17-57) :
//  cette sonde REJOUE le cas payé ET le cas non payé, ensemble, pour la
//  première fois dans R01.
//
//  MECANIQUE (src/lib/lohn.js `statusWirkung`, l.9-13 — le nom relevé à la
//  source le 03.09.2026 est bien `statusWirkung` ; l'en-tête écrivait
//  `wirkungVonStatus`, qui n'existe nulle part. La ligne fausse est
//  CORRIGÉE, pas effacée : un lecteur doit voir d'où vient la correction) :
//    · "Ausfallschicht bezahlt"   → zaehlt:true,  lohn:true,  zuschl:false
//      — compte comme heures travaillées (Grundlohn), SANS Zuschlag par
//      défaut ; seule la case des Konditionen ouvre les majorations
//      (`AUSFALL_BEZAHLT_ZUSCHLAEGE`, faux par défaut, §2.7).
//    · "Ausfallschicht unbezahlt" → zaehlt:false, lohn:false — MÊME
//      traitement que "Storniert" : la ligne n'apparaît NULLE PART dans
//      le Stundenzettel (src/modules/lohn/nachweis.js l.211 : « storniert
//      / gelöscht / non confirmé : dehors » — et le texte d'écran
//      NachweisTab.jsx l.222 le dit en toutes lettres : « Storniert,
//      gelöscht oder nicht bestätigt: erscheint hier nie. »). L'ABSENCE
//      de toute trace est donc le comportement VOULU, pas un défaut —
//      cette sonde le vérifie en cherchant l'absence, pas en la supposant.
//    · La colonne « als » porte la puce `tt("Ausfall")` (NachweisTab.jsx
//      l.306-307, `z.ausfall`), et le CSS `.wchip{text-transform:uppercase}`
//      la REND « AUSFALL » : innerText reflète le rendu, pas le JSX.
//
//  SEMIS (posé par ce tick, hors de cette sonde — doctrine « les sondes
//  qui exigent un semis appartiennent à la campagne » — REJOUÉ, jamais
//  recréé, ici) :
//    · P-R01-VOLLZEIT · Baustelle « P-R01-AUSFALLTEST »   · Mi 26.08.2026
//      07:00-15:00 · statut Ausfallschicht bezahlt.
//    · P-R01-VOLLZEIT · Baustelle « P-R01-AUSFALLTEST-UB » · Fr 28.08.2026
//      07:00-15:00 · statut Ausfallschicht unbezahlt.
//    Aucun Mitarbeiter réel touché (noms « P-R01-* », vérifié à l'écran
//    au TEST 43 — le même sol rendu vaut ici).
//
// ------------------------------------------------------------
//  CE QUE LE TICK D'ADAPTATION DU 03.09.2026 A CORRIGÉ DANS L'INSTRUMENT.
//  Aucune ligne de l'application n'a bougé : la sonde seule était fausse.
//  (Cadre de la nuit : 32 mesureurs, 245 défauts dont 73 graves confirmés,
//  registre K-1452..K-1524 ; dossier de règles K-1525..K-1542 clos, le propriétaire
//  a retenu toutes les recommandations ; 45 réparateurs ont refermé la
//  quasi-totalité — docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md. Les
//  tests des agents vivent sous src/**/__tests__/agenten-<territoire>-*.test.js
//  et prouvent un défaut par `it.fails(...)` : ils PASSENT tant que le défaut
//  existe, et se retournent en `it(...)` à la réparation. Un « expected fail »
//  au bilan vitest n'est donc PAS un rouge — cette sonde ne lit aucun bilan
//  vitest, elle n'a rien à mal compter de ce côté.)
//
//  ① L'ABSENCE PASSAIT AU VERT QUAND LA SONDE ÉTAIT AVEUGLE. L'assertion
//     n°2 (« le 28.08 ne porte AUCUNE ligne ») est une assertion d'ABSENCE :
//     elle passait aussi bien quand le mois affiché n'était pas août 2026,
//     quand « P-R01-VOLLZEIT » n'était pas dans la liste, ou quand le
//     tableau était vide. C'est la faute de K-1414 par son côté le plus
//     dangereux — une cécité qui rend VERT, donc que personne ne relit.
//     Elle n'est désormais prononcée qu'après un SOL PROUVÉ (bon mois, bon
//     homme, vraies journées, ligne du 26.08 vue) ; sinon la sonde dit
//     qu'elle n'a pas pu conclure, et rougit contre elle-même.
//
//  ② LES DEUX <select> ÉTAIENT ÉCRITS SANS ÊTRE RELUS. `setter.call(sel, v)`
//     sur une valeur absente de la liste ne lève rien : la valeur devient ""
//     en silence et la sonde lit ensuite un autre mois / un autre homme en
//     croyant lire le sien. Les deux gestes rendent maintenant ce qu'ils ont
//     trouvé (option offerte ? valeur relue après le change ?), et la sonde
//     l'affirme au lieu de l'espérer.
//
//  ③ « 2026-08 » EST UN ÉTALON DATÉ, PAS « LE MOIS COURANT » (banc
//     v10.keine-sonde-friert-ein-datum-ein, 02.09). Il désigne le mois du
//     SEMIS et le restera : la constante s'appelle donc MONAT_SEMIS et porte
//     sa raison. Le mois courant, lui, se lit à l'horloge — et par l'outil
//     partagé `monatJetzt()` de lohn-monat-suchen.mjs, jamais par une copie
//     locale de `new Date().toISOString().slice(0, 7)`.
//
//  ④ LE TABLEAU N'ÉTAIT PAS CELUI QU'ON CROYAIT. `find(/DATUM/)` prenait la
//     PREMIÈRE table dont l'en-tête porte « DATUM » — or l'AZK-Journal
//     (NachweisTab.jsx l.410) en porte une aussi. Seul l'ordre du DOM sauvait
//     la sonde. Le tableau journalier est maintenant celui dont l'en-tête
//     porte TAG *et* DATUM *et* BAUSTELLE, et les colonnes se prennent PAR
//     LEUR NOM, plus par les indices 1/2/6 écrits à la main.
//
//  ⑤ LA LIGNE « Kein Eintrag in diesem Monat. » (colSpan 13) était comptée
//     comme une journée. Un mois vide rendait donc « aucune ligne le 28.08 » :
//     le vert de ①. Elle est reconnue, et le tableau vaut [].
//
//  ⑥ L'ÉCRAN N'ÉTAIT PAS RENDU. La sonde laissait le sélecteur sur août 2026
//     pour la sonde suivante — la cécité de K-1414 se lègue. Le retour au
//     mois courant et la capture vivent dans un `finally`, et l'échec du
//     retour se MESURE : rien n'est avalé.
//
//  CE QUE CETTE SONDE N'EMPRUNTE PAS, ET POURQUOI. L'outil partagé
//  scripts/v10/schirm/lohn-monat-suchen.mjs recule (et depuis K-1417 avance)
//  dans la BARRE des mois `.mp`, sur les lignes `tr.lm-row` de l'écran
//  Lohn-Monat. L'écran Nachweis n'a pas de barre `.mp` : il a deux <select>
//  (NachweisTab.jsx l.229-234). `monatMitZeileSuchen` n'y choisirait aucun
//  mois — l'importer serait un helper dupliqué à l'envers. On lui prend donc
//  ce qui s'applique (`monatJetzt`) et on tient la discipline de K-1414 par
//  le sélecteur : choisir son mois AVANT de lire, et NOMMER ce qu'on a
//  regardé quand on échoue.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
// 03.09.2026 — le mois courant se lit à l'horloge, et le geste est offert
// UNE fois par l'outil partagé : aucune sonde ne réécrit le sien.
import { monatJetzt } from "../../lohn-monat-suchen.mjs";

const MA = "P-R01-VOLLZEIT";
// ÉTALON DATÉ — le mois du SEMIS (26.08 et 28.08.2026), pas « le mois
// courant » : il ne bouge pas avec l'horloge et n'est comparé à aucune date
// d'aujourd'hui (banc v10.keine-sonde-friert-ein-datum-ein, 02.09.2026).
const MONAT_SEMIS = "2026-08";
const TAG_BEZAHLT = "26.08";
const TAG_UNBEZAHLT = "28.08";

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

// 03.09.2026 — LES DEUX GESTES RENDENT CE QU'ILS ONT TROUVÉ (voir ② en tête).
async function waehleMitarbeiter(page, name) {
  return page.evaluate((name) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { ok: false, grund: "section STUNDENZETTEL absente", angeboten: null };
    const sel = s.querySelector(".kf-lt-akt select");
    if (!sel) return { ok: false, grund: "aucun <select> dans .kf-lt-akt", angeboten: null };
    const angeboten = [...sel.querySelectorAll("option")].map((op) => op.value).filter(Boolean);
    if (!angeboten.includes(name)) return { ok: false, grund: "nom absent de la liste offerte", angeboten };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, name);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: sel.value === name, grund: sel.value === name ? "" : `relu « ${sel.value} »`, angeboten };
  }, name);
}

// Le <select> des mois se reconnaît à ses OPTIONS (valeurs « AAAA-MM »),
// jamais à son rang : l'index [1] tenait tant que l'écran ne gagnait pas un
// troisième <select>. Il reste en secours, et la sonde DIT lequel a servi.
async function waehleMonat(page, monat) {
  return page.evaluate((monat) => {
    const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { ok: false, grund: "section STUNDENZETTEL absente", angeboten: null, par: null };
    const sels = [...s.querySelectorAll(".kf-lt-akt select")];
    const istMonat = (sel) => sel.querySelectorAll("option").length > 0
      && [...sel.querySelectorAll("option")].every((op) => /^\d{4}-\d{2}$/.test(op.value));
    let par = "options";
    let sel = sels.find(istMonat);
    if (!sel) { sel = sels[1] || null; par = "rang[1]"; }
    if (!sel) return { ok: false, grund: "aucun sélecteur de mois", angeboten: null, par: null };
    const angeboten = [...sel.querySelectorAll("option")].map((op) => op.value);
    if (!angeboten.includes(monat)) return { ok: false, grund: "mois absent de la liste offerte", angeboten, par };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, monat);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: sel.value === monat, grund: sel.value === monat ? "" : `relu « ${sel.value} »`, angeboten, par };
  }, monat);
}

/** Ce que l'écran montre VRAIMENT : le mois relu, le Mitarbeiter relu, et le
 *  tableau journalier avec ses colonnes NOMMÉES. Un seul aller-retour au DOM —
 *  deux lectures séparées pourraient tomber de part et d'autre d'un rendu. */
const lireEtat = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")].find((x) => /STUNDENZETTEL/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return null;
  const sels = [...s.querySelectorAll(".kf-lt-akt select")];
  const monatSel = sels.find((sel) => sel.querySelectorAll("option").length
    && [...sel.querySelectorAll("option")].every((op) => /^\d{4}-\d{2}$/.test(op.value))) || sels[1] || null;

  // Le tableau JOURNALIER porte TAG *et* DATUM *et* BAUSTELLE. La seule marque
  // « DATUM » ne suffit pas : l'AZK-Journal en porte une aussi (NachweisTab.jsx
  // l.410) et `find` prenait celle qui vient en premier dans le DOM.
  // n.b. : `.tbl th{text-transform:uppercase}` (src/styles.js l.310) fait
  // qu'innerText rend « TAG », « DATUM », « STD. » — le rendu, pas le JSX.
  const kopfVon = (t) => [...t.querySelectorAll("thead th")].map((th) => th.innerText.trim().toUpperCase());
  const table = [...s.querySelectorAll("table.tbl")].find((t) => {
    const k = kopfVon(t);
    return k.includes("TAG") && k.includes("DATUM") && k.includes("BAUSTELLE");
  }) || null;

  let kopf = null; let zeilen = null; let leerText = null;
  if (table) {
    kopf = kopfVon(table);
    const rohe = [...table.querySelectorAll("tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.innerText.trim()));
    // « Kein Eintrag in diesem Monat. » est UNE cellule sur 13 colonnes
    // (colSpan, NachweisTab.jsx l.316) : un mois VIDE, pas une journée. La
    // compter faisait passer l'assertion d'absence au vert sur un écran vide.
    const leer = rohe.length === 1 && rohe[0].length === 1;
    leerText = leer ? rohe[0][0] : null;
    zeilen = leer ? [] : rohe;
  }

  const panel = [...s.querySelectorAll(".ln-panel")].find((p) => /^Lohnkosten$/.test((p.querySelector(".ln-panel-t") || {}).innerText || ""));
  const tr = panel ? [...panel.querySelectorAll("tbody tr")].find((r) => ((r.querySelector("td") || {}).innerText || "").trim() === "Lohnkosten-Gesamt") : null;
  const tds = tr ? tr.querySelectorAll("td") : null;

  return {
    monat: monatSel ? monatSel.value : null,
    monateAngeboten: monatSel ? [...monatSel.querySelectorAll("option")].map((op) => op.value) : null,
    mitarbeiter: sels[0] ? sels[0].value : null,
    kopf,
    zeilen,
    leerText,
    gesamt: tds && tds.length ? tds[tds.length - 1].innerText.trim() : null,
  };
});

/** La colonne PAR SON NOM. Les indices 1/2/6 étaient justes le jour de
 *  l'écriture ; une colonne insérée au modèle les décalait en silence, et la
 *  sonde aurait accusé l'application de ne plus marquer « Ausfall ». */
const spalte = (etat, ligne, name) => {
  const i = (etat.kopf || []).indexOf(name);
  return i >= 0 ? (ligne[i] || "") : "";
};

export const probe = {
  nom: "lohn-ausfallschicht",
  braucht: "sitzung",
  origine: "R01 · TEST 49 (AUSFALLSCHICHT DANS LE LOHN)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(3000);
    const surLaMaison = await page.evaluate(() => !document.querySelector("input[type=password]"));
    o.ok(surLaMaison, "le profil V10 arrive connecté (aucun formulaire de connexion)");
    if (!surLaMaison) return;

    const pret = await versNachweis(page, o);
    o.ok(pret, "l'onglet Nachweis (Lohn automatisch) se rend");
    if (!pret) return;

    // Lu À L'HORLOGE, par l'outil partagé. Il ne sert QU'À rendre l'écran
    // comme on l'a trouvé (le sélecteur ouvre dessus — monthKey(new Date()),
    // NachweisTab.jsx l.33) et n'est comparé à aucun étalon.
    const jetzt = monatJetzt();

    try {
      const wahlMa = await waehleMitarbeiter(page, MA);
      o.mesure("mitarbeiter_wahl", wahlMa);
      o.ok(!!wahlMa && wahlMa.ok,
        `le témoin ${MA} est offert par le sélecteur ET retenu — sinon la sonde lirait un AUTRE homme (${(wahlMa && wahlMa.grund) || "?"} ; offerts: ${JSON.stringify((wahlMa && wahlMa.angeboten) || []).slice(0, 300)})`);
      if (!wahlMa || !wahlMa.ok) return;
      await o.attendre(1200);

      const wahlMonat = await waehleMonat(page, MONAT_SEMIS);
      o.mesure("monat_wahl", wahlMonat);
      o.ok(!!wahlMonat && wahlMonat.ok,
        `le mois du SEMIS ${MONAT_SEMIS} est offert ET retenu (sélecteur trouvé par ${(wahlMonat && wahlMonat.par) || "?"}) — ${(wahlMonat && wahlMonat.grund) || "ok"} ; mois offerts: ${JSON.stringify((wahlMonat && wahlMonat.angeboten) || [])}`);
      if (!wahlMonat || !wahlMonat.ok) return;
      await o.attendre(1800);

      const etat = await lireEtat(page);
      o.mesure("stundenzettel_etat", etat);
      o.ok(!!etat && Array.isArray(etat.zeilen),
        `le tableau journalier (TAG/DATUM/…/BAUSTELLE) se lit — en-tête lu: ${JSON.stringify((etat && etat.kopf) || null)}`);
      if (!etat || !Array.isArray(etat.zeilen)) return;

      // LE SOL DE TOUTE CONCLUSION : bon mois, bon homme, vraies journées.
      // Sans ces trois-là, « aucune ligne le 28.08 » ne dit rien de
      // l'application — il dit que la sonde n'a rien regardé (K-1414).
      const bonMois = etat.monat === MONAT_SEMIS;
      const bonHomme = etat.mitarbeiter === MA;
      const porteDesJours = etat.zeilen.length > 0;
      o.ok(bonMois, `l'écran relu affiche bien le mois du semis ${MONAT_SEMIS} (lu: ${etat.monat})`);
      o.ok(bonHomme, `l'écran relu affiche bien ${MA} (lu: ${etat.mitarbeiter})`);
      o.ok(porteDesJours,
        `le mois ${MONAT_SEMIS} porte des journées confirmées — sans elles AUCUNE absence ne se conclut (lu: ${etat.zeilen.length} ligne(s)${etat.leerText ? `, écran: « ${etat.leerText} »` : ""})`);

      // ---------- 1. Ausfallschicht BEZAHLT (Mi 26.08) : une ligne, comptée ----------
      const ligneBezahlt = etat.zeilen.find((r) => spalte(etat, r, "DATUM").includes(TAG_BEZAHLT));
      o.mesure("ligne_ausfall_bezahlt_26_08", ligneBezahlt || null);
      o.ok(!!ligneBezahlt, `l'Ausfallschicht bezahlt du ${TAG_BEZAHLT} porte une ligne dans le Stundenzettel (Mi ${TAG_BEZAHLT}.)`);
      const als = ligneBezahlt ? spalte(etat, ligneBezahlt, "ALS") : "";
      // La puce `tt("Ausfall")` est rendue en capitales par `.wchip` : le /i
      // cherche le MOT, pas sa casse.
      o.ok(!!ligneBezahlt && /AUSFALL/i.test(als),
        `la colonne ALS porte la marque « Ausfall » (puce rouge, NachweisTab.jsx l.306) — lu « ${als} »`);
      const std = ligneBezahlt ? spalte(etat, ligneBezahlt, "STD.") : "";
      // Format allemand (`toLocaleString("de-DE")`, NachweisTab.jsx l.19) :
      // le point est le séparateur de milliers, la virgule la décimale.
      const stdZahl = parseFloat(std.replace(/\./g, "").replace(",", "."));
      o.ok(!!ligneBezahlt && Number.isFinite(stdZahl) && stdZahl > 0,
        `la ligne porte des heures (STD.) non nulles — comptée comme travaillée (n°233 : Ausfall bezahlt = Grundlohn nu, zuschl:false) — lu STD.=${JSON.stringify(std)}`);

      // ---------- 2. Ausfallschicht UNBEZAHLT (Fr 28.08) : AUCUNE ligne ----------
      // Assertion d'ABSENCE : elle ne se prononce QUE sur un sol prouvé —
      // autrement elle passerait au vert par cécité, le pire des verts (①).
      const ligneUnbezahlt = etat.zeilen.find((r) => spalte(etat, r, "DATUM").includes(TAG_UNBEZAHLT));
      o.mesure("ligne_ausfall_unbezahlt_28_08", ligneUnbezahlt || null);
      const solProuve = bonMois && bonHomme && porteDesJours && !!ligneBezahlt;
      o.mesure("sol_der_abwesenheit", { bonMois, bonHomme, porteDesJours, ligneBezahlt: !!ligneBezahlt, solProuve });
      if (solProuve) {
        o.ok(!ligneUnbezahlt,
          `l'Ausfallschicht unbezahlt du ${TAG_UNBEZAHLT} NE PORTE AUCUNE ligne — même traitement que Storniert (nachweis.js l.211, texte d'écran NachweisTab.jsx l.222 : « erscheint hier nie »), comportement VOULU, pas un défaut. Sol prouvé : ${etat.monat} · ${etat.mitarbeiter} · ${etat.zeilen.length} journée(s), dont celle du ${TAG_BEZAHLT}`);
      } else {
        o.ok(false,
          `l'absence du ${TAG_UNBEZAHLT} n'est PAS conclue : la sonde n'a pas le sol pour le dire (mois lu ${etat.monat} / attendu ${MONAT_SEMIS} ; homme lu ${etat.mitarbeiter} / attendu ${MA} ; ${etat.zeilen.length} journée(s) ; ligne du ${TAG_BEZAHLT} ${ligneBezahlt ? "vue" : "absente"}). Une absence lue sur un écran aveugle est un vert mensonger, pas une preuve`);
      }

      // ---------- 3. Le total encaisse le payé, ignore le non-payé ----------
      o.mesure("lohnkosten_gesamt_semis", etat.gesamt);
      o.ok(!!etat.gesamt && etat.gesamt !== "0,00 €",
        `Lohnkosten-Gesamt non nul (porte le Grundlohn augmenté des heures Ausfall bezahlt, Krank Vollzeit du semis TEST 45 compris) — lu ${etat.gesamt}`);
    } finally {
      // LE SOL SE REND TOUJOURS : la sonde a déplacé le sélecteur de mois, et
      // la suivante ouvrirait sur août 2026 sans le savoir — la cécité de
      // K-1414 se lègue. Le retour et la capture vivent ici pour se jouer même
      // après une exception ; et RIEN n'est avalé : l'échec du retour et celui
      // de la capture sont MESURÉS, avec leur motif.
      let rendu;
      try {
        rendu = await waehleMonat(page, jetzt);
      } catch (e) {
        rendu = { ok: false, grund: `exception au retour: ${String(e).slice(0, 200)}` };
      }
      o.mesure("sol_rendu_monat_courant", { monatJetzt: jetzt, rendu });
      try {
        await page.screenshot({ path: "v10-r01-test49-ausfallschicht.jpeg", type: "jpeg", quality: 70 });
      } catch (e) {
        o.mesure("capture_fehlgeschlagen", String(e).slice(0, 200));
      }
    }
  },
};
