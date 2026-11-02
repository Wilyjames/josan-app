// ============================================================
//  LE MONTEUR DES RECETTES DU BLOC BE.
//
//  Les 469 fonctions du document d Abbildung sont ecrites par lots de dix
//  (docs/AUTOPILOT/VT2609/BE-LOSE.json) : chaque lot est un module
//  `scripts/v10/schirm/proben/be/<profil>-<n>.mjs` qui n exporte qu une
//  table, `GESTE`, ou chaque cle est une ANCRE du document et chaque valeur
//  la fonction qui joue cette fonction-la a l ecran et RELIT ce qu elle
//  vient de poser.
//
//  Ce monteur ecrit, pour chaque profil, la recette qui assemble ses lots :
//  `rz-be-<profil>.schirm.mjs`. La recette ne connait pas les ecrans ; elle
//  ouvre la maison une fois, distribue chaque geste a la fonction de son
//  ancre, et inscrit le verdict avec l ancre qui le porte. Le decoupage en
//  lots n a donc aucun effet sur le lauf : un profil s ouvre une fois.
//
//  Il ecrit aussi les modules de lot ABSENTS, vides. Un lot qui manque ne
//  doit pas empecher les autres de jouer : ses ancres sortiront BLOCKED
//  avec le motif « aucune recette pour cette ancre », ce qui se lit et se
//  repare, au lieu d un import casse qui rend le profil entier muet.
//
//  Usage : node scripts/v10/kampagne/be-montieren.mjs
// ============================================================
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const LOSE = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-LOSE.json");
const PROBEN = join(REPO, "scripts", "v10", "schirm", "proben");

const lose = JSON.parse(readFileSync(LOSE, "utf8"));
const parProfil = {};
for (const l of lose) (parProfil[l.profil] = parProfil[l.profil] || []).push(l);

mkdirSync(join(PROBEN, "be"), { recursive: true });
let neu = 0, montiert = 0;

for (const [profil, lots] of Object.entries(parProfil)) {
  lots.sort((a, b) => a.nr - b.nr);
  for (const l of lots) {
    const chemin = join(REPO, l.datei);
    if (existsSync(chemin)) continue;
    const liste = l.anker.map((a) => `//   S${a.seite}  ${a.anker}  ${a.titel}`).join("\n");
    writeFileSync(chemin, `// ============================================================
//  BLOC BE · ${profil} · lot ${l.nr} — ${l.anker.length} fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
${liste}
// ============================================================
export const GESTE = {};
`, "utf8");
    neu++;
  }

  // 23.09.2026 — LES LOTS S IMPORTENT EN ESPACE DE NOMS : un lot peut exporter,
  // a cote de GESTE, une table SAAT de SEMOIRS (des gestes qui ne prouvent
  // aucune fonction du document mais posent, marques et idempotents, la
  // precondition d une ancre d un AUTRE profil : les semences Kraftstoff
  // « BE-KS1-A/R/V » de mitarbeiter-2, par exemple). `import { SAAT }` d un
  // lot qui ne l exporte pas casserait TOUTE la recette du profil ; le
  // namespace rend `undefined`, et `|| {}` suffit.
  const imports = lots.map((l, i) => `import * as M${i + 1} from "./be/${profil}-${l.nr}.mjs";`).join("\n");
  const fusion = lots.map((l, i) => `M${i + 1}.GESTE`).join(", ");
  const fusionSaat = lots.map((l, i) => `M${i + 1}.SAAT || {}`).join(", ");
  const recette = `// ============================================================
//  BLOC BE · ${profil} — la recette qui joue les ${lots.reduce((a, l) => a + l.anker.length, 0)} fonctions du document.
//
//  ECRITE PAR scripts/v10/kampagne/be-montieren.mjs. Ne pas la modifier a
//  la main : elle se regenere. Les gestes vivent dans les lots
//  scripts/v10/schirm/proben/be/${profil}-*.mjs.
//
//  Le lanceur la joue par be-lauf.mjs : un seul profil Chrome, une seule
//  session, toutes les fonctions du profil a la suite. Chaque verdict porte
//  l ANCRE de la fonction jouee (gesteErgebnis, sixieme argument) : c est
//  par elle que le registre des 191 pages colore sa ligne, par identite et
//  non par un rapprochement de mots.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang, sitzungNachholen } from "./_vt2609-gemeinsam.mjs";
${imports}

const GESTE = Object.assign({}, ${fusion});
// Les SEMOIRS des lots (table SAAT, facultative) : des gestes qui ne prouvent
// aucune fonction du document ; be-lauf les joue par \`--saat <nom>\` et les
// inscrit dans SAAT-BE-<profil>.jsonl, jamais dans BEWEIS ni dans les 469.
const SAAT = Object.assign({}, ${fusionSaat});

export const probe = {
  nom: "rz-be-${profil}",
  braucht: "sitzung",
  origine: "VT2609 · bloc BE (BE-PLAN.json, profil ${profil})",
  joue: async (page, o) => {
    const gesten = gestenLesen();
    if (!(await anfang(page, o))) {
      // 17.09.2026 — le motif de anfang() se rend avec le BLOCKED : un
      // formulaire de connexion est une session perdue, « aucune barre de
      // travail en 60s » est une app qui ne s est pas posee (memoire).
      for (const g of gesten) gesteErgebnis(o, g, "BLOCKED", null, "session absente — " + (anfang.letzterGrund || "motif non rendu par anfang()"));
      return;
    }
    o.mesure("bloc-be", { profil: "${profil}", gefragt: gesten.length, bekannt: Object.keys(GESTE).length });
    for (const g of gesten) {
      const anker = (g.params && g.params.anker) || (g.be || [])[0] || "";
      const f = GESTE[anker] || SAAT[anker];
      if (typeof f !== "function") {
        gesteErgebnis(o, g, "BLOCKED", null, \`aucune recette pour l'ancre \${anker} : le lot qui la porte n'est pas ecrit\`);
        continue;
      }
      // 24.09.2026 — LA SESSION PERDUE AU MILIEU DU LOT (tour 5, master : 26
      // ancres jouees sur le formulaire de connexion apres un rechargement,
      // chacune ecrivant « entree absente du groupe »). anfang() ne passe
      // qu une fois : avant CHAQUE ancre, le formulaire a l ecran se releve
      // par la seconde chance d anfang (_vt2609-gemeinsam.mjs), et une
      // releve ratee rend BLOCKED en nommant la session, jamais le menu.
      const wach = await sitzungNachholen(page, o, { wo: anker });
      if (wach.noetig && !wach.lebt) {
        gesteErgebnis(o, g, "BLOCKED", { sitzung: wach }, \`session perdue avant cette fonction (formulaire de connexion a l ecran) et non relevee : \${wach.grund}\`);
        continue;
      }
      try {
        const r = (await f(page, o, g)) || {};
        let lu = r.lu === undefined ? null : r.lu;
        if (wach.noetig && lu && typeof lu === "object" && !Array.isArray(lu)) {
          lu = { ...lu, sitzung_nachgeholt: { vor: anker, s: wach.s, anzahl: wach.anzahl, vorher: wach.vorher } };
        }
        gesteErgebnis(o, g, r.statut || "FAIL", lu, r.grund || (r.statut ? "" : "la recette de l'ancre n'a rendu aucun statut"));
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 220));
      }
      await warten(150);
    }
  },
};
`;
  writeFileSync(join(PROBEN, `rz-be-${profil}.schirm.mjs`), recette, "utf8");
  montiert++;
}

console.log(`recettes montees : ${montiert} · lots crees (vides) : ${neu}`);
