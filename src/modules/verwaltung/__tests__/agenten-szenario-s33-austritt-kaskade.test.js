// ============================================================
//  05.09.2026 · SCÉNARIO S33 — « DER AUSTRITT : WAS EIN ABGANG DURCH ALLE
//  MODULE MITNIMMT ».
//
//  Le scénario a été joué à l'écran le 04.09 au soir. Le mesureur a atteint
//  les sept écrans-conséquence, trouvé le bouton « … entfernen » sur les
//  Stammdaten — et n'a joué AUCUN retrait : interdit sur un des 66 hommes
//  réels, trop risqué à l'aveugle sur un homme fictif dans le temps restant.
//  La cascade est donc restée NON MESURÉE, et le rendu porte un rouge qui dit
//  exactement cela.
//
//  EN LISANT LA CASCADE, TROIS BRANCHES DU TABLEAU D'IMPACT N'AVAIENT AUCUNE
//  PORTE — dans aucun module. `verwaltungRepository.mitarbeiterEntfernt`
//  allait aux Dokumente, aux Nachweise, aux Freigaben, aux Anträge (R18) et,
//  depuis le 04.09, au Fuhrpark. Il ne connaissait NI la Fahrgemeinschaft, NI
//  l'Unterkunft, NI le Material. C'est la famille du Fuhrpark de la veille, un
//  cran plus loin : là, la porte existait sans appelant ; ici, il n'y avait
//  pas de porte du tout.
//
//  CE QUE LE SCÉNARIO EXIGE, et que ce banc mesure ligne à ligne :
//    Fahrgemeinschaft | « le trajet survit sans conducteur »  | Fahrer fehlt,
//                     |                                      | passagers gardés
//    Unterkunft       | « le lit se libère À LA DATE »        | bis = Stichtag
//    Material         | « RIEN ne se rend tout seul »         | encore sorti,
//                     |                                      | marqué à traiter
//    Notifications    | « 5 cloches, aucun doublon »          | id déterministe
//    Verlauf          | « une entrée par conséquence »        | jamais une seule
//
//  LES SIGNATURES D'ÉCHEC du scénario sont mesurées EN NÉGATIF, parce que ce
//  sont elles qui disent si la réparation a bien le bon sens : la
//  Fahrgemeinschaft entièrement supprimée · le matériel qui « rentre » tout
//  seul · le lit libéré à une autre date.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";   vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-09-21T09:00:00+01:00") });   // Z5 23.12 : le jour du départ ; un trajet d'un jour passé ne se réécrit plus
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { fahrgemeinschaftRepository, fahrgemeinschaftenRepository,
  FAHRG_KEY, FAHRGN_KEY, _fgGlockenRuhe } from "../../fahrgemeinschaft/repository.js";
import { unterkunftRepository, UNTERKUNFT_KEY } from "../../unterkunft/repository.js";
import { materialRepository, MATERIAL_KEY } from "../../material/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
// Le jour se lit par l'autorité de la maison (Berlin), jamais par un
// `toISOString()` local : à 00 h 20, les deux ne disent pas le même jour — et
// c'est précisément la date à laquelle un lit se libère.
import { heuteIso } from "../../../lib/dates.js";

const WEG = "p-s33-grzegorz";       // celui qui part
const BLEIBT = "p-s33-dorian";      // le voisin : rien de ce qui est à lui ne bouge
const HEUTE = heuteIso();

