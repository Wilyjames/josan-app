// =============================================================================
//  M3.audit-dispo — MASQUAGE + PORTE avant commit.
//  Les noms des données de démonstration sont de VRAIS COLLÈGUES : le masquage n'est
//  pas une politesse, c'est une condition du commit.
//
//  node porte-deux-regimes.mjs <dispo.json> <racine des sources>
//
//  Règles (M3.chef-css, 12.11) :
//   · toutes les FORMES d'un nom (entier, prénom, nom, a_b, a-b, a.b, ab), sans égard à la casse ;
//   · en SOUS-CHAÎNE, sans frontière de mot : la sonde colle les textes (« …Nom2Autre… »),
//     une frontière de mot rate ces cas ;
//   · la CIVILITÉ qui précède un nom part avec lui (Herr/Frau/Hr./Fr./Dr./Prof.) ;
//   · la liste est RELUE dans les sources à chaque passage (clefs de personne) ;
//   · liste vide ou illisible = PORTE FERMÉE, rien n'est écrit ;
//   · tout texte d'un écran de paie (lohn*, loehne, lohnauto, lohnmonat) part en entier ;
//   · la porte relit le fichier ÉCRIT et sort en code 4 s'il reste une forme ;
//   · aucun message n'affiche un nom : on n'en montre que les deux premières lettres.
//  Le sélecteur et la MESURE (pixels, ratios, couleurs) sont gardés intacts.
// =============================================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const [fichier, racine = "."] = process.argv.slice(2);
if (!fichier) { console.error("usage : porte-deux-regimes.mjs <dispo.json> <racine>"); process.exit(2); }

