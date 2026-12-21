// A17 (C1, diagnostic de P · compte 2, 19.12.2026) — « Auftrag geändert » compté deux fois.
// geldAuftrag.js forçait l'id `ereignis:auftrag_geaendert:projekt:<pid>` ; le catalogue donne l'art « sperrpause » à cette ligne, et le
// serveur (zwilling_ereignis_melden) comme ereignisNormalisieren donnent `ereignis:sperrpause:projekt:<pid>` → deux ids pour un fait.
// Clé concept:v2_auftrag_ein_fakt_1219 : AUS (livrée) = la sortie d'hier à l'octet ; AN = un seul fait (ereignisseEinmal, dossiersBilden).
// UTC ET Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { auftragEreignisse, auftragEinFaktAn, V2_AUFTRAG_EIN_FAKT_SCHALTER, V2_EVENTS_FACTURES_SCHALTER } from "../geldAuftrag.js";
import { ereignisNormalisieren } from "../ereignisse.js";
import { ereignisseEinmal, dossiersBilden } from "../dossier.js";

const W = resolve(__dirname, "../../../../..");
const QUELLE = {
  nachtraege: [{ id: "n1", projekt_id: "p1", typ: "zeitraum" }, { id: "n2", projekt_id: "p1", typ: "material" }, { id: "n3", projekt_id: "p2", typ: "frei" }],
  verlauf: [
    { nachtrag_id: "n1", nach_status: "genehmigt", ts: "2026-12-14T08:00:00Z" },
    { nachtrag_id: "n2", nach_status: "genehmigt", ts: "2026-12-15T09:30:00Z" },
    { nachtrag_id: "n3", nach_status: "eingereicht", ts: "2026-12-15T10:00:00Z" },
  ],
};
// Le même changement de commande, reçu du serveur (porte zwilling_ereignis_melden, art du catalogue).
const SERVER = { art: "sperrpause", objektArt: "projekt", objektRef: "p1", kanal: "app" };
const karte = (an) => schalterLeserSetzen(() => (an ? { [V2_AUFTRAG_EIN_FAKT_SCHALTER]: "an" } : {}));
afterEach(() => schalterLeserSetzen(null));

// La sortie d'hier (e1a1bffb40), recopiée : id forcé.
const HIER = [{
  id: "ereignis:auftrag_geaendert:projekt:p1", def: "auftrag_geaendert", art: "sperrpause", objektArt: "projekt", objektRef: "p1",
  engagementIds: [], segmente: [], frist: null, kanal: "lesen", version: 3, aenderung: ["datum", "mengen"],
  text: "Auftrag geändert: 2 genehmigte Nachträge", zeit: Math.floor(Date.parse("2026-12-15T09:30:00Z") / 60000),
  gesundheit: false, geld: false, prioritaet: false,
}];

describe("A17 · clé AUS : la sortie d'hier, à l'octet", () => {
  it("clé absente (carte vide) et carte illisible : AUS", () => {
    karte(false); expect(auftragEinFaktAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(auftragEinFaktAn()).toBe(false);
  });
  it("AUS : même JSON qu'hier (id forcé), défaut = einFakt:false", () => {
    karte(false);
    const r = auftragEreignisse(QUELLE);
    expect(JSON.stringify(r)).toBe(JSON.stringify(HIER));
    expect(JSON.stringify(auftragEreignisse({ ...QUELLE, einFakt: false }))).toBe(JSON.stringify(HIER));
  });
  it("AUS : avec l'événement du serveur, deux faits comme hier (le défaut que A17 corrige, laissé tel quel)", () => {
    karte(false);
    expect(ereignisseEinmal([ereignisNormalisieren(SERVER), ...auftragEreignisse(QUELLE)])).toHaveLength(2);
  });
});

describe("A17 · clé AN : un seul fait", () => {
  it("l'id est celui du serveur (ereignisNormalisieren), rien d'autre ne change", () => {
    karte(true); expect(auftragEinFaktAn()).toBe(true);
    const r = auftragEreignisse(QUELLE);
    expect(r).toEqual([{ ...HIER[0], id: "ereignis:sperrpause:projekt:p1" }]);
    expect(r[0].id).toBe(ereignisNormalisieren(SERVER).id);
  });
  it("serveur + lecture V2 du même changement : ereignisseEinmal → 1 fait, 2 annonces, 2 canaux", () => {
    karte(true);
    const e = ereignisseEinmal([ereignisNormalisieren(SERVER), ...auftragEreignisse(QUELLE)]);
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ id: "ereignis:sperrpause:projekt:p1", meldungen: 2, kanaele: ["app", "lesen"], version: 3 });
  });
  it("dossiersBilden : un dossier, une seule cause (hier : deux)", () => {
    karte(true);
    const an = dossiersBilden({ ereignisse: [SERVER, ...auftragEreignisse(QUELLE)] }).dossiers;
    expect(an).toHaveLength(1);
    expect(an[0].ursachen).toHaveLength(1);
    karte(false);
    const aus = dossiersBilden({ ereignisse: [SERVER, ...auftragEreignisse(QUELLE)] }).dossiers;
    expect(aus[0].ursachen).toHaveLength(2);
  });
  it("einFakt explicite l'emporte sur la carte (les deux sens)", () => {
    karte(false); expect(auftragEreignisse({ ...QUELLE, einFakt: true })[0].id).toBe("ereignis:sperrpause:projekt:p1");
    karte(true); expect(auftragEreignisse({ ...QUELLE, einFakt: false })[0].id).toBe("ereignis:auftrag_geaendert:projekt:p1");
  });
});

describe("A17 · fiche et clé", () => {
  it("clé distincte de concept:v2_events_factures_1219, fiche Profil / Rückweg / Empfehlung / Lohn-Projekte", () => {
    expect(V2_AUFTRAG_EIN_FAKT_SCHALTER).toBe("concept:v2_auftrag_ein_fakt_1219");
    expect(V2_AUFTRAG_EIN_FAKT_SCHALTER).not.toBe(V2_EVENTS_FACTURES_SCHALTER);
    const f = resolve(W, "docs/schalter/concept-v2-auftrag-ein-fakt-1219.md");
    expect(existsSync(f)).toBe(true);
    const t = readFileSync(f, "utf8");
    expect(t.split("\n").slice(0, 8).join("\n")).toMatch(/\*\*Profil\*\* :/);
    for (const m of [/Rückweg/, /Empfehlung: an/, /Lohn\/Projekte/]) expect(t).toMatch(m);
    const index = JSON.parse(readFileSync(resolve(W, "src/modules/zwillingRegler/leitstand/fichenIndex.json"), "utf8")).keys;
    expect(index[V2_AUFTRAG_EIN_FAKT_SCHALTER]).toBe(true);
  });
});
