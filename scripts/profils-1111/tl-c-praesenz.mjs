// PROFILS 1111 · Teamleiter · axe C — Präsenz-Kontrolle : Ist-Zeiten (state:ist), anwesend/abwesend (state:anwesen).
// Scénarios : deux utilisateurs (lignes différentes / même ligne), temps réel pendant la frappe, Entrée ×2, double tap anwesend.
// TZ=UTC node scripts/profils-1111/tl-c-praesenz.mjs   → docs/PROFILS-1111/mesures/tl-c-praesenz.json
import { weltStarten, menue, relevé } from "./tl-c-lib.mjs";

const BUERO = { width: 1440, height: 900 };
const NUR = (process.env.NUR || "").split(",").filter(Boolean);
const aus = { sonde: "tl-c-praesenz", faelle: [] };
const w = await weltStarten();
const ist = async () => (await w.kv("state:ist"))?.wert || {};
const anw = async () => (await w.kv("state:anwesen"))?.wert || {};
const ev = async () => { const e = await w.kv("state:eventlog"); return Array.isArray(e?.wert) ? e.wert : []; };
const zeile = (s, name) => s.page.locator(`div:has(> .pkx-name b:text-is("${name}"))`).first();
const feld = (s, name, f) => zeile(s, name).locator(`input[aria-label="Ist ${f}"]`);
const auf = async (s) => { await menue(s.page, "Durchführung"); await s.page.waitForSelector(".pkx-name", { timeout: 20000 }); await s.page.waitForTimeout(800); };
// la boîte « Korrektur » (mois clos / heure déjà posée) : on la laisse passer si elle vient
const frageJa = async (s) => { const d = s.page.locator("[role=dialog],[role=alertdialog]").first(); if (await d.count()) { const txt = (await d.innerText()).slice(0, 200); const ta = d.locator("textarea,input[type=text]").first(); if (await ta.count()) await ta.fill("Sonde Kollision"); await d.locator("button").last().click().catch(() => {}); return txt; } return null; };
async function fall(id, titel, erwartet, fn) {
  if (NUR.length && !NUR.includes(id)) return null;
  const e0 = (await ev()).length, t0 = Date.now();
  let extra = {}; try { extra = (await fn(t0)) || {}; } catch (e) { extra = { sondenFehler: String(e).slice(0, 300) }; }
  const r = { id, titel, erwartet, ist: await ist(), ereignisse: (await ev()).slice(e0).map((x) => x.aktion + ":" + (x.akteur || "").replace("P-Rolle-", "")), ...extra };
  aus.faelle.push(r); console.log(JSON.stringify(r)); return r;
}

const tl = await w.sitzung("teamleiter", { viewport: BUERO, name: "TL" });
const el = await w.sitzung("einsatzleiter", { viewport: BUERO, name: "EL" });
await auf(tl); await auf(el);
aus.zeilen = await tl.page.evaluate(() => [...document.querySelectorAll(".pkx-name b")].map((b) => b.innerText));
aus.istVorher = await ist();
console.log("lignes", JSON.stringify(aus.zeilen), JSON.stringify(aus.istVorher));
const A = aus.zeilen[0], B = aus.zeilen[1];

// P1 — deux utilisateurs, deux personnes, bases périmées
await fall("P1", `TL pose Ist bis de ${B} pendant que EL pose Ist bis de ${A} (bases périmées)`, "les deux heures tiennent", async (t0) => {
  w.echtzeit = false;
  await feld(tl, B, "von").fill("07:10"); await feld(el, A, "bis").fill("15:20");
  await Promise.all([feld(tl, B, "von").blur(), feld(el, A, "bis").blur()]);
  await tl.page.waitForTimeout(1200); const fr = [await frageJa(tl), await frageJa(el)];
  await tl.page.waitForTimeout(3000); w.echtzeit = true;
  return { fragen: fr, schreibenTL: tl.schreibungen(t0, /state:ist/).map((e) => e.methode + " " + e.status), schreibenEL: el.schreibungen(t0, /state:ist/).map((e) => e.methode + " " + e.status), toastsTL: await tl.toasts(), toastsEL: await el.toasts() };
});

