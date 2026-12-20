// K-CONCEPT-LOTS n°1 (compte 3, 20.12.2026) · fix:v2_signal_doppel_1220 — concept 13.3 l. 958 : un fait du serveur et un
// verdict V2 sur la MÊME Schicht ne font qu'un dossier, donc une seule ligne dans « Meine Signale ».
// AUS (absente, « aus », illisible) : l'appel d'hier, à l'octet (toEqual exact + même objet).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_SIGNAL_DOPPEL_SCHALTER, v2SignalDoppelAn, schichtFaktenAngleichen } from "../signalDoppel1220.js";
import { V2_AUDIT_TERRAIN } from "../../propagation/audit1218.js";
import { V2_EREIGNISSE_R10 } from "../../propagation/r10.js";
import { v2Signale, meineV2Signale } from "../signale.js";
import { echtStand } from "./_echtWelt.js";
import { berlinMinuten } from "../../kern/zeit.js";

const karte = (doppel) => ({ [V2_AUDIT_TERRAIN]: "an", [V2_EREIGNISSE_R10]: "an", ...(doppel === undefined ? {} : { [V2_SIGNAL_DOPPEL_SCHALTER]: doppel }) });
const setze = (doppel) => schalterLeserSetzen(() => karte(doppel));
afterEach(() => schalterLeserSetzen(null));

const JETZT = berlinMinuten("2026-12-15", "12:00");
// Mercredi 16.12. : personne sauf e04 → la Schicht Ost (« KW51-2026|2|2 ») est sans équipe : verdict V2 (comme le banc lot 5).
const stand = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
// Le fait R10 du serveur sur la Schicht Ost (bloc 2, mercredi = jour 2) : même Schicht que le verdict V2 « poste ouvert ».
const FAKT_OST = { id: "ereignis:schicht_offen:schicht:kw51-2026:2:2", quelle: "ereignis", herkunft: "schicht_offen", objekt_art: "schicht", objekt_ref: "KW51-2026:2:2", offen: true };
// Un fait sur une Schicht SANS verdict V2 : jamais rattaché.
const FAKT_NORD = { id: "ereignis:schicht_offen:schicht:kw51-2026:0:0", quelle: "ereignis", herkunft: "schicht_offen", objekt_art: "schicht", objekt_ref: "KW51-2026:0:0", offen: true };

describe("fix:v2_signal_doppel_1220 · la clé", () => {
  it("AUS par défaut ; seule la valeur « an » allume ; erreur = AUS", () => {
    expect(v2SignalDoppelAn({})).toBe(false);
    expect(v2SignalDoppelAn({ [V2_SIGNAL_DOPPEL_SCHALTER]: "aus" })).toBe(false);
    expect(v2SignalDoppelAn({ [V2_SIGNAL_DOPPEL_SCHALTER]: "ja" })).toBe(false);
    expect(v2SignalDoppelAn({ [V2_SIGNAL_DOPPEL_SCHALTER]: "an" })).toBe(true);
    expect(v2SignalDoppelAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(v2SignalDoppelAn()).toBe(false);
  });
});

describe("schichtFaktenAngleichen (pur)", () => {
  const V2 = { typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "schicht|W|2|2", engagementIds: ["W|2|2"], kanal: "v2" };
  const S = { id: "ereignis:schicht_offen:schicht:w:2:2", art: "schicht_offen", objektArt: "schicht", objektRef: "W:2:2", frist: null, kanal: "server" };
  it("rattache le fait serveur à la référence V2 de la même Schicht (identifiant exact)", () => {
    expect(schichtFaktenAngleichen([V2, S])).toEqual([V2, { ...S, objektRef: "schicht|W|2|2", engagementIds: ["W|2|2"] }]);
  });
  it("rien à rattacher : le même tableau (même objet)", () => {
    const a = [V2, { ...S, objektRef: "W:1:2" }];
    expect(schichtFaktenAngleichen(a)).toBe(a);
    const b = [S];
    expect(schichtFaktenAngleichen(b)).toBe(b);
    const c = [V2, { ...S, objektArt: "fahrzeug" }];
    expect(schichtFaktenAngleichen(c)).toBe(c);
    expect(schichtFaktenAngleichen(null)).toBe(null);
  });
});

describe("v2Signale · « Meine Signale »", () => {
  it("AUS (clé absente ou « aus ») : identique à l'appel d'hier, octet pour octet", () => {
    setze(undefined);
    const hier = v2Signale(stand(), { jetzt: JETZT, fakten: [FAKT_OST, FAKT_NORD], karte: karte(undefined) });
    setze("aus");
    const aus = v2Signale(stand(), { jetzt: JETZT, fakten: [FAKT_OST, FAKT_NORD], karte: karte("aus") });
    expect(aus).toEqual(hier);
    expect(JSON.stringify(aus)).toBe(JSON.stringify(hier));
    // le doublon d'hier : deux dossiers pour la Schicht Ost
    expect(hier.dossiers.map((d) => d.quelle).filter((q) => /2\|2$|:2:2$/.test(q)).sort()).toEqual(["schicht:KW51-2026:2:2", "schicht:schicht|KW51-2026|2|2"]);
  });
  it("AN : un seul dossier pour la Schicht Ost, deux causes ; le fait Nord (sans verdict) reste seul", () => {
    setze("an");
    const r = v2Signale(stand(), { jetzt: JETZT, fakten: [FAKT_OST, FAKT_NORD], karte: karte("an") });
    expect(r.dossiers.map((d) => d.quelle).filter((q) => /2\|2$|:2:2$/.test(q))).toEqual(["schicht:schicht|KW51-2026|2|2"]);
    const ost = r.dossiers.find((d) => d.quelle === "schicht:schicht|KW51-2026|2|2");
    expect(ost.ursachen.map((u) => u.ereignis)).toContain("ereignis:schicht_offen:schicht:kw51-2026:2:2");
    expect(ost.ursachen.length).toBe(2);
    expect(ost.engagements).toEqual(["KW51-2026|2|2"]);
    expect(r.dossiers.map((d) => d.quelle)).toContain("schicht:KW51-2026:0:0");
  });
  it("AN : une ligne de moins dans « Meine Signale » (einsatzleiter), et rien d'autre ne change", () => {
    setze(undefined);
    const hier = meineV2Signale(v2Signale(stand(), { jetzt: JETZT, fakten: [FAKT_OST, FAKT_NORD], karte: karte(undefined) }), "einsatzleiter");
    setze("an");
    const an = meineV2Signale(v2Signale(stand(), { jetzt: JETZT, fakten: [FAKT_OST, FAKT_NORD], karte: karte("an") }), "einsatzleiter");
    expect(an.length).toBe(hier.length - 1);
    const ost = an.filter((z) => z.typ.includes("kw51-2026|2|2"));
    expect(ost.length).toBe(1);
    expect(ost[0].signalName).toBe("Schicht ohne Besetzung · Ost · Mi 16.12., 6–14 Uhr");   // jamais le motif, même avec le fait serveur rattaché
    expect(an.filter((z) => z.typ.includes("kw51-2026:2:2"))).toEqual([]);
  });
});
