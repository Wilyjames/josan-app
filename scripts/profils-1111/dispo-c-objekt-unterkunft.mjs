// ============================================================
//  PROFILS 1111 · Dispo · axe C (collisions) · groupe « objekt »
//  SONDE : Unterkunft → « Unterkünfte » (state:unterkunft) : Einquartieren,
//  Haus ändern, Auszug.
//
//  JOUÉ (deux Einsatzleiter A et B, puis deux onglets de A) :
//   U1  double clic « Einquartieren »                      → 1 séjour
//   U2  la DERNIÈRE place d'une maison (1 Platz) : A et B y logent deux hommes
//       différents au même instant                         → pas de sur-réservation muette : le perdant est prévenu
//   U3  le MÊME lit (B1), deux hommes, A et B au même instant → le perdant lit l'avertissement « doppelt » (règle 15 : la maison avertit)
//   U4  « Ändern » ouvert chez A et B ; A change Plätze et enregistre ; B (formulaire
//       resté ouvert) change l'adresse et enregistre       → les deux champs survivent, ou B est prévenu
//   U5  double clic « Speichern » (Ändern)                 → 1 écriture, 1 ligne de Verlauf
//   U6  le même homme, deux maisons, A et B au même instant → le perdant lit « auch in … »
//   U7  réponse PERDUE sur « Einquartieren », puis second clic → 1 séjour
//   U8  double clic « auszieht heute »                     → 1 écriture
//   U9  deux onglets de A : le même homme dans la même maison, même instant → 1 séjour
//   U10 hors ligne : « Einquartieren », retour réseau      → 1 séjour, rien de perdu chez B
//
//   U11 (témoin SANS course, A seul) : 2e homme dans une maison de 1 Platz, puis le
//       même homme une 2e fois dans la même maison         → dit si U2/U9 tiennent à la course ou à une règle absente
//
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-objekt-unterkunft.mjs [--json docs/PROFILS-1111/mesures/dispo-c-objekt-unterkunft.json] [--nur U2,U4]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, arg, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { saat, hausSaat, mitarbeiter, wahl, wahlBei, feldBei, toastSpur, toastsAb, toastZahl, kvSchreibt, bis, kurz, verlaufGesendet, netz, menueAuf, zweiterTab, fileOffen } from "./dispo-c-objekt-hilfe.mjs";

const KEY = "state:unterkunft";
const nur = (arg("nur", "") || "").split(",").filter(Boolean);
const will = (n) => !nur.length || nur.includes(n);
const mesures = {}; const fautes = []; const nichtGespielt = [];
const sag = (...a) => console.log(...a);

let b; try { b = await bank({ welt: { ma: 16 } }); } catch (e) { kaputt("bank", e); }
let ma;
try {
  ma = await mitarbeiter(b);
  await saat(b, KEY, { unterkuenfte: [hausSaat("h-1", "Bankhaus Eins", 6, { betten: ["B1", "B2", "B3", "B4", "B5", "B6"] }), hausSaat("h-2", "Bankhaus Zwei", 1), hausSaat("h-3", "Bankhaus Drei", 4), hausSaat("h-4", "Bankhaus Vier", 4), hausSaat("h-5", "Bankhaus Fuenf", 1)] });
} catch (e) { kaputt("saat", e); }
if (ma.length < 14) kaputt("welt", "moins de 14 Mitarbeiter");
const nr = (id, name) => { const i = ma.findIndex((m) => m.id === id || m.name === name); return i < 0 ? "?" : "ma" + i; };
const ohneNamen = (ts) => ts.map((t) => ({ typ: t.typ, text: ma.reduce((s, m, i) => s.split(m.name).join("ma" + i), t.text) }));
const haeuser = async () => ((await b.kv(KEY)) || { value: {} }).value.unterkuenfte || [];
const haus = async (id) => (await haeuser()).find((u) => u.id === id);
const version = async () => ((await b.kv(KEY)) || {}).version || 0;
const bel = async (id) => ((await haus(id)) || {}).belegungen || [];

