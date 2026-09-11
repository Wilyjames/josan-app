// ============================================================
//  VT2609 · PREUVE D'ÉCRAN — LE DROIT RETIRÉ SE VOIT, ET SE DIT
//  (preuve n°11 du développeur, 11.09.2026).
//
//  CE QU'ELLE PROUVE, EN TROIS TEMPS ET SOUS DEUX COMPTES :
//   ① (chefin) Stammdaten › SCHREIBRECHTE : la Geschäftsführung décoche
//      « Materialwirtschaft » sur la ligne « Dokumentation (erstellen & senden) »,
//      et la matrice le relit après rechargement ;
//   ② (material) l'écran Dokumentation ne montre plus un sélecteur vide mais
//      une phrase : « Für dieses Profil ist keine Abteilung zum Dokumentieren
//      hinterlegt. » suivie de « … unter Stammdaten › Schreibrechte. » ;
//   ③ (chefin) le droit est RENDU, et la remise est mesurée.
//
//  POURQUOI TROIS COMMANDES ET PAS UNE. Un lauf du lanceur ouvre UN profil
//  Chrome. Retirer le droit se fait sous la Geschäftsführung ; constater le
//  refus se fait sous material ; rendre le droit se refait sous la
//  Geschäftsführung. La phase se donne par l'environnement, et SANS elle la
//  recette ne touche à rien (elle rend SANS MESURE et redit les commandes) :
//  une recette qui écrit dans la matrice des droits ne doit jamais partir par
//  accident.
//
//    JOSAN_V10_DOK_PHASE=entzug   … --profil …\profil-vt2609-chefin   --filtre rz-dok-recht
//    JOSAN_V10_DOK_PHASE=pruefen  … --profil …\profil-vt2609-material --filtre rz-dok-recht
//    JOSAN_V10_DOK_PHASE=rueckgabe… --profil …\profil-vt2609-chefin   --filtre rz-dok-recht
//
//  `JOSAN_V10_DOK_PHASE=zyklus` fait ① puis ③ dans un seul lauf de la chefin
//  (la matrice dans les deux sens, sans l'écran du material) : c'est le mode à
//  jouer si la phase ② ne peut pas suivre tout de suite — le monde ne reste
//  alors JAMAIS avec un droit en moins.
//
//  LE NETTOYAGE EST LA PREUVE, PAS UNE POLITESSE. La remise se fait en deux
//  gestes lus dans le code : on RECOCHE « Materialwirtschaft » (le droit
//  revient), puis, si la ligne est redevenue exactement la liste standard du
//  Wortlaut (les quatorze profils), on clique « Standard » — ce bouton
//  (App.jsx l.12370 `rechteStandard`) EFFACE la surcharge et rend la règle du
//  Wortlaut, au lieu de laisser une surcharge qui dit la même chose. Si la
//  ligne portait DÉJÀ une surcharge avant l'essai (mesuré en ①, rendu dans
//  `vorher_eigene_regel`), on ne clique pas « Standard » : on ne détruit pas
//  un réglage de la maison pour faire propre.
//
//  CE QUI A ÉTÉ LU, JAMAIS DEVINÉ (commit 5f206781) :
//   · roles.js l.942 : `dokumentation: { label: "Dokumentation (erstellen &
//     senden)", standard: [ … les quatorze profils … ] }` ; l.1033
//     `unentziehbar` = master · chefin · teamleiter (leurs cases sont
//     `disabled` à l'écran) ; l.1039 `schreibRechteFehler` refuse une liste
//     vide et DIT pourquoi (toast « warn », App.jsx l.12363).
//   · App.jsx l.12757-12779 : la section `<Sec n="🔑" t="SCHREIBRECHTE — WER
//     DARF IN WELCHEM BEREICH SCHREIBEN">` rend `table.tbl` ; une ligne par
//     domaine, `<td><b>{tt(label)}</b></td>`, puis une `<label>` par rôle avec
//     sa case et le libellé `DROLE_LABEL[r]`, et enfin un `button.linkbtn
//     « Standard »` qui n'apparaît QUE si une surcharge existe (`eigen`).
//     La section elle-même n'est rendue que pour `darfRegelnAendern`
//     (master · chefin · teamleiter).
//   · App.jsx l.12367 `rechtUmschalten` → `rechteSetzen` : aucune boîte de
//     confirmation, écriture directe dans les Stammdaten, une ligne de Verlauf
//     (`schreibrechte_geaendert`) et DES CLOCHES (master, chefin, et le profil
//     touché). La recette ne les efface pas : une cloche est la trace d'un
//     droit qui a bougé, et elle est juste.
//   · logic.js#abteilungenFuer l.196 : sans le droit, la liste est VIDE, et
//     DokumentationBereich.jsx rend alors la phrase du refus — jamais un écran
//     mort (« un refus exige son motif »).
//
//  Horloge APRÈS la fenêtre du cahier, comme les autres :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00
// ============================================================
import {
  WORTE, anfangRolle, zumDokumentation, schirmLesen, naviZu, schreibungenAbwarten,
  aufDerMaison, enthaelt, warten,
} from "./_rz-dok-gemeinsam.mjs";

