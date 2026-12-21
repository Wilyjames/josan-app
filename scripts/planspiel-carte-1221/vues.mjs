// K-PLANSPIEL-CARTE · 21.12.2026 — les vues capturées (une capture = un endroit du Planspiel). `tun(page)` y mène.
const reiter = (k) => async (p) => { await p.click(`button[data-frage="${k}"]`); await p.waitForTimeout(900); };
const ort = (id) => async (p) => {
  const ok = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
    for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
  if (!ok) throw new Error(`lieu ${id} introuvable`);
  await p.waitForTimeout(2500);
};
const unter = (sel) => async (p) => { await p.waitForSelector(sel, { timeout: 30000 }); await p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "start" }), sel); await p.waitForTimeout(800); };
const knopf = (sel, re) => async (p) => { await unter(sel)(p); const n = await p.evaluate(([s, r]) => { const blk = [...document.querySelectorAll(`${s} .v2e-block`)].find((x) => new RegExp(r).test(x.innerText)); const b = blk ? blk.querySelector("button") : [...document.querySelectorAll(`${s} button`)].find((x) => new RegExp(r).test(x.innerText)); if (!b) return null; b.click(); return b.innerText; }, [sel, re]); if (!n) throw new Error(`bouton ${re} absent`); await p.waitForTimeout(1500); await p.evaluate(() => { const d = document.querySelector(".v2e > :last-child"); if (d) d.scrollIntoView({ block: "start" }); }); return n; };
export const VUES = [
  { id: "01-ueberblick", titel: "Planspiel › Überblick (la ville)", tun: reiter("ueberblick") },
  { id: "02-laeuft", titel: "Planspiel › Läuft", tun: reiter("laeuft") },
  { id: "03-mein-platz", titel: "Planspiel › Mein Platz", tun: reiter("platz") },
  { id: "04-wenn", titel: "Planspiel › Wenn?", tun: reiter("wenn") },
  { id: "05-einstellen", titel: "Planspiel › Einstellen", tun: reiter("stellen") },
  { id: "06-v2-stadt", query: "stadt", titel: "Planspiel › sous la ville (montage du composant) : couche V2 « Verdikte auf den Baustellen »", tun: unter(".v2e"), text: ".v2e" },
  { id: "07-v2-zwei-baustellen", query: "stadt", titel: "Planspiel › sous la ville › « Zwei Baustellen, ein Mitarbeiter »", tun: knopf(".v2e", "Zwei Baustellen"), text: ".v2e" },
  { id: "08-v2-krise-abc", query: "stadt", titel: "Planspiel › sous la ville › « Krise A · B · C »", tun: knopf(".v2e", "Krise"), text: ".v2e" },
  { id: "09-steuerpult", titel: "Planspiel › sous la ville : Steuerpult", tun: unter(".ps-pult"), text: ".ps-pult" },
  { id: "10-baustelle", titel: "Planspiel › Karte › maison Baustelle A › intérieur", tun: ort("bs.A"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "11-netz", titel: "Planspiel › Karte › « Netz der Abläufe »", tun: ort("netz"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "12-zwilling", titel: "Planspiel › Karte › « Der Zwilling »", tun: ort("zw.tuerme"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "13-stoerungen", titel: "Planspiel › Karte › « Störungen »", tun: ort("rk.stoerung"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "14-kanal", titel: "Planspiel › Karte › « Kommunikation » (Signal)", tun: ort("ort.kanal"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "15-vorausschau", titel: "Planspiel › Karte › « Vorausschau »", tun: ort("org.voraus"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "16-gedaechtnis", titel: "Planspiel › Karte › « Gedächtnis »", tun: ort("org.gedaechtnis"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "17-probe", titel: "Planspiel › Karte › « Probe »", tun: ort("org.sim"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "18-gare-g4", titel: "Planspiel › Karte › gare 4 « Durchgeführt »", tun: ort("g4"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "19-zeit", titel: "Planspiel › Karte › « Zeit »", tun: ort("ort.zeit"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "20-mitarbeiter", titel: "Planspiel › Karte › « Der Mitarbeiter macht die Stunde »", tun: ort("prof.mitarbeiter"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "21-quartiere", titel: "Planspiel › en-tête › bouton « Quartiere »", tun: async (p) => { await p.click("text=Quartiere"); await p.waitForTimeout(2500); }, text: ".pli, .pl-innen, body" },
  { id: "22-liste", titel: "Planspiel › bascule « Liste »", tun: async (p) => { await p.click("button:has-text('Liste')"); await p.waitForTimeout(1500); } },
  // { id: "23-baustellen" (retirée : le bouton n'ouvre pas de vue propre dans la scène)
  { id: "x23", skip: true, titel: "Planspiel › Baustellen", tun: async (p) => { const b = await p.$("button[data-frage='baustellen']"); if (b) await b.click(); else await p.click("button:has-text('stellen'):not([data-frage='stellen'])"); await p.waitForTimeout(1500); } },
  { id: "24-kw-zurueck", titel: "Planspiel › en-tête › KW ‹ (une autre semaine, Zeitregler)", tun: async (p) => { await p.click("button:has-text('‹')"); await p.waitForTimeout(1500); } },
  { id: "25-unterkunft", titel: "Planspiel › Karte › maison « Unterkunft » › intérieur", tun: ort("prof.unterkunft"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "26-verwaltung", titel: "Planspiel › Karte › maison « Verwaltung » › intérieur (jumeau d'un bureau)", tun: ort("prof.verwaltung"), text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
  { id: "27-netz-einstellen", titel: "Planspiel › Karte › « Der Zwilling » › Einstellen", tun: async (p) => { await ort("zw.tuerme")(p); await p.click("button:has-text('Einstellen') >> nth=-1"); await p.waitForTimeout(1500); }, text: ".pli, .pl-innen, .pl-seite:not([hidden])" },
];
