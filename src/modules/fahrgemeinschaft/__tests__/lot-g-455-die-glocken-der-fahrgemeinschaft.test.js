// ============================================================
//  LOT G DU 455 . LES CLOCHES DE LA FAHRGEMEINSCHAFT : CLE STABLE, LECTEURS
//  NOMMES, RETRAIT QUAND LE FAIT EST REGLE (concept §21, regle §11.1).
//
//  Trois avis sonnaient sans cle ou sans retrait :
//   . `fahrgemeinschaft_abgelehnt` n avait aucun id (chaque refus s empilait)
//     et la confirmation d une autre Fahrt le laissait sonner ;
//   . `fahrgemeinschaft_fahrzeug_problem` et `_passagier_offen` ne partaient
//     jamais quand le cas etait clarifie (`geklaert`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import {
  fahrgemeinschaftenRepository, fgProblemRepository, FG_ABLEHNUNG_EMPFAENGER,
 _fgGlockenRuhe } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  FG_GLOCKEN_LESER, FG_GLOCKEN_RETRAIT, fgAbgelehntGlockenId, fgAbgelehntGlockenIds,
  fgMeldungGlockenId, fgProblemGlockenId, fgProblemGlockenIds, fgFahrzeugGlockenId,
} from "../glocken.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const VORSCHLAG = (o = {}) => ({
  id: "fgv:2026-08-10:frankfurt-west:ma-a",
  datum: "2026-08-10", baustelle: "Frankfurt West", uhrzeit: "07:00",
  fahrer: { maId: "ma-a", name: "Anton", start: "64283 Darmstadt", startQuelle: "wohnort" },
  fahrzeugId: "fz-a", fahrzeugArt: "dienst", kennzeichen: "DA-AB 1", plaetze: 4,
  mitfahrer: [{ maId: "ma-b", name: "Bruno", umweg: 4 }],
  kmReferenz: 264, kmFahrgemeinschaft: 92, kmErsparnis: 172, liter: 14.6, betrag: 26.32,
  score: { summe: 50, stufe: "Gut geeignet", punkte: [] }, ...o,
});
const anDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const abgelehnte = async (drole) => (await anDispo(drole)).filter((n) => n.typ === "fahrgemeinschaft_abgelehnt");