/** Le décor du scénario, à la forme des magasins de production. */
async function sol() {
  await sSet(FAHRG_KEY, { fahrten: [
    { id: "f-s33-1", datum: "2026-09-30", baustelle: "BS-KETTE-03",
      fahrerId: WEG, fahrerName: "Grzegorz Wójcik", plaetze: 4,
      mitfahrer: [{ maId: BLEIBT, name: "Dorian Frei" }, { maId: "p-s33-adem", name: "Adem K." }] },
    { id: "f-s33-2", datum: "2026-09-30", baustelle: "BS-KETTE-04",
      fahrerId: BLEIBT, fahrerName: "Dorian Frei", plaetze: 4, mitfahrer: [] },
  ] });
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [
    { id: "fg-s33-1", datum: "2026-09-30", baustelle: "BS-KETTE-03", status: "Bestätigt",
      fahrer: { maId: WEG, name: "Grzegorz Wójcik" },
      mitfahrer: [{ maId: BLEIBT, name: "Dorian Frei" }] },
    { id: "fg-s33-alt", datum: "2026-08-03", baustelle: "BS-KETTE-01", status: "Beendet",
      fahrer: { maId: WEG, name: "Grzegorz Wójcik" }, mitfahrer: [] },
  ] });
  await sSet(UNTERKUNFT_KEY, { unterkuenfte: [
    { id: "uk-s33", name: "UK-KETTE Haus Nord", betten: 8, belegungen: [
      { id: "b-s33-1", maId: WEG, name: "Grzegorz Wójcik", von: "2026-08-01", bis: "", bett: "7" },
      { id: "b-s33-2", maId: BLEIBT, name: "Dorian Frei", von: "2026-08-01", bis: "", bett: "8" },
      { id: "b-s33-3", maId: WEG, name: "Grzegorz Wójcik", von: "2026-05-01", bis: "2026-05-31", bett: "2" },
    ] },
  ] });
  await sSet(MATERIAL_KEY, {
    inventar: [{ id: "MAT-KETTE-1", name: "Handlampe", einheit: "Stück", bestand: 6, draussen: 3 }],
    bewegungen: [
      { id: "m-s33-1", artikelId: "MAT-KETTE-1", typ: "ausgabe", menge: 2, baustelle: "BS-KETTE-03",
        empfaengerId: WEG, empfaenger: "Grzegorz Wójcik", wer: "Lager", ts: "2026-09-15T07:00:00.000Z" },
      { id: "m-s33-2", artikelId: "MAT-KETTE-1", typ: "ausgabe", menge: 1, baustelle: "BS-KETTE-04",
        empfaengerId: BLEIBT, empfaenger: "Dorian Frei", wer: "Lager", ts: "2026-09-15T07:00:00.000Z" },
    ],
    rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  await sol();
});

