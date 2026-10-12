// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les gestes « frei » du profil
//  master/Administrator (FREIE-GESTEN.md). Six sous-faits :
//    d0                   — Diagnose D0 rejouée ; comptes de test ; Rechte-Matrix.
//    diagnose             — une Diagnose nommée par son contexte (« : fin de
//                           l'acte 1 », « : après Offline/CAS », …).
//    cas                  — deux navigateurs, aucun écrasement silencieux.
//    gate-sweep           — réservé au pupitre (rz-master-gate-sweep).
//    monat-wieder-oeffnen — le mois clos rouvert par le Master puis refermé.
//    anker                — un geste de couverture, lu par ses ancres.
//
//  08.10.2026 (LAUF 3) — L'AIGUILLAGE NE LIT PLUS UNE DATE. Il lisait
//  `g.tag === "2026-09-24"` et rendait « jour 2026-11-26 non couvert » pour
//  les quinze gestes du Drehbuch v3. Il lit maintenant le SOUS-FAIT que le
//  câblage a nommé (`g.params.was`, _vt2609-l3-recours.mjs) ; le contexte du
//  jour (phase, Abschnitt, mois du lauf) voyage avec le geste.
//
//  Rezept "manuell" (REZEPTE.md §8). SEUL bouton jamais touché sur l'écran
//  Diagnose : « ↻ neu prüfen » — aucun des leviers dangereux (Werksreset,
//  Demo, Dashboards zurücksetzen, Backup/Wiederherstellen…) n'est cliqué.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, warten, schreibungenAbwarten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison, assurerAdministrator } from "./_a9-navi.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
// 08.10.2026 (soir) — le corps de « monat-wieder-oeffnen » : le mois de la
// campagne se LIT dans le contexte du geste, son libelle et son motif de
// recherche se DERIVENT de ce mois, et la recherche du mois est celle du Lohn.
import { monatLabel, monatMuster } from "./_vt2609-l3-recours.mjs";
import { monatSuchenNachLabel, monatFehlschlagSatz } from "../lohn-monat-suchen.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

async function anfangMaster(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session master connectée${maison.ok ? "" : " — " + maison.grund}`);
  if (!maison.ok) return false;
  const admin = await assurerAdministrator(page, o);
  o.ok(admin, "Administrator actif (groupe PROTOKOLL visible)");
  return admin;
}

/** 11.09 (F3) — LE PREMIER GESTE TOMBAIT SUR UNE NAVIGATION EN COURS.
 *  « Execution context was destroyed » (BEFUNDE n°31) : l'evaluate d'ouverture
 *  courait pendant que la page changeait de document, et les DEUX gestes
 *  suivants héritaient d'un menu à moitié rendu (« entree absente du groupe »).
 *  On attend donc, avant chaque geste, que la barre latérale soit là ET
 *  qu'aucune écriture ne soit en vol ; et on rejoue une fois un geste mort de
 *  cette cause, après un retour propre à la maison. */
async function stabil(page, o, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    try {
      const pret = await page.evaluate(() => !!document.querySelector(".side-nav")
        && [...document.querySelectorAll(".side-grp-h")].length > 0);
      if (pret) { await warten(400); return true; }
    } catch { /* contexte détruit : la page navigue, on repasse */ }
    await warten(500);
  }
  return false;
}
async function zurueckNachHause(page, o) {
  try { await schreibungenAbwarten(page); } catch { /* rien en vol */ }
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await warten(1200);
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return false;
  await assurerAdministrator(page, o);
  return stabil(page, o);
}

/** naviZu, mais qui ne prend pas un menu à moitié rendu pour une entrée
 *  manquante : en cas d'échec, retour propre à la maison et un seul rejeu. */
async function naviZuGeduldig(page, o, gruppe, eintrag) {
  let nav = await naviZu(page, o, gruppe, eintrag);
  if (nav.ok) return nav;
  const premier = nav.grund;
  if (!(await zurueckNachHause(page, o))) return { ok: false, grund: `${premier} (et retour à la maison impossible)` };
  nav = await naviZu(page, o, gruppe, eintrag);
  return nav.ok ? nav : { ok: false, grund: `${nav.grund} (deux essais ; premier : ${premier})` };
}

async function klickTxt(page, txt) {
  return page.evaluate((txt) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt);
}

/** L'écran « System-Health / Diagnose » (SYSTEM > System-Health), rejoué par
 *  « ↻ neu prüfen » — jamais un autre bouton de cet écran (Werksreset, Demo,
 *  Backup, Dashboards zurücksetzen sont tous des actes destructeurs ou
 *  globaux, hors du périmètre d'une sonde). */
async function diagnoseLire(page, o) {
  const nav = await naviZuGeduldig(page, o, "SYSTEM", "System-Health");
  if (!nav.ok) return { ok: false, grund: `écran System-Health inatteignable — ${nav.grund}` };
  await warten(1200);
  const rejoue = await klickTxt(page, "neu prüfen");
  await warten(1500);
  const t = norm(await texte(page));
  const idxGesamt = t.search(/System-Health\s*\/\s*Diagnose/i);
  const gesamtExtrait = idxGesamt >= 0 ? t.slice(idxGesamt, idxGesamt + 260) : null;
  const idxAuto = t.search(/AUTOMATISCHE PR[ÜU]FUNGEN/i);
  const autoExtrait = idxAuto >= 0 ? t.slice(idxAuto, idxAuto + 900) : null;
  // La Sentinelle (constats, dont lohn_cent) et l'Intégrité des fichiers
  // (références mortes) vivent PLUS BAS, dans <SystemLupe> — un texte à part,
  // rendu APRÈS le plan d'auto-réparation (diagnose/components/SystemLupe.jsx).
  // Le mot brut « lohn_cent » n'apparaît JAMAIS à l'écran : la carte porte son
  // libellé traduit (KONSTAT_WORT) ou, sans écart, un état propre — c'est le
  // TITRE de la section qu'on cherche, jamais la clé technique.
  const idxSentinelle = t.search(/SENTINELLE\s*[—-]\s*KONSTATE/i);
  const sentinelleExtrait = idxSentinelle >= 0 ? t.slice(idxSentinelle, idxSentinelle + 500) : null;
  const idxIntegrite = t.search(/DATEI-INTEGRIT[ÄA]T/i);
  const integriteExtrait = idxIntegrite >= 0 ? t.slice(idxIntegrite, idxIntegrite + 500) : null;
  await page.screenshot({ path: "v10-rz-frei-master-diagnose.jpeg" });
  return {
    ok: rejoue && !!gesamtExtrait && !!sentinelleExtrait,
    rejoue, gesamt: gesamtExtrait, onze_controles: autoExtrait,
    sentinelle_konstate: sentinelleExtrait, datei_integritaet: integriteExtrait,
    contient_fehler_bugs: /FEHLER & BUGS/i.test(t),
    contient_speicher: /Supabase-Speicher/i.test(t),
    contient_synchro: /Synchronisation/i.test(t),
  };
}

/** Le contexte d'une Diagnose se LIT DANS LA PHRASE, jamais dans une table de
 *  dates. « Diagnose : après Offline/CAS (synchro) » porte son contexte après
 *  son deux-points : c'est le seul endroit où il est juste, parce qu'il suit
 *  le cahier quand le cahier change. À défaut, la phase du jour, qui vient du
 *  sol. */
const diagnoseEtikett = (g) => {
  const m = String(g.text || "").match(/^Diagnose\s*:\s*(.+)$/);
  if (m) return m[1].trim();
  const ph = (g.params || {}).phase;
  return ph ? `acte ${ph.id} — ${ph.name}` : "sans contexte nommé";
};

async function gesteDiagnoseSimple(page, o, g) {
  const contexte = diagnoseEtikett(g);
  const lu = await diagnoseLire(page, o);
  return gesteErgebnis(o, g, lu.ok ? "PASS" : "FAIL", { ...lu, kontext: contexte },
    lu.ok ? "" : (lu.grund || `l'écran Diagnose ne relit pas son état après « neu prüfen » (${contexte})`));
}

