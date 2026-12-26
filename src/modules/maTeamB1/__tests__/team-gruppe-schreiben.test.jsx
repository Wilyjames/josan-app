// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ B2 (A 00:35Z) : écrire dans un groupe Allgemein/Projekt était perdu
// (maTeamB2/TeamGruppe.jsx : champ et bouton « disabled » codés en dur).
//  ① sendenGeste = l'appel de l'ancien TeamGruppen.GruppeFenster.senden : server.senden(id, entwurfId, texte, false), puis relecture ;
//  ② refus : Nur-Ansicht, monde palette, Unterweisung, texte vide (aucun appel serveur) ;
//  ③ TeamGruppe : saisie ouverte quand le geste est branché, fermée en Nur-Ansicht ; l'Unterweisung reste en lecture seule.
//  Sonde réelle : src/modules/maTeamB1/werkzeug/gruppe-schreiben.cjs (milan, Projekt Brückensanierung Nord) → message dans le fil, champ vidé.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { sendenGeste } from "../../maTeamB2/useMaGruppe.js";
import TeamGruppe from "../../maTeamB2/TeamGruppe.jsx";

const G = { id: "g1", typ: "projekt" };
const srv = () => ({ senden: vi.fn(async () => ({})), lesen: vi.fn(async () => ({ id: "g1", relu: true })) });
const A = { id: "g1", name: "Projekt", untertitel: "3 Mitglieder", nachrichten: [], schreiben: true, mitglieder: [], verlassen: { aktiv: true } };

describe("Team · écrire dans un groupe (B2)", () => {
  it("① même appel que l'ancien écran, puis relecture", async () => {
    const s = srv();
    const r = await sendenGeste({ server: s, gruppe: G, entwurfId: "g_x", text: "  Hallo  ", palette: false });
    expect(s.senden).toHaveBeenCalledWith("g1", "g_x", "Hallo", false);
    expect(r).toEqual({ ok: true, gruppe: { id: "g1", relu: true } });
    const alt = readFileSync(new URL("../../chat/components/TeamGruppen.jsx", import.meta.url), "utf8");
    expect(alt).toMatch(/await server\.senden\(id, entwurf\.current, t, mitBest && darfBestaetigungVerlangen\(g\)\);/);
  });
  it("② refus sans appel serveur", async () => {
    for (const p of [{ nurLesen: true }, { palette: true }, { gruppe: { id: "g1", typ: "unterweisung" } }, { text: "   " }, { entwurfId: "" }]) {
      const s = srv();
      const r = await sendenGeste({ server: s, gruppe: G, entwurfId: "g_x", text: "Hallo", palette: false, ...p });
      expect(r.ok).toBe(false); expect(s.senden).not.toHaveBeenCalled();
    }
  });
  it("③ saisie ouverte avec le geste, fermée en Nur-Ansicht ; Unterweisung en lecture", () => {
    const offen = renderToStaticMarkup(<TeamGruppe ansicht={A} text="Hi" onText={() => {}} onSenden={() => {}} />);
    expect(offen).toMatch(/data-anker="team.ma.gruppe.schreiben"><textarea rows="1" aria-label="Nachricht" placeholder="Nachricht" class="mx-nfeld">Hi<\/textarea>/);
    expect(offen).toMatch(/data-a="w-gsend">/);
    expect(offen).not.toMatch(/data-a="w-gsend" disabled/);
    expect(renderToStaticMarkup(<TeamGruppe ansicht={A} nurLesen text="Hi" onSenden={() => {}} />)).toMatch(/placeholder="Nachricht" disabled="" class="mx-nfeld">Hi/);
    expect(renderToStaticMarkup(<TeamGruppe ansicht={{ ...A, schreiben: false, typ: "unterweisung" }} onSenden={() => {}} />)).not.toContain("team.ma.gruppe.schreiben");
  });
});
