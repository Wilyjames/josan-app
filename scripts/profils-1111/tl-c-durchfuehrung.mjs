// PROFILS 1111 · Teamleiter · axe C — Durchführungs-Board (state:durchfuehrung, state:eventlog, state:notifv2).
// Scénarios : double tap · deux utilisateurs (lignes différentes / même ligne) · réponse lente · réponse perdue · hors ligne · deux onglets.
// TZ=UTC node scripts/profils-1111/tl-c-durchfuehrung.mjs   → docs/PROFILS-1111/mesures/tl-c-durchfuehrung.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";

const BUERO = { width: 1440, height: 900 };
const aus = { sonde: "tl-c-durchfuehrung", faelle: [] };
const w = await weltStarten();
const ev = async () => { const e = await w.kv("state:eventlog"); return Array.isArray(e?.wert) ? e.wert : []; };
const nt = async () => { const e = await w.kv("state:notifv2"); return Array.isArray(e?.wert) ? e.wert : Object.values(e?.wert || {}); };
const df = async () => { const d = (await w.kv("state:durchfuehrung"))?.wert || {}; const o = {}; for (const [k, v] of Object.entries(d)) for (const [sk, x] of Object.entries(v.schichten || {})) o[sk] = x.st + "/" + x.akteur.replace("P-Rolle-", ""); return o; };
const auf = async (s) => { await menue(s.page, "Durchführung"); await s.page.waitForSelector('[data-anker="df.zeile"]', { timeout: 20000 }); await s.page.waitForTimeout(800); };
const knopf = (s, schicht, anker = "df.durchgefuehrt") => s.page.locator(`[data-anker="df.zeile"][data-such-key$="|${schicht}"] [data-anker="${anker}"]`);
const chip = (s, schicht) => s.page.locator(`[data-anker="df.zeile"][data-such-key$="|${schicht}"] .kf-chip`).first().innerText().catch(() => "(ligne absente)");
const NUR = (process.env.NUR || "").split(",").filter(Boolean);
async function fall(id, titel, erwartet, fn) {
  if (NUR.length && !NUR.includes(id)) return null;
  const e0 = (await ev()).length, n0 = (await nt()).length, t0 = Date.now();
  let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  const l = await ev();
  const r = { id, titel, erwartet, durchfuehrung: await df(), ereignisse: l.slice(e0).map((x) => x.aktion + ":" + (x.details?.schichtKey || x.ref || "")), notifPlus: (await nt()).length - n0, ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}

const tl = await w.sitzung("teamleiter", { viewport: BUERO, name: "TL" });
const el = await w.sitzung("einsatzleiter", { viewport: BUERO, name: "EL" });
await auf(tl); await auf(el);

// C2 — deux utilisateurs, deux lignes, chacun sur une base périmée (temps réel muet pendant le geste)
await fall("C2", "TL ✓ ligne p0 pendant que EL ✓ ligne p1 (bases périmées)", "les deux lignes écrites, 2 évènements", async (t0) => {
  w.echtzeit = false;
  await Promise.all([knopf(tl, "b0:t0:p0").click(), knopf(el, "b0:t0:p1").click()]);
  await tl.page.waitForTimeout(3000); w.echtzeit = true;
  return { schreibenTL: tl.schreibungen(t0, /durchfuehrung/).map((e) => e.methode + " " + e.status), schreibenEL: el.schreibungen(t0, /durchfuehrung/).map((e) => e.methode + " " + e.status) };
});

// « ✗ Nicht durchgeführt » : formulaire dans la ligne (motif obligatoire, liste maison .jw)
const nicht = async (s, schicht) => {
  await knopf(s, schicht, "df.nicht-durchgefuehrt").click();
  const z = s.page.locator(`[data-anker="df.zeile"][data-such-key$="|${schicht}"]`);
  await z.locator(".jw-knopf").click(); await s.page.waitForTimeout(300);
  await s.page.locator("[role=option]").nth(1).click(); await s.page.waitForTimeout(200);
  return z.locator(".kf-lt-form .bst-ok");
};
const alle = async (s) => { await s.page.getByRole("button", { name: "Alle", exact: true }).first().click().catch(() => {}); await s.page.waitForTimeout(400); };

// C3 — même ligne, décisions opposées, EL ne voit pas encore le geste du TL
await fall("C3", "même ligne b0:t1:p2 : TL ✓, puis EL (écran périmé) ✗ Nicht durchgeführt", "une décision tient ; le perdant le SAIT (message) et son écran dit la vérité", async (t0) => {
  w.echtzeit = false;
  const ok = await nicht(el, "b0:t1:p2");                       // EL a déjà ouvert son formulaire
  await knopf(tl, "b0:t1:p2").click(); await tl.page.waitForTimeout(1500);   // TL tranche d'abord
  const elSieht = await chip(el, "b0:t1:p2");
  const okText = await ok.innerText(); const okZu = await ok.isDisabled();
  await ok.click({ timeout: 5000 }).catch(() => {}); await el.page.waitForTimeout(600);
  const toastsEL = await el.toasts(); await el.page.waitForTimeout(2500);
  w.echtzeit = true; for (const s of [tl, el]) s.signal("state:durchfuehrung");
  await tl.page.waitForTimeout(3500); await alle(tl); await alle(el);
  return { okText, okZu, elSahVorher: elSieht, toastsEL, chipTL: await chip(tl, "b0:t1:p2"), chipEL: await chip(el, "b0:t1:p2"), toastsTL: await tl.toasts(), schreibenEL: el.schreibungen(t0, /durchfuehrung/).map((e) => e.methode + " " + e.status) };
});

// remise à zéro des lignes pour la suite (le harnais est le témoin, hors app)
const leeren = async () => { await w.kvSetzen("state:durchfuehrung", () => ({})); await tl.page.waitForTimeout(2500); };

// C4 — réponse lente : ✓ ligne p0 (réponse retenue 4 s), puis ✓ ligne p1 tout de suite
await leeren();
await fall("C4", "TL ✓ p0 (réponse retenue), puis ✓ p1 avant le retour", "les deux lignes écrites, aucune perdue quand la 1re réponse arrive", async (t0) => {
  const los = tl.netz.halten(/(POST|PATCH) \/rest\/v1\/app_state.*state:durchfuehrung/);
  await knopf(tl, "b0:t0:p0").click(); await tl.page.waitForTimeout(400);
  await knopf(tl, "b0:t0:p1").click(); await tl.page.waitForTimeout(1200);
  const pendant = await df(); los(); await tl.page.waitForTimeout(4000);
  return { pendant, schreiben: tl.schreibungen(t0, /durchfuehrung/).map((e) => e.methode + " " + e.status), toasts: await tl.toasts() };
});

// C5 — réponse PERDUE : l'écriture passe en base, le client ne reçoit rien (il rejoue)
await leeren();
await fall("C5", "TL ✓ p0, la réponse du serveur se perd (coupure après écriture)", "1 ligne, 1 évènement, 1 notification — pas 2 (rejeu idempotent)", async (t0) => {
  const weg = tl.netz.antwortVerlieren(/(POST|PATCH) \/rest\/v1\/app_state.*state:(durchfuehrung|eventlog|notifv2)/);
  await knopf(tl, "b0:t0:p0").click(); await tl.page.waitForTimeout(2500); weg();
  await tl.page.waitForTimeout(9000);
  return { schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), toasts: await tl.toasts(), fehler: tl.log.fehler.splice(0) };
});

