// ============================================================
//  L'OUVERTURE DES 42 ÉCRANS P5 (porte 3 de la phase F).
//
//  Un écran P5 n'a pas d'adresse : il s'ouvre par un geste DANS un écran hôte.
//  La porte 3 demande, pour chacun, l'écran hôte ET l'ancre du pas qui l'ouvre.
//
//  CE QUE J'AI FAIT DE FAUX LE 12.10, et qui justifie cette réécriture entière.
//  Ma première version devinait l'hôte dans le TITRE que l'inventaire donne au
//  P5, et cherchait une ancre PORTANT l'id du panneau. Confrontée au registre
//  de l'app, cette méthode donne 10 hôtes justes sur 42 et 20 franchement faux.
//  Pire : pour `telefon-hochformat-474` elle ne trouvait aucune ancre — parce
//  que les siennes s'appellent `dispo.*` — et j'en ai conclu que ce n'était pas
//  un écran. C'en est un (DispoFalten.jsx), avec trois portes. Une preuve
//  d'absence se cherche CHEZ LE LECTEUR, pas dans mes motifs.
//
//  LE LECTEUR, c'est `src/diagnose/schirme-nach-abbildung.json` : l'app y tient
//  elle-même, pour ses 52 écrans P5, `tueren[].sicht` (la vue hôte),
//  `tueren[].anker` (les ancres du volet) et `tueren[].weg` (le chemin en
//  clair). K9 lit déjà cette table dans `ecran/p5.mjs` (p5TuerenLesen) : la
//  porte 3 n'avait donc rien à deviner, elle avait une table à lire.
//
//  CE QUE JE GARDE DE L'ANCIENNE PASSE : mon hypothèse du 12.10 reste écrite à
//  côté, sous `mon_hypothese_12_10`, avec le verdict de la confrontation. Un
//  motif de refus voyage avec son lot ; une erreur effacée ne s'apprend pas.
//
//  CE QUE CE SCRIPT NE FAIT PAS : il ne prouve rien. Une porte lue dans un
//  registre reste une porte DÉCLARÉE. `p5-verifier-ouverture.mjs` va à l'écran.
//
//   node scripts/v10/lauf4/harmonie/p5-ouverture.mjs [--ecrire]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const REGISTRE = join(W, "src/diagnose/schirme-nach-abbildung.json");
const ECRIRE = process.argv.includes("--ecrire");

