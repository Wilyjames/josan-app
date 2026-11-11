// ============================================================
//  PROFILS 1111 · Dispo · axe C (collisions) · groupe « objekt »
//  SONDE : Fahrgemeinschaften → onglet « Fahrten » (state:fahrgemeinschaft).
//
//  JOUÉ (un monde de banc, deux Einsatzleiter A et B, puis deux onglets de A) :
//   F1  double clic « Anlegen »                         → 1 Fahrt attendue
//   F2  A et B donnent LE MÊME véhicule, même jour, même heure, à deux
//       conducteurs différents, au même instant         → 1 seule attribution, le perdant prévenu
//   F3  le même conducteur conduit une 2e Fahrt le même jour (A seul, sans course)
//                                                       → refus ou avertissement
//   F4  A et B font monter chacun un homme sur LA DERNIÈRE place, au même instant
//                                                       → 1 passager, le perdant lit « voll »
//   F5  A et B ont « Fahrt bearbeiten » ouvert sur la même Fahrt ; A change
//       l'heure, B (formulaire resté ouvert) change le conducteur
//                                                       → les deux champs survivent, ou B est prévenu
//   F6  double clic « Speichern » (Fahrt bearbeiten)    → 1 écriture, 1 ligne de Verlauf
//   F7  réponse PERDUE sur « Anlegen », puis second clic → 1 Fahrt
//   F8  hors ligne : « Anlegen » ; B écrit pendant ce temps ; retour réseau,
//       deux onglets de A ouverts                       → 1 Fahrt de A + celle de B
//   F9  deux onglets de A : la dernière place, deux hommes, au même instant → 1 passager
//
//  ATTENDU : aucune ligne doublée ou perdue, aucun écrasement silencieux.
//  USAGE : cd /home/user/josan-app && TZ=UTC DISPO_C_DIST=<build> \
//          node scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs [--json docs/PROFILS-1111/mesures/dispo-c-objekt-fahrgemeinschaft.json] [--nur F2,F5]
//  SORTIE : 0 vert · 1 rouge (faute prouvée) · 2 banc cassé.
// ============================================================
import { bank, DISPO_A, DISPO_B, arg, kaputt, warte, relevé } from "./dispo-c-lib.mjs";
import { fuhrparkSaat, wahl, wahlBei, feldBei, toastSpur, toastsAb, toastZahl, kvSchreibt, bis, kurz, verlaufGesendet, netz, menueAuf, zweiterTab, fileOffen } from "./dispo-c-objekt-hilfe.mjs";

const KEY = "state:fahrgemeinschaft";
const nur = (arg("nur", "") || "").split(",").filter(Boolean);
const will = (n) => !nur.length || nur.includes(n);
const mesures = {}; const fautes = []; const nichtGespielt = [];
const sag = (...a) => console.log(...a);

let b; try { b = await bank({ welt: { ma: 16 } }); } catch (e) { kaputt("bank", e); }
let ma, fahrzeuge;
try { ({ ma, fahrzeuge } = await fuhrparkSaat(b, { n: 4 })); } catch (e) { kaputt("saat", e); }
if (ma.length < 14) kaputt("welt", "moins de 14 Mitarbeiter : " + ma.length);
const nr = (id) => "ma" + ma.findIndex((m) => m.id === id);
const fahrten = async () => ((await b.kv(KEY)) || { value: {} }).value.fahrten || [];
const version = async () => ((await b.kv(KEY)) || {}).version || 0;
const von = async (bs) => (await fahrten()).filter((f) => f.baustelle === bs);

