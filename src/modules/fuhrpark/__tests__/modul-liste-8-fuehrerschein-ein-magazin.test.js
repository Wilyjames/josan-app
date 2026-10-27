// ============================================================
//  27.10.2026 — LISTE DES MODULES DE WILFRID, n°8 : le Führerschein vivait
//  dans DEUX magasins. Le Fuhrpark (« FÜHRERSCHEIN-DATENBANK »,
//  state:fuhrpark.fuehrerscheine) prenait sa date « gültig bis » à la main ;
//  Dokumente & Scheine (state:verwaltung, type « Führerschein ») prenait le
//  scan, l'Ablauf et ses alertes à 30 et 7 jours. Deux dates pour le même
//  papier : renouvelé d'un côté, le permis restait « abgelaufen » de l'autre,
//  et la remise des clés refusait sur la date oubliée.
//
//  Désormais l'Ablauf ne se saisit QUE dans Dokumente & Scheine. Le Fuhrpark
//  garde ce qui est à lui — numéro, classe, contrôle du Halter (qui, quand),
//  voiture privée — et LIT la date du document : ses portes (Zuordnung,
//  période, remise QR, Fahrgemeinschaft, assistant) jugent sur elle. Une
//  fiche ancienne sans document garde sa date jusqu'à ce qu'un document
//  arrive ; rien n'est effacé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fuehrerscheineMitDokumenten, fuehrerscheinStatus } from "../logic.js";
import { fuhrparkRepository } from "../repository.js";
import { sSet, sGet } from "../../../lib/storage.js";

const V = (docs) => ({
  dokumentTypen: [{ id: "dt-fs", name: "Führerschein", kategorie: "schein" }, { id: "dt-sipo", name: "SiPO-Schein", kategorie: "schein" }],
  maDokumente: docs,
});
const doc = (id, ma, ablaufAm, extra = {}) => ({ id, mitarbeiterId: ma, typId: "dt-fs", ausgestelltAm: "2020-01-01", ablaufAm, deletedAt: null, ...extra });

describe("n°8 — ein Führerschein, ein Magazin", () => {
  it("das Dokument trägt die Gültigkeit, der Fuhrpark behält Nummer, Klasse, Kontrolle", () => {
    const fp = { anna: { nummer: "F-1", klasse: "B", gueltigBis: "2020-01-01", geprueftAm: "2026-10-01", privatAuto: true } };
    const r = fuehrerscheineMitDokumenten(fp, V([doc("d1", "anna", "2031-05-01")]));
    expect(r.anna).toMatchObject({ nummer: "F-1", klasse: "B", privatAuto: true, geprueftAm: "2026-10-01", gueltigBis: "2031-05-01", dokumentId: "d1" });
    expect(fuehrerscheinStatus(r.anna, new Date("2026-10-27T10:00:00Z")).status).toBe("gueltig");
    expect(fp.anna.gueltigBis, "die Fiche selbst wird nicht verändert").toBe("2020-01-01");
  });

  it("der neueste Schein zählt, gelöschte und fremde Typen nicht", () => {
    const r = fuehrerscheineMitDokumenten({}, V([
      doc("alt", "bo", "2025-01-01", { ausgestelltAm: "2010-01-01" }),
      doc("neu", "bo", "2040-01-01", { ausgestelltAm: "2025-01-01" }),
      doc("weg", "bo", "2099-01-01", { ausgestelltAm: "2026-01-01", deletedAt: "2026-02-01" }),
      { id: "sipo", mitarbeiterId: "cem", typId: "dt-sipo", ablaufAm: "2030-01-01" },
    ]));
    expect(r.bo).toMatchObject({ dokumentId: "neu", gueltigBis: "2040-01-01" });
    expect(fuehrerscheinStatus(r.bo, new Date("2026-10-27T10:00:00Z")).fahrbereit, "ein Schein im Register genügt, auch ohne Nr. im Fuhrpark").toBe(true);
    expect(r.cem).toBeUndefined();
  });

  it("ohne Dokument bleibt die alte Fiche wie sie ist", () => {
    const fp = { dan: { nummer: "F-9", gueltigBis: "2024-01-01" } };
    expect(fuehrerscheineMitDokumenten(fp, null)).toEqual(fp);
    expect(fuehrerscheineMitDokumenten(fp, V([]))).toEqual(fp);
  });

  describe("die Türen lesen das Dokument", () => {
    beforeEach(async () => {
      await sSet("state:verwaltung", V([doc("d-e", "ede", "2032-01-01")]));
      await sSet("state:fuhrpark", { fahrzeuge: [], zuordnungen: [], fuehrerscheine: { ede: { nummer: "F-7", klasse: "B", gueltigBis: "2019-01-01" } } });
    });
    it("uebersicht() gibt den wirksamen Schein", async () => {
      const u = await fuhrparkRepository.uebersicht();
      expect(u.fuehrerscheine.ede).toMatchObject({ gueltigBis: "2032-01-01", dokumentId: "d-e", nummer: "F-7" });
    });
    it("Speichern im Fuhrpark ohne Datum überschreibt die alte Fiche-Datum nicht", async () => {
      await fuhrparkRepository.fuehrerscheinSetzen("ede", { nummer: "F-8", klasse: "B", rolle: "fuhrpark" });
      const S = await sGet("state:fuhrpark", null);
      expect(S.fuehrerscheine.ede).toMatchObject({ nummer: "F-8", gueltigBis: "2019-01-01" });
    });
  });

  it("das Fuhrpark-Formular nimmt kein Ablaufdatum mehr an", () => {
    const S = fs.readFileSync(path.resolve(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
    expect(S).not.toContain("onChange={(e) => setEdit({ ...edit, gueltigBis: e.target.value })}");
    expect(S).toContain('data-testid="fs-ablauf-aus-dokumenten"');
  });
});