// ============================================================
//  08.10.2026 (LAUF 3, soir) — SOUS-FAIT « monat-wieder-oeffnen ».
//
//  LA PHRASE : « Le mois de novembre est ROUVERT avec motif par le Master, puis
//  refermé — le seul chemin qui rouvre un mois clos ; Diagnose avant
//  Lohnabschluss (lohn_cent) ». Quatre faits, et l'ordre compte.
//
//  LE MOIS NE S'ÉCRIT PAS, IL SE LIT. « novembre » est le PREMIER mois de la
//  fenêtre du lauf (`periode.monate[0]`, par le contexte du geste) — et non le
//  mois du jour où le geste tombe : le 06.12 est déjà dans le second. Un corps
//  qui chercherait « November 2026 » à l'écran serait juste par hasard, et faux
//  au lauf suivant.
//
//  LU AVANT D'ÉCRIRE (MonatsAbschluss.jsx). Deux portes, et une seule rouvre :
//    · `oeffnen` (l.220) — « Monat wieder öffnen », un `linkbtn` qui ouvre un
//      champ de motif OBLIGATOIRE (le `textarea` sous « Warum wird der Monat
//      wieder geöffnet? », l.428 : « Öffnen » reste éteint tant qu'il est vide),
//      puis une `frage` marquée `gefahr`. C'est LE seul chemin — le panneau de
//      la Statistik rend la même porte mais en mode `nurZustand` (App.jsx
//      l.12225), sans la clôture ; on va donc là où les DEUX gestes vivent.
//    · `schliessen` (l.172) — « Monat schließen », une `frage` `gefahr` avec le
//      mot SCHLIESSEN À TAPER, parce que l'acte emporte le mois ENTIER de tous
//      les hommes.
//
//  CE CORPS REFUSE D'ÉCRIRE SI L'ÉTAT VOULU EST DÉJÀ LÀ, dans les deux sens :
//  un mois OUVERT ne se rouvre pas (il n'y a rien à rouvrir, et la porte
//  n'existe pas), et il ne se FERME pas non plus pour fabriquer de quoi le
//  rouvrir — fermer un mois de paie fige un instantané et verrouille les
//  heures, les taux et les suppléments de quinze hommes. Un BLOCKED qui dit
//  « le mois n'était pas fermé » vaut mieux qu'une sonde qui ferme la paie pour
//  avoir son PASS ([[un-pass-qui-commente-le-desastre]]).
//
//  ET LA DIAGNOSE PASSE AVANT, pas après : la phrase dit « Diagnose avant
//  Lohnabschluss ». On la lit d'abord, et son résultat voyage dans le verdict.
// ============================================================
async function gesteMonatWiederOeffnen(page, o, g) {
  const p = g.params || {};
  const lu = {};

  // ① LA DIAGNOSE, AVANT. `lohn_cent` est un constat de la Sentinelle, et son
  // mot brut n'apparaît JAMAIS à l'écran (la carte porte son libellé traduit) :
  // c'est le TITRE de la section qu'on lit, jamais la clé technique.
  lu.diagnose = await diagnoseLire(page, o);
  if (!lu.diagnose.ok) {
    return gesteErgebnis(o, g, "BLOCKED", lu,
      `la phrase exige « Diagnose avant Lohnabschluss » et l'écran System-Health ne relit pas son état : ${lu.diagnose.grund || "la Sentinelle ou le bilan manquent"}. Aucun mois n'a été touché — on ne rouvre pas la paie sans avoir regardé la maison d'abord`);
  }

  // ② LE MOIS DE LA CAMPAGNE, LU DANS LE CONTEXTE DU GESTE.
  if (!p.monat) {
    return gesteErgebnis(o, g, "BLOCKED", lu,
      "le geste ne porte pas les mois du lauf (periode.monate du sol) : le câblage ne les a pas posés, et cette recette n'en invente aucun. Le mois ne se déduit pas du mois du jour — le septième jour du lauf précédent était le dernier de son mois, celui-ci est déjà dans le second");
  }
  lu.monat = { ym: p.monat, label: p.monatLabel || monatLabel(p.monat),
    quelle: "periode.monate[0] du sol, par le contexte du geste" };

  const nav = await naviZuGeduldig(page, o, "VERWALTUNG", "Lohn (automatisch)");
  lu.navi = nav;
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", lu, `écran « Lohn (automatisch) » hors d'atteinte : ${nav.grund || nav.aktiv}`);
  await warten(1800);
  // 09.10.2026, audit 4 du LAUF 3 : « Lohn-Monat » est AUSSI une entrée du
  // menu (VERWALTUNG > Lohn-Monat, NAVG `lohnmonat`, l'ancien écran), et le
  // menu précède le contenu dans le document : `klickTxt` y tombait, à
  // longueur égale, et quittait LohnBereich, le seul écran qui monte le
  // panneau MONATSABSCHLUSS avec sa clôture. On vise le segment DANS la barre
  // du Lohn (`.lohn-bar .seg2`, LohnBereich.jsx).
  lu.segment = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".lohn-bar .seg2 button")].find((x) => n(x.innerText) === "Lohn-Monat");
    if (!b) return { ok: false, gesehen: [...document.querySelectorAll(".lohn-bar .seg2 button")].map((x) => n(x.innerText)) };
    b.click(); return { ok: true };
  });
  if (!lu.segment.ok) return gesteErgebnis(o, g, "BLOCKED", lu, `segment « Lohn-Monat » absent de la barre du Lohn (vu : ${JSON.stringify(lu.segment.gesehen)})`);
  await warten(1200);
  const trouve = await monatSuchenNachLabel(page, { ...o, attendre: (ms) => warten(ms) }, monatMuster(p.monat));
  lu.mois_trouve = trouve;
  if (!trouve.trouve) return gesteErgebnis(o, g, "BLOCKED", lu, monatFehlschlagSatz(lu.monat.label, trouve));
  await warten(1500);

  /** L'état du panneau MONATSABSCHLUSS, par ses ancres : sa pastille, et
   *  LAQUELLE de ses deux portes est offerte. On ne déduit pas l'état d'un mot
   *  trouvé dans la page entière ([[quatre-pieges-de-lecture-dun-ecran]]). */
  const panneau = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = [...document.querySelectorAll(".sec-t")].find((x) => /MONATSABSCHLUSS/i.test(x.innerText || ""));
    if (!t) return null;
    const sec = t.closest(".sec");
    const chip = n((t.parentElement.querySelector(".wchip") || {}).innerText);
    const bouton = (motif) => [...sec.querySelectorAll("button, .linkbtn")]
      .find((b) => new RegExp(motif, "i").test(n(b.innerText)));
    return { titre: n(t.innerText), chip,
      geschlossen: /geschlossen/i.test(chip),
      porte_oeffnen: !!bouton("wieder öffnen"),
      porte_schliessen: !!bouton("Monat schließen|Trotzdem schließen"),
      texte: n(sec.innerText).slice(0, 900) };
  });
  /** Un bouton du panneau, nommé par son texte — jamais le premier bouton de
   *  la page ([[clic-sur-l-emballage]]). */
  const panneauKnopf = (motif, exact = false) => page.evaluate(({ motif, exact }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const t = [...document.querySelectorAll(".sec-t")].find((x) => /MONATSABSCHLUSS/i.test(x.innerText || ""));
    if (!t) return { ok: false, grund: "panneau MONATSABSCHLUSS absent" };
    const re = new RegExp(exact ? `^${motif}$` : motif, "i");
    const b = [...t.closest(".sec").querySelectorAll("button, .linkbtn")].find((x) => re.test(n(x.innerText)));
    if (!b) return { ok: false, grund: `aucun bouton « ${motif} » dans le panneau` };
    if (b.disabled) return { ok: false, aus: true, grund: `le bouton « ${motif} » est éteint` };
    b.scrollIntoView({ block: "center" }); b.click();
    return { ok: true };
  }, { motif, exact });
  /** La boîte de question de la maison, son texte puis sa confirmation. */
  const frageTexte = () => page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .modal");
    return b ? n(b.innerText).slice(0, 600) : null;
  });
  const frageJa = () => page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim")
      || document.querySelector(".modal-bg .modal .m-actions .btn-prim");
    if (!b || b.disabled) return false; b.click(); return true;
  });

  lu.avant = await panneau();
  if (!lu.avant) return gesteErgebnis(o, g, "BLOCKED", lu, `le panneau « MONATSABSCHLUSS » n'est pas rendu sur l'écran Lohn-Monat de ${lu.monat.label} : le mois a été trouvé, mais son état ne se lit pas`);

  // ON NE FERME PAS LA PAIE POUR AVOIR DE QUOI LA ROUVRIR.
  if (!lu.avant.geschlossen) {
    return gesteErgebnis(o, g, "BLOCKED", lu,
      `le mois ${lu.monat.label} n'est PAS clos (pastille lue : « ${lu.avant.chip || "aucune"} »${lu.avant.porte_schliessen ? ", et l'écran offre bien « Monat schließen »" : ""}) : il n'y a donc rien à rouvrir, et cette sonde ne le ferme pas pour s'en fabriquer la matière. Fermer un mois de paie fige un instantané et verrouille les heures, les taux et les suppléments des quinze hommes ; c'est le geste du sous-fait « monatsabschluss » du Lohn, qui le joue avec sa propre prudence. Le seul chemin qui ROUVRE un mois clos a donc été lu et non joué, faute d'un mois clos`);
  }
  if (!lu.avant.porte_oeffnen) {
    return gesteErgebnis(o, g, "BLOCKED", lu,
      `le mois ${lu.monat.label} est clos et le panneau n'offre AUCUNE porte « Monat wieder öffnen » à ce profil. C'est le défaut exact que S79 a corrigé le 05.09 (un mois fermé sans photo n'avait plus de sortie) : la porte doit exister pour qui a le droit d'écrire sur « abschluss », et le Master l'a. Rien n'a été posé`);
  }

  // ③ LA RÉOUVERTURE, AVEC SON MOTIF OBLIGATOIRE.
  const MOTIF = `VT2609 — réouverture d'essai par le Master (geste libre du cahier, ${g.tag}), refermée aussitôt`;
  lu.oeffnen_clic = await panneauKnopf("wieder öffnen");
  if (!lu.oeffnen_clic.ok) return gesteErgebnis(o, g, "BLOCKED", lu, lu.oeffnen_clic.grund);
  await warten(900);
  // Le champ de motif est DANS le panneau, pas dans une boîte.
  lu.motif_pose = await page.evaluate((m) => {
    const t = [...document.querySelectorAll(".sec-t")].find((x) => /MONATSABSCHLUSS/i.test(x.innerText || ""));
    const ta = t && t.closest(".sec").querySelector("textarea.inp");
    if (!ta) return { ok: false, grund: "aucun champ « Warum wird der Monat wieder geöffnet? » dans le panneau après le clic" };
    ta.focus();
    Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(ta, m);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: ta.value };
  }, MOTIF);
  if (!lu.motif_pose.ok) return gesteErgebnis(o, g, "BLOCKED", lu, lu.motif_pose.grund);
  await warten(500);
  // LA GARDE DE L'APP SE RESPECTE : « Öffnen » est éteint tant que le motif est
  // vide. On vérifie qu'il est ALLUMÉ, et on ne le forcerait pas
  // ([[une-garde-se-respecte-elle-ne-se-contourne-pas]]).
  lu.oeffnen_knopf = await panneauKnopf("Öffnen", true);
  if (!lu.oeffnen_knopf.ok) {
    return gesteErgebnis(o, g, "BLOCKED", lu,
      `${lu.oeffnen_knopf.grund} alors que le motif vient d'être posé et relu (« ${String(lu.motif_pose.gelesen || "").slice(0, 60)}… ») : la garde du motif obligatoire n'a pas vu la frappe. Une garde se respecte, elle ne se contourne pas — rien n'a été rouvert`);
  }
  await warten(900);
  lu.frage_oeffnen = await frageTexte();
  lu.oeffnen_confirme = await frageJa();
  await warten(2400);
  try { await schreibungenAbwarten(page); } catch { /* rien en vol */ }

  // ET ON RELIT CE QU'ON A POSÉ : la pastille du panneau doit avoir CHANGÉ.
  lu.apres_oeffnen = await panneau();
  const rouvert = !!(lu.apres_oeffnen && !lu.apres_oeffnen.geschlossen);
  if (!rouvert) {
    return gesteErgebnis(o, g, "FAIL", lu,
      `la réouverture a été menée jusqu'au bout (motif posé, bouton allumé, question ${lu.oeffnen_confirme ? "acceptée" : "NON confirmée"}) et le panneau de ${lu.monat.label} se relit encore « ${(lu.apres_oeffnen || {}).chip || "illisible"} » : le mois n'est PAS rouvert. Un acte dont on ne relit pas l'effet n'est pas un acte posé`);
  }

  // ④ ET ON REFERME, parce que la phrase le dit et parce qu'une sonde rend le
  // monde comme elle l'a trouvé. Le mot SCHLIESSEN se TAPE : c'est la garde de
  // l'app pour un acte qui emporte le mois entier de tous les hommes.
  lu.schliessen_clic = await panneauKnopf("Monat schließen|Trotzdem schließen");
  if (!lu.schliessen_clic.ok) {
    return gesteErgebnis(o, g, "FAIL", lu,
      `${lu.monat.label} a bien été ROUVERT, et le panneau n'offre plus de porte pour le refermer : ${lu.schliessen_clic.grund}. LE MONDE RESTE AVEC UN MOIS DE PAIE OUVERT, et la sonde le DIT au lieu de le taire — c'est la seule chose utile qu'elle puisse faire ici. Le Lohn-Monat est l'écran qui reprend ce geste`);
  }
  await warten(900);
  lu.frage_schliessen = await frageTexte();
  lu.wort_getippt = await page.evaluate(() => {
    const box = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .modal");
    const inp = box && box.querySelector("input");
    if (!inp) return { ok: false, grund: "la question de clôture n'offre aucun champ pour le mot à taper" };
    inp.focus();
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(inp, "SCHLIESSEN");
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  });
  await warten(600);
  lu.schliessen_confirme = await frageJa();
  await warten(2600);
  try { await schreibungenAbwarten(page); } catch { /* rien en vol */ }
  lu.apres_schliessen = await panneau();
  const referme = !!(lu.apres_schliessen && lu.apres_schliessen.geschlossen);

  if (referme) {
    return gesteErgebnis(o, g, "PASS", lu,
      `${lu.monat.label} (periode.monate[0] du sol) a été ROUVERT par le Master avec son motif obligatoire — le seul chemin de l'app, MonatsAbschluss#oeffnen — puis REFERMÉ avec le mot SCHLIESSEN tapé, et les DEUX états sont relus sur la pastille du panneau. La Diagnose a été lue AVANT, comme la phrase l'exige. Le mois est rendu dans l'état où il a été trouvé`);
  }
  return gesteErgebnis(o, g, "FAIL", lu,
    `${lu.monat.label} a été rouvert et ne se referme pas : pastille relue « ${(lu.apres_schliessen || {}).chip || "illisible"} », mot tapé=${lu.wort_getippt.ok}, question confirmée=${lu.schliessen_confirme}. LE MONDE RESTE AVEC UN MOIS DE PAIE OUVERT, et la sonde le DIT au lieu de le taire`);
}

