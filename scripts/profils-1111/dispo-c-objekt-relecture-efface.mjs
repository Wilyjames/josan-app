// ============================================================
//  PROFILS 1111 · Dispo · axe C (collisions) · groupe « objekt » · OBJEKT-5
//  SONDE : la relecture temps réel de l'onglet avance la version attendue du
//  geste en cours → l'écriture périmée passe le compare-and-swap et EFFACE la
//  saisie du collègue, sans un mot.
//
//  JOUÉ (deux Einsatzleiter A et B, scénario 4 « réponse lente ») :
//   R1  Fahrgemeinschaften : A fait monter un homme dans la Fahrt 1 ; la lecture
//       du Monatsabschluss de A (entre sa lecture de la liste et son écriture)
//       est retenue ; B fait monter un homme dans la Fahrt 2 ; l'écran de A
//       montre le passager de B (temps réel) ; la réponse retenue arrive.
//   R2  Unterkunft : même forme avec « Einquartieren » (A maison 1, B maison 2).
//  ATTENDU : les deux saisies en base (A rejoué sur l'état frais), ou A prévenu.
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-objekt-relecture-efface.mjs [--json docs/PROFILS-1111/mesures/dispo-c-objekt-relecture-efface.json]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { fuhrparkSaat, saat, hausSaat, wahl, wahlBei, feldBei, toastSpur, toastsAb, toastZahl, menueAuf, bis, heuteIso } from "./dispo-c-objekt-hilfe.mjs";

