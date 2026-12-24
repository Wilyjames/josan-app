// 24.12.2026 — un LN que le client vient de signer : il se voit sans déplier, et « Annehmen », la prochaine étape nommée, n'est pas derrière « … ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LnProjektTafel from "../components/LnProjektTafel.jsx";
import { aktZeile } from "../postfachKarte.jsx";

const d = (id, x) => ({ id, lnProjekt: "p0", baustelle: "Baustelle", baustelleKey: "w|0", zeitraum: { von: "2026-12-21", bis: "2026-12-25" }, ...x });
const D = [d("akz", { zustand: "gesendet", kontrolle: { stand: "angenommen" } }), d("sig", { zustand: "unterschrieben" }), d("vor", { zustand: "zu ergänzen", offenePflicht: ["x"] })];
const P = [{ id: "p0", titel: "Projekt Eins", pnr: "G000", ln_modus: "infrago_buero" }];
const reihen = (h) => [...h.matchAll(/data-dossier="([^"]+)"/g)].map((m) => m[1]);

describe("Annehmen sichtbar", () => {
  it("l'onglet des projets : préparés, puis signés à vérifier, puis le reste replié ; chacun une seule fois", () => {
    const h = renderToStaticMarkup(<LnProjektTafel dossiers={D} bueroProjekte={P} vorbereitetZuerst />);
    expect(reihen(h)).toEqual(["vor", "sig", "akz"]);
    expect(h.split("ln-projekt-uebrige")[0]).toContain('data-dossier="sig"');
    expect(h).toContain("Unterschrieben · zu prüfen");
  });
  it("sans LN signé : pas de partie vide ; Archiv › Postfach › Projekte ne change pas", () => {
    expect(renderToStaticMarkup(<LnProjektTafel dossiers={[D[0], D[2]]} bueroProjekte={P} vorbereitetZuerst />)).not.toContain("ln-projekt-zu-pruefen");
    expect(renderToStaticMarkup(<LnProjektTafel dossiers={D} bueroProjekte={P} />)).not.toContain("ln-projekt-zu-pruefen");
  });
  const zeile = (zu) => renderToStaticMarkup(aktZeile(<>
    <button data-anker="ln-postfach.oeffnen">Öffnen</button><button data-anker="ln-postfach.zuordnen">Zuordnen</button>
    <button data-anker="ln-postfach.annehmen" disabled={zu} title="Motif">Annehmen</button><button data-anker="ln-postfach.korrektur">Korrektur</button></>));
  it("Annehmen possible : visible, une fois ; pas possible : derrière « … », avec son motif", () => {
    const [vorne, hinten] = zeile(false).split("<details"); expect(vorne).toContain("Annehmen"); expect(hinten).not.toContain("Annehmen"); expect(hinten).toContain("Korrektur");
    const [v2, h2] = zeile(true).split("<details"); expect(v2).not.toContain("Annehmen"); expect(h2).toContain('title="Motif"');
  });
});
