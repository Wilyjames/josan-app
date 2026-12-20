// ============================================================
//  INHABER 30.10.2026 ~20:55Z : « ok active le stockage et nettoie l'index »
//  — Teil 2 : DIE URSACHE. Damit das Index nicht wieder verrottet.
//
//  BEFUND (gemessen am Quelltext, ext/train-r363.3m) : die Kaskade
//  (`lib/baustelleCascade.js`, fileindexZeilenEntfernen) und die Art.-17-
//  Purge (`modules/verwaltung/repository.js`, dateiEntfernen) nahmen die
//  Zeile schon heraus ; ein Foto entfernen löscht KEINE Datei (Papierkorb),
//  dort gibt es also nichts zu tun. Die ACHT übrigen Löschwege lagen in
//  `src/legacy/App.jsx` und schrieben `sSet("file:"+id,null)` ohne die Zeile :
//  Lohnabrechnung löschen, LN-Woche freigeben, AU-/Lohn-Dateien freigeben,
//  ALLE Upload-Dateien freigeben (drei Schleifen), LN entfernen. Jede
//  « Speicher freigeben »-Geste hinterließ so tote Zeilen.
//
//  DIE ÄNDERUNG : diese acht Stellen gehen durch `dateiEntfernen`
//  (`lib/files.js`, neben `dateiIndexieren`) : Binär auf null, dann die Zeile
//  SERIELL über dieselbe Tür (`sSeriell` auf `state:fileindex`). Keine neue
//  Löschfunktion, kein neuer Löschweg.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, relative } from "node:path";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { saveFile, dateiEntfernen } from "../../lib/files.js";
import { FILEINDEX_KEY, fileindexZeilenPruefen } from "../../lib/fileindex.js";
import { quelle } from "../_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const SRC = new URL("../../", import.meta.url).pathname;
const blob = (n) => ({ name: n + ".pdf", type: "application/pdf", data: "data:application/pdf;base64," + n });

