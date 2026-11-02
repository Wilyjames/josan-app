// ============================================================
//  09.10.2026 · Wortlaut 526 ② — chaque signature d'un LN sonne chez le
//  manager, pas seulement la dernière. La règle pure (`unterschriftMeldungen`).
// ============================================================
import { describe, it, expect } from "vitest";
import { unterschriftMeldungen } from "../teilen.js";
import { LNW_VORLAGE_ID } from "../../lnwVordruck.js";
import { LNW_INFRAGO } from "../../kunden.js";

const dok = { id: "dok-526", wurzel: "dok-526", version: 2, vorlage: LNW_VORLAGE_ID(LNW_INFRAGO),
  zustand: "Entwurf", erstelltAm: "2026-10-09T08:00:00.000Z", unterschriften: [] };

describe("526 ② · une cloche par signature intermédiaire", () => {
  it("une cloche « info » par profil qui tient la vue ln, qui nomme le signataire et ce qui reste", () => {
    const m = unterschriftMeldungen(dok, null, ["lnb", "master"], { name: "Bauüberwacher Muster", offen: 2 });
    expect(m.map((x) => x.an)).toEqual(["dispo:lnb", "dispo:master"]);
    expect(m[0]).toMatchObject({ id: "dokument-unterschrift-dok-526-lnb", typ: "dokument_unterschrieben",
      prioritaet: "info", dokumentId: "dok-526", ziel: { view: "ln" } });
    expect(m[0].text).toBe("Unterschrieben von: Bauüberwacher Muster. Noch offen: 2.");
  });

  it("l'id ne dépend pas du signataire : la signature suivante remplace la cloche", () => {
    const a = unterschriftMeldungen(dok, null, ["lnb"], { name: "A Muster", offen: 2 });
    const b = unterschriftMeldungen(dok, null, ["lnb"], { name: "B Muster", offen: 1 });
    expect(a[0].id).toBe(b[0].id);
  });

  it("sans signataire nommé, rien ne sonne ; un reste inconnu ne s'invente pas", () => {
    expect(unterschriftMeldungen(dok, null, ["lnb"], { name: "" })).toEqual([]);
    expect(unterschriftMeldungen(dok, null, ["lnb"], { name: "A Muster", offen: null })[0].text)
      .toBe("Unterschrieben von: A Muster.");
  });
});
