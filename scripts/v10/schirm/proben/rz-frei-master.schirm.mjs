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
import { sansCorps, sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";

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

// ---------- sous-fait « d0 » : Diagnose D0 + comptes de test + Rechte-Matrix ----------
async function gesteD0(page, o, g) {
  const diag = await diagnoseLire(page, o);

  const nav = await naviZuGeduldig(page, o, "VERWALTUNG", "Stammdaten");
  let comptes = { ok: false };
  let mMitarbeiter = null, aSchreibrechte = false;
  if (nav.ok) {
    await warten(1200);
    const t = norm(await texte(page));
    mMitarbeiter = t.match(/MITARBEITER\s*\((\d+)\)/i);
    aSchreibrechte = /SCHREIBRECHTE/i.test(t);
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
async function projektOuvrirParNom(page, nomPartiel) {
  return page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-item.klickbar")];
    const el = items.find((e) => n(e.innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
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
    const rows = [...document.querySelectorAll("table.tbl tr")];
    const row = rows.find((r) => (r.querySelector("td.b") || {}).innerText === "Soll (h)");
    if (!row) return false;
    const ths = [...document.querySelectorAll("table.tbl thead th")].map((th) => th.innerText.trim());
    const idx = ths.indexOf(code);
    const inputs = [...row.querySelectorAll("input")];
    const inp = idx > 0 ? inputs[idx - 1] : inputs[0];
    if (!inp) return false;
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
    const row = rows.find((r) => (r.querySelector("td.b") || {}).innerText === "Soll (h)");
    const ths = [...document.querySelectorAll("table.tbl thead th")].map((th) => th.innerText.trim());
    const idx = ths.indexOf(code);
    const inputs = row ? [...row.querySelectorAll("input")] : [];
    const inp = idx > 0 ? inputs[idx - 1] : inputs[0];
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
      if (p.was === "monat-wieder-oeffnen") return sansCorps(o, g, "rz-frei-master");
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
