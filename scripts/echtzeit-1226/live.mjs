// Band « Live » und Glocke, Profil für Profil : ein Gerät schreibt (Chefin), das andere schaut zu, ohne neu zu laden. Je Bereich des Verlaufs eine Zeile ; gemessen vom Ja des Servers bis zum Bild.
//  KARTE=… DIST=… BANK_TMP=… [BREITE=390] [SCHLUESSEL=aus] node scripts/echtzeit-1226/live.mjs <bericht.json> [profil,profil]
import fs from "node:fs"; import { weltMitEchtzeit, KONTEN } from "./geraete.mjs";
const [aus = "live.json", nur = ""] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440;
const PROFILE = KONTEN.map((k) => k.drole).filter((d) => d !== "mitarbeiter" && (!nur || nur.split(",").includes(d)));
const BEREICHE = ["planung", "einsatzsteuerung", "bestaetigung", "durchfuehrung", "lohn", "zeitbefund", "ln", "notation", "statistik", "stammdaten", "verwaltung", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "projekte", "antraege", "koordination", "chat", "dateien", "system", "dispoteam"];
const { rechtVon } = await import("./recht.mjs");
const w = await weltMitEchtzeit({ an: process.env.SCHLUESSEL !== "aus" }), L = {};
const a = await w.auf({ drole: "chefin" }); await a.geh("/lage");
for (const d of PROFILE) {
  const E = (L[d] = { live: {}, glocke: null, zuviel: [] });
  try {
    const s = await w.auf({ drole: d, breite: B }); await s.geh("/mein_zwilling"); await s.ruhig(20000, 1500);
    await s.page.waitForSelector('[data-anker="zwilling.live"]', { timeout: 30000 }).catch(() => {}); const da = await s.page.locator('[data-anker="zwilling.live"]').count(); if (!da) { E.fehlt = true; await s.ab(); continue; }
    const hin = () => s.page.evaluate(() => { const e = document.querySelector('[data-anker="zwilling.live"]'), r = e && e.getBoundingClientRect(); if (r && (r.top < 0 || r.top > innerHeight - 250)) e.scrollIntoView({ block: "center", behavior: "instant" }); }); await hin(); await s.page.waitForTimeout(3000); await hin(); await s.page.waitForTimeout(1500); const recht = await rechtVon(s.page, d); E.recht = recht === "alles" ? "alles" : recht && recht.length;
    for (const b of BEREICHE) {
      await hin(); const nr = `klingel-${d}-${b}`; await w.q("insert into public.event_log (am, typ, domaene, aktion, akteur_name, rolle, ref_text, payload, quelle_key) values (now(), $1, $2, 'gespeichert', 'Bank Beispiel', 'master', $3, $4, 'verlauf')", [`${b}.probe`, b, nr, JSON.stringify({ id: nr, akteur: "Bank Beispiel", rolle: "master", ref: nr })]);
      const soll = recht === "alles" || (recht || []).includes(b);
      const ms = await w.warte(() => s.page.evaluate((n) => { const e = document.querySelector('[data-anker="zwilling.live"]'); return !!e && e.innerText.includes(n); }, nr), soll ? 9000 : 2600); if (soll) E.live[b] = ms; else if (ms !== null) E.zuviel.push(b);
    }
    const zahl = () => s.page.evaluate(() => { const e = [...document.querySelectorAll('[data-anker*="glocke"],[aria-label*="Mitteilung"],[aria-label*="Benachricht"],[title*="Mitteilung"]')].map((x) => (x.getAttribute("aria-label") || "") + "|" + x.innerText).join("#"); return e; }); const vor = await zahl();
    await a.tuer("glocke_senden", { p_liste: [{ id: `kl-${d}`, an: `dispo:${d}`, typ: "hinweis", titel: "Klingelprobe", text: "Bitte ansehen", prioritaet: "wichtig", ziel: { view: "plan" } }] });
    E.glocke = await w.warte(async () => (await zahl()) !== vor, 9000); E.http = s.http4.slice(0, 3); E.konsole = s.konsole.slice(0, 2); await s.ab();
  } catch (e) { E.fehler = String(e && e.message).slice(0, 300); }
  const v = Object.values(E.live).filter((x) => x !== null); console.log(d, "recht", E.recht, "live", v.length + "/" + Object.keys(E.live).length, "max", Math.max(0, ...v), "ms ; nie:", Object.entries(E.live).filter(([, x]) => x === null).map(([k]) => k).join(","), "; zu viel:", E.zuviel.join(","), "; Glocke", E.glocke, E.fehler || (E.fehlt ? "Band fehlt" : ""));
  fs.writeFileSync(aus, JSON.stringify(L, null, 1));
}
await w.zu(); process.exit(0);
