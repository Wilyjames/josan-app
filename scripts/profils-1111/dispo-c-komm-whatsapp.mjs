// ============================================================
//  PROFILS 1111 · Dispo · axe C · groupe « komm » — KOMMUNIKATION › WHATSAPP
//  (WhatsAppExport, src/legacy/App.jsx : la marque « gesendet » par
//  Mitarbeiter et par semaine, `state:wa` = UNE carte { "<semaine>_<nom>": horodatage }).
//
//  JOUÉ :
//   W1  « WhatsApp » cliqué deux fois de suite (même Mitarbeiter)          → 1 clé, pas de refus affiché
//   W2  deux Disponenten marquent DEUX Mitarbeiter différents au même instant → les 2 clés survivent
//   W3  deux Disponenten marquent le MÊME Mitarbeiter au même instant      → 1 clé, personne ne lit un faux refus de perte
//   W4  réponse PERDUE (le serveur a écrit) puis clic suivant              → clés présentes une fois, pas de « nicht gespeichert » menteur
//   W5  hors ligne : marquer, retour du réseau                             → la clé arrive (une fois)
//   W6  temps réel : A a marqué, l'écran de B (ouvert) le montre-t-il ; B marque un autre → rien d'écrasé
//  Le presse-papiers et `window.open` (wa.me) sont neutralisés dans la page : seul l'effet « gesendet » compte.
//
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-komm-whatsapp.mjs [--json docs/PROFILS-1111/mesures/dispo-c-komm-whatsapp.json]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, warte, kaputt } from "./dispo-c-lib.mjs";
import { toastsMitschreiben, toastsGesehen, bis, ende } from "./dispo-c-komm-hilfe.mjs";

const mesures = {}; const fautes = []; const nicht = [];
const b = await bank();
const istWa = (e) => e.schreibt && e.key === "state:wa";
const karte = async () => { const v = await b.kv("state:wa"); return { version: v.version, k: v.value || {} }; };
const ecr = (k, ab) => k.anfragen.slice(ab).filter(istWa).map((e) => e.m + " " + e.st + (e.verloren ? " (réponse perdue)" : "") + " → " + String(e.antwort || "").slice(0, 30));
const refus = (l) => l.filter((t) => /NICHT gespeichert|schneller/i.test(t));

async function auf(email, name) {
  const k = await b.kontext({ email, name }); await k.anmelden();
  await k.page.addInitScript(() => {});
  await k.menue("WhatsApp"); await k.page.waitForSelector("button.wax-row", { timeout: 60000 }); await k.ruhe(1200, 20000);
  await k.page.evaluate(() => { window.open = () => null; try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => {}, write: async () => {} }, configurable: true }); } catch { /* reste tel quel */ } });
  await toastsMitschreiben(k);
  return k;
}
/** Les lignes : [{ i, cle (minuscule, pour la clé), marque }] — les noms ne sortent pas de la page. */
const reihen = (k) => k.page.evaluate(() => [...document.querySelectorAll("button.wax-row")].map((r, i) => ({ i, sent: !!r.querySelector(".wax-dot.sent, .wax-dot.ok"), n: (r.querySelector(".wax-rn") || {}).innerText || "" })));
async function waehle(k, i) { await k.page.locator("button.wax-row").nth(i).click(); await warte(300); }
const klickWa = (k) => k.page.locator("a.btn-wa").first().click();
const schluesselVon = (woche, n) => Object.keys(woche).find((x) => x.endsWith("_" + n.toLowerCase()));

let A, B;
try { A = await auf(DISPO_A, "A"); B = await auf(DISPO_B, "B"); } catch (e) { kaputt("ouverture de WhatsApp", e); }
const R = await reihen(A);
const v0 = await karte();
const wocheVon = (k) => k.page.evaluate(() => { const m = /KW \d+ · ([\d.]+-[\d.]+)/.exec(document.body.innerText); return m ? m[1] : ""; });
const WOCHE = await wocheVon(A);
const frei = R.filter((r) => !Object.keys(v0.k).includes(WOCHE + "_" + r.n.toLowerCase()));   // pas encore marqués cette semaine
mesures.depart = { lignes: R.length, non_marquees: frei.length, version: v0.version, cles: Object.keys(v0.k).length, semaine: WOCHE };
if (frei.length < 4) kaputt("monde", "il faut 4 Mitarbeiter non marqués, vus : " + frei.length);
const hat = async (r) => Object.keys((await karte()).k).filter((x) => x === WOCHE + "_" + r.n.toLowerCase()).length;
const [r1, r2, r3, r4] = frei;

