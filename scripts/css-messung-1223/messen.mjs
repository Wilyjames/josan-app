// ============================================================
//  CSS-MESSUNG · 23.12.2026 (ordre du Chef, partie D point 1) — chaque écran, chaque largeur, chaque profil, clair et sombre,
//  avec image. App montée (build de prod local), monde INVENTÉ, aucun hôte réel (scripts/planspiel-abnahme-1222/bank.mjs).
//  Mode d'emploi, exemples et liste des contrôles : LIESMICH.md, à côté.
// ============================================================
import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { spawn } from "node:child_process";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : (process.argv[i + 1] ?? "").startsWith("--") || process.argv[i + 1] === undefined ? "ja" : process.argv[i + 1]; };
const liste = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
export const ARTEN = { seite_breit: "page plus large que l'écran", text_abgeschnitten: "texte coupé", text_ausserhalb: "texte hors de l'écran", uebereinander: "deux textes l'un sur l'autre", von_leiste_verdeckt: "barre fixe qui cache le contenu", schrift_klein: "texte < 12 au téléphone", ziel_klein: "bouton < 44 au téléphone", kontrast: "contraste < 4,5 (grand texte : 3)", kontrast_verlauf: "contraste faible à un bout d'un dégradé : regarder l'image", fenster_ohne_scroll: "fenêtre qu'on ne peut pas défiler", fenster_ohne_schliessen: "fenêtre sans fermeture atteignable", feld_unter_tastatur: "champ caché par le clavier", hundert_vh: "100vh au téléphone", wort_ragt_heraus: "mot qui dépasse sa boîte", tabelle_breit: "tableau plus large que sa place", knopf_zu_hoch: "bouton plus haut que son texte et deux lignes", knopftext_unsichtbar: "texte d'un bouton hors de vue", buchstabenweise: "mot écrit lettre par lettre (< 3 signes par ligne)", name_schmal: "colonne d'un nom sous 10 signes", josan_deckt_knopf: "le rond « J » couvre un bouton", springt: "la page saute au chargement (CLS > 0,1)", nicht_erreicht: "écran non atteint", fehler: "erreur de la page" };
const AUS = path.resolve(arg("aus", "/tmp/css-messung")), BREITEN = liste(arg("breiten", "360,390,768,1024,1440,1906")).map(Number), THEMEN = liste(arg("thema", "hell,dunkel")), TEIL = arg("teil");
if (arg("voll")) process.env.BANK_WELT = "lang"; const WELT = async () => (arg("voll") ? (await import("./welt-lang.mjs")).weltLang() : null);   // la scène pleine
const PROFILE = ["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm", "mitarbeiter"];
const KLASSEN = [["tel", (b) => b <= 414], ["pc", (b) => b > 414]].map(([n, f]) => [n, BREITEN.filter(f)]).filter(([, b]) => b.length);
const MA = ["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"].map((t) => "ma/" + t);

function bericht(dateien) {
  const zeilen = dateien.flatMap((f) => fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map((z) => JSON.parse(z)));
  const g = new Map(), je = new Map(); for (const z of zeilen) for (const b of z.befunde) { const k = b.art + "\t" + b.wer; if (!g.has(k)) g.set(k, { ...b, n: 0, wo: new Set(), breiten: new Set(), themen: new Set() }); const x = g.get(k); x.n++; x.wo.add(z.seite); x.breiten.add(z.breite); x.themen.add(z.thema); }
  for (const z of zeilen) { const k = `${z.profil}\t${z.seite}`; if (!je.has(k)) je.set(k, {}); const o = {}; for (const b of z.befunde) o[b.art] = (o[b.art] || 0) + 1; const c = (je.get(k)[z.breite] ||= {}); c[z.thema] = { n: z.befunde.length, o, bild: z.bild }; }
  const kopf = [...new Set(zeilen.map((z) => z.breite))].sort((a, b) => a - b), md = ["# Mesure CSS, " + new Date().toISOString().slice(0, 16), "", `${zeilen.length} vues mesurées (écran × largeur × thème), ${zeilen.reduce((n, z) => n + z.befunde.length, 0)} constats, ${g.size} causes différentes (même contrôle, même élément).`, "", "## Par contrôle", "", "| Contrôle | constats | causes | écrans |", "|---|---|---|---|"];
  for (const [a, t] of Object.entries(ARTEN)) { const x = [...g.values()].filter((v) => v.art === a); if (x.length) md.push(`| \`${a}\` ${t} | ${x.reduce((n, v) => n + v.n, 0)} | ${x.length} | ${new Set(x.flatMap((v) => [...v.wo])).size} |`); }
  md.push("", "## Par écran (constats clair / sombre)", "", `| Profil | Écran | ${kopf.join(" | ")} |`, `|---|---|${kopf.map(() => "---").join("|")}|`); for (const [k, v] of je) { const [p, s] = k.split("\t"); md.push(`| ${p} | ${s} | ${kopf.map((b) => (v[b] ? THEMEN.map((t) => v[b][t]?.n ?? "–").join(" / ") : "")).join(" | ")} |`); }
  fs.writeFileSync(path.join(AUS, "TABELLE.md"), md.join("\n") + "\n");
  const c = ["# Causes, la plus répandue d'abord : corriger ici, à la source", "", "| Contrôle | Élément | écrans | vues | largeurs | thème | exemple | mesure |", "|---|---|---|---|---|---|---|---|"]; for (const v of [...g.values()].sort((a, b) => b.wo.size - a.wo.size || b.n - a.n)) c.push(`| ${v.art} | \`${v.wer}\` | ${v.wo.size} : ${[...v.wo].slice(0, 5).join(", ")} | ${v.n} | ${[...v.breiten].sort((a, b) => a - b).join(" ")} | ${[...v.themen].join(" ")} | ${v.text.replace(/\|/g, "/")} | ${String(v.wert).replace(/\|/g, "/")} |`);
  fs.writeFileSync(path.join(AUS, "URSACHEN.md"), c.join("\n") + "\n"); fs.writeFileSync(path.join(AUS, "ergebnis.jsonl"), zeilen.map((z) => JSON.stringify(z)).join("\n") + "\n"); return { zeilen, md };
}