async function auf(k) {
  await k.menue("Fahrgemeinschaften"); await k.ruhe();
  await k.page.evaluate(() => document.querySelector('[data-anker="fg.reiter-fahrten"]').click());
  await k.page.locator(".uk-karte", { hasText: "Neue Fahrt" }).waitFor({ timeout: 60000 }); await toastSpur(k.page); await k.ruhe();
}
const form = (k) => k.page.locator(".uk-karte", { hasText: "Neue Fahrt" });
async function fuellen(k, { bs, fahrer, fz, zeit = "06:30", plaetze = "", grund = "" }) {
  const f = form(k);
  await feldBei(f, /^Ziel \(Baustelle\)/).fill(bs);
  await wahl(k.page, wahlBei(f, /^Fahrer/), fahrer);
  await wahl(k.page, wahlBei(f, /^Fahrzeug/), fz);
  if (plaetze !== "") await feldBei(f, /^Plätze/).fill(String(plaetze));
  await feldBei(f, /^Abfahrt(?!sort)/).fill(zeit);
  if (grund) await feldBei(f, /^Warum ein weiteres/).fill(grund);
}
const anlegenKnopf = (k) => k.page.locator('button[data-anker="fg-fahrt-anlegen"]');
const karte = (k, id) => k.page.locator(`.uk-karte[data-anker="fg-fahrt-anlegen"][data-id="${id}"]`);
async function spiel(n, titel, fn) {
  if (!will(n)) return;
  sag(`\n=== ${n} · ${titel}`);
  try { await fn(); } catch (e) { nichtGespielt.push(`${n} : ${String(e && e.message || e).split("\n")[0].slice(0, 300)}`); sag(`   NON JOUÉ (${n}) : ${String(e && e.stack || e).slice(0, 700)}`); }
}
const faute = (n, text) => { fautes.push(`${n} : ${text}`); sag(`   FAUTE ${n} : ${text}`); };

const A = await b.kontext({ email: DISPO_A, name: "A" });
const B = await b.kontext({ email: DISPO_B, name: "B" });
try { await A.anmelden(); await B.anmelden(); await auf(A); await auf(B); } catch (e) { kaputt("anmelden", e); }

// ---------- F1 : double clic « Anlegen »
await spiel("F1", "double clic « Anlegen »", async () => {
  const v0 = await version(); const n0 = A.anfragen.length;
  await fuellen(A, { bs: "DC-Eins", fahrer: ma[1].id, fz: fahrzeuge[0].id });
  await anlegenKnopf(A).dblclick(); await A.ruhe();
  const da = await von("DC-Eins");
  mesures.F1 = { fahrten: da.length, versionen: (await version()) - v0, kvEcritures: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).length, verlauf: verlaufGesendet(A, "fahrt_angelegt", n0) };
  sag("   ", JSON.stringify(mesures.F1));
  if (da.length !== 1) faute("F1", `double clic → ${da.length} Fahrten (1 attendue)`);
});

// ---------- F2 : le même véhicule, deux Disponenten, au même instant
await spiel("F2", "A et B : le MÊME véhicule, même jour, même heure, deux conducteurs", async () => {
  const fz = fahrzeuge[1].id; const tA = await toastZahl(A.page), tB = await toastZahl(B.page); const nA = A.anfragen.length, nB = B.anfragen.length;
  await fuellen(A, { bs: "DC-Zwei-A", fahrer: ma[2].id, fz }); await fuellen(B, { bs: "DC-Zwei-B", fahrer: ma[3].id, fz });
  const gA = A.porte(kvSchreibt(KEY), "vor"), gB = B.porte(kvSchreibt(KEY), "vor");
  await Promise.all([anlegenKnopf(A).click(), anlegenKnopf(B).click()]);
  await Promise.all([gA.gesehenP, gB.gesehenP]); gA.auf(); gB.auf(); await A.ruhe(); await B.ruhe();
  const alle = await fahrten(); const mitFz = alle.filter((f) => f.fahrzeugId === fz);
  const st = (k, n) => k.anfragen.slice(n).filter(kvSchreibt(KEY)).map((x) => x.st);
  mesures.F2 = { fahrtenMitDemselbenFahrzeug: mitFz.length, gleicheZeit: new Set(mitFz.map((f) => f.abfahrtZeit)).size === 1, fahrer: mitFz.map((f) => nr(f.fahrerId)),
    kvA: st(A, nA), kvB: st(B, nB), toastsA: await toastsAb(A.page, tA), toastsB: await toastsAb(B.page, tB) };
  sag("   ", JSON.stringify(mesures.F2));
  if ((await von("DC-Zwei-A")).length !== 1 || (await von("DC-Zwei-B")).length !== 1) faute("F2", "une des deux Fahrten est perdue ou doublée au niveau du magasin");
  const gewarnt = [...mesures.F2.toastsA, ...mesures.F2.toastsB].some((t) => t.typ === "err" || t.typ === "warn");
  if (mitFz.length > 1 && !gewarnt) faute("F2", `le véhicule ${fz} est attribué ${mitFz.length} fois le même jour à la même heure (${mesures.F2.fahrer.join(" + ")}), les deux écrans disent « Fahrt angelegt ✓ », personne n'est prévenu`);
  // les cartes disent-elles le conflit après coup ?
  await A.ruhe(2000); mesures.F2.ecranDitLeConflit = await A.page.evaluate(() => /doppelt|schon vergeben|bereits (im Einsatz|vergeben|unterwegs)|Fahrzeug.*(zweimal|mehrfach)/i.test(document.querySelector(".fg-bereich").innerText));
  sag("    écran A nomme le conflit après coup :", mesures.F2.ecranDitLeConflit);
});