// ---------- W1 · deux clics de suite ----------
try {
  const n0 = A.anfragen.length; const t0 = (await toastsGesehen(A)).length;
  await waehle(A, r1.i); await klickWa(A); await klickWa(A); await A.ruhe(1500, 20000);
  mesures.W1 = { cle: await hat(r1), ecritures: ecr(A, n0), refus_affiches: refus((await toastsGesehen(A)).slice(t0)) };
  if (mesures.W1.cle !== 1) fautes.push(`W1 deux clics « WhatsApp » : la marque « gesendet » est ${mesures.W1.cle} fois en base (1 attendue)`);
  if (mesures.W1.refus_affiches.length) fautes.push(`W1 deux clics « WhatsApp » du MÊME poste : l'écran affiche ${JSON.stringify(mesures.W1.refus_affiches)} (la personne se heurte à elle-même)`);
} catch (e) { nicht.push("W1 " + String(e).slice(0, 160)); }

// ---------- W2 · deux Disponenten, deux Mitarbeiter différents ----------
try {
  await A.ruhe(); await B.ruhe(1500, 20000);
  const nA = A.anfragen.length, nB = B.anfragen.length; const tA = (await toastsGesehen(A)).length;
  const tor = A.porte(istWa, "vor", { einmal: true });
  await waehle(A, r2.i); await klickWa(A); await Promise.race([tor.gesehenP, warte(15000)]);
  await waehle(B, r3.i); await klickWa(B); await bis(async () => (await hat(r3)) === 1, 15000);
  tor.auf(); await A.ruhe(2500, 25000); await B.ruhe(1500, 20000);
  const ecranA = (await reihen(A)).find((x) => x.i === r2.i);
  mesures.W2 = { porte_vue: tor.n, cle_de_A: await hat(r2), cle_de_B: await hat(r3), ecritures_A: ecr(A, nA), ecritures_B: ecr(B, nB), toasts_A: refus((await toastsGesehen(A)).slice(tA)), ligne_de_A_marquee_a_l_ecran: ecranA ? ecranA.sent : null };
  if (!tor.n) nicht.push("W2 : écriture de A non vue par la porte");
  else {
    if (mesures.W2.cle_de_B !== 1) fautes.push(`W2 : la marque de B a disparu (${mesures.W2.cle_de_B})`);
    if (mesures.W2.cle_de_A !== 1) fautes.push(`W2 deux Disponenten marquent DEUX Mitarbeiter différents : la marque de A est PERDUE (en base ${mesures.W2.cle_de_A}) ; toasts A = ${JSON.stringify(mesures.W2.toasts_A)} ; ligne encore marquée à l'écran de A = ${mesures.W2.ligne_de_A_marquee_a_l_ecran}`);
  }
} catch (e) { nicht.push("W2 " + String(e).slice(0, 160)); }

// ---------- W3 · deux Disponenten, le même Mitarbeiter ----------
try {
  await A.ruhe(); await B.ruhe(1500, 20000);
  const tA = (await toastsGesehen(A)).length;
  const tor = A.porte(istWa, "vor", { einmal: true });
  await waehle(A, r4.i); await klickWa(A); await Promise.race([tor.gesehenP, warte(15000)]);
  await waehle(B, r4.i); await klickWa(B); await bis(async () => (await hat(r4)) === 1, 15000);
  tor.auf(); await A.ruhe(2500, 25000);
  mesures.W3 = { porte_vue: tor.n, cle: await hat(r4), toasts_A: refus((await toastsGesehen(A)).slice(tA)) };
  if (mesures.W3.cle !== 1) fautes.push(`W3 même Mitarbeiter : marque ${mesures.W3.cle} fois (1 attendue)`);
} catch (e) { nicht.push("W3 " + String(e).slice(0, 160)); }