// C6 — hors ligne : ✓ sans réseau, second tap 6 s plus tard (rien n'a bougé à l'écran ?), puis retour du réseau
await leeren();
await fall("C6", "TL hors ligne : ✓ p1 ; 6 s plus tard ✓ p1 encore si la ligne est toujours « offen » ; puis le réseau revient", "bandeau hors ligne, geste gardé et VISIBLE, UNE écriture au retour (Wortlaut scénario n°20)", async (t0) => {
  await tl.ctx.setOffline(true); const kap = tl.netz.kappen(/./);
  await tl.page.waitForTimeout(1500);
  const lesen = async () => ({ chip: await chip(tl, "b0:t0:p1"), toasts: await tl.toasts(), bandeau: await tl.page.evaluate(() => (document.body.innerText.match(/[^\n]*(Kein Netz|offline|Offline|Verbindung|nicht gesendet|ausstehend|wartet)[^\n]*/g) || []).slice(0, 3)) });
  const tk = Date.now(); await knopf(tl, "b0:t0:p1").click();
  const verlauf = []; for (const ms of [300, 1000, 3000, 6000]) { await tl.page.waitForTimeout(ms - (Date.now() - tk > ms ? ms : Date.now() - tk)); verlauf.push({ ms, ...(await lesen()) }); }
  let zweiterTap = false; if (await knopf(tl, "b0:t0:p1").count()) { await knopf(tl, "b0:t0:p1").click(); zweiterTap = true; }
  await tl.page.waitForTimeout(20000); verlauf.push({ ms: 26000, ...(await lesen()) });
  kap(); await tl.ctx.setOffline(false);
  await tl.page.waitForTimeout(12000);
  return { verlauf, zweiterTap, base: await df(), nachRueckkehr: await lesen(), schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), fehler: tl.log.fehler.splice(0) };
});

// C7 — deux onglets du même Teamleiter : ✓ dans l'onglet 1, ✓ de la MÊME ligne dans l'onglet 2 resté périmé
await leeren();
await fall("C7", "deux onglets TL : onglet 1 ✓ p0 ; onglet 2 (périmé) ✓ p0 aussi", "1 décision, 1 évènement, 1 notification au Mitarbeiter", async (t0) => {
  const p2 = await tl.neueSeite(); const p1 = tl.page;
  await menue(p2, "Durchführung"); await p2.waitForSelector('[data-anker="df.zeile"]');
  w.echtzeit = false;
  await knopf(tl, "b0:t0:p0").click(); await p1.waitForTimeout(1500);
  await p2.locator('[data-anker="df.zeile"][data-such-key$="|b0:t0:p0"] [data-anker="df.durchgefuehrt"]').click(); await p2.waitForTimeout(3000);
  w.echtzeit = true; await p2.close();
  return { schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status) };
});

// C8 — « Alle offenen als durchgeführt bestätigen » : double tap
await leeren();
await fall("C8", "« ✓ Alle offenen als durchgeführt bestätigen (3) » : deux clics dans la même tâche", "3 lignes, 3 évènements, ≤ 2 notifications (une par Schicht confirmée), pas 6", async (t0) => {
  await tl.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.includes("Alle offenen als durchgeführt")); b.click(); b.click(); });
  await tl.page.waitForTimeout(1200);
  const frage = await tl.page.evaluate(() => { const d = document.querySelector("[role=dialog],[role=alertdialog]"); return d ? d.innerText.slice(0, 200) : null; });
  if (frage) { await tl.page.locator("[role=dialog] button,[role=alertdialog] button").filter({ hasText: /Alle bestätigen/ }).first().dblclick().catch(() => {}); }
  await tl.page.waitForTimeout(4000);
  return { frage, schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), toasts: await tl.toasts() };
});
aus.fremd = w.fremd.length;
relevé("tl-c-durchfuehrung.json", aus);
await w.schliessen();
