// ============================================================
//  K3-DOKUMENT-VERSIONEN · DOK-SCHLANK B (#43 6533023223, Ergänzung 6533064417)
//  — À CONTENU ÉGAL, AUCUNE VERSION NEUVE. ET DEUX SERRURES, PAS UNE.
//
//  LE FAIT MESURÉ EN PRODUCTION (Deploy, lecture seule, 30.10.2026 20:15Z) :
//  sur les 880 versions dépassées de `state:dokumente`, **674 sont nées dans
//  la seule semaine du 26.10** — par le défaut du planFolger, sans qu'un
//  contenu ait bougé. Le défaut est corrigé depuis r363 (la porte
//  `nachfuehren` compare le contenu : fassungInhalt.js#fassungKandidatGleich).
//  Ce banc est là pour que cela RESTE vrai.
//
//  CE BANC NE DÉPEND D'AUCUN MODULE NEUF : il se charge sur la base
//  `6d694684f` et y tombe sur une ASSERTION, pas sur un import.
//   · ① ③ ④ ⑤ ⑥ ⑦ sont VERTS sur la base : ils tiennent le correctif de r363
//     en place — c'est leur rôle, et je ne les présente pas comme un rouge.
//   · ② est ROUGE sur la base : `neueVersion` ne regardait aucun contenu, et
//     la SECONDE serrure n'existait pas. Retirer la première (une ligne de la
//     porte) suffisait alors à refaire naître 674 versions vides.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { geschrieben: 0 };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => {
    if (k === "state:dokumente") zaehler.geschrieben += 1;
    return echt.sSet(k, v, ...r);
  } };
});

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { setSchreibRechteAktuell } = await import("../../roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { neueVersion, versionsKette, inhaltSpur } = await import("../objekt.js");
const { fassungKandidatGleich } = await import("../fassungInhalt.js");

const BAU = "Bea Bauer";
const fiche = (id, extra = {}) => ({
  id, wurzel: extra.wurzel || id, vorgaenger: null, version: 1, modellVersion: 1,
  vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", zustand: "Entwurf",
  felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, verlauf: [], ...extra,
});
const katalog = () => { const v = MEM[DOKUMENTE_KEY]; return Array.isArray(v) ? v : (typeof v === "string" ? JSON.parse(v) : []); };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: BAU, drole: "master" });
  zaehler.geschrieben = 0;
});

describe("DOK-SCHLANK B · à contenu égal, aucune version neuve", () => {
  const auftrag = (extra = {}) => ({
    vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", akte: "A-1", baustelle: "kw45|1",
    felder: { a: { wert: "x" } }, tabellen: null, zuErgaenzen: null, von: BAU, ...extra,
  });

  it("① la porte `nachfuehren` ne crée rien deux fois sur le même contenu (le défaut du planFolger)", async () => {
    const a = await dokumentAblage.nachfuehren(auftrag());
    expect(a.art).toBe("angelegt");
    for (let i = 0; i < 5; i++) {
      const r = await dokumentAblage.nachfuehren(auftrag());
      expect(r.art).toBe("unveraendert");
    }
    expect(katalog().length).toBe(1);
    expect(zaehler.geschrieben).toBe(1);   // UNE écriture pour six passages
  });

  it("② LA SECONDE SERRURE : même si la première est retirée, `neueVersion` refuse le contenu égal", () => {
    const basis = katalog()[0] || fiche("k-v1");
    // La première serrure dirait « égal » — on le vérifie, puis on passe OUTRE
    // et on appelle `neueVersion` directement, comme le ferait une porte dont
    // on aurait retiré la comparaison.
    expect(fassungKandidatGleich(basis, { akte: basis.akte, zeitraum: basis.zeitraum, felder: basis.felder, tabellen: basis.tabellen, zuErgaenzen: basis.zuErgaenzen })).toBe(true);
    const r = neueVersion(basis, {
      id: "dok-neu", jetzt: "2026-10-30T20:00:00.000Z", von: BAU,
      felder: basis.felder, tabellen: basis.tabellen, zuErgaenzen: basis.zuErgaenzen,
      nurBeiAenderung: { akte: basis.akte, zeitraum: basis.zeitraum },
    });
    expect(r.refus).toBeTruthy();
    expect(r.refus.code).toBe("inhalt_unveraendert");
    expect(r.dokument).toBeUndefined();
  });

  it("③ un contenu qui CHANGE vraiment fait bien une version neuve, reliée", async () => {
    await dokumentAblage.nachfuehren(auftrag());
    const r = await dokumentAblage.nachfuehren(auftrag({ felder: { a: { wert: "ANDERS" } } }));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.version).toBe(2);
    expect(r.dokument.vorgaenger).toBe(katalog()[0].id);
    expect(r.dokument.wurzel).toBe(katalog()[0].wurzel);
  });

  it("④ l'AKTE qui naît APRÈS la version précédente est un changement — la serrure ne la bloque pas", async () => {
    await dokumentAblage.nachfuehren(auftrag({ akte: null }));
    expect(katalog()[0].akte).toBe(null);
    const r = await dokumentAblage.nachfuehren(auftrag({ akte: "A-77" }));
    expect(r.art).toBe("neue_version");
    expect(r.dokument.akte).toBe("A-77");
  });

  it("⑤ le clic humain « Neue Version » garde son comportement : il n'est pas soumis à la serrure", async () => {
    await dokumentAblage.nachfuehren(auftrag());
    const id = katalog()[0].id;
    const r = await dokumentAblage.versionAnlegen(id, { grund: "vom Menschen gewollt", von: BAU });
    expect(r.refus).toBeFalsy();
    expect(r.dokument.version).toBe(2);
  });

  it("⑥ l'empreinte ne pèse QUE le contenu : ni l'heure, ni qui a écrit, ni le rang", () => {
    const d = fiche("k-v1");
    expect(inhaltSpur({ ...d, erstelltAm: "2026-01-01T00:00:00.000Z", erstelltVon: "X", version: 9 }))
      .toBe(inhaltSpur(d));
    expect(inhaltSpur({ ...d, felder: { a: { wert: "y" } } })).not.toBe(inhaltSpur(d));
    expect(inhaltSpur({ ...d, akte: "A-2" })).not.toBe(inhaltSpur(d));
  });

  it("⑦ la chaîne reste lisible de bout en bout après les versions (versionsKette)", async () => {
    await dokumentAblage.nachfuehren(auftrag());
    await dokumentAblage.nachfuehren(auftrag({ felder: { a: { wert: "b" } } }));
    await dokumentAblage.nachfuehren(auftrag({ felder: { a: { wert: "c" } } }));
    const w = katalog()[0].wurzel;
    expect(versionsKette(katalog(), w).map((d) => d.version)).toEqual([1, 2, 3]);
  });
});
