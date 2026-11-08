// ============================================================
//  01.10.2026 · MISSION B1b, décision Q-B1 — CE QUE LE BALAYAGE APPREND, ET
//  CE QU'IL REFUSE D'APPRENDRE.
//
//  BANC DE SOURCE (il lit des textes et le dépôt, il n'ouvre aucun écran).
//
//  Chaque forme apprise est tenue par DEUX témoins écrits ici — celui qui
//  passe, et celui à qui il manque la preuve et qui reste rouge — puis par la
//  porte réelle qui l'a révélée :
//   ① `@feststellung` : un constat vaut R3 ; sans trace, ou sur un nom qui
//      décide, la marque ne vaut rien. Sans domaine à l'export et sans
//      cloche, il vaut aussi W3 ;
//   ② `@leser <symbole> <fichiers>` : vérifié contre les imports et contre les
//      appels des fichiers nommés ;
//   ③ `@recht-folgt-tatsache <champ>` : W4 seulement si une ligne refuse quand
//      le champ manque ;
//   ④ l'alias de la garde du fichier, même sous une condition, avec son refus ;
//   ⑤ le droit importé d'un autre fichier (`darfZoneUnterschreiben`) ;
//   ⑥ la pile qui n'est qu'un repli d'upsert, quand l'id inconnu est refusé
//      et qu'aucun identifiant neuf n'est fabriqué ;
//   ⑦ dokumentAblage : vingt-six portes, zéro rouge, et chaque verdict des
//      vingt-trois rouges d'avant tel que le rapport B1b le nomme.
//
//  Ce qui lance ces règles : chaque course du balayage (`gate-sweep.mjs`, le
//  banc gate-sweep.test qui écrit le registre). Qui reçoit leur résultat : le
//  registre `src/diagnose/gate-sweep.json` et l'écran Diagnose qui l'importe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { repositoriesVon, nacktAlle } from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import {
  SRC, balayen, hilfsObjekte, hilfsFunktionen, korpusVon, signaturVon, kontrollenVon,
  feststellungErklaert, tatsacheErklaert, leserErklaert, wacheAliasVon, fremdRechtVon, rechtePrueferVon,
} from "../../scripts/v10/gardes/gate-sweep.mjs";

const TORE = balayen();

/** Les onze contrôles d'une porte d'un témoin, avec les marques lues. */
function pruefe(text, nom, extra = {}) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const repo = repositoriesVon(text, "src/modules/demo/repository.js")[0];
  const m = repo.methoden.find((x) => x.name === nom);
  const korpus = korpusVon(m, zeilen, nz, hilfsObjekte(zeilen, nz), hilfsFunktionen(zeilen, nz));
  return kontrollenVon({
    korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
    geschwister: new Set(repo.methoden.map((x) => x.name)),
    feststellung: feststellungErklaert(zeilen, m.zeile),
    tatsache: tatsacheErklaert(zeilen, m.zeile),
    wacheAlias: wacheAliasVon(nz),
    ...extra,
  });
}

const KOPF = [
  'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
  "const lies = async () => {", "  const roh = await sGet(KEY, []);", "  return roh;", "};",
  "const setze = (liste, dok) => {",
  "  const i = liste.findIndex((d) => d.id === dok.id);",
  "  if (i < 0) return [...liste, dok];",
  "  const kopie = liste.slice();", "  kopie[i] = dok;", "  return kopie;", "};",
];
const FUSS = ["export const demoAblage = seriellesRepository(KEY, kv);", ""];

