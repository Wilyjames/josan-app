// 08.11.2026 · LAUF 4 · B1-r6 — M27 (segment « Mitteilungen » branché) et M28 (« Archiviert » mène à une vraie liste filtrée).
//  Modèle et vue ; le CLIC sur la vraie app (le DOM change, mutant ROUGE) : werkzeug/klick-team.cjs.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamChats from "../TeamChats.jsx";
import { mitteilungsZeilen } from "../chatsZeilen.js";

const Z = [
  { id: "a", art: "bau", konvId: "a", titel: "BS-014 Nordring", zeit: "06:58", vorschau: "x", ungelesen: 1, archiviert: false },
  { id: "b", art: "bau", konvId: "b", titel: "BS-003 Westkreuz", zeit: "Mo.", vorschau: "y", ungelesen: 0, archiviert: true },
  { id: "c", art: "bau", konvId: "c", titel: "BS-007 Lindenhof", zeit: "Mo.", vorschau: "z", ungelesen: 0, archiviert: true }];
const JETZT = new Date("2026-11-09T05:30:00Z");

describe("Team MA · Mitteilungen et Archiviert", () => {
  it("M27 modèle : les cloches du MA deviennent des lignes (titre, texte, mot du temps, non lu)", () => {
    const m = mitteilungsZeilen([{ id: "n1", titel: "Neu", text: "T", erstellt_am: "2026-11-09T05:00:00Z", gelesen_am: null }, { id: "n2", titel: "Alt", text: "U", erstellt_am: "2026-11-02T09:00:00Z", gelesen_am: "2026-11-02T10:00:00Z" }, null], JETZT);
    expect(m.map((x) => [x.titel, x.vorschau, x.ungelesen])).toEqual([["Neu", "T", true], ["Alt", "U", false]]);
    expect(m[1].zeit).toBe("Montag");
    expect(mitteilungsZeilen(undefined, JETZT)).toEqual([]);
  });
  it("M27 vue : le segment est actif et SES lignes remplacent la liste (pas de héros, pas de chat)", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} tab="bell" mitteilungen={mitteilungsZeilen([{ id: "n1", titel: "Neu", text: "T", gelesen_am: null }], JETZT)} zahlen={{ mitteilungen: 20 }} />);
    expect(h).toMatch(/data-v="bell" aria-pressed="true"/);
    expect(h).toMatch(/data-v="list" aria-pressed="false"/);
    expect(h).toContain("ma-team-b1.mitteilung");
    expect(h).not.toContain("BS-014 Nordring");
  });
  it("M27 vue : sans Mitteilung, un état vide dit la vérité", () => {
    expect(renderToStaticMarkup(<TeamChats zeilen={Z} tab="bell" />)).toContain("Keine Mitteilungen");
  });
  it("M28 vue : « Archiviert » → exactement les chats archivés, une ligne de retour, pas de héros", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} tab="archive" zahlen={{ archiviert: 2 }} held={{ konvId: "a", titel: "BS-014 Nordring", zeit: "07:00" }} />);
    expect(h).toContain("BS-003 Westkreuz"); expect(h).toContain("BS-007 Lindenhof");
    expect(h).not.toContain("mx-hero");
    expect(h).toContain("ma-team-b1.archiv-zurueck");
    expect((h.match(/class="mx-trow[ "]/g) || []).length).toBe(3);   // 2 chats + la ligne de retour
  });
  it("M28 vue : la liste normale garde la ligne « Archiviert » et cache les archivés", () => {
    const h = renderToStaticMarkup(<TeamChats zeilen={Z} zahlen={{ archiviert: 2 }} />);
    expect(h).toContain('data-v="archive"'); expect(h).not.toContain("BS-003 Westkreuz");
  });
});
