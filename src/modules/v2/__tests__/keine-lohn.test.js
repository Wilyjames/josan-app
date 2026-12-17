// V2 · REPRISE · Aucune chaîne d'import d'un moteur V2 n'atteint la paie (règle dure : on ne la lit même pas).
import { describe, it, expect } from "vitest";
import { readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../kern/__tests__/reinheit.js";

const V2 = resolve(__dirname, "..");
const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
const alle = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : alle(p);
  return /\.m?js$/.test(n) ? [p] : [];
});

describe("V2 sans paie, même transitivement", () => {
  for (const f of alle(V2)) {
    it(f.slice(V2.length + 1), () => {
      expect(reinheit(f).dateien.filter((x) => PAIE.test(x))).toEqual([]);
    });
  }
});
