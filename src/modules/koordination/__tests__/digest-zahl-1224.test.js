// 24.12.2026 (Z5) — « MORGEN-DIGEST (110) » au-dessus de « 39 … » : deux nombres pour la même liste. Le titre n'en porte plus ; la liste se compte une fois
// (zeilenFaelle, comme le Kompass), et ce qui n'est pas dans la file porte son propre nombre, à côté de son nom. Une réunion qui rend l'ancien titre est rouge ici.
import { it, expect } from "vitest";
import fs from "node:fs";

it("Morgen-Digest : la file comptée une fois, le reste nommé", () => {
  const s = fs.readFileSync("src/modules/koordination/components/GfCockpit.jsx", "utf8"), i = s.indexOf("data-anker={D4_ANKER.digest}>"), d = s.slice(i, s.indexOf("data-anker={D4_ANKER.kacheln}", i));
  expect(i).toBeGreaterThan(0); expect(d).toContain('{tt("MORGEN-DIGEST")}</span>'); expect(d).not.toMatch(/digest\.fakten\.length/);
  expect(d.match(/zeilenFaelle\(kompassZahl\(kompass\), kompassFaelle\(kompass\)\)/g)).toHaveLength(1);
  expect(d).toContain('{tt("Nicht in der Warteschlange")} ({digest.ausserhalb.length})');
});
