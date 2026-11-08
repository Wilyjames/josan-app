// ============================================================
//  K3-DOK-KETTE · R3 (#36, sur l'avis de K3-PRÜFER-XY) — EN `kv`, LA POSITION
//  PAR DÉFAUT ET CELLE DE PROD, LA CHAÎNE EST ENTIÈRE MÊME INTERRUPTEUR
//  ÉTEINT.
//
//  LA BÉVUE, telle que XY l'a posée. En `kv`, `DokumentAnsicht` prend
//  `ketteVomHost` : `useEinDokument` ne s'allume qu'au-delà de `kv`, et
//  `vomServer` exige `quelle !== "katalog"`. Le SEUL chemin vers l'archive est
//  donc le crochet `useVolleVersionsKette` — et il regardait
//  `read_from["dokumente:archiv"]`. Comme le passage de masse du script ne
//  dépend d'AUCUN interrupteur, l'archive pouvait être pleine avec
//  l'interrupteur éteint : l'écran montrait alors « Versionen (1) » pour une
//  chaîne de 5.
//
//  CE BANC PÈSE LES DEUX POSITIONS × LES DEUX ÉTATS DE L'ARCHIVE (4 cas) :
//    · archive VIDE  → la MÊME référence, vérifiée par `toBe` (c'est ce que
//      l'en-tête du crochet promet : aucun `useEffect` en aval ne se relance) ;
//    · archive PLEINE → la chaîne entière, interrupteur allumé OU éteint.
//
//  ET CE QUE L'ÉCRAN REND. Les bancs de la maison rendent par
//  `renderToStaticMarkup`, qui n'exécute aucun `useEffect` : l'archive est donc
//  POSÉE comme déjà lue (`_versionenArchivLegen`, le pendant de
//  `_versionenArchivVergessen`), ce qui est exactement l'état d'une seconde
//  ouverture. `DokumentAnsicht` est rendue pour de vrai. Pour `MaDokument`, qui
//  exige un fournisseur React-Query, ce banc mesure la FORME EXACTE de son
//  entrée (`versionsKette(catalogue d'après le passage)` + archive) et la
//  source qui la fait passer par le même crochet — je le dis ainsi plutôt que
//  de prétendre l'avoir rendue.
//
//  MUTATION, aux DEUX places où une telle garde pourrait revenir :
//    · dans le CHARGEUR (`archivNachladen`) → rouge, et par le COMPORTEMENT :
//      la lecture n'a plus lieu et l'écran retombe à une version ;
//    · dans l'EFFET du crochet → rouge par la source (`k3-dok-kette-ansicht` :
//      le module ne mentionne nulle part `archivAktiv`).
//  Les deux sont mesurées, parce qu'un rendu serveur n'exécute pas l'effet :
//  la seule assertion de source ne suffirait pas, et le seul comportement
//  laisserait passer une garde posée dans l'effet.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));
// L'INTERRUPTEUR EST ÉTEINT : c'est l'état de Prod, et celui qui faisait mal.
const S = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  schalterAn: (d) => (d === "dokumente:archiv" ? S.an : false),
  modusFuer: () => "kv",
}));

const A = await import("../../lib/dokument/versionenArchiv.js");
const HK = await import("../../lib/dokument/useVersionenArchiv.js");
const { normDokument, versionsKette } = await import("../../lib/dokument/objekt.js");
await import("../../lib/dokument/pdf.js");
const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;

const fiche = (v) => normDokument({
  id: `a-v${v}`, wurzel: "a", vorgaenger: v > 1 ? `a-v${v - 1}` : null, version: v,
  vorlage: "baustellen-checkliste", vorlageVersion: "3", zustand: "Entwurf", felder: {},
  zeitraum: { von: "2026-10-26", bis: "2026-10-26" }, erstelltAm: "2026-10-26T08:00:00Z",
});
const GANZ = [1, 2, 3, 4, 5].map(fiche);            // la chaîne d'avant le passage
const IM_KV = [fiche(5)];                            // ce qui reste dans la clé après
const IM_ARCHIV = [1, 2, 3, 4].map(fiche);           // ce qui est parti

const ansicht = (kette) => renderToStaticMarkup(createElement(DokumentAnsicht, {
  dokument: IM_KV[0], kette, gabarit: gabaritFuerDokument(IM_KV[0]),
  darfSchreiben: false, akteur: "Frida Muster",
}));

beforeEach(() => { S.an = false; HK._versionenArchivVergessen(); });

describe("K3-DOK-KETTE · les deux positions de l'interrupteur × les deux états de l'archive", () => {
  for (const an of [false, true]) {
    it(`interrupteur ${an ? "ALLUMÉ" : "ÉTEINT"} · archive VIDE → la MÊME référence (toBe)`, async () => {
      S.an = an;
      expect(await A.archivAktiv()).toBe(an);          // l'interrupteur dit bien ce qu'on croit
      expect(A.ketteErgaenzt(IM_KV, [])).toBe(IM_KV);
      expect(A.ketteErgaenzt(IM_KV, null)).toBe(IM_KV);
      expect(A.ketteErgaenzt(IM_KV, undefined)).toBe(IM_KV);
    });

    it(`interrupteur ${an ? "ALLUMÉ" : "ÉTEINT"} · archive PLEINE → la chaîne ENTIÈRE`, async () => {
      S.an = an;
      expect(await A.archivAktiv()).toBe(an);
      const voll = A.ketteErgaenzt(IM_KV, IM_ARCHIV);
      expect(voll).not.toBe(IM_KV);
      expect(voll.map((d) => d.id)).toEqual(GANZ.map((d) => d.id));
      // et la porte de lecture elle-même ne demande RIEN à l'interrupteur
      expect(await A.archivKette("a", { rpc: async () => ({ kette: IM_ARCHIV }) }))
        .toHaveLength(4);
    });
  }
});