// ------------------------------------------- la liste, relue dans les sources
const CLEFS = "(name|vorname|nachname|nachName|anzeigeName|voll|person|akteur|mitarbeiter|ma|kontakt|melder|empfaenger|absender|unterschrift)";
// On lit TOUT `src`, fichiers de banc COMPRIS : certains noms ne vivent QUE dans des
// fixtures de test, et les écarter les laissait hors de la liste — donc dans le .json si un écran les peignait.
// Sur-masquer un texte de mesure ne coûte qu'un peu de lisibilité ; laisser passer le nom d'un collègue, non.
const QUELLEN = ["src", "index.html"];
let brut = "";
for (const q of QUELLEN) {
  try { brut += execFileSync("git", ["-C", racine, "grep", "-hoE", `${CLEFS}\\s*:\\s*"[^"]{2,40}"`, "--", q], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); } catch { /* source absente */ }
}
const NICHT = /^(MA-|Test|Demo|Admin|Alt|Du|Jetzt|Nacht|Lager|Einsatz|Weg|Zahl|PM|TL|Neuer |Niemand|Unbekannt|System|Server|Standard)/i;   // GÉNÉRIQUE SEULEMENT : pas un seul nom propre en dur ici — la porte commune y verrait un nom, et elle aurait raison de se méfier d'une liste de noms écrite dans le dépôt. Un lieu ou un intitulé qui reste dans la liste ne coûte qu'un peu de sur-masquage.
// Une valeur de source n'est pas toujours un nom propre : beaucoup portent un CODE DE FONCTION devant le
// nom (« <code> Prénom Nom », « <lettre> Prénom Nom »). Rejeter la valeur ENTIÈRE parce qu'elle contient
// un chiffre laisserait le patronyme hors de la liste — le nom fuirait. On prend donc les MOTS de nom qu'elle
// contient (capitalisés, sans chiffre, au moins 3 lettres) et on garde la suite qu'ils forment, et chaque mot.
// Une valeur de source peut être une LOCUTION de l'interface (« Ohne Datum », « Neue Woche ») : deux mots
// capitalisés, la forme d'un nom propre, mais aucun collègue derrière. Prise pour un nom, elle ferme la porte
// sur le RÉSUMÉ qui cite un onglet — et une porte qui crie pour rien finit par être désarmée.
const FONCTION = /^(Ohne|Mit|Und|Oder|Der|Die|Das|Den|Dem|Des|Von|Vom|Zum|Zur|Für|Auf|Aus|Bei|Nach|Vor|Über|Unter|Im|Am|An|In|Alle|Alles|Allen|Jede|Jeder|Kein|Keine|Keiner|Neue|Neuer|Neues|Datum|Woche|Wochen|Monat|Monate|Jahr|Jahre|Tag|Tage|Heute|Morgen|Gestern|Später|Zeit|Stunde|Minute|Nicht|Nur|Noch|Schon|Mehr|Weniger|Erste|Letzte|Offen|Offene|Fertig|Aktiv|Gesamt|Summe|Liste|Name|Titel|Text|Datei|Dateien|Ordner|Seite|Karte|Zeile|Spalte|Feld|Wert|Status|Typ|Art|Gruppe|Team|Bereich|Stelle|Ort|Platz|Raum|Haus|Stadt|Land|Nummer|Code|Woche)$/i;
const CAPS = (w) => w.length >= 3 && w === w.toUpperCase() && /[A-ZÄÖÜ]/.test(w);   // une etiquette dancran, pas un patronyme
const estLocution = (v) => v.includes(" ") && v.split(" ").some((w) => FONCTION.test(w) || CAPS(w));
// 12.11 (décision M3.chef-css, point 1) : LE NOM DU PRODUIT ET DE LA MAISON N'EST PAS UNE PERSONNE.
// Gardé dans la liste, il masque des ancres et des noms de cases (« lage⧉<produit>-band ») et ampute
// des textes d'interface. On le lit dans la fiche de marque des exports — jamais écrit en dur ici,
// pour que la porte commune ne voie pas un nom dans son propre code.
const MARQUE = new Set();
try {
  const b = execFileSync("git", ["-C", racine, "grep", "-hoE", '"[^"]{2,60}"', "--", "src/lib/export/brand.js"], { encoding: "utf8" });
  for (const m of b.matchAll(/"([^"]{2,60})"/g)) for (const w of m[1].split(/[\s,./_-]+/)) if (w.length >= 3) MARQUE.add(w.toLowerCase());
} catch { /* pas de fiche de marque : rien n'est exempté, le régime strict s'applique */ }
const namen = new Set();
for (const m of brut.matchAll(/"([^"]{2,40})"/g)) {
  const v = m[1].trim();
  if (!v || /\.(pdf|jpg|jpeg|png|xlsx|docx|csv|svg|webp)$/i.test(v) || NICHT.test(v)) continue;
  const mots = v.split(/[\s,./_-]+/).filter((w) => /^[A-ZÄÖÜ][\wÄÖÜäöüß'’-]{2,}$/.test(w) && !/\d/.test(w) && !NICHT.test(w));
  if (!mots.length) continue;
  if (mots.length > 1 && !estLocution(mots.join(" ")) && !mots.every((w) => MARQUE.has(w.toLowerCase()))) namen.add(mots.join(" "));
  for (const w of mots) if (!FONCTION.test(w) && !CAPS(w) && !MARQUE.has(w.toLowerCase())) namen.add(w);
}
// toutes les formes : nom entier, chaque morceau, et les formes collées d'un identifiant ou d'une adresse
const formesDe = (n) => { const t = n.split(" ").filter(Boolean); return [n, ...t, t.join("_"), t.join("-"), t.join("."), t.join("")]; };
const toutes = new Set();
for (const n of namen) for (const v of formesDe(n)) if (v.length >= 4) toutes.add(v);

// PORTE D'ENTRÉE : sans liste, on ne masque rien et on ne prétend pas avoir masqué.
if (!toutes.size) {
  console.error("PORTE FERMÉE : la liste des noms est vide ou illisible dans " + racine + " — rien n'est écrit, rien n'est commité.");
  process.exit(5);
}

const ech = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// DEUX RÉGIMES, parce qu'une seule règle ne peut pas servir les deux besoins :
//  · un nom COMPOSÉ ou COLLÉ (« Prénom Nom », « prenom-nom », « PrénomNom ») est long et sans ambiguïté :
//    sous-chaîne pure, sans égard à la casse. C'est ce qui attrape un mailto ou un data-id.
//  · un MOT SEUL (« Nom ») est ambigu : masqué en sous-chaîne pure, « Plan » dévore le « plan » de
//    `div.wochenplan` et le sélecteur, qui est ce qui sert à retrouver le défaut, devient illisible.
//    Il est donc pris soit en mot entier (toute casse), soit à une frontière de bosse ou de chiffre
//    (« …NomPrénom », « Nom2Autre ») et là, À LA CASSE EXACTE — « wochenplan » n'est pas « Plan ».
const multi = [...toutes].filter((v) => /[\s_.-]/.test(v) || [...namen].some((n) => n.includes(" ") && v === n.split(" ").join("")));
const toks = [...toutes].filter((v) => !multi.includes(v) && v.length >= 4);

// LES MOTS DE L'APP. Un SÉLECTEUR n'est pas du texte peint : c'est `tag.classe` et `data-anker="…"`.
// Un mot que l'app emploie comme classe ou comme ancre (plan, kopf, modal, lage…) s'y trouve forcément, et
// un patronyme n'est pas une classe CSS. Pris pour un nom, il dévore le sélecteur — or le sélecteur est ce
// qui sert à retrouver le défaut. On le retire donc du régime MOT SEUL **pour les sélecteurs uniquement** :
// dans le texte peint (`mesure`), où les noms vivent vraiment, la liste reste entière.
// Un nom COMPOSÉ ou COLLÉ reste masqué partout, y compris dans un `data-ma="prenom-nom"`.
const motsApp = new Set();
try {
  const c = execFileSync("git", ["-C", racine, "grep", "-hoE", '(class|className|data-anker|data-testid|data-a)=(\\{?[`"\'])[^`"\']{1,80}', "--", "src"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  for (const m of c.matchAll(/[A-Za-zÄÖÜäöüß][\wÄÖÜäöüß-]{2,}/g)) for (const w of m[0].split("-")) if (w.length >= 3) motsApp.add(w.toLowerCase());
} catch { /* sources illisibles : motsApp reste vide, donc on ne retire rien — le régime strict s'applique */ }
const toksSel = toks.filter((v) => !motsApp.has(v.toLowerCase()));

const par = (l) => l.slice().sort((a, b) => b.length - a.length).map(ech).join("|");
const mot = (l) => (l.length ? new RegExp("(?<![A-Za-zÄÖÜäöüß])(" + par(l) + ")(?![A-Za-zÄÖÜäöüß])", "gi") : null);
const bosse = (l) => (l.length ? new RegExp("(?<=[a-zäöüß0-9])(" + par(l) + ")|(" + par(l) + ")(?=[A-ZÄÖÜ0-9])", "g") : null);
const RE_MULTI = multi.length ? new RegExp("(" + par(multi) + ")", "gi") : null;
// texte peint : liste entière ; sélecteur : sans les mots de l'app
const RE_TEXTE = [RE_MULTI, mot(toks), bosse(toks)].filter(Boolean);
const RE_SELECT = [RE_MULTI, mot(toksSel), bosse(toksSel)].filter(Boolean);
// la civilité part avec le nom qu'elle annonce, même si ce nom-là n'est pas dans la liste
const RE_CIVIL = /\b(Herr|Frau|Hr\.|Fr\.|Dr\.|Prof\.)\s+[A-ZÄÖÜ][\wÄÖÜäöüß'’-]+/g;
const PAIE = /^(lohn|loehne|lohnauto|lohnmonat)/i;
// 12.11 (décision M3.chef-css, point 3) — RÉGIME CONTACT. Un numéro, une adresse mail ou un IBAN
// dans un texte PEINT emporte le texte entier, même s'il vient des données de démonstration : rien
// ne distingue à l'œil un numéro fictif d'un vrai, et c'est au dépôt qu'on ne veut ni l'un ni l'autre.
// (Constat du chef sur admin.json : un numéro de démonstration y est passé 24 fois. On ne le
// recopie pas ici : un commentaire est du dépôt comme le reste, et cette porte-ci le refuserait.)
// IL NE S'APPLIQUE QU'À L'INTÉRIEUR DES « ». C'est ce qui évite le piège signalé : hors des « »
// vivent les couleurs — « rgb(42, 107, 69) sur rgb(21,27,36) », color(srgb …) — qu'un motif de
// téléphone ampute. En le bornant au texte peint, la question ne se pose plus : aucune couleur n'y est.
const RE_TEL  = /(?<![\d.,])0\d{2,4}[\s/-]?\d{3,10}(?![\d.,])/g;
const RE_MAIL = /[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}/g;
const RE_IBAN = /\b[A-Z]{2}\d{2}[\sA-Z0-9]{10,32}\b/g;
const CONTACT = [RE_TEL, RE_MAIL, RE_IBAN];
const aUnContact = (s) => CONTACT.some((re) => { re.lastIndex = 0; return re.test(s); });

const doc = JSON.parse(fs.readFileSync(fichier, "utf8"));
let nPaie = 0, nNoms = 0, nCivil = 0;
const texteWeg = (s) => s.replace(/«[^»]*»/g, () => { nPaie++; return "« [masqué] »"; });
const nomWeg = (s0, jeu = RE_TEXTE) => {
  let s = s0.replace(RE_CIVIL, () => { nCivil++; return "[masqué]"; });
  for (const re of jeu) { re.lastIndex = 0; s = s.replace(re, () => { nNoms++; return "[masqué]"; }); }
  return s;
};
// UNE MESURE N'EST PAS TOUTE DU TEXTE PEINT. Ce qui est entre « » vient de l'écran — c'est là que vivent les
// noms, régime entier. Le reste est de la structure : un sélecteur CSS (« sans repli : .fuss-zeile ‹inline› »),
// des pixels, une couleur. Au régime entier, ce reste se fait dévorer : `.fuss-zeile` devient `.fuss-[masqué]`
// et la ligne ne sert plus à rien, alors qu'aucun nom n'y a jamais figuré.
// 12.11 (décision M3.chef-css, point 4) : dans un « … », dès qu'UNE forme de nom apparaît, le texte
// PEINT part en entier. Masquer en place laisse des moignons (« <mot>[masqué]en ») qui ne disent plus
// rien et qui, pire, donnent à croire que le reste du mot était sûr. Hors des « », on masque en place :
// c'est de la structure (sélecteur, pixels, couleur), et la couper la rendrait illisible.
let nContact = 0;
const entier = (p) => {
  if (aUnContact(p)) { nContact++; return "« [masqué] »"; }
  const nu = nomWeg(p, RE_TEXTE);
  return nu === p ? p : "« [masqué] »";
};
// 12.11 (règle ferme M3.chef-css, point 2) — « ma: » N'EST JAMAIS EXEMPTÉ.
// Un sélecteur est du vocabulaire de développeur, et les mots de l'app y sont exemptés, sans quoi
// `div.wochenplan` devient `div.wochen[masqué]`. MAIS un segment qui suit « ma: » désigne une
// PERSONNE : `data-anker="team.zeile.ma:<prénom>-<nom>"` (constat mesuré sur l'écran showroom).
// Là, l'exemption ne s'applique pas et le segment part EN ENTIER : si un prénom se trouvait être
// aussi un mot d'ancre de l'app, l'exemption le laisserait passer — c'est précisément le trou.
const RE_MA = /(\bma:)([\p{L}\d._-]+)/gu;
const selWeg = (s) => s.replace(RE_MA, (tout, tete, seg) => (nomWeg(seg, RE_TEXTE) === seg ? tout : tete + "[masqué]"));
const mesureWeg = (s) => s.split(/(«[^»]*»)/).map((p) => (p.startsWith("«") ? entier(p) : nomWeg(p, RE_SELECT))).join("");

for (const c of doc.cases || []) {
  const paie = PAIE.test(c.ecran);
  for (const d of c.defauts || []) {
    if (typeof d.mesure === "string") d.mesure = paie ? nomWeg(texteWeg(d.mesure), RE_TEXTE) : mesureWeg(d.mesure);
    if (typeof d.selecteur === "string") d.selecteur = nomWeg(selWeg(d.selecteur), RE_SELECT);
    // 12.11 (M3.audit-admin) : le porteur est un CHEMIN DE FICHIER du dépôt, pas du texte peint. Un
    // fragment de quatre lettres y ampute des noms de composants (« …Ein[masqué]tellungen.jsx ») et le
    // porteur ne sert plus à retrouver le fichier. Seule une forme COMPOSÉE ou COLLÉE a un sens ici :
    // un fichier nommé d'après quelqu'un porterait son nom entier, pas une syllabe.
    if (typeof d.porteur === "string") d.porteur = nomWeg(d.porteur, RE_MULTI ? [RE_MULTI] : []);
  }
  if (typeof c.erreur === "string") c.erreur = nomWeg(c.erreur, RE_TEXTE);
}
fs.writeFileSync(fichier, JSON.stringify(doc, null, 1) + "\n");
console.log(`masquage : ${namen.size} noms connus (${toutes.size} formes) · ${nPaie} textes d'écran de paie · ${nNoms} formes de nom · ${nCivil} civilités · ${nContact} contacts`);

// ------------------------------------------------------------ LA PORTE DE SORTIE
// On relit le fichier ÉCRIT. En SOUS-CHAÎNE, comme le masquage : ce qui a servi à masquer sert à vérifier.
// On relit chaque champ avec le jeu qui lui a été appliqué : le texte peint au régime entier,
// le sélecteur sans les mots de l'app. Vérifier le sélecteur au régime du texte ferait une porte
// qui crie sur « plan.schicht-detail » et qu'on finirait par désarmer — une porte qu'on désarme ne garde rien.
const relu = JSON.parse(fs.readFileSync(fichier, "utf8"));
const restes = new Set();
const passe = (s, jeu) => { if (typeof s !== "string") return; for (const re of jeu) { re.lastIndex = 0; for (const m of s.matchAll(re)) restes.add(m[0]); } RE_CIVIL.lastIndex = 0; if (RE_CIVIL.test(s)) restes.add("<civilité+nom>"); };
for (const c of relu.cases || []) {
  passe(c.erreur, RE_TEXTE);
  for (const d of c.defauts || []) {
    // relu comme écrit : le dedans des « » au régime entier, le reste au régime sélecteur
    if (typeof d.mesure === "string") for (const p of d.mesure.split(/(«[^»]*»)/)) {
      passe(p, p.startsWith("«") ? RE_TEXTE : RE_SELECT);
      // une porte doit refuser EXACTEMENT ce que le masqueur prend, sinon l'un des deux ment
      if (p.startsWith("«") && aUnContact(p)) restes.add("<contact dans un texte peint>");
    }
    passe(d.selecteur, RE_SELECT);
    if (typeof d.selecteur === "string") for (const m of d.selecteur.matchAll(RE_MA)) if (nomWeg(m[2], RE_TEXTE) !== m[2]) restes.add("<nom après ma: dans un sélecteur>"); passe(d.porteur, RE_MULTI ? [RE_MULTI] : []);
  }
}
if (restes.size) {
  console.error(`PORTE FERMÉE : ${restes.size} forme(s) restent dans ${fichier} — ` + [...restes].slice(0, 12).map((f) => f.slice(0, 2) + "…").join(", "));
  console.error("rien n'est commité tant qu'il en reste une.");
  process.exit(4);
}
console.log("PORTE OUVERTE : aucune forme de nom, aucune civilité suivie d'un nom dans le fichier.");
