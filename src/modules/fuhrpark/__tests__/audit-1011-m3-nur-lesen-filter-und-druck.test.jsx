// ============================================================
//  Audit métier 10.11.2026 · écrans M3 — en lecture seule, le `<fieldset disabled>` du Fuhrpark grisait aussi les gestes
//  de LECTURE : période Tag/Woche/Monat/Alle et date de « Fahrten je Fahrzeug », filtre « — alle Fahrzeuge — » des
//  Ereignisse, « 🖨 Fahrzeug-QR » (deux endroits). Désormais : « Fahrten je Fahrzeug » (aucune écriture) sort du garde ;
//  le filtre est une JosanWahl `lesen` (déclencheur non-formulaire) ; les QR sont des LeseKnopf ; le garde porte un
//  `title` qui dit pourquoi les gestes d'écriture sont gris. Rien ne se décale (2377 lignes).
//  L'audit se trompait sur deux points : « 📥 Papier-Protokoll hochladen » et le choix du conducteur (Auto↔MA,
//  « Aktueller Fahrer (sofort) ») sont des ÉCRITURES — ils restent gris. ROUGE sur b3166c1009, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const src = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");

describe("audit 10.11 écrans M3 — la lecture seule ne grise que l'écriture", () => {
  it("rien ne se décale, le garde reste entier et dit son motif", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(src).toMatch(/<fieldset disabled title=\{tt\("Nur-Lese-Zugriff: Ändern ist für dein Profil gesperrt"\)\}[^>]*>\s*\{inhalt\}/);
  });
  it("« Fahrten je Fahrzeug » sort du garde (période, date, recherche vivantes)", () => {
    expect(src).toMatch(/if \(!nurLesen \|\| view === "fzfahrten"\) return <>\{kopf\}\{inhalt\}<\/>;/);
    const tab = src.slice(src.indexOf("function FahrtenTab("), src.indexOf("function VersicherungTab("));
    expect(tab).not.toMatch(/Repository\.|\.speichern|\.loeschen/);   // l'onglet n'écrit rien : rien ne sort du garde à tort
  });
  it("le filtre « — alle Fahrzeuge — » est une JosanWahl de lecture", () => {
    expect(src).toMatch(/<JosanWahl className="inp" lesen value=\{fzFilter\}/);
    const html = renderToStaticMarkup(<fieldset disabled><JosanWahl lesen value="" onChange={() => {}}><option value="">— alle —</option></JosanWahl></fieldset>);
    expect(html).toMatch(/<span role="button" tabindex="0" class="jw-knopf"/);
    expect(html).not.toMatch(/<button[^>]*jw-knopf/);
    // sans `lesen` : le <button> de toujours
    expect(renderToStaticMarkup(<JosanWahl value="" onChange={() => {}}><option value="">x</option></JosanWahl>)).toMatch(/<button type="button" class="jw-knopf"/);
  });
  it("les deux « Fahrzeug-QR » sont des LeseKnopf ; l'upload du Papier-Protokoll reste un vrai bouton (écriture)", () => {
    expect((src.match(/<LeseKnopf className="btn-ghost sm" onClick=\{\(\) => \{ const fe = druckeQrEtiketten/g) || []).length).toBe(2);
    expect(src).not.toMatch(/<button className="btn-ghost sm" onClick=\{\(\) => \{ const fe = druckeQrEtiketten/);
    expect(src).toMatch(/<button className="btn-ghost sm" data-anker="fuhrpark-protokoll-papier-hochladen"/);
  });
});
