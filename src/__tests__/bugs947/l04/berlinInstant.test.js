// ============================================================
//  BUGS-947 · lot L04 — `berlinTeile` / `berlinInstant`, la fondation
//  SIGNALEE PAR LE LOT L05 : dates.js ne savait pas rendre l'INSTANT qu'une
//  heure MURALE de Berlin designe, et trois modules s'en etaient fabrique
//  une porte chacun (material/logic.js l.73-98 en prive, dokument/leser.js
//  l.97 et dokument/suche.js l.137 par l'emprunt de MIDI, smart/
//  dossierBestand.js en comparant des chaines de jour sans fuseau).
//
//  CE BANC MESURE LA FONDATION, PAS SON ADOPTION. Les trois consommateurs
//  appartiennent aux lots L05 et L06, qui ont fini ; les reecrire depuis
//  L04 sortirait du perimetre. Les deux exports n'ont donc ENCORE AUCUN
//  APPELANT dans l'application — c'est dit tel quel dans RAPPORT-L04.md.
//
//  Ce qu'il verifie malgre tout, et qui n'est pas une tautologie :
//   ① le resultat ne depend pas du fuseau de la MACHINE (trois processus) ;
//   ② la nuit de bascule compte pour UN jour, qu'elle dure 23 h ou 25 h ;
//   ③ la fondation rend EXACTEMENT ce que rend l'implementation privee de
//      material/logic.js — donc l'adoption sera une substitution, pas une
//      reecriture. C'est la mesure qui autorise la coordination a l'appliquer.
//
//  Rouge sur le code d'avant pour la raison la plus simple : les deux
//  exports n'existaient pas (`berlinInstant` valait `undefined`).
// ============================================================
import { spawnSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { berlinInstant, berlinTeile, berlinTag } from "../../../lib/dates.js";
import { berlinPlusTage, berlinTagEnde } from "../../../modules/material/logic.js";

const FUSEAUX = ["Europe/Berlin", "UTC", "America/Los_Angeles"];

const sousFuseau = (tz, code) => {
  const proc = globalThis.process;
  const r = spawnSync(proc.execPath, ["--input-type=module", "-e",
    `const m = await import("./src/lib/dates.js");
     process.stdout.write(JSON.stringify((${code})(m)));`],
  { cwd: proc.cwd(), encoding: "utf8", env: { ...proc.env, TZ: tz } });
  if (r.status !== 0) throw new Error(`${tz} : ${r.stderr || "pas de sortie"}`);
  return JSON.parse(r.stdout);
};

describe("berlinInstant · l'heure murale de Berlin, nommee, pas devinee", () => {
  it("① le MEME instant sous Berlin, UTC et Los Angeles, hiver comme ete", () => {
    const lire = `(m) => ({
      hiver: m.berlinInstant(2026, 1, 15, 8, 0, 0).toISOString(),
      ete: m.berlinInstant(2026, 3, 30, 8, 0, 0).toISOString(),
      teile: m.berlinTeile("2026-03-30T06:00:00Z"),
    })`;
    const vus = FUSEAUX.map((tz) => sousFuseau(tz, lire));
    // 08:00 a Berlin : +01:00 en janvier (CET), +02:00 fin mars (CEST).
    expect(vus[0]).toEqual({
      hiver: "2026-01-15T07:00:00.000Z",
      ete: "2026-03-30T06:00:00.000Z",
      teile: { jahr: 2026, monat: 3, tag: 30, stunde: 8, minute: 0, sekunde: 0 },
    });
    // Et les deux autres fuseaux ne changent RIEN.
    expect(vus[1]).toEqual(vus[0]);
    expect(vus[2]).toEqual(vus[0]);
  }, 45000);

  it("② la nuit de bascule compte pour UN jour : 23 h au printemps, 25 h en automne", () => {
    const h = (a, b) => (b.getTime() - a.getTime()) / 3600000;
    // DST 2026 : debut le 29.03, fin le 25.10.
    expect(h(berlinInstant(2026, 3, 28, 8, 0, 0), berlinInstant(2026, 3, 29, 8, 0, 0))).toBe(23);
    expect(h(berlinInstant(2026, 10, 24, 8, 0, 0), berlinInstant(2026, 10, 25, 8, 0, 0))).toBe(25);
    // Une nuit ordinaire en fait 24. C'est ce qu'un `+ 86400000` suppose TOUJOURS.
    expect(h(berlinInstant(2026, 5, 11, 8, 0, 0), berlinInstant(2026, 5, 12, 8, 0, 0))).toBe(24);
    // Et les deux dates ci-dessus restent bien le 28/29 et le 24/25 A BERLIN.
    expect(berlinTag(berlinInstant(2026, 3, 29, 8, 0, 0))).toBe("2026-03-29");
    expect(berlinTag(berlinInstant(2026, 10, 25, 8, 0, 0))).toBe("2026-10-25");
  });

  it("les champs debordants se normalisent, ce qui permet d'avancer de N jours", () => {
    expect(berlinInstant(2026, 1, 32, 8, 0, 0).toISOString()).toBe("2026-02-01T07:00:00.000Z");
    expect(berlinTag(berlinInstant(2026, 12, 32, 12, 0, 0))).toBe("2027-01-01");
    expect(berlinTag(berlinInstant(2026, 3, 0, 12, 0, 0))).toBe("2026-02-28");
  });

  it("instant -> parties -> instant est l'identite, SAUF dans l'heure doublee", () => {
    for (const iso of ["2026-01-15T07:00:00.000Z", "2026-03-29T00:59:00.000Z",
      "2026-03-29T01:00:00.000Z", "2026-10-25T01:59:00.000Z", "2026-07-04T22:13:41.000Z"]) {
      const t = berlinTeile(iso);
      expect(berlinInstant(t.jahr, t.monat, t.tag, t.stunde, t.minute, t.sekunde).toISOString())
        .toBe(iso);
    }
    // L'EXCEPTION N'EST PAS UN DEFAUT : le 25.10.2026, « 02:59 » designe DEUX
    // instants. 00:59 UTC est le premier (CEST), 01:59 UTC le second (CET) ;
    // l'aller-retour rend le second, et aucune fonction ne peut rendre les
    // deux. Ce qu'on exige, c'est que le choix soit toujours le MEME.
    expect(berlinTeile("2026-10-25T00:59:00.000Z"))
      .toEqual(berlinTeile("2026-10-25T01:59:00.000Z"));
    const t = berlinTeile("2026-10-25T00:59:00.000Z");
    expect(berlinInstant(t.jahr, t.monat, t.tag, t.stunde, t.minute, t.sekunde).toISOString())
      .toBe("2026-10-25T01:59:00.000Z");
  });

  it("les heures que Berlin ne vit pas, et celles qu'elle vit deux fois", () => {
    // 29.03.2026 : 02:00 n'existe pas, l'horloge saute a 03:00. L'heure visee
    // se range UNE HEURE PLUS LOIN — elle ne rend pas `null` et n'invente rien.
    expect(berlinInstant(2026, 3, 29, 2, 30, 0).toISOString()).toBe("2026-03-29T01:30:00.000Z");
    expect(berlinTeile("2026-03-29T01:30:00.000Z").stunde).toBe(3);
    // 25.10.2026 : 02:30 arrive deux fois. La SECONDE est rendue (CET, +01:00).
    expect(berlinInstant(2026, 10, 25, 2, 30, 0).toISOString()).toBe("2026-10-25T01:30:00.000Z");
    expect(berlinTeile("2026-10-25T01:30:00.000Z").stunde).toBe(2);
  });

  it("un instant illisible ou un champ non fini rend null, jamais l'epoque", () => {
    expect(berlinTeile("pas une date")).toBeNull();
    expect(berlinTeile(undefined)).toBeNull();
    expect(berlinTeile(new Date(NaN))).toBeNull();
    expect(berlinInstant(2026, 1, NaN, 8)).toBeNull();
    expect(berlinInstant(2026, 1, 15, "huit")).toBeNull();
  });

  // NOTE D'HONNETETE, 16.10.2026 — CETTE MESURE A ETE PRISE QUAND LES DEUX
  // ECRITURES ETAIENT ENCORE DISTINCTES, et c'est elle qui a autorise la
  // substitution. Depuis que `material/logic.js` importe `berlinTeile` et
  // `berlinInstant` au lieu de les reecrire, elle ne compare plus deux
  // implementations mais une seule, par deux chemins : ce n'est donc plus une
  // preuve d'equivalence, c'est une GARDE DE NON-REGRESSION sur `berlinPlusTage`
  // et `berlinTagEnde`. Elle reste parce qu'elle epingle le contrat exact que
  // ces deux fonctions tenaient avant l'adoption, aux deux nuits de bascule.
  it("③ la fondation rend EXACTEMENT ce que calcule material/logic.js en prive", () => {
    // L'adoption sera donc une substitution. On balaye les deux nuits de
    // bascule, un jour d'hiver et un jour d'ete, et on compare instant pour
    // instant aux deux seules fonctions que ce module expose par-dessus.
    const ancres = ["2026-01-15T07:30:00.000Z", "2026-03-27T22:00:00.000Z",
      "2026-03-29T01:30:00.000Z", "2026-07-04T22:13:41.000Z",
      "2026-10-24T22:00:00.000Z", "2026-10-25T01:30:00.000Z"];
    for (const iso of ancres) {
      const t = berlinTeile(iso);
      const ms = Date.parse(iso) - Math.floor(Date.parse(iso) / 1000) * 1000;
      for (const n of [-1, 0, 1, 7, 365]) {
        expect(berlinInstant(t.jahr, t.monat, t.tag + n, t.stunde, t.minute, t.sekunde, ms)
          .toISOString(), `berlinPlusTage(${iso}, ${n})`)
          .toBe(berlinPlusTage(iso, n).toISOString());
      }
      expect(berlinInstant(t.jahr, t.monat, t.tag, 23, 59, 59).toISOString(), `berlinTagEnde(${iso})`)
        .toBe(berlinTagEnde(iso).toISOString());
    }
  });
});
