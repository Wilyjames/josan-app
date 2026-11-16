// (vert depuis A.l-zero 11.11.2026, ex-.rouge) P037-F6 — la Lage dit « Alle Nachrichten gelesen » (elle ne compte que les messages des Mitarbeiter,
// `ungelesen`) pendant que l'en-tête dit « Dispo-Team · 1 ungelesen » : deux vérités sur le même écran — à verdir par la
// correction dans src/lib/smart/startTag.js:160 (dispoErledigen, ligne « msgs ») : le libellé dit CE qu'il compte.
// ============================================================
//  PARCOURS 037 (11.11.2026), F6 — écrit par M2.ouv-p026-050 (le parcours n'avait pas de banc).
//  Texte retenu par le parcours et par A.l-revue-a (bus 09:47Z) : « Mitarbeiter-Nachrichten beantworten » /
//  « Alle Mitarbeiter-Nachrichten gelesen ». Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoErledigen } from "../../lib/smart/startTag.js";

const zeile = (o) => dispoErledigen(o).find((z) => z.id === "msgs");

describe("P037-F6 · Lage › la ligne des Nachrichten dit qu'elle ne compte que les Mitarbeiter", () => {
  it("rien de non lu chez les Mitarbeiter : « Alle Mitarbeiter-Nachrichten gelesen », pas « Alle Nachrichten gelesen »", () => {
    const z = zeile({ ungelesen: 0 });
    expect(z).toBeTruthy();
    expect(z.verb).toBe("Alle Mitarbeiter-Nachrichten gelesen");
  });
  it("un message de Mitarbeiter non lu, profil qui agit : « Mitarbeiter-Nachrichten beantworten »", () => {
    expect(zeile({ ungelesen: 1 }).verb).toBe("Mitarbeiter-Nachrichten beantworten");
  });
  it("témoin : le compte et la porte ne bougent pas", () => {
    const z = zeile({ ungelesen: 2, ungelesenView: "showroom" });
    expect(z.zahl).toBe(2);
    expect(z.view).toBe("showroom");
    expect(z.fertig).toBe(false);
  });
});
