// rev-chat-1111 · D4 (suite de F20-H1) — la bande Gruppen : une relecture qui ÉCHOUE (rejet) garde la
// bande (règle de l'audit, mod-chat 3) ; mais un `null` RENDU par le serveur est une réponse (le compte
// n'a plus de Gruppen à lire) : il retire la bande, comme au premier montage — la règle de l'audit
// (`r || alt`) gardait une bande périmée.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker } from "../mod-chat-1111/_mini.js";

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); });
const stand = { darf_anlegen: false, gruppen: [{ id: "g1", name: "Unterweisung Halle 3", typ: "unterweisung", bild: null, mitglieder: 4, offen: 0 }] };

async function band(server) {
  vi.resetModules();
  const mini = miniReact(); reactErsetzen(mini);
  const { default: TeamGruppen } = await import("../../modules/chat/components/TeamGruppen.jsx");
  return () => { mini.start(); return TeamGruppen({ server, anfang: stand }); };
}
async function schliessen(rendern, server) {
  mitAnker(rendern(), "team.gruppe").props.onClick();
  const baum = rendern();
  [baum.props.children].flat(9).find((k) => k && k.props && typeof k.props.onZu === "function").props.onZu();
  await vi.waitFor(() => expect(server.meine).toHaveBeenCalledTimes(1));
  await Promise.resolve(); await Promise.resolve();
}

describe("D4 · Gruppen-Band : panne ≠ réponse", () => {
  it("le serveur répond null → la bande disparaît", async () => {
    const server = { meine: vi.fn(async () => null) };
    const rendern = await band(server);
    await schliessen(rendern, server);
    expect(rendern()).toBe(null);
  });
  it("le réseau tombe → la bande reste (règle de l'audit, inchangée)", async () => {
    const server = { meine: vi.fn(async () => { throw new Error("offline"); }) };
    const rendern = await band(server);
    await schliessen(rendern, server);
    expect(rendern()).not.toBe(null);
  });
});
