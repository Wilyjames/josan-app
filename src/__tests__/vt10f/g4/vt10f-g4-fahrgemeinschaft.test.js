// ============================================================
//  VT10F · G4 · MODULE 13 — FAHRGEMEINSCHAFT (Vorschlag, Fahrer,
//  Mitfahrer, Ausfall, Wiederherstellung).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 13), §4 (chaîne C1,
//  vt10f-g4-c1-krank-fahrer.test.js), §5 (NEGATIVE RIGHTS). Deux registres
//  cohabitent dans `src/modules/fahrgemeinschaft/repository.js` :
//   · FAHRG_KEY (fahrgemeinschaftRepository) — les Fahrten saisies, écran
//     principal (Fahrer, Mitfahrer, Ausfall, Wiederherstellung/Papierkorb).
//   · FAHRG_VORSCHLAG_KEY / FAHRGN_KEY (fgVorschlagRepository /
//     fahrgemeinschaftenRepository) — §23a/§23b, le cycle Vorschlag →
//     Bestätigt/Abgelehnt.
//
//  NOTE D'ADAPTATION (10.09, étape 1, voir vt10f-g4-fuhrpark.test.js) :
//  welt.js/WELT-API.md n'existaient pas encore — imports au contrat
//  VT-LNS, fixtures propres. À corriger à l'étape 2 si l'API définitive
//  diverge.
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  fahrgemeinschaftRepository, fgVorschlagRepository, fahrgemeinschaftenRepository,
} from "../../../modules/fahrgemeinschaft/repository.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const AKT_FG = { name: "VT10F-G4 Fahrgemeinschaft-Manager", drole: "fahrgemeinschaft" };
const AKT_EINSATZ = { name: "VT10F-G4 Einsatzleitung", drole: "einsatzleiter" };

/** T02 (FR) — Fahrer : l'homme de ce module (cahier §2). */
const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };
/** Un deuxième homme pour jouer le Mitfahrer / le remplaçant. */
const mitfahrerFiktiv = { maId: "vt10f-g4-mitfahrer", name: "VT10F-G4 Mitfahrer" };

const BAUSTELLE = "VT10F-G4-Baustelle";
const DATUM = "2026-09-28";
/** L'id du Vorschlag posé au bloc ① — les entrées du registre §23a ne
 *  portent PAS `datum`/`baustelle` en propre (seul leur `id` déterministe
 *  les encode, `fgv:<datum>:<baustelle-slug>:<fahrer>`) : on capture donc
 *  l'id retourné plutôt que de re-filtrer sur des champs qui n'existent pas. */
let vorschlagId = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① VORSCHLAG — l'analyse propose, un rôle habilité traite (§23a/§23b).
// ============================================================
describe("① Fahrgemeinschaft · Vorschlag — la proposition calculée, puis traitée", () => {
  it("fgVorschlagRepository.speichern pose le Vorschlag du jour, tracé", async () => {
    const r = await alsAkteur(AKT_FG, () => fgVorschlagRepository.speichern({
      datum: DATUM, baustelle: BAUSTELLE,
      vorschlaege: [{ fahrer: { maId: t02().id, name: t02().name },
        mitfahrer: [mitfahrerFiktiv], kmErsparnis: 18 }],
    }, AKT_FG.name));
    expect(r).toHaveLength(1);
    expect(r[0].status).toBe("Vorschlag");
    vorschlagId = r[0].id;
    const liste = await fgVorschlagRepository.liste();
    expect(liste.some((v) => v.id === r[0].id)).toBe(true);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "vorschlaege_berechnet")).toBe(true);
  });

  it("speichern refuse sans Baustelle — la garde avant l'écriture", async () => {
    await expect(alsAkteur(AKT_FG, () => fgVorschlagRepository.speichern({
      datum: DATUM, baustelle: "", vorschlaege: [],
    }, AKT_FG.name))).rejects.toThrow(/Pflicht/);
  });
});

