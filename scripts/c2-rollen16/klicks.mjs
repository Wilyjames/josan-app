// ============================================================
//  C2-ROLLEN16 · 23.12.2026 — chaque profil PRESSE chaque bouton de chaque écran de son menu (et les boutons neufs que ce clic
//  fait apparaître), dans l'app montée sur la base inventée, droits de production. Relève : refus du serveur (4xx/5xx),
//  phrase de refus apparue après le clic, écran « nicht freigegeben ». Rien ne sort de 127.0.0.1.
//    KARTE=… BANK_TMP=… node scripts/c2-rollen16/klicks.mjs <sortie> <1440|390> <profil> [--seiten a,b] [--teil 1/3] [--je 45]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
import { prodRechtePosen } from "./prod-rechte.mjs";
const [aus, breite, drole] = process.argv.slice(2);
const opt = (n, d = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const NUR = (opt("seiten") || "").split(",").filter(Boolean), [TEIL, VON] = opt("teil", "1/1").split("/").map(Number), JE = +opt("je", 45);
fs.mkdirSync(aus, { recursive: true });
const datei = path.join(aus, `${drole}-${breite}-${TEIL}.json`), raus = { drole, funde: [], klicks: 0, seiten: [] };
const bank = await bankStarten({ karte: process.env.KARTE, ...(process.env.DIST ? { dist: process.env.DIST } : {}), welt: prodRechtePosen });
const s = await bank.sitzung({ drole, breite: +breite, planspiel: false });
s.page.on("dialog", (d) => d.accept().catch(() => {}));
const NEIN = "Keine Berechtigung|keine[nr]? (Zugriff|Recht)|kein (Recht|Zugriff)|nicht (berechtigt|freigegeben|erlaubt)|darf im Bereich|permission|42501|row-level|nur (die|der) [^.]{0,60}(darf|dürfen)";
// texte de refus visible, hors menu
const saetze = () => s.page.evaluate((rx) => { const R = new RegExp(rx, "i"), a = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const e = n.parentElement; if (!e || e.closest("script,style,nav") || !R.test(n.nodeValue) || !e.getClientRects().length) continue; a.add(n.nodeValue.replace(/\s+/g, " ").trim().slice(0, 200)); } return [...a]; }, NEIN).catch(() => []);
const marke = () => s.page.evaluate(() => { const WEG = /abmelden|passwort|hell \/ dunkel|demo|drucken|werksreset|neu laden|link kopieren/i; let i = 0; return [...document.querySelectorAll("button,[role=button],summary")].filter((b) => b.getClientRects().length && !b.closest("nav") && !b.disabled && b.getAttribute("aria-disabled") !== "true").map((b) => { const t = (b.innerText || b.getAttribute("aria-label") || b.title || "").replace(/\s+/g, " ").trim().slice(0, 70); if (!t || WEG.test(t)) return null; b.dataset.r16 = String(i); return { i: i++, t, dialog: !!b.closest('[role=dialog],[aria-modal=true]') }; }).filter(Boolean); }).catch(() => []);
const press = async (t) => { const l = await marke(), z = l.find((x) => x.t === t); if (!z) return null; const ok = await s.page.evaluate((i) => { const b = document.querySelector(`[data-r16="${i}"]`); if (!b) return false; b.click(); return true; }, z.i).catch(() => false); if (!ok) return null; raus.klicks++; await s.page.waitForTimeout(120); await s.ruhig(4000, 200); return l; };
const neuTexte = async (vor) => (await saetze()).filter((x) => !vor.includes(x));
const fund = async (weg, vor) => { const h = [...new Set(s.http4.splice(0))].filter((x) => !/functions\/v1|Bezeichner:/.test(x)), t = await neuTexte(vor), k = s.konsole.splice(0).filter((x) => /pageerror/.test(x)); if (h.length || t.length || k.length) raus.funde.push({ weg, ort: await s.page.evaluate(() => location.pathname).catch(() => "?"), http: h, texte: t, fehler: k }); return h.length + t.length; };
const menue = [...new Set(await s.page.evaluate(() => [...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-view"))))];
const seiten = (NUR.length ? NUR : menue.filter((v) => !["mein_zwilling", "tagesbericht", "konto", "showroom", "assistent"].includes(v))).filter((_, i) => i % VON === TEIL - 1);
const global = new Set((await marke()).map((x) => x.t));
for (const v of seiten) {
  await s.geh("/" + v); await s.ruhig(8000, 500); await fund([v], []);
  const liste = [...new Set((await marke()).map((x) => x.t))].filter((t) => v === "lage" || !global.has(t)).slice(0, JE); raus.seiten.push([v, liste.length]);
  for (const t of liste) {
    if (!(await s.page.evaluate((v) => location.pathname.startsWith("/" + v), v).catch(() => false)) || !(await marke()).some((x) => x.t === t)) { await s.page.keyboard.press("Escape"); await s.geh("/lage"); await s.geh("/" + v); }
    const vor = await saetze(), alt = await press(t); if (!alt) continue;
    await fund([v, t], vor);
    const neu = (await marke()).filter((x) => !alt.some((a) => a.t === x.t) && !/^(✕|×|schließen|abbrechen|zurück)$/i.test(x.t)).slice(0, 5);
    for (const n of neu) { const v2 = await saetze(); if (await press(n.t)) await fund([v, t, n.t], v2); }
    if (await s.page.evaluate(() => !!document.querySelector('[role=dialog],[aria-modal=true]')).catch(() => false)) { await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(100); }
  }
  fs.writeFileSync(datei, JSON.stringify(raus, null, 1));
}
console.log(`${drole} ${breite} ${TEIL}/${VON}: ${raus.klicks} clics, ${raus.funde.length} constats`);
await bank.zu();
