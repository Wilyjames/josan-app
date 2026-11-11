// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « komm » — LE FIL Dispo ↔ Mitarbeiter
//  (Kommunikation › Team › Neuer Chat › un Mitarbeiter — MaFaden.jsx, `state:msgs`).
//
//  JOUÉ (un monde, sept scénarios, chacun compté dans `state:msgs`) :
//   S1  double envoi : Entrée ×2, double clic sur « Senden »            → 1 message
//   S2  deux Disponenten écrivent au MÊME Mitarbeiter au même instant   → 2 messages, dans l'ordre
//   S3  Dispo + Mitarbeiter (compte MA, téléphone) au même instant      → 2 messages
//   S4  réponse PERDUE (le serveur a écrit), puis la suite du client    → 1 message, pas de « nicht gespeichert » menteur
//   S5  message hors ligne, deux onglets du même compte, retour réseau  → 1 message
//   S6  la Dispo lit le 1er message, le Mitarbeiter envoie le 2e        → 2 messages (variante --zeile-ein : interrupteur eigen_zeile armé)
//   S7  réponse lente : 2e message pendant que le 1er attend            → 2 messages
//  ATTENDU : rien perdu, rien en double ; le perdant d'une course le SAIT
//  (docs/ANFORDERUNGEN-WORTLAUT.md — « Kollision », « gleichzeitig »).
//
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-komm-ma-faden.mjs [--json docs/PROFILS-1111/mesures/dispo-c-komm-ma-faden.json] [--nur S2,S3]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, MA, warte, arg, kaputt } from "./dispo-c-lib.mjs";
import { teamOeffnen, klickText, toastsMitschreiben, toastsGesehen, bis, ende } from "./dispo-c-komm-hilfe.mjs";

const NUR = arg("nur", "").split(",").filter(Boolean);
const will = (s) => !NUR.length || NUR.includes(s);
const mesures = {}; const fautes = []; const nicht = [];

const b = await bank();
const stamm = (await b.kv("app:stammdaten")).value;
const ERSTER = stamm.mitarbeiter[0];            // le Mitarbeiter du compte MA (welt.mjs)
const istMsgs = (e) => e.schreibt && e.key === "state:msgs" && (e.m === "PATCH" || e.m === "POST");
const liste = async () => { const v = await b.kv("state:msgs"); return { version: v.version, l: Array.isArray(v.value) ? v.value : [] }; };
const zahl = async (text) => (await liste()).l.filter((m) => m && m.text === text).length;

async function dispo(email, name) {
  const k = await b.kontext({ email, name });
  await k.anmelden(); await teamOeffnen(k); await toastsMitschreiben(k);
  await fadenAuf(k);
  return k;
}
async function fadenAuf(k) {
  const offen = await k.page.evaluate((n) => { const h = document.querySelector(".teamapp #chead"); return !!h && h.innerText.includes(n); }, ERSTER.name);
  if (offen) return;
  await k.page.click(".teamapp button.km-neu-knopf");
  await k.page.waitForSelector(".teamapp input[placeholder]", { timeout: 20000 });
  await k.page.evaluate((n) => { const x = [...document.querySelectorAll(".teamapp button.row")].find((e) => e.innerText.includes(n)); if (!x) throw new Error("Mitarbeiter introuvable dans « Neuer Chat »"); x.click(); }, ERSTER.name);
  await k.page.waitForFunction((n) => { const h = document.querySelector(".teamapp #chead"); return !!h && h.innerText.includes(n); }, ERSTER.name, { timeout: 20000 });
  await k.page.waitForSelector(".teamapp #text", { timeout: 20000 });
  await k.ruhe(1000, 15000);
}
const tippe = (k, t) => k.page.fill(".teamapp #text", t);
const sichtbar = (k, t) => k.page.evaluate((x) => [...document.querySelectorAll(".teamapp #msgs .txt")].some((e) => e.innerText === x), t);
// chaque écriture de state:msgs : statut, « [] » = CAS refusé (0 ligne), sinon la version posée
const schreibZahl = (k, ab) => k.anfragen.slice(ab).filter(istMsgs).map((e) => (e.rpc ? "rpc " : e.m + " ") + e.st + (e.verloren ? " (réponse perdue)" : "") + " → " + String(e.antwort || "").slice(0, 40));

let A, B, M;
try {
  A = await dispo(DISPO_A, "A");
  B = await dispo(DISPO_B, "B");
} catch (e) { kaputt("ouverture du fil", e); }