// ============================================================
//  ② FAHRER — la validation d'une Fahrgemeinschaft nomme SON conducteur.
// ============================================================
describe("② Fahrgemeinschaft · Fahrer — bestätigen fait exister le trajet", () => {
  let fgId = null;

  it("bestaetigen valide le Vorschlag — le Vorschlag source est retiré de la file", async () => {
    expect(vorschlagId, "le Vorschlag du bloc ① doit encore exister").toBeTruthy();
    const vor = (await fgVorschlagRepository.liste()).find((v) => v.id === vorschlagId);
    expect(vor).toBeTruthy();
    const fg = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftenRepository.bestaetigen({
      ...vor, datum: DATUM, baustelle: BAUSTELLE,
      fahrer: { maId: t02().id, name: t02().name }, mitfahrer: [mitfahrerFiktiv],
    }, AKT_EINSATZ.name));
    fgId = fg.id;
    expect(fg.status).toBe("Bestätigt");
    expect(fg.fahrer.name).toBe(t02().name);
    const liste = await fgVorschlagRepository.liste();
    expect(liste.some((v) => v.id === vorschlagId), "le Vorschlag traité quitte la file (§23a)").toBe(false);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "bestaetigt" && e.ref === fgId)).toBe(true);
  });

  it("bestaetigen refuse un dossier qui contient une Schicht non confirmée (§4)", async () => {
    await expect(alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftenRepository.bestaetigen({
      datum: DATUM, baustelle: BAUSTELLE, fahrer: { maId: t02().id, name: t02().name },
      mitfahrer: [mitfahrerFiktiv], simulation: true,
    }, AKT_EINSATZ.name))).rejects.toThrow(/unbestätigte Schichten/);
  });
});

// ============================================================
//  ③ MITFAHRER — monter/descendre, la place et le doublon sont gardés.
// ============================================================
describe("③ Fahrgemeinschaft · Mitfahrer — la place se garde, le doublon se refuse", () => {
  let fahrtId = null;

  it("anlegen crée la Fahrt de T02 avec deux places, einsteigen y place un Mitfahrer", async () => {
    const f = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.anlegen({
      datum: DATUM, baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4 Betrieb",
      abfahrtZeit: "06:30", fahrerId: t02().id, fahrerName: t02().name, plaetze: 2,
    }, AKT_FG.name));
    fahrtId = f.id;
    const r = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.einsteigen(
      fahrtId, mitfahrerFiktiv, AKT_FG.name));
    expect(r.mitfahrer.some((m) => m.maId === mitfahrerFiktiv.maId)).toBe(true);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "eingestiegen" && e.ref === fahrtId)).toBe(true);
  });

  it("einsteigen refuse un doublon — « déjà assis » se juge avant « complet »", async () => {
    await expect(alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.einsteigen(
      fahrtId, mitfahrerFiktiv, AKT_FG.name))).rejects.toThrow(/Sitzt schon/);
  });

  it("einsteigen refuse une voiture pleine", async () => {
    const second = { maId: "vt10f-g4-mitfahrer-2", name: "VT10F-G4 Mitfahrer 2" };
    await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.einsteigen(fahrtId, second, AKT_FG.name));
    // plaetze: 2, déjà 2 mitfahrer à bord — la troisième place n'existe pas.
    const troisieme = { maId: "vt10f-g4-mitfahrer-3", name: "VT10F-G4 Mitfahrer 3" };
    await expect(alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.einsteigen(
      fahrtId, troisieme, AKT_FG.name))).rejects.toThrow(/Kein freier Platz/);
  });

  it("aussteigen libère la place, refuse pour qui n'est pas à bord", async () => {
    await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.aussteigen(
      fahrtId, mitfahrerFiktiv.maId, AKT_FG.name));
    const alt = await fahrgemeinschaftRepository.liste();
    expect(alt.find((f) => f.id === fahrtId).mitfahrer.some((m) => m.maId === mitfahrerFiktiv.maId)).toBe(false);
    await expect(alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.aussteigen(
      fahrtId, "vt10f-g4-jamais-monte", AKT_FG.name))).rejects.toThrow(/Sitzt nicht/);
  });
});

// ============================================================
//  ④ AUSFALL — T02 ne conduit pas ce jour-là : le lien se coupe, se dit.
// ============================================================
describe("④ Fahrgemeinschaft · Ausfall — le conducteur manque, ça se dit et ça se démord", () => {
  let fahrtId = null;

  beforeAll(async () => {
    const f = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.anlegen({
      datum: "2026-09-29", baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4 Betrieb",
      abfahrtZeit: "06:30", fahrerId: t02().id, fahrerName: t02().name, plaetze: 3,
    }, AKT_FG.name));
    fahrtId = f.id;
  });

  it("fahrerAusgefallen coupe le lien du jour — le nom reste, le lien part", async () => {
    const r = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.fahrerAusgefallen(
      t02().id, "2026-09-29", { grund: "VT10F-G4 Krank", akteur: AKT_EINSATZ.name }));
    expect(r.fahrten).toBe(1);
    const alt = await fahrgemeinschaftRepository.liste();
    const f = alt.find((x) => x.id === fahrtId);
    expect(f.fahrerId, "aucune ancienne Zuordnung Fahrer active (§4, T5)").toBeNull();
    expect(f.fahrerFehlt).toBe(true);
    expect(f.fahrerName, "le nom reste un fait").toBe(t02().name);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "fahrer_entfallen" && e.ref === fahrtId)).toBe(true);
  });

  it("fahrerZurueck rend le conducteur — le fait se dément", async () => {
    const r = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.fahrerZurueck(
      t02().id, "2026-09-29", { akteur: AKT_EINSATZ.name }));
    expect(r).toBeTruthy();
    const alt = await fahrgemeinschaftRepository.liste();
    const f = alt.find((x) => x.id === fahrtId);
    expect(f.fahrerId).toBe(t02().id);
    expect(f.fahrerFehlt).toBeFalsy();
  });
});

