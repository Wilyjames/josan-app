#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · TEAMLEITER · axe L — LA SONDE écran par écran (M2.p-tl-l).
//  Rejouable telle quelle à chaque train :
//
//    node scripts/profils-1111/tl-l-sonde.mjs --etiquette t30 [--passes 5]
//         [--tailles 390x844@4,820x1180@1,1440x900@1] [--ecrans <regex>]
//         [--rtt 250] [--bw 2e6] [--dist <dir>] [--neu-bauen] [--json <fichier>]
//
//  Compte p-rolle-teamleiter@bank.test du monde de banc (welt.mjs), build de
//  PROD local, réseau fermé hors 127.0.0.1 (requêtes étrangères comptées : 0).
//  Par taille et par passage (contexte neuf = cache vide) :
//    ① démarrage à froid  : navigation → écran de connexion calme ;
//    ② connexion          : envoi du formulaire → Lage calme ;
//    ③ chaque écran du menu, à FROID (1re ouverture de la session : chunk et
//       données à charger) puis à CHAUD (2e ouverture, même session) ;
//    ④ démarrage à chaud  : rechargement (session et cache HTTP gardés).
//  Repère en plus pour ①②④ : l'instant où le formulaire (①) ou le menu (②④) est AFFICHÉ.
//  « Utilisable » = du clic à la DERNIÈRE mutation du DOM avant le calme
//  (aucune requête en vol, aucune mutation ni réponse depuis 600 ms).
//  Par écran : ms, requêtes API (nombre, octets, doublons exacts, vagues en
//  cascade), commits React, tâches longues > 50 ms, chunks (brut / gzip), nœuds.
//  Chiffres rendus : MÉDIANE et PIRE des passages.
//  Sortie : JSON court (docs/PROFILS-1111/mesures/tl-l-ecrans-<etiquette>.json)
//  + tableau sur la sortie standard. Code de sortie 0 (c'est un relevé ; les
//  seuils sont jugés par les bancs .rouge qui lisent ce JSON).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bancStarten, appelBilanz, arg, mediane, pire, ohneHash, PASSWORT } from "./tl-l-banc.mjs";

const PASSES = Number(arg("passes", 3));   // avenant 3 de la consigne : 3 passages
const TAILLES = String(arg("tailles", "390x844@4,820x1180@1,1440x900@1")).split(",").map((s) => { const m = /^(\d+)x(\d+)@(\d+)$/.exec(s.trim()); return { breite: +m[1], hoehe: +m[2], cpu: +m[3], telefon: +m[1] < 600, nom: s.trim() }; });
const FILTRE = arg("ecrans") ? new RegExp(arg("ecrans"), "i") : null;
const ETIQUETTE = arg("etiquette", "lauf");
const ROLLE = arg("rolle", "teamleiter");
const KONTO = `p-rolle-${ROLLE}@bank.test`;
const log = (s) => console.error(s);

const b = await bancStarten({ log });
log(`[tl-l] app ${b.APP} · api ${b.API} · tête ${b.kopf.slice(0, 10)} · rtt ${b.netz.rtt} ms · ${b.netz.bw} o/s`);

async function anmelden(page, konto) {
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.waitForTimeout(300);
  await page.fill("input[type=email]", konto);
  await page.fill("input[type=password]", PASSWORT);
  const t0 = await page.evaluate(() => { const t = performance.now(); document.querySelector("form button[type=submit]").click(); return t; });
  await page.waitForSelector("nav.side-nav", { timeout: 120000, state: "attached" });
  return t0;
}

/** Ce qui s'est passé entre deux instants : requêtes, chunks, commits, tâches longues. */
async function fenster(page, vor, i0, s0, t0, bis, ruhig) {
  const nach = await b.zustand(page);
  const api = appelBilanz(b.appels.slice(i0));
  const dateien = b.statik.slice(s0).map((x) => path.basename(x.pfad)).filter((f) => b.chunks.has(f));
  const lt = nach.lt.filter((x) => x.s >= t0 - 1);
  const alle = b.statik.slice(s0);
  return { ms: Math.round(bis - t0), calme: ruhig, req: api.n, octets: api.octets, db_ms: api.db_ms, doublons: api.doublons, cascade: api.cascade, erreurs: api.erreurs, ecrit: api.ecrit,
    doublons_detail: api.doublons_detail, plus_gros: api.plus_gros, commits: nach.commits - vor.commits, lt_n: lt.length, lt_max: Math.max(0, ...lt.map((x) => x.d)), lt_somme: lt.reduce((a, x) => a + x.d, 0),
    fichiers: alle.length, fichiers_octets: alle.reduce((a, x) => a + x.octets, 0), chunks: dateien.map(ohneHash), chunks_brut: dateien.reduce((a, f) => a + b.chunks.get(f).brut, 0), chunks_gzip: dateien.reduce((a, f) => a + b.chunks.get(f).gzip, 0),
    noeuds: nach.knoten, deborde: nach.breit > nach.sicht + 1, form: nach.form, nav: nach.nav };
}