const mesures = {}; const fautes = []; const nichtGespielt = []; const sag = (...a) => console.log(...a);
let b, ma;
try {
  b = await bank({ welt: { ma: 16 } }); ({ ma } = await fuhrparkSaat(b));
  const F = (id, bs, f) => ({ id, datum: heuteIso(), baustelle: bs, abfahrtOrt: "", abfahrtZeit: "06:30", zielOrt: bs, fahrzeugId: "privat", fahrerId: f.id, fahrerName: f.name, plaetze: 4, mehrfahrzeugGrund: null, mitfahrer: [], ts: new Date().toISOString() });
  await saat(b, "state:fahrgemeinschaft", { fahrten: [F("f-1", "DC-Eins", ma[1]), F("f-2", "DC-Zwei", ma[2])] });
  await saat(b, "state:unterkunft", { unterkuenfte: [hausSaat("h-1", "Bankhaus Eins", 6), hausSaat("h-2", "Bankhaus Zwei", 6)] });
} catch (e) { kaputt("welt", e); }
const A = await b.kontext({ email: DISPO_A, name: "A" }), B = await b.kontext({ email: DISPO_B, name: "B" });
try { await A.anmelden(); await B.anmelden(); } catch (e) { kaputt("anmelden", e); }
// l'URL des écritures de A (pour lire `version=eq.N`)
const patchA = []; await A.ctx.route("https://bank.supabase.co/**", (route) => { const r = route.request(); if (r.method() === "PATCH") patchA.push(decodeURIComponent(r.url().replace(/^.*\/rest\/v1\//, "")).replace(/&select=.*/, "")); return route.fallback(); });
const monatsLesung = (e) => /monatsabschluss/.test(e.key + " " + e.body);
async function spiel(n, titel, fn) { sag(`\n=== ${n} · ${titel}`); try { await fn(); } catch (e) { nichtGespielt.push(`${n} : ${String(e && e.message || e).split("\n")[0].slice(0, 300)}`); sag("   NON JOUÉ :", String(e && e.stack || e).slice(0, 600)); } }
const faute = (n, t) => { fautes.push(`${n} : ${t}`); sag(`   FAUTE ${n} : ${t}`); };

await spiel("R1", "Fahrgemeinschaften — « Einsteigen » de A retenu sur une réponse lente, B écrit, A relit", async () => {
  const KEY = "state:fahrgemeinschaft";
  for (const k of [A, B]) { await menueAuf(k.page, "Fahrgemeinschaften"); await k.ruhe(); await k.page.evaluate(() => document.querySelector('[data-anker="fg.reiter-fahrten"]').click()); await k.page.locator(".uk-karte", { hasText: "Neue Fahrt" }).waitFor({ timeout: 60000 }); await toastSpur(k.page); await k.ruhe(); }
  const karte = (k, id) => k.page.locator(`.uk-karte[data-anker="fg-fahrt-anlegen"][data-id="${id}"]`);
  const stand = async () => { const k = await b.kv(KEY); return { version: k.version, f1: k.value.fahrten.find((f) => f.id === "f-1").mitfahrer.length, f2: k.value.fahrten.find((f) => f.id === "f-2").mitfahrer.length }; };
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page); const p0 = patchA.length;
  await karte(A, "f-1").getByRole("button", { name: /\+ Mitfahrer/ }).click(); await wahl(A.page, wahlBei(karte(A, "f-1"), /^Mitarbeiter/), ma[5].id);
  const g = A.porte(monatsLesung, "vor");
  await karte(A, "f-1").locator('button[data-anker="fg-einsteigen"]').click();
  if (!(await Promise.race([g.gesehenP.then(() => true), warte(15000).then(() => false)]))) { g.auf(); throw new Error("la lecture du Monatsabschluss n'est pas passée par la porte (servie du cache) — course non montée"); }
  await karte(B, "f-2").getByRole("button", { name: /\+ Mitfahrer/ }).click(); await wahl(B.page, wahlBei(karte(B, "f-2"), /^Mitarbeiter/), ma[6].id);
  await karte(B, "f-2").locator('button[data-anker="fg-einsteigen"]').click(); await B.ruhe();
  const nachB = await stand();
  const aRelu = !!(await bis(async () => /👷/.test(await karte(A, "f-2").innerText()), 20000));
  g.auf(); await A.ruhe(3000);
  const ende = await stand();
  mesures.R1 = { nachB, ecranDeAMontreLaLigneDeB: aRelu, ende, patchDeA: patchA.slice(p0).filter((u) => u.includes(KEY)), toastsA: (await toastsAb(A.page, tA)).map((t) => t.typ + ":" + t.text), toastsB: (await toastsAb(B.page, tB)).map((t) => t.typ + ":" + t.text) };
  sag("   ", JSON.stringify(mesures.R1));
  if (nachB.f2 !== 1) throw new Error("l'écriture de B n'est pas arrivée");
  if (ende.f2 !== 1) faute("R1", `le passager posé par B (Fahrt 2, version ${nachB.version}) a disparu quand l'écriture retenue de A est partie (${mesures.R1.patchDeA.join(" ; ")} → 200) ; A et B ont lu « Eingestiegen ✓ »`);
  if (ende.f1 !== 1) faute("R1", "la saisie de A n'est pas en base");
});

await spiel("R2", "Unterkunft — « Einquartieren » de A retenu sur une réponse lente, B écrit, A relit", async () => {
  const KEY = "state:unterkunft";
  for (const k of [A, B]) { await menueAuf(k.page, "Unterkunft"); await k.ruhe(); await k.page.evaluate(() => document.querySelector('[data-anker="unterkunft.seg-haeuser"]').click()); await k.page.locator('[data-anker="unterkunft.haeuser.karte"]').first().waitFor({ timeout: 60000 }); await toastSpur(k.page); await k.ruhe(); }
  const karte = (k, name) => k.page.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ has: k.page.locator(".uk-name", { hasText: name }) });
  const stand = async () => { const k = await b.kv(KEY); return { version: k.version, h1: k.value.unterkuenfte.find((u) => u.id === "h-1").belegungen.length, h2: k.value.unterkuenfte.find((u) => u.id === "h-2").belegungen.length }; };
  const fuellen = async (k, name, m) => { await karte(k, name).locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click(); await feldBei(karte(k, name), /^Name \(frei/).fill(m.name); };
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page); const p0 = patchA.length;
  await fuellen(A, "Bankhaus Eins", ma[7]);
  const g = A.porte(monatsLesung, "vor");
  await karte(A, "Bankhaus Eins").locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').click();
  if (!(await Promise.race([g.gesehenP.then(() => true), warte(15000).then(() => false)]))) { g.auf(); throw new Error("la lecture du Monatsabschluss n'est pas passée par la porte — course non montée"); }
  await fuellen(B, "Bankhaus Zwei", ma[8]); await karte(B, "Bankhaus Zwei").locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').click(); await B.ruhe();
  const nachB = await stand();
  const aRelu = !!(await bis(async () => /1\/6 belegt/.test(await karte(A, "Bankhaus Zwei").locator(".uk-kopf").innerText()), 20000));
  g.auf(); await A.ruhe(3000);
  const ende = await stand();
  mesures.R2 = { nachB, ecranDeAMontreLaLigneDeB: aRelu, ende, patchDeA: patchA.slice(p0).filter((u) => u.includes(KEY + "&")), toastsA: (await toastsAb(A.page, tA)).map((t) => t.typ + ":" + t.text.slice(0, 40)), toastsB: (await toastsAb(B.page, tB)).map((t) => t.typ + ":" + t.text.slice(0, 40)) };
  sag("   ", JSON.stringify(mesures.R2));
  if (nachB.h2 !== 1) throw new Error("l'écriture de B n'est pas arrivée");
  if (ende.h2 !== 1) faute("R2", `le séjour posé par B (maison 2, version ${nachB.version}) a disparu quand l'écriture retenue de A est partie (${mesures.R2.patchDeA.join(" ; ")} → 200) ; A et B ont lu « Belegt ✓ »`);
  if (ende.h1 !== 1) faute("R2", "la saisie de A n'est pas en base");
});

sag(fautes.length ? `\nROUGE — ${fautes.length} faute(s) :\n - ` + fautes.join("\n - ") : "\nVERT — aucune faute");
if (nichtGespielt.length) sag("NON JOUÉ :\n - " + nichtGespielt.join("\n - "));
relevé("dispo-c-objekt-relecture-efface", { ecran: "Fahrgemeinschaften › Fahrten ; Unterkunft › Unterkünfte", cause: "src/lib/storage.js:829", mesures, fautes, nonJoue: nichtGespielt });
await b.schluss();
process.exit(fautes.length ? 1 : nichtGespielt.length === 2 ? 2 : 0);
