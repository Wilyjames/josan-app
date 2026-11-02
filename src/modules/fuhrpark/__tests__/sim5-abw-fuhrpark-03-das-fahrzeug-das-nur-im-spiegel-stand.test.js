// SIM5 · ABW-FUHRPARK-03 — DAS FAHRZEUG, DAS NUR IM SPIEGEL STAND.
//
// PROUVÉ À L'ÉCRAN, DEUX LIGNES INDÉPENDANTES, DEUX PASSES CHACUNE.
//   · S1-ma, depuis les comptes salariés (`ist/abw-s054-mon-fahrzeug.json`,
//     branche sim5/kap-ma) : la section MEIN FAHRZEUG
//     (`[data-anker="fuhrpark-qr-selfservice-ma"]`) affiche à M01 (Alice
//     Muster, conductrice de SIM5-VA) « Aktuell ist dir kein Fahrzeug
//     zugeordnet », deux mesures séparées (22.10 08h32 et 12h52, MÊME
//     `build_servi` index-DDW1eYaE.js), alors que son Übernahme est signée
//     côté Fuhrpark (100 km, 21.10.26).
//   · Le train Fuhrpark, depuis p-rolle-fuhrpark (`ist/kapitel-11.json`,
//     branche sim5/kap-11-fuhrpark) : la carte de SIM5-VA porte « NIEMAND
//     ZUGEORDNET »/« FREI » — `fahrzeug.mitarbeiterId = null` —, deux
//     relectures concordantes, et AUCUN protocole Rückgabe en regard.
//
// LE CONTRÔLE POSITIF QUI DÉSIGNE LA CAUSE. M05 (Elena, SIM5-VC, Übernahme
// signée 50 km) voit SON véhicule, bouton « Rückgabe / Protokoll » compris.
// Le même écran, le même code, la même sorte d'affectation : l'écran SAIT
// afficher. Ce n'est donc pas une limite de la vue, c'est l'AUTORITÉ qu'elle
// interroge — `src/legacy/App.jsx:20415` :
//
//     const meins = (fp.fahrzeuge||[]).find(f => f.mitarbeiterId === me?.id) || null;
//
// Cette ligne lit EXCLUSIVEMENT le miroir `fahrzeug.mitarbeiterId`, jamais
// les `protokolle` signés qui sont, eux, les ACTES. Le miroir est posé par
// `repository.js#protokollAnlegen` (l.1256-1261, « miroir de l'attribution
// courante ») et il se perd : une Rückgabe le met à null, `protokollWiderrufen`
// le réécrit, la suppression d'une période le vide. Une seule autorité, et
// fragile : quand elle tombe, la prise en charge SIGNÉE devient invisible à
// celui même qui l'a signée. C'est l'écart.
//
// DEUXIÈME INSTANCE, CAUSE DISTINCTE — M03 (Cem Muster, SIM5-VB), protocole
// PAPIER déposé au Postfach (scan, catégorie Übergabeprotokoll). Lu au code et
// confirmé des deux côtés (carte « FREI » + même bandeau sous p-sim5-m03) :
// « `protokollAnlegen` n'est appelé QUE par le chemin numérique ; un dépôt au
// Postfach ne touche jamais `mitarbeiterId` ». Le champ ne PEUT donc jamais
// être posé pour un conducteur papier. SOLL TRANCHÉ par le coordinateur
// (22.10 14h45, point 5), Wortlaut « rien n'est perdu en silence » : il doit
// au moins VOIR que son protocole existe.
//
// CE QUE CE BANC FIGE, et qui est la seule part dans le périmètre d'O6 :
// la RÈGLE qui répond aux deux questions depuis les actes, et la PORTE du
// dépôt papier, qui doit pouvoir nommer son conducteur. La lecture d'écran
// (App.jsx:20415) est à O1 — elle part au ROUTAGE, une ligne.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { meinFahrzeug, meineFahrzeugProtokolle } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const ALICE = { id: "ma-m01", name: "Alice Muster" };
const CEM = { id: "ma-m03", name: "Cem Muster" };
const ELENA = { id: "ma-m05", name: "Elena Beispiel" };

const VA = { id: "fz-va", kennzeichen: "SIM5-VA", name: "Auto", mitarbeiterId: null };
const VB = { id: "fz-vb", kennzeichen: "SIM5-VB", name: "Bus", mitarbeiterId: null };
const VC = { id: "fz-vc", kennzeichen: "SIM5-VC", name: "Auto", mitarbeiterId: ELENA.id };

