// ============================================================
//  08.11.2026 · B.ma2 · MJ-S2 (C.rel-dt nlb8) — pas de gris .fns sur le doré de la bulle de l'auteur.
//  .fns tombait à 3.12:1 dans .bub.me (clair) : « Sprachnachricht abgelaufen », « Gelöscht »,
//  l'indication et le pied de l'Umfrage. Mesure réelle : scripts/css-mobil/ma-chat-plus-kontrast.mjs
//  (auteur et autrui, clair et sombre ; 0 sous 4.5 après, 4 avant). Ce banc garde la source :
//   ① la bulle échue ne porte plus .fns, et dit sa couleur (inherit, italique)
//   ② « Gelöscht » n'est plus em.fns
//   ③ dans la bulle de l'auteur, l'indication et le pied de l'Umfrage sont en --tinte
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { SpracheBlase } from "../components/ChatSprache.jsx";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const CSS = lies("../../../styles/baustellenChat.js");

describe("MJ-S2 · contraste dans la bulle de l'auteur", () => {
  it("① « Sprachnachricht abgelaufen » : pas de .fns, couleur de la bulle", () => {
    const html = renderToStaticMarkup(<SpracheBlase sprache={{ id: "spr-0001", dauerMs: 4200 }} abgelaufen />);
    expect(html).toContain("spr-abgelaufen");
    expect(html).not.toMatch(/class="[^"]*\bfns\b/);
    expect(CSS).toContain(".spr-abgelaufen{color:inherit;font-style:italic");
  });
  it("② « Gelöscht » n'est plus em.fns", () => {
    const jsx = lies("../components/MaChatSchichten.jsx");
    expect(jsx).toContain('<em className="chat-geloescht">{tt("Gelöscht")}</em>');
    expect(jsx).not.toContain('<em className="fns">{tt("Gelöscht")}</em>');
    expect(CSS).toContain(".chat-geloescht{color:inherit;font-style:italic}");
  });
  it("③ Umfrage dans la bulle de l'auteur : --tinte", () => {
    expect(CSS).toContain(".bub.me .umf-hinweis,.bub.me .umf-fuss{color:var(--tinte)}");
  });
});
