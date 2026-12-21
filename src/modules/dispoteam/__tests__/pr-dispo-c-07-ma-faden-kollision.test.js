// ============================================================
//  11.11.2026 · PR-dispo-c-07 MAJEUR (M2.p-dispo-c, g8gh) — Team › fil Mitarbeiter (MaFaden) : deux envois au même instant
//  (deux Disponenten, ou la Dispo et le Mitarbeiter) : le second réécrivait TOUTE la liste `state:msgs` depuis l'image de l'écran,
//  son message était jeté et la saisie déjà vidée (texte à retaper de mémoire). Wortlaut l.2025-2030 (clause 127 §14.3 : la
//  mutation est rejouée sur l'état frais) et l.1321-1323 (écritures simultanées sans écrasement).
//  Part dispoteam (ce banc) : ① l'envoi et le « lu » passent une FONCTION (appliquée par l'app sur la valeur fraîche, frischerWert),
//  jamais la liste du rendu ; ② la saisie n'est vidée qu'au verdict de l'écriture ; ③ un envoi rejoué n'ajoute pas deux fois.
//  Part App.jsx (setMsgs : CAS sans relecture ni nouvel essai, App.jsx:1965) → FAUTE à A.u-app2.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maAnhaengen, maGelesenAuf, maNachricht } from "../komm/maFaeden.js";

const SRC = readFileSync("src/modules/dispoteam/komm/MaFaden.jsx", "utf8");
const MA = { id: "ma-1", name: "Erfunden" };

describe("PR-dispo-c-07 · MaFaden en course", () => {
  it("① deux envois partis de la même image : les deux survivent, dans l'ordre", () => {
    const bild = [{ id: "a", maId: "ma-1", from: "ma", text: "x", topic: "allgemein", rd: true }];
    const m1 = maNachricht({ ma: MA, text: "Disponent A", topic: "allgemein", von: "A", id: "m1" });
    const m2 = maNachricht({ ma: MA, text: "Disponent B", topic: "allgemein", von: "B", id: "m2" });
    // l'app applique chaque fonction sur la valeur FRAÎCHE (celle que le premier envoi a posée)
    const nachEins = maAnhaengen(m1)(bild);
    const nachZwei = maAnhaengen(m2)(nachEins);
    expect(nachZwei.map((m) => m.id)).toEqual(["a", "m1", "m2"]);
    // rejoué (nouvel essai après un refus) : pas de doublon
    expect(maAnhaengen(m2)(nachZwei)).toBe(nachZwei);
    // valeur absente : liste neuve
    expect(maAnhaengen(m1)(undefined).map((m) => m.id)).toEqual(["m1"]);
  });
  it("① le « lu » automatique ne réécrit pas un message arrivé entre-temps", () => {
    const frisch = [{ id: "a", maId: "ma-1", from: "ma", text: "x", topic: "allgemein" }, { id: "neu", maId: "ma-1", from: "dispo", text: "y", topic: "allgemein", rd: true }];
    const r = maGelesenAuf("ma-1", null)(frisch);
    expect(r.map((m) => m.id)).toEqual(["a", "neu"]);
    expect(r[0].rd).toBe(true);
  });
  it("①② MaFaden passe des fonctions et ne vide la saisie qu'au verdict", () => {
    expect(SRC).toContain("setMsgs(maAnhaengen(m))");
    expect(SRC).toContain("setMsgs(maGelesenAuf(ma.id, themen))");
    expect(SRC).not.toMatch(/setMsgs\(\[\.\.\./);
    const s = SRC.slice(SRC.indexOf("const senden = "), SRC.indexOf("const antworten = "));
    expect(s).toMatch(/if \(ok === false\) return;[\s\S]*setText\(""\)/);
    expect(s.indexOf("mitteilungNotif")).toBeGreaterThan(s.indexOf("ok === false"));   // pas de cloche pour un message refusé
  });
});