async function auf(page, k) {
  await menueAuf(page, "Unterkunft"); await k.ruhe();
  await page.evaluate(() => document.querySelector('[data-anker="unterkunft.seg-haeuser"]').click());
  await page.locator('[data-anker="unterkunft.haeuser.karte"]').first().waitFor({ timeout: 60000 }); await toastSpur(page); await k.ruhe();
}
const karte = (page, name) => page.locator('[data-anker="unterkunft.haeuser.karte"]').filter({ has: page.locator(".uk-name", { hasText: name }) });
async function einqFuellen(page, hausName, wer, bett = "") {
  const k = karte(page, hausName);
  if (!(await k.locator('[data-anker="unterkunft.haeuser.belegen.speichern"]').count())) await k.locator('[data-anker="unterkunft.haeuser.karte.einquartieren"]').click();
  await feldBei(k, /^Name \(frei/).fill(wer.name);
  if (bett) await wahl(page, wahlBei(k, /^Bett/), bett);
}
const einqKnopf = (page, hausName) => karte(page, hausName).locator('[data-anker="unterkunft.haeuser.belegen.speichern"]');
async function spiel(n, titel, fn) {
  if (!will(n)) return;
  sag(`\n=== ${n} · ${titel}`);
  try { await fn(); } catch (e) { nichtGespielt.push(`${n} : ${String(e && e.message || e).split("\n")[0].slice(0, 300)}`); sag(`   NON JOUÉ (${n}) : ${String(e && e.stack || e).slice(0, 700)}`); }
}
const faute = (n, text) => { fautes.push(`${n} : ${text}`); sag(`   FAUTE ${n} : ${text}`); };
const gewarnt = (...listen) => listen.flat().some((t) => t.typ === "err" || t.typ === "warn");
async function zugleich(A, B, klickA, klickB) {
  const gA = A.porte(kvSchreibt(KEY), "vor"), gB = B.porte(kvSchreibt(KEY), "vor");
  await Promise.all([klickA(), klickB()]);
  await Promise.race([Promise.all([gA.gesehenP, gB.gesehenP]), warte(25000)]); const beide = gA.n > 0 && gB.n > 0; gA.auf(); gB.auf(); await A.ruhe(); await B.ruhe();
  return beide;
}

const A = await b.kontext({ email: DISPO_A, name: "A" });
const B = await b.kontext({ email: DISPO_B, name: "B" });
try { await A.anmelden(); await B.anmelden(); await auf(A.page, A); await auf(B.page, B); } catch (e) { kaputt("anmelden", e); }

await spiel("U1", "double clic « Einquartieren »", async () => {
  const v0 = await version(); const n0 = A.anfragen.length;
  await einqFuellen(A.page, "Bankhaus Eins", ma[1], "B2");
  await einqKnopf(A.page, "Bankhaus Eins").dblclick(); await A.ruhe();
  const l = (await bel("h-1")).filter((x) => x.maId === ma[1].id);
  mesures.U1 = { sejours: l.length, versionen: (await version()) - v0, kvEcritures: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).length, verlauf: verlaufGesendet(A, "belegt", n0) };
  sag("   ", JSON.stringify(mesures.U1));
  if (l.length !== 1) faute("U1", `double clic → ${l.length} séjours (1 attendu)`);
});

