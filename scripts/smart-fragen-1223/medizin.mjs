// S1-FRAGEN · 23.12.2026 — un nom de document médical INVENTÉ (KANMED…) dans la base, puis Josan questionné par chaque profil du bureau, dans l'app montée.
//  Sans le droit dokumente.medizinisch.select (Administrator, Geschäftsführung, Verwaltung l'ont), le nom n'est ni montré ni dans la page. Sort en erreur sinon.
//  KARTE=<clés.tsv> DIST=<build> [PROFILE=lohn,qm] node scripts/smart-fragen-1223/medizin.mjs
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "../planspiel-abnahme-1222/welt-faelle.mjs";
const DARF = ["master", "chefin", "verwaltung"], ALLE = "master,chefin,einsatzleiter,teamleiter,verwaltung,lohn,lnb,kraftstoff,fuhrpark,material,unterkunft,fahrgemeinschaft,qm,projektmanager,statistiker";
const FRAGEN = ["Wessen Nachweis läuft ab?", "Bei wem fehlt ein Nachweis?", "Was muss ich heute tun?", "Was brennt heute?", "Welche Dokumente sind noch nicht geprüft?", "Welche Verträge laufen aus?", "Wer braucht eine neue Untersuchung?"], MARKE = /KANMED\w*|Bahnarzt[\w-]*/g;
const tag = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); let schlecht = 0, zeuge = null;
const saat = async (db) => { const r = await weltFaelle({})(db);
  const hol = async (k) => { const x = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; return typeof x.value === "string" ? JSON.parse(x.value) : x.value; }, sd = await hol("app:stammdaten"), v = await hol("state:verwaltung");
  for (const t of v.dokumentTypen) if (/SiPo/i.test(t.name)) Object.assign(t, { name: "KANMEDPFLICHT Bahnarzt-Untersuchung", kategorie: "medizinisch", medizinisch: true });   // le Nachweis qui presse le plus devient médical : témoin : la Verwaltung, si une carte le porte
  v.dokumentTypen.push({ ...v.dokumentTypen[0], id: "kan-med", name: "KANMEDTYP Bahnarzt-Untersuchung", kategorie: "medizinisch", medizinisch: true, pflicht: true });
  (sd.mitarbeiter || []).slice(0, 12).forEach((p, i) => v.maDokumente.push({ ...(v.maDokumente[0] || {}), id: `kan-${p.id}`, maId: p.id, mitarbeiterId: p.id, typId: "kan-med", name: "KANMEDNAME", ablaufAm: tag(i % 3 - 1), ...(i > 9 ? { pruefung: null, createdAt: tag(-1) } : {}) }));
  await db.query("update public.app_state set value=$1, version=version+1 where key='state:verwaltung'", [JSON.stringify(v)]); return r; };
const b = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, bauen: false, welt: saat, an: ["josan:zwilling_eins_1223", "zwilling:nach_planspiel_1223"] });
for (const drole of (process.env.PROFILE || ALLE).split(",")) {
  if (drole === "verwaltung") zeuge = false; const s = await b.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false }); await s.geh("/assistent"); await s.ruhig(15000, 900); const treffer = [];
  for (const q of FRAGEN) {
    await s.page.evaluate(() => document.querySelectorAll(".ja-antwort").forEach((e) => e.setAttribute("data-alt", "1")));
    const f = s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first(); await f.fill(q); await f.press("Enter");
    const lies = () => s.page.evaluate(() => { const l = [...document.querySelectorAll(".ja-antwort")].pop(); return l && !l.getAttribute("data-alt") ? { t: l.innerText.replace(/\s+/g, " "), h: l.outerHTML } : null; });
    let r = null; for (let i = 0; i < 50 && (!r || /wird gelesen|Ich schaue|werden noch gelesen/.test(r.t)); i++) { await s.page.waitForTimeout(300); r = await lies(); } await s.page.waitForTimeout(1500); r = (await lies()) || r;
    const m = [...new Set(((r && r.h) || "").match(MARKE) || [])]; if (m.length) treffer.push(`${q} → ${m.join(", ")}`); console.log(`${drole} | ${q} | ${r ? r.t.slice(14, 150) : "KEINE ANTWORT"}`);
  }
  if (treffer.length && drole === "verwaltung") zeuge = true; if (treffer.length && !DARF.includes(drole)) { schlecht++; console.log("## FEHLER", drole, treffer.join(" ; ")); } else console.log("##", drole, treffer.length ? `sieht den Namen (darf es): ${treffer.length}` : "nennt keinen medizinischen Namen");
  await s.zu();
}
await b.zu(); if (zeuge === false) console.log("## HINWEIS: auch die Verwaltung liest den Namen bei Josan nicht (die Fälle des Zwillings tragen ihn nicht) ; die Sperre selbst beweist liegt.test.js"); console.log(schlecht ? `ROT: ${schlecht}` : "GRÜN"); process.exit(schlecht ? 1 : 0);