// ---------- sous-fait « d0 » : Diagnose D0 + comptes de test + Rechte-Matrix ----------
async function gesteD0(page, o, g) {
  const diag = await diagnoseLire(page, o);

  const nav = await naviZuGeduldig(page, o, "VERWALTUNG", "Stammdaten");
  let comptes = { ok: false };
  let mMitarbeiter = null, aSchreibrechte = false;
  if (nav.ok) {
    await warten(1200);
    // 09.10.2026, audit 4 : le compte se lit dans le titre de LA section des
    // Mitarbeiter (ancre `stammdaten.mitarbeiter`, App.jsx), pas dans le
    // premier « MITARBEITER (n) » de la page ; la matrice se lit par son ancre
    // `stammdaten.schreibrechte`, pas par un mot qu'un commentaire d'écran
    // peut porter ailleurs.
    const lus = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ma = document.querySelector('[data-anker="stammdaten.mitarbeiter"] .sec-t');
      return { maTitel: ma ? n(ma.innerText) : null, schreibrechte: !!document.querySelector('[data-anker="stammdaten.schreibrechte"]') };
    });
    mMitarbeiter = lus.maTitel ? lus.maTitel.match(/\((\d+)\)/) : null;
    aSchreibrechte = lus.schreibrechte;
    await page.screenshot({ path: "v10-rz-frei-master-stammdaten.jpeg" });
  } else comptes.motif = `écran Stammdaten inatteignable — ${nav.grund}`;

  // Les 14 comptes Disposition (profils de rôle) : la table s'est déplacée
  // sous « Mein Konto » > « TEAM & ROLLEN » (Stammdaten n'affiche plus qu'un
  // renvoi) — vérifié au code ET à l'écran. Colonnes E-Mail/Rolle/Statut
  // seulement : AUCUN mot de passe ni PIN n'est lu ni conservé (interdit §4.3).
  const navK = await naviZuGeduldig(page, o, "TEAM", "Mein Konto");
  let equipe = { ok: false };
  if (navK.ok) {
    await warten(1200);
    const tK = norm(await texte(page));
    const aTeamRollen = /TEAM\s*&\s*ROLLEN/i.test(tK);
    const nbLignes = aTeamRollen ? await page.evaluate(() => {
      const h = [...document.querySelectorAll(".sec-t")].find((e) => /TEAM\s*&\s*ROLLEN/i.test(e.innerText || ""));
      const sec = h ? h.closest("section") : null;
      return sec ? sec.querySelectorAll("table.tbl tbody tr").length : null;
    }) : null;
    await page.screenshot({ path: "v10-rz-frei-master-team-rollen.jpeg" });
    equipe = { ok: aTeamRollen && nbLignes != null && nbLignes >= 13, team_rollen_visible: aTeamRollen, lignes_comptes: nbLignes };
  } else equipe.motif = `écran Mein Konto inatteignable — ${navK.grund}`;

  comptes = {
    ok: !!mMitarbeiter && Number(mMitarbeiter[1]) === 15 && aSchreibrechte && equipe.ok,
    mitarbeiter_lus: mMitarbeiter ? Number(mMitarbeiter[1]) : null,
    rechte_matrice_visible: aSchreibrechte, equipe_dispo: equipe,
  };

  const ok = diag.ok && comptes.ok;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { diagnose_d0: diag, comptes_et_matrice: comptes },
    ok ? "" : (!diag.ok ? "Diagnose D0 ne se relit pas" : `comptes/matrice : ${JSON.stringify(comptes).slice(0, 200)}`));
}

