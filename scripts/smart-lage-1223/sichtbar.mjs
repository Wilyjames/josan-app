// S5-LAGE · 24.12.2026 — quand la Lage est-elle VUE, et pas seulement montée ? Base inventée, app montée, téléphone 360 × 780, processeur ralenti.
//  « da » : son cadre est dans la page (ce que les mesures d'avant comptaient) ; « gesehen » : le salut est dans la fenêtre et au moins à moitié opaque ; « kette » : la Kette der Stunde montre un nombre, dans la fenêtre.
//  « weg » : de combien de pixels le salut a bougé après avoir été vu. Seulement des rechargements, après une première session entière.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=<build> [AN=clé,clé] [CPU=4] [NETZ=60] [N=7] [ORT=/lage] node scripts/smart-lage-1223/sichtbar.mjs [profil]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const E = process.env, drole = process.argv[2] || "chefin", N = +(E.N || 7), NETZ = +(E.NETZ || 60), ORT = E.ORT || "/lage", mitte = (l) => { const s = l.filter((x) => x != null).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : null; };
const bank = await bankStarten({ karte: E.KARTE, dist: E.DIST || undefined, an: (E.AN || "").split(",").filter(Boolean) }), s = await bank.sitzung({ drole, breite: 360, hoehe: 780, planspiel: false }), p = s.page;
await s.geh(ORT); await p.waitForTimeout(3000); await s.ruhig(60000, 4000);
if (NETZ) await p.context().route("https://bank.supabase.co/**", async (r) => { await new Promise((ok) => setTimeout(ok, NETZ)); await r.fallback(); });
await p.addInitScript(() => {
  const M = (window.__S = {}), t = () => Math.round(performance.now());
  const sieh = () => {
    const l = document.querySelector('[data-anker="lage.neu"]') || document.querySelector('[data-anker="lage.schirm"]'); if (!l) return; if (M.da == null) M.da = t();
    let deck = 1, e = l; while (e && e !== document.body) { deck *= +getComputedStyle(e).opacity; e = e.parentElement; }
    const oben = Math.round(l.getBoundingClientRect().top);
    if (M.gesehen == null && deck >= 0.5 && oben < innerHeight / 2) { M.gesehen = t(); M.oben = oben; }
    if (M.gesehen != null) M.weg = Math.max(M.weg || 0, Math.abs(oben - M.oben));
    const k = document.querySelector('[data-anker="zwilling.leitstand.kette"]'); if (M.kette == null && k && /\d/.test(k.textContent) && k.getBoundingClientRect().top < innerHeight) M.kette = t();
  };
  const los = () => setInterval(sieh, 40); if (document.documentElement) los(); else addEventListener("DOMContentLoaded", los);
});
const cdp = await p.context().newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: +(E.CPU || 4) }); const l = [];
for (let i = 0; i < N; i++) { await p.goto(bank.APP + ORT, { waitUntil: "commit" }); await p.waitForTimeout(9000); const m = await p.evaluate(() => window.__S); l.push(m); console.log(`#${i + 1}`, JSON.stringify(m)); }
if (E.BILD) await p.screenshot({ path: E.BILD });
console.log(`== ${drole} · CPU×${E.CPU || 4} · ${NETZ} ms · da ${mitte(l.map((m) => m.da))} · gesehen ${mitte(l.map((m) => m.gesehen))} · Kette ${mitte(l.map((m) => m.kette))} ms · verrutscht ${mitte(l.map((m) => m.weg))} px`); await bank.zu(); process.exit(0);
