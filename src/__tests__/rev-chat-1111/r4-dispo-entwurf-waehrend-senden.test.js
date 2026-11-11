// rev-chat-1111 · R4 — fil Dispo : pendant que l'envoi vole, le bureau tape la phrase suivante ; à la
// réponse, `setTxt("")` effaçait AUSSI ce qui venait d'être tapé (le côté Mitarbeiter est corrigé depuis
// le 13.09, brouillonNachSenden). Désormais seul le texte envoyé est vidé.
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, alleKnoten, mitAnker } from "../mod-chat-1111/_mini.js";

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("../../modules/chat/hooks.js"); vi.doUnmock("../../modules/chat/repository.js"); vi.doUnmock("../../modules/chat/useReaktionen.js"); });

describe("R4 · le brouillon tapé pendant l'envoi reste", () => {
  it("« Treffpunkt 6 Uhr » part ; « Und Helm » tapé entre-temps reste dans le champ", async () => {
    vi.resetModules();
    const mini = miniReact();
    vi.doMock("react", async (orig) => ({ ...(await orig()), ...mini.hooks }));
    let fertig; const flug = new Promise((ok) => { fertig = ok; });
    vi.doMock("../../modules/chat/repository.js", async (orig) => ({ ...(await orig()), chatRepository: { dispoSenden: vi.fn(() => flug), alsGelesen: vi.fn(async () => null) } }));
    vi.doMock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useKonversation: () => ({ list: [], refresh: vi.fn() }), eigeneZeigen: vi.fn() }));
    vi.doMock("../../modules/chat/useReaktionen.js", async (orig) => ({ ...(await orig()), useReaktionen: () => ({}) }));
    const { DispoFaden } = await import("../../modules/chat/components/DispoChatFaeden.jsx");
    const props = { faden: { id: "b_w45_b0", baustelle: "Bahnhof Ost", team: [], archiviert: false }, data: { weeks: [] }, me: { id: "u1", name: "Eva Einsatz" },
      tt: (s) => s, toast: vi.fn(), drole: "master", schreibRechte: null, nurLesen: false, onZurueck: () => {} };
    const rendern = () => { mini.start(); return DispoFaden(props); };
    const feld = () => alleKnoten(rendern()).find((k) => k && k.type === "textarea");
    feld().props.onChange({ target: { value: "Treffpunkt 6 Uhr" } });
    const senden = mitAnker(rendern(), "einsatzleiter-msgs-envoyer").props.onClick();
    feld().props.onChange({ target: { value: "Und Helm" } });          // tapé pendant le vol
    fertig({ msg: { id: "n1", text: "Treffpunkt 6 Uhr" } });
    await senden;
    expect(feld().props.value).toBe("Und Helm");
    expect(props.toast).not.toHaveBeenCalled();
  });
});

describe("R4 · témoin : sans frappe pendant le vol, le champ se vide", () => {
  it("le texte envoyé disparaît du champ", async () => {
    vi.resetModules();
    const mini = miniReact();
    vi.doMock("react", async (orig) => ({ ...(await orig()), ...mini.hooks }));
    vi.doMock("../../modules/chat/repository.js", async (orig) => ({ ...(await orig()), chatRepository: { dispoSenden: vi.fn(async () => ({ msg: { id: "n2" } })), alsGelesen: vi.fn(async () => null) } }));
    vi.doMock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useKonversation: () => ({ list: [], refresh: vi.fn() }), eigeneZeigen: vi.fn() }));
    vi.doMock("../../modules/chat/useReaktionen.js", async (orig) => ({ ...(await orig()), useReaktionen: () => ({}) }));
    const { DispoFaden } = await import("../../modules/chat/components/DispoChatFaeden.jsx");
    const props = { faden: { id: "b_w45_b0", baustelle: "Bahnhof Ost", team: [], archiviert: false }, data: { weeks: [] }, me: { id: "u1", name: "Eva Einsatz" },
      tt: (s) => s, toast: vi.fn(), drole: "master", schreibRechte: null, nurLesen: false, onZurueck: () => {} };
    const rendern = () => { mini.start(); return DispoFaden(props); };
    const feld = () => alleKnoten(rendern()).find((k) => k && k.type === "textarea");
    feld().props.onChange({ target: { value: "Hallo" } });
    await mitAnker(rendern(), "einsatzleiter-msgs-envoyer").props.onClick();
    expect(feld().props.value).toBe("");
  });
});
