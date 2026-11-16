#!/usr/bin/env node
// t-mateam · TEAM POINT 3 — SONDE RÉELLE du vocal côté Mitarbeiter dans le fil de Team (app locale, démo ordinaire).
// Aux trois tailles (390 / 820 / 1440), clair : on ouvre Team, le premier fil ; exigé :
//  ① le micro est dans la saisie quand le champ est vide (cible ≥ 40 × 40), il s'efface dès qu'on tape ;
//  ② la saisie tient dans la largeur (aucun débordement horizontal de .mx-comp) ;
//  ③ un toucher du micro ouvre la barre de prise (faux micro : getUserMedia + MediaRecorder simulés), la saisie s'efface,
//     ■ puis 🗑 ramènent la saisie ; ④ aucune erreur de page.
// Captures : $OUT (défaut ./sprache-team-<largeur>.png).  Usage : node sprache-team.cjs [port=5173]  → EXIT 0 / 1.
const { chromium } = require("playwright");
const FAUX_MICRO = () => {
  const spur = { stop() {}, kind: "audio" };
  const strom = { getTracks: () => [spur], getAudioTracks: () => [spur] };
  navigator.mediaDevices = navigator.mediaDevices || {};
  navigator.mediaDevices.getUserMedia = async () => strom;
  class FMR { constructor(s, o) { this.state = "inactive"; this.mimeType = (o && o.mimeType) || "audio/webm"; }
    static isTypeSupported(m) { return /webm/.test(m); }
    start() { this.state = "recording"; if (this.onstart) this.onstart(); }
    stop() { this.state = "inactive"; const b = new Blob([new Uint8Array(4000)], { type: this.mimeType });
      setTimeout(() => { if (this.ondataavailable) this.ondataavailable({ data: b }); if (this.onstop) this.onstop(); }, 10); }
    requestData() {} pause() {} resume() {} addEventListener(n, f) { this["on" + n] = f; } removeEventListener() {} }
  window.MediaRecorder = FMR;
};
(async () => {
  const port = process.argv[2] || 5173, out = process.env.OUT || ".", fehler = [];
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [820, 1180], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
    const pf = []; p.on("pageerror", (e) => pf.push(String(e && e.message)));
    await p.addInitScript(FAUX_MICRO);
    await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
    await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
    await p.locator(".maapp nav button").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(2000);
    await p.locator(".mx-trow[data-a=w-open]").first().click(); await p.waitForTimeout(2000);
    const fil = p.locator('[data-anker="ma-team-b1.fil"]');
    if (!(await fil.count())) { fehler.push(`${w}: aucun fil TeamFil ouvert`); await p.close(); continue; }
    const mess = () => p.evaluate(() => {
      const c = document.querySelector('[data-anker="ma-team-b1.fil"] .mx-comp'); if (!c) return null;
      const m = c.querySelector('[data-anker="ma-chat.sprache"]'); const r = m && m.getBoundingClientRect();
      return { mikro: r ? [Math.round(r.width), Math.round(r.height)] : null, ueber: c.scrollWidth - c.clientWidth,
        rechts: Math.round(c.getBoundingClientRect().right - document.documentElement.clientWidth),
        input: !!c.querySelector("input:not([type=file])"), leiste: !!c.querySelector('[data-anker="ma-chat.sprache.aufnahme"]') };
    });
    const a = await mess();
    if (!a || !a.mikro) fehler.push(`${w}: ① micro absent du champ vide`);
    else if (a.mikro[0] < 40 || a.mikro[1] < 40) fehler.push(`${w}: ① micro ${a.mikro} < 40`);
    if (a && (a.ueber > 1 || a.rechts > 0)) fehler.push(`${w}: ② saisie déborde (${a.ueber}, ${a.rechts})`);
    await p.screenshot({ path: `${out}/sprache-team-${w}.png` });
    await fil.locator(".mx-comp input:not([type=file])").fill("Hallo");
    const t = await mess(); if (t && t.mikro) fehler.push(`${w}: ① micro encore là avec du texte`);
    await fil.locator(".mx-comp input:not([type=file])").fill("");
    await fil.locator('[data-anker="ma-chat.sprache"]').click(); await p.waitForTimeout(600);
    const r = await mess();
    if (!r || !r.leiste) fehler.push(`${w}: ③ barre de prise absente`); else if (r.input) fehler.push(`${w}: ③ la saisie reste pendant la prise`);
    if (r && (r.ueber > 1 || r.rechts > 0)) fehler.push(`${w}: ② barre de prise déborde (${r.ueber}, ${r.rechts})`);
    await p.screenshot({ path: `${out}/sprache-team-${w}-prise.png` });
    await fil.locator('button[aria-label="Stopp und anhören"]').click(); await p.waitForTimeout(500);
    await fil.locator('button[aria-label="Verwerfen"]').click(); await p.waitForTimeout(500);
    const z = await mess(); if (!z || !z.input || !z.mikro) fehler.push(`${w}: ③ la saisie ne revient pas après 🗑`);
    if (pf.length) fehler.push(`${w}: ④ erreurs de page : ${pf.slice(0, 3).join(" | ")}`);
    console.log(w, JSON.stringify({ a, r, z }));
    await p.close();
  }
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
  console.log("sprache-team : OK"); process.exit(0);
})();
