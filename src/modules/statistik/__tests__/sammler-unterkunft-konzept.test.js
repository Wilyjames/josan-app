// ============================================================
//  STATISTIK × UNTERKUNFT — le concept 07.08 dans le collecteur.
//
//  §14 : une maison, plusieurs Baustellen → le loyer s'éclate par
//  Zuordnung (part à id STABLE `unterkunft:zuordnung:<id>:<monat>`), et le
//  Leerstand reste une position VISIBLE (`unterkunft:leerstand:<uId>:<monat>`),
//  jamais répartie en douce. Sans Zuordnung : le regard historique intact.
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusUnterkunft } from "../sammler.js";

const HAUS = { id: "uk-1", name: "Pension Speyer", baustelle: "Speyer Bf",
  plaetze: 10, kostenMonat: 3000, vertragsBeginn: "2026-08-01" };

const Z = (o = {}) => ({ id: "z-1", unterkunftId: "uk-1", baustelle: "Speyer Bf",
  von: "2026-08-01", bis: "", geplant: 6, tatsaechlich: 6, ...o });

describe("sans Zuordnung — le regard historique ne bouge pas", () => {
  it("une position par mois, id stable, chantier nommé par le logement", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-09" });
    expect(out.map((p) => p.id)).toEqual(["unterkunft:uk-1:2026-08", "unterkunft:uk-1:2026-09"]);
    expect(out[0].betrag).toBe(3000);
    // 04.11.2026 · AUD-D17-009 — personne n'occupe la maison (ni Zuordnung ni
    // Belegung) : l'Übersicht la dit 100 % leer, la Statistik aussi (règle de
    // la simulation s.164/177) — Leerstand, Gemeinkosten, non réparti. L'id
    // reste stable ; le chantier de rattachement reste NOMMÉ.
    expect(out[0].baustelle).toBe(null);
    expect(out[0].leerstand).toBe(true);
    expect(out[0].wirkung).toBe("nicht_umlegen");
    expect(out[0].heimatBaustelle).toBe("Speyer Bf");
  });
});

describe("avec Zuordnungen — §14, l'éclatement par Baustelle", () => {
  it("deux chantiers sous un toit : parts à ids stables + Leerstand visible", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-08",
      unterkunftZuordnungen: [
        Z({ id: "z-1", baustelle: "Speyer Bf", geplant: 6, tatsaechlich: 6 }),
        Z({ id: "z-2", baustelle: "Worms", geplant: 2, tatsaechlich: 2 }),
      ] });
    const ids = out.map((p) => p.id).sort();
    expect(ids).toEqual([
      "unterkunft:leerstand:uk-1:2026-08",
      "unterkunft:zuordnung:z-1:2026-08",
      "unterkunft:zuordnung:z-2:2026-08",
    ]);
    const speyer = out.find((p) => p.id.includes("z-1"));
    const worms = out.find((p) => p.id.includes("z-2"));
    const leer = out.find((p) => p.leerstand);
    expect(speyer.betrag).toBe(1800);
    expect(speyer.baustelle).toBe("Speyer Bf");
    expect(worms.betrag).toBe(600);
    expect(leer.betrag, "8 têtes sur 10 places : 20 % du loyer à vide").toBe(600);
    expect(leer.baustelle, "le Leerstand ne se répartit sur AUCUN chantier").toBe(null);
    expect(leer.wirkung, "§B.4 : classé Gemeinkosten — visible, jamais réparti").toBe("nicht_umlegen");
    // Le total redonne exactement le loyer du mois — rien ne se perd.
    const somme = out.reduce((s, p) => s + p.betrag, 0);
    expect(Math.round(somme * 100) / 100).toBe(3000);
  });

  it("règle du concept : des places réservées non utilisées glissent vers le Leerstand", () => {
    // 6 planifiés mais 2 venus (Schichten stornierten) : le coût réel suit
    // les TÊTES présentes — le reste est du Leerstand assumé, pas caché.
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-08",
      unterkunftZuordnungen: [Z({ geplant: 6, tatsaechlich: 2 })] });
    const teil = out.find((p) => p.id.includes("zuordnung"));
    const leer = out.find((p) => p.leerstand);
    expect(teil.betrag, "2/10 places utilisées").toBe(600);
    expect(leer.betrag).toBe(2400);
  });

  it("une Zuordnung beendet ne tire plus de coût", () => {
    const out = kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-08",
      unterkunftZuordnungen: [Z({ beendet: true })] });
    expect(out.map((p) => p.id), "retour au regard historique").toEqual(["unterkunft:uk-1:2026-08"]);
  });
});

describe("avec Vertrag — le Soll du mois et les mois de vie", () => {
  it("le contrat actif fait le Soll (Miete + Nebenkosten), même sans kostenMonat", () => {
    const haus = { id: "uk-2", name: "Wohnung Worms", plaetze: 4 }; // pas de kostenMonat
    const out = kostenAusUnterkunft({ unterkuenfte: [haus] }, { bisMonat: "2026-09",
      unterkunftVertraege: [{ id: "v-1", unterkunftId: "uk-2",
        von: "2026-08-01", bis: "2026-12-31", betrag: 900, nebenkosten: 100 }] });
    expect(out.map((p) => p.id)).toEqual(["unterkunft:uk-2:2026-08", "unterkunft:uk-2:2026-09"]);
    expect(out[0].betrag).toBe(1000);
  });

  it("un contrat Beendet ne fait plus courir le loyer", () => {
    const haus = { id: "uk-3", name: "X", plaetze: 2 };
    const out = kostenAusUnterkunft({ unterkuenfte: [haus] }, { bisMonat: "2026-09",
      unterkunftVertraege: [{ id: "v-2", unterkunftId: "uk-3", status: "Beendet",
        von: "2026-08-01", bis: "2026-08-31", betrag: 900 }] });
    // R33 : clos au 31.08 (le terme que `beenden` pose) — août reste dû,
    // septembre ne court plus.
    expect(out.map((p) => p.id), "aucun Soll après le terme — le contrat est clos")
      .toEqual(["unterkunft:uk-3:2026-08"]);
  });
});
