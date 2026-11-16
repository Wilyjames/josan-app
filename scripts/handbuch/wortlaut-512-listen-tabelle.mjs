// ============================================================
//  WORTLAUT 512 : LA TABLE DES LISTES, AVANT ET APRES, liste par liste.
//  Lit privat/archiv/LISTEN-512/revue-avant.json et revue-apres.json (hors dépôt)
//  (scripts/handbuch/wortlaut-512-listen-revue.mjs) et ecrit REVUE.md :
//  une ligne par liste (ecran, ancre), au bureau et au telephone, la largeur
//  de la feuille et le verdict avant, puis apres.
//
//  Lancement : node scripts/handbuch/wortlaut-512-listen-tabelle.mjs
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { privatDir } from "../privat/namen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/AUTOPILOT/LISTEN-512");
//  16.11.2026 · NOMS-3f : les relevés bruts (revue-avant/apres.json) portent des noms de
//  personnes ; ils vivent hors dépôt, dans privat/archiv/LISTEN-512 (non suivi).
const ROH = join(privatDir(), "archiv", "LISTEN-512");
const lire = (n) => { const p = join(ROH, n); return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null; };
const avant = lire("revue-avant.json"), apres = lire("revue-apres.json");
if (!avant) { console.error(`revue-avant.json manque dans ${ROH} (hors dépôt, NOMS-3f) — demande-le à M4`); process.exit(1); }

/** La cle d une liste : profil, ecran, ancre, et son rang parmi les ancres jumelles de l ecran. */
function schluessel(liste) {
  const zaehler = {};
  return liste.map((z) => {
    const k0 = `${z.profil} | ${z.vue} | ${z.anker}`;
    const n = (zaehler[k0] = (zaehler[k0] || 0) + 1);
    return { ...z, schluessel: n > 1 ? `${k0} (${n})` : k0 };
  });
}
const nach = (daten) => {
  const m = new Map();
  if (!daten) return m;
  for (const f of daten.fenster || []) {
    const z = schluessel((daten.listen || []).filter((x) => x.fenster === f));
    for (const x of z) m.set(`${x.schluessel} @ ${f}`, x);
  }
  return m;
};
const A = nach(avant), N = nach(apres);
const fenster = avant.fenster || [];
const schluesselAlle = [...new Set([...A.keys(), ...N.keys()].map((k) => k.replace(/ @ .*$/, "")))];

const zelle = (x) => {
  if (!x) return "nicht gemessen";
  if (x.verdict === "OK") return `${x.blatt[2]} px · OK`;
  if (x.verdict === "DEFAUT") return `${x.blatt[2]} px · DEFAUT : ${x.grund}`;
  return x.verdict + (x.grund ? " : " + x.grund.slice(0, 80) : "");
};
const summe = (daten) => daten ? daten.summe : null;

let md = `# Wortlaut 512 : la revue de toutes les listes de la maison, liste par liste\n\n`;
md += `Sonde : scripts/handbuch/wortlaut-512-listen-revue.mjs (harnais ?dev=dispo, chaque tuile, chaque entree du menu, le Mitarbeiter ?dev=ma, la modale Sollbesetzung). Fenetres : ${fenster.join(" et ")}.\n\n`;
md += `Avant : ${avant.erzeugtAm}${apres ? ` ; apres : ${apres.erzeugtAm}` : " ; apres : pas encore mesure"}.\n\n`;
md += `## La somme\n\n| | avant | apres |\n|---|---|---|\n`;
for (const k of ["zeilen", "gemessen", "ok", "defaut", "nichtOffen", "gesperrt", "unsichtbar", "horsFenetre", "erreur"]) {
  md += `| ${k} | ${summe(avant) ? summe(avant)[k] || 0 : ""} | ${summe(apres) ? summe(apres)[k] || 0 : ""} |\n`;
}
md += `\nLes compteurs comptent une liste par ecran ET par fenetre (une meme liste vue au bureau et au telephone compte deux fois ; une liste de la barre du haut, presente sur chaque ecran, compte a chaque ecran).\n\n`;

md += `## Les defauts nommes, avant et apres\n\n`;
const motive = (daten) => {
  const m = {};
  for (const x of (daten && daten.listen) || []) if (x.verdict === "DEFAUT") for (const g of x.grund.split(" ; ")) { const n = g.replace(/\d+/g, "n"); m[n] = (m[n] || 0) + 1; }
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
};
md += `| motif | avant | apres |\n|---|---|---|\n`;
const ma = Object.fromEntries(motive(avant)), mn = Object.fromEntries(motive(apres));
for (const k of [...new Set([...Object.keys(ma), ...Object.keys(mn)])]) md += `| ${k} | ${ma[k] || 0} | ${mn[k] || 0} |\n`;

md += `\n## Liste par liste\n\n`;
md += `| profil | ecran | ancre | ${fenster.map((f) => `avant ${f}`).join(" | ")} | ${fenster.map((f) => `apres ${f}`).join(" | ")} |\n`;
md += `|---|---|---|${fenster.map(() => "---").join("|")}|${fenster.map(() => "---").join("|")}|\n`;
for (const k of schluesselAlle) {
  const [profil, vue, anker] = k.split(" | ");
  const av = fenster.map((f) => A.get(`${k} @ ${f}`));
  const na = fenster.map((f) => N.get(`${k} @ ${f}`));
  if ([...av, ...na].every((x) => !x || x.verdict === "UNSICHTBAR")) continue;
  md += `| ${profil} | ${vue} | ${anker.replace(/\|/g, "/")} | ${av.map(zelle).join(" | ")} | ${na.map(zelle).join(" | ")} |\n`;
}
writeFileSync(join(OUT, "REVUE.md"), md);
console.log("REVUE.md ecrit :", schluesselAlle.length, "listes ;", "avant", JSON.stringify(summe(avant)), "apres", JSON.stringify(summe(apres)));
