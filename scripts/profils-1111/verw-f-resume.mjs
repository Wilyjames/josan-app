#!/usr/bin/env node
// M2.p-verw-f — résumé des tours (verw-f-tour.mjs) : un JSON court par rôle × taille pour docs/PROFILS-1111/mesures.
//   node verw-f-resume.mjs <dossier des tours> <dossier de sortie>
import fs from "node:fs"; import path from "node:path";
const [ein, aus] = process.argv.slice(2);
for (const f of fs.readdirSync(ein).filter((x) => x.endsWith(".json")).sort()) {
  const j = JSON.parse(fs.readFileSync(path.join(ein, f), "utf8"));
  const kurz = { rolle: j.rolle, breite: j.breite, wann: j.wann, fremd_coupe: j.fremdN, ecrans: j.views.map((v) => ({ vue: v.v, titre: v.t, chemin: v.pfad, ms: v.ms, debordement: v.css.ueberlauf, scrollW: v.css.docScrollW, hors_ecran: v.css.horsN, champs_sous_16: v.css.klein.map((k) => `${k.fs}px ${k.wo.split(" > ").slice(-2).join(" > ")}`), contrastes_sous_seuil: v.css.kontrN, pires_contrastes: v.css.kontr.slice(0, 3).map((k) => `${k.k} ${k.wo.split(" > ").slice(-1)[0]}`), cibles_sous_44: v.css.ziele44N, cibles_sous_32: v.css.ziele32N, tableaux_larges: v.css.tabellen.length, textes_coupes: v.css.coupesN, http_4xx: v.bad.length, erreurs: v.konsole.length + v.fehler.length })) };
  fs.writeFileSync(path.join(aus, "verw-f-tour-" + f), JSON.stringify(kurz, null, 0).replace(/\},\{"vue"/g, '},\n{"vue"'));
  const t = (k) => kurz.ecrans.reduce((a, e) => a + (typeof e[k] === "number" ? e[k] : Array.isArray(e[k]) ? e[k].length : e[k] ? 1 : 0), 0);
  console.log(`${j.rolle} ${j.breite}: ${kurz.ecrans.length} écrans, débord ${t("debordement")}, hors ${t("hors_ecran")}, <16 ${t("champs_sous_16")}, contr ${t("contrastes_sous_seuil")}, <44 ${t("cibles_sous_44")}, <32 ${t("cibles_sous_32")}, tabl ${t("tableaux_larges")}, coupés ${t("textes_coupes")}, 4xx ${t("http_4xx")}, err ${t("erreurs")}`);
}
