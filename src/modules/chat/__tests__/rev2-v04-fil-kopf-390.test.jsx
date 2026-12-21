// rev-chat-1111 · V-04 (vidéo MA 390×844, relayée par M1.r17b, 11.11.2026) — en-tête d'un fil d'Abteilung :
// titre coupé, sous-titre sur 5 lignes. Part chat : ① le sous-titre tient en 2 lignes au plus, et son texte entier
// reste lisible au survol et pour un lecteur d'écran ; ② « ‹ Zurück » garde son nom accessible, et le mot est dans
// un span (`cfh-zurueck-t`) que la feuille de A peut masquer sous 480 px (FAUTE envoyée à A : styles.js).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
const montagIn = (tage) => {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + tage);
  const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d;
};
const MONTAG = montagIn(14);

// Zwei Kästen DERSELBEN Baustelle (n°485 → ein Faden, Block 0).
// Bernd steht im ersten Kasten (Mo), Anna NUR im zweiten (Mi + Do).
const kasten = (uhrzeit, wer, tage) => ({
  titles: ["BS-R33 Brücke Nord"], addr: "BS-R33 Brücke Nord",
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { uhrzeit, kunde: "K" } : {})),
  pers: [{ perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: wer, funktion: "Monteur" } : {})) }],
});
const WOCHE = { tag: wochenTag(MONTAG), monday: MONTAG,
  blocks: [kasten("07:00-16:00", "Bernd Kraus", [0]), kasten("08:00-17:00", "Anna Weber", [2, 3])] };
const DATA = { weeks: [WOCHE], stammdaten: { mitarbeiter: [
  { id: "ma-anna", name: "Anna Weber" }, { id: "ma-bernd", name: "Bernd Kraus" }] } };

const KONV = { list: [], laedt: false, fehler: null, refresh: () => {},
  senden: async () => ({}), alsGelesen: async () => {}, bearbeiten: async () => ({}),
  zuruecknehmen: async () => ({}), alsUngelesen: async () => ({}) };

vi.mock("../hooks.js", async () => {
  const echt = await vi.importActual("../logic.js");
  return {
    useKonversation: () => KONV,
    useSchichtUnread: () => ({}),
    useMeineAbteilungsFaeden: () => [],
    useAbteilungPosteingang: () => [],
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (data, name) => echt.maSchichten(data, name),
    chatBilanz: echt.chatBilanz,
  };
});
vi.mock("../repository.js", () => ({
  chatRepository: { alsGelesen: async () => {} },
  chatBackend: () => "kv",
}));

const { ChatFil } = await import("../components/MaChatSchichten.jsx");


describe("V-04 · en-tête du fil à 390 px", () => {
  const abteilung = { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" };
  const html = renderToStaticMarkup(<ChatFil aktiv={{ art: "abteilung", konvId: "a_lohn_anna-weber", abteilung, archiviert: false }}
    data={DATA} name="Anna Weber" michId="ma-anna" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} />);
  it("① sous-titre : 2 lignes au plus, texte entier en title", () => {
    const m = html.match(/<span class="fns"([^>]*)>([^<]*)<\/span>/);
    expect(m).not.toBe(null);
    expect(m[1]).toContain("-webkit-line-clamp:2");
    expect(m[1]).toContain('title="' + m[2] + '"');
  });
  it("② Zurück : nom accessible, mot dans un span masquable", () => {
    expect(html).toMatch(/<button class="linkbtn cfh-zurueck"[^>]*aria-label="Zurück"[^>]*>‹ <span class="cfh-zurueck-t">Zurück<\/span><\/button>/);
  });
});
