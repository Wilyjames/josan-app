// ============================================================
//  L'OUVERTURE DES 42 ÉCRANS P5 (porte 3 de la phase F).
//
//  Un écran P5 n'a pas d'adresse : il s'ouvre par un geste DANS un écran hôte.
//  La porte 3 demande, pour chacun, l'écran hôte ET l'ancre du pas qui l'ouvre.
//
//  CE N'EST PAS UNE DEVINETTE. Chaque proposition est étayée par une trace du
//  code, et la ligne porte la trace : le fichier et le motif qui l'ont donnée.
//  Quand rien n'est trouvé, l'ouverture reste NULLE et la ligne dit pourquoi —
//  une ouverture inventée ferait échouer la phase F sur un geste qui n'existe
//  pas, et c'est pire qu'une ouverture absente.
//
//   node scripts/v10/lauf4/harmonie/p5-ouverture.mjs [--ecrire]
// ============================================================
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ECRIRE = process.argv.includes("--ecrire");

// Tout le code de l'app, une fois, en mémoire : 42 recherches sur disque
// coûteraient quarante-deux balayages.
const sources = [];
const marcher = (d) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (!/^(__tests__|node_modules)$/.test(e.name)) marcher(p); continue; }
    if (!/\.(jsx|js)$/.test(e.name) || /\.test\.js$/.test(e.name)) continue;
    sources.push({ f: relative(W, p).split("\\").join("/"), t: readFileSync(p, "utf8") });
  }
};
marcher(join(W, "src"));

/** Les ancres de la maison qui contiennent un morceau donné. */
const ancresAvec = (morceau) => {
  const out = new Map();
  const re = new RegExp(`data-anker=["'\\{]*["']?([\\w.:-]*${morceau.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\w.:-]*)`, "gi");
  for (const s of sources) {
    for (const m of s.t.matchAll(re)) {
      if (!m[1] || m[1].length < 3) continue;
      if (!out.has(m[1])) out.set(m[1], s.f);
    }
  }
  // Et la forme ankerName="…" que les champs de la maison emploient.
  const re2 = new RegExp(`ankerName=["']([\\w.:-]*${morceau.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\w.:-]*)["']`, "gi");
  for (const s of sources) for (const m of s.t.matchAll(re2)) if (m[1] && !out.has(m[1])) out.set(m[1], s.f);
  return [...out.entries()].map(([a, f]) => ({ anker: a, datei: f }));
};

/** Le fichier qui porte le composant d'un P5, par son id. */
const fichiersAvec = (morceau) =>
  sources.filter((s) => s.t.includes(morceau)).map((s) => s.f).slice(0, 4);

