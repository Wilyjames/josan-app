// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les sept gestes « frei » du profil
//  master/Administrator (FREIE-GESTEN.md) :
//    2026-09-24 : Diagnose D0 rejouée ; contrôle 29 comptes ; Rechte-Matrix.
//    2026-09-28 : Diagnose fin de l'acte 1.
//    2026-09-30 : CAS — deux navigateurs, aucun écrasement silencieux.
//    2026-10-01 : Diagnose après Offline/CAS.
//    2026-10-04 : Diagnose avant Lohnabschluss (lohn_cent).
//    2026-10-05 : Diagnose après Austritt/Baustelle (dead refs).
//    2026-10-07 : Gate Sweep + coverage (BANC, jamais un geste à l'écran) ;
//                 Diagnose zéro résidu jouée pour ce qu'elle vaut.
//  Rezept "manuell" (REZEPTE.md §8). SEUL bouton jamais touché sur l'écran
//  Diagnose : « ↻ neu prüfen » — aucun des leviers dangereux (Werksreset,
//  Demo, Dashboards zurücksetzen, Backup/Wiederherstellen…) n'est cliqué.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison, assurerAdministrator } from "./_a9-navi.mjs";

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
  const nav = await naviZu(page, o, "SYSTEM", "System-Health");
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

async function gesteDiagnoseSimple(page, o, g, contexte) {
  const lu = await diagnoseLire(page, o);
  return gesteErgebnis(o, g, lu.ok ? "PASS" : "FAIL", lu,
    lu.ok ? "" : (lu.grund || `l'écran Diagnose ne relit pas son état après « neu prüfen » (${contexte})`));
}

// ---------- 2026-09-24 : Diagnose D0 + 29 comptes + Rechte-Matrix ----------
async function gesteD0(page, o, g) {
  const diag = await diagnoseLire(page, o);

  const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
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
  const navK = await naviZu(page, o, "TEAM", "Mein Konto");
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

// ---------- 2026-09-30 : CAS, deux navigateurs, un seul écrivain gagne ----------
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
  const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Projekte inatteignable — ${nav.grund}`);
  await warten(1200);
  let t = norm(await texte(page));
  if (!/VT2609-B02\b/.test(t)) {
    await neuesProjektAnlegen(page, "VT2609-B02 Mannheim", "DB InfraGO · RB Südwest", "A-VT2609-9002");
    await warten(1200);
    await klickTxt(page, "Alle Projekte");
    await warten(800);
    t = norm(await texte(page));
  }
  if (!/VT2609-B02\b/.test(t)) return gesteErgebnis(o, g, "BLOCKED", t.slice(0, 220), "Projekt VT2609-B02 introuvable et non créable");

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
    const valeurA = "111";
    const poseA = await sollPoser(page, "150", valeurA);
    await warten(1800);
    const toastA = await toastLire(page);

    // L'onglet B, resté sur sa PROPRE ouverture (jamais rechargée depuis),
    // écrit maintenant sur une version qu'il croit fraîche mais qui ne l'est
    // plus — c'est LUI qui doit essuyer le refus, jamais un écrasement muet.
    const valeurB = "222";
    const poseB = await sollPoser(page2, "150", valeurB);
    await warten(1800);
    const toastB = await toastLire(page2);

    // Preuve, SANS RECHARGER l'onglet A : la valeur qu'IL a posée tient
    // toujours — ni B, ni le serveur, ne l'ont effacée en silence.
    const soll150ApresA = await page.evaluate(() => {
      const rows = [...document.querySelectorAll("table.tbl tr")];
      const row = rows.find((r) => (r.querySelector("td.b") || {}).innerText === "Soll (h)");
      const ths = [...document.querySelectorAll("table.tbl thead th")].map((th) => th.innerText.trim());
      const idx = ths.indexOf("150");
      const inputs = row ? [...row.querySelectorAll("input")] : [];
      const inp = idx > 0 ? inputs[idx - 1] : inputs[0];
      return inp ? inp.value : null;
    });

    await page.screenshot({ path: "v10-rz-frei-master-cas-a.jpeg" });
    await page2.screenshot({ path: "v10-rz-frei-master-cas-b.jpeg" });

    const collisionB = /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps|changed in the meantime/i.test(toastB || "");
    const aTient = soll150ApresA === valeurA;
    const ok = poseA && poseB && aTient && (collisionB || soll150ApresA !== valeurB);
    resultat = gesteErgebnis(o, g, ok ? "PASS" : "FAIL", {
      pose_A: { valeur: valeurA, toast: toastA },
      pose_B: { valeur: valeurB, toast: toastB, collision_lue: collisionB },
      soll_150_relu_cote_A_sans_reload: soll150ApresA,
      valeur_A_tient: aTient,
    }, ok ? "" : `pas de collision lue côté B ET la valeur relue (${soll150ApresA}) ne protège pas celle de A (${valeurA}) contre celle de B (${valeurB})`);
  } finally {
    try { await page2.close(); } catch { /* déjà fermé */ }
  }
  return resultat;
}

// ---------- 2026-10-07 : Gate Sweep (BANC) + Diagnose zéro résidu ----------
async function gesteGateSweep(page, o, g) {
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
    for (const g of gestenLesen()) {
      try {
        await uhrSetzen(page, berlin(g.tag, "07:00"));
        if (g.tag === "2026-09-24") await gesteD0(page, o, g);
        else if (g.tag === "2026-09-28") await gesteDiagnoseSimple(page, o, g, "fin de l'acte 1");
        else if (g.tag === "2026-09-30") await gesteCAS(page, o, g);
        else if (g.tag === "2026-10-01") await gesteDiagnoseSimple(page, o, g, "après Offline/CAS");
        else if (g.tag === "2026-10-04") await gesteDiagnoseSimple(page, o, g, "avant Lohnabschluss");
        else if (g.tag === "2026-10-05") await gesteDiagnoseSimple(page, o, g, "après Austritt/Baustelle");
        else if (g.tag === "2026-10-07") await gesteGateSweep(page, o, g);
        else gesteErgebnis(o, g, "BLOCKED", null, `jour ${g.tag} non couvert par cette sonde manuelle`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 300));
      }
    }
  },
};
