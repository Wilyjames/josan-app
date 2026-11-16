// ============================================================
//  PR-verw-c-06 et PR-verw-c-07 (M2.p-verw-c, 11.11.2026) — ROUGES VOULUS.
//  Même famille : un geste écrit DEUX clés ; un autre poste écrit la 2e clé entre-temps ; la 2e écriture
//  tombe en collision ; `mitWiederholung` (src/lib/storage.js:1691) rejoue le geste ENTIER sur un état
//  où la 1re écriture est déjà faite.
//
//  PR-verw-c-06 · Unterkunft › Häuser › supprimer une maison (src/modules/unterkunft/repository.js:182, :190, :221)
//    ① A supprime « Haus Nord » : sSet(state:unterkuenfte) passe.  ② B vient d'écrire une Zuordnung : le
//    sSet(state:unterkunft_zuordnungen) de A tombe en collision.  ③ Rejeu : la maison n'y est plus → `if (!u) return false`.
//    Obtenu : maison supprimée, sa Zuordnung reste (orpheline : part de loyer sur une maison inexistante),
//    aucune ligne « geloescht » au Verlauf, le geste rend `false`. Attendu : 0 Zuordnung de cette maison.
//    À verdir : écrire les Zuordnungen AVANT la liste des maisons (la clé qui porte la garde en dernier), ou, au
//    rejeu sans maison, finir la cascade pour l'id demandé au lieu de `return false`.
//
//  PR-verw-c-07 · Verwaltung › Personal › Dokument/Schein neuf (src/modules/verwaltung/repository.js:823-825, :844, :848, :854)
//    ① A dépose un Schein : sSet(state:personalakte) passe (id neuf `uid()`).  ② B écrit state:verwaltung : collision.
//    ③ Rejeu : la clef `clientRequestId` n'est cherchée que dans `S.maDokumente` → un NOUVEL id est frappé.
//    Obtenu : 1 document au registre, 2 entrées dans state:personalakte.dokumente ; l'orpheline garde
//    dateiId, fname et notiz (pièce de personnel qu'aucun effacement n'atteindra). Attendu : 1 entrée.
//    À verdir : frapper l'id UNE fois hors du geste rejoué (`dok.id || idAus(clientRequestId)`), ou chercher
//    aussi la clef dans l'Akte ; ou écrire state:verwaltung d'abord.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const kollision = vi.hoisted(() => ({ einmal: null }));
vi.mock("../../lib/storage.js", async (original) => {
  const m = await original();
  return { ...m, async sSet(key, ...rest) {   // l'autre poste a écrit cette clé : UNE collision, puis le magasin répond
    if (kollision.einmal && key === kollision.einmal) { kollision.einmal = null; const k = new Error("Kollision (veraltet): " + key); k.kollision = true; throw k; }
    return m.sSet(key, ...rest); } };
});
const { MEM, setDemo } = await import("../../lib/storage.js");
const { unterkunftRepository, unterkunftZuordnungRepository, UNTERKUNFT_ZUORDNUNG_KEY } = await import("../../modules/unterkunft/repository.js");
const { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } = await import("../../modules/verwaltung/repository.js");

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; kollision.einmal = null; setDemo(true); });

describe("PR-verw-c-06 · maison supprimée, collision sur les Zuordnungen", () => {
  it("la Zuordnung de la maison supprimée ne reste pas orpheline", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Nord", adresse: "Bahnhofstr. 1, 30159 Hannover", plaetze: 4, kostenMonat: 1200, baustelle: "BS-Nord" }, "U");
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: u.id, baustelle: "BS-Nord", von: "2026-06-01", bis: "2026-12-31", geplant: 3, tatsaechlich: 3 }, "U");
    kollision.einmal = UNTERKUNFT_ZUORDNUNG_KEY;
    await unterkunftRepository.loeschen(u.id, "U", "Vertrag beendet").catch(() => {});
    expect(kollision.einmal, "témoin : la collision a bien eu lieu").toBe(null);
    const haeuser = (await unterkunftRepository.liste()).filter((h) => h.id === u.id).length;
    const zuordnungen = (await unterkunftZuordnungRepository.liste()).filter((z) => z.unterkunftId === u.id).length;
    // vert : tout est parti (0/0) ou rien n'est parti (1/1) ; rouge : la maison sans sa cascade
    expect({ haeuser, zuordnungen }, "mesuré aujourd'hui : haeuser 0, zuordnungen 1").toSatisfy((x) => x.haeuser === x.zuordnungen);
  });
});

describe("PR-verw-c-07 · Schein neuf, collision sur le registre", () => {
  it("un seul document = une seule entrée dans la Personalakte", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "SiPo-Schein", kategorie: "schein" });
    kollision.einmal = VERWALTUNG_KEY;
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: "2027-12-31", dateiId: "f-1", fname: "schein.pdf", notiz: "vertraulich", clientRequestId: "ruf-1" });
    expect(kollision.einmal, "témoin : la collision a bien eu lieu").toBe(null);
    const register = (await verwaltungRepository.uebersicht()).maDokumente.length;
    const akte = Object.keys(MEM[PERSONALAKTE_KEY].dokumente).length;
    expect({ register, akte }, "mesuré aujourd'hui : register 1, akte 2").toEqual({ register: 1, akte: 1 });
  });
});
