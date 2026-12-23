// C2-NICHT-GELESEN · 23.12.2026 — app_config en 503 dans l'app montée : qui écrit tout seul ? Banc inventé, aucun hôte réel.
//   ① 503 dès l'ouverture, on passe par tous les écrans : 0 document, 0 cloche, 0 ligne au Verlauf, 0 écriture d'état ;
//   ② la carte revient (la vraie relecture de 5 min, raccourcie à 4 s) : l'app écrit de nouveau, sans rechargement ;
//   ③ 503 pendant l'usage : la carte lue garde ses valeurs — aucun document de plus que sans panne.
// KARTE=<clés.tsv> node scripts/automatik-tor-1223/app-config-503.mjs <dist> [profils,…] [largeur]
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: path.resolve(process.argv[2]) });
const PROFILE = (process.argv[3] || "chefin").split(","), BREITE = Number(process.argv[4] || 1440);
const ORTE = ["/plan", "/mein_zwilling", "/fuel", "/unterkunft", "/bestaetigungen", "/abwesenheiten", "/rentab", "/projektierung", "/ln", "/material", "/fuhrpark", "/fahrgemeinschaft", "/anschlaege", "/verwaltung"];
let rot = 0;
const sagen = (gut, text) => { if (!gut) rot += 1; console.log((gut ? "ok   " : "FEHLT ") + text); };
for (const drole of PROFILE) {
  const s = await bank.sitzung({ drole, breite: BREITE, planspiel: false }), p = s.page;
  await s.ruhig(8000);   // ce que la première ouverture (sans panne) écrit encore ne compte pas
  // ERWARTET=Dokument : dans la carte qui reviendra, rien ne retient les documents, et aucun n'est encore rangé
  if (process.env.ERWARTET === "Dokument") {
    await bank.db.query("update app_config set value = (value::jsonb - 'ln:auf_kommando' - 'dokument:nachfuehren_auf_kommando') where key='read_from'");
    await p.evaluate(() => { for (const k of Object.keys(localStorage)) if (/planfolger|dokumente/.test(k)) localStorage.removeItem(k); });
  }
  let zu = true, halten = false, gelesen = 0, neu = Infinity;   // neu : l'instant du rechargement ; une ligne du Verlauf datée d'avant est la file de l'appareil qui se vide
  const ist = new Set(); const alle = [];
  await s.ctx.addInitScript(() => { const o = window.setInterval; window.setInterval = (f, ms, ...r) => o(f, ms === 300000 ? 4000 : ms, ...r); });
  await s.ctx.addInitScript(() => { try { window.__dateiBeimStart = Object.keys(JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")); } catch { /* about:blank */ } });
  await s.ctx.route((u) => u.host === "bank.supabase.co", async (r) => {
    const q = r.request(), u = new URL(q.url()), pf = u.pathname.replace("/rest/v1/", ""), k = String(q.postData() || "");
    if (pf === "app_config" && q.method() === "GET") { if (zu) return r.fulfill({ status: 503, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"message":"Störung"}' }); gelesen += 1; }
    if (halten && pf === "app_state" && !["GET", "HEAD", "OPTIONS"].includes(q.method())) return;
    if (!["GET", "HEAD", "OPTIONS"].includes(q.method())) {
      let art = null;
      if (/dokument_setzen/.test(pf)) art = "Dokument"; else if (/verlauf_anhaengen/.test(pf)) { const l = JSON.parse(k).p_eintraege, alt = l.filter((e) => Date.parse(e.ts) < neu); if (alt.length) console.log("      nachgeholt aus der Warteschlange von vor dem Neuladen:", alt.map((e) => e.aktion).join(", ")); if (alt.length < l.length) art = "Verlauf"; } else if (/glocke_(senden|zurueck|setzen)|\/notify|push_senden/.test(pf)) art = "Glocke";
      else if (/^app_state$|kv_eintraege_setzen|app_state_setzen|kv_setzen/.test(pf)) art = "Stand"; else if (/_melden$|_schreiben$|_spiegeln$|_vormerken$|_setzen$|_anlegen$/.test(pf)) art = "Meldung";
      if (art) alle.push({ art, was: q.method() + " " + pf + " " + (u.searchParams.get("key") || "") + " " + k.slice(0, 150) });
    }
    return r.fallback();
  });
  const zahl = () => alle.reduce((o, x) => ({ ...o, [x.art]: (o[x.art] || 0) + 1 }), {});
  const rund = async () => { for (const o of ORTE) { await s.geh(o); await p.waitForTimeout(1800); ist.add(new URL(p.url()).pathname); } };
  // HALTEN=1 (contre-épreuve) : l'ancienne page, clés lues, ne reçoit plus de réponse à ses écritures ; elle les laisse sur l'appareil, et elles repartent au démarrage
  if (process.env.HALTEN) { halten = true; zu = false; await rund(); await p.waitForTimeout(3000); }
  const wo = p.url(); await p.goto("about:blank"); await p.waitForTimeout(1500);   // l'ancienne page, qui avait ses clés, est vraiment partie avant de compter
  halten = false; zu = true; alle.length = 0; neu = Date.now(); await p.goto(wo, { waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(9000); await rund(); await p.waitForTimeout(6000);
  // La file de l'appareil au premier instant de la page (avant le code de l'app) : ce que l'ancienne page n'avait pas fini d'envoyer repart ici. Ce n'est pas un automate.
  const datei = await p.evaluate(() => window.__dateiBeimStart || []);
  for (const x of datei) { const n = alle.findIndex((y) => y.art === "Stand" && y.was.includes(x)); console.log("      auf dem Gerät von vorher, nicht fertig gesendet:", x, n < 0 ? "" : "(nachgeholt)"); if (n >= 0) alle.splice(n, 1); }
  sagen(alle.length === 0, `${drole} ${BREITE} ① 503 beim Start, ${ORTE.length} Schirme: ${JSON.stringify(zahl())}`); [...new Set(alle.map((x) => x.was))].slice(0, 25).forEach((x) => console.log("     ", x));
  if (process.env.NUR_START) { await s.zu(); continue; }
  alle.length = 0; zu = false; await p.waitForTimeout(25000); const nach = zahl();
  sagen(gelesen > 0, `${drole} ② die Karte kommt ohne Neuladen (${gelesen} Lesungen)`); console.log("      danach geschrieben, am selben Schirm:", JSON.stringify(nach)); await rund(); await p.waitForTimeout(6000); console.log("      nach dem Rundgang:", JSON.stringify(zahl()));
  if (process.env.ERWARTET) sagen((zahl()[process.env.ERWARTET] || 0) > 0, `${drole} ② der Automat läuft von selbst wieder (${process.env.ERWARTET})`);
  alle.length = 0; zu = true; await p.waitForTimeout(9000); await rund(); await p.waitForTimeout(4000); const z = zahl();
  sagen(!z.Dokument && !z.Glocke, `${drole} ③ 503 im Gebrauch: ${JSON.stringify(z)}`); [...new Set(alle.map((x) => x.was))].slice(0, 12).forEach((x) => console.log("     ", x));
  console.log("      Schirme:", [...ist].join(" ")); await s.zu();
}
await bank.zu(); console.log(rot ? `${rot} FEHLT` : "ALLES GUT"); process.exit(rot ? 1 : 0);
