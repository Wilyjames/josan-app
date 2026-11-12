// ============================================================
//  HOTFIX 12.11.2026 — SIPO ⇒ 425 (ordre du propriétaire, mot pour mot :
//  « celui qui a les Voraussetzungen pour le Sipo a automatiquement les
//  Voraussetzungen pour 425 ; et celui qui a Sipo dans ses Funktionen a
//  automatiquement le 425 dans ses Funktionen »). Sipo = « 100 SI », 425 = « 425 WS HFE ».
//   ① AUS (clé absente, ou toute autre valeur que "ein") : tout comme avant, même objet ;
//   ② EIN, Funktionen : 100 ⇒ 425 dérivé (listes de noms du plan, « qui tient la fonction ») ;
//      jamais l'inverse ; la liste BRUTE (funktionenVon) ne change pas ;
//   ③ EIN, Voraussetzungen, pour les 16 profils (médical local ou jugé au serveur) :
//      Sipo couvert ⇒ 425 ouvert même si le Schein 425 est périmé / manque ;
//      Sipo périmé ⇒ 425 reste fermé ; Pflicht ⇒ tout reste fermé ; 425 ne couvre pas Sipo ;
//      un motif 425 + autre fonction garde l'autre fonction ;
//      un 425 seulement dérivé n'ajoute aucun motif ;
//   ④ PAIE : maPlanbarFuerEinsaetze et la porte de la paie (lohn) jugent EXACTEMENT comme AUS ;
//   ⑤ assistant : les Scheine du Sipo valent pour 425 (jamais l'inverse).
//  ROUGE SANS LE HOTFIX : ② ③ ⑤. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { maPlanbar, maPlanbarFuerEinsaetze, funktionenVon } from "../../modules/verwaltung/logic.js";
import * as V from "../../modules/verwaltung/logic.js";
import { medizinProfilSetzen, medizinZuruecksetzen, medizinRpcSetzen } from "../../modules/verwaltung/medizinUrteil.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { lageFuerFunktion } from "../../modules/verwaltung/plansperreLage.js";
import { namenEintraege } from "../../modules/einsatzsteuerung/namen.js";
import { qualifikationFuer } from "../../lib/planungsAssistent.js";

const EIN = { "funktion.sipo_425": "ein" };
const JETZT = new Date("2026-11-12T10:00:00Z");
const BALD = "2027-06-30", WEG = "2026-10-01";
const typ = (id, fn, extra = {}) => ({ id, name: id, kategorie: "qualifikation", voraussetzungFuerFunktionen: fn, ...extra });
const TYPEN = [
  typ("schein-sipo", ["100 SI"]),
  typ("schein-hfe", ["425 WS HFE"]),
  typ("schein-hib-hfe", ["375 HIB", "425 WS HFE"]),
  { id: "aufenthalt", name: "aufenthalt", kategorie: "ausweis", pflicht: true },
];
const dok = (ma, typId, ablaufAm) => ({ id: `${ma}-${typId}`, mitarbeiterId: ma, typId, ablaufAm, pruefung: { status: "geprueft" } });
const STRENG = { dokumentRegel: "auch_fehlend" };

function welt(an) { _readFromFuerBank(an ? EIN : null); }
beforeEach(() => { medizinZuruecksetzen(); medizinRpcSetzen(async () => ({ data: [], error: null })); });
afterAll(() => { _readFromFuerBank(null); medizinZuruecksetzen(); medizinRpcSetzen(null); });