const PHASE = (process.env.JOSAN_V10_DOK_PHASE || "").trim().toLowerCase();
const ROLLE_GF = process.env.JOSAN_V10_DOK_ROLLE || "Geschäftsführung";
const ROLLE_MA = "Materialwirtschaft";
/** Le rôle dont on retire le droit : celui de la preuve n°11. */
const ZIEL_ROLLE = process.env.JOSAN_V10_DOK_ZIEL || WORTE.rolleMaterial;

// ------------------------------------------------------------
//  LA MATRICE DES DROITS
// ------------------------------------------------------------
const matrixLesen = (page, zeile) => page.evaluate((label) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🔑");
  if (!sek) return { sektion: false };
  const zeilen = [...sek.querySelectorAll("table.tbl tbody tr")];
  const tr = zeilen.find((r) => n((r.querySelector("td b") || {}).innerText) === n(label));
  if (!tr) {
    return { sektion: true, gefunden: false,
      bereiche: zeilen.map((r) => n((r.querySelector("td b") || {}).innerText)).slice(0, 25) };
  }
  const rollen = [...tr.querySelectorAll("label")].map((l) => {
    const cb = l.querySelector("input[type=checkbox]");
    return { rolle: n(l.innerText), an: !!(cb && cb.checked), gesperrt: !!(cb && cb.disabled) };
  });
  return {
    sektion: true, gefunden: true, rollen,
    an: rollen.filter((r) => r.an).map((r) => r.rolle),
    aus: rollen.filter((r) => !r.an).map((r) => r.rolle),
    eigeneRegel: [...tr.querySelectorAll("button.linkbtn")].some((b) => /Standard/i.test(n(b.innerText))),
  };
}, zeile);

/** Coche ou décoche `rolle` sur la ligne `zeile`. Rend ce qui s'est passé. */
const rechtUmschalten = (page, zeile, rolle, an) => page.evaluate(({ label, rolle, an }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🔑");
  if (!sek) return { ok: false, grund: "section 🔑 absente" };
  const tr = [...sek.querySelectorAll("table.tbl tbody tr")]
    .find((r) => n((r.querySelector("td b") || {}).innerText) === n(label));
  if (!tr) return { ok: false, grund: "ligne absente" };
  // 11.09.2026, 17 h 40 (premier lauf) : les rôles de la matrice vivent en CAPITALES CSS (« MATERIALWIRTSCHAFT »),
  // innerText les rend telles quelles : la case se cherche en casse neutre, sinon « rôle absent de la ligne ».
  const lab = [...tr.querySelectorAll("label")].find((l) => n(l.innerText).toLowerCase() === n(rolle).toLowerCase());
  if (!lab) return { ok: false, grund: "rôle absent de la ligne" };
  const cb = lab.querySelector("input[type=checkbox]");
  if (!cb) return { ok: false, grund: "case absente" };
  if (cb.disabled) return { ok: false, grund: "case verrouillée (unentziehbar)" };
  if (!!cb.checked === !!an) return { ok: true, schon: true, checked: cb.checked };
  cb.scrollIntoView({ block: "center" });
  cb.click();
  return { ok: true, schon: false, checked: cb.checked };
}, { label: zeile, rolle, an });

