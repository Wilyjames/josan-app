// COORD 25.12.2026 — « Anträge » ouvert directement restait sur « wird geladen » : le gabarit d'attente doit recevoir les props de la pièce (FolgenTor lit p.mehr), en attente comme après un échec.
import React from "react"; import { expect, it } from "vitest"; import { renderToString } from "react-dom/server"; import { faul } from "../FaulerBildschirm.jsx";
it("das Wartebild bekommt die Eigenschaften des Teils", () => {
  const F = faul(() => new Promise(() => {}), { warte: (p) => <b>{p.mehr}</b> });
  expect(renderToString(<F mehr="Musterzeile" />)).toContain("Musterzeile");
});
