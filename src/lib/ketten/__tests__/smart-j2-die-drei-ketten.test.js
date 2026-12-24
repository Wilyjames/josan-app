// ============================================================
//  07.10.2026 · SMART v2, LOT J PARTIE 2 (clause 385) — LES TROIS CHAÎNES QUI
//  MANQUAIENT : nouveau chantier, entrée d'une personne, Audit-Probe.
//
//  UNIT : les définitions (étapes, responsables, portes, la porte qui manque
//  DITE), l'unicité des codes d'étape sur TOUTES les chaînes (les exécuteurs
//  sont indexés par code), et les lectures d'avant le oui, nourries par les
//  VRAIS producteurs (`maPlanbar`, `auditProbe`, `kandidatPruefen`).
//  KETTE : la vraie porte (`kettenRepository`), les vraies tâches, un dossier
//  qui ne se ferme que quand chaque responsable a répondu.
//  Monde inventé (« … Muster »).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { kettenRepository as K, ketteId, definitionVon, KETTEN_DEFINITIONEN } from "../repository.js";
import { ausfuehrungsSchluessel, istOhneTuer, OHNE_TUER } from "../kette.js";
import { NEUER_AUFTRAG_KETTE, KETTE_NEUER_AUFTRAG, neuerAuftragLage, LAGE_STAND } from "../neuerAuftrag.js";
import { AUFNAHME_KETTE, KETTE_AUFNAHME, aufnahmeLage } from "../aufnahme.js";
import { AUDIT_PROBE_KETTE, KETTE_AUDIT_PROBE, auditProbeLage } from "../auditProbe.js";
import { UNUMKEHRBAR_WORT } from "../../../modules/ketten/wortlaut.js";
import { maPlanbar } from "../../../modules/verwaltung/logic.js";
import { auditProbe } from "../../audit/probe.js";