/** Clique le lien « Standard » de la ligne (efface la surcharge). */
const standardKlicken = (page, zeile) => page.evaluate((label) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "🔑");
  if (!sek) return false;
  const tr = [...sek.querySelectorAll("table.tbl tbody tr")]
    .find((r) => n((r.querySelector("td b") || {}).innerText) === n(label));
  const b = tr ? [...tr.querySelectorAll("button.linkbtn")].find((x) => /Standard/i.test(n(x.innerText))) : null;
  if (!b) return false;
  b.scrollIntoView({ block: "center" });
  b.click();
  return true;
}, zeile);

/** Stammdaten, puis l'attente de la section 🔑. */
async function zurMatrix(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", WORTE.menuStammdaten);
  if (!nav.ok) return { ok: false, grund: nav.grund || "entrée « Stammdaten » non active", nav };
  for (let i = 0; i < 40; i += 1) {
    const m = await matrixLesen(page, WORTE.rechteZeile);
    if (m && m.sektion) return { ok: true, matrix: m, nav };
    await warten(700);
  }
  return { ok: false, grund: "la section 🔑 SCHREIBRECHTE ne se rend pas (ce profil a-t-il le droit de régler les droits ?)", nav };
}

// ------------------------------------------------------------
//  LES PHASES
// ------------------------------------------------------------
async function entzug(page, o) {
  const a = await anfangRolle(page, o, ROLLE_GF);
  o.mesure("anfang", a);
  o.ok(a.ok, `session ${ROLLE_GF}${a.ok ? "" : " — " + a.grund}`);
  if (!a.ok) return false;

  const m = await zurMatrix(page, o);
  o.mesure("matrix_vorher", m.matrix || m);
  o.ok(m.ok, `la matrice des droits est atteinte${m.ok ? "" : " — " + m.grund}`);
  if (!m.ok) return false;
  o.ok(m.matrix.gefunden,
    `la ligne « ${WORTE.rechteZeile} » est dans la matrice (lue : ${JSON.stringify((m.matrix.bereiche || []).slice(0, 20))})`);
  if (!m.matrix.gefunden) return false;

  o.mesure("vorher_eigene_regel", m.matrix.eigeneRegel);
  o.mesure("vorher_an", m.matrix.an);
  // 11.09.2026, 19 h 40 : les rôles de la matrice vivent en capitales CSS (innerText), on compare en casse neutre.
  const kl = (s) => String(s || "").replace(/s+/g, " ").trim().toLowerCase();
  const hatK = (liste, r) => (liste || []).some((x) => kl(x) === kl(r));
  o.ok(hatK(m.matrix.an, ZIEL_ROLLE),
    `« ${ZIEL_ROLLE} » a le droit avant l'essai (cochés : ${JSON.stringify(m.matrix.an)})`);
  const gesperrt = (m.matrix.rollen || []).filter((r) => r.gesperrt).map((r) => r.rolle);
  o.mesure("unentziehbar", gesperrt);
  o.ok(WORTE.rechteUnentziehbar.every((r) => hatK(gesperrt, r)),
    `les trois destinataires du Wortlaut gardent leur droit de force (verrouillés : ${JSON.stringify(gesperrt)})`);

  const geklickt = await rechtUmschalten(page, WORTE.rechteZeile, ZIEL_ROLLE, false);
  o.mesure("klick_entzug", geklickt);
  o.ok(geklickt.ok, `la case « ${ZIEL_ROLLE} » se décoche${geklickt.ok ? "" : " — " + geklickt.grund}`);
  if (!geklickt.ok) return false;
  await warten(1500);

  const ruhe = await schreibungenAbwarten(page, 90);
  o.mesure("schreibungen_nach_entzug", ruhe);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  await aufDerMaison(page, o, 30);
  const nach = await zurMatrix(page, o);
  o.mesure("matrix_nachher", nach.matrix || nach);
  o.ok(nach.ok && nach.matrix.gefunden && !nach.matrix.an.includes(ZIEL_ROLLE),
    `après rechargement, « ${ZIEL_ROLLE} » n'a plus le droit (cochés : ${JSON.stringify(nach.ok && nach.matrix.an)})`);
  o.ok(nach.ok && nach.matrix.eigeneRegel,
    "la ligne porte désormais une surcharge (le lien « Standard » est apparu) — c'est lui qui rendra la règle du Wortlaut");
  return true;
}

