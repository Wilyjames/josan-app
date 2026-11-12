// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ B3 (A 00:35Z) : « Mein Status » (ancien MaChatSchichten.jsx:248, ChatStatus.MeinStatus →
// statusRepository.setzen) était absent de Team. Décision (ordre de le propriétaire : on tranche) : en tête de « Für dich », le coin du MA.
//  ① Für dich rend le statut en tête ; ② TeamMaB1 lui passe le MeinStatus de l'ancien écran (même composant → même RPC) ;
//  ③ MeinStatus garde ses gardes : Nur-Ansicht → rien ; sans compte MA (RPC muette, dev local) → rien (comme avant).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import TeamFuerDich from "../TeamFuerDich.jsx";
import MeinStatus from "../../chat/components/ChatStatus.jsx";

const D = { n: 0, ts1: [], tausch: [], gruppen: [] };

describe("Team · Mein Status (B3)", () => {
  it("① en tête de Für dich, avant « Alles erledigt »", () => {
    const h = renderToStaticMarkup(<TeamFuerDich daten={D} status={<MeinStatus anfang={{ emoji: "🚧", text: "Auf der Baustelle" }} />} />);
    expect(h).toMatch(/data-anker="ma-team-b1.status"><section class="cst-karte" aria-label="Mein Status" data-anker="ma-chat.status">/);
    expect(h.indexOf("ma-team-b1.status")).toBeLessThan(h.indexOf("Alles erledigt"));
    expect(h).toContain("Auf der Baustelle");
    expect(h).toContain('data-anker="ma-chat.status.aendern"');
  });
  it("② TeamMaB1 passe le MeinStatus de l'ancien écran (même composant, même statusRepository)", () => {
    const src = readFileSync(new URL("../TeamMaB1.jsx", import.meta.url), "utf8");
    expect(src).toContain('import MeinStatus from "../chat/components/ChatStatus.jsx";');
    expect(src).toContain("status={<MeinStatus tt={tt} nurLesen={nurLesen} />}");
    const alt = readFileSync(new URL("../../chat/components/ChatStatus.jsx", import.meta.url), "utf8");
    expect(alt).toMatch(/await repo\.setzen\(/);
  });
  it("③ Nur-Ansicht : rien", () => {
    expect(renderToStaticMarkup(<TeamFuerDich daten={D} status={<MeinStatus anfang={{ emoji: "🚧", text: "x" }} nurLesen />} />)).not.toContain("cst-karte");
  });
});