const FAELLE = [
  { def: NEUER_AUFTRAG_KETTE, code: KETTE_NEUER_AUFTRAG, kontext: { auftragId: "auf-1", anr: "A-9001" },
    refus: "ohne_auftrag", id: "neuer_auftrag:auf-1",
    traeger: { baustelle_anlegen: "einsatzleiter", machbarkeit_entscheiden: "projektmanager",
      posten_eroeffnen: "einsatzleiter", material_planen: "material", unterkunft_pruefen: "unterkunft",
      einweisung_vorbereiten: "einsatzleiter", fahrzeug_bereitstellen: "fuhrpark" } },
  { def: AUFNAHME_KETTE, code: KETTE_AUFNAHME, kontext: { maId: "ma-adel", name: "Adel Muster" },
    refus: "ohne_person", id: "aufnahme:ma-adel",
    traeger: { stammdaten_anlegen: "verwaltung", pflichtdokumente_einholen: "verwaltung",
      unterweisungen_zuweisen: "verwaltung", konto_einladen: "master", planbar_pruefen: "einsatzleiter" } },
  { def: AUDIT_PROBE_KETTE, code: KETTE_AUDIT_PROBE, kontext: { akte: "AKTE-2026-0009" },
    refus: "ohne_ziel", id: "audit_probe:AKTE-2026-0009",
    traeger: { probe_ziehen: "qm", luecken_schliessen: "verwaltung",
      nachweis_paket_erstellen: "qm", meldung_vorbereiten: "qm" } },
];
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "teamleiter");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("J2 · UNIT — les définitions", () => {
  for (const f of FAELLE) {
    it(`${f.code} : ses étapes, dans l'ordre, chacune chez son responsable, et la porte la connaît`, () => {
      expect(f.def.schritte.map((s) => s.code)).toEqual(Object.keys(f.traeger));
      for (const s of f.def.schritte) {
        expect(s.traeger, s.code).toBe(f.traeger[s.code]);
        expect(s.zugewiesen && s.umkehrbar, s.code).toBe(true);
        expect(s.bedingungCode, s.code).toBeTruthy();
        expect(s.zielTor, s.code).toBeTruthy();
      }
      expect(f.def.kern).toBe(Object.keys(f.traeger)[0]);
      expect(definitionVon(f.code)).toBe(f.def);
      expect(ketteId(f.code, f.kontext)).toBe(f.id);
    });
  }

  it("aucun code d'étape n'est partagé entre deux chaînes (les exécuteurs sont indexés par code)", () => {
    const codes = Object.values(KETTEN_DEFINITIONEN).flatMap((d) => d.schritte.map((s) => s.code));
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("la porte qui manque se DIT : seule la Meldung d'audit est « ohne Tür »", () => {
    const ohne = FAELLE.flatMap((f) => f.def.schritte.filter(istOhneTuer).map((s) => s.code));
    expect(ohne).toEqual(["meldung_vorbereiten"]);
    expect(AUDIT_PROBE_KETTE.schritte.find((s) => s.code === "meldung_vorbereiten").zielTor).toBe(OHNE_TUER);
  });

  it("l'invitation dit AVANT le oui qu'elle ne se reprend pas", () => {
    // 07.10.2026 : un CODE de la table des mots (UNUMKEHRBAR_WORT), que l écran traduit.
    const code = AUFNAHME_KETTE.schritte.find((s) => s.code === "konto_einladen").zielUnumkehrbar;
    expect(code).toBe("kette.unumkehrbar.einladung");
    expect(UNUMKEHRBAR_WORT[code]).toMatch(/Einladung/);
  });
});

describe("J2 · UNIT — ce que chaque chaîne lit avant le oui", () => {
  it("nouveau chantier : Machbarkeit non lue, puis ses lacunes ; le logement par la règle de l'Unterkunft", () => {
    expect(neuerAuftragLage({}).machbarkeit.stand).toBe(LAGE_STAND.NICHT_GELESEN);
    const mb = { zeilen: [{ status: "gedeckt" }, { status: "luecke" }, { status: "nicht_beurteilbar" }] };
    expect(neuerAuftragLage({ machbarkeit: mb }).machbarkeit).toEqual({ stand: LAGE_STAND.OFFEN, luecken: 1, nichtBeurteilbar: 1 });
    expect(neuerAuftragLage({ machbarkeit: { zeilen: [{ status: "gedeckt" }] } }).machbarkeit.stand).toBe(LAGE_STAND.OK);
    expect(neuerAuftragLage({ entfernung: { routeKm: 450 }, tage: 3 }).unterkunft.noetig).toBe(true);
    expect(neuerAuftragLage({ entfernung: { routeKm: 40 }, tage: 3 }).unterkunft.noetig).toBe(false);
    expect(neuerAuftragLage({ entfernung: null }).unterkunft.noetig, "sans distance : ni oui ni non").toBeNull();
  });

  it("entrée : le verdict de `maPlanbar` lu tel que le producteur le rend", () => {
    expect(aufnahmeLage({ planbar: null }).gelesen).toBe(false);
    const echt = maPlanbar([], [], ["150"]);
    const l = aufnahmeLage({ planbar: echt });
    expect(l.gelesen).toBe(true);
    expect(l.planbar).toBe(echt.planbar);
    expect(l.gruende).toEqual(echt.gruende);
  });

  it("audit : les manques de la probe, tels que `probeMaengel` les rend", () => {
    expect(auditProbeLage({ probe: null })).toEqual({ gelesen: false, maengel: [] });
    const probe = auditProbe({ ziel: { art: "akte", id: "AKTE-2026-0009" }, quellen: null });
    const l = auditProbeLage({ probe });
    expect(l.gelesen).toBe(true);
    expect(l.maengel.length, "TÉMOIN : une probe sans source a des points non évalués").toBeGreaterThan(0);
    expect(l.maengel.every((m) => m.art === "offen" || m.art === "nicht_bewertet")).toBe(true);
  });
});

describe("J2 · KETTE — la vraie porte, les vraies tâches", () => {
  for (const f of FAELLE) {
    it(`${f.code} : sans contexte elle refuse en le nommant ; rouverte, elle rend le même dossier`, async () => {
      expect((await K.vorbereiten({ kette: f.code, kontext: {} })).refus.code).toBe(f.refus);
      expect((await K.vorbereiten({ kette: f.code, kontext: f.kontext })).neu).toBe(true);
      const b = await K.vorbereiten({ kette: f.code, kontext: f.kontext });
      expect(b.neu).toBe(false);
      expect(b.unveraendert).toBe(true);
    });

    it(`${f.code} : chaque oui pose UNE tâche chez son responsable, et le dossier ne se ferme qu'à la dernière réponse`, async () => {
      await K.vorbereiten({ kette: f.code, kontext: f.kontext });
      for (const code of Object.keys(f.traeger)) {
        expect((await K.freigeben({ ketteId: f.id, schritte: [code] })).refus, code).toBeFalsy();
        expect((await K.schrittAusfuehren({ ketteId: f.id, schritt: code })).art, code).toBe("erledigt");
      }
      const u = await todoRepository.uebersicht();
      for (const [code, rolle] of Object.entries(f.traeger)) {
        const t = u.todos.find((y) => y.id === ausfuehrungsSchluessel(f.id, code));
        expect(t && t.besitzerRolle, code).toBe(rolle);
      }
      const codes = Object.entries(f.traeger);
      for (const [code, rolle] of codes.slice(0, -1)) {
        sitzung("Pia Beispiel", rolle);
        await todoRepository.todoStatus({ id: ausfuehrungsSchluessel(f.id, code), status: "erledigt", rolle });
      }
      sitzung("Gerda Muster", "teamleiter");
      let d = await K.dossierStand({ ketteId: f.id });
      expect(d.abschluss.fertig, "une réponse manque : rien ne se ferme").toBe(false);
      const [letzter, rolle] = codes[codes.length - 1];
      sitzung("Pia Beispiel", rolle);
      await todoRepository.todoStatus({ id: ausfuehrungsSchluessel(f.id, letzter), status: "erledigt", rolle });
      sitzung("Gerda Muster", "teamleiter");
      d = await K.dossierStand({ ketteId: f.id });
      expect(d.abschluss.fertig).toBe(true);
    });
  }
});