// ---------- sous-fait « cas » : deux navigateurs, un seul écrivain gagne ----------
async function selectDansLabel(page, marqueLabel, valeurOuTexte) {
  return page.evaluate(({ marqueLabel, valeurOuTexte }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const labels = [...document.querySelectorAll("label")].filter((l) => n(l.innerText).includes(n(marqueLabel)));
    for (const lab of labels) {
      const sel = lab.querySelector("select");
      if (!sel) continue;
      const opt = [...sel.options].find((o) => n(o.text).includes(n(valeurOuTexte)) || o.value === valeurOuTexte);
      if (!opt) continue;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    return false;
  }, { marqueLabel, valeurOuTexte });
}
async function feldTxt(page, marque, wert) {
  return page.evaluate(({ marque, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll("input, textarea")].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert });
}
// 09.10.2026, audit 4 du LAUF 3 : la carte se cherche par son ancre
// (`projekte.projekt`, ProjekteBereich.jsx) et par son TITRE, pas par tout
// son texte (une autre carte peut citer la Baustelle) ; et l'on ne rend vrai
// que si le détail OUVERT porte bien ce nom (`projekte.titel`) : écrire dans
// le Soll d'un autre Projekt serait le défaut du TÜV du J0.
async function projektOuvrirParNom(page, nomPartiel) {
  const clic = await page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll('[data-anker="projekte.projekt"]')];
    const el = items.find((e) => n((e.querySelector(".kf-item-t") || {}).innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
  if (!clic) return false;
  for (let i = 0; i < 10; i++) {
    await warten(400);
    const titre = await page.evaluate(() => { const t = document.querySelector('[data-anker="projekte.titel"]'); return t ? t.innerText : null; });
    if (titre != null) return String(titre).includes(nomPartiel);
  }
  return false;
}
async function neuesProjektAnlegen(page, nom, kunde, anr) {
  const ouvert = await klickTxt(page, "Neues Projekt");
  if (!ouvert) return false;
  await warten(500);
  await feldTxt(page, "Titel (Maßnahme)", nom);
  await feldTxt(page, "Kunde", kunde);
  await feldTxt(page, "A-Nummern (Komma)", anr);
  const pose = await klickTxt(page, "Anlegen");
  await warten(1200);
  return pose;
}
async function sollPoser(page, code, valeur) {
  return page.evaluate(({ code, valeur }) => {
    // L'en-tête se lit dans la table de CETTE ligne : le détail en porte
    // plusieurs, et un rang compté sur toutes les têtes du document visait
    // une autre colonne. Aucun repli sur la première case : un code absent
    // n'écrit rien.
    const rows = [...document.querySelectorAll("table.tbl tr")];
    const row = rows.find((r) => String((r.querySelector("td.b") || {}).textContent || "").trim() === "Soll (h)");
    if (!row) return false;
    const ths = [...row.closest("table").querySelectorAll("thead th")].map((th) => th.textContent.trim());
    const idx = ths.indexOf(code);
    const inputs = [...row.querySelectorAll("input")];
    const inp = idx > 0 ? inputs[idx - 1] : null;
    if (!inp || inp.disabled) return false;
    inp.scrollIntoView({ block: "center" });
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus(); setter.call(inp, String(valeur));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("blur", { bubbles: true }));
    inp.blur();
    return true;
  }, { code, valeur });
}
/** La valeur du champ « Soll (h) » d'une colonne de code, telle que l'écran
 *  la porte. Sert AVANT l'essai (pour connaître l'origine) et APRÈS (pour
 *  prouver que la remise en état a tenu). */
async function sollLesen(page, code) {
  return page.evaluate((code) => {
    const rows = [...document.querySelectorAll("table.tbl tr")];
    const row = rows.find((r) => String((r.querySelector("td.b") || {}).textContent || "").trim() === "Soll (h)");
    const ths = row ? [...row.closest("table").querySelectorAll("thead th")].map((th) => th.textContent.trim()) : [];
    const idx = ths.indexOf(code);
    const inputs = row ? [...row.querySelectorAll("input")] : [];
    const inp = idx > 0 ? inputs[idx - 1] : null;
    return inp ? inp.value : null;
  }, code);
}
async function toastLire(page) {
  return page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((e) => e.innerText).join(" | ") || null);
}

