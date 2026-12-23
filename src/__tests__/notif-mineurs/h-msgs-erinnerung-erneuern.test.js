// ============================================================
//  notif-mineurs · HYGIÈNE anti-doublon de state:msgs (2e moitié) — les
//  rappels « LN anmahnen » et « Sakra anschreiben » ne font plus grandir la
//  liste : la même Mitteilung rafraîchit la précédente (fin de liste, non lue).
//  ①-⑥ : la fonction pure. ⑦ : App.jsx l'appelle aux deux rappels (rouge tant
//  que le jeton App.jsx n'est pas posé).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { msgsErinnerungErneuern } from "../../lib/msgsErneuern.js";

const d = (id, maId, text, o = {}) => ({ id, maId, name: maId, from: "dispo", topic: "ln", text, ts: "2026-11-01T08:00:00Z", rd: true, rm: true, ...o });
const LN = "📄 LN fehlt · B1 · Mo — bitte hochladen";

describe("msgsErinnerungErneuern", () => {
  it("① le même rappel deux fois : UNE seule ligne, à la fin, non lue, heure nouvelle, id d'origine", () => {
    const alt = [d("a", "m1", LN), d("x", "m2", "autre")];
    const neu = msgsErinnerungErneuern(alt, [d("b", "m1", LN, { ts: "2026-11-07T08:00:00Z", rm: false })]);
    expect(neu.map((m) => m.id)).toEqual(["x", "a"]);
    expect(neu[1]).toMatchObject({ id: "a", ts: "2026-11-07T08:00:00Z", rm: false, text: LN });
  });
  it("② dix clics « anmahnen » : la liste ne grandit pas", () => {
    let l = [d("a", "m1", LN)];
    for (let i = 0; i < 10; i++) l = msgsErinnerungErneuern(l, [d("n" + i, "m1", LN, { rm: false })]);
    expect(l.length).toBe(1);
  });
  it("③ un texte différent s'ajoute normalement", () => {
    const neu = msgsErinnerungErneuern([d("a", "m1", LN)], [d("b", "m1", "📄 LN fehlt · B2")]);
    expect(neu.map((m) => m.id)).toEqual(["a", "b"]);
  });
  it("④ seule la DERNIÈRE dispo de l'homme compte : un message différent entre-temps → le rappel s'ajoute", () => {
    const alt = [d("a", "m1", LN), d("z", "m1", "Bitte morgen früher")];
    expect(msgsErinnerungErneuern(alt, [d("b", "m1", LN)]).map((m) => m.id)).toEqual(["a", "z", "b"]);
  });
  it("⑤ la réponse de l'homme ne compte pas, et un autre homme n'est pas touché", () => {
    const alt = [d("a", "m1", LN), { id: "r", maId: "m1", from: "ma", text: "ok", ts: "x" }, d("c", "m2", LN)];
    const neu = msgsErinnerungErneuern(alt, [d("b", "m1", LN)]);
    expect(neu.map((m) => m.id)).toEqual(["r", "c", "a"]);
    expect(neu.find((m) => m.id === "c").rm).toBe(true);
  });
  it("⑥ deux hommes dans le même lot, entrées vides ou absentes : sans erreur", () => {
    const neu = msgsErinnerungErneuern([d("a", "m1", LN), d("c", "m2", LN)], [d("b", "m1", LN), null, d("e", "m2", LN), d("f", "m3", LN)]);
    expect(neu.map((m) => m.id)).toEqual(["a", "c", "f"]);
    expect(msgsErinnerungErneuern(null, null)).toEqual([]);
  });
  it("⑦ App.jsx : « LN anmahnen » et « Sakra anschreiben » passent par la fonction (plus de [...msgs,...add])", () => {
    const src = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const anmahnen = src.slice(src.indexOf("const anmahnen=async()=>"), src.indexOf("`${add.length} Erinnerung(en) gesendet`)"));
    const sakra = src.slice(src.indexOf("const sakraAn=("), src.indexOf("else toast(tt(\"Kein Mitarbeiter gefunden\")"));
    expect(anmahnen).toMatch(/erstNachAntwort\(setMsgs\(p=>msgsErinnerungErneuern\(p\|\|msgs\|\|\[\],add\)\),toast,|const lauf=setMsgs\(p=>msgsErinnerungErneuern\(p\|\|msgs\|\|\[\],add\)\);.*erstNachAntwort\(lauf,toast,/);
    expect(sakra).toMatch(/erstNachAntwort\(setMsgs\(p=>msgsErinnerungErneuern\(p\|\|msgs\|\|\[\],add\)\),toast,|const lauf=setMsgs\(p=>msgsErinnerungErneuern\(p\|\|msgs\|\|\[\],add\)\);.*erstNachAntwort\(lauf,toast,/);
    expect(src).toMatch(/import \{ msgsErinnerungErneuern \} from "\.\.\/lib\/msgsErneuern\.js";/);
  });
});