// ---------- F3 : le même conducteur, deux Fahrten le même jour (sans course)
await spiel("F3", "le même conducteur conduit une 2e Fahrt le même jour, même heure (A seul)", async () => {
  const t0 = await toastZahl(A.page);
  await fuellen(A, { bs: "DC-Drei", fahrer: ma[2].id, fz: fahrzeuge[2].id });
  await anlegenKnopf(A).click(); await A.ruhe();
  const alle = (await fahrten()).filter((f) => f.fahrerId === ma[2].id);
  mesures.F3 = { fahrtenDesFahrers: alle.length, toasts: await toastsAb(A.page, t0) };
  sag("   ", JSON.stringify(mesures.F3));
  if (alle.length > 1 && !mesures.F3.toasts.some((t) => t.typ === "err" || t.typ === "warn")) faute("F3", `le conducteur ${nr(ma[2].id)} conduit ${alle.length} Fahrten le même jour à la même heure, sans refus ni avertissement`);
});

// ---------- F4 : la dernière place, deux Disponenten
await spiel("F4", "A et B : la DERNIÈRE place, deux hommes différents, au même instant", async () => {
  await fuellen(A, { bs: "DC-Vier", fahrer: ma[4].id, fz: "privat", plaetze: 1 });
  await anlegenKnopf(A).click(); await A.ruhe();
  const f = (await von("DC-Vier"))[0]; if (!f) throw new Error("Fahrt DC-Vier non créée");
  const t0 = Date.now(); await karte(B, f.id).waitFor({ timeout: 60000 }); mesures.F4 = { plaetze: f.plaetze, tempsReelVersBms: Date.now() - t0 };
  const tA = await toastZahl(A.page), tB = await toastZahl(B.page);
  for (const [k, wer] of [[A, ma[5].id], [B, ma[6].id]]) {
    await karte(k, f.id).getByRole("button", { name: /\+ Mitfahrer/ }).click();
    await wahl(k.page, wahlBei(karte(k, f.id), /^Mitarbeiter/), wer);
  }
  const gA = A.porte(kvSchreibt(KEY), "vor"), gB = B.porte(kvSchreibt(KEY), "vor");
  await Promise.all([karte(A, f.id).locator('button[data-anker="fg-einsteigen"]').click(), karte(B, f.id).locator('button[data-anker="fg-einsteigen"]').click()]);
  await Promise.race([Promise.all([gA.gesehenP, gB.gesehenP]), warte(20000)]); gA.auf(); gB.auf(); await A.ruhe(); await B.ruhe();
  const nach = (await von("DC-Vier"))[0];
  Object.assign(mesures.F4, { mitfahrer: (nach.mitfahrer || []).map((m) => nr(m.maId)), toastsA: await toastsAb(A.page, tA), toastsB: await toastsAb(B.page, tB) });
  sag("   ", JSON.stringify(mesures.F4));
  if ((nach.mitfahrer || []).length !== 1) faute("F4", `${(nach.mitfahrer || []).length} passagers sur 1 place`);
  else if (![...mesures.F4.toastsA, ...mesures.F4.toastsB].some((t) => t.typ === "err")) faute("F4", "le perdant n'a pas été prévenu (aucun toast d'erreur)");
});