if (!TEIL) {   // ── le chef d'orchestre : construit une fois, lance N parts, réunit ──
  if (!arg("karte")) { console.error("--karte <CLES-PROD-1223-H96.tsv> manque (branche reprise/plan-1217, docs/plan-1217/controle/)"); process.exit(2); }
  fs.mkdirSync(path.join(AUS, "bilder"), { recursive: true }); for (const f of fs.readdirSync(AUS)) if (/^teil-\d+\.jsonl$/.test(f)) fs.rmSync(path.join(AUS, f));
  const { appBauen, bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const dist = arg("dist") ? path.resolve(arg("dist")) : appBauen();
  const b0 = await bankStarten({ karte: path.resolve(process.env.PWD || ".", arg("karte")), dist, bauen: false }); await b0.zu();   // le monde inventé est gardé dans un fichier : les parts le relisent
  const N = Number(arg("parallel", Math.max(1, Math.min(3, os.cpus().length - 1)))), t0 = Date.now();
  const codes = await Promise.all(Array.from({ length: N }, (_, i) => new Promise((r) => { const p = spawn(process.execPath, [process.argv[1], ...process.argv.slice(2), "--teil", `${i}/${N}`, "--dist", dist], { stdio: ["ignore", "inherit", "inherit"], cwd: process.env.PWD }); p.on("exit", r); })));
  const { zeilen, md } = bericht(fs.readdirSync(AUS).filter((f) => /^teil-\d+\.jsonl$/.test(f)).map((f) => path.join(AUS, f)));
  console.log(md.slice(0, 26).join("\n")); console.log(`\n${zeilen.length} vues en ${Math.round((Date.now() - t0) / 1000)} s → ${AUS}/TABELLE.md, URSACHEN.md, ergebnis.jsonl, bilder/`); process.exit(codes.some(Boolean) ? 1 : 0);
}

const [NR, VON] = TEIL.split("/").map(Number); const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); const { pruefen, verdeckt, rundKnopf } = await import("./pruefen.js");
const { DISPO_ALLOW, DROLE_START } = await import("../../src/lib/roles.js");
const wunsch = arg("profile", "einmal"), nurSeiten = liste(arg("seiten")); const alleProfile = wunsch === "alle", gewaehlt = alleProfile || wunsch === "einmal" ? PROFILE : liste(wunsch);
// « einmal » : chaque écran une fois, chez le profil dont c'est le métier, sinon la Geschäftsführung ; et l'accueil de chaque profil.
const heim = Object.fromEntries(Object.entries(DROLE_START).filter(([p]) => p !== "master").map(([p, v]) => [v, p]));
const plan = gewaehlt.flatMap((p) => { if (p === "mitarbeiter") return MA.map((s) => [p, s]); const s = [...new Set(["", ...(DISPO_ALLOW[p] || []), "tagesberichte_team", "mein_zwilling", "projektierung"])]; return s.filter((v) => wunsch !== "einmal" || v === "" || (p === "chefin" ? !heim[v] || heim[v] === "chefin" : heim[v] === p) || (p === "verwaltung" && ["schulungen", "urlaubverw"].includes(v)) || (p === "master" && !DISPO_ALLOW.chefin.includes(v) && !["tagesberichte_team", "mein_zwilling", "projektierung"].includes(v))).map((v) => [p, v]); }).filter(([, s]) => !nurSeiten.length || nurSeiten.includes(s || "start"));
// des paquets de 8 écrans au plus, le plus gros profil réparti sur toutes les parts
const pakete = []; for (const [k, br] of KLASSEN) for (const p of gewaehlt) { const s = plan.filter((x) => x[0] === p).map((x) => x[1]); for (let i = 0; i < s.length; i += 8) pakete.push({ k, br, p, seiten: s.slice(i, i + 8) }); }
pakete.sort((a, b) => b.seiten.length * b.br.length - a.seiten.length * a.br.length); const meine = pakete.filter((_, i) => i % VON === NR); if (!meine.length) process.exit(0);
const strom = fs.createWriteStream(path.join(AUS, `teil-${NR}.jsonl`)); const FENSTER = Number(arg("fenster", 0)), BILD = arg("bild", "oben,ende");
const bank = await bankStarten({ karte: path.resolve(process.env.PWD || ".", arg("karte")), dist: arg("dist"), bauen: false, welt: await WELT(), an: liste(arg("an")), ohne: liste(arg("ohne")) });
const DIALOG = `[role=dialog],[role=alertdialog],.modal,.mx-sheet.on,.mx-sheet.offen`;
for (const { k, br, p, seiten } of meine) {
  const s = await bank.sitzung({ drole: p, breite: br[0], planspiel: false, ruhig: 250 }), page = s.page, tel = k === "tel"; await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => { window.__cls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls.push([e.startTime, e.value, (e.sources || []).map((q) => q.node && q.node.nodeType === 1 ? q.node.tagName.toLowerCase() + "." + String(q.node.className?.baseVal ?? q.node.className).trim().split(/\s+/).slice(0, 2).join(".") : "").filter(Boolean)]); }).observe({ type: "layout-shift", buffered: false }); });
  const steht = async (max = 5000) => { let alt = "", gleich = 0; for (const bis = Date.now() + max; Date.now() < bis && gleich < 2;) { const j = await page.evaluate(() => document.documentElement.scrollHeight + "|" + document.getElementsByTagName("*").length + "|" + !!document.querySelector(".laedt,.boot")); gleich = j === alt && j.endsWith("false") ? gleich + 1 : 0; alt = j; await page.waitForTimeout(120); } };
  // au bout pour de vrai : défilement doux et zones rendues à la demande (content-visibility) changent la hauteur en route
  const anfang = () => page.evaluate(async () => { for (let i = 0; i < 6; i++) { scrollTo({ top: 0, behavior: "instant" }); await new Promise((r) => setTimeout(r, 40)); if (scrollY === 0) break; } });
  const ansEnde = () => page.evaluate(async () => { for (let i = 0, alt = -1; i < 12; i++) { scrollTo({ top: 1e7, behavior: "instant" }); await new Promise((r) => setTimeout(r, 50)); const j = Math.round(scrollY); if (j === alt) break; alt = j; } });
  const thema = (t) => page.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; for (const e of document.querySelectorAll("body *")) if (e.childElementCount === 0 && /STAGING · TEST/.test(e.textContent)) { const q = getComputedStyle(e).position === "fixed" ? e : e.parentElement; q.style.display = "none"; q.dataset.messungAus = "ja"; } }, t === "dunkel");
  for (const seite of seiten) {
    const name = seite || "start"; let kopf = []; s.konsole.length = 0; await page.setViewportSize({ width: br[0], height: tel ? 844 : 900 });
    try {
      const t0 = await page.evaluate(() => performance.now()); await anfang(); await s.geh("/" + seite); await steht();
      const da = await page.evaluate(() => location.pathname.split("/").filter(Boolean)); if (seite && da[0] !== seite.split("/")[0]) kopf.push({ art: "nicht_erreicht", wer: name, text: "", wert: "/" + da.join("/") });
      const cls = await page.evaluate((t) => window.__cls.filter((x) => x[0] >= t), t0), summe = cls.reduce((n, x) => n + x[1], 0); if (summe > .1) { const g = cls.sort((a, b) => b[1] - a[1])[0]; kopf.push({ art: "springt", wer: g[2].slice(0, 2).join(" , ") || name, text: "", wert: summe.toFixed(2) }); }
      for (const f of s.konsole.filter((x) => /pageerror/.test(x)).slice(0, 2)) kopf.push({ art: "fehler", wer: name, text: f, wert: "" });
      for (const breite of br) { await page.setViewportSize({ width: breite, height: tel ? 844 : breite >= 1900 ? 1080 : 900 }); await page.waitForTimeout(150); await steht(1500);
        for (const t of THEMEN) {
          await thema(t); await anfang(); const bild = `${p}-${name.replace(/\W/g, "_")}-${breite}-${t}`, foto = (n, o = {}) => page.screenshot({ path: path.join(AUS, "bilder", `${bild}-${n}.jpg`), type: "jpeg", quality: 60, ...o });
          if (/oben/.test(BILD)) await foto("oben"); const r = await page.evaluate(pruefen, { telefon: tel }), extra = [];
          if (/ganz/.test(BILD)) await foto("ganz", { fullPage: true, clip: { x: 0, y: 0, width: breite, height: Math.min(r.mass.hoehe, 6000) } });
          if (t === THEMEN[0]) extra.push(...(await page.evaluate(verdeckt, "oben")));
          await ansEnde(); if (/ende/.test(BILD) && r.mass.bildschirme > 1.05) await foto("ende"); if (t === THEMEN[0]) extra.push(...(await page.evaluate(verdeckt, "ende")));
          if (t === THEMEN[0]) extra.push(...(await page.evaluate(rundKnopf)));
          if (tel && t === THEMEN[0]) extra.push(...(await tastatur(page, breite)));
          strom.write(JSON.stringify({ profil: p, seite: name, breite, thema: t, bild, mass: r.mass, befunde: [...kopf, ...r.befunde, ...extra] }) + "\n"); kopf = [];
        }
        if (FENSTER) await fenster(page, s, { p, name, breite, tel, seite, thema, foto: (n) => page.screenshot({ path: path.join(AUS, "bilder", n + ".jpg"), type: "jpeg", quality: 60 }) });
      }
      process.stderr.write(`[${NR}] ${p} ${k} ${name}\n`);
    } catch (e) { strom.write(JSON.stringify({ profil: p, seite: name, breite: br[0], thema: THEMEN[0], mass: {}, befunde: [{ art: "fehler", wer: name, text: String(e.message).split("\n")[0].slice(0, 160), wert: "mesure" }] }) + "\n"); }
  }
  await s.zu();
}
await new Promise((r) => strom.end(r)); await bank.zu(); process.exit(0);