async function pruefen(page, o) {
  const a = await anfangRolle(page, o, ROLLE_MA);
  o.mesure("anfang", a);
  o.ok(a.ok, `session ${ROLLE_MA}${a.ok ? "" : " — " + a.grund}`);
  if (!a.ok) return false;

  // La session du material peut tenir un état d'avant le retrait : on relit,
  // on recharge, on relit — jusqu'à 90 s (le rafraîchissement de la maison).
  let schirm = null;
  let versuche = 0;
  for (; versuche < 4; versuche += 1) {
    const nav = await zumDokumentation(page, o);
    if (!nav.ok) { o.mesure(`navigation_versuch_${versuche}`, nav.grund); }
    schirm = await schirmLesen(page);
    if (schirm && enthaelt(schirm.volltext, WORTE.keinRecht)) break;
    await page.reload({ waitUntil: "domcontentloaded" });
    await warten(4000);
    await aufDerMaison(page, o, 30);
  }
  o.mesure("versuche", versuche + 1);
  o.mesure("schirm_ohne_recht", schirm);
  o.ok(!!schirm, "l'écran Dokumentation se rend encore (un droit retiré ne ferme pas la porte, il l'explique)");
  if (!schirm) return false;

  o.ok(enthaelt(schirm.volltext, WORTE.keinRecht),
    `l'écran dit « ${WORTE.keinRecht} » (lu : « ${String(schirm.volltext || "").slice(0, 300)} »)`);
  o.ok(enthaelt(schirm.volltext, "Stammdaten › Schreibrechte"),
    `l'écran dit OÙ cela se règle : « ${WORTE.keinRechtWo} »`);
  o.ok((schirm.abteilungen || []).length === 0,
    `aucun sélecteur d'Abteilung ne reste (lu : ${JSON.stringify((schirm.abteilungen || []).map((x) => x.text))})`);
  o.ok(!schirm.knoepfe || !schirm.knoepfe.senden,
    "aucun bouton d'envoi ne reste sur un écran fermé (une pièce ne peut pas partir d'un profil sans droit)");
  return true;
}

