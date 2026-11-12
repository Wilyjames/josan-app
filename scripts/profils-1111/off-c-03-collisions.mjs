// off-c-03 — SONDES DE COLLISION (Playwright, build de prod local, monde de banc PGlite, réseau bloqué hors 127.0.0.1).
// Une saisie = une Kraftstoff-Anfrage d'un Mitarbeiter (motif unique par scénario). Attendu partout : EXACTEMENT
// 1 demande au serveur pour 1 saisie, file vide ensuite (ou entrée visible avec une sortie).
// Scénarios (argument, ou tous) :
//   doppelklick      — deux clics dans le même tour sur « Anfrage senden » (en ligne)
//   antwort-weg      — le serveur écrit, la réponse est coupée ; réseau revenu (rejeu)
//   zwei-tabs        — saisie hors ligne, DEUX onglets du même téléphone, réseau revenu dans les deux
//   online-mehrfach  — saisie hors ligne, réseau revenu, `online` émis 5 fois de suite
//   reload-mitten    — saisie hors ligne, réseau revenu, la 1re écriture du rejeu retenue, F5, puis relâchée
//   fremd-geaendert  — demande A envoyée en ligne ; hors ligne la demande B ; pendant ce temps le bureau change A
//                      (statut + version) ; réseau revenu : A garde le changement du bureau ET B arrive
// Lancer : node scripts/profils-1111/off-c-03-collisions.mjs [scénario]   (code 1 = au moins un ROUGE)
// Relevé : OFFC_MESURE=docs/PROFILS-1111/mesures/off-c-03-collisions.json
import { welt } from "./off-c-boot.mjs";
import { netzSchalter, tankOeffnen, tankAnfrage, file, anfragen, warteBis, urteil } from "./off-c-gestes.mjs";

const NUR = process.argv[2] || null;
const w = await welt();
const netz = netzSchalter(w);
const mess = {};
const zaehlen = async (g) => (await anfragen(w)).filter((a) => a.besonderheitGrund === g).length;
const fuelSchreiben = () => w.schreiben.filter((s) => /fuelreq|kraftstoff/i.test(s.was + s.body)).length;
async function telefon(name, { sw = true } = {}) {
  const ctx = await w.kontext({ name, viewport: { width: 390, height: 844 }, sw });
  const p = await w.seite(ctx);
  await w.anmelden(p, "mitarbeiter");
  if (sw) await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => {});
  await tankOeffnen(p); await p.waitForTimeout(2000);
  return { ctx, p };
}
async function nachlauf(g, p, ms = 30000) {
  await warteBis(async () => (await zaehlen(g)) >= 1 && !(await file(p))["state:fuelreq"], { ms });
  await p.waitForTimeout(6000);
  return { amServer: await zaehlen(g), file: await file(p) };
}