const reg = JSON.parse(readFileSync(REGISTRE, "utf8"));
const portes = new Map();
for (const s of reg.schirme || []) {
  const t = (s.tueren || []).filter((x) => x && x.sicht);
  if (t.length) portes.set(s.id, { tueren: t, datei: s.datei || null, anker: s.anker || [], titel: s.titel || "" });
}
console.log(`### PORTE 3 · les ouvertures lues dans le registre de l app (${portes.size} ecrans P5 y ont une porte)`);
console.log(`    source : src/diagnose/schirme-nach-abbildung.json, genere le ${reg.erzeugtAm || "?"}\n`);

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
const bilan = { accord: 0, ancre_differente: 0, hote_corrige: 0, sans_porte: 0 };
for (const s of d.schirme || []) {
  const p = portes.get(s.id);
  const ancien = s.ouverture ? { hote: s.ouverture.hote, anker: s.ouverture.anker, methode: "hote devine du titre de l inventaire, ancre portant l id du panneau" } : { hote: null, anker: null, methode: "aucune ouverture trouvee par la devinette" };

  if (!p) {
    // Aucune porte au registre : c'est une absence CHEZ LE LECTEUR, donc elle
    // compte. Elle se dit, elle ne se remplace pas par une devinette.
    s.ouverture = null;
    s.ouverture_pourquoi_nulle = `le registre de l app (src/diagnose/schirme-nach-abbildung.json) ne donne AUCUNE porte a « ${s.id} » : ni sicht ni anker. L absence est constatee chez le lecteur, pas deduite d un titre.`;
    s.mon_hypothese_12_10 = { ...ancien, verdict: "sans objet : le registre n a pas de porte a confronter" };
    bilan.sans_porte += 1;
    continue;
  }

  const sichten = [...new Set(p.tueren.map((t) => t.sicht))];
  const hoteBon = ancien.hote && sichten.includes(String(ancien.hote));
  const ancreBonne = ancien.anker && p.tueren.some((t) => (t.anker || []).includes(ancien.anker));
  const verdict = !ancien.hote ? "mon ouverture etait NULLE, le registre en a une"
    : hoteBon && ancreBonne ? "ACCORD complet avec le registre"
    : hoteBon ? `hote juste, mais mon ancre « ${ancien.anker} » n est pas celle du registre`
    : `HOTE FAUX : je disais « ${ancien.hote} », le registre dit « ${sichten.join(" / ")} »`;
  if (hoteBon && ancreBonne) bilan.accord += 1; else if (hoteBon) bilan.ancre_differente += 1; else bilan.hote_corrige += 1;

  const t0 = p.tueren[0];
  s.ouverture = {
    hote: t0.sicht,
    anker: (t0.anker || [])[0] || null,
    anker_alle: [...(t0.anker || [])],
    chemin: t0.weg || null,
    wirt: t0.wirt || null,
    komponente: p.datei,
    ancres_du_panneau: p.anker.slice(0, 6),
    portes: p.tueren.map((t) => ({ sicht: t.sicht, weg: t.weg || null, anker: [...(t.anker || [])] })),
    tuerenZahl: p.tueren.length,
    quelle: "src/diagnose/schirme-nach-abbildung.json · tueren[].sicht et tueren[].anker, la table que l app tient elle-meme et que K9 lit dans ecran/p5.mjs",
    mesuree_a_l_ecran: false,
    a_confirmer: "une porte LUE dans un registre reste une porte DECLAREE : p5-verifier-ouverture.mjs va a l ecran, sur une semaine PEUPLEE, et c est lui qui ecrit mesuree_a_l_ecran",
  };
  s.mon_hypothese_12_10 = { ...ancien, verdict };
  delete s.candidat_faible;
  delete s.ouverture_pourquoi_nulle;
}

d.porte_3 = {
  demande: "chaque ligne avec son ouverture non nulle : l'ecran hote et l'ancre du pas qui l'ouvre",
  remplis: (d.schirme || []).filter((s) => s.ouverture).length,
  nuls: (d.schirme || []).filter((s) => !s.ouverture).length,
  total: (d.schirme || []).length,
  methode: "lue dans src/diagnose/schirme-nach-abbildung.json : l app tient elle-meme, pour ses 52 ecrans P5, la vue hote (tueren[].sicht), les ancres du volet (tueren[].anker) et le chemin en clair (tueren[].weg). Les P5 a plusieurs portes gardent les trois.",
  pourquoi_pas_la_devinette: "ma passe du 12.10 devinait l hote dans le titre de l inventaire : confrontee a ce registre, elle donne " + bilan.accord + " accords complets, " + bilan.ancre_differente + " bons hotes avec une autre ancre et " + bilan.hote_corrige + " hotes faux sur " + (d.schirme || []).length + ". Chaque ligne garde mon hypothese et son verdict sous mon_hypothese_12_10.",
  limite: "une porte declaree n est pas une porte prouvee. mesuree_a_l_ecran reste faux jusqu a ce que le verificateur ouvre le volet pour de vrai.",
};
console.log(`BILAN de la confrontation : accord ${bilan.accord} · bon hote mais autre ancre ${bilan.ancre_differente} · hote corrige ${bilan.hote_corrige} · sans porte au registre ${bilan.sans_porte}`);
for (const s of d.schirme || []) {
  if (s.ouverture) console.log(`  ✔ ${s.id.padEnd(28)} ${String(s.ouverture.hote).padEnd(14)} ${String(s.ouverture.anker).padEnd(26)} ${s.ouverture.tuerenZahl > 1 ? "(" + s.ouverture.tuerenZahl + " portes) " : ""}${String(s.mon_hypothese_12_10.verdict).slice(0, 48)}`);
  else console.log(`  ✗ ${s.id.padEnd(28)} ${String(s.ouverture_pourquoi_nulle).slice(0, 90)}`);
}
if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("\nP5-A-OUVRIR.json reecrit"); }
