// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A10 : ORPHELINS ET CASCADES
//
//  Le dossier (III, A10) : « Supprimer un type que des documents portent ;
//  supprimer un Mitarbeiter aux documents vivants ; le medical loeschbar
//  (74) laisse-t-il une trace de son EXISTENCE sans son CONTENU. »
//
//  FRONTIERE R22 (les fiches / le Datencenter) prouvee de CE cote : le
//  retrait d'un homme atteint aussi ses Nachweise (`state:qualis`), qui ne
//  sont PAS dans state:verwaltung. Ce banc prouve que la cascade part d'ici
//  et arrive la-bas ; R22 prouve que l'ecran des « Mitarbeiter-Dokumente »
//  ne montre plus l'archive.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository, QUALIS_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { laeuftAbListe, nichtPlanbar } from "../logic.js";

const NOW = new Date("2026-09-03T09:00:00");
const MA = [{ id: "P-A10-ma", name: "P-A10, Max" }];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R07 · A10 — rien ne s'orpheline en silence", () => {
  it("① un type que des documents portent ne part PAS ; le meme type redevient supprimable des que le document est retire", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A10-Typ", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A10-ma", typId: t.id, ablaufAm: "2027-01-01" });
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung"))
      .rejects.toThrow(/Noch 1 Dokument/);
    // Le refus NOMME combien de documents s'y opposent — l'humain sait quoi faire.
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung")).toBe(true);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen).toHaveLength(0);
    // Le document supprime est archive, pas detruit — et son typId ne designe plus rien.
    expect(u.maDokumente).toHaveLength(1);
    expect(u.maDokumente[0].deletedAt).toBeTruthy();
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW),
      "un document supprime dont le type n'existe plus ne bloque personne").toHaveLength(0);
  });

  it("② le retrait d'un Mitarbeiter archive ses documents ET ses Nachweise (frontiere R22), avec une ligne par piece", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A10-Bahnarzt", kategorie: "medizinisch", pflicht: true });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A10-ma", typId: t.id, ablaufAm: "2026-09-20",
      pruefung: { status: "geprueft", wer: "P-Verwaltung" } });
    // Deux Nachweise chez le voisin (state:qualis) — cle hors de state:verwaltung.
    await sSet(QUALIS_KEY, [
      { id: "P-A10-q1", maId: "P-A10-ma", name: "P-A10-Nachweis-1", ablauf: "2026-11-01" },
      { id: "P-A10-q2", maId: "P-A10-ma", name: "P-A10-Nachweis-2", ablauf: "2027-01-01" },
      { id: "P-A10-q3", maId: "P-A10-autre", name: "P-A10-Nachweis-3", ablauf: "2027-01-01" },
    ]);

    let u = await verwaltungRepository.uebersicht();
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW), "avant : l'echeancier alarme").toHaveLength(1);

    const r = await verwaltungRepository.mitarbeiterEntfernt("P-A10-ma", "P-Verwaltung", null, "Banc: Austritt");
    // 03.09.2026 — la cascade dit maintenant CINQ chiffres : elle atteint aussi
    // la file de l'Einsatzleitung, les Urlaub/Krank et le magasin de R18.
    // 05.09.2026, S33 — et trois de plus : Fahrgemeinschaft, Unterkunft, Material.
    expect(r).toEqual({ archiviert: 1, nachweise: 2, freigaben: 0, antraege: 0, sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, bettenGesperrt: 0, material: 0, glocken: 1 });   // T11 (24.10) : la neuvieme branche a trouve UNE cloche orpheline dans ce decor meme — le defaut mesure, pince ici par un banc qui existait deja

    u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente[0].archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(laeuftAbListe(u.maDokumente, u.dokumentTypen, [], NOW), "n430 : l'alarme redescend").toHaveLength(0);
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung"), "le type n'est plus verrouille").toBe(true);

    const q = await sGet(QUALIS_KEY, []);
    expect(q.filter((x) => x.deletedAt).map((x) => x.id).sort(), "la cascade s'arrete aux siens").toEqual(["P-A10-q1", "P-A10-q2"]);
    expect(q.find((x) => x.id === "P-A10-q3").deletedAt, "l'autre homme n'est pas touche").toBeUndefined();

    const spuren = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "nachweis_archiviert");
    expect(spuren, "n158 : une ligne PAR piece, pas une ligne pour le lot").toHaveLength(2);
    expect(spuren[0].grund).toBe("Mitarbeiter entfernt");
  });

  it("③ la cascade est best-effort : un magasin voisin illisible ne fait PAS echouer le retrait ici", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A10-Schein", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A10-ma", typId: t.id, ablaufAm: "2026-09-20" });
    await sSet(QUALIS_KEY, "ceci-n-est-pas-une-liste");
    const r = await verwaltungRepository.mitarbeiterEntfernt("P-A10-ma", "P-Verwaltung", null, "Banc: Austritt");
    expect(r.archiviert, "le geste de MON territoire aboutit").toBe(1);
    expect(r.nachweise, "et il DIT que rien n'a ete archive chez le voisin").toBe(0);
  });

  it("④ Wortlaut 74 — le medical est loeschbar : le CONTENU part, l'EXISTENCE reste (Verlauf + document archive)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A10-Attest", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A10-ma", typId: t.id, ablaufAm: "2027-02-02",
      dateiId: "P-A10-datei", fname: "P-A10-attest.pdf", notiz: "P-A10 contenu sensible",
    });
    // Avant : le contenu vit dans la Personalakte, PAS dans state:verwaltung.
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(JSON.stringify(S), "n403 : state:verwaltung ne porte que le planifiable").not.toContain("P-A10-attest.pdf");
    const A = await sGet(PERSONALAKTE_KEY, null);
    expect(A.dokumente[d.id].fname).toBe("P-A10-attest.pdf");
    expect(A.dokumente[d.id].notiz).toBe("P-A10 contenu sensible");

    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    const arch = u.maDokumente.find((x) => x.id === d.id);
    expect(arch.deletedAt, "l'existence de la piece reste lisible").toBeTruthy();
    const spur = (await verlaufListe("verwaltung")).find((e) => e.aktion === "dokument_geloescht");
    expect(spur, "la suppression se dit").toBeTruthy();
    expect(JSON.stringify(spur), "et elle ne recopie pas le contenu medical dans le journal").not.toContain("contenu sensible");
    expect(nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen, NOW),
      "un medical supprime ne bloque plus (le type n'est pas Pflicht)").toHaveLength(0);
  });

  it("⑤ un document dont le Mitarbeiter n'existe plus DIT qu'il manque — il ne se maquille pas en nom (n218)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A10-Verschwunden", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A10-fantome", typId: t.id, ablaufAm: "2026-09-10" });
    const u = await verwaltungRepository.uebersicht();
    const [zeile] = laeuftAbListe(u.maDokumente, u.dokumentTypen, MA, NOW);
    expect(zeile.maFehlt, "l'echec du lookup est un FAIT, il se dit").toBe(true);
    expect(zeile.maName).toBe("P-A10-fantome");
  });
});
