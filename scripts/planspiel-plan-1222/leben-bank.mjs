// PLAN 1222 · LEBEN — LES TESTS A1 À A8 DE L'AUDIT DU CHEF (§3 bis, « Jetzt »), dans l'app montée, avec le monde INVENTÉ de planspiel-abnahme-1222.
//   node scripts/planspiel-plan-1222/leben-bank.mjs <CLES-PROD-….tsv du bus> [--nur A2,A5] [--breite 390] [--bilder <dossier>] [--kurz]
//   Une ligne par test : numéro, largeur, attendu, obtenu, verdict. Sortie 1 s'il y a un rouge.
//   Un fait nouveau est écrit dans la base du banc (PGlite, en mémoire), puis la ville est réveillée par sa sonnette (PL_APP.pulsRelesen).
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const NUR = arg("--nur") ? new Set(arg("--nur").split(",")) : null, BREITEN = arg("--breite") ? [Number(arg("--breite"))] : [1440, 390], BILDER = arg("--bilder"), KURZ = process.argv.includes("--kurz");
export const PRUEFUNG = [];

/** Ce qui bouge dans la ville : chaque signe posé, chaque animation CSS qui tourne. Installé une fois par page. */
const spaeher = () => {
  const W = window; if (W.__leben) return;
  W.__leben = { ding: [], alt: [] };
  const svg = document.querySelector(".ps1215 .pl-svg");
  new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList) {
    if (n.classList.contains("fx-ding")) W.__leben.ding.push(n), n.__unten = !!n.closest(".fx-unten"); } }).observe(svg, { childList: true, subtree: true });
};
const faktIds = () => window.__leben.ding.map((n) => ({ leben: n.classList.contains("leben-fakt"), wieder: n.classList.contains("leben-wieder"), id: n.dataset.fakt || null, unten: n.__unten }));
const laeuft = () => document.getAnimations().filter((a) => a.playState === "running" && a.effect.target && a.effect.target.closest && a.effect.target.closest(".ps1215 .pl-svg") && a.effect.getComputedTiming().iterations === Infinity).map((a) => a.effect.target.getAttribute("class") || a.effect.target.tagName);
const kamera = () => document.querySelector(".ps1215 .pl-svg .welt, .ps1215 .pl-svg > g[transform]")?.getAttribute("transform") || document.querySelector(".ps1215 .pl-svg")?.getAttribute("viewBox");
const leiste = () => { const e = document.querySelector(".pl-modus"); return e ? { modus: e.dataset.modus, aus: e.hasAttribute("data-aus"), text: e.innerText.replace(/\s+/g, " ").trim(), satz: (e.querySelector(".plm-text") || {}).textContent } : null; };

/** Les dossiers du monde inventé : écrire, puis réveiller la ville comme le ferait la sonnette de l'app. */
function welt(bank) {
  const holen = async (k) => { const v = (await bank.db.query("select value from public.app_state where key = $1", [k])).rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
  const setzen = async (k, w) => { await bank.db.query("select set_config('request.jwt.claims', '', false)"); await bank.db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(w)]); };
  let K0, T0;
  return {
    async merken() { K0 = await holen("state:ketten"); T0 = await holen("state:koordination"); },
    async zurueck() { await setzen("state:ketten", K0); await setzen("state:koordination", T0); },
    /** n nouveaux Vorgänge, copiés d'un dossier inventé qui avance. */
    async neu(n, von = 0) {
      const k = await holen("state:ketten"), t = await holen("state:koordination"), v = K0.find((x) => /materialbestellung/.test(x.id));
      for (let i = von; i < von + n; i++) {
        const id = `${v.id}_probe_${i}`, um = (o) => JSON.parse(JSON.stringify(o).split(v.id).join(id));
        const c = um(v); c.kontext.anlass = `Probe ${i + 1}`; k.push(c); t.todos.push(...T0.todos.filter((x) => x.refId === v.id).map(um));
      }
      await setzen("state:ketten", k); await setzen("state:koordination", t);
    },
  };
}
const wecken = async (s) => { await s.page.evaluate(() => window.PL_APP.pulsRelesen([{ quelle: "app_state", schluessel: "state:ketten" }, { quelle: "app_state", schluessel: "state:koordination" }])); await s.ruhig(); await s.page.waitForTimeout(2600); };

