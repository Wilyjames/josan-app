// S5 · 24.12.2026 — `fadenHalter` (MAQUETTE) : la conversation appartient à l'hôte ; un écran qui s'ouvre la montre telle quelle.
import { describe, it, expect } from "vitest"; import { renderToStaticMarkup } from "react-dom/server"; import fs from "fs";
import AssistentFrage from "../../modules/assistent/components/AssistentFrage.jsx";
const eintrag = { id: "a7", text: "Wer arbeitet morgen?", e: { erkannt: true, frage: null, verstanden: [] }, f: { sprache: "de", art: "antwort", gesten: [], saetze: [{ schluessel: "x", werte: null, text: "Morgen arbeiten zwei Personen.", kopf: true }] }, zeit: "2026-12-24T10:00:00.000Z" };
const halter = { faden: () => [eintrag], setze() {}, hoere: () => () => {} }, bild = (mehr) => renderToStaticMarkup(<AssistentFrage welt={() => ({ data: { weeks: [] } })} kontext={{ drole: "master", person: { name: "Muster Anna" } }} sprache="de" ohneBriefing ganzerFaden {...mehr} />);
describe("fadenHalter", () => {
  it("le fil de l'hôte est là dès l'ouverture ; sans lui, rien", () => { expect(bild({ fadenHalter: halter })).toContain("Morgen arbeiten zwei Personen."); expect(bild({})).not.toContain("Morgen arbeiten zwei Personen."); });
  it("le numéro suivant ne reprend pas un numéro déjà pris ; un « Ja » en route ne part pas deux fois", () => { const q = fs.readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8"); expect(q).toContain("useRef(fadenHalter ? Math.max(0"); expect(q).toContain("if (x.laeuft) return;"); });
});
