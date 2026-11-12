// ============================================================
//  BANC — TERRITOIRE DIAGNOSE · « ON DIT QUE C'EST IRRÉVERSIBLE »
//  (règle 1 de le propriétaire, 04.09.2026, 13 h 30)
//
//  L'audit du 04.09 (audit-bestaetigung-kacheln-2026-09-04.md, §0.2) a compté
//  les trois phrases qui valent « irréversible » — `unwiderruflich`,
//  `kann nicht rückgängig gemacht werden`, `endgültig` — dans TOUTE
//  l'application : cinq endroits. L'un d'eux est déjà ici
//  (`protokolleLeeren`, « Endgültig leeren »), et c'est le seul acte lourd
//  pleinement conforme des six territoires modules. Ses quatre voisins de
//  cet écran ne l'étaient pas :
//
//   A2-25 `resetStarten` (Werksreset) — le texte disait l'INVERSE de la
//         règle : « der Reset ist darüber umkehrbar ». Vrai par le backup,
//         faux sans lui. La phrase se pose là où elle est exacte.
//   A2-26 `baustellenWaisenLeeren` — jusqu'à 215 Baustellen (Fuhrpark,
//         Material, Kosten, Kraftstoff, Dateien, Notifications) pour un
//         simple mot à recopier, sans phrase et sans nom d'acte sur le
//         bouton.
//   A2-39 `journalLeeren` — le journal des pannes est la seule mémoire des
//         erreurs, il n'est sauvegardé nulle part, et la boîte ne disait ni
//         combien d'entrées partaient ni que rien ne les rattrape.
//   A2-40 `resetBackupLaden` — un « restaurer » qui écrase tout l'état
//         courant. L'audit le classe avec les effacements ; ce banc tient
//         l'autre moitié de la règle : la maison NE SURPROMET PAS la
//         gravité (§D, modèle `fuhrpark/widerrufen`). L'état d'aujourd'hui
//         est photographié avant (`backupWiederherstellen`, `schnappschuss`
//         vrai par défaut) et le bouton ↩ voisin sait le rendre : la boîte
//         doit le DIRE, pas jurer un irréversible qui n'en est pas un.
//
//  POURQUOI LA CHAÎNE. `DiagnoseView` monte une douzaine de hooks (useQuery,
//  useLeitstand, useVerwaltung, useUnbestaetigt) : le rendre pour cliquer
//  coûterait plus de faux que de vrai. Le banc lit le texte du geste — la
//  question AVANT la porte, dans la même fonction — comme les bancs n°145 et
//  n°158 lisent celui de toute l'app.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const DV = readFileSync(new URL("../components/DiagnoseView.jsx", import.meta.url), "utf8");

/** Les trois phrases de la maison (audit §0.2). */
const PHRASE = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

/** Le corps d'une fonction nommée, accolades équilibrées. */
function korps(src, anker) {
  const i = src.indexOf(anker);
  if (i < 0) return "";
  const o = src.indexOf("{", i);
  let d = 0;
  for (let j = o; j < src.length; j++) {
    if (src[j] === "{") d++;
    else if (src[j] === "}") { d--; if (d === 0) return src.slice(i, j + 1); }
  }
  return src.slice(i);
}
/** Les commentaires de ce fichier CITENT les portes qu'ils expliquent
 *  (« `clearFehler()` écrase la liste locale ») : les compter comme des
 *  appels ferait rougir un ordre pourtant juste. On lit le code seul. */
const ohneKommentare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const frageVorTat = (corps, tat) => {
  const c = ohneKommentare(corps);
  const q = c.indexOf("frage({");
  const t = c.indexOf(tat);
  return q >= 0 && t >= 0 && q < t;
};

describe("① A2-25 · le Werksreset ne dit plus l'inverse de la règle", () => {
  const c = korps(DV, "const resetStarten = async");

  it("la question tombe avant `werksReset(`", () => {
    expect(frageVorTat(c, "await werksReset(")).toBe(true);
  });

  it("la phrase exigée est là — et elle est vraie : elle nomme le backup", () => {
    expect(c).toContain("Ohne dieses Backup ist der Schritt unwiderruflich.");
    // Le filet reste annoncé : on ne remplace pas une vérité par l'autre.
    expect(c, "la promesse du backup n'est pas retirée").toMatch(/umkehrbar/);
  });

  it("le mot à taper, le motif obligatoire et le nom de l'acte restent", () => {
    expect(c).toMatch(/wort:\s*tt\("WERKSRESET"\)/);
    expect(c).toMatch(/pflicht:\s*true/);
    expect(c).toMatch(/okLabel:\s*tt\("Werksreset ausführen"\)/);
    expect(c).toMatch(/gefahr:\s*true/);
  });
});

