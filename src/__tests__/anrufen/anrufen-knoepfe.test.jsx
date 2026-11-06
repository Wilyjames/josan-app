// ============================================================
//  06.11.2026 · LOT « anrufen » — UN BOUTON D'APPEL PARTOUT OÙ C'EST UTILE.
//
//  Demande de l'utilisateur : « ajoute partout où c'est utile » un bouton qui
//  ouvre le clavier du téléphone (lien tel:), gratuit, sans service tiers. Cela
//  remplace la décision du 18.07 « laisse les appels » (ContactActions
//  `call = false`).
//
//   ① ContactActions montre 📞 par défaut (Material, LN, Sakra-Kanal,
//     MA-Chat) ; `call={false}` l'éteint ;
//   ② la cloche : une glocke qui porte `anrufen` montre « 📞 <Name> anrufen »,
//     et le clic n'ouvre pas la glocke ;
//   ③ les glocken d'une Meldung (Notfall, Problem, Absage) portent le Melder
//     (`anrufen`), y compris celle du Sakra et les Hinweise ;
//   ④ SchichtDetail (contacts) et Unterkunft (Vermieter, contacts) : le numéro
//     est un lien tel:.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import ContactActions from "../../components/ContactActions.jsx";
import { AnrufKnoepfe } from "../../modules/notifications/components/NotificationCenter.jsx";
import * as M from "../../modules/notifications/maMeldung.js";

const MELDER = { name: "Helfer Zwei", tel: "+49 170 1234567" };
const RECHTE = { plan: ["einsatzleiter"] };

describe("① ContactActions — l'appel est actif par défaut", () => {
  it("📞 avec le lien tel: normalisé", () => {
    const html = renderToStaticMarkup(<ContactActions name="Anna" tel="+49 170 1234567" />);
    expect(html).toContain('href="tel:+491701234567"');
    expect(html).toContain("📞");
  });
  it("call={false} l'éteint, WhatsApp reste", () => {
    const html = renderToStaticMarkup(<ContactActions name="Anna" tel="+49 170 1234567" call={false} />);
    expect(html).not.toContain("tel:");
    expect(html).toContain("whatsapp.com");
  });
  it("aucun usage de la maison n'éteint l'appel", () => {
    const fichiers = ["src/modules/material/components/MaterialVorschlaege.jsx", "src/modules/material/components/MaterialVerfolgung.jsx",
      "src/modules/ln/components/LnManagementView.jsx", "src/modules/ln/components/SakraKanal.jsx", "src/modules/chat/components/MaChatSchichten.jsx"];
    for (const f of fichiers) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(/call=\{false\}/);
  });
});

describe("② la cloche — appeler depuis la glocke", () => {
  it("un bouton par personne, avec son nom", () => {
    const html = renderToStaticMarkup(<AnrufKnoepfe n={{ anrufen: [MELDER, { name: "Sakra Eins", tel: "0151 222" }] }} />);
    expect(html).toContain('href="tel:+491701234567"');
    expect(html).toContain("Helfer Zwei anrufen");
    expect(html).toContain('href="tel:0151222"');
  });
  it("sans numéro, rien", () => {
    expect(renderToStaticMarkup(<AnrufKnoepfe n={{ anrufen: [{ name: "X", tel: "" }] }} />)).toBe("");
    expect(renderToStaticMarkup(<AnrufKnoepfe n={{}} />)).toBe("");
  });
  it("le bouton est posé dans la ligne de la glocke, et son clic n'ouvre pas la glocke", () => {
    const src = fs.readFileSync("src/modules/notifications/components/NotificationCenter.jsx", "utf8");
    expect(src).toMatch(/<AnrufKnoepfe n=\{n\} \/>/);
    expect(src).toMatch(/onClick=\{\(e\) => e\.stopPropagation\(\)\}/);
  });
});

describe("③ les glocken d'une Meldung portent le Melder", () => {
  it("Notfall, Problem, Absage : chaque glocke a `anrufen`", () => {
    for (const art of ["notfall", "problem", "absage"]) {
      const l = M.maMeldungNotifs(art, { msgId: "m1", text: "t", rollen: ["einsatzleiter"], melder: MELDER });
      expect(l.length, art).toBeGreaterThan(0);
      for (const n of l) expect(n.anrufen, art).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
    }
  });
  it("sans numéro du Melder, la glocke reste celle d'avant (pas de champ)", () => {
    const [n] = M.maMeldungNotifs("notfall", { msgId: "m1", text: "t", rollen: ["einsatzleiter"], melder: { name: "X" } });
    expect("anrufen" in n).toBe(false);
  });
  it("maMeldungSenden : l'Einsatzleitung ET le Sakra peuvent rappeler le Melder", async () => {
    const lots = [];
    let nach;
    await M.maMeldungSenden({ async sendeAlle(l) { lots.push(l); return [...l]; } }, "notfall", { msgId: "m2", text: "Notfall", rechte: RECHTE,
      melder: MELDER, finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    await nach;
    const alle = lots.flat();
    expect(alle.some((n) => n.an === "ma:ma-sakra")).toBe(true);
    for (const n of alle) expect(n.anrufen, n.an).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
  });
  it("le Hinweis « Sakra nicht eindeutig » porte aussi le Melder", () => {
    const l = M.sakraHinweisNotifs("notfall", { msgId: "m3", text: "t", rollen: ["einsatzleiter"], grund: "mehrdeutig", name: "Sakra Eins", melder: MELDER });
    expect(l[0].anrufen).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
  });
});

describe("④ SchichtDetail et Unterkunft : le numéro est un lien tel:", () => {
  it("SchichtDetail — contacts du Schicht", () => {
    const src = fs.readFileSync("src/modules/einsatzsteuerung/components/SchichtDetail.jsx", "utf8");
    expect(src).toMatch(/<a href=\{telHref\(k\.tel\)\}/);
  });
  it("Unterkunft — Vermieter et contacts", () => {
    const src = fs.readFileSync("src/modules/unterkunft/components/UnterkunftBedarf.jsx", "utf8");
    expect(src).toMatch(/<a href=\{telHref\(h\.telefon\)\}>/);
    expect(src).toMatch(/<a key="tel" href=\{telHref\(u\.telefon\)\}>/);
    expect(src).not.toMatch(/`☎ \$\{/);
  });
});