/** Un geste mesuré : clic sur `sel`, puis le calme. */
async function klick(page, sel) {
  const vor = await b.zustand(page); const i0 = b.appels.length; const s0 = b.statik.length;
  const t0 = await page.evaluate((s) => { const el = document.querySelector(s); if (!el) return null; const t = performance.now(); el.click(); return t; }, sel);
  if (t0 == null) return null;
  const r = await b.ruhe(page, { ab: t0 });
  return fenster(page, vor, i0, s0, t0, r.bis, r.ruhig);
}

/**
 * Ouvre la vue `view` par son entrée de menu. Certaines entrées de groupe (Disposition, Kommunikation)
 * atterrissent sur un AUTRE onglet du groupe (celui qui porte du travail) : la vue voulue s'ouvre alors
 * par son onglet (nav.zentrale-glieder) et c'est CE geste qui est mesuré (`via: "onglet"`).
 */
async function ecranOeffnen(page, view) {
  const m = await klick(page, `[data-anker="menue-eintrag-${view}"]`);
  if (!m) return null;
  const pfad = await page.evaluate(() => location.pathname);
  if (pfad === "/" + view || pfad.startsWith("/" + view + "/")) return m;
  const m2 = await klick(page, `nav.zentrale-glieder [data-anker$=".${view}"]`);
  return m2 ? { ...m2, via: "onglet", atterrit: pfad } : { ...m, atterrit: pfad };
}

/** Gestes en plus du menu : volets d'un écran et boutons de l'en-tête. `depuis` = la vue où le geste se fait. */
const PLUS = [
  { id: "durchfuehrung›zeiterfassung", nom: "Durchführung › Zeiterfassung (Ist-Zeiten)", depuis: "durchfuehrung", sel: '[data-anker="df-volet-zeit"]' },
  { id: "abwesenheiten›zeiterfassung", nom: "Abwesenheiten › Zeiterfassung", depuis: "abwesenheiten", sel: '[data-anker="abw-volet-zeit"]' },
  { id: "datencenter›dossiers", nom: "Datencenter › Dossiers", depuis: "datencenter", sel: '[data-anker="datencenter.blick.dossiers"]' },
  { id: "datencenter›zuklaeren", nom: "Datencenter › Zu klären", depuis: "datencenter", sel: '[data-anker="datencenter.blick.situationen"]' },
  { id: "fuel›anfragen", nom: "Kraftstoff › Anfragen", depuis: "fuel", sel: '[data-anker="kraftstoff.reiter-anfragen"]' },
  { id: "fuel›belege", nom: "Kraftstoff › Belege & Konten", depuis: "fuel", sel: '[data-anker="kraftstoff.reiter-belege"]' },
  { id: "fuel›verbrauch", nom: "Kraftstoff › Verbrauch", depuis: "fuel", sel: '[data-anker="kraftstoff.reiter-verbrauch"]' },
  { id: "konto›benachrichtigungen", nom: "Mein Konto › Benachrichtigungen", depuis: "konto", sel: '[data-anker="zentrale.konto.benachrichtigungen"]' },
  { id: "konto›zugang", nom: "Mein Konto › Mein Zugang", depuis: "konto", sel: '[data-anker="zentrale.konto.zugang"]' },
  { id: "kopf›glocke", nom: "En-tête › Benachrichtigungen (cloche)", depuis: "lage", sel: '[data-anker="schale-glocke-knopf"]', zu: true },
  { id: "kopf›dispo-team", nom: "En-tête › Dispo-Team (chat)", depuis: "lage", sel: '[data-anker="dispoteam.kopf"]', zu: true },
  { id: "kopf›suche", nom: "En-tête › Suche in der ganzen App", depuis: "lage", sel: '[data-anker="schale-suche-oeffnen"]', zu: true },
];
/** Ferme un panneau de l'en-tête : Échap, puis le bouton de fermeture s'il reste ouvert. */
async function zu(page) {
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(150);
  await page.evaluate(() => { const x = document.querySelector('[data-anker$="schliessen"], [aria-label="Schließen"], .modal-x, .dt-zu'); if (x) x.click(); }).catch(() => {});
  await page.waitForTimeout(150);
}

const menue = (page) => page.evaluate(() => [...document.querySelectorAll('nav.side-nav [data-anker^="menue-eintrag-"]')].map((el) => ({ view: el.getAttribute("data-anker").replace("menue-eintrag-", ""), nom: (el.innerText || "").trim().split("\n")[0].replace(/\d+$/, "").trim() })));