async function rueckgabe(page, o) {
  const a = await anfangRolle(page, o, ROLLE_GF);
  o.mesure("anfang_rueckgabe", a);
  o.ok(a.ok, `session ${ROLLE_GF}${a.ok ? "" : " — " + a.grund}`);
  if (!a.ok) return false;

  const m = await zurMatrix(page, o);
  o.mesure("matrix_vor_rueckgabe", m.matrix || m);
  o.ok(m.ok && m.matrix.gefunden, `la ligne « ${WORTE.rechteZeile} » est là pour la remise${m.ok ? "" : " — " + m.grund}`);
  if (!m.ok || !m.matrix.gefunden) return false;

  const zurueck = await rechtUmschalten(page, WORTE.rechteZeile, ZIEL_ROLLE, true);
  o.mesure("klick_rueckgabe", zurueck);
  o.ok(zurueck.ok, `la case « ${ZIEL_ROLLE} » se recoche${zurueck.ok ? "" : " — " + zurueck.grund}`);
  await warten(1500);

  // Si la ligne est redevenue la liste standard du Wortlaut, on efface la
  // surcharge : sinon le monde garderait une règle propre qui dit la même
  // chose que le standard, et personne ne saurait pourquoi elle est là.
  const jetzt = await matrixLesen(page, WORTE.rechteZeile);
  const klS = (s) => String(s || "").replace(/s+/g, " ").trim().toLowerCase();
  const wieStandard = WORTE.rechteStandardRollen.every((r) => (jetzt.an || []).some((x) => klS(x) === klS(r)))
    && (jetzt.an || []).length === WORTE.rechteStandardRollen.length;
  o.mesure("wie_standard", { wieStandard, an: jetzt.an, erwartet: WORTE.rechteStandardRollen });
  const vorherEigen = String(process.env.JOSAN_V10_DOK_RECHT_VORHER || "").toLowerCase() === "eigen";
  if (wieStandard && jetzt.eigeneRegel && !vorherEigen) {
    const s = await standardKlicken(page, WORTE.rechteZeile);
    o.mesure("standard_geklickt", s);
    await warten(1500);
  } else {
    o.mesure("standard_nicht_geklickt", { wieStandard, eigeneRegel: jetzt.eigeneRegel, vorherEigen });
  }

  const ruhe = await schreibungenAbwarten(page, 90);
  o.mesure("schreibungen_nach_rueckgabe", ruhe);
  await page.reload({ waitUntil: "domcontentloaded" });
  await warten(2500);
  await aufDerMaison(page, o, 30);
  const nach = await zurMatrix(page, o);
  o.mesure("matrix_nach_rueckgabe", nach.matrix || nach);
  o.ok(nach.ok && nach.matrix.gefunden && nach.matrix.an.includes(ZIEL_ROLLE),
    `NETTOYAGE MESURÉ : après rechargement, « ${ZIEL_ROLLE} » a de nouveau le droit (cochés : ${JSON.stringify(nach.ok && nach.matrix.an)})`);
  if (!vorherEigen) {
    o.ok(nach.ok && !nach.matrix.eigeneRegel,
      "la surcharge a disparu : la ligne est rendue à la règle du Wortlaut (plus de lien « Standard »)");
  }
  return true;
}

export const probe = {
  nom: "rz-dok-recht",
  braucht: "sitzung",
  origine: "Wortlaut n°189 (11.09.2026) · preuve 11 : le droit « dokumentation » retiré puis rendu, et l'écran qui l'explique",
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    o.mesure("phase", PHASE || "(aucune)");
    if (!["entzug", "pruefen", "rueckgabe", "zyklus"].includes(PHASE)) {
      o.ohneMessung("aucune phase donnée : cette recette écrit dans la matrice des droits, elle ne part JAMAIS par"
        + " accident. Joue, dans cet ordre : JOSAN_V10_DOK_PHASE=entzug (profil chefin),"
        + " puis =pruefen (profil material), puis =rueckgabe (profil chefin) ;"
        + " ou =zyklus (profil chefin seul) pour retirer et rendre le droit dans un seul lauf.");
      return;
    }
    if (PHASE === "entzug") { await entzug(page, o); return; }
    if (PHASE === "pruefen") { await pruefen(page, o); return; }
    if (PHASE === "rueckgabe") { await rueckgabe(page, o); return; }
    // zyklus : les deux moitiés de la chefin, dans le même lauf.
    const ok = await entzug(page, o);
    if (!ok) {
      o.ok(false, "le retrait a échoué : la remise n'est pas tentée à l'aveugle (l'état de la matrice est dans les mesures)");
      return;
    }
    await rueckgabe(page, o);
  },
};
