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
//  DÉCISION DE PROPRIETAIRE (02.09) : archiver — deletedAt comme dokumentLoeschen,
//  et une ligne au Verlauf par document. Rien n'est détruit.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { laeuftAbListe, nichtPlanbar } from "../logic.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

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
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Banc: geprüfte Löschung")).rejects.toThrow(/erst entfernen/i);

    const r = await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    expect(r.archiviert).toBe(1);

    u = await verwaltungRepository.uebersicht();
    const d = u.maDokumente.find((x) => x.mitarbeiterId === "ma-430");
    expect(d.deletedAt, "archivé, pas détruit").toBeTruthy();
    expect(d.archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, []), "K-0427 : l'alarme ne redescendait jamais").toHaveLength(0);
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Banc: geprüfte Löschung"), "K-0427 : le typ était verrouillé pour toujours").toBe(true);

    const ev = (await verlaufListe("verwaltung")).find((e) => e.aktion === "dokument_archiviert" && e.ref === d.id);
    expect(ev, "une ligne par document archivé").toBeTruthy();
    expect(ev.grund).toBe("Mitarbeiter entfernt");
    expect(ev.details).toEqual({ mitarbeiterId: "ma-430", typId: t.id });
  });

  // 02.09.2026 — décision de Proprietaire, les 245 : la cascade du retrait atteint
  // désormais AUSSI les Nachweise (`state:qualis`), archivés comme les
  // Dokumente. Le geste rend donc deux comptes, `archiviert` ET `nachweise` —
  // ce `toEqual` protégeait la forme d'avant. Il est adapté, pas supprimé :
  // « rien à archiver » reste « rien n'est fait, rien n'est tracé ».
  // 03.09.2026 — MÊME ADAPTATION, MÊME RAISON : la cascade va maintenant
  // jusqu'à la file de l'Einsatzleitung (`freigaben`), jusqu'aux Urlaub/Krank
  // de `state:antraege` (`antraege`) et jusqu'au magasin de R18 (`sonstige`).
  // Le compte rendu DIT ses cinq chiffres, y compris à zéro (doctrine A10 :
  // « le compte rendu le dit »).
  // 14.11.2026, UK-11 (décision du propriétaire, interrupteur unterkunft:austritt_monat_zu
  // AUS) — MÊME ADAPTATION, MÊME RAISON : un séjour dont le mois est clos garde son lit au
  // lieu de faire échouer tout le retrait ; le compte rendu dit ce nombre (`bettenGesperrt`),
  // y compris à zéro. Aucune assertion retirée : la forme est complétée, pas desserrée.
  // 05.09.2026, scénario S33 — MÊME ADAPTATION, MÊME RAISON, une fois de plus :
  // la cascade atteint désormais aussi la Fahrgemeinschaft, l'Unterkunft et le
  // Material. Le compte rendu dit ses NEUF chiffres, y compris à zéro.
  it("② sans document vivant, le geste ne fait rien et ne trace rien", async () => {
    expect(await verwaltungRepository.mitarbeiterEntfernt("ma-inconnu", "Verwaltung", null, "Banc: Austritt")).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 0 });
    expect(await verwaltungRepository.mitarbeiterEntfernt(null, null, null, "Banc: Austritt")).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 0 });
    expect((await verlaufListe("verwaltung")).filter((e) => e.aktion === "dokument_archiviert")).toHaveLength(0);
    expect((await verlaufListe("verwaltung")).filter((e) => e.aktion === "nachweis_archiviert")).toHaveLength(0);
  });

  it("③ les documents des AUTRES ne bougent pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N430-B", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-a", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-b", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    await verwaltungRepository.mitarbeiterEntfernt("ma-a", "Verwaltung", null, "Banc: Austritt");
    const u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente.filter((x) => !x.deletedAt).map((x) => x.mitarbeiterId)).toEqual(["ma-b"]);
    expect(nichtPlanbar([{ id: "ma-b", name: "B" }], u.maDokumente, u.dokumentTypen, {})).toHaveLength(0);
  });

  it("④ KETTE — la suppression à l'écran Stammdaten appelle la cascade", () => {
    const app = quelle();
    expect(app).toContain("verwaltungRepository.mitarbeiterEntfernt(m.id", null, null, "Banc: Austritt");
    expect(app, "la boîte le DIT").toContain("Dokumente werden archiviert");
  });
});