// ---------- S1 · double envoi ----------
if (will("S1")) try {
  const n0 = A.anfragen.length;
  await tippe(A, "dc-s1-entree");
  await Promise.all([A.page.keyboard.press("Enter"), A.page.keyboard.press("Enter")]);
  await A.ruhe(1200, 20000);
  await tippe(A, "dc-s1-clic");
  await A.page.dblclick(".teamapp #go").catch(() => {});
  await A.ruhe(1200, 20000);
  mesures.S1 = { entree_x2: await zahl("dc-s1-entree"), double_clic: await zahl("dc-s1-clic"), ecritures: schreibZahl(A, n0) };
  if (mesures.S1.entree_x2 !== 1) fautes.push(`S1 Entrée ×2 : ${mesures.S1.entree_x2} message(s) en base (1 attendu)`);
  if (mesures.S1.double_clic !== 1) fautes.push(`S1 double clic « Senden » : ${mesures.S1.double_clic} message(s) en base (1 attendu)`);
} catch (e) { nicht.push("S1 " + String(e).slice(0, 160)); }

// ---------- S2 · deux Disponenten, même Mitarbeiter, même instant ----------
if (will("S2")) try {
  await fadenAuf(A); await fadenAuf(B); await A.ruhe(); await B.ruhe();
  const v0 = (await liste()).version; const nA = A.anfragen.length; const nB = B.anfragen.length;
  const tor = A.porte(istMsgs, "vor", { einmal: true });      // A a lu la version v0 ; sa requête attend
  await tippe(A, "dc-s2-von-A"); await A.page.keyboard.press("Enter");
  await Promise.race([tor.gesehenP, warte(15000)]);
  await tippe(B, "dc-s2-von-B"); await B.page.keyboard.press("Enter");
  await bis(async () => (await zahl("dc-s2-von-B")) === 1, 15000);
  tor.auf();
  await A.ruhe(2500, 30000); await B.ruhe(1500, 20000);
  const l = await liste();
  const iA = l.l.findIndex((m) => m.text === "dc-s2-von-A"), iB = l.l.findIndex((m) => m.text === "dc-s2-von-B");
  mesures.S2 = { version_avant: v0, version_apres: l.version, en_base_A: await zahl("dc-s2-von-A"), en_base_B: await zahl("dc-s2-von-B"),
    ordre: iA >= 0 && iB >= 0 ? (iB < iA ? "B puis A" : "A puis B") : "—",
    ecritures_A: schreibZahl(A, nA), ecritures_B: schreibZahl(B, nB), tor_gesehen: tor.n,
    toasts_A: (await toastsGesehen(A)).filter((t) => /gespeichert|schneller|Kollision|Gerät/i.test(t)),
    a_l_ecran_A: { von_A: await sichtbar(A, "dc-s2-von-A"), von_B: await sichtbar(A, "dc-s2-von-B") },
    a_l_ecran_B: { von_A: await sichtbar(B, "dc-s2-von-A"), von_B: await sichtbar(B, "dc-s2-von-B") },
    saisie_A_restee: await A.page.inputValue(".teamapp #text") };
  if (!tor.n) nicht.push("S2 : la requête de A n'a pas été vue par la porte");
  else {
    if (mesures.S2.en_base_B !== 1) fautes.push(`S2 : le message de B n'est pas en base (${mesures.S2.en_base_B})`);
    if (mesures.S2.en_base_A !== 1) fautes.push(`S2 deux Disponenten → même Mitarbeiter : le message de A est ${mesures.S2.en_base_A === 0 ? "PERDU" : "en " + mesures.S2.en_base_A + " exemplaires"} (en base ${mesures.S2.en_base_A}, 1 attendu) ; toasts A = ${JSON.stringify(mesures.S2.toasts_A)} ; saisie restée = ${JSON.stringify(mesures.S2.saisie_A_restee)} ; encore à l'écran de A = ${mesures.S2.a_l_ecran_A.von_A}`);
  }
} catch (e) { nicht.push("S2 " + String(e).slice(0, 160)); }

// ---------- S3 · Dispo + Mitarbeiter au même instant ----------
if (will("S3") || will("S6")) try {
  M = await b.kontext({ email: MA, name: "MA", mobil: true, vp: { width: 390, height: 844 } });
  await M.anmelden();
  await klickText(M.page, "nav button, .tabbar button", "Team"); await M.ruhe(1500, 20000);
  await klickText(M.page, "button.mx-btn", "Chat Disposition");
  await M.page.waitForSelector("button.mx-sendb", { timeout: 20000 }); await M.ruhe(1500, 20000);
} catch (e) { nicht.push("S3/S6 : le fil du Mitarbeiter ne s'ouvre pas — " + String(e).slice(0, 160)); M = null; }
const maSende = async (t) => { await M.page.fill("input[placeholder]:not([placeholder='Suchen'])", t); await M.page.click("button.mx-sendb"); };

