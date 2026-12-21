// ============================================================
//  12.11.2026 · SUITE JOSAN G8 — l'enveloppe du compte pour l'historique, les favoris et
//  les veilles (gedaechtnisRepository.js, speicher.js), sans serveur ni navigateur.
//  ① AUS : `geraeteSpeicher()` rend EXACTEMENT ce qu'il rendait (le localStorage lui-même) ;
//  ② la fusion à trois : historique (doublon, phrases gardées sur l'appareil, 90 jours),
//     favoris (une étoile ôtée reste ôtée), veilles (rouverte, close, « gemeldet » gagne) ;
//  ③ ce qui part au compte : la question seule ;
//  ④ l'héritage de l'appareil : favoris et veilles une fois, jamais l'historique ;
//     les autres clés ne passent pas par le compte ; illisible reste `null`.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { geraeteSpeicher, _gedaechtnisSpeicherVergessen, _kontoSpeicherVergessen } from "../speicher.js";
import { gedaechtnisVereinen, fuerServer, gedaechtnisSpeicher, GEDAECHTNIS_ERBE_KEY } from "../gedaechtnisRepository.js";
import { kontoSchluessel } from "../auftragRepository.js";
import { VERLAUF_KEY, FAVORITEN_KEY, verlaufLesen } from "../../../lib/assistent/gedaechtnis.js";
import { WACHEN_KEY } from "../../../lib/assistent/veille.js";

function lokal() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, _m: m };
}
const vorher = globalThis.localStorage;
afterEach(() => { _readFromFuerBank({}); _gedaechtnisSpeicherVergessen(); _kontoSpeicherVergessen(); globalThis.localStorage = vorher; });
const H = (n) => new Date(Date.now() - n * 3600000).toISOString();

describe("① AUS : rien ne change", () => {
  it("sans clé : le localStorage lui-même, le même objet", () => {
    const ls = lokal(); globalThis.localStorage = ls;
    _readFromFuerBank({});
    expect(geraeteSpeicher()).toBe(ls);
  });
  it("une autre valeur que « ein » : AUS", () => {
    const ls = lokal(); globalThis.localStorage = ls;
    _readFromFuerBank({ "josan.gedaechtnis": "an" });
    expect(geraeteSpeicher()).toBe(ls);
  });
});

describe("② la fusion à trois", () => {
  it("historique : un texte une fois (le plus récent) ; les phrases restent de l'appareil ; > 90 jours tombe", () => {
    const L = [{ text: "Was fehlt?", zeit: H(1), saetze: ["Nichts."] }, { text: "Alt?", zeit: new Date(Date.now() - 91 * 86400000).toISOString() }];
    const S = [{ text: "Was fehlt?", zeit: H(2) }, { text: "Wer kann?", zeit: H(3) }];
    const r = gedaechtnisVereinen("verlauf", L, S, null);
    expect(r.map((x) => x.text)).toEqual(["Was fehlt?", "Wer kann?"]);
    expect(r[0].saetze).toEqual(["Nichts."]);
  });
  it("favoris : ôtée d'un côté, elle reste ôtée ; ajoutée de chaque côté, elle reste", () => {
    const B = ["A", "B"];
    expect(gedaechtnisVereinen("favoriten", ["B", "C"], ["A", "B", "D"], B).sort()).toEqual(["B", "C", "D"]);
    expect(gedaechtnisVereinen("favoriten", ["B", "C"], ["A", "B", "D"], null).sort()).toEqual(["A", "B", "C", "D"]);   // sans base : union
  });
  it("veilles : la rouverte gagne ; à même date, la close gagne ; « gemeldet » gagne toujours", () => {
    const offen = { id: "ln|Hanau", art: "ln", stand: "offen", seit: H(5), gemeldet: false };
    const zu = { ...offen, stand: "eingetreten", gemeldet: false };
    const gemeldet = { ...offen, gemeldet: true };
    expect(gedaechtnisVereinen("wachen", [offen], [zu])[0].stand).toBe("eingetreten");
    expect(gedaechtnisVereinen("wachen", [gemeldet], [offen])[0].gemeldet).toBe(true);
    expect(gedaechtnisVereinen("wachen", [offen], [gemeldet])[0].gemeldet).toBe(true);
    const neu = { ...offen, seit: H(1) };
    expect(gedaechtnisVereinen("wachen", [neu], [zu])[0].seit).toBe(neu.seit);
  });
});

describe("③ ce qui part au compte", () => {
  it("l'historique : la question, la langue, le type, l'instant — jamais `saetze`", () => {
    const r = fuerServer("verlauf", [{ text: "Was fehlt?", sprache: "de", art: "antwort", zeit: H(1), saetze: ["Anna Muster fehlt."] }]);
    expect(r).toEqual([{ text: "Was fehlt?", sprache: "de", art: "antwort", zeit: r[0].zeit }]);
    expect(JSON.stringify(r)).not.toContain("Anna");
  });
});

describe("④ héritage, clés, trois états", () => {
  async function aufgebaut(vor) {
    const lk = lokal();
    for (const [k, v] of Object.entries(vor)) lk.setItem(k, JSON.stringify(v));
    const server = { verlauf: { wert: [], stand: 0 }, favoriten: { wert: [], stand: 0 }, wachen: { wert: [], stand: 0 } };
    const rpc = async (name, a) => {
      if (name === "josan_gedaechtnis_lesen") return server[a.p_art];
      server[a.p_art] = { wert: a.p_wert, stand: server[a.p_art].stand + 1 }; return { stand: server[a.p_art].stand };
    };
    const sp = gedaechtnisSpeicher({ lokal: lk, rpc, konto: async () => "konto-1" });
    await sp.laden(); await sp.warten();
    return { lk, sp, server };
  }
  it("favoris et veilles de l'appareil sont repris une fois ; l'historique, jamais", async () => {
    const w = { id: "ln|Hanau", art: "ln", stand: "offen", seit: H(2), gemeldet: false };
    const { lk, sp, server } = await aufgebaut({ [FAVORITEN_KEY]: ["Was fehlt?"], [WACHEN_KEY]: [w], [VERLAUF_KEY]: [{ text: "Privat?", zeit: H(1) }] });
    expect(server.favoriten.wert).toEqual(["Was fehlt?"]);
    expect(server.wachen.wert.map((x) => x.id)).toEqual(["ln|Hanau"]);
    expect(server.verlauf.wert).toEqual([]);
    expect(verlaufLesen(sp)).toEqual([]);                        // l'assistant du compte ne voit pas le vieil historique
    expect(JSON.parse(lk.getItem(VERLAUF_KEY))).toEqual([{ text: "Privat?", zeit: expect.any(String) }]);   // reste sur l'appareil
    expect(lk.getItem(GEDAECHTNIS_ERBE_KEY)).toBe("konto-1");
  });
  it("une autre clé va droit à l'appareil ; une liste illisible n'est jamais écrasée", async () => {
    const { lk, sp, server } = await aufgebaut({});
    sp.setItem("josan:anzeige", "gross");
    expect(lk.getItem("josan:anzeige")).toBe("gross");
    lk.setItem(kontoSchluessel(FAVORITEN_KEY, "konto-1"), "{kaputt");
    const vorStand = server.favoriten.stand;
    expect(await sp.laden()).toBe(false);
    expect(server.favoriten.stand).toBe(vorStand);
  });
});
