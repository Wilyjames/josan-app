// PLAN 1222 · LEBEN — LES TESTS A1 À A8 (sans A3, le « Verlauf » : ROUGES-SUITE) DE L'AUDIT DU CHEF (§3 bis, « Jetzt »), dans l'app montée, avec le monde INVENTÉ de planspiel-abnahme-1222.
//   node scripts/planspiel-plan-1222/leben-bank.mjs <CLES-PROD-….tsv du bus> [--nur A2,A5] [--breite 390] [--bilder <dossier>] [--kurz]
//   Une ligne par test : numéro, largeur, attendu, obtenu, verdict. Sortie 1 s'il y a un rouge.
//   Un fait nouveau est écrit dans la base du banc (PGlite, en mémoire), puis la ville est réveillée par sa sonnette (PL_APP.pulsRelesen).
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const NUR = arg("--nur") ? new Set(arg("--nur").split(",")) : null, BREITEN = arg("--breite") ? [Number(arg("--breite"))] : [1440, 390], BILDER = arg("--bilder"), KURZ = process.argv.includes("--kurz");
export const PRUEFUNG = [];

/** Ce qui bouge dans la ville : chaque signe et chaque étiquette datée posés, et le temps de calcul. Installé une fois par page. */
const spaeher = () => {
  const W = window; if (W.__leben) return;
  const L = (W.__leben = { ding: [], text: [], schild: [], fern: 0, laenge: 0 });
  const schild = (t, g) => {
    if (g.lastChild !== t.parentNode) { L.text.push(t.data); return; }
    L.text[L.text.length - 1] += ` · ${t.data}`;
    requestAnimationFrame(() => { const r = g.getBoundingClientRect(), b = document.querySelector(".ps1215 .pl-svg").getBoundingClientRect(); if (r.width) L.schild.push({ drin: r.left >= b.left - 1 && r.right <= b.right + 1, hoch: Math.round(t.parentNode.getBoundingClientRect().height) }); });
  };
  new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) {
    if (n.classList && ["fx-ding", "fx-hand"].some((k) => n.classList.contains(k))) L.ding.push({ unten: !!n.closest(".fx-unten") });
    const g = n.nodeName === "#text" && n.parentNode && n.parentNode.closest && n.parentNode.closest(".fakt"); if (g) schild(n, g);
  } }).observe(document.querySelector(".ps1215 .pl-svg"), { childList: true, subtree: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) L.laenge += e.duration; }).observe({ entryTypes: ["longtask"] });
  const alt = SVGPathElement.prototype.getPointAtLength; SVGPathElement.prototype.getPointAtLength = function (x) { L.fern += 1; return alt.call(this, x); };
};
const stand = () => { const L = window.__leben; return { signes: L.ding.length, unten: L.ding.every((x) => x.unten), textes: [...L.text], schild: L.schild.slice(-1)[0] || null, fern: L.fern, lang: Math.round(L.laenge) }; };
const laeuft = () => document.getAnimations().filter((a) => a.playState === "running" && a.effect.target && a.effect.target.closest && a.effect.target.closest(".ps1215 .pl-svg") && a.effect.getComputedTiming().iterations === Infinity).map((a) => a.effect.target.getAttribute("class") || a.effect.target.tagName);
const kamera = () => { const c = window.PL.karte.kamera(); return [c.x, c.y, c.k].map((v) => v.toFixed(3)).join("|"); };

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
  const auf = async (opt = {}) => { const s = await bank.sitzung({ breite, ...opt }); await s.page.waitForSelector(".pl[data-leben]", { timeout: 30000 }); await s.ruhig(); await s.page.waitForTimeout(6000); await s.page.evaluate(spaeher); return s; };
  const an = (nr) => !NUR || NUR.has(nr);
  const sag = (nr, erwartet, erhalten, gut) => { const z = { nr, breite, erwartet, erhalten, gut: !!gut }; PRUEFUNG.push(z); console.log(`${gut ? "GRÜN" : "ROT "} ${nr} ${breite} · ${erwartet} · ${JSON.stringify(erhalten)}`); };
  const bild = async (s, name) => { if (BILDER) await s.bild(path.join(BILDER, `leben-${name}-${breite}.png`)); };
  /** Ce qui est arrivé pendant `f`. */
  const waehrend = async (s, f) => { const a = await s.page.evaluate(stand), k = await s.page.evaluate(kamera); await f(); const b = await s.page.evaluate(stand); return { signes: b.signes - a.signes, unten: b.unten, textes: b.textes.slice(a.textes.length), ...(b.textes.length > a.textes.length ? { schild: b.schild } : {}), fern: b.fern - a.fern, lang: b.lang - a.lang, cadrage: k === (await s.page.evaluate(kamera)) }; };

  if (["A1", "A2", "A4", "A6", "A8"].some(an)) {
    const s = await auf(), p = s.page;
    try {
      if (an("A1")) {
        const r = await waehrend(s, async () => { await wecken(s); await p.waitForTimeout(KURZ ? 12000 : 60000); }), a = await p.evaluate(laeuft); await bild(s, "ruhe");
        sag("A1", "60 s sans fait nouveau, données relues : aucun signe, aucune boucle, cadrage tenu, la carte ne calcule rien au repos", { ...r, boucles: a }, !r.signes && !r.textes.length && !a.length && r.cadrage && r.fern < 60);   // quelques mesures à la relecture ; en boucle : des milliers
      }
      if (an("A2")) {
        const r = await waehrend(s, async () => { await w.neu(1); await wecken(s); await bild(s, "neu"); await wecken(s); await wecken(s); await p.waitForTimeout(2500); });
        sag("A2", "le même fait relu trois fois : un signe, une étiquette avec son heure, sous les noms", r, r.signes <= r.textes.length && r.unten && r.textes.filter((t) => /^Material/.test(t) && /erkannt um \d\d:\d\d Uhr$/.test(t)).length === 1 && r.schild.drin && r.schild.hoch >= 11);   // le journal de l'app peut dire autre chose au même moment
      }
      for (const [i, n] of (an("A4") ? [[0, 10], [1, 100]] : [])) {
        const r = await waehrend(s, async () => { await w.neu(n, 10 + i * 200); await wecken(s); await bild(s, `viele${n}`); await p.waitForTimeout(3000); });
        sag("A4", `${n} faits proches : un seul signe groupé qui dit le total exact`, r, r.signes <= r.textes.length && r.textes.length <= 3 && r.textes.filter((t) => t.startsWith(`${n} × `)).length === 1);
      }
      if (an("A6")) {
        const r = await waehrend(s, async () => { await p.evaluate(() => window.PL_APP.zeitSetzen("w:-1")); await s.ruhig(); await p.waitForTimeout(2600); await w.neu(1, 900); await wecken(s);
          await p.locator(".pl-zeit button", { hasText: /^Jetzt$/ }).click(); await s.ruhig(); await p.waitForTimeout(3500); });
        sag("A6", "une autre semaine puis « Jetzt » : rien ne défile comme nouveau, le cadrage d'avant revient", r, !r.signes && !r.textes.length && r.cadrage);
      }
      if (an("A8")) {
        await p.evaluate(() => { const K = window.PL.karte, c = K.kamera(); K.fliegen({ x: c.x + 260, y: c.y + 160, k: 1.1 }, 0); }); await p.waitForTimeout(500);
        const r = await waehrend(s, async () => { await wecken(s); await wecken(s); });
        sag("A8", "la personne a déplacé la carte, une fiche est ouverte : deux relectures ne la déplacent pas", r, r.cadrage);
      }
      const ko = s.konsole.filter((x) => !/Failed to load resource/.test(x)); sag("KONSOLE", "aucune erreur", ko, !ko.length);
    } finally { await s.zu(); await w.zurueck(); }
  }
  if (an("A5")) {
    const s = await auf(), p = s.page;
    try {
      let aus = ""; const r = await waehrend(s, async () => { await s.ctx.setOffline(true); await p.waitForTimeout(3000); aus = await s.text(".pl-titel"); await bild(s, "aus"); await w.neu(2, 1200); await s.ctx.setOffline(false); await p.waitForTimeout(1500); await wecken(s); });
      const n = await p.evaluate(() => window.PL_APP.planLeben.lage().nachgeholt);
      sag("A5", "coupure : le direct est dit interrompu avec l'heure du dernier état ; au retour rien ne défile comme si c'était maintenant", { ...r, aus: aus.replace(/\s+/g, " "), nachgeholt: n && n.anzahl }, /(Offline|unterbrochen).*\d\d:\d\d/i.test(aus) && !r.signes && !r.textes.length && n && n.anzahl === 2);
    } finally { await s.zu(); await w.zurueck(); }
  }
  if (an("AUS")) {   // clé éteinte : la ville d'hier, ses mouvements compris
    const K = "planspiel:plan_konzept_1222"; await bank.kartePosen([], [K]); const s = await bank.sitzung({ breite }), p = s.page;
    try {
      await s.ruhig(); await p.evaluate(spaeher); for (let i = 0; i < 8; i++) { await p.evaluate(() => window.PL.karte.wecken()); await p.waitForTimeout(2000); } const r = await p.evaluate(stand), h = await p.evaluate(() => ({ leben: !!document.querySelector("[data-leben],#ps1222-leben,.fx-unten") || !!window.PL_APP.planLeben, plan: !!document.querySelector("[data-plan1222]") }));
      sag("AUS", "clé AUS : rien de leben/ n'est posé, les mouvements d'hier continuent", { ...h, signes: r.signes }, !h.leben && !h.plan && r.signes > 0);
    } finally { await s.zu(); await bank.kartePosen([K], []); }
  }
  if (an("V")) {   // AU-5.13, AU-5.14 : trois dossiers, vrais clics
    const s = await auf(), p = s.page;
    try {
      await p.click('.pl-fragen [data-frage="laeuft"]'); await p.waitForTimeout(1500);
      for (let i = 0; i < 3; i++) {
        const z = p.locator(".pab-vorgang").nth(i * 2), name = (await z.innerText()).split("\n")[0]; await z.click(); await p.waitForTimeout(700);
        const t = (await s.text(".pab-fiche")).replace(/\s+/g, " "), oben = await p.evaluate(() => { const f = document.querySelector(".pab-fiche").getBoundingClientRect(), b = document.querySelector(".pab-fiche").closest(".pl-blatt-i").getBoundingClientRect(); return Math.round(f.top - b.top); }); await bild(s, `vorgang${i + 1}`);
        sag("V", "la fiche dit : étape, titulaire, remplaçant, délai prévu et observé, condition de fin, liens ; une attente dit sa relance", { name, oben, fiche: t.slice(0, 700) }, oben >= 0 && oben < 160 && ["Schritt", "Zuständig heute", "Vertretung", "Dauer des Schritts", "Fertig, wenn", "Wird gestartet durch", "Am Ende meldet er", "Ergänzt die Kette"].every((x) => t.includes(x)) && (/Läuft/.test(t.slice(0, 200)) || t.includes("Nächste Erinnerung")));
        const zu = p.locator(".pab-zurueck").first(); await zu.click(); await p.waitForTimeout(500);
      }
    } finally { await s.zu(); }
  }
  if (an("A7")) {
    const s = await auf(), p = s.page;
    try {
      await p.emulateMedia({ reducedMotion: "reduce" }); await p.waitForTimeout(500);
      const r = await waehrend(s, async () => { await w.neu(1, 1500); await wecken(s); });
      sag("A7", "mouvement réduit : aucun trajet, l'étiquette datée dit le fait", r, !r.signes && r.textes.filter((t) => /^Material/.test(t)).length === 1);
    } finally { await s.zu(); await w.zurueck(); }
  }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const bank = await bankStarten({ karte: process.argv[2], an: ["planspiel:plan_konzept_1222"] });
  try { for (const b of BREITEN) await pruefen(bank, b); } finally { await bank.zu(); }
  const rot = PRUEFUNG.filter((x) => !x.gut); console.log(`${PRUEFUNG.length - rot.length}/${PRUEFUNG.length} grün`); process.exit(rot.length ? 1 : 0);
}