if (will("S3") && M) try {
  await fadenAuf(A); await A.ruhe();
  const nA = A.anfragen.length; const nM = M.anfragen.length;
  const tor = A.porte(istMsgs, "vor", { einmal: true });
  await tippe(A, "dc-s3-von-Dispo"); await A.page.keyboard.press("Enter");
  await Promise.race([tor.gesehenP, warte(15000)]);
  await maSende("dc-s3-von-MA");
  await bis(async () => (await zahl("dc-s3-von-MA")) === 1, 15000);
  tor.auf();
  await A.ruhe(2500, 30000); await M.ruhe(1500, 20000);
  mesures.S3 = { en_base_Dispo: await zahl("dc-s3-von-Dispo"), en_base_MA: await zahl("dc-s3-von-MA"),
    ecritures_Dispo: schreibZahl(A, nA), ecritures_MA: schreibZahl(M, nM), tor_gesehen: tor.n,
    toasts_Dispo: (await toastsGesehen(A)).filter((t) => /gespeichert|schneller|Gerät/i.test(t)),
    a_l_ecran_Dispo: { von_Dispo: await sichtbar(A, "dc-s3-von-Dispo"), von_MA: await sichtbar(A, "dc-s3-von-MA") },
    saisie_Dispo_restee: await A.page.inputValue(".teamapp #text") };
  if (!tor.n) nicht.push("S3 : la requête de la Dispo n'a pas été vue par la porte");
  else {
    if (mesures.S3.en_base_MA !== 1) fautes.push(`S3 : le message du Mitarbeiter n'est pas en base une fois (${mesures.S3.en_base_MA})`);
    if (mesures.S3.en_base_Dispo !== 1) fautes.push(`S3 Dispo + Mitarbeiter au même instant : le message de la Dispo est ${mesures.S3.en_base_Dispo === 0 ? "PERDU" : "en " + mesures.S3.en_base_Dispo + " exemplaires"} ; toasts = ${JSON.stringify(mesures.S3.toasts_Dispo)} ; saisie restée = ${JSON.stringify(mesures.S3.saisie_Dispo_restee)}`);
  }
} catch (e) { nicht.push("S3 " + String(e).slice(0, 160)); }

