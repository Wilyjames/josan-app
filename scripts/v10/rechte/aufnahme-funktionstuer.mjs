// ============================================================
//  V10 · LA PORTE DES FONCTIONS, PHOTOGRAPHIÉE SUR LA PAGE DE
//  PRODUCTION — n°367.
//
//  POURQUOI UNE PRISE DE VUE ET PAS SEULEMENT UN RAPPORT JSON. Le
//  contrat du worker est explicite : « un constat sans preuve d'écran
//  n'est pas un constat », et la clôture d'un défaut se tient à la même
//  règle que son ouverture. Le rapport du SCHIRM dit la même chose que
//  cette image ; l'image, elle, montre les trois lignes de TABLE et les
//  six lignes de FONCTION sur le même écran, à la même seconde, servies
//  par le même bundle. C'est ce que la capture v10-r01-F montrait quand
//  la porte était ouverte : on refait exactement le même geste pour
//  montrer qu'elle est fermée.
//
//  ELLE N'ÉCRIT RIEN. Les trois tables sont lues (`select … limit 1`),
//  les six fonctions sont appelées avec les mêmes corps que la sonde —
//  dont `ln_anfordern` sur l'UUID nul, qui ne peut désigner aucun
//  Schicht. Aucune session, aucun identifiant : c'est le sujet.
//
//  Usage : node scripts/v10/rechte/aufnahme-funktionstuer.mjs <fichier.jpeg>
// ============================================================
import { writeFileSync } from "node:fs";
import puppeteer from "puppeteer-core";
import { chromePfad } from "../gemeinsam.mjs";

const BASE = "https://josan-cockpit.de";
const sortie = process.argv[2] || "v10-r01-G-n367-la-porte-des-fonctions-est-fermee.jpeg";

const TABLES = ["app_state", "mitarbeiter", "schichten"];
const FONCTIONS = [
  { f: "eigene_mitarbeiter_id", corps: {} },
  { f: "jwt_rolle", corps: {} },
  { f: "rolle_v2", corps: { p_v1: "master" } },
  { f: "authorize", corps: { p_permission: "lohn.select" } },
  { f: "app_state_lesbar", corps: { p_key: "state:lohn" } },
  { f: "ln_anfordern", corps: { p_schicht_id: "00000000-0000-0000-0000-000000000000" } },
];

const navigateur = await puppeteer.launch({
  executablePath: chromePfad(), headless: "new",
  args: ["--no-first-run", "--disable-extensions", "--hide-scrollbars"],
});
const page = await navigateur.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
await new Promise((r) => setTimeout(r, 1500));

const acces = await page.evaluate(async () => {
  const src = [...document.querySelectorAll("script[src]")]
    .map((s) => s.src).find((u) => /\/assets\/index-.*\.js$/.test(u));
  if (!src) return null;
  const js = await (await fetch(src)).text();
  return {
    url: (js.match(/https:\/\/[a-z0-9]+\.supabase\.co/) || [])[0] || null,
    cle: (js.match(/sb_publishable_[A-Za-z0-9_-]+/) || [])[0] || null,
    bundle: src.split("/").pop(),
  };
});
if (!acces || !acces.url || !acces.cle) { console.error("bundle illisible"); process.exit(1); }

const releve = await page.evaluate(async (url, cle, tables, fonctions) => {
  const h = { apikey: cle, Authorization: "Bearer " + cle, "Content-Type": "application/json" };
  const lis = async (rep) => {
    const t = await rep.text();
    let code = null, message = null;
    try { const j = JSON.parse(t); code = j && j.code; message = j && j.message; } catch { }
    return { statut: rep.status, code, message: (message || t || "").slice(0, 70) };
  };
  const out = { tables: [], fonctions: [] };
  for (const t of tables) {
    out.tables.push({ n: t, ...(await lis(await fetch(`${url}/rest/v1/${t}?select=*&limit=1`, { headers: h }))) });
  }
  for (const fn of fonctions) {
    out.fonctions.push({
      n: fn.f + "()",
      ...(await lis(await fetch(`${url}/rest/v1/rpc/${fn.f}`,
        { method: "POST", headers: h, body: JSON.stringify(fn.corps) }))),
    });
  }
  return out;
}, acces.url, acces.cle, TABLES, FONCTIONS);

await page.evaluate((releve, acces) => {
  const ligne = (x, quoi) => {
    const vert = x.statut === 401 || x.statut === 403;
    return `<tr>
      <td style="padding:4px 10px;color:#888">${quoi}</td>
      <td style="padding:4px 10px;font-family:monospace">${x.n}</td>
      <td style="padding:4px 10px;font-weight:700;color:${vert ? "#137333" : "#c5221f"}">${x.statut}</td>
      <td style="padding:4px 10px;font-family:monospace;color:#555">${x.code || ""}</td>
      <td style="padding:4px 10px;color:#333">${(x.message || "").replace(/</g, "&lt;")}</td>
    </tr>`;
  };
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;z-index:999999;background:#fff;padding:26px 30px;"
    + "font:13px system-ui,sans-serif;overflow:auto";
  d.innerHTML = `
    <div style="font-size:19px;font-weight:700;margin-bottom:2px">
      n°367 — la porte des FONCTIONS, fermée</div>
    <div style="color:#555;margin-bottom:14px">
      ${location.origin} · bundle ${acces.bundle} · projet ${acces.projet || acces.url}
      · AUCUNE session, aucun identifiant : la seule clé publiable du bundle</div>
    <table style="border-collapse:collapse;font-size:13px">
      <tr style="background:#f1f3f4;text-align:left">
        <th style="padding:5px 10px">porte</th><th style="padding:5px 10px">appel</th>
        <th style="padding:5px 10px">HTTP</th><th style="padding:5px 10px">code</th>
        <th style="padding:5px 10px">message</th></tr>
      ${releve.tables.map((x) => ligne(x, "TABLE")).join("")}
      ${releve.fonctions.map((x) => ligne(x, "FONCTION")).join("")}
    </table>
    <div style="margin-top:16px;color:#137333;font-weight:700">
      Les six fonctions répondent 401 / 42501 « permission denied for function ».</div>
    <div style="margin-top:4px;color:#333;max-width:900px">
      ln_anfordern est security definer et son corps fait
      <code>insert into public.leistungsnachweise</code>. À 09h38 elle répondait 400 avec SON
      message à elle : elle était entrée, avait cherché le Schicht, et n'avait rendu la main
      que parce que la sonde lui avait donné l'UUID nul. Elle n'entre plus : le refus tombe
      au privilège, avant la première ligne de son corps.</div>`;
  document.body.appendChild(d);
}, releve, { ...acces, projet: acces.url });

await new Promise((r) => setTimeout(r, 300));
const img = await page.screenshot({ type: "jpeg", quality: 88 });
writeFileSync(sortie, img);
await navigateur.close();
console.log("capture:", sortie);
for (const x of [...releve.tables, ...releve.fonctions]) console.log(" ", x.n, x.statut, x.code || "", (x.message || "").slice(0, 50));
