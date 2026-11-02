// ------------------------------------------------------------------------
//  DÉFAUT n°285 — « le pool que personne ne bornait »
//
//  Le n°271 avait nommé le bon mécanisme (des bancs tués par l'échéance, pas
//  par une assertion) et le mauvais levier. Deux prescriptions successives
//  ont échoué :
//    · relever l'échéance 5 s → 20 s : deux morts le 19.08 à 32 929 ms et
//      28 359 ms, SOUS la nouvelle échéance ;
//    · mettre l'arbre des sources en cache : ~4 s récupérables sur un test
//      mort à 32,9 s — et les deux victimes portaient déjà ce cache.
//
//  La cause réelle, mesurée le 20.08 (trois courses de la suite complète,
//  même machine, sonde mémoire à chaque passe) : la MÉMOIRE.
//
//    pool          Duration   import cumulé   libre (plancher)   arbre (max)
//    default (15)  106,20 s     1069,43 s        0,033 Go         20 956 ms
//    maxWorkers 4   72,06 s      146,92 s        0,224 Go            331 ms
//    maxWorkers 2   99,94 s       94,24 s        0,325 Go            246 ms
//
//  Une lecture d'arbre — E/S pure, 46 ms machine au repos — coûtait
//  20 956 ms sous le pool libre. 455×, sans qu'un octet de travail change.
//  Famine, pas dépense.
//
//  LA VALEUR QUE PERSONNE NE LISAIT (famille ii) : 16 CPU logiques pour
//  7,2 Go de RAM. vitest dimensionne son pool sur les CPU seuls ; le
//  plafond mémoire de la machine est un fait disponible que rien ne
//  consultait — ni vitest, ni `vite.config.js`.
//
//  Ce banc garde les deux bouts : ce que la config PROMET, et ce que la
//  machine et le coureur en FONT réellement.
// ------------------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import os from "node:os";
import process from "node:process";

const lire = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
const config = lire("vite.config.js");

//  Le plus grand pool MESURÉ sain sur cette machine le 20.08. Au-dessus,
//  aucune mesure n'existe — et c'est précisément d'écrire une hypothèse de
//  charge comme un fait que ce défaut est né.
const POOL_MESURE_SAIN = 4;

const borne = () => {
  const m = config.match(/maxWorkers\s*:\s*(\d+)/);
  return m ? Number(m[1]) : null;
};

// ------------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la suite déclare la borne de son pool.
// ------------------------------------------------------------------
describe("n°285 · UNIT — le pool n'est plus laissé au défaut", () => {
  it("① `vite.config.js` déclare `maxWorkers` — c'est ce qui manquait", () => {
    expect(borne(), "aucune borne : vitest retombe sur CPU−1 processus")
      .not.toBeNull();
  });

  it("② la borne ne dépasse pas le plus grand pool mesuré sain", () => {
    expect(borne(), `borne au-dessus de ${POOL_MESURE_SAIN} : aucune mesure ne la soutient`)
      .toBeLessThanOrEqual(POOL_MESURE_SAIN);
    expect(borne(), "une borne à 0 ou négative ne veut rien dire").toBeGreaterThan(0);
  });

  it("③ la phrase qui refusait le bridage ne peut plus se lire comme une règle", () => {
    //  Elle affirmait au présent de l'indicatif — « brider les workers
    //  rendrait chaque verdict plus lent » — ce qu'aucune mesure ne
    //  soutenait, et que la mesure du 20.08 contredit : 72,06 s bridé
    //  contre 106,20 s en pool libre. Elle a coûté deux jours : c'est
    //  elle qui a écarté la contre-mesure. On ne l'efface pas — l'effacer
    //  effacerait la leçon — mais elle ne peut subsister QUE citée et
    //  marquée réfutée, sinon le prochain lecteur la prendra pour la règle.
    if (/brider les workers rendrait chaque verdict plus/.test(config))
      expect(config, "l'hypothèse est citée sans sa réfutation")
        .toMatch(/REFUTEE par la mesure/);
  });

  it("④ la borne n'annule pas la réparation du n°271 — les échéances tiennent", () => {
    for (const cle of ["testTimeout", "hookTimeout"]) {
      const m = config.match(new RegExp(cle + "\\s*:\\s*(\\d+)"));
      expect(m, `${cle} n'est plus déclaré`).not.toBeNull();
      expect(Number(m[1])).toBeGreaterThan(12815); // pire cas mesuré, n163
    }
  });
});

// ------------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la config d'amont face à la machine et au coureur
//  d'aval. Deux sens, deux bouts.
//
//  Sens 1 (machine → config) : c'est un FAIT de la machine — plus de CPU
//    que de gigaoctets — qui rend obligatoire une borne. Si la relation
//    disparaît (machine plus grasse), l'obligation se relâche : la règle
//    est dérivée, pas décrétée.
//  Sens 2 (config → coureur) : ce banc s'exécute DANS un worker vitest.
//    Son propre identifiant de pool est une mesure du pool réellement
//    ouvert par le coureur, pas de ce que le fichier prétend.
// ------------------------------------------------------------------
describe("n°285 · KETTE — la machine commande la borne, et le coureur l'applique", () => {
  it("⑤ la machine a plus de CPU que de Go — donc une borne est OBLIGATOIRE", () => {
    const cpus = os.cpus().length;
    const go = os.totalmem() / 1073741824;
    if (cpus > go) {
      expect(
        borne(),
        `${cpus} CPU pour ${go.toFixed(1)} Go : un pool dimensionné sur les CPU seuls affame la machine`,
      ).not.toBeNull();
      expect(borne(), "la borne ne réduit rien : elle vaut déjà le défaut CPU−1")
        .toBeLessThan(cpus - 1);
    } else {
      //  Machine où la relation ne tient plus : on n'impose rien, et on le
      //  dit. Le défaut n°285 est une contrainte MESURÉE, pas un dogme.
      expect(go).toBeGreaterThanOrEqual(cpus);
    }
  });

  it("⑥ le coureur applique la borne — l'identifiant de pool de CE worker la respecte", () => {
    const id = Number(process.env.VITEST_POOL_ID);
    expect(Number.isFinite(id), "VITEST_POOL_ID absent : ce banc ne tourne pas dans un worker")
      .toBe(true);
    //  En pool libre, cette machine ouvre jusqu'à 15 identifiants ; bornée,
    //  aucun ne dépasse la borne. Un seul worker ne prouve pas le pool
    //  entier — mais il ne peut pas mentir sur lui-même, et la suite en
    //  contient 540, donc la couverture est celle de la suite, pas du test.
    expect(id, `identifiant de pool ${id} au-dessus de la borne ${borne()}`)
      .toBeLessThanOrEqual(borne());
  });

  it("⑦ les victimes engagent toujours la dépense — le garde garde un objet", () => {
    //  Les deux bancs morts le 19.08 sous l'échéance de 20 s. S'ils cessaient
    //  de lire l'arbre, la borne n'aurait plus rien à protéger et ce banc
    //  deviendrait un gardien sans porte.
    for (const f of [
      "src/__tests__/interaktion.cloche-tous-profils.test.js",
      "src/lib/__tests__/stammdaten.test.js",
    ])
      expect(lire(f), `${f} : plus aucune lecture de l'arbre`)
        .toMatch(/readFileSync|readdirSync/);
  });
});