// ---------- S6 · « lu » par la Dispo entre deux messages du Mitarbeiter ----------
//  Le Mitarbeiter envoie un 1er message ; le fil est ouvert chez la Dispo, qui le marque « lu »
//  (MaFaden.jsx:29 → toute la liste, la version de la clé monte) ; quelques secondes après, le
//  Mitarbeiter envoie un 2e message. Variante --zeile-ein : l'interrupteur « eigen_zeile » armé.
if (will("S6") && M) try {
  if (process.argv.includes("--zeile-ein")) await b.db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"eigen_zeile":"ein"}'::jsonb where key = 'read_from'`).catch((e) => nicht.push("S6 interrupteur : " + String(e).slice(0, 120)));
  await fadenAuf(B); await B.ruhe(); await toastsMitschreiben(M);
  const nM6 = M.anfragen.length; const nA = A.anfragen.length; const nB = B.anfragen.length;
  // mise à niveau : le téléphone tient peut-être une version périmée (une écriture de la Dispo en S2/S3)
  let sync = 0; for (; sync < 4; sync++) { await maSende("dc-s6-sync-" + sync); await M.ruhe(2000, 15000); await warte(800); if ((await zahl("dc-s6-sync-" + sync)) === 1) break; }
  await bis(async () => (await liste()).l.filter((m) => /^dc-s6-sync/.test(m.text)).every((m) => m.rd), 25000); await M.ruhe(1500, 15000); await warte(5000);
  await maSende("dc-s6-sync-fin"); await M.ruhe(2000, 15000);   // relit sa part si refusé ; le « lu » de la Dispo suit
  await bis(async () => (await liste()).l.filter((m) => /^dc-s6-sync/.test(m.text)).every((m) => m.rd), 25000); await warte(1500);
  const nM7 = M.anfragen.length;
  await maSende("dc-s6-eins"); await M.ruhe(2000, 15000);
  const einsDa = (await zahl("dc-s6-eins")) === 1;
  if (!einsDa) { await maSende("dc-s6-eins"); await M.ruhe(2000, 15000); }   // 2e essai : la part est relue après un refus
  const lu = await bis(async () => { const e = (await liste()).l.find((m) => m.text === "dc-s6-eins"); return !!(e && e.rd); }, 25000);
  await M.ruhe(1500, 15000); await warte(5000);               // le temps que le téléphone apprenne la version neuve
  const vVor = (await liste()).version;
  await maSende("dc-s6-zwei");
  await M.ruhe(2500, 20000); await warte(1500);
  mesures.S6 = { envois_de_mise_a_niveau_refuses: sync, premier_message_refuse_puis_renvoye: !einsDa, interrupteur_eigen_zeile: process.argv.includes("--zeile-ein") ? "ein" : "aus (état livré)", lu_par_la_dispo: !!lu, version_avant_2e: vVor,
    en_base_eins: await zahl("dc-s6-eins"), en_base_zwei: await zahl("dc-s6-zwei"),
    ecritures_MA_mise_a_niveau: schreibZahl(M, nM6).length - schreibZahl(M, nM7).length, ecritures_MA: schreibZahl(M, nM7), lu_ecrit_par: { A: schreibZahl(A, nA).length, B: schreibZahl(B, nB).length },
    toasts_MA: await toastsGesehen(M), a_l_ecran_MA: await M.page.evaluate(() => document.body.innerText.includes("dc-s6-zwei")),
    saisie_MA_restee: await M.page.inputValue("input[placeholder]:not([placeholder='Suchen'])") };
  if (!lu) nicht.push("S6 : la Dispo n'a pas marqué « lu » le 1er message en 25 s");
  else {
    if (mesures.S6.en_base_eins !== 1) fautes.push(`S6 : le 1er message du Mitarbeiter est ${mesures.S6.en_base_eins} fois en base`);
    if (mesures.S6.en_base_zwei !== 1) fautes.push(`S6 la Dispo lit le 1er message, le Mitarbeiter envoie le 2e : le 2e est ${mesures.S6.en_base_zwei === 0 ? "PERDU" : mesures.S6.en_base_zwei + " fois en base"} ; écritures MA = ${JSON.stringify(mesures.S6.ecritures_MA)} ; toasts MA = ${JSON.stringify(mesures.S6.toasts_MA)} ; saisie restée = ${JSON.stringify(mesures.S6.saisie_MA_restee)}`);
    if (mesures.S6.toasts_MA.some((t) => /Gesendet/.test(t)) && mesures.S6.en_base_zwei === 0) fautes.push("S6 : le téléphone affiche « Gesendet … die zuständige Stelle sieht es sofort » pour un message qui n'est PAS en base (écran qui ment)");
  }
} catch (e) { nicht.push("S6 " + String(e).slice(0, 160)); }

// ---------- S7 · réponse lente : un 2e message pendant que le 1er attend ----------
if (will("S7")) try {
  await fadenAuf(A); await A.ruhe();
  const nA = A.anfragen.length; const t0 = (await toastsGesehen(A)).length;
  const tor = A.porte(istMsgs, "nach", { einmal: true });
  await tippe(A, "dc-s7-eins"); await A.page.keyboard.press("Enter");
  await Promise.race([tor.gesehenP, warte(15000)]);
  await warte(600);
  await tippe(A, "dc-s7-zwei"); await A.page.keyboard.press("Enter");
  await warte(1500); tor.auf();
  await A.ruhe(3000, 30000);
  mesures.S7 = { tor_gesehen: tor.n, en_base_eins: await zahl("dc-s7-eins"), en_base_zwei: await zahl("dc-s7-zwei"), ecritures: schreibZahl(A, nA), toasts: (await toastsGesehen(A)).slice(t0),
    a_l_ecran: { eins: await sichtbar(A, "dc-s7-eins"), zwei: await sichtbar(A, "dc-s7-zwei") } };
  if (mesures.S7.en_base_eins !== 1 || mesures.S7.en_base_zwei !== 1) fautes.push(`S7 réponse lente, 2e message pendant l'attente : en base ${mesures.S7.en_base_eins}/${mesures.S7.en_base_zwei} (1/1 attendu) ; toasts = ${JSON.stringify(mesures.S7.toasts)}`);
} catch (e) { nicht.push("S7 " + String(e).slice(0, 160)); }

