// ============================================================
//  LOT L · 02.10.2026 — L'INDEX DES MANUELS, CONSTRUIT DEPUIS LES MANUELS.
//
//  Ordre de la fenêtre intégratrice (clause 340) : « "Wie mache ich … ?"
//  répond depuis les manuels de la maison (docs/handbuch/), avec le nom du
//  manuel et de la section : l'assistant cite, il n'invente pas une marche à
//  suivre. »
//
//  POURQUOI UN INDEX CONSTRUIT, ET PAS UNE LECTURE À LA VOLÉE. La logique de
//  l'assistant est PURE : elle ne lit aucun fichier, sinon elle ne se rejoue
//  pas au banc. L'index est donc une DONNÉE, produite ici une fois, relue
//  par `src/lib/assistent/handbuch.js`.
//
//  CE QU'IL GARDE, ET CE QU'IL LAISSE. Il garde le manuel, le titre de la
//  section, son ancre quand elle existe, et les MOTS de la section. Il ne
//  garde PAS le texte : l'assistant ne récite pas un manuel, il le cite et
//  ouvre la bonne page. Cela tient l'index petit, et cela tient la règle :
//  « il cite, il n'invente pas ».
//
//  LE TITRE DU MANUEL vient de son `h1`. Sans `h1`, le nom du fichier sert,
//  et le fichier le DIT (`titelAusDatei: true`) : un titre déduit ne se fait
//  pas passer pour un titre écrit.
// ============================================================
import fs from "node:fs";
import path from "node:path";
// Le repli des mots vit dans la logique, pas ici : une seule regle, un seul endroit.
import { execFileSync } from "node:child_process";
import { woerterVon } from "../../src/lib/assistent/worte.js";

/**
 *  LA DATE D UN MANUEL, lue dans le journal du depot.
 *
 *  02.10.2026, le propriétaire : « ils sont deja vieux.. l app a eu tellement d
 *  update entre temps », puis « Les manuels ne sont plus adapter a la
 *  version de l app actuelle ». Mesure : dix-huit manuels de profil datent
 *  du 09.08.2026, et src/ a recu 1678 commits depuis.
 *
 *  Une citation sans sa date laisse croire qu elle decrit l app
 *  d aujourd hui. L index porte donc la date de chaque manuel, pour que
 *  l assistant ne puisse pas citer un manuel vieux sans le dire.
 */
function datumVon(datei) {
  try {
    const d = execFileSync("git", ["log", "-1", "--format=%ad", "--date=short", "--", path.join(DOSSIER, datei)],
      { encoding: "utf8" }).trim();
    return d || null;
  } catch { return null; }
}

/**
 *  LE NOM DE CHAQUE MANUEL — une DONNEE, pas un texte d ecran.
 *
 *  02.10.2026, remarque de la fenetre integratrice, et elle est juste : un
 *  titre de manuel n est pas une phrase que la maison adresse a quelqu un,
 *  c est le nom d un document. Il n a donc pas a etre traduit en cinq
 *  langues : « Einsatzleiter » reste « Einsatzleiter » en roumain comme en
 *  polonais, puisque c est le nom du fichier que l ecran ouvre.
 *
 *  Ces noms vivaient dans un litteral de lib/assistent/handbuch.js, ou le
 *  balayage des textes d ecran les voyait et les reclamait. Ils entrent
 *  desormais dans l index, avec le reste de ce qu on sait des manuels.
 *
 *  Les trente-cinq manuels portent TOUS le meme h1 (« Notice d utilisation »),
 *  qui ne les distingue pas : leur identite est leur fichier, et cette table
 *  lui donne le nom sous lequel la maison le designe.
 */