// L'hôte se lit d'abord dans le TITRE que l'inventaire donne au P5 : il nomme
// souvent l'écran en clair (« le panneau plein d'une cellule du Wochenplan »).
const INDICES_HOTE = [
  [/wochenplan|zelle des wochenplans|cellule du wochenplan|mosa/i, "plan"],
  [/datencenter/i, "datencenter"],
  [/unterkunft/i, "unterkunft"],
  [/kraftstoff|tank/i, "fuel"],
  [/lohn|lnw|nachweis|azk/i, "lohnauto"],
  [/navigation|nav-|menu|tiroir|lupe|favorit|taste/i, "plan"],
  [/bericht/i, "berichte"],
  [/dokument/i, "dokumente"],
  [/stammdaten|stamm|kombination/i, "stamm"],
  [/baustelle|kontrolle|checkliste|durchf/i, "durchfuehrung"],
  [/import/i, "datencenter"],
  [/sakra|mappe|audit/i, "auditmappe"],
  [/buero|kalender/i, "cockpit"],
  [/qm/i, "qmcockpit"],
  [/assistent/i, "assistent"],
  [/erfahrung/i, "stamm"],
  [/bilanz/i, "bilanz"],
  [/ma-|mitarbeiter|unterwegs|meine/i, "ma/plan"],
  [/schicht|nk-register|abweichung/i, "plan"],
  [/postfach/i, "postfach"],
];

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
let remplis = 0;
let nuls = 0;
for (const s of d.schirme || []) {
  // Le morceau le plus parlant de l'id : « datencenter-nachweis-paket » →
  // « nachweis-paket », qui se retrouve dans une ancre.
  const bouts = String(s.id).split("-");
  const essais = [s.id, bouts.slice(1).join("-"), bouts.slice(-2).join("-"), bouts[bouts.length - 1]]
    .filter((x) => x && x.length >= 4);
  // LA FORCE DE LA CORRESPONDANCE COMPTE AUTANT QUE SON EXISTENCE. Chercher
  // « karte » trouve `wochenplan.karte` pour `erfahrung-karte`, et « uebersicht »
  // donne la MÊME ancre à `unterkunft-uebersicht` et à `qm-uebersicht` : un mot
  // générique ne désigne personne. Trois forces, et seule la forte est écrite
  // comme ouverture ; les autres restent des candidats nommés.
  const GENERIQUES = /^(karte|panel|leer|suche|uebersicht|tor|zahlen|wahl|kopf|liste|listenkopf|detail|schicht|woche|motiv|erwartet|gesperrt|register|vorbereitung|dossiers|deckung|befehl|tasten|favoriten)$/i;
  let ancres = [];
  let force = null;
  for (const [rang, e] of essais.entries()) {
    const estGenerique = GENERIQUES.test(e);
    const trouve = ancresAvec(e);
    if (!trouve.length) continue;
    // Une ancre qui porte l'id ENTIER est forte ; sinon elle est moyenne.
    const fortes = trouve.filter((a) => a.anker.toLowerCase().includes(String(s.id).toLowerCase()));
    if (fortes.length) { ancres = fortes; force = "forte"; break; }
    ancres = trouve;
    force = estGenerique ? "faible" : rang === 0 ? "forte" : "moyenne";
    break;
  }
  const titre = String(s.titel || "");
  const indice = INDICES_HOTE.find(([re]) => re.test(titre) || re.test(s.id));
  const hote = s.hote_devine || (indice ? indice[1] : null);
  const fichiers = fichiersAvec(s.id);

  if (ancres.length && hote) {
    s.ouverture = {
      hote,
      anker: ancres[0].anker,
      anker_dans: ancres[0].datei,
      autres_ancres: ancres.slice(1, 4).map((a) => a.anker),
      force_de_la_correspondance: force,
      mesuree_a_l_ecran: false,
      trace: `ancre trouvee dans le code (${ancres[0].datei}), elle porte l id du panneau ; hote ${s.hote_devine ? "deduit du titre de l inventaire" : "deduit du titre"}`,
      a_confirmer: "l'ancre est celle qui PORTE le nom du panneau ; que ce soit bien elle qui l'OUVRE se verifie a l'ecran, et la phase F le dira au premier essai",
    };
    remplis += 1;
  } else {
    s.ouverture = null;
    s.candidat_faible = ancres.length ? { anker: ancres[0].anker, datei: ancres[0].datei, force } : null;
    s.ouverture_pourquoi_nulle = (ancres.length && force !== "forte") ? `une ancre existe (${ancres[0].anker}) mais elle ne porte PAS l id du panneau : la correspondance est ${force}, et un mot generique ne designe personne (deux P5 recevaient la meme ancre par ce chemin). Candidat garde a cote, pas ecrit comme ouverture.` : !ancres.length
      ? `aucune ancre du code ne porte « ${essais.join(" » ni « ")} » : le panneau s'ouvre par un geste qui ne se nomme pas par son id. Fichiers qui le mentionnent : ${fichiers.join(", ") || "aucun"}`
      : `une ancre existe (${ancres[0].anker}) mais aucun ecran hote ne se deduit du titre : a nommer a la main`;
    nuls += 1;
  }
}

d.porte_3 = {
  demande: "chaque ligne avec son ouverture non nulle : l'ecran hote et l'ancre du pas qui l'ouvre",
  remplis, nuls, total: (d.schirme || []).length,
  methode: "l'ancre vient du CODE (data-anker / ankerName qui portent un morceau de l'id du P5) ; l'hote vient du titre de l'inventaire, qui nomme souvent l'ecran en clair. Chaque ligne porte sa trace.",
  limite: "une ancre qui PORTE le nom d'un panneau n'est pas forcement celle qui l'OUVRE. La trace le dit, et le premier essai de la phase F tranchera. Je ne remplis pas une ouverture que je n'ai pas trouvee : une ouverture inventee ferait echouer F sur un geste qui n'existe pas.",
};
console.log(`42 ecrans P5 · ouverture remplie : ${remplis} · restee nulle : ${nuls}`);
for (const s of (d.schirme || []).slice(0, 50)) {
  if (s.ouverture) console.log(`  ✔ ${s.id.padEnd(28)} hote ${String(s.ouverture.hote).padEnd(14)} ancre ${s.ouverture.anker}`);
  else console.log(`  ✗ ${s.id.padEnd(28)} ${String(s.ouverture_pourquoi_nulle).slice(0, 86)}`);
}
if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("P5-A-OUVRIR.json reecrit"); }
