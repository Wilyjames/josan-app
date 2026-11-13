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
import { readFileSync, readdirSync, statSync } from "node:fs";
import { quelle } from "../_quelle.js";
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

  it("App.jsx : die acht Löschwege gehen durch `dateiEntfernen` (importiert aus lib/files.js)", () => {
    const app = quelle();
    expect(app).toMatch(/import \{[^}]*\bdateiEntfernen\b[^}]*\} from "\.\.\/lib\/files\.js";/);
    // T36 W1 (train 37) : six des huit Löschwege sont partis avec SpeicherView (modules/dateien/SpeicherView.jsx, même import
    //  de ../../lib/files.js) ; le compte se fait sur quelle() = App.jsx PUIS les écrans sortis.
    // AUDIT3 A3-app-T6-03 (OUI M1 07:32Z) : les 3 boucles de « Alle empfangenen Uploads löschen » vivent dans l'aide pure
    //  modules/dateien/speicherAlle.js, qui REÇOIT dateiEntfernen (`entfernen:dateiEntfernen`). On compte les SITES d'appel :
    //  5 `await dateiEntfernen(` + 1 `entfernen:dateiEntfernen` = 6. Et l'aide n'a pas d'autre porte que ce qu'elle reçoit.
    expect((quelle().match(/await dateiEntfernen\(|entfernen:dateiEntfernen\b/g) || []).length).toBe(6);
    const alle = readFileSync(join(SRC, "modules/dateien/speicherAlle.js"), "utf8");
    expect(alle).toMatch(/await entfernen\(id\)/);
    expect(alle).not.toMatch(/sSet\(|removeItem/);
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