// --- AVANT-PASSAGE non mesuré : le monde neuf porte des écritures de premier démarrage (comme le « Vorlauf » de bank.mjs) ---
{
  for (const konto of ["p-rolle-master@bank.test", KONTO]) {
    const k = await b.kontext({ breite: 1440, hoehe: 900 });
    await k.page.goto(b.APP, { waitUntil: "domcontentloaded" });
    await anmelden(k.page, konto);
    await b.ruhe(k.page, { still: 1500, max: 40000 });
    if (konto === KONTO) for (const e of await menue(k.page)) { await ecranOeffnen(k.page, e.view); }
    await k.ctx.close();
  }
  log(`[tl-l] avant-passage fait (${b.appels.length} appels, non mesurés)`);
}

const aus = { poste: "M2.p-tl-l", etiquette: ETIQUETTE, train: arg("train", ""), tete: b.kopf, monde: b.monde ? { gonfle: "86 MA, 2 ans (INVENTÉ, taille réelle inconnue)", ...b.monde } : "petit monde de banc (welt.mjs)", compte: KONTO, date: new Date().toISOString(), reseau: { rtt_ms: b.netz.rtt, octets_s: b.netz.bw, connexions: "6 par hôte (Chromium, HTTP/1.1)" },
  passes: PASSES, methode: "médiane et pire de N passages ; utilisable = clic → dernière mutation du DOM avant 600 ms de calme", tailles: {} };

