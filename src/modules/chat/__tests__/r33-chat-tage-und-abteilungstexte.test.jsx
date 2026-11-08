// ============================================================
//  R33 · CHAT — zwei Fehler, die der Mitarbeiter am Telefon sieht.
//
//  ① DIE TAGE EINES ZUSAMMENGELEGTEN BAUSTELLEN-FADENS FEHLTEN.
//     Seit n°485 teilen sich zwei Kästen derselben Baustelle (gleicher Name,
//     verschiedene Uhrzeiten) EINEN Faden — er trägt den Block des kleinsten
//     Index. Die Karte las ihre Tage aber unter dem EIGENEN Block des
//     Einsatzes nach (`weekTag|block`), nicht unter dem des Fadens. Wer nur im
//     zweiten Kasten eingeplant war, sah eine Karte OHNE einen einzigen Tag;
//     wer in beiden stand, sah nur die Tage des ersten.
//
//  ② DER ABTEILUNGS-FADEN SPRACH WIE EIN BAUSTELLEN-CHAT.
//     Unter dem Kopf « nur sie und die Geschäftsführung lesen mit » stand
//     unten « Sichtbar für alle, die auf dieser Baustelle geplant sind » —
//     eine falsche Aussage darüber, WER die Nachricht liest. Dazu der
//     Platzhalter « Nachricht an dein Schicht-Team … » und der leere Faden
//     « … in diesem Baustellen-Team ». Dasselbe im Büro (Posteingang →
//     DispoFaden): « Sichtbar für alle, die auf dieser Baustelle geplant
//     sind » unter dem Brief EINES Mitarbeiters.
// ============================================================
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

const { default: MaChatSchichten, ChatFil } = await import("../components/MaChatSchichten.jsx");
const { DispoFaden } = await import("../components/DispoChatFaeden.jsx");
const { maBaustellen } = await import("../logic.js");

const chips = (html) => [...html.matchAll(/class="wchip"[^>]*>([^<]*)</g)].map((m) => m[1]);

describe("R33 · ① die Tage eines zusammengelegten Baustellen-Fadens", () => {
  it("Voraussetzung: Annas Faden ist der Faden des ERSTEN Kastens (n°485)", () => {
    const [f] = maBaustellen(DATA, "Anna Weber");
    expect(f.block).toBe(0);
    expect(f.blocks).toEqual([1]);
  });

  it("die Karte nennt Annas Tage, obwohl sie nur im zweiten Kasten steht", () => {
    const html = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Anna Weber" me={{ id: "ma-anna" }} />);
    const tage = chips(html);
    expect(tage.length, "die Karte zeigte keinen einzigen Tag").toBe(2);
    expect(tage[0]).toMatch(/^Mi/);
    expect(tage[1]).toMatch(/^Do/);
  });

  it("wer in beiden Kästen steht, sieht die Tage BEIDER Kästen", () => {
    const zwei = { ...DATA, weeks: [{ ...WOCHE, blocks: [kasten("07:00-16:00", "Anna Weber", [0]),
      kasten("08:00-17:00", "Anna Weber", [2])] }] };
    const html = renderToStaticMarkup(<MaChatSchichten data={zwei} name="Anna Weber" me={{ id: "ma-anna" }} />);
    expect(chips(html).map((t) => t.slice(0, 2))).toEqual(["Mo", "Mi"]);
  });
});

describe("R33 · ② der Abteilungs-Faden sagt, wer mitliest", () => {
  const abteilung = { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" };
  const html = () => renderToStaticMarkup(<ChatFil
    aktiv={{ art: "abteilung", konvId: "a_lohn_anna-weber", abteilung, archiviert: false }}
    data={DATA} name="Anna Weber" michId="ma-anna" tt={(s) => s}
    onZurueck={() => {}} onDirekt={() => {}} />);

  it("kein « Sichtbar für alle, die auf dieser Baustelle geplant sind » unter einem Brief an das Büro", () => {
    expect(html()).not.toContain("auf dieser Baustelle geplant");
    expect(html()).not.toContain("Schicht-Team");
    expect(html()).not.toContain("Baustellen-Team");
  });

  it("der Mitarbeiter liest, dass nur die Abteilung und die Geschäftsführung mitlesen", () => {
    expect(html()).toContain("nur sie und die Geschäftsführung lesen mit");
  });

  it("im Büro (Posteingang → DispoFaden) steht unter dem Brief kein Baustellen-Satz", () => {
    const h = renderToStaticMarkup(<DispoFaden
      faden={{ id: "a_lohn_anna-weber", baustelle: "💶 Lohnbuchhaltung · Anna Weber",
        team: [{ name: "Anna Weber" }], archiviert: false, abteilungId: "lohn" }}
      data={DATA} me={{ id: "d:lohn@x", name: "Lena Lohn" }} tt={(s) => s}
      drole="lohn" schreibRechte={null} nurLesen={false} onZurueck={() => {}} />);
    expect(h).not.toContain("auf dieser Baustelle geplant");
    expect(h).not.toContain("Baustellen-Team");
  });

  it("der archivierte Brief im Büro ist keine « abgeschlossene Baustelle »", () => {
    const h = renderToStaticMarkup(<DispoFaden
      faden={{ id: "a_lohn_anna-weber", baustelle: "💶 Lohnbuchhaltung · Anna Weber",
        team: [{ name: "Anna Weber" }], archiviert: true, abteilungId: "lohn" }}
      data={DATA} me={{ id: "d:lohn@x", name: "Lena Lohn" }} tt={(s) => s}
      drole="lohn" schreibRechte={null} nurLesen={false} onZurueck={() => {}} />);
    expect(h).not.toContain("Diese Baustelle ist abgeschlossen");
    expect(h).toContain("Wieder öffnen");
  });

  it("der Baustellen-Faden behält seinen Satz (Gegenprobe)", () => {
    const [f] = maBaustellen(DATA, "Anna Weber");
    const h = renderToStaticMarkup(<ChatFil aktiv={{ art: "gruppe", konvId: f.id, schicht: f, archiviert: false }}
      data={DATA} name="Anna Weber" michId="ma-anna" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} />);
    expect(h).toContain("Sichtbar für alle, die auf dieser Baustelle geplant sind");
  });
});
