// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ B1 (A 00:35Z) : « Privat schreiben » était perdu (TeamMaB1 onDirekt={() => {}}).
//  ① le fil Baustelle montre les collègues en pastilles (data-a="w-direkt") ; absentes en Nur-Ansicht, sur un fil archivé, sans équipe ;
//  ② Team appelle chatRepository.direktOeffnen avec les MÊMES arguments que l'ancien MaChatSchichten.oeffneDirekt, et ouvre un fil « direkt » ;
//     TeamFil ET ChatFil (« Alle Funktionen ») reçoivent oeffneDirekt — plus de onDirekt vide ;
//  ③ la ligne Baustelle porte l'équipe (chatsZeilen team) que le fil reçoit.
//  Sonde réelle (dev local, enno) : src/modules/maTeamB1/werkzeug/privat-schreiben.cjs → pills ["Arvid"], en-tête « Arvid Brachfeld · Privat · Kaiserslautern Hbf », envoi visible.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";

vi.mock("../../chat/hooks.js", () => ({ useKonversation: () => ({ list: [], senden: async () => ({}) }) }));
vi.mock("../../chat/useReaktionen.js", () => ({ useReaktionen: () => ({ gesten: () => ({}) }) }));
const { default: TeamFil } = await import("../TeamFil.jsx");
const { chatsZeilen } = await import("../chatsZeilen.js");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const AKTIV = { art: "gruppe", konvId: "k1", schicht: { id: "k-bs014", baustelle: "BS-014 Nordring", team: ["Arvid Brachfeld", "Kai Roth"] } };

describe("Team · Privat schreiben (B1)", () => {
  it("① pastilles des collègues dans le fil Baustelle, seulement quand on peut écrire", () => {
    const h = renderToStaticMarkup(<TeamFil aktiv={AKTIV} name="Ich" michId="ma-13" onDirekt={() => {}} />);
    expect(h).toContain('data-anker="ma-team-b1.kollegen"');
    expect(h).toMatch(/data-a="w-direkt" data-v="Arvid Brachfeld"[^>]*>.*Arvid<\/button>/);
    expect(h).toMatch(/data-v="Kai Roth"/);
    for (const p of [{ nurLesen: true }, { aktiv: { ...AKTIV, archiviert: true } }, { aktiv: { ...AKTIV, schicht: { ...AKTIV.schicht, team: [] } } }, { onDirekt: null }])
      expect(renderToStaticMarkup(<TeamFil aktiv={AKTIV} name="Ich" michId="ma-13" onDirekt={() => {}} {...p} />)).not.toContain("ma-team-b1.kollegen");
  });
  it("① un fil direkt porte le nom du collègue et « Privat · Baustelle »", () => {
    const h = renderToStaticMarkup(<TeamFil aktiv={{ art: "direkt", konvId: "d1", schicht: AKTIV.schicht, partner: { name: "Arvid Brachfeld" } }} name="Ich" michId="ma-13" />);
    expect(h).toContain("<b>Arvid Brachfeld</b><small>Privat · BS-014 Nordring</small>");
    expect(h).not.toContain("ma-team-b1.kollegen");
  });
  it("② même appel serveur que l'ancien écran ; plus de onDirekt vide", () => {
    const team = lies("../TeamMaB1.jsx"), alt = lies("../../chat/components/MaChatSchichten.jsx");
    const ruf = /chatRepository\.direktOeffnen\(\{\s*schichtId: (\w+)\.id, michName: name,\s*partnerName,\s*partnerProfilId: partner\.id,?\s*\}\)/;
    expect(alt).toMatch(ruf); expect(team).toMatch(ruf);
    expect(team).toMatch(/const partner = partnerAus\(data, partnerName\);/);
    expect(team).toMatch(/setAktiv\(\{ art: "direkt", konvId, schicht, partner,/);
    expect(team).not.toContain("onDirekt={() => {}}");
    expect((team.match(/onDirekt=\{oeffneDirekt\}/g) || []).length).toBe(2);   // TeamFil et ChatFil
  });
  it("③ la ligne Baustelle porte l'équipe", () => {
    const z = chatsZeilen({ baustellen: [{ id: "k-bs014", baustelle: "BS-014", teamOhneMich: [{ name: "Arvid Brachfeld" }, null, { name: "" }] }] });
    expect(z[0].team).toEqual(["Arvid Brachfeld"]);
  });
});