// ---------- F5 : deux formulaires « Fahrt bearbeiten » sur la même Fahrt, champs différents
await spiel("F5", "A change l'heure, B (formulaire déjà ouvert) change le conducteur", async () => {
  await fuellen(A, { bs: "DC-Fuenf", fahrer: ma[7].id, fz: fahrzeuge[3].id, zeit: "06:00" });
  await anlegenKnopf(A).click(); await A.ruhe();
  const f = (await von("DC-Fuenf"))[0]; if (!f) throw new Error("Fahrt DC-Fuenf non créée");
  await karte(B, f.id).waitFor({ timeout: 60000 });
  for (const k of [A, B]) await karte(k, f.id).getByRole("button", { name: /Fahrt bearbeiten/ }).click();
  // B commence une saisie (non enregistrée) : le lieu de départ
  await feldBei(karte(B, f.id), /^Abfahrtsort/).fill("Hof B");
  // A change l'heure et enregistre
  await feldBei(karte(A, f.id), /^Abfahrt(?!sort)/).fill("07:15");
  await karte(A, f.id).getByRole("button", { name: "Speichern" }).click(); await A.ruhe(); await B.ruhe(2500);
  const mitte = (await von("DC-Fuenf"))[0];
  // le formulaire de B : toujours ouvert ? sa saisie ? l'heure affichée dans son champ ?
  const formB = { offen: await karte(B, f.id).getByRole("button", { name: "Speichern" }).count() > 0 };
  if (formB.offen) { formB.abfahrtsort = await feldBei(karte(B, f.id), /^Abfahrtsort/).inputValue(); formB.abfahrtImFeld = await feldBei(karte(B, f.id), /^Abfahrt(?!sort)/).inputValue(); }
  formB.karteZeigtNeueZeit = /07:15/.test(await karte(B, f.id).locator(".uk-kopf").innerText());
  const tB = await toastZahl(B.page);
  // B change le conducteur et enregistre
  if (formB.offen) { await wahl(B.page, wahlBei(karte(B, f.id), /^Fahrer/), ma[8].id); await karte(B, f.id).getByRole("button", { name: "Speichern" }).click(); await B.ruhe(); }
  const nach = (await von("DC-Fuenf"))[0];
  mesures.F5 = { nachA: { abfahrtZeit: mitte.abfahrtZeit, fahrer: nr(mitte.fahrerId) }, formB, nachB: { abfahrtZeit: nach.abfahrtZeit, fahrer: nr(nach.fahrerId), abfahrtOrt: nach.abfahrtOrt }, toastsB: await toastsAb(B.page, tB) };
  sag("   ", JSON.stringify(mesures.F5));
  if (mitte.abfahrtZeit !== "07:15") throw new Error("l'écriture de A n'est pas arrivée");
  if (nach.abfahrtZeit !== "07:15" && !mesures.F5.toastsB.some((t) => t.typ === "err" || t.typ === "warn"))
    faute("F5", `l'heure posée par A (07:15) est revenue à « ${nach.abfahrtZeit} » quand B a enregistré un AUTRE champ (conducteur) ; B lit « ${(mesures.F5.toastsB[0] || {}).text || "—"} », A n'est pas prévenu`);
});

