// ============================================================
//  R33 · Etappe 2 — DER ANHANG IM BÜRO ÖFFNET SICH.
//
//  Ein Mitarbeiter schickt seiner Abteilung (Lohnbuchhaltung) ein Foto. Im
//  Büro (Posteingang → DispoFaden) stand nur « 📎 IMG_0412.jpg » als Text —
//  kein Knopf, keine Vorschau: das Foto war für das Büro nicht zu sehen.
//  Beim Mitarbeiter (MaChatSchichten) öffnet dieselbe Bulle das Bild über
//  ChatAnhang → DateiVorschau. Jetzt nutzt der DispoFaden denselben Anhang.
//
//  Der Rendu ist statisch (react-dom/server, kein jsdom im Repo): der Effekt,
//  der die Datei lädt, läuft nicht. Darum steht ChatAnhang hier als
//  erkennbarer Knopf — gemessen wird, dass der DispoFaden die Bulle an den
//  öffnenden Anhang übergibt (dateiId + Name), statt nur den Namen zu drucken.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const KONV = { list: [], laedt: false, fehler: null, refresh: () => {},
  senden: async () => ({}), alsGelesen: async () => {}, bearbeiten: async () => ({}),
  zuruecknehmen: async () => ({}), alsUngelesen: async () => ({}) };

vi.mock("../hooks.js", () => ({
  useKonversation: () => KONV,
  useSchichtUnread: () => ({}),
  useMeineAbteilungsFaeden: () => [],
  useAbteilungPosteingang: () => [],
}));
vi.mock("../repository.js", () => ({
  chatRepository: { alsGelesen: async () => {} },
  chatBackend: () => "kv",
}));
vi.mock("../components/ChatAnhang.jsx", () => ({
  default: ({ dateiId, name }) => (
    <button type="button" className="chat-anhang" data-test-datei={dateiId}>📎 {name}</button>),
}));

const { DispoFaden } = await import("../components/DispoChatFaeden.jsx");

const FADEN = { id: "a_lohn_anna-weber", baustelle: "💶 Lohnbuchhaltung · Anna Weber",
  team: [{ name: "Anna Weber" }], archiviert: false, abteilungId: "lohn" };
const render = () => renderToStaticMarkup(<DispoFaden faden={FADEN} data={{ weeks: [] }}
  me={{ id: "d:lohn@x", name: "Lena Lohn" }} tt={(s) => s}
  drole="lohn" schreibRechte={null} nurLesen={false} onZurueck={() => {}} />);

describe("R33 · DispoFaden — Anhang öffnen wie beim Mitarbeiter", () => {
  it("ein Foto des Mitarbeiters ist im Büro ein öffnender Anhang, nicht nur Text", () => {
    KONV.list = [{ id: "m1", vonId: "ma-anna", vonName: "Anna Weber", text: "",
      dateiId: "f-123", dateiName: "IMG_0412.jpg", ts: "2026-10-27T08:00:00.000Z" }];
    const html = render();
    expect(html).toContain('data-test-datei="f-123"');
    expect(html).toMatch(/<button[^>]*class="chat-anhang"[^>]*>📎 IMG_0412\.jpg<\/button>/);
  });

  it("eine alte Nachricht ohne dateiId zeigt weiterhin den Namen", () => {
    KONV.list = [{ id: "m2", vonId: "ma-anna", vonName: "Anna Weber", text: "siehe Anhang",
      dateiName: "alt.pdf", ts: "2026-10-27T08:00:00.000Z" }];
    const html = render();
    expect(html).toContain("📎 alt.pdf");
    expect(html).not.toContain("data-test-datei");
  });
});
