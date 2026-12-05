// ============================================================
//  M9 · 05.12.2026 — HOTFIX de la propriétaire « So entscheidet das Netz » (inbox/M3/20261205T103316Z-HOTFIX-netz-stufen-karte.md),
//  repris sur la branche de l'audit Netz (demande M3 13:03Z), sous la clé du lot visuel netz:audit_bild_1205 :
//   ① plus d'emoji (⚡ 🙋 💶) : des icônes au trait ;
//   ② Lohn/Geld dit UNE seule fois : la carte ① « Was ist das hier? » ne le dit pas, donc la ligne du bas « Lohn entscheidest
//      immer du. » reste SEULE et la 3e colonne (« Nur Lohn: immer du ») part ; « Fragt dich vorher » prend un exemple SANS Lohn ;
//   ③ AUS (clé absente) : la carte d'hier, inchangée (les md5 « AUS = base » la gardent à l'octet).
//  Texte et icônes seulement : les niveaux, leurs clés et la puce de niveau des cartes « Wartet » ne changent pas.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { SZENEN, KARTE_BASIS } from "../../modules/tagesbericht/__tests__/_lernen-aus-szenen.js";
import { STUFEN } from "../../modules/tagesbericht/netzCockpit.js";

const AN = { ...KARTE_BASIS, "netz:audit_bild_1205": "an" };
/** Le bloc « So entscheidet das Netz » du rendu (data-cockpit="stufen"), en texte. */
const stufenBlock = (h) => { const m = h.match(/<div[^>]*data-cockpit="stufen"[\s\S]*?<\/ul>[\s\S]*?<\/p>/); return m ? m[0] : ""; };
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/\s+/g, " ").trim();
afterEach(() => schalterLeserSetzen(null));

describe("hotfix « So entscheidet das Netz » sous netz:audit_bild_1205", () => {
  it("AN : aucun emoji, une icône au trait par niveau", () => {
    const b = stufenBlock(SZENEN.cockpit(AN));
    expect(b).not.toBe("");
    expect(b).not.toMatch(/\p{Extended_Pictographic}/u);
    expect((b.match(/<svg class="linien-icon tb-netz-ic"/g) || []).length).toBe((b.match(/data-cockpit-stufe=/g) || []).length);
  });
  it("AN : Lohn/Geld dit UNE seule fois (la ligne du bas) ; « Fragt dich vorher » a un exemple sans Lohn", () => {
    const t = text(stufenBlock(SZENEN.cockpit(AN)));
    expect(t.match(/Lohn|Geld/g)).toEqual(["Lohn"]);
    expect(t).toContain("Lohn entscheidest immer du.");
    expect(t).not.toContain("Nur Lohn: immer du");
    expect(t).toContain("Fragt dich vorher z. B. Krankmeldung weitergeben");
    expect(t).toContain("Automatisch z. B. Erinnerung an offenen Urlaubsantrag");
  });
  it("AUS (clé absente) : la carte d'hier, trois niveaux, les mêmes textes", () => {
    const t = text(stufenBlock(SZENEN.cockpit(KARTE_BASIS)));
    for (const s of STUFEN) expect(t).toContain(`${s.ic} ${s.text} ${s.beispiel}`.replace(/\s+/g, " "));
    expect(t).toContain("Lohn entscheidest immer du.");
  });
  it("les niveaux eux-mêmes ne changent pas (données, clés, puce « Nur Lohn » des cartes)", () => {
    expect(STUFEN.map((s) => s.key)).toEqual(["auto", "fragt", "lohn"]);
    expect(STUFEN.find((s) => s.key === "lohn").text).toBe("Nur Lohn: immer du");
  });
});
