// ============================================================
//  16.08 · TEST 16 · DÉFAUT n°179 — LA PASTILLE DE REPOS SUIVAIT LA
//  PERSONNE, PAS LE JOUR.
//
//  Provoqué à l'écran, KW 33 : chantier `P-TEST16-RUHE`, `T4-MA-STORNO`
//  posé jeudi 22:00-06:00 puis vendredi 07:00-15:00 — **une heure** de repos.
//  L'app a réagi juste, pendant la frappe :
//
//      T4-MA-STORNO   Σ 22:30 H/W   ⏱ 1.0 H
//      ⚠ HINWEISE (1)
//         T4-MA-STORNO · <11H RUHE → Schicht kürzen oder Person tauschen
//
//  MAIS en ouvrant la Schicht du DIMANCHE (T10-BAU-CONFIRM, 08:00-16:00,
//  précédée du vendredi 15:00 — quarante et une heures de repos) :
//
//      T4-MA-STORNO   Σ 22:30 H/W   ⏱ 1.0 H      ← la même pastille
//      (aucun bloc HINWEISE)                      ← le panneau, lui, se tait
//
//  La pastille annonçait « une heure de repos » sur un jour qui en avait
//  quarante et une. Le panneau du dessous, indexé `personne|jour`, avait
//  raison ; la pastille, non.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `ruheVerstoesse`
//  rend `{name, gap, vonE, zuE}` : les deux Schichten de la paire sont
//  nommées, chacune avec sa semaine (`weekTag`) et son jour (`tag`).
//  L'agrégation jetait tout cela pour ne garder que le nom — et la fonction
//  était appelée SANS bornes de dates, donc sur toutes les semaines de la
//  base. Une violation en février 2027 marquait les lignes d'août 2026.
//
//  C'est le même geste que le n°178, une heure plus tôt : une information
//  fine à la source, aplatie par son consommateur. Là on comptait des lignes
//  au lieu de problèmes ; ici on perd le jour.
//
//  CE QUE ÇA COÛTAIT : une pastille rouge sur des journées irréprochables.
//  Troisième fois de la soirée qu'un avertissement crie pour rien (n°177 sur
//  une nuit annulée, n°178 en double, n°179 partout) — et la vigilance d'un
//  planificateur n'est pas une ressource renouvelable.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, ruheVerstoesse } from "../lib/woche.js";

