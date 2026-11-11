// ============================================================
//  K3-DOK-KETTE · R3 (Leitstand-3, #36) — « VERSIONEN » MONTRE LA CHAÎNE
//  ENTIÈRE SUR TOUS LES ÉCRANS, Y COMPRIS `DokumentAnsicht` EN MODE `tables`.
//
//  LE TROU, MESURÉ (bévue D, #43 6534642391, tableau du § ③) : `MaDokument`
//  tient dans les trois modes de D2 parce que le crochet y est posé AU-DESSUS
//  de `ein.kette` (MaDokument.jsx:133) ; `DokumentAnsicht` prenait
//  `vomServer(ein) ? ein.kette : ketteVomHost` TEL QUEL et passait donc à côté
//  de la chaîne complétée que l'hôte lui tendait — en `tables`, après le
//  passage d'auslagerung, le volet « Versionen » montrait 1 ligne pour une
//  chaîne de 5.
//
//  CE QUE CE BANC TIENT :
//   ① les TROIS écrans qui montrent une chaîne la font passer par le MÊME
//      crochet — la règle n'est pas éparpillée, et aucun écran ne prend
//      `ein.kette` brut ;
//   ② `DokumentAnsicht` n'ouvre AUCUNE source de lecture à lui : pas de RPC,
//      pas d'import de l'archive — seulement le crochet ;
//   ③ la décision derrière le crochet, mesurée sans React : une chaîne de
//      clé réduite à la version qui fait foi + l'archive = la liste d'avant ;
//   ④ interrupteur éteint (Standard, et l'état de Prod) : la MÊME référence,
//      donc aucun `useEffect` en aval ne se relance.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { ketteErgaenzt, ketteVereinen } from "../versionenArchiv.js";

// Les chemins sont relatifs À CE FICHIER (src/lib/dokument/__tests__ → src/) :
// pas de `process.cwd()`, que l'eslint de ce dossier ne connaît pas.
const lies = (p) => fs.readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
// Chaque écran, et le chemin que SON import du crochet doit porter.
const SCHIRME_PFAD = {
  "modules/dateien/components/DokumentAnsicht.jsx": "../../../lib/dokument/useVersionenArchiv.js",
  "components/MaDokument.jsx": "../lib/dokument/useVersionenArchiv.js",
  "modules/phasec/PhaseCSchirme.jsx": "../../lib/dokument/useVersionenArchiv.js",
};
const SCHIRME = Object.fromEntries(Object.keys(SCHIRME_PFAD).map((f) => [f, lies(f)]));

const fiche = (id, version, extra = {}) => ({
  id, wurzel: "a", vorgaenger: version > 1 ? `a-v${version - 1}` : null, version,
  modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", akte: "A-1",
  zustand: "Entwurf", felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, verlauf: [], ...extra,
});