describe("Sipo ⇒ 425 · Funktionen", () => {
  it("① AUS : la liste lue est la liste brute, partout", () => {
    for (const w of [null, { "funktion.sipo_425": "an" }, { "funktion.sipo_425": "aus" }]) {
      _readFromFuerBank(w);
      const ma = { id: "a", funktionen: ["100 SI"] };
      expect(V.funktionenWirksam(ma, null)).toEqual(["100 SI"]);
    }
  });
  it("② EIN : 100 ⇒ 425 dérivé ; jamais l'inverse ; la liste brute ne bouge pas", () => {
    welt(true);
    expect(V.funktionenWirksam({ id: "a", funktionen: ["100 SI"] }, null)).toEqual(["100 SI", "425 WS HFE"]);
    expect(V.funktionenWirksam({ id: "a" }, { a: ["SIPO", "375 HIB"] })).toEqual(["SIPO", "375 HIB", "425 WS HFE"]);
    expect(V.funktionenWirksam({ id: "b", funktionen: ["425 WS HFE"] }, null)).toEqual(["425 WS HFE"]);
    expect(V.funktionenWirksam({ id: "c", funktionen: ["100 SI", "425 WS HFE"] }, null)).toEqual(["100 SI", "425 WS HFE"]);
    expect(funktionenVon({ id: "a", funktionen: ["100 SI"] }, null)).toEqual(["100 SI"]);
    const sd = { mitarbeiter: [{ id: "a", name: "Anna Sipo", funktionen: ["100 SI"] }, { id: "b", name: "Bert Hfe", funktionen: ["425 WS HFE"] }, { id: "c", name: "Cem Hib", funktionen: ["375 HIB"] }] };
    // « qui tient 425 » : Anna (Sipo) entre dans la Plansperre 425 sous EIN (son Schein 425 périmé, Sipo non prouvé) ; Cem jamais.
    const docs = ["a", "b", "c"].map((m) => dok(m, "schein-hfe", WEG)).concat(["a", "b", "c"].map((m) => dok(m, "schein-sipo", WEG)));
    const lage = (code) => JSON.stringify(lageFuerFunktion({ code, mitarbeiter: sd.mitarbeiter, maDokumente: docs, dokumentTypen: TYPEN, maFunktionen: null, einstellungen: null, jetzt: JETZT }));
    expect(lage("425")).toContain("Anna Sipo");
    expect(lage("425")).toContain("Bert Hfe");
    expect(lage("425")).not.toContain("Cem Hib");
    expect(lage("100")).not.toContain("Bert Hfe");   // 425 ne donne jamais Sipo
    welt(false);
    expect(lage("425")).not.toContain("Anna Sipo");
    welt(true);
    const namen = namenEintraege(sd, { funktion: "425 WS HFE" });
    const anna = namen.find((e) => e.maId === "a"), cem = namen.find((e) => e.maId === "c");
    const annaAus = (welt(false), namenEintraege(sd, { funktion: "425 WS HFE" }).find((e) => e.maId === "a"));
    expect(JSON.stringify(anna)).not.toEqual(JSON.stringify(annaAus));   // marquée « tient la fonction » sous EIN seulement
    welt(true);
    expect(JSON.stringify(namenEintraege(sd, { funktion: "425 WS HFE" }).find((e) => e.maId === "c"))).toEqual(JSON.stringify(cem));
  });
});

// [nom, docs, funktionen, einstellungen, attendu EIN {planbar, gesperrt}]
const FAELLE = [
  ["Sipo ok, 425 périmé → 425 ouvert", [dok("x", "schein-sipo", BALD), dok("x", "schein-hfe", WEG)], ["100 SI", "425 WS HFE"], null, { planbar: true, gesperrt: [] }],
  ["Sipo ok, 425 manque (streng) → 425 ouvert", [dok("x", "schein-sipo", BALD), dok("x", "aufenthalt", BALD)], ["425 WS HFE"], STRENG, { planbar: true, gesperrt: [] }],
  ["Sipo périmé, 425 périmé → 425 reste fermé", [dok("x", "schein-sipo", WEG), dok("x", "schein-hfe", WEG)], ["100 SI", "425 WS HFE"], null, { planbar: false, gesperrt: ["100", "425"] }],
  ["Pflicht périmé → tout fermé", [dok("x", "schein-sipo", BALD), dok("x", "schein-hfe", WEG), dok("x", "aufenthalt", WEG)], ["100 SI", "425 WS HFE"], null, { planbar: false, alle: true }],
  ["425 seul, sans pièce Sipo → 425 reste fermé (425 ne couvre pas, Sipo non prouvé)", [dok("x", "schein-hfe", WEG)], ["425 WS HFE"], null, { planbar: false, gesperrt: ["425"] }],
  ["motif HIB+425 : HIB reste fermé", [dok("x", "schein-sipo", BALD), dok("x", "schein-hib-hfe", WEG)], ["100 SI", "375 HIB", "425 WS HFE"], null, { planbar: false, gesperrt: ["375"] }],
  ["Sipo seul (425 dérivé) : aucun motif ajouté", [dok("x", "schein-sipo", BALD), dok("x", "aufenthalt", BALD)], ["100 SI"], STRENG, { planbar: true, gesperrt: [] }],
];