async function gesteCAS(page, o, g) {
  // Une ressource PARTAGÉE, hors du périmètre des sept Baustellen de la
  // campagne (jamais touchée par les gestes projektmanager/gf déjà joués) :
  // VT2609-B02 Mannheim, son Projekt (module Projekte, PROJEKTMANAGEMENT).
  // Chaque écriture (`projekteRepository.aendern`) passe par `sSet` — la
  // même porte CAS que le Wochenplan (BEFUNDE.jsonl, défaut n°2) — mais
  // sérialisée seulement PAR PAGE (`sSeriell`, un JS run par onglet) : deux
  // onglets restent deux écrivains indépendants pour le SERVEUR.
  const nav = await naviZuGeduldig(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund}`);
  await warten(1200);
  const t = norm(await texte(page));
  // 11.09 (F3) : on ne CRÉE plus le Projekt s'il manque. Un Projekt fabriqué
  // par une sonde reste dans le monde et fausserait le « Soll des 7 Projekte
  // relu » du profil projektmanager, encore à jouer. Sans Projekt, BLOCKED.
  if (!/VT2609-B02\b/.test(t)) return gesteErgebnis(o, g, "BLOCKED", t.slice(0, 220), "Projekt VT2609-B02 absent de l'écran Projekte : une sonde ne le fabrique pas (le monde ne porte pas de Projekte, et en créer un fausserait le « Soll des 7 Projekte » du projektmanager)");

  // Ouvre le MÊME Projekt dans un SECOND onglet — même profil Chrome, même
  // session (cookies partagés) — jamais un second LANCEUR sur le même
  // dossier de profil (REZEPTE.md §4.5 : un seul navigateur est lancé ici).
  const browser = page.browser();
  const page2 = await browser.newPage();
  await page2.setViewport({ width: 1280, height: 900 });
  // La même horloge de test, posée sur ce second onglet (sessionStorage
  // n'est pas partagé entre onglets : sans cette pose, page2 verrait la
  // vraie date du serveur au lieu du jour du geste).
  // MÊME injection que rz-direkt.mjs (kampagne/rz-direkt.mjs#uhrQuelle) — avec
  // SA garde `__josanUhrFremd` : un appel dont la pile vient du paquet
  // Supabase reçoit l'heure RÉELLE, jamais la fausse. Sans elle (première
  // version de cette sonde, mesurée 11.09), l'onglet B tombait sur le
  // formulaire de connexion — le rafraîchissement de jeton de Supabase,
  // voyant une horloge avancée de plusieurs jours, jugeait la session expirée.
  const offsetMs = await page.evaluate(() => (window.__josanUhr ? window.__josanUhr.offset() : 0));
  await page2.evaluateOnNewDocument((offsetMs) => {
    const RealDate = Date; let offset = Math.round(offsetMs);
    const NL = String.fromCharCode(10);
    const __josanUhrFremd = () => {
      const lim = Error.stackTraceLimit; Error.stackTraceLimit = 8;
      const s = String(new Error().stack || ""); Error.stackTraceLimit = lim;
      const lignes = s.split(NL).slice(1).filter((l) => l.indexOf("__josanUhr") < 0);
      return lignes.length > 0 && lignes[0].indexOf("/assets/supabase-") >= 0;
    };
    const __josanUhrNow = () => RealDate.now() + (__josanUhrFremd() ? 0 : offset);
    function __josanUhrDate(...a) {
      if (!new.target) return new RealDate(__josanUhrNow()).toString();
      return a.length === 0 ? new RealDate(__josanUhrNow()) : new RealDate(...a);
    }
    __josanUhrDate.prototype = RealDate.prototype;
    __josanUhrDate.now = __josanUhrNow;
    __josanUhrDate.parse = RealDate.parse; __josanUhrDate.UTC = RealDate.UTC;
    window.Date = __josanUhrDate;
  }, offsetMs);

  let resultat;
  try {
    await page2.goto(o.base, { waitUntil: "networkidle2" });
    const maison2 = await aufDerMaison(page2, o);
    if (!maison2.ok) { resultat = gesteErgebnis(o, g, "BLOCKED", null, `second onglet — session non atteinte : ${maison2.grund}`); return resultat; }
    await assurerAdministrator(page2, o);
    const nav2 = await naviZu(page2, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    if (!nav2.ok) { resultat = gesteErgebnis(o, g, "BLOCKED", null, `second onglet — écran Projekte inatteignable : ${nav2.grund}`); return resultat; }
    await warten(1200);
    const ouvert2 = await projektOuvrirParNom(page2, "VT2609-B02");
    if (!ouvert2) { resultat = gesteErgebnis(o, g, "BLOCKED", null, "second onglet — Projekt VT2609-B02 non ouvrable"); return resultat; }
    await warten(1000);

    // L'onglet A ouvre le MÊME Projekt APRÈS B (donc sur une version au moins
    // aussi fraîche), écrit et enregistre : c'est lui, la référence.
    const ouvert1 = await projektOuvrirParNom(page, "VT2609-B02");
    if (!ouvert1) { resultat = gesteErgebnis(o, g, "BLOCKED", null, "premier onglet — Projekt VT2609-B02 non ouvrable"); return resultat; }
    await warten(1000);
    // 11.09 (F3) : la valeur d'ORIGINE est lue AVANT d'écrire, et remise
    // APRÈS la mesure. Une sonde qui laisse 111 dans le Soll d'un Projekt
    // abîme la lecture du projektmanager (« Soll des 7 Projekte relu ») pour
    // prouver un mécanisme qui n'a rien à voir avec ce chiffre.
    const origine = await sollLesen(page, "150");
    const valeurA = origine === "111" ? "112" : "111";
    const poseA = await sollPoser(page, "150", valeurA);
    await warten(1800);
    const toastA = await toastLire(page);

    // L'onglet B, resté sur sa PROPRE ouverture (jamais rechargée depuis),
    // écrit maintenant sur une version qu'il croit fraîche mais qui ne l'est
    // plus — c'est LUI qui doit essuyer le refus, jamais un écrasement muet.
    const valeurB = valeurA === "111" ? "222" : "223";
    const poseB = await sollPoser(page2, "150", valeurB);
    await warten(1800);
    const toastB = await toastLire(page2);

    // Preuve, SANS RECHARGER l'onglet A : la valeur qu'IL a posée tient
    // toujours — ni B, ni le serveur, ne l'ont effacée en silence.
    const soll150ApresA = await sollLesen(page, "150");

    await page.screenshot({ path: "v10-rz-frei-master-cas-a.jpeg" });
    await page2.screenshot({ path: "v10-rz-frei-master-cas-b.jpeg" });

    // REMISE EN PLACE (F3) : la valeur d'origine est réécrite depuis l'onglet
    // A, puis relue après un rechargement complet. Le monde ressort du geste
    // tel qu'il y est entré.
    let remise = null;
    try {
      await sollPoser(page, "150", origine == null ? "" : origine);
      await warten(2000);
      await schreibungenAbwarten(page);
      await page.reload({ waitUntil: "networkidle2" });
      await warten(1500);
      await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
      await warten(1200);
      await projektOuvrirParNom(page, "VT2609-B02");
      await warten(1200);
      const relu = await sollLesen(page, "150");
      remise = { origine, relu_apres_reload: relu, rendu: relu === (origine == null ? "" : origine) || (!relu && !origine) };
    } catch (e) { remise = { origine, erreur: String((e && e.message) || e).slice(0, 160) }; }

    const collisionB = /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps|changed in the meantime/i.test(toastB || "");
    const aTient = soll150ApresA === valeurA;
    const casProuve = poseA && poseB && aTient && (collisionB || soll150ApresA !== valeurB);
    // REZEPTE.md §8.4 : la phrase nomme CINQ surfaces (Plan, Material, Fuel,
    // Kosten, Unterkunft). Aucune ne peut recevoir l'écriture d'essai que
    // réclame une collision sans détruire un fait que le sol porte et que
    // l'oracle compte (§7.10). Le mécanisme est donc prouvé là où il ne coûte
    // rien (Projekte, hors du sol et hors de l'oracle, valeur remise), et le
    // geste reste BLOCKED : quatre cinquièmes de ce qu'il nomme ne sont pas
    // joués. Le pupitre tranche.
    resultat = gesteErgebnis(o, g, "BLOCKED", {
      surface_mesuree: "Projekte · VT2609-B02 Mannheim · Soll (h) du code 150 (hors du sol du monde et hors de l'oracle)",
      pose_A: { valeur: valeurA, toast: toastA },
      pose_B: { valeur: valeurB, toast: toastB, collision_lue: collisionB },
      soll_150_relu_cote_A_sans_reload: soll150ApresA,
      valeur_A_tient: aTient,
      cas_prouve_sur_cette_surface: casProuve,
      remise_en_etat: remise,
    }, `le mécanisme CAS est ${casProuve ? "PROUVÉ" : "NON prouvé"} sur une surface neutre (Projekte), mais la phrase nomme cinq surfaces (Plan, Material, Fuel, Kosten, Unterkunft) : chacune porte des faits que le sol compte, et l'écriture d'essai qu'exige une collision les détruirait (REZEPTE §7.10). Quatre cinquièmes du geste restent donc injoués : pas de PASS (§8.4). Le pupitre tranche.`);
  } finally {
    try { await page2.close(); } catch { /* déjà fermé */ }
  }
  return resultat;
}

