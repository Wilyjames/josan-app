// 08.11.2026 · LAUF 4 · B1-r2 — U2 : « Unterweisung bestätigt » sur ce que rend la cloche (serveur 20261108260300,
// B.k7-r : typ team_unterweisung, ziel {team:'gruppe', gruppe}, texte fixe, jamais le message), croisé avec
// team_gruppen (offen = confirmations dues). Contre-preuve : sans cloche, aucun état n'est inventé.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { chatsZeilen, unterweisungGlocke } from "../chatsZeilen.js";
import TeamChats from "../TeamChats.jsx";

const GL = (gruppe, extra = {}) => ({ id: "tg:m1:konto:p1", typ: "team_unterweisung", titel: "Unterweisung · Gleisbereich", text: "Bitte lesen und bestätigen.", ziel: { team: "gruppe", gruppe }, ...extra });
const GR = (offen) => [{ id: "g-1", name: "Unterweisung Gleisbereich", typ: "unterweisung", offen, letzte: { von: "Disposition", text: "Arbeiten im Gleis", am: "2026-11-08T10:00:00" } }];

describe("Team MA · Unterweisung bestätigt (U2)", () => {
  it("cloche + plus rien de dû → bestätigt ; encore dû → non", () => {
    expect(unterweisungGlocke([GL("g-1")], GR(0)).get("g-1")).toEqual({ glocken: 1, bestaetigt: true });
    expect(unterweisungGlocke([GL("g-1")], GR(1)).get("g-1")).toEqual({ glocken: 1, bestaetigt: false });
  });
  it("cloche accusée (bestaetigt_am) → bestätigt même si la liste des Gruppen n'est pas lue", () => {
    expect(unterweisungGlocke([GL("g-1", { bestaetigt_am: "2026-11-09T08:00:00Z" })], []).get("g-1").bestaetigt).toBe(true);
  });
  it("autres avis ignorés ; sans cloche, aucun état", () => {
    expect(unterweisungGlocke([{ typ: "anschlag", ziel: { gruppe: "g-1" } }], GR(0)).size).toBe(0);
    const z = chatsZeilen({ gruppen: GR(0), glocke: [] });
    expect(z[0]).not.toHaveProperty("bestaetigt");
    expect(renderToStaticMarkup(<TeamChats zeilen={z} />)).not.toContain("Unterweisung bestätigt");
  });
  it("la ligne montre « Unterweisung bestätigt » (palette .mx-okl)", () => {
    const z = chatsZeilen({ gruppen: GR(0), glocke: [GL("g-1")] });
    expect(z[0]).toMatchObject({ art: "unterweisung", bestaetigt: true });
    expect(renderToStaticMarkup(<TeamChats zeilen={z} />)).toMatch(/class="mx-okl"[^>]*>[\s\S]*Unterweisung bestätigt/);
  });
});