// ---------- W6 · temps réel : ce que B voit, et B marque ensuite ----------
try {
  await B.ruhe(2000, 20000);
  const chezB = await reihen(B);
  const avant = Object.keys((await karte()).k).length;
  mesures.W6 = { B_voit_la_marque_de_A_r1: (chezB.find((x) => x.i === r1.i) || {}).sent, cles_avant: avant };
  // B re-marque r3 (déjà à lui) : l'écriture part de SON image — efface-t-elle r1 (A) ?
  const nB = B.anfragen.length; const tB = (await toastsGesehen(B)).length;
  await waehle(B, r3.i); await klickWa(B); await B.ruhe(2000, 20000);
  mesures.W6.apres = { cles: Object.keys((await karte()).k).length, r1: await hat(r1), r3: await hat(r3), ecritures_B: ecr(B, nB), toasts_B: refus((await toastsGesehen(B)).slice(tB)) };
  if (mesures.W6.apres.r1 !== 1) fautes.push(`W6 : la marque posée par A (r1) a été effacée par l'écriture suivante de B (image périmée) — en base ${mesures.W6.apres.r1}`);
  if (mesures.W6.apres.cles < avant) fautes.push(`W6 : ${avant - mesures.W6.apres.cles} marque(s) disparue(s) après l'écriture de B`);
} catch (e) { nicht.push("W6 " + String(e).slice(0, 160)); }

// ---------- W4 · réponse perdue ----------
try {
  await A.ruhe(2000, 20000);
  const n0 = A.anfragen.length; const tA = (await toastsGesehen(A)).length; const vAv = await karte();
  const ziel = (await reihen(A)).find((x) => !Object.keys(vAv.k).includes(WOCHE + "_" + x.n.toLowerCase()));
  if (!ziel) nicht.push("W4 : plus de Mitarbeiter non marqué");
  else {
    const tor = A.porte(istWa, "verlust", { einmal: true });
    await waehle(A, ziel.i); await klickWa(A); await Promise.race([tor.gesehenP, warte(15000)]); await A.ruhe(4000, 40000);
    const apres = { cle: await hat(ziel), toasts: (await toastsGesehen(A)).slice(tA), bandeau: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 140))) };
    await waehle(A, r1.i); await klickWa(A); await A.ruhe(4000, 40000);     // le geste suivant : re-marquer r1
    mesures.W4 = { porte_vue: tor.n, apres_perte: apres, cle_fin: await hat(ziel), r1_fin: await hat(r1), cles_fin: Object.keys((await karte()).k).length, ecritures: ecr(A, n0), toasts_fin: (await toastsGesehen(A)).slice(tA) };
    if (mesures.W4.cle_fin !== 1) fautes.push(`W4 réponse perdue : la marque est ${mesures.W4.cle_fin} fois en base (1 attendue)`);
    if (refus(mesures.W4.toasts_fin).length) fautes.push(`W4 réponse perdue (le serveur A écrit) : l'écran dit ${JSON.stringify(refus(mesures.W4.toasts_fin))} ; écritures = ${JSON.stringify(mesures.W4.ecritures)}`);
  }
} catch (e) { nicht.push("W4 " + String(e).slice(0, 160)); }

// ---------- W5 · hors ligne ----------
try {
  await A.ruhe(2000, 20000);
  const vAv = await karte(); const n0 = A.anfragen.length;
  const ziel = (await reihen(A)).find((x) => !Object.keys(vAv.k).includes(WOCHE + "_" + x.n.toLowerCase()));
  if (!ziel) nicht.push("W5 : plus de Mitarbeiter non marqué (le monde en a 5)");
  else {
    await A.ctx.setOffline(true); await warte(400);
    await waehle(A, ziel.i); await klickWa(A); await warte(2500);
    const hors = { cle: await hat(ziel), bandeau: await A.page.evaluate(() => [...document.querySelectorAll(".off-leiste")].map((e) => e.innerText.trim().slice(0, 140))) };
    await A.ctx.setOffline(false); await bis(async () => (await hat(ziel)) === 1, 45000, 500); await A.ruhe(3000, 30000);
    mesures.W5 = { hors_ligne: hors, cle_fin: await hat(ziel), ecritures: ecr(A, n0) };
    if (mesures.W5.cle_fin !== 1) fautes.push(`W5 hors ligne : au retour du réseau la marque est ${mesures.W5.cle_fin} fois en base (1 attendue)`);
  }
} catch (e) { nicht.push("W5 " + String(e).slice(0, 160)); await A.ctx.setOffline(false).catch(() => {}); }

const fin = await karte();
mesures.fin = { version: fin.version, cles: Object.keys(fin.k).length, console_A: A.konsole.slice(0, 3), console_B: B.konsole.slice(0, 3) };
await ende(b, "dispo-c-komm-whatsapp", mesures, fautes, nicht);
