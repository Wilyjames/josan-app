// ============================================================
//  LAUF 4 · LA CONVERSION DES JOURS 1 À 7 (Wortlaut 540 : « chaque geste
//  écrit une fois en données et joué deux fois »), lot K5.
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3, §3 bis,
//  §3 ter. Source : docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json (version 3, en
//  prose), du jeudi 26.11 au mercredi 02.12.2026 : 125, 125, 124, 124, 124,
//  89 et 55 gestes, 766 en tout. Produit : drehbuch/2026-11-26.v3.json à
//  drehbuch/2026-12-02.v3.json.
//
//  CE QUE CE BANC GARDE. Aucun geste en prose n'est perdu : chacun a au moins
//  un geste structuré dont `herkunft` le désigne, et rien ne désigne un geste
//  qui n'existe pas. Ce que la prose portait survit à la conversion : ses
//  éléments couverts (`deckt`), ses ancres, sa chaîne et son maillon. Les
//  sept fichiers passent le schéma commun ; chaque `nach` reste dans le lot ;
//  chaque porte nommée existe au Gate Sweep, ou se déclare hors Sweep ; chaque
//  lecteur lit par une ancre que l'app écrit vraiment (drehbuch-anker.mjs).
//  Le banc ne joue rien : il juge la conversion, le joueur du banc (lot K2)
//  juge ensuite les gestes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { liesDrehbuch, DREHBUCH_DIR, RACINE, PROFILE, KONTROLLEN } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ankerWelt } from "../vt2609/welt/drehbuch-anker.mjs";
import { ankerPruefen as imCode } from "../../../scripts/v10/lauf4/code-anker.mjs";