// ---------- S4 · réponse perdue ----------
if (will("S4")) try {
  await fadenAuf(A); await A.ruhe();
  const nA = A.anfragen.length; const t0 = (await toastsGesehen(A)).length;
  const tor = A.porte(istMsgs, "verlust", { einmal: true });
  await tippe(A, "dc-s4-perdue"); await A.page.keyboard.press("Enter");
  await Promise.race([tor.gesehenP, warte(15000)]);
  await A.ruhe(4000, 40000);
  const apres = { en_base: await zahl("dc-s4-perdue"), toasts: (await toastsGesehen(A)).slice(t0), a_l_ecran: await sichtbar(A, "dc-s4-perdue"), saisie: await A.page.inputValue(".teamapp #text"),
    bandeau: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 160))) };
  // la suite : un second message ordinaire, puis le calme (le rejeu de la file, s'il y en a un)
  await tippe(A, "dc-s4-suite"); await A.page.keyboard.press("Enter");
  await A.ruhe(4000, 40000);
  const suiteEcran = await sichtbar(A, "dc-s4-suite"); const suiteTot = await zahl("dc-s4-suite");
  if (suiteTot !== 1) { await warte(20000); await A.ruhe(3000, 30000); }   // le filet : un rejeu tardif ?
  mesures.S4 = { tor_gesehen: tor.n, apres_perte: apres, suite_a_l_ecran: suiteEcran, suite_en_base_tout_de_suite: suiteTot, suite_a_l_ecran_fin: await sichtbar(A, "dc-s4-suite"), en_base_fin: await zahl("dc-s4-perdue"), suite_en_base: await zahl("dc-s4-suite"), ecritures: schreibZahl(A, nA), toasts_fin: (await toastsGesehen(A)).slice(t0),
    bandeau_fin: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 160))) };
  if (!tor.n) nicht.push("S4 : la porte n'a pas vu l'écriture");
  else {
    if (mesures.S4.en_base_fin !== 1) fautes.push(`S4 réponse perdue : « dc-s4-perdue » ${mesures.S4.en_base_fin} fois en base (1 attendu)`);
    if (mesures.S4.suite_en_base !== 1) fautes.push(`S4 après une réponse perdue, le message SUIVANT est ${mesures.S4.suite_en_base} fois en base (1 attendu) ; à l'écran tout de suite = ${suiteEcran}, 20 s après = ${mesures.S4.suite_a_l_ecran_fin} ; toasts = ${JSON.stringify(mesures.S4.toasts_fin)} ; écritures = ${JSON.stringify(mesures.S4.ecritures)}`);
    const menteur = mesures.S4.toasts_fin.filter((t) => /NICHT gespeichert/i.test(t));
    if (menteur.length && mesures.S4.en_base_fin >= 1) fautes.push(`S4 : l'écran dit ${JSON.stringify(menteur)} alors que le message EST en base`);
  }
} catch (e) { nicht.push("S4 " + String(e).slice(0, 160)); }

// ---------- S5 · hors ligne, deux onglets, retour du réseau ----------
if (will("S5")) try {
  await fadenAuf(A); await A.ruhe();
  const zwei = await A.ctx.newPage();                       // second onglet du MÊME compte
  await zwei.goto(b.APP); await zwei.waitForSelector("nav.side-nav, .side", { timeout: 120000 }); await A.ruhe(1500, 30000);
  const nA = A.anfragen.length; const t0 = (await toastsGesehen(A)).length;
  await A.ctx.setOffline(true); await warte(500);
  await tippe(A, "dc-s5-hors-ligne"); await A.page.keyboard.press("Enter");
  await warte(2500);
  const hors = { en_base: await zahl("dc-s5-hors-ligne"), a_l_ecran: await sichtbar(A, "dc-s5-hors-ligne"), toasts: (await toastsGesehen(A)).slice(t0),
    bandeau: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 160))) };
  await A.ctx.setOffline(false);
  await bis(async () => (await zahl("dc-s5-hors-ligne")) >= 1, 45000, 500);
  await A.ruhe(4000, 40000);
  mesures.S5 = { hors_ligne: hors, en_base_fin: await zahl("dc-s5-hors-ligne"), ecritures: schreibZahl(A, nA), toasts_fin: (await toastsGesehen(A)).slice(t0),
    bandeau_fin: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 200))),
    bandeau_onglet2: await zwei.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 200))) };
  if (mesures.S5.en_base_fin !== 1) fautes.push(`S5 hors ligne + deux onglets : « dc-s5-hors-ligne » ${mesures.S5.en_base_fin} fois en base après le retour du réseau (1 attendu) ; bandeau = ${JSON.stringify(mesures.S5.bandeau_fin)}`);
  await zwei.close().catch(() => {});
} catch (e) { nicht.push("S5 " + String(e).slice(0, 160)); await A.ctx.setOffline(false).catch(() => {}); }

mesures.fin = { version: (await liste()).version, messages: (await liste()).l.length, console_A: A.konsole.slice(0, 4), console_B: B.konsole.slice(0, 4) };
await ende(b, "dispo-c-komm-ma-faden", mesures, fautes, nicht);
