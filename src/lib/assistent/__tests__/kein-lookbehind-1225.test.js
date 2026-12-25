// S1 25.12.2026 : ein altes iPhone lädt die App nicht, wenn irgendwo « (?<! » oder « (?<= » steht. Zweimal an einem Tag gefunden : ab jetzt sagt es die Prüfung.
import { it, expect } from "vitest"; import { readdirSync, readFileSync } from "node:fs";
const alle = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? alle(`${d}/${e.name}`) : /\.jsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [`${d}/${e.name}`] : []));
it("kein Lookbehind in src", () => { expect(alle("src").filter((f) => /\(\?<[!=]/.test(readFileSync(f, "utf8")))).toEqual([]); });