await spiel("U2", "la DERNIÈRE place (maison de 1 Platz) : A et B, deux hommes, même instant", async () => {
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page);
  await einqFuellen(A.page, "Bankhaus Zwei", ma[2]); await einqFuellen(B.page, "Bankhaus Zwei", ma[3]);
  const beide = await zugleich(A, B, () => einqKnopf(A.page, "Bankhaus Zwei").click(), () => einqKnopf(B.page, "Bankhaus Zwei").click());
  const l = await bel("h-2"); await A.ruhe(2000);
  mesures.U2 = { course: beide, plaetze: 1, sejours: l.length, wer: l.map((x) => nr(x.maId)), toastsA: ohneNamen(await toastsAb(A.page, tA)), toastsB: ohneNamen(await toastsAb(B.page, tB)),
    carteA: (await karte(A.page, "Bankhaus Zwei").locator(".uk-kopf").innerText()).replace(/\s+/g, " ").slice(0, 160) };
  sag("   ", JSON.stringify(mesures.U2));
  if (l.length > 1 && !gewarnt(mesures.U2.toastsA, mesures.U2.toastsB)) faute("U2", `${l.length} hommes logés sur 1 Platz, les deux écrans disent « ${(mesures.U2.toastsB[0] || {}).text || "—"} » : sur-réservation sans avertissement`);
  if (l.length < 1) faute("U2", "aucun séjour écrit");
});

await spiel("U3", "le MÊME lit B1, deux hommes, A et B au même instant", async () => {
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page);
  await einqFuellen(A.page, "Bankhaus Eins", ma[4], "B1"); await einqFuellen(B.page, "Bankhaus Eins", ma[5], "B1");
  const beide = await zugleich(A, B, () => einqKnopf(A.page, "Bankhaus Eins").click(), () => einqKnopf(B.page, "Bankhaus Eins").click());
  const l = (await bel("h-1")).filter((x) => x.bett === "B1");
  mesures.U3 = { course: beide, imBettB1: l.map((x) => nr(x.maId)), toastsA: ohneNamen(await toastsAb(A.page, tA)), toastsB: ohneNamen(await toastsAb(B.page, tB)) };
  sag("   ", JSON.stringify(mesures.U3));
  if (l.length > 1 && !gewarnt(mesures.U3.toastsA, mesures.U3.toastsB)) faute("U3", `${l.length} hommes dans le lit B1 les mêmes nuits, aucun des deux Disponenten n'est averti`);
  if ((await bel("h-1")).filter((x) => [ma[4].id, ma[5].id].includes(x.maId)).length !== 2 && l.length < 2 && !gewarnt(mesures.U3.toastsA, mesures.U3.toastsB)) faute("U3", "un séjour perdu sans avertissement");
});

await spiel("U4", "« Ändern » ouvert des deux côtés : A change Plätze, B (formulaire resté ouvert) change l'adresse", async () => {
  for (const k of [A, B]) await karte(k.page, "Bankhaus Drei").locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click();
  const kA = karte(A.page, "Bankhaus Drei"), kB = karte(B.page, "Bankhaus Drei");
  await feldBei(kB, /^Adresse/).fill("Neuer Weg 9, 60000 Bankstadt");            // saisie de B, non enregistrée
  await feldBei(kA, /^Plätze/).fill("9");
  await kA.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').click(); await A.ruhe(); await B.ruhe(2500);
  const mitte = await haus("h-3");
  const formB = { offen: await kB.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').count() > 0 };
  if (formB.offen) { formB.adresse = await feldBei(kB, /^Adresse/).inputValue(); formB.plaetzeImFeld = await feldBei(kB, /^Plätze/).inputValue(); }
  const tB = await toastZahl(B.page); const nB = B.anfragen.length;
  if (formB.offen) { await kB.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').click(); await B.ruhe(); }
  const nach = await haus("h-3");
  const felder = (B.anfragen.slice(nB).find((x) => x.rpc === "verlauf_anhaengen" && x.body.includes('"geaendert"')) || { body: "" }).body.match(/"felder":\[[^\]]*\]/);
  mesures.U4 = { nachA: { plaetze: mitte.plaetze }, formB, nachB: { plaetze: nach.plaetze, adresseDeB: nach.adresse === "Neuer Weg 9, 60000 Bankstadt" }, toastsB: await toastsAb(B.page, tB), verlaufFelderB: felder && felder[0] };
  sag("   ", JSON.stringify(mesures.U4));
  if (mitte.plaetze !== 9) throw new Error("l'écriture de A n'est pas arrivée");
  if (nach.plaetze !== 9 && !gewarnt(mesures.U4.toastsB)) faute("U4", `Plätze posé par A (9) est revenu à ${nach.plaetze} quand B a enregistré un AUTRE champ (adresse) ; B lit « ${(mesures.U4.toastsB[0] || {}).text || "—"} »`);
});

await spiel("U5", "double clic « Speichern » (Ändern)", async () => {
  const kA = karte(A.page, "Bankhaus Vier");
  await kA.locator('[data-anker="unterkunft.haeuser.karte.aendern"]').click();
  await feldBei(kA, /^Plätze/).fill("5");
  const v0 = await version(); const n0 = A.anfragen.length; const t0 = await toastZahl(A.page);
  await kA.locator('[data-anker="unterkunft.haeuser.aendern.speichern"]').dblclick(); await A.ruhe();
  mesures.U5 = { versionen: (await version()) - v0, kvEcritures: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).length, verlauf: verlaufGesendet(A, "geaendert", n0), toasts: (await toastsAb(A.page, t0)).map((t) => t.text) };
  sag("   ", JSON.stringify(mesures.U5));
  if (mesures.U5.versionen > 1 || mesures.U5.verlauf > 1) faute("U5", `double clic « Speichern » → ${mesures.U5.versionen} écritures et ${mesures.U5.verlauf} lignes « geaendert » (1 attendue)`);
});