// 05.11.2026 — L'ANCRE DE LA PROSE SURVIT AUSSI PAR SON REMAP. ca552a957 a
//  remplacé, dans les champs d'écran, 261 noms de la prose par l'ancre que
//  l'app rend (table ANKER-REMAP-LAUF-4.json, preuve fichier:ligne). Un
//  lecteur peut aussi viser l'ancre par un SÉLECTEUR composé
//  (« [data-anker="X"][data-baustelle=…].on ») : l'ancre X qu'il nomme compte.
//  Une ancre calculée (« ma-anwesenheit- » + état) survit par son préfixe.
const REMAP = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-REMAP-LAUF-4.json"), "utf8")).remaps;
const imSelektor = (a) => [a, ...[...String(a || "").matchAll(/\[data-anker="([^"]+)"\]/g)].map((m) => m[1])];
const ueberlebt = (a, anker) => {
  if (anker.has(a)) return true;
  const z = REMAP[a] && REMAP[a].nach;
  if (!z) return false;
  return anker.has(z) || (z.endsWith("-") && [...anker].some((x) => typeof x === "string" && x.startsWith(z)));
};

const TAGE = ["2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"];
const PROSA_ZAHLEN = [125, 125, 124, 124, 124, 89, 55];
const DATEIEN = TAGE.map((t) => `${t}.v3.json`);

const lies = (p) => JSON.parse(readFileSync(join(RACINE, p), "utf8"));
const QUELLE = lies("docs/AUTOPILOT/VT2609/DREHBUCH-14-TAGE.json");
const SWEEP = new Set(lies("src/diagnose/gate-sweep.json").tore.map((t) => t.porte));
const SWEEP_SCHREIBEND = new Map(lies("src/diagnose/gate-sweep.json").tore.map((t) => [t.porte, t]));

// La prose des sept jours, chaque geste sous son adresse.
const PROSA = new Map();
for (const t of QUELLE.tage.filter((x) => TAGE.includes(x.datum)))
  for (const [profil, liste] of Object.entries(t.profile))
    liste.forEach((g, i) => PROSA.set(`DREHBUCH-14-TAGE.json#${t.datum}/${profil}/${i}`, { ...g, tag: t.datum, profil }));

// Les gestes structurés du lot : les sept fichiers « .v3 » des jours 1 à 7.
const DATEI_INHALT = new Map(DATEIEN.map((d) => [d, JSON.parse(readFileSync(join(DREHBUCH_DIR, d), "utf8"))]));
const GESTEN = [...DATEI_INHALT.values()].flatMap((f) => f.gesten);
const IDS = new Set(GESTEN.map((g) => g.id));
const NACH_HERKUNFT = new Map();
for (const g of GESTEN) {
  if (!NACH_HERKUNFT.has(g.herkunft)) NACH_HERKUNFT.set(g.herkunft, []);
  NACH_HERKUNFT.get(g.herkunft).push(g);
}

describe("LAUF 4 · K5 · conversion des jours 1 à 7 (Wortlaut 540)", () => {
  it("① la source : 766 gestes en prose, 125, 125, 124, 124, 124, 89 et 55", () => {
    const parTag = TAGE.map((t) => [...PROSA.keys()].filter((k) => k.includes(`#${t}/`)).length);
    expect(parTag).toEqual(PROSA_ZAHLEN);
    expect(PROSA.size).toBe(766);
  });

  it("② les sept fichiers passent le schéma commun, sans une faute", () => {
    const { fehler } = liesDrehbuch();
    const unsere = fehler.filter((f) => DATEIEN.some((d) => f.startsWith(d)) || GESTEN.some((g) => f.includes(`[${g.id}]`)));
    expect(unsere).toEqual([]);
    for (const [d, inhalt] of DATEI_INHALT) {
      expect(inhalt.quelle, d).toBe("v3");
      expect(inhalt.gesten.length, d).toBeGreaterThan(0);
    }
  });

  it("③ aucun geste perdu : chaque geste en prose a au moins un geste structuré qui le désigne", () => {
    const verloren = [...PROSA.keys()].filter((k) => !NACH_HERKUNFT.has(k));
    expect(verloren).toEqual([]);
    const fremd = GESTEN.filter((g) => !PROSA.has(g.herkunft)).map((g) => `${g.id} ← ${g.herkunft}`);
    expect(fremd).toEqual([]);
  });

  it("④ chaque id commence par son tag, finit par « #v3 » ; chaque `nach` reste dans le lot", () => {
    const schlecht = GESTEN.filter((g) => !g.id.startsWith(`${g.tag}|`) || !g.id.endsWith("#v3") || g.quelle !== "v3").map((g) => g.id);
    expect(schlecht).toEqual([]);
    const ausserhalb = GESTEN.flatMap((g) => (g.nach || []).filter((n) => !IDS.has(n)).map((n) => `${g.id} → ${n}`));
    expect(ausserhalb).toEqual([]);
  });

  it("⑤ ce que la prose portait survit : deckt, chaîne et maillon, ancres", () => {
    const fehlt = [];
    for (const [h, p] of PROSA) {
      const g = NACH_HERKUNFT.get(h) || [];
      const deckt = new Set(g.flatMap((x) => x.deckt || []));
      for (const d of p.deckt || []) if (!deckt.has(d)) fehlt.push(`${h} : deckt ${d}`);
      if (p.kette && !g.some((x) => x.kette === p.kette && x.glied === p.maillon)) fehlt.push(`${h} : ${p.kette} maillon ${p.maillon}`);
      const anker = new Set(g.flatMap((x) => [...((x.rezept && x.rezept.anker) || []), ...((x.rezept && x.rezept.ankerVorschlag) || []), ...(x.lesen || []).flatMap((l) => imSelektor(l.anker))]));
      for (const a of [...(p.anker || []), ...(p.ankerVorschlag || [])]) if (!ueberlebt(a, anker)) fehlt.push(`${h} : ancre ${a}`);
    }
    expect(fehlt).toEqual([]);
  });

  it("⑥ le compte qui joue est celui du profil ; chaque lecteur lit par une ancre que l'app écrit", () => {
    const { set } = ankerWelt(RACINE);
    const konto = [];
    const anker = [];
    for (const g of GESTEN) {
      const k = g.akteur.konto;
      const kontoProfil = g.akteur.profil === "gf" ? "chefin" : g.akteur.profil;
      const ok = g.akteur.profil === "mitarbeiter" ? /^p-vt2609-m(0[1-9]|1[0-5])$/.test(k) : k === `p-rolle-${kontoProfil}`;
      if (!ok) konto.push(`${g.id} : ${k}`);
      for (const l of g.lesen || []) {
        if (!PROFILE.includes(l.profil)) konto.push(`${g.id} : lecteur ${l.profil}`);
        // L'ancre que l'app écrit : le relevé du monde (ankerWelt, noms composés)
        //  OU le relevé du code (code-anker.mjs : un nom d'un seul mot comme
        //  « bestaetigungen », un sélecteur composé, une ancre calculée).
        //  Un nom nu calculé (« ma-tab-profil ») se lit comme le sélecteur qui
        //  le vise : préfixe relevé ET mot littéral dans le fichier du rendu.
        const a = String(l.anker || "");
        const vise = a.startsWith("[") ? a : `[data-anker="${a}"]`;
        if (!set.has(a) && !(imCode(a).anker || []).length && !(imCode(vise).anker || []).length) anker.push(`${g.id} : ${l.anker}`);
      }
    }
    expect(konto).toEqual([]);
    expect(anker).toEqual([]);
  });

  // 14.11.2026 — IDEMPOTENCE RETIRÉE DE DEUX GESTES DU 30.11, À LA SOURCE
  //  (décision M4, A5, option 1 « à la source »). Les deux gestes
  //  « 2026-11-30|fuhrpark|funktion|fuhrpark-verbrauch-einstellungen#v3 » et
  //  « 2026-11-30|lohn|funktion|lohn-konfig-auto#v3 » nommaient IDEMPOTENCE
  //  dans leurs `kontrollen`. Cette clause exige des contrôles VERTS de la
  //  porte ; au registre, celui-là ne l'est pas pour leurs deux portes :
  //  stand « ohne », grund I0, clause écrite en entier — « Das Tor schreibt
  //  den Schlüssel als Ganzes (Regel, Satz, Woche, ganze Karte): eine
  //  Wiederholung ersetzt, sie häuft nichts an »
  //  (fuhrparkRepository.einstellungenSpeichern, lohnRepository.konfigSetzen).
  //  Les deux lignes sont donc retirées du Drehbuch tenu à la main
  //  (drehbuch/2026-11-30.v3.json) : 2 lignes en moins, 290 gestes intacts,
  //  rien d'autre touché. Le JSON n'accepte pas de commentaire : la raison
  //  vit ici et dans le message du commit.
  //  LE COMPORTEMENT N'EST PAS PERDU, il reste MESURÉ dans la fiche de chaque
  //  porte, bloc `idempotenz` : fuhrpark — reposer les mêmes valeurs réécrit
  //  les deux mêmes nombres, aucune entrée de plus, une ligne de Verlauf de
  //  plus (src/modules/fuhrpark/repository.js:567) ; lohn — rejouée avec le
  //  même patch, la porte ne trouve aucun champ changé et n'écrit aucune ligne
  //  de Verlauf (src/modules/lohn/repository.js:686). Retirer le contrôle du
  //  geste ne retire aucune assertion : le geste cesse de PROMETTRE un vert
  //  que le registre ne donne pas.
  //  MESURE DU RESTE, pour que personne ne généralise d'ici : 1 847 gestes
  //  livrés nomment IDEMPOTENCE ; 96 le font sur une porte dont le contrôle
  //  n'est pas vert. Ces deux-ci (quelle v3) sont les seuls que cette clause
  //  juge. Les 86 autres « ohne I0 » (85 quelle kontrolle, 1 quelle woche3)
  //  partent dans TROUS, I0-86-GESTES, et ne sont PAS touchés ici ; restent
  //  encore, hors de ce trou, 5 « ohne I3 » et 3 « rot I1 ».
  it("⑦ chaque porte nommée existe au Gate Sweep, ou se déclare hors Sweep avec sa ligne ; les contrôles sont ceux de sa porte", () => {
    const fehlt = [];
    for (const g of GESTEN) {
      if (g.tor === null) continue;
      if (g.torImSweep === false) { if (!/^src\/.+:\d+( — à vérifier)?$/.test(g.torOrt || "")) fehlt.push(`${g.id} : hors Sweep sans torOrt`); continue; }
      if (!SWEEP.has(g.tor)) { fehlt.push(`${g.id} : porte inconnue ${g.tor}`); continue; }
      const t = SWEEP_SCHREIBEND.get(g.tor);
      for (const k of g.kontrollen || []) {
        if (!KONTROLLEN.includes(k) || !t.kontrollen[k] || t.kontrollen[k].stand !== "gruen") fehlt.push(`${g.id} : ${k} n'est pas un contrôle vert de ${g.tor}`);
      }
    }
    expect(fehlt).toEqual([]);
  });

  it("⑧ l'horloge reste dans la journée, et aucun marqueur de travail ne reste", () => {
    const schlecht = GESTEN.filter((g) => { const h = +g.uhr.slice(11, 13); return h < 4; }).map((g) => g.id);
    expect(schlecht).toEqual([]);
    const marken = GESTEN.filter((g) => Object.keys(g).some((k) => k.startsWith("_"))).map((g) => g.id);
    expect(marken).toEqual([]);
  });
});