const SZ = {
  async doppelklick() {
    const g = "off-c-03 doppelklick";
    const { ctx, p } = await telefon("dk");
    w.schreiben.length = 0;
    await tankAnfrage(p, g).catch(() => {});            // 1er clic (fonction commune)
    await p.evaluate(() => { const b = document.querySelector("[data-anker=mitarbeiter-kraftstoff-anfrage]"); if (b) b.click(); }); // 2e clic s'il reste
    const r = await nachlauf(g, p);
    await ctx.close();
    return { ok: r.amServer === 1, ...r, ecritures: fuelSchreiben() };
  },
  async "antwort-weg"() {
    const g = "off-c-03 antwort-weg";
    const { ctx, p } = await telefon("aw");
    let coupe = 0; const vorher = w.tor;
    w.tor = async (req) => (req.kontext === "aw" && req.schreiben && /fuelreq|kraftstoff/i.test(req.was + (req.body || "")) && coupe++ === 0 ? "nach_abbruch" : vorher(req));
    w.schreiben.length = 0;
    await tankAnfrage(p, g);
    await p.waitForTimeout(4000);
    w.tor = vorher;
    await p.evaluate(() => window.dispatchEvent(new Event("online")));
    const r = await nachlauf(g, p);
    const text = await p.evaluate(() => document.body.innerText);
    await ctx.close();
    return { ok: r.amServer === 1 && !r.file["state:fuelreq"], ...r, reponsesCoupees: coupe ? 1 : 0, ecritures: fuelSchreiben(), kollisionAEcran: /Kollision|wartet auf dein OK|Prüfen/.test(text) };
  },
  async "zwei-tabs"() {
    const g = "off-c-03 zwei-tabs";
    const { ctx, p } = await telefon("zt");
    const p2 = await ctx.newPage(); await p2.goto(w.APP); await p2.waitForTimeout(6000);
    await netz(ctx, "zt", false);
    await tankAnfrage(p, g);
    await warteBis(async () => (await file(p))["state:fuelreq"], { ms: 30000 });
    w.schreiben.length = 0;
    await netz(ctx, "zt", true);                          // `online` dans les deux onglets
    const r = await nachlauf(g, p);
    const f2 = await file(p2);
    await ctx.close();
    return { ok: r.amServer === 1 && !r.file["state:fuelreq"] && !f2["state:fuelreq"], ...r, file2: f2, ecritures: fuelSchreiben() };
  },
  async "online-mehrfach"() {
    const g = "off-c-03 online-mehrfach";
    const { ctx, p } = await telefon("om");
    await netz(ctx, "om", false);
    await tankAnfrage(p, g);
    await warteBis(async () => (await file(p))["state:fuelreq"], { ms: 30000 });
    w.schreiben.length = 0;
    await netz(ctx, "om", true);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) window.dispatchEvent(new Event("online")); });
    const r = await nachlauf(g, p);
    await ctx.close();
    return { ok: r.amServer === 1 && !r.file["state:fuelreq"], ...r, ecritures: fuelSchreiben() };
  },
  async "reload-mitten"() {
    const g = "off-c-03 reload-mitten";
    const { ctx, p } = await telefon("rm");
    await netz(ctx, "rm", false);
    await tankAnfrage(p, g);
    await warteBis(async () => (await file(p))["state:fuelreq"], { ms: 30000 });
    let loslassen; const halt = new Promise((r) => { loslassen = r; }); let gehalten = 0;
    const vorher = w.tor;
    w.tor = async (req) => { const v = await vorher(req); if (v !== "weiter") return v;
      if (req.kontext === "rm" && req.schreiben && /fuelreq|kraftstoff/i.test(req.was + (req.body || "")) && gehalten++ === 0) { await halt; return "weiter"; } return v; };
    w.schreiben.length = 0;
    await netz(ctx, "rm", true);
    await warteBis(async () => gehalten > 0, { ms: 20000 });
    const reload = p.reload().catch(() => {});
    await p.waitForTimeout(1500);
    loslassen();                                           // le serveur reçoit l'écriture de l'ancienne page
    await reload; await p.waitForTimeout(3000);
    const r = await nachlauf(g, p);
    w.tor = vorher;
    await ctx.close();
    return { ok: r.amServer === 1 && !r.file["state:fuelreq"], ...r, ecritureRetenue: gehalten > 0, ecritures: fuelSchreiben() };
  },
  async "fremd-geaendert"() {
    const gA = "off-c-03 fremd-A", gB = "off-c-03 fremd-B";
    const { ctx, p } = await telefon("fg");
    await tankAnfrage(p, gA);
    await warteBis(async () => (await zaehlen(gA)) === 1 && !(await file(p))["state:fuelreq"], { ms: 30000 });
    await p.waitForTimeout(3000);
    await netz(ctx, "fg", false);
    await tankOeffnen(p).catch(() => {});
    await tankAnfrage(p, gB);
    await warteBis(async () => (await file(p))["state:fuelreq"], { ms: 30000 });
    // le bureau change A (autre utilisateur) : marque + nouvelle version
    const row = (await w.db.query("select value, version from public.app_state where key = 'state:fuelreq'")).rows[0];
    const v = JSON.parse(row.value);
    for (const a of v.anfragen) if (a.besonderheitGrund === gA) a.bueroNotiz = "off-c-03 bureau";
    await w.db.query("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = 'state:fuelreq'", [JSON.stringify(v)]);
    w.schreiben.length = 0;
    await netz(ctx, "fg", true);
    const r = await nachlauf(gB, p, 40000);
    const nachher = await anfragen(w);
    const a = nachher.find((x) => x.besonderheitGrund === gA);
    await ctx.close();
    return { ok: r.amServer === 1 && !!a && a.bueroNotiz === "off-c-03 bureau" && !r.file["state:fuelreq"], ...r,
      changementBureauGarde: !!a && a.bueroNotiz === "off-c-03 bureau", ecritures: fuelSchreiben() };
  },
};

let code = 0;
try {
  for (const [n, f] of Object.entries(SZ)) {
    if (NUR && n !== NUR) continue;
    try { mess[n] = await f(); } catch (e) { mess[n] = { ok: false, fehler: String(e).slice(0, 300) }; }
    console.error(n, JSON.stringify(mess[n]));
    if (!mess[n].ok) code = 1;
  }
} finally { await w.ende(); }
process.exit(urteil("off-c-03-collisions", code === 0, mess, process.env.OFFC_MESURE));