// P2 — temps réel pendant la frappe : TL est EN TRAIN de taper dans « Ist bis » de B ; EL enregistre une autre heure pour la même personne
await fall("P2", `TL tape « 16:4 » dans Ist bis de ${B} (pas fini) ; EL enregistre 15:45 pour ${B} ; le temps réel arrive chez TL ; TL finit « 16:40 » et sort du champ`, "la frappe du TL n'est pas effacée ; à la sortie, TL apprend que la valeur a changé entre-temps (vorher = 15:45), ou sa valeur l'emporte en le disant", async (t0) => {
  const f = feld(tl, B, "bis"); await f.click(); await f.fill(""); await f.pressSequentially("16:4", { delay: 60 });
  await feld(el, B, "bis").fill("15:45"); await feld(el, B, "bis").blur(); await el.page.waitForTimeout(1000); const frEL = await frageJa(el); await el.page.waitForTimeout(2500);
  const basisNachEL = (await ist()); await tl.page.waitForTimeout(2500);   // le signal temps réel est parti vers TL
  const pendant = { wertImFeld: await f.inputValue().catch(() => "(champ disparu)"), fokus: await tl.page.evaluate(() => document.activeElement && document.activeElement.getAttribute("aria-label")) };
  await f.pressSequentially("0", { delay: 60 }).catch(() => {}); await f.blur().catch(() => {}); await tl.page.waitForTimeout(1000);
  const frTL = await frageJa(tl); await tl.page.waitForTimeout(3000);
  return { frEL, basisNachEL, pendant, frageTL: frTL, feldTLDanach: await f.inputValue().catch(() => "(champ disparu)"), feldELDanach: await feld(el, B, "bis").inputValue().catch(() => "(champ disparu)"), toastsTL: await tl.toasts(), schreibenTL: tl.schreibungen(t0, /state:ist/).map((e) => e.methode + " " + e.status) };
});

// P3 — Entrée ×2 puis sortie du champ : une seule écriture
await fall("P3", `TL : Ist von de ${A} = 06:55, Entrée, Entrée, Tab`, "1 écriture de state:ist, 1 évènement", async (t0) => {
  const f = feld(tl, A, "von"); await f.fill("06:55"); await f.press("Enter"); await f.press("Enter"); await f.press("Tab"); await tl.page.waitForTimeout(1000);
  const fr = await frageJa(tl); await tl.page.waitForTimeout(3000);
  return { frage: fr, schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), toasts: await tl.toasts() };
});

// P4 — double tap « 🟢 anwesend »
await fall("P4", `TL : double tap « 🟢 anwesend » sur ${B}`, "1 écriture de state:anwesen", async (t0) => {
  const a0 = JSON.stringify(await anw());
  await zeile(tl, B).locator("button", { hasText: "anwesend" }).first().dblclick(); await tl.page.waitForTimeout(1000);
  const fr = await frageJa(tl); await tl.page.waitForTimeout(3000);
  return { frage: fr, anwesenVorher: a0, anwesen: await anw(), schreiben: tl.schreibungen(t0).map((e) => e.methode + " " + (e.key || e.pfad) + " " + e.status), toasts: await tl.toasts() };
});

// P5 — même personne, décisions opposées : TL 🟢 anwesend, EL (périmé) 🔴 abwesend
await fall("P5", `${A} : TL « 🟢 anwesend », puis EL (écran périmé) « 🔴 abwesend »`, "le second sait que l'état a changé entre-temps ; pas d'écrasement muet", async (t0) => {
  w.echtzeit = false;
  await zeile(tl, A).locator("button", { hasText: "anwesend" }).first().click(); await tl.page.waitForTimeout(1500); const f1 = await frageJa(tl); await tl.page.waitForTimeout(1500);
  const mitte = (await anw());
  await zeile(el, A).locator("button", { hasText: "abwesend" }).first().click(); await el.page.waitForTimeout(1200);
  const dlg = await el.page.evaluate(() => { const d = document.querySelector("[role=dialog],[role=alertdialog],.pk-grund-form,.kf-lt-form"); return d ? d.innerText.slice(0, 300) : null; });
  const f2 = await frageJa(el); await el.page.waitForTimeout(3000); w.echtzeit = true;
  return { frageTL: f1, anwesenNachTL: mitte, dialogEL: dlg, frageEL: f2, anwesen: await anw(), toastsEL: await el.toasts(), schreibenEL: el.schreibungen(t0, /anwesen/).map((e) => e.methode + " " + e.status) };
});
aus.fremd = w.fremd.length;
relevé("tl-c-praesenz.json", aus);
await w.schliessen();
