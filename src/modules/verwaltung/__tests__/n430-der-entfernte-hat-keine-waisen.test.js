// ------------------------------------------------------------
//  DÉFAUT n°430 (K-0427, 29.08) — SUPPRIMER UN MITARBEITER LAISSAIT SES
//  DOCUMENTS ORPHELINS ET VERROUILLAIT LEUR TYP POUR TOUJOURS.
//
//  MESURÉ EN PRODUCTION (r07-a10-mitarbeiter-mit-dokumenten-probe.mjs) :
//  Mitarbeiter jetable + Dokumenttyp jetable + document à échéance dans
//  20 jours → « LÄUFT DEMNÄCHST AB (1) » ; Mitarbeiter supprimé par l'écran
//  Stammdaten (mot LÖSCHEN) → il disparaît de app:stammdaten, MAIS son
//  document reste vivant dans state:verwaltung.maDokumente : l'alarme reste
//  à (1) pour toujours, aucun écran n'y mène plus, et la suppression du
//  Dokumenttyp est REFUSÉE (n°70 compte les documents vivants).
//
//  DÉCISION DE WILFRID (02.09) : archiver — deletedAt comme dokumentLoeschen,
//  et une ligne au Verlauf par document. Rien n'est détruit.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { laeuftAbListe, nichtPlanbar } from "../logic.js";

const iso = (t) => {
  const d = new Date(Date.now() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("n°430 — les documents partent avec le Mitarbeiter, archivés et tracés", () => {
  it("① l'alarme redescend, le typ redevient supprimable, rien n'est perdu", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N430-TYP", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-430", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    const mitarbeiter = [{ id: "ma-430", name: "P-N430-MA" }];
    let u = await verwaltungRepository.uebersicht();
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, mitarbeiter), "avant : l'alarme compte 1").toHaveLength(1);
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung")).rejects.toThrow(/erst entfernen/i);

    const r = await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung");
    expect(r.archiviert).toBe(1);

    u = await verwaltungRepository.uebersicht();
    const d = u.maDokumente.find((x) => x.mitarbeiterId === "ma-430");
    expect(d.deletedAt, "archivé, pas détruit").toBeTruthy();
    expect(d.archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, []), "K-0427 : l'alarme ne redescendait jamais").toHaveLength(0);
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung"), "K-0427 : le typ était verrouillé pour toujours").toBe(true);

    const ev = (await verlaufListe("verwaltung")).find((e) => e.aktion === "dokument_archiviert" && e.ref === d.id);
    expect(ev, "une ligne par document archivé").toBeTruthy();
    expect(ev.grund).toBe("Mitarbeiter entfernt");
    expect(ev.details).toEqual({ mitarbeiterId: "ma-430", typId: t.id });
  });

  it("② sans document vivant, le geste ne fait rien et ne trace rien", async () => {
    expect(await verwaltungRepository.mitarbeiterEntfernt("ma-inconnu", "Verwaltung")).toEqual({ archiviert: 0 });
    expect(await verwaltungRepository.mitarbeiterEntfernt(null)).toEqual({ archiviert: 0 });
    expect((await verlaufListe("verwaltung")).filter((e) => e.aktion === "dokument_archiviert")).toHaveLength(0);
  });

  it("③ les documents des AUTRES ne bougent pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N430-B", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-a", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-b", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    await verwaltungRepository.mitarbeiterEntfernt("ma-a", "Verwaltung");
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.filter((x) => !x.deletedAt).map((x) => x.mitarbeiterId)).toEqual(["ma-b"]);
    expect(nichtPlanbar([{ id: "ma-b", name: "B" }], u.maDokumente, u.dokumentTypen, {})).toHaveLength(0);
  });

  it("④ KETTE — la suppression à l'écran Stammdaten appelle la cascade", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("verwaltungRepository.mitarbeiterEntfernt(m.id");
    expect(app, "la boîte le DIT").toContain("Dokumente werden archiviert");
  });
});
