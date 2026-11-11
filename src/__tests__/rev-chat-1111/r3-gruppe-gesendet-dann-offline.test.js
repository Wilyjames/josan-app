// rev-chat-1111 · R3 — un message de groupe PART, puis la relecture du fil échoue (réseau) : l'écran
// disait l'échec (toast rouge) et FERMAIT le fil — l'homme croyait son message perdu et le renvoyait.
// Désormais : le fil reste, aucun faux échec ; seul un refus de droit (42501) ferme encore le fil.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker, alleKnoten } from "../mod-chat-1111/_mini.js";

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); });
const G = { id: "g1", name: "Halle 3", typ: "allgemein", bild: null, verwalter: false, mitglieder: [{ id: "m1", name: "Eva" }], nachrichten: [] };

async function fenster(server) {
  vi.resetModules();
  const mini = miniReact(); reactErsetzen(mini);
  const { default: TeamGruppen } = await import("../../modules/chat/components/TeamGruppen.jsx");
  const stand = { darf_anlegen: false, gruppen: [{ id: "g1", name: "Halle 3", typ: "allgemein", bild: null, mitglieder: 1, offen: 0 }] };
  mini.start(); mitAnker(TeamGruppen({ server, anfang: stand }), "team.gruppe").props.onClick();
  mini.start(); const el = alleKnoten(TeamGruppen({ server, anfang: stand })).find((k) => k && k.type && k.type.name === "GruppeFenster");
  const toast = vi.fn(), onZu = vi.fn();
  mini.lager.st = [G]; mini.lager.ref = []; mini.lager.memo = [];   // le fil déjà lu (g), état propre
  const rendern = () => { mini.start(); return el.type({ ...el.props, toast, onZu, tt: (s) => s }); };
  return { rendern, toast, onZu };
}

describe("R3 · Gruppe : gesendet, dann fällt das Neuladen aus", () => {
  it("réseau : pas de faux échec, le fil reste ouvert", async () => {
    const server = { senden: vi.fn(async () => null), lesen: vi.fn(async () => { throw new Error("Failed to fetch"); }) };
    const { rendern, toast, onZu } = await fenster(server);
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Bin da" } });
    await mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    expect(server.senden).toHaveBeenCalledTimes(1);
    expect(toast).not.toHaveBeenCalled();
    expect(onZu).not.toHaveBeenCalled();
    expect(mitAnker(rendern(), "team.gruppe.text").props.value).toBe("");
  });
  it("plus le droit (42501) : le fil se ferme et le dit, comme avant", async () => {
    const server = { senden: vi.fn(async () => null), lesen: vi.fn(async () => { throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); }) };
    const { rendern, toast, onZu } = await fenster(server);
    mitAnker(rendern(), "team.gruppe.text").props.onChange({ target: { value: "Bin da" } });
    await mitAnker(rendern(), "team.gruppe.senden").props.onClick();
    expect(toast).toHaveBeenCalled();
    expect(onZu).toHaveBeenCalled();
  });
});
