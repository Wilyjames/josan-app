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
//   ③ les glocken d'une Meldung (Notfall, Problem, Absage) adressées à la
//     DISPO portent le Melder (`anrufen`), et les Hinweise aussi ;
//   ④ SchichtDetail (contacts) et Unterkunft (Vermieter, contacts) : le numéro
//     est un lien tel: ;
//   ⑤ (condition 4 du coordinateur) le numéro du Melder ne part JAMAIS vers
//     un compte de Mitarbeiter (`ma:`, `konto:`) — ni à son Sakra ;
//   ⑥ (condition 5) le lien nettoie le numéro (espaces, « / », « - », « +49 »
//     gardé, « 0… » → « +49… ») ; vide ou invalide → pas de bouton ;
//   ⑦ App.jsx : l'en-tête du fil Dispo↔MA appelle, les trois Meldungen
//     passent le Melder.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import ContactActions from "../../components/ContactActions.jsx";
import { AnrufKnoepfe } from "../../modules/notifications/components/NotificationCenter.jsx";
import * as M from "../../modules/notifications/maMeldung.js";
import { anrufHref } from "../../lib/kontakt.js";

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
    expect(html).toContain('href="tel:+49151222"');
  });
  it("sans numéro, rien", () => {
    expect(renderToStaticMarkup(<AnrufKnoepfe n={{ anrufen: [{ name: "X", tel: "" }] }} />)).toBe("");
    expect(renderToStaticMarkup(<AnrufKnoepfe n={{}} />)).toBe("");
  });
  it("le bouton est posé dans la ligne de la glocke, et son clic n'ouvre pas la glocke", () => {
    const src = fs.readFileSync("src/modules/notifications/components/NotificationCenter.jsx", "utf8");
    expect(src).toMatch(/<AnrufKnoepfe n=\{n\} \/>/);
    const knopf = src.slice(src.indexOf("export function AnrufKnoepfe"), src.indexOf("function Anhaenge"));
    expect(knopf).toMatch(/onClick=\{\(e\) => e\.stopPropagation\(\)\}/);
  });
});

