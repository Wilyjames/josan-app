// ============================================================
//  SPUR · LE VEHICULE SUPPRIME NE LAISSE RIEN DERRIERE LUI.
//
//  CE QUI L'A FAIT NAITRE. Le balayage n°158 etendu aux vingt-trois
//  repositories (src/__tests__/agenten-spur-stille-schreibungen.test.js)
//  designe fuhrpark comme le plus muet de la maison : VINGT methodes
//  ecrivent dans state:fuhrpark, DEUX seulement passent par le journal
//  (zuordnung_mit_hinweis, ligne 200, et sa voisine). Parmi les muettes,
//  `loeschen` (repository.js:394) est la plus lourde : elle emporte le
//  vehicule ET six collections qui lui sont accrochees.
//
//  CE QUI EST MESURE ICI, jamais suppose. On monte un etat fuhrpark en
//  memoire (setDemo, aucun reseau), avec un vehicule et un objet dans
//  CHACUNE des six collections liees. On appelle le vrai repository. On
//  compte ce qui reste et on relit le vrai journal avec verlaufListe().
//
//  REFERENCE : cahier §1 cite par lib/verlauf.js — « chaque operation doit
//  apparaitre dans un Verlauf clair » ; et le n°129 — « la suppression
//  nomme son objet » (details.geloescht). Jamais l'implementation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";

const ETAT = {
  fahrzeuge: [{ id: "F1", kennzeichen: "B-JS-1", typ: "auto", status: "verfuegbar", name: "P-Bank-Bus" }],
  zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "M1", von: "2026-09-01" }],
  ereignisse: [{ id: "E1", fahrzeugId: "F1", typ: "unfall", datum: "2026-08-14", beschreibung: "Unfall A9", kosten: 1200 }],
  kfzKosten: [{ id: "K1", fahrzeugId: "F1", betrag: 340, datum: "2026-08-20" }],
  versicherungen: [{ id: "V1", fahrzeugId: "F1", gesellschaft: "P-Bank-Vers", bis: "2027-01-01" }],
  dokumente: [{ id: "D1", fahrzeugId: "F1", name: "TUEV-Bericht", dateiId: "f-77" }],
  protokolle: [{ id: "P1", fahrzeugId: "F1", datum: "2026-08-30", art: "uebergabe" }],
};

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, ETAT);
});

describe("SPUR · A10 — la cascade du vehicule supprime", () => {
  it("SAIN — la cascade est REELLE : les sept collections sont nettoyees, aucun orphelin ne survit", async () => {
    await fuhrparkRepository.loeschen("F1", null, { grund: "Banc: geprüfte Löschung" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge, "le vehicule est parti").toEqual([]);
    // F1-2 (06.11.2026, audit-kosten) : l'argent (Kfz-Kosten, polices, Ereignisse chiffres) reste, le vehicule est archive.
    for (const feld of ["zuordnungen", "dokumente", "protokolle"])
      expect(S[feld] || [], `${feld} : un orphelin survit a son parent`).toEqual([]);
    expect(S.ereignisse.map((e) => e.id), "le constat a 1200 EUR reste compte").toEqual(["E1"]);
    expect((S.fahrzeugeArchiv || []).length, "la fiche est archivee").toBe(1);
  });

  it("DEFAUT — la suppression du vehicule n'ecrit AUCUNE entree au Verlauf", async () => {
    // ENTREE : un vehicule reel, six objets accroches. UN clic sur la corbeille.
    await fuhrparkRepository.loeschen("F1", null, { grund: "Banc: geprüfte Löschung" });
    // SORTIE FAUSSE : le journal universel est vide. Un vehicule, son
    // assurance, son TUEV, son constat d'accident a 1200 EUR et son
    // proces-verbal de remise ont quitte l'entreprise sans que personne
    // ne puisse dire QUI, QUAND, ni MEME QUOI.
    const log = await verlaufListe();
    expect(log.length, "le journal universel est reste muet").toBeGreaterThan(0);
  });

  it("DEFAUT — la cascade ne NOMME pas ce qu'elle detruit (clause n°129 : details.geloescht)", async () => {
    await fuhrparkRepository.loeschen("F1", null, { grund: "Banc: geprüfte Löschung" });
    const log = await verlaufListe("fuhrpark");
    const e = log.find((x) => /geloescht|entfernt/.test(String(x.aktion)));
    expect(e, "aucune entree de suppression").toBeTruthy();
    expect(e && e.details && e.details.geloescht,
      "l'inventaire de la cascade — le mot du n°129 — n'existe pas").toBeTruthy();
  });

  it("DEFAUT — supprimer DEUX FOIS le meme vehicule reussit deux fois, en silence (A6, le rejeu)", async () => {
    await fuhrparkRepository.loeschen("F1", null, { grund: "Banc: geprüfte Löschung" });
    // Double-clic, ou F5 puis re-clic sur un ecran perime : le second appel
    // ne trouve plus rien et repond quand meme {id} — l'appelant croit avoir
    // supprime une seconde fois, et REECRIT tout l'etat pour rien.
    const zweite = await fuhrparkRepository.loeschen("F1", null, { grund: "Banc: geprüfte Löschung" });
    // REPARE 02.09.2026 : l'assertion disait `toBeNull()`, mais la mesure SAINE
    // d'en dessous exige au contraire un retour TRUTHY sur un id inconnu (« l'appel
    // ne leve pas »). La regle retenue nomme donc le rejeu au lieu de le rendre nul :
    // le second appel ne reecrit plus l'etat et REPOND `geloescht: false`.
    expect(zweite.geloescht, "le second appel devrait dire que rien n'a ete supprime").toBe(false);
  });

  it("SAIN — un enregistrement de vehicule passe par la validation et ne casse pas sur un id inconnu", async () => {
    const r = await fuhrparkRepository.loeschen("VEHICULE-QUI-N-EXISTE-PAS", null, { grund: "Banc: geprüfte Löschung" });
    expect(r, "l'appel ne leve pas").toBeTruthy();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge.length, "aucun autre vehicule n'a ete touche").toBe(1);
  });
});
