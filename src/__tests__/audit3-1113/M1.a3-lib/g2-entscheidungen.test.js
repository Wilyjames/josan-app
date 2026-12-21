// ============================================================
//  AUDIT 3e tour (13.11.2026) · M1.a3-lib · g2 — entscheidungen.js
//
//  FAUTE : une décision « Mit Grund schließen » ferme le fait POUR TOUJOURS
//  quand son identifiant ne porte ni Schicht ni objet daté : le fait
//  d'ensemble (`<règle>:gesamt`, source qui ne rend qu'un compte) et le fait
//  nommé par le seul NOM du chantier (`ln_fehlt:<chantier>`). Les semaines
//  suivantes, le même défaut revient avec le même identifiant, et
//  `entscheidungen()` le jette (`.filter((e) => !akten.has(e.id))`).
//
//  Geste : GF, Zahlen-Cockpit › Entscheidungsfeld, ferme « LN fehlt · Köln
//  Hbf » en octobre (« LN kommt per Post »). Six semaines plus tard, le LN de
//  Köln Hbf manque à nouveau : rien dans la file, rien dans la pastille.
//
//  ATTENDU MÉTIER (en-tête de entscheidungen.js, n°212 : « un nouvel écart
//  ouvre une alarme distincte, il ne réécrit pas le passé ») : une décision
//  close le fait tel qu'il était quand on l'a fermé, pas ses répétitions.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheidungen, entscheidungenFuer, zaehlerFuerMenue } from "../../../lib/entscheidungen.js";

const OKT = "2026-10-02T09:00:00.000Z";     // la décision
const NOV = "2026-11-13T09:00:00.000Z";     // six semaines plus tard

describe("g2 · entscheidungen — une décision nommée ne ferme pas les répétitions du fait", () => {
  it("ln_fehlt fermé en octobre sur un chantier : le LN qui manque en novembre revient dans la file", () => {
    const akten = [{ id: "ln_fehlt:köln hbf", grund: "LN kommt per Post", wer: "GF Test", zeit: OKT }];
    // contrôle : la même clé est bien celle que la file produit
    const okt = entscheidungen({ lnFehlt: ["Köln Hbf"], jetzt: OKT });
    expect(okt.map((e) => e.id)).toContain("ln_fehlt:köln hbf");

    const nov = entscheidungen({ lnFehlt: ["Köln Hbf"], akten, jetzt: NOV });
    expect(nov.map((e) => e.id), "la décision d'octobre efface le LN manquant de novembre")
      .toContain("ln_fehlt:köln hbf");
  });

  it("schicht_unbestaetigt:gesamt fermé un jour : les Schichten non confirmées des semaines suivantes restent comptées", () => {
    const akten = [{ id: "schicht_unbestaetigt:gesamt", grund: "telefonisch bestätigt", wer: "GF Test", zeit: OKT }];
    // contrôle : sans la décision, la GF voit bien le fait et le compte
    expect(entscheidungenFuer("chefin", { bestaetigungOffen: 9, jetzt: NOV }).map((e) => e.id)).toContain("schicht_unbestaetigt:gesamt");
    expect(zaehlerFuerMenue("chefin", { bestaetigungOffen: 9, jetzt: NOV }).unbest).toBe(9);
    const nov = { bestaetigungOffen: 9, akten, jetzt: NOV };
    const ids = entscheidungenFuer("chefin", nov).map((e) => e.id);
    expect(ids, "9 Schichten non confirmées six semaines plus tard ne sortent plus").toContain("schicht_unbestaetigt:gesamt");
    const z = zaehlerFuerMenue("chefin", nov);
    expect(z.unbest, "la pastille du menu tait les 9 Schichten").toBe(9);
  });
});