const NAMEN = {
  administrator: "Administrator", einsatzleiter: "Einsatzleiter",
  fahrgemeinschaft: "Fahrgemeinschaft", fuhrpark: "Fuhrpark",
  geschaeftsfuehrung: "Geschaeftsfuehrung", "guide-general": "Allgemeine Einfuehrung",
  kraftstoff: "Kraftstoff", lnb: "Lohnbuchhaltung", lohn: "Lohn",
  material: "Material", mitarbeiter: "Mitarbeiter", "mitarbeiter-de": "Mitarbeiter (deutsch)",
  projektmanager: "Projektmanager", sakra: "Sakra", statistiker: "Statistiker",
  teamleiter: "Teamleiter", unterkunft: "Unterkunft", verwaltung: "Verwaltung",
  unterweisungen: "Unterweisungen (Uebersicht)",
};
/** Le nom d un manuel, ou son fichier quand la table ne le nomme pas. */
function nameVon(stamm) {
  if (NAMEN[stamm]) return NAMEN[stamm];
  const u = /^unterweisung-(.+)$/.exec(stamm);
  if (u) return "Unterweisung " + (NAMEN[u[1]] || u[1]);
  return stamm;
}

const DOSSIER = "docs/handbuch";
const ZIEL = "src/lib/assistent/handbuchIndex.js";

const sansBalises = (s) => String(s).replace(/<[^>]+>/g, " ").replace(/&[a-z]+;|&#\d+;/gi, " ").replace(/\s+/g, " ").trim();

function manuelLesen(datei) {
  const t = fs.readFileSync(path.join(DOSSIER, datei), "utf8");
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(t);
  const titel = h1 ? sansBalises(h1[1]) : "";
  const stamm = datei.replace(/\.html$/i, "");
  const abschnitte = [];
  // chaque h2/h3, et le texte jusqu'au titre suivant
  const re = /<(h[23])([^>]*)>([\s\S]*?)<\/\1>([\s\S]*?)(?=<h[123][\s>]|$)/gi;
  let m;
  while ((m = re.exec(t))) {
    const attrs = m[2] || "";
    const titreSection = sansBalises(m[3]);
    if (!titreSection) continue;
    const anker = /id="([^"]+)"/i.exec(attrs);
    const corps = sansBalises(m[4]);
    const w = woerterVon(titreSection + " " + corps);
    if (!w.length) continue;
    abschnitte.push({ h: stamm, t: titreSection, a: anker ? anker[1] : null, w });
  }
  return { stamm, titel, titelAusDatei: !titel, abschnitte };
}

const dateien = fs.readdirSync(DOSSIER).filter((f) => /\.html$/i.test(f) && f !== "index.html").sort();
const manuels = [];
const abschnitte = [];
for (const d of dateien) {
  const m = manuelLesen(d);
  if (!m.abschnitte.length) continue;
  manuels.push({ h: m.stamm, name: nameVon(m.stamm), titel: m.titel || m.stamm, titelAusDatei: m.titelAusDatei, stand: datumVon(d) });
  for (const a of m.abschnitte) abschnitte.push(a);
}

const tete = `// ============================================================
//  LOT L · L'INDEX DES MANUELS — FICHIER PRODUIT, NE PAS ÉCRIRE À LA MAIN.
//
//  Produit par scripts/assistent/handbuch-index-bauen.mjs depuis
//  docs/handbuch/. Quand un manuel change, on relance le script ; on ne
//  corrige pas ce fichier, sinon l'index cesse de dire ce que les manuels
//  disent.
//
//  Chaque section porte : h = le manuel, t = le titre de la section,
//  a = son ancre (ou null), w = ses mots repliés.
//  ${manuels.length} manuels, ${abschnitte.length} sections.
//  Chaque manuel porte sa DATE (stand) : une citation sans son age laisse
//  croire qu elle decrit l app d aujourd hui.
// ============================================================
`;

const corps = tete
  + "export const HANDBUECHER = Object.freeze(" + JSON.stringify(manuels) + ");\n"
  + "export const ABSCHNITTE = Object.freeze(" + JSON.stringify(abschnitte) + ");\n";

fs.writeFileSync(ZIEL, corps, "utf8");
console.log("manuels : " + manuels.length + " · sections : " + abschnitte.length
  + " · " + Math.round(corps.length / 1024) + " ko");
const sansTitre = manuels.filter((m) => m.titelAusDatei);
if (sansTitre.length) console.log("sans h1, titre deduit du nom : " + sansTitre.map((m) => m.h).join(", "));
