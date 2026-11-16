// ============================================================
//  11.11.2026 · audit du domaine chat · K4 — CORRIGER, RETIRER, « UNGELESEN » :
//  L'ÉCHEC NE SE DISAIT PAS.
//
//  Dans le fil du Mitarbeiter, trois gestes attendaient le repository sans
//  filet : « Speichern » d'une correction, le 🗑 d'une bulle, et « ↩ gelesen ».
//  Quand l'écriture tombait (réseau, collision), la promesse partait sans
//  `catch` : rien à l'écran, l'homme croyait son message corrigé ou retiré
//  alors qu'il était resté tel quel chez tous les autres. L'envoi, lui, disait
//  déjà son échec (Audit 2 · F3) : ces trois gestes le disent maintenant aussi,
//  et la correction en cours reste dans son champ.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, mitAnker, alleKnoten } from "./_mini.js";

const SATZ = "Das hat nicht geklappt — bitte erneut versuchen.";
const offline = () => Promise.reject(new Error("Failed to fetch"));
const meldungen = (baum) => alleKnoten(baum).filter((k) => k && k.props && k.props.role === "alert").map((k) => [k.props.children].flat(9).join(""));

afterEach(() => { vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("../../modules/chat/hooks.js"); vi.doUnmock("../../lib/frage.js"); });

async function faden(konvTeil) {
  vi.resetModules();
  const mini = miniReact();
  reactErsetzen(mini);
  const konv = {
    list: [{ id: "m1", text: "Bin um 6 da", vonId: "ma-1", vonName: "Jonas Probe", ts: new Date().toISOString(), gelesenVon: [] }],
    senden: vi.fn(), refresh: vi.fn(), alsGelesen: vi.fn(async () => {}),
    bearbeiten: vi.fn(async () => ({ msg: {} })), zuruecknehmen: vi.fn(async () => ({ msg: {} })), alsUngelesen: vi.fn(async () => ({ entfernt: 1 })),
    ...konvTeil,
  };
  vi.doMock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useKonversation: () => konv }));
  vi.doMock("../../lib/frage.js", () => ({ frage: async () => ({ ok: true, text: "Tippfehler" }) }));
  const { ChatFil } = await import("../../modules/chat/components/MaChatSchichten.jsx");
  const props = { aktiv: { art: "abteilung", konvId: "a_lohn_jonas-probe", abteilung: { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" }, archiviert: false },
    data: { stammdaten: { mitarbeiter: [] } }, name: "Jonas Probe", michId: "ma-1", tt: (s) => s, onZurueck: () => {}, onDirekt: () => {} };
  const rendern = () => { mini.start(); return ChatFil(props); };
  return { rendern, konv };
}

describe("K4 · der Fehlschlag wird gesagt", () => {
  it("Korrektur speichern fällt aus → Satz am Bildschirm, der Entwurf bleibt im Feld", async () => {
    const { rendern, konv } = await faden({ bearbeiten: vi.fn(offline) });
    mitAnker(rendern(), "ma-chat.nachricht-bearbeiten.m1").props.onClick();
    mitAnker(rendern(), "ma-chat.nachricht-text.m1").props.onChange({ target: { value: "Bin um 7 da" } });
    await expect(mitAnker(rendern(), "ma-chat.nachricht-speichern.m1").props.onClick()).resolves.toBeUndefined();
    expect(konv.bearbeiten).toHaveBeenCalledWith("m1", "Bin um 7 da", { nurLesen: false });
    const baum = rendern();
    expect(meldungen(baum)).toContain(SATZ);
    expect(mitAnker(baum, "ma-chat.nachricht-text.m1").props.value, "die Eingabe ist verloren").toBe("Bin um 7 da");
  });

  it("Korrektur gelingt → Feld zu, keine Meldung", async () => {
    const { rendern } = await faden({});
    mitAnker(rendern(), "ma-chat.nachricht-bearbeiten.m1").props.onClick();
    await mitAnker(rendern(), "ma-chat.nachricht-speichern.m1").props.onClick();
    const baum = rendern();
    expect(mitAnker(baum, "ma-chat.nachricht-text.m1")).toBe(null);
    expect(meldungen(baum)).toEqual([]);
  });

  it("Zurückziehen fällt aus → Satz am Bildschirm", async () => {
    const { rendern, konv } = await faden({ zuruecknehmen: vi.fn(offline) });
    await expect(mitAnker(rendern(), "ma-chat.nachricht-zurueckziehen.m1").props.onClick()).resolves.toBeUndefined();
    expect(konv.zuruecknehmen).toHaveBeenCalledWith("m1", "Tippfehler", { nurLesen: false });
    expect(meldungen(rendern())).toContain(SATZ);
  });

  it("« ↩ gelesen » fällt aus → Satz am Bildschirm, keine verlorene Promise", async () => {
    const { rendern } = await faden({ alsUngelesen: vi.fn(offline) });
    await expect(mitAnker(rendern(), "ma-chat.lesung-zuruecknehmen").props.onClick()).resolves.toBeUndefined();
    expect(meldungen(rendern())).toContain(SATZ);
  });
});