export async function pruefen(bank, breite) {
  const w = welt(bank); await w.merken();
  const auf = async (opt = {}) => { const s = await bank.sitzung({ breite, ...opt }); await s.page.waitForSelector(".pl-modus", { timeout: 30000 }); await s.page.evaluate(spaeher); await s.ruhig(); await s.page.waitForTimeout(2500); return s; };
  const an = (nr) => !NUR || NUR.has(nr);
  const sag = (nr, erwartet, erhalten, gut) => { const z = { nr, breite, erwartet, erhalten, gut: !!gut }; PRUEFUNG.push(z); console.log(`${gut ? "GRÜN" : "ROT "} ${nr} ${breite} · ${erwartet} · ${typeof erhalten === "string" ? erhalten : JSON.stringify(erhalten)}`); };
  const bild = async (s, name) => { if (BILDER) await s.bild(path.join(BILDER, `leben-${name}-${breite}.png`)); };
  const geste = async (s, name) => { const p = s.page; if (breite < 760 && !(await p.locator(".pl-modus[data-offen]").count())) await p.locator(".plm-mehr").click(); await p.locator(".pl-modus button", { hasText: name }).first().click(); await p.waitForTimeout(300); };

  if (["A1", "A2", "A4", "A6", "A8"].some(an)) {
    const s = await auf(), p = s.page; let neuGeschrieben = [];
    try {
      if (an("A1")) {
        const k0 = await p.evaluate(kamera), n0 = (await p.evaluate(faktIds)).length; await wecken(s); await p.waitForTimeout(KURZ ? 12000 : 60000);
        const d = (await p.evaluate(faktIds)).length - n0, a = await p.evaluate(laeuft), z = await p.evaluate(() => document.querySelectorAll(".leben-zeuge > g").length), m = await p.evaluate(leiste);
        sag("A1", "60 s sans fait nouveau : aucun signe, aucune boucle, cadrage tenu, mode et heure écrits", { signes: d, boucles: a.length, temoin: z, cadrage: k0 === (await p.evaluate(kamera)), ligne: m.text.slice(0, 60) }, d === 0 && !a.length && k0 === (await p.evaluate(kamera)) && m.modus === "jetzt" && /Jetzt \d\d:\d\d Uhr/.test(m.text));
        await bild(s, "ruhe");
      }
      if (an("A2")) {
        const n0 = (await p.evaluate(faktIds)).length; await w.neu(1); await wecken(s); if (BILDER) await bild(s, "neu"); await wecken(s); await wecken(s); await p.waitForTimeout(2500);
        const f = (await p.evaluate(faktIds)).slice(n0), m = await p.evaluate(leiste); await geste(s, "Letzte Änderung"); const l = await p.locator(".plm-blatt h3").first().innerText(); await bild(s, "letzte");
        const nochmal = f.length, schrieb = s.schreiben.length; await p.locator(".plm-blatt li > button").first().click(); await p.waitForTimeout(900); const g = (await p.evaluate(faktIds)).slice(n0 + nochmal);
        await geste(s, "Warum"); const warum = await p.locator(".plm-blatt").innerText(); await bild(s, "warum"); await p.keyboard.press("Escape"); await geste(s, "Diesem Vorgang folgen"); const folgt = (await p.evaluate(leiste)).satz, ring = await p.evaluate(() => document.querySelectorAll(".leben-folge").length); await geste(s, "Nicht mehr folgen"); neuGeschrieben = s.schreiben.slice(schrieb).filter((x) => !/_(lesen|stand|wirksam|versioniert)$/.test(x.pfad)).map((x) => x.pfad);
        sag("FOLGEN", "« Diesem Vorgang folgen » : la ligne dit où il est, un anneau fixe", { folgt, ring }, /^Du folgst: /.test(folgt) && ring === 1);
        sag("A2", "le même fait relu trois fois : un passage, compté une fois ; revu sur demande avec un signe creux ; « Warum? » dit la cause", { passages: f.length, sousLesNoms: f.every((x) => x.unten), compte: l, ligne: m.satz, revu: g.map((x) => x.wieder), warum: warum.replace(/\s+/g, " ").slice(0, 120) },
          f.length === 1 && f[0].leben && !f[0].wieder && f[0].unten && /^1 Änderung,/.test(l) && g.length === 1 && g[0].wieder && /Grund/.test(warum) && /Wann/.test(warum));
      }
      for (const [i, n] of (an("A4") ? [[0, 10], [1, 100]] : [])) {
        const n0 = (await p.evaluate(faktIds)).length; await w.neu(n, 10 + i * 200); await wecken(s);
        const f = (await p.evaluate(faktIds)).slice(n0), m = await p.evaluate(leiste); await geste(s, "Letzte Änderung"); const erste = (await p.locator(".plm-blatt li").first().innerText()).replace(/\s+/g, " "); await p.locator(".plm-blatt li details summary").first().click(); const einzeln = await p.locator(".plm-blatt li details").first().locator("li").count(); await bild(s, `viele${n}`); await geste(s, "Letzte Änderung"); await geste(s, "Warum"); const alles = (await p.locator(".plm-blatt").innerText()).replace(/\s+/g, " "); await geste(s, "Warum");
        sag("A4", `${n} faits proches : un seul signe groupé, total exact, détail lisible`, { signes: f.length, ligne: m.satz, erste: erste.slice(0, 60), einzeln, warum: alles.slice(0, 260) }, f.length >= 1 && f.length <= 3 && m.satz.startsWith(`${n} × `) && einzeln === n);
      }
      if (an("A6")) {
        const k0 = await p.evaluate(kamera); const n0 = (await p.evaluate(faktIds)).length;
        await p.evaluate(() => window.PL_APP.zeitSetzen("w:-1")); await s.ruhig(); await p.waitForTimeout(2600); const v = await p.evaluate(leiste); await bild(s, "verlauf"); await w.neu(1, 900); await wecken(s); const v2 = await p.evaluate(leiste);
        await p.locator(".pl-zeit button", { hasText: /^Jetzt$/ }).click(); await s.ruhig(); await p.waitForTimeout(3000); const m = await p.evaluate(leiste), d = (await p.evaluate(faktIds)).length - n0;
        sag("A6", "autre semaine : « Verlauf » écrit et distinct, rien ne défile ; « Zurück zu Jetzt » rend l'état et le cadrage, l'arrivé entre-temps est annoncé", { v: v.text.slice(0, 70), v2: v2.modus, retour: m.satz, signes: d, cadrage: k0 === (await p.evaluate(kamera)) }, v.modus === "verlauf" && v2.modus === "verlauf" && m.modus === "jetzt" && d === 0 && k0 === (await p.evaluate(kamera)) && /^Nachgeholt: 1 Änderung$/.test(m.satz));
      }
      if (an("A8")) {
        if (breite < 760 && !(await p.locator(".pl-modus[data-offen]").count())) await p.locator(".plm-mehr").click();
        const r = await p.evaluate(() => { const e = document.querySelector(".pl-modus"), alle = [...e.querySelectorAll("button,.plm-modus,.plm-text")].filter((x) => x.getBoundingClientRect().width > 0), z = e.getBoundingClientRect();
          const fremd = [...document.querySelectorAll(".pl-titel,.pl-zeit,.pl-werk,.pl-seit-platz>*")].map((x) => x.getBoundingClientRect()).filter((q) => q.width && q.left < z.right - 1 && q.right > z.left + 1 && q.top < z.bottom - 1 && q.bottom > z.top + 1).length;
          const kante = alle.filter((x) => x.matches("button") && x.scrollWidth > x.clientWidth + 1).length; return { kante, breit: document.documentElement.scrollWidth - innerWidth, klein: alle.filter((x) => parseFloat(getComputedStyle(x).fontSize) < 12).length, raus: alle.filter((x) => { const q = x.getBoundingClientRect(); return q.right > innerWidth || q.left < 0; }).length, ueberdeckt: fremd, hoehe: Math.round(z.height) }; });
        sag("A8", "la ligne se lit : rien ne déborde, rien ne la couvre, ≥ 12 px", r, !r.kante && r.breit <= 0 && !r.klein && !r.raus && !r.ueberdeckt);
      }
      const ko = s.konsole.filter((x) => !/Failed to load resource/.test(x)); sag("KONSOLE", "aucune erreur", ko, !ko.length);
      sag("SCHREIBT", "les gestes de la ligne n'écrivent rien", neuGeschrieben, !neuGeschrieben.length);
    } finally { await s.zu(); await w.zurueck(); }
  }
  if (an("A5")) {
    const s = await auf(), p = s.page;
    try {
      await s.ctx.setOffline(true); await p.waitForTimeout(3000); const aus = await p.evaluate(leiste); await bild(s, "aus"); await w.neu(2, 1200); const n0 = (await p.evaluate(faktIds)).length;
      await s.ctx.setOffline(false); await p.waitForTimeout(1500); await wecken(s); const m = await p.evaluate(leiste), d = (await p.evaluate(faktIds)).length - n0; await bild(s, "nachgeholt");
      sag("A5", "coupure : « Unterbrochen » et l'heure du dernier état ; au retour, rattrapage annoncé, sans défilé", { aus: aus.text.slice(0, 60), zurueck: m.satz, signes: d }, aus.aus && /Unterbrochen\s*Stand \d\d:\d\d Uhr/.test(aus.text) && !m.aus && /^Nachgeholt: 2 Änderungen/.test(m.satz) && d === 0);
    } finally { await s.zu(); await w.zurueck(); }
  }
  if (an("A7")) {
    const s = await auf(), p = s.page;
    try {
      await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForTimeout(500); const n0 = (await p.evaluate(faktIds)).length; await w.neu(1, 1500); await wecken(s);
      const d = (await p.evaluate(faktIds)).length - n0, ank = await p.evaluate(() => document.querySelectorAll(".leben-ankunft > *").length), m = await p.evaluate(leiste);
      await p.locator(breite < 760 ? ".plm-mehr" : ".plm-gesten button").first().focus(); const weg = []; for (let i = 0; i < 6; i++) { weg.push(await p.evaluate(() => document.activeElement.textContent.trim())); await p.keyboard.press(i === 0 && breite < 760 ? "Enter" : "Tab"); if (i === 0 && breite < 760) await p.keyboard.press("Tab"); }
      await p.locator(".pl-modus button", { hasText: "Warum" }).focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(300); const t = await p.locator(".plm-blatt").innerText(); await p.keyboard.press("Escape"); const zu = await p.locator(".plm-blatt").count();
      sag("A7", "mouvement réduit et clavier : aucun trajet, le repère d'arrivée, et cause, ordre, source, action lisibles sans animation", { trajets: d, repere: ank, ligne: m.satz, tab: weg, warum: t.replace(/\s+/g, " ").slice(0, 160) }, d === 0 && ank === 1 && /gestartet/.test(m.satz) && ["Letzte Änderung", "Warum?", "Diesem Vorgang folgen"].every((x) => weg.includes(x)) && /Grund/.test(t) && /Woher/.test(t) && /Vorgang öffnen/.test(t) && zu === 0);
    } finally { await s.zu(); await w.zurueck(); }
  }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const bank = await bankStarten({ karte: process.argv[2], an: ["planspiel:plan_konzept_1222"] });
  try { for (const b of BREITEN) await pruefen(bank, b); } finally { await bank.zu(); }
  const rot = PRUEFUNG.filter((x) => !x.gut); console.log(`${PRUEFUNG.length - rot.length}/${PRUEFUNG.length} grün`); process.exit(rot.length ? 1 : 0);
}