// ============================================================
//  ⑤ WIEDERHERSTELLUNG — la Corbeille rend la Fahrt telle qu'elle était.
// ============================================================
describe("⑤ Fahrgemeinschaft · Wiederherstellung — la pièce revient, entière", () => {
  it("loeschen range la Fahrt en Papierkorb, wiederherstellen la rend intacte", async () => {
    const f = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.anlegen({
      datum: "2026-09-30", baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4 Betrieb",
      abfahrtZeit: "07:00", fahrerId: t02().id, fahrerName: t02().name, plaetze: 1,
    }, AKT_FG.name));
    await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.loeschen(f.id, AKT_FG.name, "VT10F-G4 test"));
    let liste = await fahrgemeinschaftRepository.liste();
    expect(liste.some((x) => x.id === f.id)).toBe(false);
    const korb = await fahrgemeinschaftRepository.papierkorb();
    expect(korb.some((x) => x.id === f.id)).toBe(true);

    const restaure = await alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.wiederherstellen(
      f.id, AKT_FG.name, "VT10F-G4 remise en état"));
    expect(restaure.fahrerId).toBe(t02().id);
    expect(restaure.baustelle).toBe(BAUSTELLE);
    liste = await fahrgemeinschaftRepository.liste();
    expect(liste.some((x) => x.id === f.id)).toBe(true);
    const korbApres = await fahrgemeinschaftRepository.papierkorb();
    expect(korbApres.some((x) => x.id === f.id), "la corbeille se vide de la pièce rendue").toBe(false);
    const verlauf = await verlaufListe("fahrgemeinschaft");
    expect(verlauf.some((e) => e.aktion === "fahrt_wiederhergestellt" && e.ref === f.id)).toBe(true);
  });

  it("wiederherstellen refuse une Fahrt qui n'est pas dans la corbeille", async () => {
    await expect(alsAkteur(AKT_FG, () => fahrgemeinschaftRepository.wiederherstellen(
      "vt10f-g4-jamais-supprime", AKT_FG.name, "test"))).rejects.toThrow(/nicht im Papierkorb/);
  });
});

// ============================================================
//  BEFUND — le module n'a AUCUNE frontière NEGATIVE RIGHTS (§5).
//
//  §5 du contrat : « chaque chemin d'écriture important a ≥ 1 mauvais
//  acteur, refusé À LA FRONTIÈRE REPOSITORY (pas seulement bouton caché) ».
//  Le fichier lui-même le documente au §23 (l.449) : « ① rôle (l'ÉCRAN,
//  darfSchreiben) ». Contrairement à Fuhrpark (`fuhrparkRechtFehler`) et
//  Kraftstoff (`entscheidungsRechtFehler`), AUCUNE des portes d'écriture de
//  ce module (`anlegen`, `einsteigen`, `aussteigen`, `fahrerAusgefallen`,
//  `wiederherstellen`…) ne reçoit ni ne contrôle `rolle`/`schreibRechte` —
//  grep confirmé : `schreibRechte` n'apparaît que dans un commentaire.
//  Attendu : un rôle sans droit d'écriture `fahrgemeinschaft` est refusé au
//  repository, comme chez ses deux voisins du même groupe.
// ============================================================
describe("BEFUND VT10F-G4-001 — Fahrgemeinschaft : pas de garde de droit au repository", () => {
  it("anlegen DEVRAIT refuser un acteur sans droit d'écriture fahrgemeinschaft", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: "2026-10-01", baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4 Betrieb",
      abfahrtZeit: "06:00", fahrerId: t02().id, fahrerName: t02().name, plaetze: 1,
      rolle: "statistiker", schreibRechte: { fahrgemeinschaft: ["verwaltung"] },
    }, "VT10F-G4 acteur sans droit")).rejects.toThrow(/Schreibrecht/i);
  });
});