await spiel("U6", "le même homme, deux maisons, A et B au même instant", async () => {
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page);
  await einqFuellen(A.page, "Bankhaus Drei", ma[6]); await einqFuellen(B.page, "Bankhaus Vier", ma[6]);
  const beide = await zugleich(A, B, () => einqKnopf(A.page, "Bankhaus Drei").click(), () => einqKnopf(B.page, "Bankhaus Vier").click());
  const in3 = (await bel("h-3")).filter((x) => x.maId === ma[6].id).length, in4 = (await bel("h-4")).filter((x) => x.maId === ma[6].id).length;
  mesures.U6 = { course: beide, inHaus3: in3, inHaus4: in4, toastsA: ohneNamen(await toastsAb(A.page, tA)), toastsB: ohneNamen(await toastsAb(B.page, tB)) };
  sag("   ", JSON.stringify(mesures.U6));
  if (in3 + in4 > 1 && !gewarnt(mesures.U6.toastsA, mesures.U6.toastsB)) faute("U6", `le même homme dort dans ${in3 + in4} maisons les mêmes nuits, aucun des deux Disponenten n'est averti`);
});

await spiel("U7", "réponse PERDUE sur « Einquartieren », l'utilisateur reclique", async () => {
  const t0 = await toastZahl(A.page); const n0 = A.anfragen.length;
  await einqFuellen(A.page, "Bankhaus Eins", ma[7], "B3");
  const g = A.porte(kvSchreibt(KEY), "verlust", { einmal: true });
  await einqKnopf(A.page, "Bankhaus Eins").click(); await Promise.race([g.gesehenP, warte(20000)]); await A.ruhe(3000, 40000); g.auf();
  const n1 = (await bel("h-1")).filter((x) => x.maId === ma[7].id).length; const toasts1 = ohneNamen(await toastsAb(A.page, t0));
  const offen = await einqKnopf(A.page, "Bankhaus Eins").count() > 0;
  if (offen) { await einqKnopf(A.page, "Bankhaus Eins").click(); await A.ruhe(3000, 40000); }
  const n2 = (await bel("h-1")).filter((x) => x.maId === ma[7].id).length;
  mesures.U7 = { perdues: A.anfragen.slice(n0).filter((x) => x.verloren).length, nachErstemKlick: n1, toasts1, formulaireEncoreOuvert: offen, nachZweitemKlick: n2, kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map(kurz) };
  sag("   ", JSON.stringify(mesures.U7));
  if (n2 !== 1) faute("U7", `réponse perdue puis second clic → ${n2} séjours (1 attendu)`);
});

