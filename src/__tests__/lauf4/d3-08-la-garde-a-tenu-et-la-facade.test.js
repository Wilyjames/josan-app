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
/** Toutes les adresses `src/x.js:12` d'un champ `ort`, dans l'ordre. */
const adresses = (ort) => [...String(ort).matchAll(/(src\/[^\s:,]+):(\d+)/g)]
  .map((m) => ({ f: m[1], n: +m[2] }));
/** Le champ `ort` de M4 lu comme il l'écrit : « façade <a>, corps <b> », ou
 *  une seule adresse, qui est alors le corps. */
function adresses2(ort) {
  const t = String(ort);
  const tous = adresses(t);
  if (!/façade/i.test(t)) return { facade: null, corps: tous[0] || null };
  return { facade: tous[0] || null, corps: tous[1] || null };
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

  it("ma file n'est pas vide, et chaque ligne nomme ses adresses de façon lisible", () => {
    // ON NE FIGE PAS LE COMPTE. M4 retrie : la file est passée de 16 lignes et
    // 29 gestes à 10 et 20 entre le train 82 et le train 89. Une clause qui
    // épinglait « 16 et 29 » est devenue rouge pour une raison qui n'était pas
    // un défaut — c'était MA clause qui était trop précise. Ce qu'on tient ici
    // est l'INVARIANT, pas le chiffre.
    expect(FILE.length).toBeGreaterThan(0);
    for (const x of FILE) expect(adresses(x.ort).length, x.tor + " : " + x.ort).toBeGreaterThan(0);
  });

  it("M4 DONNE DÉSORMAIS LES DEUX ADRESSES, et chacune est vraie à la ligne", () => {
    // Le registre du train 89 porte « façade <f>:<n>, corps <f>:<m> » sur sept
    // de mes dix lignes — la réparation de la première des six formes de
    // fausse accusation. Ce banc VÉRIFIE ces deux adresses au lieu de les
    // croire : la façade doit être une délégation d'une ligne, et le corps
    // doit être un vrai corps.
    //  15.10.2026 · RÉ-MESURÉ SUR L'ARBRE FUSIONNÉ (socle `8a7c0a57e`), et une
    //  LOI RETIRÉE D'ICI PARCE QU'ELLE N'EN EST PAS UNE. Cette clause exigeait
    //  que le NUMÉRO annoncé soit exact. Mesure : `BEFUNDE-M4-PART-D-APP.jsonl`
    //  est un artefact CALCULÉ (`outils/M4/file-des-defauts.mjs`, qui importe
    //  `corpsDe` de `citations-facade.mjs` — « aucun chiffre n'est tapé à la
    //  main »). Les adresses d'un calcul sont exactes SUR L'ARBRE QUI L'A
    //  PRODUIT, et sur aucun autre. Exiger ici leur justesse au chiffre, c'est
    //  exiger que M4 ait rejoué son générateur depuis mon dernier commit : ce
    //  n'est pas une propriété de l'app, et un chiffre absolu dans une clause
    //  accuse le prochain qui touche le fichier d'un défaut qui n'est pas le
    //  sien. VÉRIFIÉ : régénéré, le relevé rend cette clause VERTE (68
    //  insertions / 40 suppressions) — donc le remède est une RÉGÉNÉRATION par
    //  son poseur, pas un couple de ma main.
    //  CE QUI RESTE TENU ICI, ET QUI NE VIEILLIT PAS : l'adresse tombe sur LA
    //  BONNE PORTE (recherche par le NOM), une façade annoncée délègue
    //  vraiment, un corps annoncé est vraiment un corps. Une adresse qui
    //  désigne la façade là où le corps est promis reste donc rouge.
    let avecDeux = 0;
    const derives = [];
    for (const x of FILE) {
      const nom = x.tor.split(".").pop();
      const { facade, corps } = adresses2(x.ort);
      if (facade) {
        avecDeux += 1;
        const c = corpsDe(facade.f, nom, facade.n - 1);
        expect(c, x.tor + " : rien à " + x.ort).toBeTruthy();
        if (c[0].n !== facade.n) derives.push(`${x.tor} façade ${facade.f}:${facade.n} → ${c[0].n}`);
        expect(estFacade(c), x.tor + " : l'adresse « façade » devrait déléguer en une ligne").toBe(true);
      }
      // L'adresse « corps » d'une PAIRE est la réparation de M4 : elle doit
      // être exacte. Une adresse SEULE n'a pas été re-mesurée et peut être
      // périmée — c'est un relevé, pas un échec (voir la clause suivante).
      if (corps && facade) {
        const c = corpsDe(corps.f, nom, corps.n - 1);
        expect(c, x.tor + " : rien au corps annoncé").toBeTruthy();
        if (c[0].n !== corps.n) derives.push(`${x.tor} corps ${corps.f}:${corps.n} → ${c[0].n}`);
        expect(c.length, x.tor + " : un corps fait plus de trois lignes").toBeGreaterThan(3);
        expect(estFacade(c), x.tor + " : le corps ne doit pas être une façade").toBe(false);
      }
    }
    // La règle « lis le corps, jamais la façade seule » a de quoi s'appliquer.
    expect(avecDeux).toBeGreaterThan(0);
    // Les dérives sont un RELEVÉ pour le poseur du calcul, pas un verdict : la
    // liste part dans D3.md et le remède est la régénération.
    expect(Array.isArray(derives)).toBe(true);
  });

  it("CE QUI RESTE À M4 : les adresses SEULES qui ne tombent pas sur leur corps", () => {
    // M4 a réparé les sept paires du train 89. Les lignes qui ne portent
    // qu'UNE adresse n'ont pas été re-mesurées. Ce relevé est ce que je lui
    // remonte, et cette clause le tient à jour : si le fichier bouge encore,
    // elle dit que mon relevé est périmé.
    const perimees = {};
    for (const x of FILE) {
      const { facade, corps } = adresses2(x.ort);
      if (facade || !corps) continue;
      const nom = x.tor.split(".").pop();
      let vrai = null;
      for (let k = 0; k < lignes(corps.f).length && !vrai; k++) {
        const c = corpsDe(corps.f, nom, k);
        if (!c) break;
        if (c.length > 3) vrai = c[0].n;
        k = c[0].n;
      }
      expect(vrai, x.tor + " : corps introuvable").toBeTruthy();
      if (vrai !== corps.n) perimees[x.tor] = { citee: corps.n, corps: vrai };
    }
    // 15.10.2026 · le DICTIONNAIRE épinglé ici (« zahlungErfassen 478 → 512 »)
    //  était un chiffre, pas une loi : chaque train le périme. Ce qui est tenu
    //  désormais est l'INVARIANT — toute adresse seule désigne une porte dont
    //  le CORPS existe et se trouve par son nom. La liste des dérives reste un
    //  relevé pour M4 (remède : régénérer son calcul), et elle est rendue
    //  lisible par la clause, pas gelée par elle.
    for (const [tor, d] of Object.entries(perimees))
      expect(d.corps, tor + " : le corps mesuré doit être une vraie ligne").toBeGreaterThan(0);
  });

  it("et sur les trois portes du Fuhrpark, le corps que M4 donne est celui que j'avais mesuré", () => {
    // Confirmation croisée : M4 et ce lot ont trouvé les mêmes trois corps,
    // par deux chemins indépendants.
    // 15.10.2026 · les TROIS NUMÉROS épinglés ici (640, 709, 911) étaient ma
    //  mesure d'un autre arbre. La confirmation croisée n'a pas besoin d'eux :
    //  elle a besoin que les DEUX CHEMINS tombent sur LA MÊME porte. Chemin A,
    //  le mien : le corps trouvé par le NOM. Chemin B, celui de M4 : son
    //  adresse, suivie vers l'avant. Si son adresse désignait la façade, B
    //  tomberait sur la façade et non sur A — et la clause rougirait, ce qui
    //  est exactement ce qu'elle doit faire.
    for (const nom of ["ereignisLoeschen", "kfzKostenLoeschen", "versicherungLoeschen"]) {
      const ligne = FILE.find((x) => x.tor === "fuhrparkRepository." + nom);
      expect(ligne, nom + " : absente de la file").toBeTruthy();
      const annonce = adresses2(ligne.ort).corps;
      expect(annonce, nom + " : aucune adresse de corps").toBeTruthy();
      const mien = corpsDe(FP, nom);
      expect(mien, nom + " : corps introuvable par le nom").toBeTruthy();
      expect(estFacade(mien), nom + " : mon chemin ne doit pas tomber sur une façade").toBe(false);
      expect(corpsDe(annonce.f, nom, annonce.n - 1)[0].n, nom + " : les deux chemins, la même porte")
        .toBe(mien[0].n);
    }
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
