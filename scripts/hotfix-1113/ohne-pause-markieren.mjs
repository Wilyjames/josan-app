#!/usr/bin/env node
// HOTFIX 13.11 (propriétaire) — marquer « ohne Pause » les postes 12 h d'une semaine du plan.
// À BLANC PAR DÉFAUT, AUCUN RÉSEAU : l'outil lit la réponse de plan_woche_lesen (fichier JSON), pose le marqueur
// dans la cellule horaire des Kästen choisis (« 06:00-18:00 » → « 06:00-18:00 P0 » ; P0 et non « ohne Pause » : le texte long est coupé dans le champ Uhrzeit, visuel nav37 …a4xr) et imprime ce qui change.
// Avec --sortie <fichier>, il écrit les arguments de plan_woche_schreiben_zeile ({ p_tag, p_woche, p_gelesen }) :
// le coordinateur les envoie par le chemin de l'app (même RPC que l'import), staging puis prod. Il ne se connecte jamais.
// Usage : node scripts/hotfix-1113/ohne-pause-markieren.mjs <lesen.json> [--titel KORIDOR] [--sortie args.json]
import fs from "node:fs";

export const MARKE = "P0";   // « 06:00-18:00 P0 » tient dans le champ Uhrzeit (390 et 1440) ; « ohne Pause » reste lu par la paie et l'écran
export const ZWOELF = new Set(["06:00-18:00", "18:00-06:00"]);
const sauber = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const istMarkiert = (u) => /(?:^|[\s(,;/])(?:ohne\s*pause|p(?:ause)?\s*[:=]?\s*0+)\s*\)?\s*$/i.test(sauber(u));

/** Pose le marqueur dans la semaine COMPACTE (forme plan_woche_lesen.woche). Rend { woche, aenderungen } ; ne modifie pas l'entrée. */
export function ohnePauseMarkieren(woche, { titel = "KORIDOR" } = {}) {
  if (!woche || !Array.isArray(woche.blocks)) throw new Error("woche.blocks fehlt");
  const re = new RegExp(String(titel).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const neu = JSON.parse(JSON.stringify(woche));
  const aenderungen = [];
  neu.blocks.forEach((b, bi) => {
    const titles = Array.isArray(b && b.t) ? b.t : [];
    (Array.isArray(b && b.d) ? b.d : []).forEach((tag, di) => {
      if (!Array.isArray(tag)) return;
      const titelTag = titles[di] || titles.find(Boolean) || "";
      if (!re.test(String(titelTag))) return;
      const u = sauber(tag[0]);
      if (istMarkiert(u) || !ZWOELF.has(u.replace(/\./g, ":"))) return;
      tag[0] = `${u} ${MARKE}`;
      aenderungen.push({ block: bi, tag: di, vorher: u, nachher: tag[0] });
    });
  });
  return { woche: neu, aenderungen };
}

const main = () => {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const datei = a.find((x) => !x.startsWith("--") && a[a.indexOf(x) - 1] !== "--titel" && a[a.indexOf(x) - 1] !== "--sortie");
  if (!datei) { console.error("Usage: ohne-pause-markieren.mjs <lesen.json> [--titel KORIDOR] [--sortie args.json]"); process.exit(2); }
  const lesen = JSON.parse(fs.readFileSync(datei, "utf8"));
  const woche = lesen && lesen.woche ? lesen.woche : lesen;
  const { woche: neu, aenderungen } = ohnePauseMarkieren(woche, { titel: opt("--titel", "KORIDOR") });
  for (const x of aenderungen) console.log(`Kasten ${x.block} · Tag ${x.tag} : « ${x.vorher} » → « ${x.nachher} »`);
  console.log(`${aenderungen.length} Zelle(n) ${aenderungen.length ? "zu markieren" : "— nichts zu tun"}`);
  const sortie = opt("--sortie", null);
  if (!sortie) { console.log("À BLANC : rien écrit (--sortie <fichier> pour les arguments de plan_woche_schreiben_zeile)."); return; }
  fs.writeFileSync(sortie, JSON.stringify({ p_tag: neu.tag, p_woche: neu, p_gelesen: lesen && lesen.gelesen ? lesen.gelesen : null }, null, 1));
  console.log(`arguments écrits : ${sortie} (à envoyer par le coordinateur, staging puis prod)`);
};
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) main();
