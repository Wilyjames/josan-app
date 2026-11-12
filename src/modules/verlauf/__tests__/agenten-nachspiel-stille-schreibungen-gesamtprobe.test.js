// ============================================================
//  03.09.2026 — REJEU DE LA CAMPAGNE (territoire « nicht-tests-b »).
//
//  L'ITEM META, mot pour mot : « Les ecritures muettes elles-memes (96
//  fonctions au depart) ne sont pas corrigees par moi — la consigne le dit
//  mot pour mot : "toi, tu poses la garde et tu listes ce qu'elle attrape
//  encore". Aucun fichier de src/modules n'a ete touche par moi — je ne
//  possede que des fichiers de test. »
//
//  C'EST UN AVEU, PAS UN VERDICT : personne n'a jamais joue les gestes. Le
//  banc d'origine (agenten-spur-stille-schreibungen) LIT le texte des
//  sources ; il compte des `sSet(` sans `logEreignis(` a la regexp, et son
//  propre en-tete reconnait qu'il s'est trompe neuf fois sur la DERNIERE
//  methode de chaque fichier. le propriétaire : « tout ce qui a ete mis en faux
//  positif doit etre REJOUE et RE-EVALUE ».
//
//  CE BANC EST LA CONTRE-EPREUVE PAR LE GESTE, sur les SEPT portes du
//  territoire (les items 10 a 16 de la liste « nicht », cluster tests) :
//    dateien.statusSetzen · dateien.fotoHinzufuegen · ln.einreichen ·
//    ln.entfernen · antraege.tauschUmsetzen · bestaetigung.erfassen ·
//    datencenter.einstellungenSpeichern (couche document) ·
//    lohn.konfigSetzen · statistik.kostenmodellZuruecksetzen
//  Une seule maison en memoire, un seul journal, neuf gestes a la suite —
//  exactement le protocole du n°158 (« dix actions, puis le Verlauf »).
//
//  RESULTAT MESURE : neuf gestes, neuf lignes, neuf domaines. La dette de
//  ce territoire n'est plus une dette. Ce banc reste comme GARDE-FOU : il
//  ne lit aucune source, donc aucun defaut de decoupage ne peut plus ni
//  accuser a tort ni acquitter a tort.
//
//  Le detail de chaque porte (l'avant/apres, les no-op, les refus) vit dans
//  les bancs `agenten-nachspiel-*` de chaque module.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { dateienRepository } from "../../dateien/repository.js";
import { lnRepository } from "../../ln/repository.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { rueckRepository } from "../../bestaetigung/repository.js";
import { datencenterRepository } from "../../datencenter/repository.js";
import { lohnRepository } from "../../lohn/repository.js";
import { statistikRepository } from "../../statistik/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** Les NEUF gestes du territoire, joues par leurs portes reelles. */
async function neunTaten() {
  await dateienRepository.statusSetzen("dok-1", "geloescht", "Anna Weber");
  await dateienRepository.fotoHinzufuegen("bau-nord",
    { fileId: "f-1", name: "Gleisbereich", von: "Anna Weber" });
  await lnRepository.einreichen({ key: "2026-09-01|0|1", fileId: "f-ln", wer: "Anna Weber" });
  await lnRepository.entfernen({ key: "2026-09-01|0|1", grund: "Banc: Nachweis zurückgezogen" });

  const a = await sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", mitarbeiterId: "ma-1", name: "Anna Weber", zielMitarbeiterId: "ma-2",
    grund: "Arzttermin",
    schichtRef: { weekTag: "2026-09-07", block: 0, tag: 1, label: "Mo · Gleis Nord" } });
  await sonstigeAntraegeRepository.tauschKollegeAntwort(
    { id: a.id, mitarbeiterId: "ma-2", antwort: "ja" });
  await sonstigeAntraegeRepository.antragBearbeiten(
    { id: a.id, status: "genehmigt", bearbeitetVon: "Bernd Kraus" });
  await sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id, umgesetztVon: "Bernd Kraus" });

  await rueckRepository.erfassen({ id: "rm-1", tag: "2026-09-07", name: "Anna Weber",
    antwort: "ja", quelle: "whatsapp", umfang: "woche", erfasst_von: "Bernd Kraus",
    grund: "per WhatsApp bestaetigt", st: "offen" });
  await datencenterRepository.dokumentSetzen("dok-9",
    { name: "Rechnung 4711", kategorie: "rechnung" }, "Anna Weber");
  const k = await lohnRepository.konfig();
  await lohnRepository.konfigSetzen(
    { ausfallBezahltZuschlaege: !k.ausfallBezahltZuschlaege }, "Anna Weber");
  await statistikRepository.kostenmodellSetzen(
    { kategorie: "kraftstoff", wirkung: "direkt", akteur: "Anna Weber" });
  await statistikRepository.kostenmodellZuruecksetzen(
    { kategorie: "kraftstoff", akteur: "Anna Weber", grund: "Banc: Tankkosten wieder pauschal" });
}

