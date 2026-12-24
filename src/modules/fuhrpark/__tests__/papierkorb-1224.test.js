// JUMEAU-3 (24.12.2026) — fuhrpark:papierkorb_1224 : supprimer → corbeille (am, von, Grund) → wiederherstellen → l'état d'avant.
// Les vraies portes du module, sur le magasin en mémoire (mode démo). Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { fuhrparkPapierkorb, PAPIERKORB_KEY, korbTitel } from "../papierkorb1224.js";
import { fahrzeugKaskadeUmfang } from "../logic.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../../../lib/vernetzung/gesten.js";
import { registrieren } from "../../../lib/vernetzung/wirkung/res.js";

const WER = "P-BANC", HEUTE = "2026-12-20";
const STAND = () => ({
  fahrzeuge: [{ id: "f1", kennzeichen: "X-BANC 1", typ: "auto", status: "verfuegbar", mitarbeiterId: "p1" }, { id: "f2", kennzeichen: "X-BANC 2", typ: "bus", status: "verfuegbar", mitarbeiterId: null }],
  zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "p1", mitarbeiterName: "P-1", von: "2026-12-01T08:00:00.000Z", bis: null }, { id: "z0", fahrzeugId: "f1", mitarbeiterId: "p2", von: "2026-11-01T08:00:00.000Z", bis: "2026-12-01T08:00:00.000Z" }],
  einstellungen: {}, ereignisse: [{ id: "e1", fahrzeugId: "f1", typ: "wartung", kosten: 0, datum: HEUTE }, { id: "e2", fahrzeugId: "f1", typ: "unfall", kosten: 450, datum: HEUTE }],
  kfzKosten: [{ id: "k1", fahrzeugId: "f1", art: "kfz_steuer", bezeichnung: "Steuer", betrag: 120, datum: HEUTE }], versicherungen: [{ id: "v1", fahrzeugId: "f1", kennzeichen: "X-BANC 1", versicherungsnummer: "VS-1", von: HEUTE, beitrag: 300 }],
  fuehrerscheine: {}, protokolle: [{ id: "pr1", fahrzeugId: "f1", ts: HEUTE }], dokumente: [{ id: "d1", fahrzeugId: "f1", titel: "Fahrzeugschein", dateiId: "x1", ts: HEUTE }], fahrzeugAnfragen: [{ id: "a1", fahrzeugId: "f1", status: "offen" }],
});
const lies = () => sGet(FUHRPARK_KEY, null);
const an = (ein) => schalterLeserSetzen(() => (ein ? { [PAPIERKORB_KEY]: "an" } : {}));
const nachId = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== "papierkorb" && k !== "fahrzeugeArchiv" && k !== "fahrzeugAnfragen").map(([k, v]) => [k, Array.isArray(v) ? [...v].sort((a, b) => String(a.id).localeCompare(String(b.id))) : v]));
beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); an(true); await sSet(FUHRPARK_KEY, STAND()); });

const DREI = [["versicherung", "versicherungLoeschen", "v1", "X-BANC 1 · VS-1"], ["kosten", "kfzKostenLoeschen", "k1", /^X-BANC 1 · Steuer · 120,00/], ["dokument", "fahrzeugDokumentLoeschen", "d1", "X-BANC 1 · Fahrzeugschein"]];

describe("eine Zeile : Versicherung, Kosten, Dokument", () => {
  it.each(DREI)("%s : gelöscht liegt sie mit am, von, Grund im Korb ; wiederhergestellt ist alles wie vorher", async (art, tuer, id, titel) => {
    await fuhrparkRepository[tuer]({ id, grund: "Probe", rolle: "fuhrpark", akteur: WER });
    const [w, ...rest] = await fuhrparkPapierkorb.papierkorb();
    expect(rest).toEqual([]); expect(w).toMatchObject({ id, art, geloeschtVon: WER, geloeschtGrund: "Probe" }); expect(w.geloeschtAm).toMatch(/^\d{4}-\d\d-\d\dT/);
    if (titel instanceof RegExp) expect(korbTitel(w)).toMatch(titel); else expect(korbTitel(w)).toBe(titel);
    await fuhrparkPapierkorb.wiederherstellen({ id, art, grund: "doch", akteur: WER, rolle: "fuhrpark" });
    expect(nachId(await lies())).toEqual(nachId(STAND())); expect((await lies()).papierkorb).toEqual([]);
    await expect(fuhrparkPapierkorb.wiederherstellen({ id, art, grund: "doch" })).rejects.toThrow("nicht im Papierkorb");
  });
  it.each(DREI)("%s, Schlüssel aus : nichts wird abgelegt, die Zeile ist weg wie bisher, die Tür zurück ist zu", async (art, tuer, id) => {
    an(false); await fuhrparkRepository[tuer]({ id, grund: "Probe" });
    expect(JSON.stringify(await lies())).not.toContain("papierkorb");
    await expect(fuhrparkPapierkorb.wiederherstellen({ id, art, grund: "doch" })).rejects.toThrow("nicht eingeschaltet");
  });
  it("Grund ist Pflicht ; ein Profil ohne Schreibrecht stellt nichts zurück ; ein zugemachter Monat bleibt zu", async () => {
    await fuhrparkRepository.kfzKostenLoeschen({ id: "k1", grund: "Probe" });
    await expect(fuhrparkPapierkorb.wiederherstellen({ id: "k1", art: "kosten", grund: " " })).rejects.toThrow("Grund ist Pflicht");
    await expect(fuhrparkPapierkorb.wiederherstellen({ id: "k1", art: "kosten", grund: "doch", rolle: "lohn" })).rejects.toThrow("Kein Schreibrecht");
    const { abschlussRepository } = await import("../../abschluss/repository.js"); const echt = abschlussRepository.istGeschlossen;
    abschlussRepository.istGeschlossen = async (m) => m === "2026-12";
    try { await expect(fuhrparkPapierkorb.wiederherstellen({ id: "k1", art: "kosten", grund: "doch" })).rejects.toThrow("2026-12 ist geschlossen"); } finally { abschlussRepository.istGeschlossen = echt; }
    expect((await fuhrparkPapierkorb.papierkorb())).toHaveLength(1);
  });
});

