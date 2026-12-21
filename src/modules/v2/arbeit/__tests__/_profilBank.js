// Banc commun « concept 11 · un profil » (C2-EQUIPES). Chaque fichier profil-<id>.test.js l'appelle avec SES attentes.
import { describe, it, expect, afterEach } from "vitest";
import { profilArbeit } from "../profile15.js";
import * as tor from "../index.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const SCHMUTZ = { betrag_eur: 1234.56, lohn_betrag: 999, grund: "Krankheit", stadt: "Leipzig", name: "Muster" };

export function profilBank({ profil, name, frage, ersteAktion, keys, einheiten, manuell = false, vertreter = "teamleiter" }) {
  describe(`concept 11 · 11.1 · Profil ${name} (${profil})`, () => {
    afterEach(() => schalterLeserSetzen(null));

    it("Frage, erste Aktion und verfolgtes Ergebnis = Tabelle §11", () => {
      const r = profilArbeit(profil);
      expect(r.name).toBe(name);
      expect(r.frage).toBe(frage);
      expect(r.ersteAktion).toBe(ersteAktion);
      expect(r.ergebnisse.map((e) => e.key)).toEqual(keys);
      expect(r.ergebnisse.map((e) => e.einheit)).toEqual(einheiten);
      expect(r.rechteZusaetzlich).toEqual([]);
      expect(r.manuell).toBe(manuell);
      expect(r.automatisch).toBe(!manuell);
    });

    it("nicht gelesen / nicht gemessen / gemessen — nie 0 erfunden", () => {
      expect(profilArbeit(profil).ergebnisse.every((e) => e.stand === "nicht gelesen" && e.wert === null)).toBe(true);
      const leer = profilArbeit(profil, { fakten: {} }).ergebnisse;
      expect(leer.every((e) => e.stand === "nicht gemessen" && e.wert === null)).toBe(true);
      const fakten = Object.fromEntries(keys.map((k, i) => [k, i === 0 ? 0 : i * 7]));
      fakten[keys[keys.length - 1]] = "viel";
      const r = profilArbeit(profil, { fakten }).ergebnisse;
      expect(r[0]).toMatchObject({ wert: 0, stand: "gemessen" });
      if (keys.length > 2) expect(r[1]).toMatchObject({ wert: 7, stand: "gemessen" });
      expect(r[r.length - 1]).toMatchObject({ wert: null, stand: "nicht gemessen" });
      expect(profilArbeit(profil, { fakten: { [keys[0]]: -3 } }).ergebnisse[0].stand).toBe("nicht gemessen");
    });

    it("kein Betrag, kein Grund, keine Stadt, kein Name tritt aus", () => {
      const s = JSON.stringify(profilArbeit(profil, { fakten: { ...SCHMUTZ, [keys[0]]: 4 } }));
      for (const v of ["1234.56", "999", "Krankheit", "Leipzig", "Muster"]) expect(s).not.toContain(v);
    });

    it("11.1 : gelesen ≠ erledigt ; nur das Profil oder sein berechtigter Vertreter bestätigt", () => {
      expect(profilArbeit(profil, { ereignisse: [{ art: "gelesen", profil: "chefin" }] })).toMatchObject({ status: "gelesen", aktion: { gelesen: true, erledigt: false } });
      const fremd = profilArbeit(profil, { ereignisse: [{ art: "bestaetigt", profil: "fremd" }] });
      expect(fremd.status).toBe("offen");
      expect(fremd.aktion.abgelehnt).toEqual([{ profil: "fremd", grund: "Profil nicht berechtigt: zählt nicht als erledigt." }]);
      expect(profilArbeit(profil, { ereignisse: [{ art: "bestaetigt", profil }] })).toMatchObject({ status: "erledigt", aktion: { bestaetigtVon: profil } });
      const ev = [{ art: "bestaetigt", profil: vertreter }];
      expect(profilArbeit(profil, { ereignisse: ev, vertreter: { profil: vertreter, recht: true } }).status).toBe("erledigt");
      expect(profilArbeit(profil, { ereignisse: ev, vertreter: { profil: vertreter, recht: false } }).status).toBe("offen");
    });

    it("Schlüssel AUS → null ; an → dasselbe Ergebnis wie der Motor", () => {
      expect(tor.profil(profil, { fakten: {} })).toBeNull();
      schalterLeserSetzen(() => ({ [tor.V2_ARBEIT_SCHALTER]: "an" }));
      expect(tor.profil(profil, { fakten: {} })).toEqual(profilArbeit(profil, { fakten: {} }));
    });
  });
}