// ---------- sous-fait « gate-sweep » : le banc des portes, réservé au pupitre ----------
async function gesteGateSweep(page, o, g) {
  // 11.09 (F3) : ce geste est RÉSERVÉ AU PUPITRE, qui le joue en dernier avec
  // rz-master-gate-sweep. Rien n'est touché ici, pas même la Diagnose.
  return gesteErgebnis(o, g, "BLOCKED", null, "réservé au pupitre (dernier chantier) : joué avec rz-master-gate-sweep, non touché ici");
   
  // Deux gestes de CETTE ligne sont des opérations de BANC, jamais jouables
  // à l'écran (aucun composant ne porte « 604 portes », « 191 pages » ni un
  // manifeste VT2609 — recherché dans tout src/, seul le générateur du
  // Drehbuch les nomme) : Gate Sweep des 604 portes, registre de couverture
  // des 191 pages. On ne cherche même pas à les jouer (consigne explicite).
  const diag = await diagnoseLire(page, o);
  const ok = false; // « tout ou rien » (REZEPTE §8.4) : deux volets sur cinq sont hors d'écran.
  return gesteErgebnis(o, g, "BLOCKED", { diagnose_zero_residu: diag },
    "Gate Sweep des 604 portes et registre de couverture des 191 pages sont des opérations de banc (FREIE-GESTEN.md, KAMPAGNE.md §7.5) : aucun composant ne les porte, jamais un geste à l'écran — non tentés. Le nettoyage par le manifeste VT2609 et la « feuille de validation (Annexe B) » relèvent du même bilan de fin de campagne, hors écran. Seule la Diagnose « zéro résidu » a été rejouée (« lu »), mais le geste nomme cinq faits : quatre restent hors de portée d'une sonde d'écran, ce n'est donc pas un PASS.");
}