// ------------------------------------------------------------
//  02.09.2026 — DÉCISION DE PROPRIETAIRE, LES 245 : LA CASCADE VA AUSSI AUX
//  NACHWEISE (`state:qualis`).
//
//  CE QUE CELA REMPLACE : la doctrine du n°168, écrite au-dessus du `del` des
//  Stammdaten — « le retrait EMPORTE les réglages propres à la personne […] et
//  LAISSE les faits — plan, Verlauf, NACHWEISE, paie déjà produite ». Les
//  Nachweise y étaient nommément du côté de ce qui reste.
//
//  CE QUI L'A RENVERSÉE (mesure R22) : la catégorie « Mitarbeiter-Dokumente »
//  du Datencenter est nourrie par DEUX sources — verwaltung.maDokumente ET
//  state:qualis. Le n°430 n'archivait que la première. Le Nachweis de l'homme
//  retiré restait donc au centre avec un `maId` qui ne désigne plus personne,
//  pendant que le seul écran capable de l'effacer (ZertPflege) ne montre plus
//  jamais un homme absent de la liste : invisible là où on l'effacerait,
//  visible là où on ne peut rien en faire — l'angle mort que le n°168 dénonce
//  lui-même, rejoué sur une autre table.
// ------------------------------------------------------------
describe("02.09 — le retrait atteint aussi les Nachweise, archivés et tracés", () => {
  const nachweise = () => ([
    { id: "q-430-1", maId: "ma-430", name: "Sehtest G25", ablauf: "2027-01-31", fileId: "f7", fname: "Sehtest.pdf", von: "Disposition" },
    { id: "q-430-2", maId: "ma-430", name: "SAKRA", ablauf: "", fileId: "f8", fname: "Sakra.pdf", von: "Disposition" },
    { id: "q-430-3", maId: "ma-bleibt", name: "Sehtest G25", ablauf: "2027-02-28", fileId: "f9", fname: "B.pdf", von: "Disposition" },
  ]);

  it("① les Nachweise de l'homme retiré sont archivés — pas détruits", async () => {
    await sSet("state:qualis", nachweise());
    const r = await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    expect(r.nachweise, "deux Nachweise partent avec lui").toBe(2);
    const q = await sGet("state:qualis", []);
    expect(q, "rien n'est détruit : les trois lignes sont toujours là").toHaveLength(3);
    for (const id of ["q-430-1", "q-430-2"]) {
      const n = q.find((x) => x.id === id);
      expect(n.deletedAt, `${id} archivé`).toBeTruthy();
      expect(n.archiviertGrund).toBe("mitarbeiter_entfernt");
      expect(n.fileId, "le fichier reste relisible").toBeTruthy();
    }
  });

  it("② le Nachweis d'un AUTRE homme ne bouge pas", async () => {
    await sSet("state:qualis", nachweise());
    await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    const q = await sGet("state:qualis", []);
    expect(q.filter((x) => !x.deletedAt).map((x) => x.id)).toEqual(["q-430-3"]);
  });

  it("③ n°158 — une ligne au Verlauf par Nachweis, qui nomme l'homme et la pièce", async () => {
    await sSet("state:qualis", nachweise());
    await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    const ev = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "nachweis_archiviert");
    expect(ev, "deux pièces archivées, deux lignes").toHaveLength(2);
    const un = ev.find((e) => e.ref === "q-430-1");
    expect(un.grund).toBe("Mitarbeiter entfernt");
    expect(un.vorher, "ce que la pièce promettait avant de partir").toBe("2027-01-31");
    expect(un.details).toEqual({ mitarbeiterId: "ma-430", bezeichnung: "Sehtest G25", fname: "Sehtest.pdf" });
  });

  it("④ le geste est idempotent : rejouer le retrait n'archive rien deux fois", async () => {
    await sSet("state:qualis", nachweise());
    await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    const zweitens = await verwaltungRepository.mitarbeiterEntfernt("ma-430", "Verwaltung", null, "Banc: Austritt");
    expect(zweitens).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 0 });
    expect((await verlaufListe("verwaltung")).filter((e) => e.aktion === "nachweis_archiviert")).toHaveLength(2);
  });

  it("⑤ un homme sans Nachweis : le geste des Dokumente n'en souffre pas", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-N430-Q", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ma-ohne", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(20) });
    expect(await verwaltungRepository.mitarbeiterEntfernt("ma-ohne", "Verwaltung", null, "Banc: Austritt")).toEqual({ archiviert: 1, nachweise: 0, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 0 });
  });
});