describe("K3-DOK-KETTE · ce que l'écran rend en `kv`, interrupteur ÉTEINT", () => {
  it("le banc prouverait quelque chose : 1 version et 5 versions ne rendent PAS le même écran", () => {
    expect(ansicht(IM_KV)).not.toEqual(ansicht(GANZ));
  });

  it("LE CHARGEMENT LUI-MÊME ne demande rien à l'interrupteur — éteint comme allumé", async () => {
    for (const an of [false, true]) {
      S.an = an;
      HK._versionenArchivVergessen();
      let gerufen = 0;
      const aus = await HK.archivNachladen("a", { rpc: async () => { gerufen += 1; return { kette: IM_ARCHIV }; } });
      expect(gerufen, `interrupteur ${an} : la lecture a bien lieu`).toBe(1);
      expect(aus.map((d) => d.id)).toEqual(IM_ARCHIV.map((d) => d.id));
    }
  });

  it("L'EFFET ENTIER, joué hors de React : il pose la chaîne, interrupteur éteint comme allumé", async () => {
    // C'est CE chemin que la mutation N3 de K3-PRÜFER-XY empruntait : une garde
    // posée dans l'effet, écrite SANS le mot `archivAktiv`. Ici on ne lit pas
    // le texte, on compte ce qui sort.
    for (const an of [false, true]) {
      S.an = an;
      HK._versionenArchivVergessen();
      let gesetzt = "nie";
      const fertig = new Promise((r) => { HK.volleKetteEffekt("a", (v) => { gesetzt = v; r(); },
        { rpc: async () => ({ kette: IM_ARCHIV }) }); });
      await fertig;
      expect(gesetzt, `interrupteur ${an} : l'effet a posé la chaîne`).not.toBe("nie");
      expect((gesetzt || []).map((d) => d.id)).toEqual(IM_ARCHIV.map((d) => d.id));
    }
  });

  it("l'effet rend bien une fonction d'arrêt, et une racine vide ne lit rien", async () => {
    HK._versionenArchivVergessen();
    let gerufen = 0;
    const stop = HK.volleKetteEffekt("  ", () => { gerufen += 1; }, { rpc: async () => { gerufen += 100; return { kette: [] }; } });
    expect(typeof stop).toBe("function");
    stop();
    await new Promise((r) => setTimeout(r, 0));
    expect(gerufen).toBe(0);
  });

  it("`DokumentAnsicht` rend la chaîne ENTIÈRE après ce chargement, l'hôte ne lui passant qu'une version", async () => {
    expect(S.an, "l'interrupteur est éteint").toBe(false);
    // Avant le chargement : l'écran montre ce que l'hôte passe, une version.
    expect(ansicht(IM_KV)).not.toEqual(ansicht(GANZ));
    // LE CHARGEMENT RÉEL, par le même code que l'effet (le rendu serveur
    // n'exécute aucun `useEffect`, donc on l'appelle ici).
    await HK.archivNachladen("a", { rpc: async () => ({ kette: IM_ARCHIV }) });
    // L'hôte passe toujours UNE version — la clé après le passage. L'écran en montre 5.
    expect(ansicht(IM_KV)).toEqual(ansicht(GANZ));
  });

  it("archive VIDE : le chargement a lieu, et l'écran ne change pas d'un cheveu", async () => {
    HK._versionenArchivVergessen();
    const vorher = ansicht(IM_KV);
    const aus = await HK.archivNachladen("a", { rpc: async () => ({ kette: [] }) });
    expect(aus).toEqual([]);
    expect(ansicht(IM_KV)).toEqual(vorher);
  });

  it("`MaDokument` : la forme exacte de son entrée donne la chaîne entière, et elle passe par le même crochet", () => {
    // `MaDokument` calcule `versionsKette(alle, wurzel)` sur le catalogue —
    // après le passage, le catalogue ne porte plus qu'une version.
    const ketteRoh = versionsKette(IM_KV, "a");
    expect(ketteRoh.map((d) => d.id)).toEqual(["a-v5"]);
    expect(A.ketteErgaenzt(ketteRoh, IM_ARCHIV).map((d) => d.id)).toEqual(GANZ.map((d) => d.id));
    // et c'est bien ce crochet-là qu'elle emploie, sur la racine du document
    const src = readFileSync(new URL("../../components/MaDokument.jsx", import.meta.url), "utf8");
    expect(src).toContain("useVolleVersionsKette(ketteRoh, dokument && (dokument.wurzel || dokument.id))");
    expect(src, "et elle ne consulte pas l'interrupteur").not.toContain("archivAktiv");
  });
});