describe("das Fahrzeug", () => {
  const weg = () => fuhrparkRepository.loeschen("f1", WER, { rolle: "fuhrpark", grund: "verkauft" });
  it("kommt mit Zuordnungen, Ereignissen, Dokumenten, Protokollen zurück ; das Archiv vergisst es ; die Kosten standen nie im Korb", async () => {
    const umfang = fahrzeugKaskadeUmfang(await lies(), "f1"); await weg();
    const [w] = await fuhrparkPapierkorb.papierkorb();
    for (const k of ["zuordnungen", "ereignisse", "dokumente", "protokolle"]) expect(w.kaskade[k], k).toHaveLength(umfang[k]);
    expect(w).toMatchObject({ art: "fahrzeug", geloeschtVon: WER, geloeschtGrund: "verkauft" });
    expect(await fuhrparkPapierkorb.wiederherstellen({ id: "f1", art: "fahrzeug", grund: "doch", akteur: WER })).toMatchObject({ ohneFahrer: false });
    const s = await lies(); expect(nachId(s)).toEqual(nachId(STAND())); expect(s.fahrzeugeArchiv).toEqual([]);
    expect(s.fahrzeugAnfragen[0].status).toBe("erledigt");   // die Anfrage wurde beantwortet : sie bleibt zu
  });
  it("der Fahrer fährt inzwischen ein anderes : das Fahrzeug kommt ohne Fahrer, seine Periode endet am Tag der Löschung", async () => {
    await weg(); const s0 = await lies();
    await sSet(FUHRPARK_KEY, { ...s0, fahrzeuge: s0.fahrzeuge.map((f) => ({ ...f, mitarbeiterId: "p1" })), zuordnungen: [{ id: "z9", fahrzeugId: "f2", mitarbeiterId: "p1", von: HEUTE, bis: null }] });
    expect(await fuhrparkPapierkorb.wiederherstellen({ id: "f1", art: "fahrzeug", grund: "doch" })).toMatchObject({ ohneFahrer: true });
    const s = await lies(); expect(s.fahrzeuge.find((f) => f.id === "f1").mitarbeiterId).toBe(null);
    expect(s.zuordnungen.find((z) => z.id === "z1").bis).toBe(s0.papierkorb[0].geloeschtAm); expect(s.zuordnungen.filter((z) => !z.bis).map((z) => z.id)).toEqual(["z9"]);
  });
  it("der Fahrer ist nicht mehr in den Stammdaten : ebenso ohne Fahrer", async () => {
    await weg(); await sSet("app:stammdaten", { mitarbeiter: [{ id: "p2" }] });
    expect((await fuhrparkPapierkorb.wiederherstellen({ id: "f1", art: "fahrzeug", grund: "doch" })).ohneFahrer).toBe(true);
  });
  it("Kennzeichen neu vergeben : die Tür sagt es und schreibt nichts ; ein Dokument kommt nicht vor seinem Fahrzeug", async () => {
    await fuhrparkRepository.fahrzeugDokumentLoeschen({ id: "d1", grund: "Probe" }); await weg();
    await expect(fuhrparkPapierkorb.wiederherstellen({ id: "d1", art: "dokument", grund: "doch" })).rejects.toThrow("zuerst das Fahrzeug");
    await fuhrparkRepository.speichern({ kennzeichen: "x-banc 1", typ: "auto" }); const vor = JSON.stringify(await lies());
    await expect(fuhrparkPapierkorb.wiederherstellen({ id: "f1", art: "fahrzeug", grund: "doch" })).rejects.toThrow("Kennzeichen bereits vergeben");
    expect(JSON.stringify(await lies())).toBe(vor);
  });
});

describe("der Zwilling : löschen und Rückgängig", () => {
  const P = "rs.fuhrpark.ablauf.", F = [["einstellungen.versicherungLoeschen", "v1"], ["einstellungen.kfzKostenLoeschen", "k1"], ["flotte.fahrzeugDokumentLoeschen", "d1"], ["flotte.loeschen", "f1"]];
  beforeEach(() => { _bancGestenLeeren(); registrieren(); });
  it.each(F)("%s : Stufe 4 mit Korb, 3 ohne ; Rückgängig bringt den Stand von vorher", async (name, id) => {
    const g = gesteVon(P + name); expect(gesteDeckel(g, {})).toBe(4); an(false); expect(gesteDeckel(g, {})).toBe(3); an(true);
    const e = g.entwurf({ id }), erg = await g.ausfuehren(e, {}); expect(erg.geloeschtAm).toBeTruthy();
    await g.rueckgaengig(e, {}, erg); expect(nachId(await lies())).toEqual(nachId(STAND()));
    await expect(g.rueckgaengig(e, {}, erg)).rejects.toThrow("Nicht mehr im Papierkorb");
  });
});