/** 9 le clavier du téléphone : la fenêtre perd 340 de haut ; le champ choisi doit rester visible et non couvert. */
async function tastatur(page, breite) {
  const n = await page.evaluate(() => { let i = 0; for (const e of document.querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]),textarea")) if (i < 3 && !e.disabled && !e.readOnly && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 20 && e.getBoundingClientRect().left >= 0) e.dataset.messungFeld = i++; return i; }); if (!n) return [];
  await page.setViewportSize({ width: breite, height: 504 }); const aus = [];
  for (let i = 0; i < n; i++) aus.push(...(await page.evaluate((i) => { const e = document.querySelector(`[data-messung-feld="${i}"]`); if (!e) return []; e.scrollIntoView({ block: "nearest" }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1)), ok = r.top >= -1 && r.bottom <= innerHeight + 1 && t && (e.contains(t) || t.contains(e) || t.closest("label")?.contains(e)); const c = (x) => x.tagName.toLowerCase() + "." + String(x.className?.baseVal ?? x.className).trim().split(/\s+/).slice(0, 3).join("."); return ok ? [] : [{ art: "feld_unter_tastatur", wer: c(e), text: e.placeholder || e.getAttribute("aria-label") || "", wert: t ? "sous " + c(t) : "hors de l'écran" }]; }, i)));
  await page.evaluate(() => document.querySelectorAll("[data-messung-feld]").forEach((e) => delete e.dataset.messungFeld)); await page.setViewportSize({ width: breite, height: 844 }); return aus;
}
/** 8 les fenêtres : essaie des boutons de l'écran (monde inventé), mesure chaque fenêtre qui s'ouvre, puis la ferme. */
async function fenster(page, s, { p, name, breite, tel, seite, thema, foto }) {
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); const gesehen = new Set(); let auf = 0;
  const kand = await page.evaluate(() => { const g = new Set(), aus = []; for (const e of document.querySelectorAll(".content button,.macontent button,main button")) { const w = (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim(); const k = (e.className + "|" + w.replace(/\d+/g, "")).slice(0, 90); if (g.has(k) || !e.checkVisibility() || e.disabled || /abmelden|lösch|drucken|export|pdf|download|herunterladen/i.test(w)) continue; g.add(k); e.dataset.messungKnopf = aus.length; aus.push(w); } return aus.slice(0, 60); });
  for (let i = 0; i < kand.length && auf < FENSTER; i++) {
    const vorher = await page.evaluate((d) => document.querySelectorAll(d).length, DIALOG); if (!(await page.evaluate((i) => { const e = document.querySelector(`[data-messung-knopf="${i}"]`); if (!e) return false; e.click(); return true; }, i))) continue; await page.waitForTimeout(260);
    const da = await page.evaluate((d) => { const l = [...document.querySelectorAll(d)].filter((e) => e.checkVisibility() && e.getBoundingClientRect().height > 60); const e = l[l.length - 1]; if (!e) return null; document.querySelectorAll("[data-messung-fenster]").forEach((x) => delete x.dataset.messungFenster); e.dataset.messungFenster = "ja"; return String(e.className) + "|" + (e.getAttribute("aria-label") || e.innerText || "").replace(/[\d\s]+/g, " ").slice(0, 40); }, DIALOG);
    if (da && !gesehen.has(da)) { gesehen.add(da); auf++; await s.ruhig(3000, 200);
      for (const t of THEMEN) { await thema(t); const bild = `${p}-${name.replace(/\W/g, "_")}-${breite}-${t}-fenster${auf}`; await foto(bild); const r = await page.evaluate(pruefen, { telefon: tel, wurzel: "[data-messung-fenster]" });
        const f = await page.evaluate(() => { const e = document.querySelector("[data-messung-fenster]"); if (!e) return []; const r = e.getBoundingClientRect(), c = "." + String(e.className).trim().split(/\s+/).slice(0, 3).join("."), aus = []; const rollt = [e, ...e.querySelectorAll("*")].some((x) => /auto|scroll/.test(getComputedStyle(x).overflowY) && x.scrollHeight > x.clientHeight + 2) || (() => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowY) && q.scrollHeight > q.clientHeight + 2) return true; return false; })(); if ((r.bottom > innerHeight + 2 || r.top < -2) && !rollt) aus.push({ art: "fenster_ohne_scroll", wer: c, text: "", wert: `${Math.round(r.top)} à ${Math.round(r.bottom)} sur ${innerHeight}` });
          const zu = [...e.querySelectorAll("button")].filter((b) => /^(×|✕|✖|x)$|schließen|abbrechen|zurück|fertig|^ok$|später|verstanden/i.test((b.innerText.trim() || b.getAttribute("aria-label") || b.title || "").trim()) || /close|schliess|-zu\b|\bx\b/i.test(b.className)); if (!zu.some((b) => { const q = b.getBoundingClientRect(); const t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return t && (b.contains(t) || t.contains(b)); })) aus.push({ art: "fenster_ohne_schliessen", wer: c, text: "", wert: zu.length ? "bouton hors de vue" : "aucun bouton trouvé" }); return aus; });
        strom.write(JSON.stringify({ profil: p, seite: `${name} › ${kand[i].slice(0, 30)}`, breite, thema: t, bild, mass: r.mass, befunde: [...r.befunde, ...f] }) + "\n"); } }
    const offen = () => page.evaluate((d) => [...document.querySelectorAll(d)].filter((e) => e.checkVisibility()).length, DIALOG); if ((await offen()) > vorher || da) { await page.keyboard.press("Escape"); await page.waitForTimeout(120); if ((await offen()) > vorher) { await page.evaluate(() => { const e = document.querySelector("[data-messung-fenster]"); const b = e && [...e.querySelectorAll("button")].find((x) => /^(×|✕|✖)$|schließen|abbrechen/i.test((x.innerText.trim() || x.getAttribute("aria-label") || "").trim())); if (b) b.click(); }); await page.waitForTimeout(120); } }
    if ((await offen()) > vorher || (await page.evaluate(() => location.pathname.slice(1))).split("/")[0] !== (seite || "").split("/")[0] || !(await page.$(`[data-messung-knopf="${i + 1}"]`))) { await s.geh("/konto"); await s.geh("/" + seite); await page.evaluate(() => { let n = 0; const g = new Set(); for (const e of document.querySelectorAll(".content button,.macontent button,main button")) { const w = (e.innerText || e.getAttribute("aria-label") || e.title || "").replace(/\s+/g, " ").trim(); const k = (e.className + "|" + w.replace(/\d+/g, "")).slice(0, 90); if (g.has(k) || !e.checkVisibility() || e.disabled || /abmelden|lösch|drucken|export|pdf|download|herunterladen/i.test(w)) continue; g.add(k); e.dataset.messungKnopf = n++; } }); }
  }
}
