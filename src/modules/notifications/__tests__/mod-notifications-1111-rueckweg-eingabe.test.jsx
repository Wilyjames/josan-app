// ============================================================
//  AUDIT 11.11.2026 · mod-notifications — DER GRUND GING BEI EINEM FEHLER
//  VERLOREN.
//
//  « ↩ Entscheidung ändern » verlangt einen Grund (Pflicht). Der Klick auf
//  « Als ungelesen markieren » / « Quittung zurücknehmen » / « Grund der
//  Ablehnung korrigieren » schloss das Feld und leerte es SOFORT, ohne die
//  Antwort der Tür abzuwarten. Scheiterte das Schreiben (Funkloch, « Meldung
//  nicht gefunden », Kollision), stand ein roter Toast da — und der getippte
//  Grund war fort : alles noch einmal tippen.
//  Erwartet : das Feld bleibt offen, mit dem Text, bis der Rückweg gelungen ist.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("react", async (orig) => (await import("./mod-notifications-1111-baum.js")).reactErsatz(await orig()));
vi.mock("../../../components/DateiVorschau.jsx", () => ({ default: () => null }));
const boite = vi.hoisted(() => ({ ja: true }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => boite.ja }));

const { createElement } = await import("react");
const { stabilMalen, alle, text, zellenLeeren, klick } = await import("./mod-notifications-1111-baum.js");
const { default: NotificationCenter } = await import("../components/NotificationCenter.jsx");

const vorEinerStunde = new Date(Date.now() - 3600_000).toISOString();
const GELESEN = { id: "n1", an: "ma:x", typ: "nachricht", prioritaet: "kritisch", titel: "Gelesene Meldung", text: "",
  created_at: vorEinerStunde, gelesen_am: vorEinerStunde, bestaetigt_am: vorEinerStunde,
  abgelehnt_am: vorEinerStunde, ablehnung_grund: "krnak" };
let antwort; let rufe;
const male = () => stabilMalen(createElement(NotificationCenter, { list: [GELESEN], laedt: false, onOeffnen: () => {}, onAktion: () => {},
  onKorrigieren: async (n, art, grund) => { rufe.push([n.id, art, grund]); return antwort; } }));
const anker = (b, a) => alle(b, (x) => x.props && x.props["data-anker"] === a);
const knopfMit = (b, wort) => alle(b, (x) => x.type === "button" && text(x).includes(wort))[0];
const feldOeffnenUndTippen = (wert) => {
  anker(male(), "glocke.entscheidung-aendern")[0].props.onClick(klick);
  anker(male(), "glocke.korrektur-grund")[0].props.onChange({ target: { value: wert } });
  return male();
};

beforeEach(() => { zellenLeeren(); antwort = undefined; rufe = []; boite.ja = true; });

describe("der Rückweg der Glocke behält die Eingabe, solange er nicht gelungen ist", () => {
  for (const [wort, art] of [["Als ungelesen markieren", "ungelesen"], ["Quittung zurücknehmen", "quittung"], ["Grund der Ablehnung korrigieren", "ablehnungGrund"]]) {
    it(`« ${wort} » scheitert → das Feld bleibt offen, der Text steht noch da`, async () => {
      antwort = false;
      await knopfMit(feldOeffnenUndTippen("Versehentlich quittiert, Schicht 12.11."), wort).props.onClick(klick);
      expect(rufe).toEqual([["n1", art, "Versehentlich quittiert, Schicht 12.11."]]);
      const feld = anker(male(), "glocke.korrektur-grund");
      expect(feld.length, "das Feld ist noch da").toBe(1);
      expect(feld[0].props.value).toBe("Versehentlich quittiert, Schicht 12.11.");
    });
    it(`« ${wort} » gelingt → das Feld schließt sich, leer`, async () => {
      antwort = true;
      await knopfMit(feldOeffnenUndTippen("Grund"), wort).props.onClick(klick);
      const b = male();
      expect(anker(b, "glocke.korrektur-grund").length).toBe(0);
      expect(anker(b, "glocke.entscheidung-aendern").length).toBe(1);
      anker(b, "glocke.entscheidung-aendern")[0].props.onClick(klick);
      expect(anker(male(), "glocke.korrektur-grund")[0].props.value, "beim nächsten Öffnen leer").toBe("");
    });
  }
  it("« Quittung zurücknehmen » : die Rückfrage kommt ZUERST — « Nein » ruft die Tür nicht, und das Feld bleibt", async () => {
    boite.ja = false; antwort = true;
    await knopfMit(feldOeffnenUndTippen("Grund"), "Quittung zurücknehmen").props.onClick(klick);
    expect(rufe).toEqual([]);
    expect(anker(male(), "glocke.korrektur-grund")[0].props.value).toBe("Grund");
  });
  it("ein Wirt, der nichts zurückgibt (alte Form) : das Feld schließt sich wie bisher", async () => {
    antwort = undefined;
    await knopfMit(feldOeffnenUndTippen("Grund"), "Als ungelesen markieren").props.onClick(klick);
    expect(anker(male(), "glocke.korrektur-grund").length).toBe(0);
  });
});