/** L'Übernahme telle que `protokollAnlegen` l'écrit (l.1244-1255). */
const uebernahme = (fahrzeugId, ma, ts, extra = {}) => ({
  id: "p-" + fahrzeugId + "-u-" + ts, fahrzeugId, art: "uebernahme",
  maId: ma.id, maName: ma.name, km: 100, unterschriftId: "file:sig",
  ts: "2026-10-" + ts + "T09:00:00.000Z", ...extra,
});
const rueckgabe = (fahrzeugId, ma, ts, extra = {}) => ({
  id: "p-" + fahrzeugId + "-r-" + ts, fahrzeugId, art: "rueckgabe",
  maId: ma.id, maName: ma.name, km: 145, unterschriftId: "file:sig2",
  ts: "2026-10-" + ts + "T09:00:00.000Z", ...extra,
});
/** La pièce papier telle que `fahrzeugDokumentAnlegen` l'écrit (l.1085-1088). */
const papier = (fahrzeugId, extra = {}) => ({
  id: "d-" + fahrzeugId, fahrzeugId, art: "uebergabeprotokoll",
  titel: "piece-sim5.png", dateiId: "file-piece", dateiName: "piece-sim5.png",
  wer: "Fuhrpark-Manager", ts: "2026-10-21T10:00:00.000Z", ...extra,
});

describe("ABW-FUHRPARK-03 — le véhicule « bei mir » se lit sur l'ACTE, pas sur le miroir", () => {
  it("① le contrôle positif de l'écran NE BOUGE PAS : M05, miroir posé, voit SIM5-VC", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA, VB, VC], protokolle: [] }, ELENA);
    expect(r && r.fahrzeug && r.fahrzeug.kennzeichen, "SIM5-VC reste affiché à Elena").toBe("SIM5-VC");
    expect(r.grund, "et c'est bien le miroir qui l'a rendu").toBe("zugeordnet");
  });

  it("② L'ÉCART — M01 : miroir à null, Übernahme signée au dossier → SIM5-VA est à elle", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA, VB, VC], protokolle: [uebernahme(VA.id, ALICE, "21")] }, ALICE);
    expect(r, "l'acte signé la nomme — l'écran ne peut plus dire « kein Fahrzeug »").toBeTruthy();
    expect(r.fahrzeug.kennzeichen).toBe("SIM5-VA");
    expect(r.grund, "rendu par le protocole, pas par le miroir").toBe("uebernahme");
    expect(r.protokoll && r.protokoll.km, "et la pièce qui le prouve voyage avec").toBe(100);
  });

  it("③ une Rückgabe POSTÉRIEURE rend la voiture : plus rien « bei mir »", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [uebernahme(VA.id, ALICE, "21"), rueckgabe(VA.id, ALICE, "22")] }, ALICE);
    expect(r, "le dernier acte du dossier est la restitution").toBeNull();
  });

  it("④ une Übernahme RÉVOQUÉE ne nomme personne (protokollWiderrufen, l.1349)", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [uebernahme(VA.id, ALICE, "21", { widerrufen: true })] }, ALICE);
    expect(r, "un acte retiré n'est plus un acte").toBeNull();
  });

  it("⑤ une Rückgabe révoquée laisse l'Übernahme debout (la voiture revient à sa main)", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [
      uebernahme(VA.id, ALICE, "21"), rueckgabe(VA.id, ALICE, "22", { widerrufen: true })] }, ALICE);
    expect(r && r.fahrzeug.kennzeichen, "exactement ce que fait protokollWiderrufen").toBe("SIM5-VA");
  });

  it("⑥ l'Übernahme d'un AUTRE ne me rend pas sa voiture", () => {
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [uebernahme(VA.id, CEM, "21")] }, ALICE);
    expect(r).toBeNull();
  });

  it("⑦ identité par le NOM quand `maId` est tombé à null (protokollAnlegen : `p.maId || null`)", () => {
    const sansId = uebernahme(VA.id, ALICE, "21", { maId: null });
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [sansId] }, ALICE);
    expect(r && r.fahrzeug.kennzeichen, "l'idiome de la maison : id d'abord, nom ensuite").toBe("SIM5-VA");
  });

  it("⑧ DOCTRINE n°330 — une période BORNÉE est de l'historique : elle ne rend la voiture à personne", () => {
    const zuordnungen = [{ id: "z1", fahrzeugId: VA.id, mitarbeiterId: ALICE.id,
      mitarbeiterName: ALICE.name, von: "2026-11-02T00:00:00.000Z", bis: "2026-11-02T00:00:00.000Z" }];
    const r = meinFahrzeug({ fahrzeuge: [VA], protokolle: [], zuordnungen }, ALICE);
    expect(r, "« une période bornée ne retire la voiture à personne » (repository.js l.416-418)").toBeNull();
  });

  it("⑨ un dossier vide, ou absent, ne jette rien", () => {
    expect(meinFahrzeug({ fahrzeuge: [VA] }, ALICE)).toBeNull();
    expect(meinFahrzeug(undefined, ALICE)).toBeNull();
    expect(meinFahrzeug({ fahrzeuge: [VA], protokolle: [uebernahme(VA.id, ALICE, "21")] }, null)).toBeNull();
  });

  it("⑩ GARDE-FOU — la lecture du SEUL miroir, telle qu'App.jsx:20415 la fait, échoue là où la règle réussit", () => {
    const bestand = { fahrzeuge: [VA, VB, VC], protokolle: [uebernahme(VA.id, ALICE, "21")] };
    const alaLigne20415 = bestand.fahrzeuge.find((f) => f.mitarbeiterId === ALICE.id) || null;
    expect(alaLigne20415, "c'est exactement ce que M01 a vu deux fois à l'écran").toBeNull();
    expect(meinFahrzeug(bestand, ALICE), "et c'est ce que la règle répare").toBeTruthy();
  });
});