// ------------------------------------------------------------
//  ÉTAGE 1 — chaque branche, par SA porte.
// ------------------------------------------------------------
describe("S33 · UNIT — les trois branches manquantes de la cascade", () => {
  it("① Fahrgemeinschaft : le trajet SURVIT sans conducteur, les passagers restent", async () => {
    const r = await fahrgemeinschaftRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(r.alsFahrer).toBe(1);
    const fahrten = await fahrgemeinschaftRepository.liste();
    // Signature d'échec nommée : « la Fahrgemeinschaft entièrement supprimée ».
    expect(fahrten, "le trajet ne se supprime pas avec son conducteur").toHaveLength(2);
    const f = fahrten.find((x) => x.id === "f-s33-1");
    expect(f.fahrerFehlt).toBe(true);
    expect(f.fahrerFehltGrund).toBe("Mitarbeiter entfernt");
    expect(f.fahrerId, "le lien vers un homme qui n'existe plus part").toBeNull();
    expect(f.fahrerName, "qui conduisait est un FAIT — le nom reste lisible").toBe("Grzegorz Wójcik");
    expect(f.mitfahrer, "les passagers ne descendent pas de la voiture").toHaveLength(2);
    expect(f.mitfahrer.map((m) => m.maId)).toEqual([BLEIBT, "p-s33-adem"]);
    // Rien de ce qui appartient au voisin ne bouge.
    const autre = fahrten.find((x) => x.id === "f-s33-2");
    expect(autre.fahrerId).toBe(BLEIBT);
    expect(autre.fahrerFehlt).toBeUndefined();
  });

  it("② Fahrgemeinschaft §23b : même règle sur l'autre registre, l'HISTOIRE close ne bouge pas", async () => {
    const r = await fahrgemeinschaftenRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(r.alsFahrer, "seul le trajet vivant est touché").toBe(1);
    const liste = await fahrgemeinschaftenRepository.liste();
    const vivant = liste.find((x) => x.id === "fg-s33-1");
    expect(vivant.fahrerFehlt).toBe(true);
    expect(vivant.status, "le statut ne devient pas « Abgelehnt » : personne n'a refusé").toBe("Bestätigt");
    expect(vivant.mitfahrer).toHaveLength(1);
    const clos = liste.find((x) => x.id === "fg-s33-alt");
    expect(clos.fahrerFehlt, "un trajet Beendet est de l'histoire").toBeUndefined();
    expect(clos.fahrer.maId).toBe(WEG);
  });

  it("③ Unterkunft : le lit se libère À LA DATE, le séjour n'est pas effacé", async () => {
    const r = await unterkunftRepository.mitarbeiterEntfernt(WEG, "Proprietaire", "2026-09-21", "Banc: Austritt");
    expect(r).toEqual({ belegungen: 1, haeuser: 1 });
    const [u] = await unterkunftRepository.liste();
    expect(u.belegungen, "on FERME, on ne supprime pas").toHaveLength(3);
    const b = u.belegungen.find((x) => x.id === "b-s33-1");
    expect(b.bis, "signature d'échec : le lit libéré à une AUTRE date").toBe("2026-09-21");
    expect(b.beendetGrund).toBe("Mitarbeiter entfernt");
    expect(b.von, "le début du séjour ne se réécrit pas").toBe("2026-08-01");
    // Le voisin dort toujours là ; le séjour déjà clos garde sa date.
    expect(u.belegungen.find((x) => x.id === "b-s33-2").bis).toBe("");
    expect(u.belegungen.find((x) => x.id === "b-s33-3").bis).toBe("2026-05-31");
  });

  it("④ Unterkunft : une fin ne précède JAMAIS le début (la garde de `freigeben`)", async () => {
    await unterkunftRepository.mitarbeiterEntfernt(WEG, "Proprietaire", "2026-07-01", "Banc: Austritt");
    const [u] = await unterkunftRepository.liste();
    // AUDIT-KOSTEN K14 (06.11.2026, lot unterkunft-f2) : borné à son début, le séjour futur gardait UNE nuit
    // fantôme (08-01→08-01) — celle même que ce banc interdit. Il se retire, tracé ; aucune fin avant un début.
    expect(u.belegungen.find((x) => x.id === "b-s33-1"),
      "une occupation qui n'a jamais eu lieu fausse les nuits, donc les euros").toBeUndefined();
    expect(u.belegungen.every((x) => !x.bis || x.bis >= x.von)).toBe(true);
  });

  it("⑤ Material : RIEN ne se rend tout seul — le stock ne bouge pas d'un gramme", async () => {
    const vorher = await sGet(MATERIAL_KEY, null);
    const r = await materialRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(r).toEqual({ positionen: 1, artikel: 1 });
    const S = await sGet(MATERIAL_KEY, null);
    // LA signature d'échec du scénario : « le matériel qui rentre tout seul ».
    expect(S.bewegungen, "aucun mouvement de retour ne s'invente").toHaveLength(vorher.bewegungen.length);
    expect(S.bewegungen.some((b) => b.typ === "rueckgabe")).toBe(false);
    expect(S.inventar[0].bestand, "le stock est un fait physique").toBe(6);
    const m = S.bewegungen.find((b) => b.id === "m-s33-1");
    expect(m.austrittOffen, "la position est MARQUÉE à traiter").toBe(true);
    expect(m.menge, "les 2 Handlampen sont toujours sorties").toBe(2);
    expect(m.fehlgeschlagen, "un départ n'est pas un Fehlschlag décidé").toBeUndefined();
    expect(S.bewegungen.find((b) => b.id === "m-s33-2").austrittOffen,
      "la ligne du voisin ne porte rien").toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la VRAIE porte, celle que l'écran des Stammdaten appelle.
// ------------------------------------------------------------
describe("S33 · KETTE — un seul clic, toute la cascade", () => {
  it("⑥ `verwaltungRepository.mitarbeiterEntfernt` sert les trois branches d'un coup", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(r.fahrgemeinschaften, "les DEUX registres du module").toBe(2);
    expect(r.betten).toBe(1);
    expect(r.material).toBe(1);
    const fahrten = await fahrgemeinschaftRepository.liste();
    expect(fahrten.find((x) => x.id === "f-s33-1").fahrerFehlt).toBe(true);
    const [u] = await unterkunftRepository.liste();
    expect(u.belegungen.find((x) => x.id === "b-s33-1").bis).toBe(HEUTE);
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen.find((b) => b.id === "m-s33-1").austrittOffen).toBe(true);
  });

  it("⑦ Verlauf : UNE ENTRÉE PAR CONSÉQUENCE, jamais une seule ligne fourre-tout", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    const v = await verlaufListe();
    const par = (aktion) => v.filter((e) => e.aktion === aktion);
    expect(par("fahrer_entfallen"), "un trajet ici, un trajet là").toHaveLength(2);
    expect(par("belegung_beendet")).toHaveLength(1);
    expect(par("ausgabe_offen_nach_austritt")).toHaveLength(1);
    for (const e of [...par("fahrer_entfallen"), ...par("belegung_beendet"),
      ...par("ausgabe_offen_nach_austritt")]) {
      expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(e.akteur, "sans auteur").toBe("Proprietaire");
      expect(e.ref, "sans référence d'objet").toBeTruthy();
      expect(e.grund, "le motif du scénario, écrit").toBe("Mitarbeiter entfernt");
    }
    expect(par("belegung_beendet")[0].nachher).toContain(HEUTE);
  });

  it("⑧ Notifications : une cloche par domaine concerné, AUCUN doublon au rejeu", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt"); await _fgGlockenRuhe();
    const fg = await notificationsRepository.list({ art: "dispo", drole: "fahrgemeinschaft" });
    const uk = await notificationsRepository.list({ art: "dispo", drole: "unterkunft" });
    const mat = await notificationsRepository.list({ art: "dispo", drole: "material" });
    const mien = (l, typ) => l.filter((n) => n.typ === typ);
    expect(mien(fg, "fahrgemeinschaft_fahrer_fehlt")).toHaveLength(1);
    expect(mien(uk, "unterkunft_belegung_beendet")).toHaveLength(1);
    expect(mien(mat, "material_offen_nach_austritt")).toHaveLength(1);
    // Rejouer le geste REMPLACE l'avis (id déterministe) au lieu d'en empiler
    // un second — « 5 cloches, aucun doublon ».
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(mien(await notificationsRepository.list({ art: "dispo", drole: "unterkunft" }),
      "unterkunft_belegung_beendet")).toHaveLength(1);
  });

  it("⑨ rejouée, la cascade ne fabrique rien de nouveau (bord : le double clic)", async () => {
    await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    const zweite = await verwaltungRepository.mitarbeiterEntfernt(WEG, "Proprietaire", null, "Banc: Austritt");
    expect(zweite.fahrgemeinschaften, "plus personne à retirer du volant").toBe(0);
    expect(zweite.betten, "l'occupation est déjà close").toBe(0);
    expect(zweite.material, "la position est déjà marquée").toBe(0);
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.bewegungen).toHaveLength(2);
  });

  it("⑩ un id qui ne désigne personne ne détruit rien, et le rendu NOMME ses branches", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(null, "Proprietaire", null, "Banc: Austritt");
    expect(r).toEqual({ archiviert: 0, nachweise: 0, freigaben: 0, antraege: 0,
      sonstige: 0, fahrzeuge: 0, fahrgemeinschaften: 0, betten: 0, material: 0, glocken: 0 });
    const leer = await verwaltungRepository.mitarbeiterEntfernt("p-s33-niemand", "Proprietaire", null, "Banc: Austritt");
    expect(leer.fahrgemeinschaften).toBe(0);
    expect(leer.betten).toBe(0);
    expect(leer.material).toBe(0);
    const fahrten = await fahrgemeinschaftRepository.liste();
    expect(fahrten.every((f) => !f.fahrerFehlt)).toBe(true);
  });
});