describe("la pure : les cles et les lecteurs", () => {
  it("chaque avis du lot nomme ses lecteurs et son fait de retrait", () => {
    for (const typ of ["fahrgemeinschaft_abgelehnt", "fahrgemeinschaft_fahrzeug_problem",
      "fahrgemeinschaft_passagier_offen"]) {
      expect(FG_GLOCKEN_LESER[typ].length, typ).toBeGreaterThan(0);
      expect(String(FG_GLOCKEN_RETRAIT[typ]).length, typ).toBeGreaterThan(10);
    }
    // le Fuhrpark lit le defaut de SON vehicule, et lui seul
    expect(FG_GLOCKEN_LESER.fahrgemeinschaft_fahrzeug_problem).toContain("fuhrpark");
    expect(FG_GLOCKEN_LESER.fahrgemeinschaft_passagier_offen).not.toContain("fuhrpark");
  });

  it("le refus est cle par jour, Baustelle et lecteur : jamais par nom de personne", () => {
    const id = fgAbgelehntGlockenId("2026-08-10", "Frankfurt West", "einsatzleiter");
    expect(id).toBe("fg-abgelehnt:2026-08-10:frankfurt-west:einsatzleiter");
    expect(fgAbgelehntGlockenIds("2026-08-10", "Frankfurt West")).toHaveLength(2);
    expect(fgAbgelehntGlockenIds("", "Frankfurt West")).toEqual([]);
  });

  it("un probleme se retire de TOUTES ses cloches : signalement humain, controle d actualite, Fuhrpark", () => {
    const p = { id: "p1", fgId: "fg9", typ: "fahrzeug_problem", text: "TÜV abgelaufen" };
    const ids = fgProblemGlockenIds(p);
    expect(ids).toContain(fgMeldungGlockenId("p1", "fahrgemeinschaft"));
    expect(ids).toContain(fgMeldungGlockenId("p1", "einsatzleiter"));
    expect(ids).toContain(fgProblemGlockenId("fg9", "fahrzeug_problem", "TÜV abgelaufen", "einsatzleiter"));
    expect(ids).toContain(fgProblemGlockenId("fg9", "fahrzeug_problem", "TÜV abgelaufen", "fahrgemeinschaft"));
    expect(ids).toContain(fgFahrzeugGlockenId("fg9"));
    // l id historique de l Einsatzleitung n a pas de suffixe
    expect(fgProblemGlockenId("fg9", "passagier_offen", "x", "einsatzleiter")).toBe("fg-passagier_offen:fg9:x");
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("_abgelehnt : une cle stable, un retrait", () => {
  it("un second refus du meme jour REMPLACE l avis, il ne l empile pas", async () => {
    const v = VORSCHLAG();
    await fahrgemeinschaftenRepository.ablehnen(v, "Fahrer übernimmt Material", "EL");
    await fahrgemeinschaftenRepository.ablehnen({ ...v, id: "fgv:autre" }, "Anderer Grund", "EL"); await _fgGlockenRuhe();
    for (const drole of FG_ABLEHNUNG_EMPFAENGER)
      expect(await abgelehnte(drole), drole).toHaveLength(1);
  });

  it("la confirmation d une Fahrgemeinschaft du meme jour et de la meme Baustelle retire l avis", async () => {
    await fahrgemeinschaftenRepository.ablehnen(VORSCHLAG(), "Zu weit", "EL"); await _fgGlockenRuhe();
    expect(await abgelehnte("einsatzleiter")).toHaveLength(1);
    await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG({ id: "fgv:neu" }), "EL"); await _fgGlockenRuhe();
    for (const drole of FG_ABLEHNUNG_EMPFAENGER)
      expect(await abgelehnte(drole), drole).toHaveLength(0);
  });

  it("la confirmation d une AUTRE Baustelle laisse l avis sonner", async () => {
    await fahrgemeinschaftenRepository.ablehnen(VORSCHLAG(), "Zu weit", "EL");
    await fahrgemeinschaftenRepository.bestaetigen(
      VORSCHLAG({ id: "fgv:worms", baustelle: "Worms", mitfahrer: [{ maId: "ma-c", name: "Carlo", umweg: 2 }],
        fahrer: { maId: "ma-d", name: "Dora", start: "x", startQuelle: "wohnort" } }), "EL"); await _fgGlockenRuhe();
    expect(await abgelehnte("einsatzleiter")).toHaveLength(1);
  });

  it("lever le refus (avec son motif) retire l avis : le fait n est plus vrai", async () => {
    const fg = await fahrgemeinschaftenRepository.ablehnen(VORSCHLAG(), "Zu weit", "EL"); await _fgGlockenRuhe();
    expect(await abgelehnte("fahrgemeinschaft")).toHaveLength(1);
    await fahrgemeinschaftenRepository.ablehnungAufheben(fg.id, "Doch machbar", "EL"); await _fgGlockenRuhe();
    expect(await abgelehnte("fahrgemeinschaft")).toHaveLength(0);
    expect(await abgelehnte("einsatzleiter")).toHaveLength(0);
  });
});

describe("_passagier_offen et _fahrzeug_problem : clarifier le cas retire la cloche", () => {
  it("un probleme signale par un humain porte l id du probleme et part avec lui", async () => {
    const p = await fgProblemRepository.melden({ typ: "passagier_offen", text: "Bruno ohne Platz" }, "EL"); await _fgGlockenRuhe();
    const vorher = (await anDispo("einsatzleiter")).filter((n) => n.typ === "fahrgemeinschaft_passagier_offen");
    expect(vorher).toHaveLength(1);
    expect(vorher[0].id).toBe(fgMeldungGlockenId(p.id, "einsatzleiter"));
    await fgProblemRepository.geklaert(p.id, "EL", "Platz gefunden"); await _fgGlockenRuhe();
    for (const drole of ["einsatzleiter", "fahrgemeinschaft"])
      expect((await anDispo(drole)).filter((n) => n.typ === "fahrgemeinschaft_passagier_offen"), drole).toHaveLength(0);
  });

  it("le meme probleme signale deux fois ne double pas la cloche", async () => {
    await fgProblemRepository.melden({ typ: "fahrzeug_problem", text: "Panne" }, "EL");
    await fgProblemRepository.melden({ typ: "fahrzeug_problem", text: "Panne" }, "EL"); await _fgGlockenRuhe();
    expect((await anDispo("einsatzleiter")).filter((n) => n.typ === "fahrgemeinschaft_fahrzeug_problem")).toHaveLength(1);
  });

  it("le controle d actualite pose les cloches sous les ids du module pur, et clarifier les retire", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(VORSCHLAG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: "2026-08-10",
      eintraege: [{ name: "Anton" }, { name: "Bruno" }],
      fahrzeuge: [{ id: "fz-a", status: "werkstatt" }],
      sperreFn: () => "in der Werkstatt" }, "System"); await _fgGlockenRuhe();
    const fuhr = (await anDispo("fuhrpark")).filter((n) => n.typ === "fahrgemeinschaft_fahrzeug_problem");
    expect(fuhr).toHaveLength(1);
    expect(fuhr[0].id).toBe(fgFahrzeugGlockenId(fg.id));
    const probleme = await fgProblemRepository.liste();
    const pf = probleme.find((p) => p.typ === "fahrzeug_problem" && p.fgId === fg.id);
    expect(pf).toBeTruthy();
    await fgProblemRepository.geklaert(pf.id, "EL", "Auto zurück"); await _fgGlockenRuhe();
    expect((await anDispo("fuhrpark")).filter((n) => n.typ === "fahrgemeinschaft_fahrzeug_problem")).toHaveLength(0);
    expect((await anDispo("einsatzleiter")).filter((n) => n.typ === "fahrgemeinschaft_fahrzeug_problem")).toHaveLength(0);
  });
});
