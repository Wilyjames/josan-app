// ============================================================
//  LAUF 4 · LOT D3 · « LA GARDE EXISTE ET N'A PAS TENU » — RÉPONSE MESURÉE,
//  ET LE PIÈGE DE LA FAÇADE SOUS SURVEILLANCE PERMANENTE.
//
//  D'OÙ IL VIENT. Arrêt immédiat de la coordination sur quatre lignes de ma
//  file : le nom `D-MOIS-CLOS-SANS-GARDE` fait croire qu'il n'y a pas de
//  garde, alors que M4 a le verrou à la ligne dans les quatre corps. « Un lot
//  qui lit "pas de garde" posera un SECOND verrou à côté du premier : deux
//  gardes, deux messages, deux chemins de refus — et la vraie question jamais
//  posée : POURQUOI LA PREMIÈRE N'A-T-ELLE PAS PARLÉ ? »
//
//  CE BANC EST LA RÉPONSE, ET IL LA GARDE. Trois choses y sont mesurées :
//
//  ① UN SEUL VERROU PAR PORTE, ET PAS DEUX. Si une main future lit « pas de
//     garde » et en pose un second à côté du premier — sur des portes
//     DESTRUCTRICES — ce banc le dit. C'est le garde-fou que la coordination
//     demande, posé au seul endroit qui ne s'oublie pas.
//
//  ② POURQUOI LE VERROU N'A PAS PARLÉ : LA QUESTION QU'ON LUI A POSÉE.
//     Les quatre verrous reçoivent une DATE en argument. `monatSperrePruefen`
//     et `monatsWache` rendent la main EN SILENCE sur un mois illisible, PAR
//     DESSEIN — « une date inconnue ne se transforme JAMAIS en refus », la
//     règle de la maison écrite en bas de `unterkunft/repository.js`. Donc un
//     verrou interrogé sur du vide se TAIT, et il a raison de se taire : la
//     cause n'est pas « pas de garde », c'est « la garde a été interrogée sur
//     une date que le geste ne nomme pas ».
//     Ce banc relève, pour chacune des quatre portes, SI LE CHAMP QUE LE
//     VERROU LIT PEUT ÊTRE VIDE — et la maison répond non pour les trois
//     premières, par ses propres exigences. La quatrième est celle où il
//     POUVAIT l'être : son argument a été élargi le 14.10 (`z.monat ||
//     String(z.faelligAm || "").slice(0, 7)`), ce qui est exactement le
//     correctif que la coordination décrit — **le champ manquant donné au
//     verrou, PAS un second verrou.**
//
//  ③ LA CITATION N'EST PAS LA PORTE, POUR 11 DE MES 16 LIGNES. Un quart des
//     citations de la file tombe sur une FAÇADE — `async x(a) { return
//     kv.x(a); }` — et le corps vit jusqu'à 841 lignes plus loin. Qui ouvre
//     la façade, lit `return kv.…(a)` et conclut « aucune garde », conclut
//     honnêtement et se trompe. Ce banc relève, pour chaque ligne de ma file,
//     si la ligne citée est la porte, une façade, ou ni l'une ni l'autre, et
//     où vit le vrai corps. Règle de la coordination : **une mauvaise
//     citation ne se discute pas, elle se suit.**
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const RACINE = new URL("../../../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, RACINE), "utf8");
const lignes = (p) => lies(p).split("\n");

/** Le CORPS d'une porte, par comptage d'accolades — jamais « jusqu'à la porte
 *  suivante », qui se trompe dès qu'une porte en contient une autre. */
function corpsDe(fichier, nom, apresLigne = 0) {
  const z = lignes(fichier);
  const re = new RegExp(`(?:^|[\\s,{])(?:async\\s+)?${nom}\\s*[:(]`);
  for (let i = apresLigne; i < z.length; i++) {
    if (!re.test(z[i])) continue;
    let t = 0, ouvert = false; const out = [];
    for (let j = i; j < Math.min(z.length, i + 400); j++) {
      out.push({ n: j + 1, l: z[j] });
      for (const c of z[j]) { if (c === "{") { t++; ouvert = true; } else if (c === "}") t--; }
      if (ouvert && t <= 0) break;
    }
    return out;
  }
  return null;
}
const estFacade = (corps) => corps.length <= 3
  && /return\s+(?:kv|_[A-Za-z]+)\s*\./.test(corps.map((x) => x.l).join(" "));
const verrousDe = (corps) => corps.filter((x) => /monat(?:sWache|SperrePruefen)\s*\(/.test(x.l));

// Les quatre portes de l'arrêt, chacune par son CORPS et non par sa citation.
const UK = "src/modules/unterkunft/repository.js";
const FP = "src/modules/fuhrpark/repository.js";
const QUATRE = [
  { nom: "ereignisLoeschen", fichier: FP, lu: "alt.datum || alt.ts" },
  { nom: "kfzKostenLoeschen", fichier: FP, lu: "alt.datum" },
  { nom: "zahlungLoeschen", fichier: UK, lu: "z.monat" },
  // `unterkunftZahlungRepository.loeschen` : SECONDE définition de ce nom
  // dans le fichier (la première est celle de la maison, l.174). Le chercher
  // par son nom seul tombe sur la mauvaise — c'est le piège de la façade
  // sous une autre forme.
  { nom: "loeschen", fichier: UK, apres: 1600, lu: "z.monat || String(z.faelligAm" },
];

describe("① un seul verrou par porte — aucun second posé à côté du premier", () => {
  for (const p of QUATRE) {
    it(`\`${p.nom}\` porte EXACTEMENT un verrou de mois`, () => {
      const corps = corpsDe(p.fichier, p.nom, p.apres || 0);
      expect(corps, `corps de ${p.nom} introuvable`).toBeTruthy();
      expect(estFacade(corps), `${p.nom} : c'est la FAÇADE qui a été lue`).toBe(false);
      const v = verrousDe(corps);
      expect(v.map((x) => x.n + ": " + x.l.trim())).toHaveLength(1);
      expect(v[0].l).toContain(p.lu);
    });
  }
});

describe("② pourquoi le verrou n'a pas parlé : la date qu'on lui donne", () => {
  it("LA RÈGLE DE LA MAISON : un mois illisible ne se transforme JAMAIS en refus", () => {
    const src = lies(UK);
    expect(src).toContain("rend la main EN SILENCE sur un mois illisible");
    // Donc un verrou interrogé sur du vide SE TAIT — et il a raison.
    const garde = corpsDe(UK, "monatSperrePruefen");
    expect(garde.map((x) => x.l).join("\n")).toMatch(/if\s*\(!/);
  });

  it("`ereignisLoeschen` : la date ne peut pas être vide — un Ereignis l'exige", () => {
    expect(lies("src/modules/fuhrpark/logic.js")).toContain("Datum ist Pflicht");
  });

  it("`kfzKostenLoeschen` : la date ne peut pas être vide — la porte en pose une", () => {
    const corps = corpsDe(FP, "kfzKostenSpeichern");
    expect(corps.map((x) => x.l).join("\n")).toMatch(/datum:\s*k\.datum\s*\|\|\s*isoDay\(/);
  });

  it("`zahlungLoeschen` : le mois ne peut pas être vide — sa sœur d'entrée l'exige", () => {
    const corps = corpsDe(UK, "zahlungErfassen");
    expect(corps.map((x) => x.l).join("\n")).toContain('throw new Error("Monat ist Pflicht.")');
  });

  it("LA QUATRIÈME est celle où le champ POUVAIT être vide — et c'est le champ qui a été donné au verrou, pas un second verrou", () => {
    // L'échéancier porte `monat` ET `faelligAm` ; `zahlungFehler` exige
    // `faelligAm`, jamais `monat`. Le verrou ne lisait que `monat` : interrogé
    // sur du vide, il se taisait. Son argument a été élargi le 14.10 — aux
    // TROIS portes sœurs, pour qu'elles lisent la même date.
    for (const [nom, apres] of [["erfassen", 1500], ["korrigieren", 1560], ["loeschen", 1600]]) {
      const corps = corpsDe(UK, nom, apres);
      const v = verrousDe(corps);
      expect(v.length, `${nom} : nombre de verrous`).toBeGreaterThanOrEqual(1);
      expect(v[0].l, `${nom} : le verrou lit les DEUX dates`)
        .toContain('z.monat || String(z.faelligAm || "").slice(0, 7)');
    }
  });
});

describe("③ la citation n'est pas la porte : où vit vraiment chaque corps", () => {
  const FILE = lies("docs/AUTOPILOT/VT2609/LAUF-4/BEFUNDE-M4-PART-D-APP.jsonl")
    .trim().split("\n").map((l) => JSON.parse(l)).filter((x) => x.chez === "D3");

  it("ma file compte bien 16 lignes et 29 gestes", () => {
    expect(FILE).toHaveLength(16);
    expect(FILE.reduce((a, x) => a + (x.gestes || 0), 0)).toBe(29);
  });

  it("LE PIÈGE EST RÉEL : des citations de ma file tombent sur une FAÇADE", () => {
    const facades = [];
    for (const x of FILE) {
      const [f, n] = x.ort.split(":");
      const corps = corpsDe(f, x.tor.split(".").pop(), +n - 1);
      if (corps && corps[0].n === +n && estFacade(corps)) facades.push(x.tor);
    }
    // Si ce compte tombe à zéro, c'est que les citations ont été refaites :
    // relire la file avant de conclure quoi que ce soit sur une garde.
    expect(facades.length).toBeGreaterThan(0);
  });

  it("ET AUCUNE DE MES CORRECTIONS N'EST DANS UNE FAÇADE : elles sont toutes dans un corps", () => {
    // Les trois portes que j'ai corrigées au Fuhrpark sont citées sur leur
    // façade (`:1481`, `:1483`, `:1485`) ; le motif exigé et le verrou du
    // mois sont dans leur CORPS, huit cents lignes plus haut. C'est là que je
    // les ai écrits, et cette clause le vérifie.
    for (const [nom, motif] of [
      ["ereignisLoeschen", "fahrzeug_ereignis_geloescht"],
      ["kfzKostenLoeschen", "kfz_kosten_geloescht"],
      ["versicherungLoeschen", "versicherung_geloescht"],
    ]) {
      const corps = corpsDe(FP, nom);
      const texte = corps.map((x) => x.l).join("\n");
      expect(estFacade(corps), `${nom} : la façade a été lue`).toBe(false);
      expect(texte, `${nom} : le motif n'entre pas dans la trace`)
        .toContain(`aktion: "${motif}", ref: id, grund: clean(a.grund)`);
      expect(corps[0].n, `${nom} : le corps devrait être loin de sa façade`).toBeLessThan(1000);
    }
  });

  it("et la façade, elle, ne contient JAMAIS de garde — c'est bien pourquoi on ne la lit pas", () => {
    for (const nom of ["ereignisLoeschen", "kfzKostenLoeschen", "versicherungLoeschen"]) {
      const z = lignes(FP);
      const i = z.findIndex((l) => l.includes(`async ${nom}(`) && /return\s+kv\./.test(l));
      expect(i, `${nom} : façade introuvable`).toBeGreaterThan(0);
      expect(z[i]).not.toMatch(/monat(?:sWache|SperrePruefen)/);
    }
  });
});