const MONTAG = new Date(2026, 7, 10);
const NAME = "T4-MA-STORNO";
const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** La semaine mesurée : la paire jeudi/vendredi, et le dimanche innocent. */
function woche() {
  const b = emptyBlock();
  b.titles[3] = "P-TEST16-RUHE"; b.titles[4] = "P-TEST16-RUHE"; b.titles[6] = "T10-BAU-CONFIRM";
  b.days[3] = { ...b.days[3], uhrzeit: "22:00-06:00", status: "" };   // Do nuit
  b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", status: "" };   // Fr matin → 1 h de repos
  b.days[6] = { ...b.days[6], uhrzeit: "08:00-16:00", status: "" };   // So — 41 h après le Fr
  b.pers = [{ perDay: PERDAY() }];
  for (const d of [3, 4, 6])
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag: "10.08-16.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

/** La règle d'affichage, telle qu'elle vit dans App.jsx — indexée par
 *  `nom|semaine|jour`, et marquant LES DEUX bouts de la paire. */
function plaketten(data) {
  const out = {};
  for (const v of ruheVerstoesse(data)) {
    for (const e of [v.vonE, v.zuE]) {
      if (!e) continue;
      const k = `${v.name}|${e.weekTag}|${e.tag}`;
      const p = out[k] || (out[k] = { n: 0, min: 99 });
      p.n++; if (v.gap < p.min) p.min = v.gap;
    }
  }
  return out;
}

const KW33 = "10.08-16.08.26";

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le radar sait déjà OÙ, il fallait le lire.
// ------------------------------------------------------------
describe("n°179 · UNIT — la violation porte une semaine et un jour", () => {
  const v = ruheVerstoesse({ weeks: [woche()] }).filter((x) => x.name === NAME);

  it("① le conflit est trouvé, et un seul", () => {
    expect(v).toHaveLength(1);
    expect(Math.round(v[0].gap * 10) / 10, "jeudi 06:00 → vendredi 07:00").toBe(1);
  });

  it("② ⭐ il DÉSIGNE ses deux Schichten — c'est ce qu'on jetait", () => {
    expect(v[0].vonE.tag, "celle qui finit trop tard : jeudi").toBe(3);
    expect(v[0].zuE.tag, "celle qui commence trop tôt : vendredi").toBe(4);
    expect(v[0].vonE.weekTag).toBe(KW33);
    expect(v[0].zuE.weekTag).toBe(KW33);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le radar et la pastille, sur la vraie semaine.
//  Sens 1 (radar → écran) : ce que le radar situe doit se voir LÀ.
//  Sens 2 (écran → radar) : là où le radar ne dit rien, l'écran se tait.
// ------------------------------------------------------------
describe("n°179 · KETTE — la pastille se pose sur les jours concernés", () => {
  const P = plaketten({ weeks: [woche()] });

  it("③ le défaut d'origine, REJOUÉ : l'ancienne clé marquait toute la personne", () => {
    const parNom = {};
    for (const v of ruheVerstoesse({ weeks: [woche()] })) {
      const p = parNom[v.name] || (parNom[v.name] = { n: 0, min: 99 });
      p.n++; if (v.gap < p.min) p.min = v.gap;
    }
    expect(parNom[NAME], "un seul seau pour tous les jours").toBeTruthy();
    // et donc, quel que soit le jour demandé, la pastille sortait
    for (const d of [0, 1, 2, 3, 4, 5, 6])
      expect(!!parNom[NAME], `l'ancienne règle marquait aussi le jour ${d}`).toBe(true);
  });

  it("④ ⭐ jeudi et vendredi portent la pastille — les deux bouts de la paire", () => {
    expect(P[`${NAME}|${KW33}|3`], "jeudi finit trop tard").toBeTruthy();
    expect(P[`${NAME}|${KW33}|4`], "vendredi commence trop tôt").toBeTruthy();
    expect(P[`${NAME}|${KW33}|3`].min).toBe(1);
    expect(P[`${NAME}|${KW33}|4`].min).toBe(1);
  });

  it("⑤ ⭐ le DIMANCHE ne la porte plus — c'est le cas mesuré à l'écran", () => {
    expect(P[`${NAME}|${KW33}|6`],
      "quarante et une heures de repos ne sont pas « ⏱ 1.0 h »").toBeUndefined();
  });

  it("⑥ ni les jours où la personne ne travaille pas", () => {
    for (const d of [0, 1, 2, 5])
      expect(P[`${NAME}|${KW33}|${d}`]).toBeUndefined();
  });

  it("⑦ ⭐ une violation dans UNE AUTRE SEMAINE ne marque pas celle-ci", () => {
    // `ruheVerstoesse` est appelé sans bornes : il balaye toute la base. Sans
    // la semaine dans la clé, un conflit de février 2027 marquait août 2026.
    const andere = emptyBlock();
    andere.titles[0] = "P-ANDERE"; andere.titles[1] = "P-ANDERE";
    andere.days[0] = { ...andere.days[0], uhrzeit: "22:00-06:00", status: "" };
    andere.days[1] = { ...andere.days[1], uhrzeit: "07:00-15:00", status: "" };
    andere.pers = [{ perDay: PERDAY() }];
    for (const d of [0, 1])
      andere.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
    const w2 = { tag: "15.02-21.02.27", monday: new Date(2027, 1, 15).toISOString(), blocks: [andere] };

    const P2 = plaketten({ weeks: [woche(), w2] });
    expect(P2[`${NAME}|15.02-21.02.27|1`], "la vraie violation de février est bien marquée").toBeTruthy();
    expect(P2[`${NAME}|${KW33}|6`], "et le dimanche d'août reste vierge").toBeUndefined();
    expect(P2[`${NAME}|${KW33}|4`], "sans effacer celle d'août").toBeTruthy();
  });

  it("⑧ une personne SANS conflit n'a aucune pastille nulle part", () => {
    const w = woche();
    w.blocks[0].pers[0].perDay[3].gemeldet = "Jemand Anders";  // la nuit change de main
    const P3 = plaketten({ weeks: [w] });
    expect(Object.keys(P3).filter((k) => k.startsWith(`${NAME}|`)),
      "sans paire rapprochée, plus rien").toEqual([]);
  });
});