describe("② A2-26 · le nettoyage de masse dit ce qu'aucun clic ne rendra", () => {
  const c = korps(DV, "const baustellenWaisenLeeren = async");

  it("on MONTRE avant de demander (n°122) — et on demande avant de balayer", () => {
    const nu = ohneKommentare(c);
    const namen = nu.indexOf("verwaisteBaustellenFinden(");
    const q = nu.indexOf("frage({");
    const tat = nu.indexOf("verwaisteBaustellendatenBereinigen(");
    expect(namen).toBeGreaterThanOrEqual(0);
    expect(namen, "les noms sont trouvés AVANT la question").toBeLessThan(q);
    expect(q, "la question tombe avant le balayage").toBeLessThan(tat);
    expect(c, "la liste des chantiers reste dans la boîte").toMatch(/details: liste/);
  });

  it("la phrase, le rouge, le mot et le nom de l'acte", () => {
    expect(c).toContain("Ohne dieses Backup ist der Schritt unwiderruflich.");
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/wort:\s*tt\("LÖSCHEN"\)/);
    // n°145 : sans okLabel, la boîte proposait « OK, löschen » par défaut.
    expect(c).toMatch(/okLabel:\s*tt\("Baustellendaten bereinigen"\)/);
  });
});

describe("③ A2-39 · le journal des pannes est la seule mémoire des erreurs", () => {
  const c = korps(DV, "const journalLeeren = async");

  it("la question tombe avant `clearFehler()`", () => {
    expect(frageVorTat(c, "clearFehler()")).toBe(true);
  });

  it("elle chiffre ce qui part, dit qu'il n'y a pas de retour, et nomme son acte", () => {
    expect(c, "combien d'entrées").toMatch(/fehler\.length/);
    expect(c).toContain("Dieser Schritt kann nicht rückgängig gemacht werden.");
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/okLabel:\s*tt\("Journal leeren"\)/);
  });
});

describe("④ A2-40 · un « restaurer » écrase — et le dit sans surpromettre", () => {
  const c = korps(DV, "const resetBackupLaden = async");

  it("la question tombe avant la restauration", () => {
    expect(frageVorTat(c, "await letztesResetBackupWiederherstellen(")).toBe(true);
  });

  it("la boîte nomme la photo qu'elle remet et ce qu'elle écrase", () => {
    expect(c, "la date du stand restauré").toMatch(/resetBackup\.erstelltAm/);
    expect(c).toContain("Der gesamte aktuelle Stand wird überschrieben");
    expect(c).toMatch(/gefahr:\s*true/);
    expect(c).toMatch(/wort:\s*tt\("WIEDERHERSTELLEN"\)/);
    expect(c).toMatch(/okLabel:\s*tt\("Wiederherstellen"\)/);
  });

  it("elle ne jure PAS l'irréversible : l'état d'aujourd'hui est photographié", () => {
    // `backupWiederherstellen(obj, { rolle: "master",  schnappschuss = true })` (lib/backup.js)
    // et le bouton ↩ « Letzte Wiederherstellung rückgängig machen » : le
    // chemin de retour existe, donc la phrase serait un mensonge.
    expect(c).toMatch(/der Weg zurück bleibt also offen/);
    expect(c, "aucune des trois phrases ne doit apparaître ici").not.toMatch(PHRASE);
  });
});

describe("⑤ le modèle de la maison reste debout dans ce fichier", () => {
  it("`protokolleLeeren` garde son « Endgültig » — c'est la référence citée par l'audit", () => {
    const c = korps(DV, "const protokolleLeeren = async");
    expect(c).toMatch(/tt\("Alle System- und Materialprotokolle endgültig leeren\?"\)/);
    expect(c).toMatch(/okLabel:\s*tt\("Endgültig leeren"\)/);
  });

  it("les quatre gestes lourds de l'écran portent tous une des trois phrases, sauf celui qui a un retour", () => {
    for (const anker of ["const resetStarten = async", "const baustellenWaisenLeeren = async",
      "const journalLeeren = async", "const protokolleLeeren = async"]) {
      expect(korps(DV, anker), `${anker} : la phrase manque`).toMatch(PHRASE);
    }
  });
});