describe("REJEU · l'aveu « les ecritures muettes ne sont pas corrigees », joue et non plus lu", () => {
  it("① les NEUF gestes du territoire laissent chacun leur ligne — aucun trou", async () => {
    await neunTaten();
    const alle = await verlaufListe();
    const paare = alle.map((e) => e.domaene + "/" + e.aktion);
    const erwartet = [
      "dateien/datei_status_geloescht",
      "dateien/foto_hinzugefuegt",
      "ln/ln_eingereicht",
      "ln/ln_entfernt",
      "antraege/tausch_umgesetzt",
      "bestaetigung/whatsapp_rueckmeldung_erfasst",
      "datencenter/dokument_zugeordnet",
      "lohn/lohn_konfig_geaendert",
      "statistik/kostenmodell_zurueckgesetzt",
    ];
    for (const p of erwartet)
      expect(paare, `ECRITURE MUETTE : ${p} n'a rien dit`).toContain(p);
  });

  it("② chaque ligne tient la forme du cahier §1 : quand, qui, quel objet", async () => {
    await neunTaten();
    for (const e of await verlaufListe()) {
      expect(e.ts, `${e.domaene}/${e.aktion} sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(e.akteur, `${e.domaene}/${e.aktion} sans auteur`).toBeTruthy();
      expect(e.ref, `${e.domaene}/${e.aktion} sans reference d'objet`).toBeTruthy();
      // n°159 : la colonne « qui » porte une PERSONNE, jamais un service.
      expect(String(e.akteur), `${e.domaene}/${e.aktion} nomme un service`)
        .not.toMatch(/^(Lohnbüro|Lohnbuchhaltung|Einsatzleitung|Verwaltung)$/);
      expect(String(e.akteur)).not.toBe("[object Object]");
    }
  });

  it("③ le journal ne raconte QUE ce qui a eu lieu : rejouer les memes gestes n'ajoute rien de faux", async () => {
    await neunTaten();
    const ersteRunde = (await verlaufListe()).length;
    expect(ersteRunde, "neuf gestes au moins — les maillons intermediaires en font plus")
      .toBeGreaterThanOrEqual(9);

    // Rejeu a l'identique de trois gestes idempotents (double-clic, F5) :
    // le magasin est deja dans l'etat voulu, donc rien n'est decide.
    await dateienRepository.statusSetzen("dok-1", "geloescht", "Anna Weber");
    await dateienRepository.fotoHinzufuegen("bau-nord",
      { fileId: "f-1", name: "Gleisbereich", von: "Anna Weber" });
    await datencenterRepository.dokumentSetzen("dok-9",
      { name: "Rechnung 4711", kategorie: "rechnung" }, "Anna Weber");
    expect((await verlaufListe()).length,
      "un no-op n'est pas un acte : le journal ne doit pas grossir").toBe(ersteRunde);
  });
});