for (const T of TAILLES) {
  const roh = { demarrage_froid: [], connexion: [], repos: [], demarrage_chaud: [], ecrans: {} };
  let etrangeres = 0; const fehler = new Set(); let liste = [];
  for (let p = 0; p < PASSES; p++) {
    const k = await b.kontext(T);
    const { page } = k;
    // ① démarrage à froid
    let i0 = b.appels.length, s0 = b.statik.length;
    await page.goto(b.APP, { waitUntil: "commit" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    let r = await b.ruhe(page, {});
    { const m = await fenster(page, { commits: 0 }, i0, s0, 0, r.bis, r.ruhig); m.repere = m.form != null ? Math.round(m.form) : null; roh.demarrage_froid.push(m); }   // repère : formulaire affiché
    // ② connexion
    let vor = await b.zustand(page); i0 = b.appels.length; s0 = b.statik.length;
    const t0 = await anmelden(page, KONTO);
    r = await b.ruhe(page, { ab: t0, max: 60000 });
    { const m = await fenster(page, vor, i0, s0, t0, r.bis, r.ruhig); m.repere = m.nav != null ? Math.round(m.nav - t0) : null; roh.connexion.push(m); }   // repère : menu affiché
    // ②bis préchargement au repos : 8 s après la session, faulVorladen.js demande par fetch() les fichiers des écrans
    // « à la demande » (src/lib/faulVorladen.js, VERZOEGERUNG_MS). On l'attend et on le compte À PART, pour qu'il ne
    // tombe pas dans la fenêtre du premier écran mesuré.
    vor = await b.zustand(page); i0 = b.appels.length; s0 = b.statik.length;
    await page.waitForTimeout(9500);
    r = await b.ruhe(page, { ab: vor.jetzt });
    roh.repos.push(await fenster(page, vor, i0, s0, vor.jetzt, r.bis, r.ruhig));
    // ③ écrans : à froid puis à chaud
    liste = (await menue(page)).filter((e) => !FILTRE || FILTRE.test(e.view) || FILTRE.test(e.nom));
    for (const tour of ["froid", "chaud"]) for (const e of liste) {
      const m = await ecranOeffnen(page, e.view);
      if (!m) continue;
      const z = (roh.ecrans[e.view] ||= { nom: e.nom, froid: [], chaud: [] });
      z[tour].push(m);
      for (const g of PLUS.filter((x) => x.depuis === e.view)) {
        const mg = await klick(page, g.sel);
        if (g.zu) await zu(page);
        if (!mg) continue;
        (roh.ecrans[g.id] ||= { nom: g.nom, froid: [], chaud: [] })[tour].push(mg);
      }
    }
    // ④ démarrage à chaud (rechargement, session gardée, cache HTTP chaud)
    i0 = b.appels.length; s0 = b.statik.length;
    await page.reload({ waitUntil: "commit" });
    await page.waitForSelector("nav.side-nav", { timeout: 120000, state: "attached" });
    r = await b.ruhe(page, { max: 60000 });
    { const m = await fenster(page, { commits: 0 }, i0, s0, 0, r.bis, r.ruhig); m.repere = m.nav != null ? Math.round(m.nav) : null; roh.demarrage_chaud.push(m); }   // repère : menu affiché
    etrangeres += k.fremd.length; for (const f of k.fehler) fehler.add(f);
    await k.ctx.close();
    log(`[tl-l] ${T.nom} passage ${p + 1}/${PASSES} : froid ${roh.demarrage_froid[p].ms} ms · connexion ${roh.connexion[p].ms} ms · ${liste.length} écrans · chaud ${roh.demarrage_chaud[p].ms} ms`);
  }
  // médiane / pire
  const res = (l) => {
    if (!l.length) return null;
    const med = (f) => mediane(l.map(f)); const max = (f) => pire(l.map(f));
    const dernier = l[l.length - 1];
    return { ms: med((x) => x.ms), ms_pire: max((x) => x.ms), ms_passes: l.map((x) => x.ms), ...(l[0].repere !== undefined ? { repere_ms: med((x) => x.repere), repere_pire: max((x) => x.repere) } : {}), calme: l.every((x) => x.calme), req: med((x) => x.req), req_pire: max((x) => x.req), ko: Math.round(med((x) => x.octets) / 1024),
      doublons: med((x) => x.doublons), cascade: med((x) => x.cascade), db_ms: med((x) => x.db_ms), commits: med((x) => x.commits), commits_pire: max((x) => x.commits),
      lt_n: med((x) => x.lt_n), lt_max: med((x) => x.lt_max), lt_max_pire: max((x) => x.lt_max), lt_somme: med((x) => x.lt_somme),
      fichiers: med((x) => x.fichiers), fichiers_ko: Math.round(med((x) => x.fichiers_octets) / 1024), ...(dernier.via ? { via: dernier.via, atterrit: dernier.atterrit } : dernier.atterrit ? { atterrit: dernier.atterrit } : {}), chunks: dernier.chunks, chunks_brut_ko: Math.round(med((x) => x.chunks_brut) / 1024), chunks_gzip_ko: Math.round(med((x) => x.chunks_gzip) / 1024), noeuds: med((x) => x.noeuds), deborde: l.some((x) => x.deborde),
      ...(dernier.doublons_detail.length ? { doublons_detail: dernier.doublons_detail.slice(0, 6) } : {}), ...(dernier.plus_gros.length ? { plus_gros: dernier.plus_gros } : {}),
      ...(dernier.erreurs.length ? { erreurs: [...new Set(dernier.erreurs)].slice(0, 6) } : {}), ...(dernier.ecrit.length ? { ecrit_sans_geste: [...new Set(dernier.ecrit)].slice(0, 6) } : {}) };
  };
  const ecrans = {};
  for (const [id, z] of Object.entries(roh.ecrans)) ecrans[id] = { nom: z.nom, froid: res(z.froid), chaud: res(z.chaud) };
  aus.tailles[T.nom] = { cpu: T.cpu, requetes_etrangeres: etrangeres, erreurs_js: [...fehler].slice(0, 5), demarrage_froid: res(roh.demarrage_froid), connexion: res(roh.connexion), repos_apres_connexion: res(roh.repos), demarrage_chaud: res(roh.demarrage_chaud), ecrans };
}
aus.double_inconnu = b.rest.fremd.slice(0, 12);

const ziel = path.resolve(arg("json", `docs/PROFILS-1111/mesures/tl-l-ecrans-${ETIQUETTE}.json`));
fs.mkdirSync(path.dirname(ziel), { recursive: true });
fs.writeFileSync(ziel, JSON.stringify(aus, null, 1) + "\n");

// --- tableau ---
const z = (v, n = 6) => String(v ?? "—").padStart(n);
for (const [nom, t] of Object.entries(aus.tailles)) {
  console.log(`\n## ${nom} (CPU ×${t.cpu}) — tête ${b.kopf.slice(0, 10)} — requêtes étrangères ${t.requetes_etrangeres}`);
  console.log("écran".padEnd(30), "ms".padStart(6), "pire".padStart(6), "req".padStart(4), "Ko".padStart(6), "dbl".padStart(4), "casc".padStart(5), "commits".padStart(8), "lt>50".padStart(6), "ltmax".padStart(6), "chunks gz Ko".padStart(13));
  const ligne = (n, m) => m && console.log(n.slice(0, 29).padEnd(30), z(m.ms), z(m.ms_pire), z(m.req, 4), z(m.ko), z(m.doublons, 4), z(m.cascade, 5), z(m.commits, 8), z(m.lt_n), z(m.lt_max), z(m.chunks_gzip_ko, 13), m.calme ? "" : " PAS CALME");
  ligne("démarrage froid", t.demarrage_froid); ligne("connexion", t.connexion); ligne("repos (préchargement)", t.repos_apres_connexion); ligne("démarrage chaud", t.demarrage_chaud);
  for (const [a, e] of Object.entries(t.ecrans)) { ligne(a + " ❄", e.froid); ligne(a + " ♨", e.chaud); }
}
console.log(`\nJSON : ${path.relative(process.cwd(), ziel)}`);
await b.schliessen();
