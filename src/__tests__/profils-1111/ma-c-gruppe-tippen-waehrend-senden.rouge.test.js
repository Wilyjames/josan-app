// PROFILS 1111 · Mitarbeiter · collisions — PR-ma-c-07 (MAJEUR) — banc ROUGE voulu.
// Vu dans le navigateur (360×740, réponse serveur lente 3 s) : Team › Alle Mitarbeiter › « Senden », puis on continue à taper
// la suite pendant l'envoi → à la réponse, le champ est VIDÉ : la suite tapée est perdue. Les fils Baustelle et Disposition
// gardent la suite (mesuré). Attendu : comme TeamFil (`brouillonNachSenden`) : ne vider que si le champ contient encore le
// texte envoyé.
// Cause : src/modules/maTeamB2/MaTeamUnterSchirm.jsx:78 `if (r.ok) { entwurf.current = null; setTxt(""); …` (et :113,
// canal SAKRA, `setText("")` après await, même schéma).
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const q = fs.readFileSync(new URL("../../modules/maTeamB2/MaTeamUnterSchirm.jsx", import.meta.url), "utf8");

describe("PR-ma-c-07 · ce qui est tapé pendant l'envoi reste", () => {
  it("garde-fou", () => { expect(q).toContain("const onSenden = async () =>"); });
  it("ROUGE : après l'await, le champ n'est pas vidé sans condition", () => {
    expect(/await senden\([^)]*\)[^;]*;\s*\n\s*if \(r\.ok\) \{ entwurf\.current = null; setTxt\(""\)/.test(q), "setTxt(\"\") inconditionnel après await").toBe(false);
    expect(/await k\.senden\([^)]*\);\s*setText\(""\)/.test(q), "canal SAKRA : setText(\"\") inconditionnel après await").toBe(false);
  });
});
