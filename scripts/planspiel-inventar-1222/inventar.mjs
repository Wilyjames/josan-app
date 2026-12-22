#!/usr/bin/env node
// ============================================================
//  C2-KONZEPT (22.12.2026) — L'INVENTAIRE UNIQUE DE LA VILLE, généré (audit AU-5.9, AU-5.10). Aucune base, aucun réseau.
//    node scripts/planspiel-inventar-1222/inventar.mjs             → écrit plan1222/inventar/inventar.gen.json et docs/planspiel-1215/INVENTAR-1222.{json,md}
//    node scripts/planspiel-inventar-1222/inventar.mjs --pruefen   → code 1 si l'un d'eux n'est plus à jour, ou si une ligne ne tient pas
// ============================================================
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { createServer } from "vite";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const ordnerHeute = (w = W) => fs.readdirSync(path.join(w, "src/modules"), { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name).sort();
const lies = (p) => JSON.parse(fs.readFileSync(path.join(W, p), "utf8"));
const STAND = { im_konzept: "im Konzept", neu: "neu seit dem 13.12.", nicht_gezaehlt: "am 13.12. da, nicht gezählt", weg: "weg" };
const FENSTER = { planung: "K1", "ln-geld": "K2", ressourcen: "K3" };

/** Le petit fichier de la recherche : seulement ce que la ville ne connaît pas déjà sous ce nom. */
export const klein = (I) => ({ _quelle: "scripts/planspiel-inventar-1222/inventar.mjs — généré, ne pas éditer à la main", zahlen: I.zahlen,
  eintraege: I.eintraege.filter((e) => ["modul", "regel", "alter_weg", "gebaeude"].includes(e.art)).map(({ id, art, name, ort, schirm }) => ({ id, art, name, ort, schirm })) });
export function tabelle(I) {
  const z = I.zahlen, n = (x) => x.toLocaleString("de-DE"), T = I.module, je = (s) => T.filter((m) => m.stand === s), L = [];
  L.push("# Inventaire de la ville, 22.12.2026", "", "Fichier généré par `scripts/planspiel-inventar-1222/inventar.mjs` (ne pas éditer à la main). Toutes les lignes, avec identifiant, source, profils, objet, étape, lien de retour, écran et capacités : `INVENTAR-1222.json`.", "");
  L.push("## Pourquoi 73 et 72", "", `**73 = des dossiers de code. 72 = des écrans.** Ce ne sont pas les mêmes choses : aucun module n'a été oublié ni fusionné.`, "",
    `- **${z.ordnerKonzept} dossiers** de \`src/modules/\` ont été lus pour le concept le 13.12 (${T.filter((m) => m.stand === "im_konzept" && !m.technisch).length} avec des lignes du catalogue, ${T.filter((m) => m.technisch).length} techniques).`,
    `- **${z.bildschirme} écrans** de l'app sont reliés au Zwilling dans \`modulKarte.js\`. Un dossier peut avoir plusieurs écrans (Fuhrpark), un seul, ou aucun (technique, app du Mitarbeiter).`,
    `- Le 13.12 il y avait ${z.ordnerDamals} dossiers : les ${z.ordnerDamals - z.ordnerKonzept} non comptés sont ${je("nicht_gezaehlt").map((m) => `\`${m.ordner}\``).join(" et ")}.`,
    `- Aujourd'hui il y en a **${z.ordnerHeute}** : ${je("neu").length} nouveaux (${je("neu").map((m) => `\`${m.ordner}\``).join(", ")}), ${je("weg").length ? `${je("weg").length} disparus (${je("weg").map((m) => `\`${m.ordner}\``).join(", ")})` : "aucun retiré, aucun renommé"}.`, "");
  L.push("## Les nombres de la version livrée", "", "| Chose | Aujourd'hui | Concept |", "|---|---:|---:|",
    `| Dossiers de modules | ${z.ordnerHeute} | 73 |`, `| Écrans reliés | ${z.bildschirme} | 72 |`, `| Profils | ${z.profile} | 15 |`, `| Fonctions | ${z.funktionen} | 17 |`, `| Chaînes | ${z.ketten} | 10 |`, `| Lignes du catalogue | ${n(z.katalogzeilen)} | 1.535 |`, `| Règles de distribution | ${z.regeln} | 11 |`, `| Anciens mécanismes, comptés à part | ${z.alteWege} | 4 |`,
    `| Signaux | ${z.signale}, dont ${z.signaleMitSchalter} qui attendent leur propre clé | 46 (15.12) |`, `| Abläufe | ${n(z.ablaeufe)}, dont ${z.ablaeufeLohn} montrés par leur seul titre (paie, remplacés) | 53 (15.12) |`, `| Bâtiments dessinés | ${z.gebaeude} domaines | |`, "",
    `Lignes du catalogue : ${n(z.zeilenInModulen)} dans les ${z.ordnerKonzept} modules, ${n(z.zeilenAusserhalb)} hors module (Regelwerk, ancien écran central, serveur, Mein Zwilling du Mitarbeiter) ; total ${n(z.katalogzeilen)}.`, "", `Chaînes : ${I.ketten.map((k) => `\`${k}\``).join(", ")}.`, "");
  L.push(`## Les modules, un par un`, "", "« Lu par » : la fenêtre du compte 4 (K1 à K3) dont le module lit ses vraies données dans la ville. Vide : aucune lecture propre dans cette version.", "", "| Dossier | Nom | État | Écran | Lignes | Lu par |", "|---|---|---|---|---:|---|",
    ...T.map((m) => `| \`${m.ordner}\` | ${m.name || ""} | ${STAND[m.stand]}${m.hinweis && m.stand === "im_konzept" ? ", technique" : ""} | ${m.ansicht ? `\`${m.ansicht}\`` : ""} | ${n(I.zeilenJeModul[m.ordner] || 0)} | ${m.gelesen ? `${FENSTER[m.gelesen.von] || m.gelesen.von} (${m.gelesen.id})` : ""} |`), "");
  return L.join("\n");
}
export async function rechnen() {
  const server = await createServer({ root: W, configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, watch: null, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
  try { const M = await server.ssrLoadModule("/src/modules/planspiel1215/host/plan1222/inventar/bauen.js"); const I = M.inventar({ ordner: ordnerHeute(), damals: lies("scripts/planspiel-inventar-1222/ordner-1213.json"), zeilen: lies("docs/ZWILLING-1213/KATALOG-1213.json") }); return { I, fehler: M.inventarFehler(I) }; }
  finally { await server.close(); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { I, fehler } = await rechnen(); let code = 0;
  const dateien = [["src/modules/planspiel1215/host/plan1222/inventar/inventar.gen.json", JSON.stringify(klein(I)) + "\n"], ["docs/planspiel-1215/INVENTAR-1222.json", `{"_quelle":"scripts/planspiel-inventar-1222/inventar.mjs","zahlen":${JSON.stringify(I.zahlen)},"eintraege":[\n${I.eintraege.map((e) => JSON.stringify(e)).join(",\n")}\n]}\n`], ["docs/planspiel-1215/INVENTAR-1222.md", tabelle(I) + "\n"]];
  if (fehler.length) { console.error(fehler.join("\n")); code = 1; }
  for (const [p, t] of dateien) { const f = path.join(W, p), alt = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; if (process.argv.includes("--pruefen")) { if (alt !== t) { console.error(`${p} : pas à jour`); code = 1; } } else fs.writeFileSync(f, t); }
  console.log(JSON.stringify(I.zahlen), `${I.eintraege.length} lignes`); process.exit(code);
}