function quellen(dir, aus = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) quellen(p, aus);
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) aus.push(p);
  }
  return aus;
}
// Ein Binär auf null OHNE Index-Tür : `sSet("file:"+<ausdruck>,null)` (auch mit Leerzeichen).
const NACKT = /sSet\(\s*["'`]file:["'`]\s*\+\s*[^,()]+,\s*null\s*\)/g;
// Wer die Zeile selbst nimmt (und es hier beweisen muss) :
const EIGENE_TUER = {
  "lib/files.js": (s) => /export async function dateiEntfernen[\s\S]*sSeriell\(FILEINDEX_KEY/.test(s),
  "lib/baustelleCascade.js": (s) => /fileindexZeilenEntfernen\(fileIds\)/.test(s),
  "modules/demo/global.js": (s) => /"state:fileindex",\s+\/\/ les blobs file: partent avec/.test(s),
};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("Teil 2 · kein Löschweg ohne seine Index-Zeile", () => {
  it("im Quelltext setzt KEIN Weg ein `file:<id>` auf null, ohne die Zeile über die Tür zu nehmen", () => {
    const funde = [];
    for (const p of quellen(SRC)) {
      const s = readFileSync(p, "utf8");
      // Kommentarzeilen zählen nicht (die Kopfzeilen der Reparaturen zitieren den alten Aufruf).
      const n = s.split("\n").filter((z) => !/^\s*(\/\/|\*)/.test(z))
        .reduce((k, z) => k + (z.match(NACKT) || []).length, 0);
      if (!n) continue;
      const rel = relative(SRC, p).split("\\").join("/");
      if (EIGENE_TUER[rel] && EIGENE_TUER[rel](s)) continue;
      funde.push(`${rel} ×${n}`);
    }
    expect(funde, "Binär weg, Zeile bleibt — eine tote Zeile im Index").toEqual([]);
  });

  // 14.11.2026 ~15:50Z (M4 VERLAUF, rouge au 41 passé par CTRL, décision M4 15:33Z) — MESURÉ AVANT DE CORRIGER :
  // LES HUIT CHEMINS SONT LÀ ET PASSENT TOUS PAR `dateiEntfernen`. Aucun chemin neuf, aucun chemin hors de la porte.
  // Ce qui a changé, c'est le TEXTE : l'AUDIT3 A3-app-T6-03 (13.11.2026) a réuni les TROIS boucles du geste de masse
  // (« ALLE Upload-Dateien freigeben », App.jsx l.14914–14916 avant le train 41) dans une aide pure,
  // `src/modules/dateien/speicherAlle.js`, qui REÇOIT la porte en paramètre : c'est elle qui permet de s'arrêter au
  // premier échec et de ne marquer que ce qui est VRAIMENT parti (bancs t36/w1-t603-alle-uploads-ohne-stille ①②③,
  // qui injectent cette porte, et ④, qui exige l'appel à l'aide depuis l'écran). Le texte `await dateiEntfernen(`
  // et cette injection ne peuvent pas cohabiter sur le même appel : compter huit fois ce texte exigeait de défaire
  // l'AUDIT3, donc de retirer une assertion d'un autre banc. On garde donc le HUIT — l'invariant de ce banc — et on
  // le mesure là où les chemins vivent : cinq portes nommées + les trois boucles de l'aide, l'écran lui passant
  // `dateiEntfernen` et l'aide n'ayant AUCUNE autre voie vers le stockage (elle n'importe rien). Rien de retiré :
  // le compte reste 8, l'import reste exigé, et deux pinces s'ajoutent (la porte de l'aide, l'aide sans autre voie).
  it("App.jsx : die acht Löschwege gehen durch `dateiEntfernen` (importiert aus lib/files.js)", () => {
    const app = quelle();
    expect(app).toMatch(/import \{[^}]*\bdateiEntfernen\b[^}]*\} from "\.\.\/lib\/files\.js";/);
    // Die Hilfe des Massen-Gestes hat NUR die übergebene Tür : kein Import, kein `sSet`.
    const hilfe = readFileSync(join(SRC, "modules/dateien/speicherAlle.js"), "utf8");
    expect(hilfe, "die Hilfe darf nur durch die übergebene Tür löschen").not.toMatch(/\bimport\b|sSet\(/);
    // … und der Schirm übergibt ihr `dateiEntfernen` selbst.
    expect(app).toMatch(/await alleUploadsFreigeben\(\{[^}]*entfernen:\s*dateiEntfernen\s*\}\)/);
    // 08.12.2026 (audit-fix modB B06, 1d17790896) : « Dateien freigeben » d'UNE semaine (SpeicherView) ne boucle
    // plus lui-même — il passe par `lnWocheFreigeben` de la même aide, en lui donnant `dateiEntfernen`. Le chemin
    // reste, sa porte reste : il se compte à l'appel (l'aide n'a d'autre voie que la porte reçue, voir plus haut).
    const woche = app.match(/await lnWocheFreigeben\(\{[^}]*entfernen:\s*dateiEntfernen\s*\}\)/g) || [];
    expect(woche.length, "la semaine passe la porte à l'aide").toBe(1);
    expect(hilfe, "lnWocheFreigeben rejoint les boucles de l'aide").toMatch(/export async function lnWocheFreigeben\(\{ garde, list, entfernen \}\) \{\n\s*const \{ lnFrei, fehler \} = await alleUploadsFreigeben\(\{[^}]*\bentfernen \}\);/);
    const tore = (app.match(/await dateiEntfernen\(/g) || []).length + woche.length
      + (hilfe.match(/await entfernen\(/g) || []).length;
    expect(tore, "acht Löschwege, acht Türen").toBe(8);
  });

  it("Datei löschen → Binär null UND Zeile weg ; das Index stimmt", async () => {
    await saveFile("a", blob("a")); await saveFile("b", blob("b"));
    const r = await dateiEntfernen("a");
    expect(r).toEqual({ datei: true, zeile: true });
    expect(await sGet("file:a", null)).toBe(null);
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["b"]);
    expect((await fileindexZeilenPruefen()).stimmt).toBe(true);
  });

  it("100 parallele Löschungen (und 100 parallele Ablagen daneben) → Index konsistent", async () => {
    await Promise.all(Array.from({ length: 100 }, (_, i) => saveFile("alt" + i, blob("alt" + i))));
    await Promise.all([
      ...Array.from({ length: 100 }, (_, i) => dateiEntfernen("alt" + i)),
      ...Array.from({ length: 100 }, (_, i) => saveFile("neu" + i, blob("neu" + i))),
    ]);
    const idx = await sGet(FILEINDEX_KEY, []);
    expect(new Set(idx).size).toBe(100);
    expect(idx.every((id) => String(id).startsWith("neu"))).toBe(true);
    const befund = await fileindexZeilenPruefen();
    expect(befund.stimmt, befund.text).toBe(true);
  });

  it("die Zeile in Objekt-Form `{id,name}` geht ebenso ; ein unlesbares Index wird NICHT überschrieben", async () => {
    MEM[FILEINDEX_KEY] = [{ id: "o1", name: "x.pdf" }, "o2"];
    MEM["file:o1"] = blob("o1"); MEM["file:o2"] = blob("o2");
    expect((await dateiEntfernen("o1")).zeile).toBe(true);
    expect(await sGet(FILEINDEX_KEY, [])).toEqual(["o2"]);
    MEM[FILEINDEX_KEY] = { kaputt: true };
    MEM["file:o3"] = blob("o3");
    expect(await dateiEntfernen("o3")).toEqual({ datei: true, zeile: false });
    expect(await sGet(FILEINDEX_KEY, null)).toEqual({ kaputt: true });
  });
});