describe("K3-DOK-KETTE · ① le crochet est sur les TROIS écrans", () => {
  for (const [datei, src] of Object.entries(SCHIRME)) {
    it(`${datei} : la chaîne passe par useVolleVersionsKette`, () => {
      expect(src, `${datei} : l'import`).toContain(`from "${SCHIRME_PFAD[datei]}"`);
      expect(src, `${datei} : l'appel`).toContain("useVolleVersionsKette(");
      // La racine passée au crochet est celle du document montré, pas autre chose.
      expect(src, `${datei} : la racine`).toMatch(/useVolleVersionsKette\([^;]*wurzel \|\|/);
    });
  }

  it("AUCUN écran ne prend `ein.kette` brut — c'était tout le trou", () => {
    for (const [datei, src] of Object.entries(SCHIRME)) {
      const brut = src.match(/const kette = vomServer\(ein\) \? ein\.kette : \w+;/g) || [];
      expect(brut, `${datei} : une chaîne non complétée`).toEqual([]);
    }
    // Et là où `ein.kette` est lu, c'est DEDANS le crochet.
    const d = SCHIRME["modules/dateien/components/DokumentAnsicht.jsx"];
    expect(d).toContain("const kette = useVolleVersionsKette(vomServer(ein) ? ein.kette : ketteVomHost,");
  });
});

describe("K3-DOK-KETTE · ② aucune nouvelle source de lecture à l'écran", () => {
  it("`DokumentAnsicht` n'appelle ni RPC ni archive de son côté", () => {
    const d = SCHIRME["modules/dateien/components/DokumentAnsicht.jsx"];
    expect(d).not.toContain("dokumente_versionen_lesen");
    expect(d).not.toContain("dokument_kette_archiv");
    expect(d).not.toContain("versionenArchiv.js");
    // Un seul import de l'archive, et c'est le crochet.
    expect((d.match(/useVersionenArchiv\.js/g) || []).length).toBe(1);
  });
});

describe("K3-DOK-KETTE · ③ la décision, mesurée sans React", () => {
  it("la clé réduite à la version qui fait foi + l'archive = la liste d'avant", () => {
    // Après le passage : la clé ne porte plus que `a-v5` ; `a-v1..v4` sont à
    // l'archive. C'est exactement ce que le serveur rend maintenant, et ce que
    // l'écran doit montrer.
    const kv = [fiche("a-v5", 5)];
    const archiv = [1, 2, 3, 4].map((v) => fiche(`a-v${v}`, v));
    const voll = ketteErgaenzt(kv, archiv);
    expect(voll.length).toBe(5);
    expect(voll.map((d) => d.id)).toEqual(["a-v1", "a-v2", "a-v3", "a-v4", "a-v5"]);
    // la clé a le dernier mot sur une fiche que les deux portent
    const doppelt = ketteVereinen(kv, [...archiv, fiche("a-v5", 5, { felder: { a: { wert: "ALT" } } })]);
    expect(doppelt.length).toBe(5);
    expect(doppelt.find((d) => d.id === "a-v5").felder.a.wert).toBe("x");
  });

  it("④ rien à ajouter ⇒ LA MÊME référence (aucun useEffect en aval ne se relance)", () => {
    const kv = [fiche("a-v5", 5)];
    expect(ketteErgaenzt(kv, [])).toBe(kv);
    expect(ketteErgaenzt(kv, null)).toBe(kv);
    expect(ketteErgaenzt(kv, undefined)).toBe(kv);
  });
});

// ============================================================
//  R3 (#36, sur l'avis de K3-PRÜFER-XY) — L'INTERRUPTEUR NE COMMANDE PAS LA
//  LECTURE. La bévue D vaut aussi pour la position par défaut `kv` : le
//  passage de masse (`dokumente-vorversionen-auslagern.mjs`) ne dépend
//  d'AUCUN interrupteur, donc avec `read_from["dokumente:archiv"]` éteint
//  l'archive peut être PLEINE — et un lecteur qui regardait l'interrupteur
//  montrait 1 fassung pour une chaîne de 71. Les lectures ne le regardent
//  donc plus. L'ÉCRITURE (la porte automatique de `vorgaengerAuslagern`)
//  reste derrière lui : c'est elle que « Standard AUS » protège.
// ============================================================
describe("R3 · l'interrupteur ne commande pas la lecture", () => {
  const HOOK = lies("lib/dokument/useVersionenArchiv.js");
  const ABLAGE = lies("lib/dokument/ablage.js");

  it("le crochet ne consulte aucun interrupteur DANS SON CODE — ni garde, ni import", () => {
    // Le texte des commentaires NOMME l'interrupteur (il explique pourquoi il
    // n'est plus consulté) : on juge donc le CODE, pas la prose. Et cette
    // assertion n'est que la ceinture — la preuve qui porte est le
    // comportement, dans `k3dok/kv-volle-kette-ohne-schalter`.
    const code = HOOK.split("\n")
      .filter((z) => !z.trimStart().startsWith("//") && !z.trimStart().startsWith("*") && !z.trimStart().startsWith("/*"))
      .join("\n");
    expect(code).not.toContain("archivAktiv");
    expect(code, "aucun autre chemin vers l'interrupteur non plus").not.toContain("backendFlag");
    expect(code).not.toContain("dokumente:archiv");
    expect(code, "et il lit bien l'archive").toMatch(/await archivKette(Stand)?\(w\b/);   // l-revue-b (11.11.2026) : archivKetteStand = la même lecture, avec son état (une panne ne se mémorise plus)
    expect(code, "par un chargeur mesurable hors de React").toContain("export async function archivNachladen(");
    expect(code, "et l'effet entier est appelable hors de React").toContain("export function volleKetteEffekt(");
  });

  it("`ablage.kette` (LIRE) n'a plus de garde ; `vorgaengerAuslagern` (ÉCRIRE) la garde", () => {
    // La lecture : aucune garde entre le début de `kette` et l'appel à l'archive.
    const kette = ABLAGE.slice(ABLAGE.indexOf("async kette(wurzel) {"));
    const korpus = kette.slice(0, kette.indexOf("},"));
    expect(korpus, "LIRE : plus de garde d'interrupteur").not.toContain("archivAktiv");
    expect(korpus).toContain("await archivKette(wurzel)");
    // L'écriture : la garde reste, et c'est voulu — « Standard AUS » protège
    // le fait qu'une fiche BOUGE, pas le fait qu'on la LISE.
    const schreiben = ABLAGE.slice(ABLAGE.indexOf("async function vorgaengerAuslagern("));
    expect(schreiben.slice(0, schreiben.indexOf("\n}")), "ÉCRIRE : la garde reste")
      .toContain('if (!(await archivAktiv())) return { ok: false, grund: "schalter_aus" };');
  });

  it("aucun écran ne consulte l'interrupteur de son côté", () => {
    for (const [datei, src] of Object.entries(SCHIRME)) {
      expect(src, datei).not.toContain("archivAktiv");
      expect(src, datei).not.toContain("dokumente:archiv");
    }
  });

  it("et la règle PURE n'en a jamais dépendu : clé 1 + archive 5 = la chaîne de 6", () => {
    const kv = [fiche("a-v6", 6)];
    const archiv = [1, 2, 3, 4, 5].map((v) => fiche(`a-v${v}`, v));
    const voll = ketteVereinen(kv, archiv);
    expect(voll.map((d) => d.id)).toEqual(["a-v1", "a-v2", "a-v3", "a-v4", "a-v5", "a-v6"]);
  });
});