describe("Q-B1 ① — le constat (@feststellung)", () => {
  const T = (marke, spur, nom = "angesehen") => [...KOPF, "const kv = {",
    ...(marke ? ["  /** un constat", "   *  @feststellung */"] : []),
    `  async ${nom}(id) {`,
    "    const liste = await lies();",
    "    await sSet(KEY, [...liste, { id }]);",
    ...(spur ? ["    logEreignis({ aktion: \"demo_angesehen\" });"] : []),
    "  },", "};", ...FUSS].join("\n");
  it("une porte marquée qui trace vaut R3 ; sans domaine à l'export et sans cloche, W3", () => {
    const k = pruefe(T(true, true), "angesehen", { ohneDomaene: true });
    expect(k["RÜCKWEG"].grund).toBe("R3");
    expect(k["WRONG ACTOR"].grund).toBe("W3");
  });
  it("sans la marque, sans trace, ou sous un nom qui décide, le rouge reste", () => {
    expect(pruefe(T(false, true), "angesehen", { ohneDomaene: true })["RÜCKWEG"].grund).toBe("R1");
    expect(pruefe(T(true, false), "angesehen", { ohneDomaene: true })["RÜCKWEG"].grund).toBe("R1");
    expect(pruefe(T(true, true, "freigeben"), "freigeben", { ohneDomaene: true })["RÜCKWEG"].grund).toBe("R1");
    // Marquée, mais l'export ne la déclare pas sans domaine : W3 ne s'applique pas.
    expect(pruefe(T(true, true), "angesehen")["WRONG ACTOR"].grund).toBe("W1");
  });
  it("la marque ne déborde pas sur la porte suivante", () => {
    const text = [...KOPF, "const kv = {", "  /** @feststellung */",
      "  async a(id) {", "    const l = await lies();", "    await sSet(KEY, [...l, { id }]);", "  },",
      "  async b(id) {", "    const l = await lies();", "    await sSet(KEY, [...l, { id }]);", "    logEreignis({});",
      "  },", "};", ...FUSS].join("\n");
    const zeilen = text.split("\n");
    const zeileB = zeilen.findIndex((z) => /async b\(/.test(z)) + 1;
    expect(feststellungErklaert(zeilen, zeileB)).toBe(false);
  });
});

describe("Q-B1 ② — le lecteur déclaré (@leser), vérifié", () => {
  const datei = join(SRC, "lib", "dokument", "ablage.js");
  const text = readFileSync(datei, "utf8");
  const zeilen = text.split("\n");
  const zeileVon = (n) => zeilen.findIndex((z) => new RegExp("^\\s*async " + n + "\\(").test(z)) + 1;
  it("la marque réelle de freigeben passe : le symbole est importé, les deux fichiers l'appellent", () => {
    expect(leserErklaert(zeilen, zeileVon("freigeben"), datei, text)).toMatch(/^freigabeStand ← src\/modules\/ln\/postfach\.js/);
  });
  it("un fichier qui n'appelle pas le symbole, ou un fichier absent, fait tomber la marque", () => {
    const faux = (pfad) => {
      const z = zeilen.slice();
      const i = zeileVon("freigeben") - 2;
      z.splice(i, 0, "   *  @leser freigabeStand " + pfad);
      return leserErklaert(z, zeileVon("freigeben") + 1, datei, z.join("\n"));
    };
    expect(faux("src/lib/sakra-mappe.js"), "la Mappe ne lit pas freigabeStand").toBe("");
    expect(faux("src/lib/gibt-es-nicht.js")).toBe("");
  });
});

describe("Q-B1 ③ — le droit qui suit un fait (@recht-folgt-tatsache)", () => {
  const T = (refus) => [...KOPF, "const kv = {", "  /** @recht-folgt-tatsache unterschriften */",
    "  async zurueckgeben(id) {",
    "    const liste = await lies();",
    "    const d = liste.find((x) => x.id === id);",
    ...(refus ? ["    if (!d || !d.unterschriften.length) return { refus: \"ohne\" };"] : []),
    "    await sSet(KEY, setze(liste, { ...d, zurueck: true }));",
    "  },", "};", ...FUSS].join("\n");
  it("W4 quand une ligne refuse en l'absence du fait ; W1 sans elle", () => {
    expect(pruefe(T(true), "zurueckgeben", { ohneDomaene: true })["WRONG ACTOR"].grund).toBe("W4");
    expect(pruefe(T(false), "zurueckgeben", { ohneDomaene: true })["WRONG ACTOR"].grund).toBe("W1");
    expect(pruefe(T(true), "zurueckgeben")["WRONG ACTOR"].grund, "sans domaine déclaré à l'export, pas de W4").toBe("W1");
  });
});

describe("Q-B1 ④ — l'alias de la garde, même sous une condition", () => {
  const T = (refus) => [...KOPF, "const wache = torWache(\"demo\");", "const kv = {",
    "  async anfordern(id, { art = \"m\" } = {}) {",
    "    if (art === \"m\") {",
    "      const nein = wache(\"anfordern\");",
    ...(refus ? ["      if (nein) return { refus: nein };"] : []),
    "    }",
    "    const liste = await lies();",
    "    await sSet(KEY, setze(liste, { id, art }));",
    "  },", "};", ...FUSS].join("\n");
  it("l'alias appelé et son refus : le droit est vu, et il vit à chaque appel", () => {
    const k = pruefe(T(true), "anfordern");
    expect(k["WRONG ACTOR"].stand).toBe("gruen");
    expect(k["WRONG ACTOR"].beleg).toMatch(/wache\(/);
    expect(k["LIVE RIGHT REMOVED"].stand).toBe("gruen");
  });
  it("l'alias appelé sans refus n'est pas une garde", () => {
    expect(pruefe(T(false), "anfordern")["WRONG ACTOR"].grund).toBe("W1");
  });
});

describe("Q-B1 ⑤ — le droit qui suit la ZONE dans un autre fichier", () => {
  it("ablage.js : `unterschreibenAufObjekt` est reconnu, parce que sa définition juge par darfZoneUnterschreiben et refuse", () => {
    const datei = join(SRC, "lib", "dokument", "ablage.js");
    const motif = fremdRechtVon(readFileSync(datei, "utf8"), datei, rechtePrueferVon());
    expect(motif && motif.test("unterschreibenAufObjekt(dok")).toBe(true);
    expect(motif.test("zonenVon(gabarit")).toBe(false);
    const t = TORE.find((x) => x.porte === "dokumentAblage.unterschreiben");
    expect(t.kontrollen["WRONG ACTOR"].stand).toBe("gruen");
    expect(t.kontrollen["WRONG ACTOR"].beleg).toMatch(/unterschreibenAufObjekt/);
  });
});

describe("Q-B1 ⑥ — la pile qui n'est qu'un repli d'upsert", () => {
  const T = (neueId, refusUnbekannt) => [...KOPF, "const kv = {",
    // Le nom ne dit rien de lui-même (`hinterlegen` serait déjà R2 par son
    // nom) : seule la forme de l'écriture est jugée ici.
    "  async eintragen(id, wert) {",
    "    const liste = await lies();",
    "    const alt = liste.find((d) => d.id === id);",
    ...(refusUnbekannt ? ["    if (!alt) return { refus: \"unbekannt\" };"] : []),
    neueId ? "    const neu = { ...alt, id: \"x-\" + uid(), wert };" : "    const neu = { ...alt, wert };",
    "    await sSet(KEY, setze(liste, neu));",
    "  },", "};", ...FUSS].join("\n");
  it("l'id inconnu refusé, aucun identifiant neuf : la porte remplace, R2", () => {
    expect(pruefe(T(false, true), "eintragen")["RÜCKWEG"].grund).toBe("R2");
  });
  it("un identifiant neuf ajoute bel et bien une fiche ; sans refus de l'inconnu, l'ajout reste possible : R1", () => {
    expect(pruefe(T(true, true), "eintragen")["RÜCKWEG"].grund).toBe("R1");
    expect(pruefe(T(false, false), "eintragen")["RÜCKWEG"].grund).toBe("R1");
  });
});

describe("Q-B1 ⑦ — dokumentAblage, porte par porte", () => {
  const ablage = TORE.filter((t) => t.repository === "dokumentAblage");
  const v = (porte, k) => {
    const c = ablage.find((t) => t.porte === "dokumentAblage." + porte).kontrollen[k];
    return c.stand === "gruen" ? (k === "RÜCKWEG" ? c.beleg : "gruen") : c.grund;
  };
  it("vingt-six portes, vingt écritures, et le seul rouge est celui qui se mesure", () => {
    // AUD-D08-403 (04.11.2026) : + `akzeptanzZuruecknehmen`, qui délègue à
    // `korrekturAnfordern` (l'écrivante) — vingt-sept portes, toujours vingt écritures.
    // 05.11.2026 · lot L1 (`schreibHuelle`) — VINGT ET UNE : le balayage
    // traverse désormais la délégation, et `akzeptanzZuruecknehmen` écrit par
    // `this.korrekturAnfordern(…)` (ablage.js:1611 → korrekturAnfordern).
    expect(ablage).toHaveLength(27);
    expect(ablage.filter((t) => t.schreibend)).toHaveLength(21);
    const rot = ablage.flatMap((t) => Object.entries(t.kontrollen).filter(([, c]) => c.stand === "rot").map(([k]) => t.porte + " · " + k));
    // ============================================================
    //  16.10.2026 · BUGS-947 · L15 — CETTE CLAUSE EXIGEAIT « aucun rouge », ET
    //  C'ÉTAIT VRAI SOUS L'ANCIENNE RÈGLE. La règle du second clic a changé :
    //  une garde d'EXISTENCE ne compte plus comme garde de second clic ; la
    //  condition doit interroger ce que le premier clic a CHANGÉ.
    //
    //  `dokumentAblage.exportieren` ne porte que `if (!dok) return refus(...)`
    //  (ablage.js:1564) : l'inconnu est refusé, le CONNU repasse. Un second
    //  export réécrit `ausgabe` avec un nouveau tirage (:1567-1568), pose un
    //  second PDF (`pdfAblegen`, :1565) et écrit une seconde ligne
    //  `ausgangsdokument_exportiert` au journal (:1570). Le rouge est donc une
    //  MESURE, pas une régression, et on le NOMME au lieu de relever le
    //  plancher : la liste est écrite, elle ne grandit pas d'elle-même.
    //
    //  18.10.2026 · BUGS-947 · train 4, vague 5 — LA LISTE TOMBE À VIDE, ET
    //  C'EST LA MESURE QUI LA VIDE. `dokumentAblage.exportieren` a reçu sa
    //  passe « schon » : un second export du même document ne réécrit plus
    //  `ausgabe`, ne pose plus de second PDF et n'écrit plus de seconde ligne
    //  au journal — il rend la sortie DÉJÀ POSÉE, en la nommant. Le rouge
    //  nommé ci-dessus n'a donc plus d'objet. La clause garde sa forme
    //  d'origine, une LISTE : elle ne grandit toujours pas d'elle-même, et le
    //  jour où un rouge revient ici, il faudra l'écrire pour qu'elle passe.
    //
    //  05.11.2026 · lot L1 (`schreibHuelle`) — DEUX ROUGES REVIENNENT, ET ILS
    //  SONT ÉCRITS. `akzeptanzZuruecknehmen` est désormais mesurée écrivante
    //  (elle rend `this.korrekturAnfordern(…)`, ablage.js:1621). Son corpus,
    //  lui, ne suit pas `this.` : la version relue (ablage.js:1143) et la
    //  trace (`dokumentSpur`, :1146) vivent chez la déléguée, verte sur les
    //  deux. Ces deux rouges disent donc ce que l'INSTRUMENT ne voit pas
    //  encore, pas un défaut de la porte — nommés ici plutôt que repeints.
    // ============================================================
    expect(rot).toEqual([
      "dokumentAblage.akzeptanzZuruecknehmen · STALE VERSION/CAS",
      "dokumentAblage.akzeptanzZuruecknehmen · AUDIT",
    ]);
  });
  it("les vingt-trois rouges d'avant ont chacun le verdict que le rapport B1b nomme", () => {
    const S = "Symmetrisches Tor: ";
    expect(v("akzeptieren", "RÜCKWEG")).toBe(S + "korrekturAnfordern");
    expect(v("anManagerZurueck", "WRONG ACTOR")).toBe("W4");
    expect(v("entwurfAnlegen", "DOUBLE CLICK")).toBe("gruen");
    expect(v("entwurfAnlegen", "RÜCKWEG")).toBe(S + "archivieren");
    expect(v("exportieren", "RÜCKWEG")).toBe("R3");
    expect(v("freigeben", "NOTIFICATION")).toBe("N7");
    expect(v("geoeffnet", "WRONG ACTOR")).toBe("W3");
    expect(v("geoeffnet", "RÜCKWEG")).toBe("R3");
    expect(v("geteilt", "RÜCKWEG")).toBe("R3");
    expect(v("heruntergeladen", "WRONG ACTOR")).toBe("W3");
    expect(v("heruntergeladen", "RÜCKWEG")).toBe("R3");
    expect(v("korrekturAnfordern", "WRONG ACTOR")).toBe("gruen");
    expect(v("korrekturAnfordern", "NOTIFICATION")).toBe("N7");
    expect(v("korrekturAnfordern", "RÜCKWEG")).toBe(S + "akzeptieren");
    expect(v("nachfuehren", "RÜCKWEG")).toBe(S + "archivieren");
    expect(v("papierLnAnlegen", "DOUBLE CLICK")).toBe("gruen");
    expect(v("papierLnAnlegen", "RÜCKWEG")).toBe(S + "archivieren");
    expect(v("rueckgabe", "RÜCKWEG")).toBe("R2");
    expect(v("unterschreiben", "WRONG ACTOR")).toBe("gruen");
    expect(v("unterschreiben", "RÜCKWEG")).toBe(S + "versionAnlegen");
    expect(v("versenden", "RÜCKWEG")).toBe("R3");
    expect(v("versionAnlegen", "RÜCKWEG")).toBe(S + "archivieren");
    expect(v("zustand", "RÜCKWEG")).toBe(S + "versionAnlegen");
  });
});