await spiel("U8", "double clic « auszieht heute »", async () => {
  const z = (await bel("h-1")).find((x) => x.maId === ma[1].id); if (!z) throw new Error("séjour de U1 absent");
  const zeile = A.page.locator(`tr:has([data-testid="uk-haus-zeile-${z.id}"])`);
  const v0 = await version(); const n0 = A.anfragen.length; const t0 = await toastZahl(A.page);
  await zeile.getByRole("button", { name: /auszieht heute/ }).dblclick({ timeout: 15000 }).catch(async () => { await zeile.getByRole("button", { name: /auszieht heute/ }).click({ timeout: 5000 }).catch(() => {}); }); await A.ruhe();
  const nach = (await bel("h-1")).find((x) => x.id === z.id);
  mesures.U8 = { bis: !!nach.bis, versionen: (await version()) - v0, kvEcritures: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).length, verlauf: verlaufGesendet(A, "freigegeben", n0), toasts: ohneNamen(await toastsAb(A.page, t0)) };
  sag("   ", JSON.stringify(mesures.U8));
  if (!nach.bis) throw new Error("Auszug non écrit");
  if (mesures.U8.versionen > 1 || mesures.U8.verlauf > 1) faute("U8", `double clic « auszieht heute » → ${mesures.U8.versionen} écritures, ${mesures.U8.verlauf} lignes de Verlauf (1 attendue)`);
});

let A2 = null;
await spiel("U9", "deux onglets de A : le même homme dans la même maison, même instant", async () => {
  A2 = await zweiterTab(b, A); await auf(A2, A);
  const t1 = await toastZahl(A.page), t2 = await toastZahl(A2);
  await einqFuellen(A.page, "Bankhaus Vier", ma[8]); await einqFuellen(A2, "Bankhaus Vier", ma[8]);
  const g = A.porte(kvSchreibt(KEY), "vor"); const n0 = A.anfragen.length;
  await Promise.all([einqKnopf(A.page, "Bankhaus Vier").click(), einqKnopf(A2, "Bankhaus Vier").click()]);
  await warte(3000); g.auf(); await A.ruhe();
  const l = (await bel("h-4")).filter((x) => x.maId === ma[8].id);
  mesures.U9 = { sejours: l.length, kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map((x) => x.st), toasts1: ohneNamen(await toastsAb(A.page, t1)), toasts2: ohneNamen(await toastsAb(A2, t2)) };
  sag("   ", JSON.stringify(mesures.U9));
  if (l.length > 1 && !gewarnt(mesures.U9.toasts1, mesures.U9.toasts2)) faute("U9", `le même homme a ${l.length} séjours ouverts dans la même maison (deux onglets), sans avertissement`);
});