export const probe = {
  nom: "rz-frei-master",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil master/Administrator (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    page.on("pageerror", (e) => console.log("SONDE-DIAG pageerror:", String(e && e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") console.log("SONDE-DIAG console.error:", m.text().slice(0, 300)); });
    if (!(await anfangMaster(page, o))) return;
    const einGeste = async (g) => {
      const p = g.params || {};
      await uhrSetzen(page, berlin(g.tag, p.stunde || "07:00"));
      if (p.was === "d0") return gesteD0(page, o, g);
      if (p.was === "diagnose") return gesteDiagnoseSimple(page, o, g);
      if (p.was === "cas") return gesteCAS(page, o, g);
      if (p.was === "gate-sweep") return gesteGateSweep(page, o, g);
      if (p.was === "anker") return gesteSpielen(page, o, g, { stunde: p.stunde || "07:00" });
      if (p.was === "monat-wieder-oeffnen") return gesteMonatWiederOeffnen(page, o, g);
      return sousFaitInconnu(o, g, "rz-frei-master");
    };
    for (const g of gestenLesen()) {
      // Le sous-fait réservé au pupitre ne touche à rien, pas même à la page :
      // pas de stabilisation, pas d'horloge, pas de navigation.
      if ((g.params || {}).was === "gate-sweep") { await gesteGateSweep(page, o, g); continue; }
      try {
        await stabil(page, o);
        await einGeste(g);
      } catch (e) {
        const msg = String((e && e.message) || e);
        // Une navigation en cours n'est pas un verdict : retour à la maison, un seul rejeu.
        if (/Execution context was destroyed|Target closed|detached Frame/i.test(msg)) {
          try {
            const revenu = await zurueckNachHause(page, o);
            if (revenu) { await einGeste(g); continue; }
            gesteErgebnis(o, g, "BLOCKED", null, `page perdue pendant le geste (${msg.slice(0, 120)}) et retour à la maison impossible`);
            continue;
          } catch (e2) {
            gesteErgebnis(o, g, "FAIL", null, `${msg.slice(0, 150)} — puis au rejeu : ${String((e2 && e2.message) || e2).slice(0, 150)}`);
            continue;
          }
        }
        gesteErgebnis(o, g, "FAIL", null, msg.slice(0, 300));
      }
    }
  },
};