// ---------- F6 : double clic « Speichern »
await spiel("F6", "double clic « Speichern » (Fahrt bearbeiten)", async () => {
  const f = (await von("DC-Eins"))[0]; if (!f) throw new Error("Fahrt DC-Eins absente (jouer F1)");
  await karte(A, f.id).getByRole("button", { name: /Fahrt bearbeiten/ }).click();
  await feldBei(karte(A, f.id), /^Abfahrtsort/).fill("Hof A");
  const v0 = await version(); const n0 = A.anfragen.length; const t0 = await toastZahl(A.page);
  await karte(A, f.id).getByRole("button", { name: "Speichern" }).dblclick(); await A.ruhe();
  mesures.F6 = { versionen: (await version()) - v0, kvEcritures: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).length, verlauf: verlaufGesendet(A, "fahrt_geaendert", n0), toasts: (await toastsAb(A.page, t0)).map((t) => t.text) };
  sag("   ", JSON.stringify(mesures.F6));
  if (mesures.F6.verlauf > 1 || mesures.F6.versionen > 1) faute("F6", `double clic « Speichern » → ${mesures.F6.versionen} écritures de la ligne et ${mesures.F6.verlauf} lignes « fahrt_geaendert » au Verlauf (1 attendue)`);
});

// ---------- F7 : réponse perdue sur « Anlegen », puis second clic
await spiel("F7", "réponse PERDUE sur « Anlegen », l'utilisateur reclique", async () => {
  const t0 = await toastZahl(A.page); const n0 = A.anfragen.length;
  await fuellen(A, { bs: "DC-Sieben", fahrer: ma[9].id, fz: "privat" });
  const g = A.porte(kvSchreibt(KEY), "verlust", { einmal: true });
  await anlegenKnopf(A).click(); await Promise.race([g.gesehenP, warte(20000)]); await A.ruhe(3000, 40000); g.auf();
  const nach1 = (await von("DC-Sieben")).length; const toasts1 = await toastsAb(A.page, t0);
  const formVoll = await feldBei(form(A), /^Ziel \(Baustelle\)/).inputValue();
  const t1 = await toastZahl(A.page);
  if (formVoll) { if (await feldBei(form(A), /^Warum ein weiteres/).count()) await feldBei(form(A), /^Warum ein weiteres/).fill("zweiter Versuch"); await anlegenKnopf(A).click(); await A.ruhe(3000, 40000); }
  const nach2 = (await von("DC-Sieben")).length;
  mesures.F7 = { perdues: A.anfragen.slice(n0).filter((x) => x.verloren).length, nachErstemKlick: nach1, toasts1, formulaireEncoreRempli: !!formVoll, nachZweitemKlick: nach2, toasts2: await toastsAb(A.page, t1), kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map(kurz) };
  sag("   ", JSON.stringify(mesures.F7));
  if (nach2 > 1) faute("F7", `réponse perdue puis second clic → ${nach2} Fahrten « DC-Sieben » (1 attendue)`);
  if (nach2 === 0) faute("F7", "la Fahrt n'existe pas en base après le rejeu");
});

// ---------- F8 : hors ligne, B écrit, retour réseau avec deux onglets
let A2 = null;
await spiel("F8", "hors ligne : « Anlegen » ; B écrit ; retour réseau, deux onglets de A", async () => {
  A2 = await zweiterTab(b, A); const N = await netz(A);
  const t0 = await toastZahl(A.page); const n0 = A.anfragen.length; const v0 = await version();
  await N.trennen();
  await fuellen(A, { bs: "DC-Acht-A", fahrer: ma[10].id, fz: "privat" });
  await anlegenKnopf(A).click(); await warte(4000);
  const horsLigne = { toasts: await toastsAb(A.page, t0), enBase: (await von("DC-Acht-A")).length, carteVisible: await A.page.locator(".uk-karte", { hasText: "DC-Acht-A" }).count(),
    file: await fileOffen(A.page), requetesCoupees: N.z.gekappt, bandeau: await A.page.evaluate(() => (document.body.innerText.match(/[^\n]*(offline|Offline|keine Verbindung|ausstehend|wartet)[^\n]*/g) || []).slice(0, 3)) };
  await fuellen(B, { bs: "DC-Acht-B", fahrer: ma[11].id, fz: "privat" }); await anlegenKnopf(B).click(); await B.ruhe();
  await N.verbinden();
  await bis(async () => (await von("DC-Acht-A")).length > 0, 60000); await A.ruhe(3000, 30000);
  mesures.F8 = { horsLigne, nachA: (await von("DC-Acht-A")).length, nachB: (await von("DC-Acht-B")).length, versionen: (await version()) - v0, fileNach: await fileOffen(A.page), toasts: await toastsAb(A.page, t0), kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map(kurz) };
  sag("   ", JSON.stringify(mesures.F8));
  if (mesures.F8.nachA !== 1) faute("F8", `geste hors ligne → ${mesures.F8.nachA} Fahrt « DC-Acht-A » après le retour du réseau (1 attendue)${mesures.F8.nachA === 0 && horsLigne.toasts.some((t) => /✓/.test(t.text)) ? " alors que l'écran a dit « ✓ »" : ""}`);
  if (mesures.F8.nachB !== 1) faute("F8", `la Fahrt de B écrite pendant la panne de A : ${mesures.F8.nachB} (1 attendue) — écrasée par le rejeu`);
});

