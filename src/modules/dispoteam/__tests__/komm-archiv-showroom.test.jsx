// ============================================================
//  08.11.2026 · KOMM-DESIGN — « Archiv Showroom » : LECTURE SEULE STRICTE (jeton A, App.jsx L6136).
//  Les anciens messages du Showroom (state:showroom) ne sont ni supprimés ni migrés (décision #48 en
//  attente) : Team les montre, rien ne peut y écrire.
//   ① App.jsx passe `showroom` à TeamChat, jamais `setShowroom` ; ② TeamChat et l'écran Team ne
//   connaissent pas setShowroom ; ③ l'archive ouverte n'a ni zone de saisie ni bouton d'envoi.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import KommTeam from "../komm/KommTeam.jsx";
import { FIX } from "../komm/kommAnsicht.js";

const ICH = { email: "eva@josan.de", kontoId: "k-eva", name: "Eva", drole: "einsatzleiter" };
const POSTS = [{ id: "p1", from: "anna@josan.de", email: "anna@josan.de", fromName: "Anna Berg", drole: "chefin", text: "Alter Showroom-Beitrag", ts: "2026-11-01T09:00:00Z" }];

describe("Archiv Showroom — lecture seule", () => {
  it("① App.jsx monte TeamChat avec showroom, sans setShowroom", () => {
    const app = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
    const zeile = app.find((l) => l.includes('view==="showroom"&&<TeamChat'));
    expect(zeile).toContain("showroom={props.showroom}");
    const i = app.indexOf(zeile);
    expect(app.slice(i, i + 4).join("\n")).not.toMatch(/setShowroom/);
  });
  it("② ni TeamChat ni l'écran Team ne connaissent setShowroom ni state:showroom", () => {
    for (const f of ["src/modules/dispoteam/components/TeamChat.jsx", "src/modules/dispoteam/komm/KommTeam.jsx", "src/modules/dispoteam/komm/kommAnsicht.js"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/setShowroom|state:showroom|spiegelSchreiben/);
    }
  });
  it("③ l'archive ouverte : les anciens messages, aucune zone de saisie, aucun bouton d'envoi", () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={queryClient}><KommTeam ich={ICH} dispoProfiles={{}} dispoMsgs={[]} praesenz={{}} showroom={POSTS} start={FIX.archiv} /></QueryClientProvider>);
    expect(html).toContain("Alter Showroom-Beitrag");
    expect(html).toContain("Archiv Showroom");
    expect(html).toContain('class="cbar lockbar"');
    expect(html).not.toMatch(/<textarea/);
    expect(html).not.toMatch(/id="go"/);
    expect(html).not.toMatch(/id="typeRow"/);
  });
});