await spiel("U10", "hors ligne : « Einquartieren » ; B loge un autre homme ; retour réseau", async () => {
  const N = await netz(A); const t0 = await toastZahl(A.page); const n0 = A.anfragen.length;
  await einqFuellen(A.page, "Bankhaus Eins", ma[9], "B4");
  await N.trennen();
  await einqKnopf(A.page, "Bankhaus Eins").click(); await warte(5000);
  const horsLigne = { toasts: ohneNamen(await toastsAb(A.page, t0)), enBase: (await bel("h-1")).filter((x) => x.maId === ma[9].id).length, file: await fileOffen(A.page),
    ligneProvisoire: await A.page.locator('[data-anker="unterkunft.haeuser.karte.belegung-vorlaeufig"]').count(), coupees: N.z.gekappt };
  const tB = await toastZahl(B.page); const nB = B.anfragen.length;
  await einqFuellen(B.page, "Bankhaus Eins", ma[10], "B5"); await einqKnopf(B.page, "Bankhaus Eins").click(); await B.ruhe();
  const mitte = { vonB: (await bel("h-1")).filter((x) => x.maId === ma[10].id).length, toastsB: ohneNamen(await toastsAb(B.page, tB)), kvB: B.anfragen.slice(nB).filter(kvSchreibt(KEY)).map(kurz), version: await version() };
  await N.verbinden();
  await bis(async () => (await bel("h-1")).some((x) => x.maId === ma[9].id), 60000); await A.ruhe(3000, 30000);
  const l = await bel("h-1");
  mesures.U10 = { horsLigne, pendantLaPanne: mitte, versionNach: await version(), nachA: l.filter((x) => x.maId === ma[9].id).length, nachB: l.filter((x) => x.maId === ma[10].id).length, fileNach: await fileOffen(A.page), toasts: ohneNamen(await toastsAb(A.page, t0)), kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map(kurz) };
  sag("   ", JSON.stringify(mesures.U10));
  if (mesures.U10.nachA !== 1) faute("U10", `geste hors ligne → ${mesures.U10.nachA} séjour après le retour du réseau (1 attendu)`);
  if (mesures.U10.nachB !== 1) faute("U10", `le séjour posé par B pendant la panne de A : ${mesures.U10.nachB} (1 attendu)`);
});

await spiel("U11", "témoin sans course (A seul) : maison de 1 Platz, 2e homme ; puis le même homme une 2e fois", async () => {
  const pose = async (m) => { const t = await toastZahl(A.page); await einqFuellen(A.page, "Bankhaus Fuenf", m); await einqKnopf(A.page, "Bankhaus Fuenf").click(); await A.ruhe(); return ohneNamen(await toastsAb(A.page, t)); };
  const t1 = await pose(ma[11]); const t2 = await pose(ma[12]); const t3 = await pose(ma[11]);
  const l = await bel("h-5");
  mesures.U11 = { plaetze: 1, sejours: l.length, memeHommeDeuxFois: l.filter((x) => x.maId === ma[11].id).length, toast1: t1, toast2eHomme: t2, toastMemeHomme: t3,
    carte: (await karte(A.page, "Bankhaus Fuenf").locator(".uk-kopf").innerText()).replace(/\s+/g, " ").slice(0, 160) };
  sag("   ", JSON.stringify(mesures.U11));
  if (l.length > 1 && !gewarnt(t2)) faute("U11", `sans course : ${l.length} hommes logés sur 1 Platz, toast « ${(t2[0] || {}).text || "—"} » — la capacité n'est ni refusée ni signalée au geste`);
  if (mesures.U11.memeHommeDeuxFois > 1 && !gewarnt(t3)) faute("U11", `sans course : le même homme a ${mesures.U11.memeHommeDeuxFois} séjours ouverts dans la même maison, sans avertissement`);
});

const alle = await haeuser(); const ids = alle.flatMap((u) => (u.belegungen || []).map((x) => x.id));
mesures.schluss = { haeuser: alle.length, sejours: ids.length, doppelteIds: ids.length - new Set(ids).size, version: await version(), konsoleA: A.konsole.length, konsoleB: B.konsole.length, fremd: b.fremd.length };
sag("\nSCHLUSS", JSON.stringify(mesures.schluss));
sag(fautes.length ? `\nROUGE — ${fautes.length} faute(s) :\n - ` + fautes.join("\n - ") : "\nVERT — aucune faute");
if (nichtGespielt.length) sag("NON JOUÉ :\n - " + nichtGespielt.join("\n - "));
relevé("dispo-c-objekt-unterkunft", { ecran: "Unterkunft › Unterkünfte", cle: KEY, mesures, fautes, nonJoue: nichtGespielt });
await b.schluss();
process.exit(fautes.length ? 1 : 0);