describe("③ les glocken d'une Meldung portent le Melder", () => {
  it("Notfall, Problem, Absage : chaque glocke Dispo a `anrufen`", () => {
    for (const art of ["notfall", "problem", "absage"]) {
      const l = M.maMeldungNotifs(art, { msgId: "m1", text: "t", rollen: ["einsatzleiter", "teamleiter"], melder: MELDER });
      expect(l.length, art).toBe(2);
      for (const n of l) expect(n.anrufen, art).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
    }
  });
  it("sans numéro du Melder, la glocke reste celle d'avant (pas de champ)", () => {
    const [n] = M.maMeldungNotifs("notfall", { msgId: "m1", text: "t", rollen: ["einsatzleiter"], melder: { name: "X" } });
    expect("anrufen" in n).toBe(false);
  });
  it("maMeldungSenden : l'Einsatzleitung peut rappeler le Melder", async () => {
    const lots = [];
    let nach;
    await M.maMeldungSenden({ async sendeAlle(l) { lots.push(l); return [...l]; } }, "notfall", { msgId: "m2", text: "Notfall", rechte: RECHTE,
      melder: MELDER, finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
    await nach;
    const dispo = lots.flat().filter((n) => n.an.startsWith("dispo:"));
    expect(dispo.length).toBeGreaterThan(0);
    for (const n of dispo) expect(n.anrufen, n.an).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
  });
  it("maMeldungSenden : le Hinweis « Sakra nicht eindeutig » à la Dispo porte le Melder", async () => {
    const lots = [];
    let nach;
    await M.maMeldungSenden({ async sendeAlle(l) { lots.push(l); return [...l]; } }, "notfall", { msgId: "m4", text: "Notfall", rechte: RECHTE,
      melder: MELDER, finden: async () => ({ name: "Sakra Eins", mehrdeutig: true }), nachlauf: (p) => { nach = p; } });
    await nach;
    const hinweis = lots.flat().filter((n) => /nicht eindeutig/.test(n.text));
    expect(hinweis.length).toBeGreaterThan(0);
    for (const n of hinweis) expect(n.anrufen, n.an).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
  });
  it("le Hinweis « Sakra nicht eindeutig » porte aussi le Melder", () => {
    const l = M.sakraHinweisNotifs("notfall", { msgId: "m3", text: "t", rollen: ["einsatzleiter"], grund: "mehrdeutig", name: "Sakra Eins", melder: MELDER });
    expect(l[0].anrufen).toEqual([{ name: "Helfer Zwei", tel: "+49 170 1234567" }]);
  });
});

describe("④ SchichtDetail et Unterkunft : le numéro est un lien tel:", () => {
  it("SchichtDetail — contacts du Schicht", () => {
    const src = fs.readFileSync("src/modules/einsatzsteuerung/components/SchichtDetail.jsx", "utf8");
    expect(src).toMatch(/<a href=\{anrufHref\(k\.tel\)\}/);
  });
  it("Unterkunft — Vermieter et contacts", () => {
    const src = fs.readFileSync("src/modules/unterkunft/components/UnterkunftBedarf.jsx", "utf8");
    expect(src).toMatch(/<a href=\{anrufHref\(h\.telefon\)\}>/);
    expect(src).toMatch(/<a key="tel" href=\{anrufHref\(u\.telefon\)\}>/);
    expect(src).toMatch(/: `☎ \$\{h\.telefon\}`/);   // invalide : le texte reste, sans lien
  });
});

describe("⑤ condition 4 — le numéro du Melder ne part jamais vers un compte de Mitarbeiter", () => {
  it("la glocke du Sakra (ma:<id>) ne porte pas `anrufen`, la Dispo oui", async () => {
    for (const art of ["notfall", "problem", "absage"]) {
      const lots = [];
      let nach;
      await M.maMeldungSenden({ async sendeAlle(l) { lots.push(l); return [...l]; } }, art, { msgId: `c4-${art}`, text: "t", rechte: RECHTE,
        melder: MELDER, finden: async () => ({ id: "ma-sakra", name: "Sakra Eins" }), nachlauf: (p) => { nach = p; } });
      await nach;
      const alle = lots.flat();
      for (const n of alle.filter((x) => !String(x.an).startsWith("dispo:"))) expect("anrufen" in n, `${art} → ${n.an}`).toBe(false);
      if (art === "notfall") expect(alle.some((n) => n.an === "ma:ma-sakra")).toBe(true);
    }
  });
  it("seules les adresses dispo:<rolle> sont autorisées", () => {
    for (const an of ["ma:ma-sakra", "ma:*", "konto:abc", "dispo", "dispo:", "", null]) expect(M.anrufenErlaubt(an), String(an)).toBe(false);
    for (const an of ["dispo:einsatzleiter", "dispo:master"]) expect(M.anrufenErlaubt(an), an).toBe(true);
  });
  it("sans numéro joignable du Melder : ni champ, ni bouton", () => {
    for (const tel of ["", "  ", "12", "abc"]) {
      const l = M.maMeldungNotifs("notfall", { msgId: "m9", text: "t", rollen: ["einsatzleiter"], melder: { name: "X", tel } });
      for (const n of l) expect("anrufen" in n, JSON.stringify(tel)).toBe(false);
      expect(renderToStaticMarkup(<AnrufKnoepfe n={{ anrufen: [{ name: "X", tel }] }} />), JSON.stringify(tel)).toBe("");
    }
  });
});

describe("⑥ condition 5 — le lien nettoie le numéro", () => {
  it.each([
    ["+49 170 1234567", "tel:+491701234567"],
    ["0151 / 222-333", "tel:+49151222333"],
    ["0151-222 333", "tel:+49151222333"],
    ["49170 1234567", "tel:+491701234567"],          // la forme stockée des Stammdaten : « + » ajouté, pas un appel local
    ["0049 170 1234567", "tel:+491701234567"],
    ["+49 (0)170 1234567", "tel:+491701234567"],
    ["", ""], ["   ", ""], ["12", ""], ["abc", ""],
  ])("%j → %j", (ein, aus) => { expect(anrufHref(ein)).toBe(aus); });
  it("ContactActions et la cloche utilisent ce lien", () => {
    expect(renderToStaticMarkup(<ContactActions name="A" tel="49170 1234567" />)).toContain('href="tel:+491701234567"');
    expect(renderToStaticMarkup(<ContactActions name="A" tel="12" />)).not.toContain("tel:");
  });
});

describe("⑦ App.jsx — quatre lignes", () => {
  const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
  it("l'en-tête du fil Dispo↔MA : numéro en lien tel:+ normalisé", () => {
    expect(app).toMatch(/<a href=\{"tel:\+"\+normTel\(selMa\.tel\)\}/);
  });
  it("Notfall, Problem, Absage passent le Melder", () => {
    for (const art of ["notfall", "problem", "absage"])
      expect(app, art).toContain(`maMeldungSenden(notificationsRepository,"${art}",{msgId:m.id,text:m.text,melder:{name:me?.name||name,tel:me?.tel||""}})`);
  });
  it("App.jsx garde 22520 lignes (compte de wc -l)", () => { expect((app.match(/\n/g) || []).length).toBe(22520); });
});