// ---------- F9 : deux onglets du même compte, la dernière place
await spiel("F9", "deux onglets de A : la dernière place, deux hommes, au même instant", async () => {
  if (!A2) A2 = await zweiterTab(b, A);
  const K2 = { ...A, page: A2 }; await menueAuf(A2, "Fahrgemeinschaften"); await A.ruhe();
  await A2.evaluate(() => document.querySelector('[data-anker="fg.reiter-fahrten"]').click()); await toastSpur(A2);
  await fuellen(A, { bs: "DC-Neun", fahrer: ma[12].id, fz: "privat", plaetze: 1 }); await anlegenKnopf(A).click(); await A.ruhe();
  const f = (await von("DC-Neun"))[0]; if (!f) throw new Error("Fahrt DC-Neun non créée");
  await karte(K2, f.id).waitFor({ timeout: 60000 });
  const t1 = await toastZahl(A.page), t2 = await toastZahl(A2);
  for (const [k, wer] of [[A, ma[13].id], [K2, ma[14].id]]) { await karte(k, f.id).getByRole("button", { name: /\+ Mitfahrer/ }).click(); await wahl(k.page, wahlBei(karte(k, f.id), /^Mitarbeiter/), wer); }
  const g = A.porte(kvSchreibt(KEY), "vor"); const n0 = A.anfragen.length;
  await Promise.all([karte(A, f.id).locator('button[data-anker="fg-einsteigen"]').click(), karte(K2, f.id).locator('button[data-anker="fg-einsteigen"]').click()]);
  await warte(2500); g.auf(); await A.ruhe();
  const nach = (await von("DC-Neun"))[0];
  mesures.F9 = { mitfahrer: (nach.mitfahrer || []).map((m) => nr(m.maId)), kv: A.anfragen.slice(n0).filter(kvSchreibt(KEY)).map((x) => x.st), toasts1: await toastsAb(A.page, t1), toasts2: await toastsAb(A2, t2) };
  sag("   ", JSON.stringify(mesures.F9));
  if ((nach.mitfahrer || []).length !== 1) faute("F9", `${(nach.mitfahrer || []).length} passagers sur 1 place (deux onglets)`);
  else if (![...mesures.F9.toasts1, ...mesures.F9.toasts2].some((t) => t.typ === "err")) faute("F9", "l'onglet perdant n'a pas été prévenu");
});

const alle = await fahrten();
mesures.schluss = { fahrten: alle.length, version: await version(), doppelteIds: alle.length - new Set(alle.map((f) => f.id)).size, konsoleA: A.konsole.length, konsoleB: B.konsole.length, fremd: b.fremd.length };
sag("\nSCHLUSS", JSON.stringify(mesures.schluss));
sag(fautes.length ? `\nROUGE — ${fautes.length} faute(s) :\n - ` + fautes.join("\n - ") : "\nVERT — aucune faute");
if (nichtGespielt.length) sag("NON JOUÉ :\n - " + nichtGespielt.join("\n - "));
relevé("dispo-c-objekt-fahrgemeinschaft", { ecran: "Fahrgemeinschaften › Fahrten", cle: KEY, mesures, fautes, nonJoue: nichtGespielt });
await b.schluss();
process.exit(fautes.length ? 1 : 0);