describe("Sipo ⇒ 425 · Voraussetzungen, 16 profils", () => {
  for (const [rolle] of ROLLEN_16) {
    it(`③ ${rolle} : EIN comme attendu ; AUS inchangé`, () => {
      medizinProfilSetzen(ROLLE_ZU_DROLE[rolle] || rolle);
      for (const [name, docs, fn, einst, soll] of FAELLE) {
        welt(false);
        const aus = maPlanbar(docs, TYPEN, fn, JETZT, einst, { maId: "x" });
        welt(true);
        const ein = maPlanbar(docs, TYPEN, fn, JETZT, einst, { maId: "x" });
        expect(ein.planbar, `${rolle} · ${name}`).toBe(soll.planbar);
        if (soll.alle) expect(ein.alleFunktionen, name).toBe(true);
        else expect([...ein.gesperrteFunktionen].sort(), `${rolle} · ${name}`).toEqual(soll.gesperrt);
        if (name.startsWith("Sipo ok") ) expect(aus.planbar, `${rolle} · ${name} (AUS fermé)`).toBe(false);
        // ④ la paie : identique AUS / EIN
        welt(false);
        const lohnAus = maPlanbar(docs, TYPEN, fn, JETZT, einst, { maId: "x", lohn: true });
        const monatAus = maPlanbarFuerEinsaetze(docs, TYPEN, fn.map((f) => ({ funktion: f, datum: JETZT })), einst, JETZT, { maId: "x" });
        welt(true);
        expect(maPlanbar(docs, TYPEN, fn, JETZT, einst, { maId: "x", lohn: true }), `${rolle} · ${name} · lohn`).toEqual(lohnAus);
        expect(maPlanbarFuerEinsaetze(docs, TYPEN, fn.map((f) => ({ funktion: f, datum: JETZT })), einst, JETZT, { maId: "x" }), `${rolle} · ${name} · mois`).toEqual(monatAus);
      }
    });
  }
  it("① AUS rend le même objet que l'ancien chemin (aucun appel en plus)", () => {
    welt(false);
    const docs = [dok("x", "schein-sipo", BALD), dok("x", "schein-hfe", WEG)];
    const a = maPlanbar(docs, TYPEN, ["100 SI", "425 WS HFE"], JETZT, null, { maId: "x" });
    expect(a.planbar).toBe(false);
    expect(a.gesperrteFunktionen).toEqual(["425"]);
  });
});

describe("Sipo ⇒ 425 · assistant (Scheine)", () => {
  it("⑤ EIN : un Schein Sipo valable vaut pour 425 ; un Schein 425 ne vaut pas pour Sipo", () => {
    const qualis = [{ maId: "a", name: "Prüfungsschein Sipo Sicherungsposten", ablauf: BALD }, { maId: "b", name: "Prüfungsschein WS HFE", ablauf: BALD }];
    welt(false);
    expect(qualifikationFuer(qualis, "Anna", "425 WS HFE", JETZT, "a")).toBe("fehlt");
    welt(true);
    expect(qualifikationFuer(qualis, "Anna", "425 WS HFE", JETZT, "a")).toBe("ja");
    expect(qualifikationFuer(qualis, "Bert", "100 SI", JETZT, "b")).toBe("fehlt");
    expect(qualifikationFuer(qualis, "Bert", "425 WS HFE", JETZT, "b")).toBe("ja");
  });
});
