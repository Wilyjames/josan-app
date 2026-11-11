// rev-chat-1111 · R1 — une Sprachnachricht : on tape ▶, on quitte le fil avant que le son soit chargé →
// le son démarrait QUAND MÊME, hors écran, sans bouton pour l'arrêter. Désormais : rien ne joue.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, mitAnker } from "../mod-chat-1111/_mini.js";

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); delete globalThis.Audio; });

async function blase(repo) {
  vi.resetModules();
  const mini = miniReact();
  const effekte = [];
  mini.hooks.useEffect = (f) => { effekte.push(f); };
  vi.doMock("react", async (orig) => ({ ...(await orig()), ...mini.hooks }));
  const { SpracheBlase } = await import("../../modules/chat/components/ChatSprache.jsx");
  const rendern = () => { mini.start(); effekte.length = 0; return SpracheBlase({ sprache: { id: "spr-1", dauerMs: 4000, welle: [10] }, repo }); };
  const baum = rendern();
  const aufraeumen = effekte.map((f) => f()).filter((x) => typeof x === "function");
  return { baum, aufraeumen };
}

describe("R1 · Sprachnachricht : pas de son après avoir quitté le fil", () => {
  it("quitté pendant le chargement → aucun Audio créé, rien ne joue", async () => {
    let geben; const url = new Promise((ok) => { geben = ok; });
    const gespielt = vi.fn();
    globalThis.Audio = vi.fn(function () { this.addEventListener = () => {}; this.play = async () => gespielt(); this.pause = () => {}; });
    const { baum, aufraeumen } = await blase({ url: () => url });
    const klick = mitAnker(baum, "ma-chat.sprache.blase").props.children[0].props.onClick();
    aufraeumen.forEach((f) => f());          // l'homme quitte le fil
    geben("blob:son");
    await klick;
    expect(globalThis.Audio).not.toHaveBeenCalled();
    expect(gespielt).not.toHaveBeenCalled();
  });
  it("témoin : resté sur le fil → le son joue", async () => {
    const gespielt = vi.fn();
    globalThis.Audio = vi.fn(function () { this.addEventListener = () => {}; this.play = async () => gespielt(); this.pause = () => {}; });
    const { baum } = await blase({ url: async () => "blob:son" });
    await mitAnker(baum, "ma-chat.sprache.blase").props.children[0].props.onClick();
    expect(gespielt).toHaveBeenCalledTimes(1);
  });
});