describe("ABW-FUHRPARK-03, deuxième instance — le conducteur PAPIER doit VOIR sa pièce", () => {
  it("⑪ L'ÉCART — M03 : pièce papier sur SIM5-VB, période à son nom → il la voit", () => {
    const zuordnungen = [{ id: "z3", fahrzeugId: VB.id, mitarbeiterId: CEM.id,
      mitarbeiterName: CEM.name, von: "2026-11-03T00:00:00.000Z", bis: "2026-11-03T00:00:00.000Z" }];
    const l = meineFahrzeugProtokolle({ fahrzeuge: [VA, VB], dokumente: [papier(VB.id)], zuordnungen }, CEM);
    expect(l.length, "« rien n'est perdu en silence »").toBe(1);
    expect(l[0].fahrzeug.kennzeichen).toBe("SIM5-VB");
    expect(l[0].dokument.dateiName).toBe("piece-sim5.png");
  });

  it("⑫ la pièce qui NOMME son conducteur se voit sans aucune période", () => {
    const l = meineFahrzeugProtokolle({ fahrzeuge: [VB], dokumente: [papier(VB.id, { maId: CEM.id, maName: CEM.name })] }, CEM);
    expect(l.length, "la porte du dépôt sait désormais nommer le conducteur").toBe(1);
  });

  it("⑬ seules les PIÈCES DE PROTOCOLE concernent le conducteur — pas le Fahrzeugschein", () => {
    const zuordnungen = [{ id: "z3", fahrzeugId: VB.id, mitarbeiterId: CEM.id,
      von: "2026-11-03T00:00:00.000Z", bis: "2026-11-03T00:00:00.000Z" }];
    const l = meineFahrzeugProtokolle({ fahrzeuge: [VB],
      dokumente: [papier(VB.id, { id: "d-schein", art: "fahrzeugschein" })], zuordnungen }, CEM);
    expect(l.length, "l'assurance et le TÜV sont au dossier du véhicule, pas au sien").toBe(0);
  });

  it("⑭ une pièce sur une voiture qui ne m'a jamais été liée ne me regarde pas", () => {
    const l = meineFahrzeugProtokolle({ fahrzeuge: [VA, VB], dokumente: [papier(VA.id)] }, CEM);
    expect(l.length).toBe(0);
    expect(meineFahrzeugProtokolle(undefined, CEM), "et un dossier absent rend une liste vide").toEqual([]);
  });
});

describe("ABW-FUHRPARK-03 — la porte du dépôt papier peut enfin nommer son conducteur", () => {
  it("⑮ le dépôt enregistre `maId`/`maName` quand on les lui donne", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "SIM5-VB", typ: "bus" });
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: f.id, art: "uebergabeprotokoll", titel: "piece-sim5.png",
      dateiId: "file-piece", dateiName: "piece-sim5.png", wer: "Fuhrpark-Manager",
      maId: CEM.id, maName: CEM.name });
    expect(d.maId, "le chemin papier ne posait AUCUN champ de conducteur").toBe(CEM.id);
    expect(d.maName).toBe("Cem Muster");
    const S = await fuhrparkRepository.uebersicht();
    const au = (S.dokumente || []).find((x) => x.id === d.id);
    expect(au.maId, "et il tient au dossier, pas seulement dans la valeur rendue").toBe(CEM.id);
  });

  it("⑯ un dépôt qui ne nomme personne reste exactement ce qu'il était", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "SIM5-VD", typ: "auto" });
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: f.id, art: "fahrzeugschein", titel: "schein.pdf",
      dateiId: "file-schein", dateiName: "schein.pdf", wer: "Fuhrpark-Manager" });
    expect(d.maId, "aucun champ inventé, aucune régression").toBeNull();
    expect(d.maName).toBeNull();
    expect(d.wer, "`wer` reste le déposant, il n'a jamais été le conducteur").toBe("Fuhrpark-Manager");
  });
});
