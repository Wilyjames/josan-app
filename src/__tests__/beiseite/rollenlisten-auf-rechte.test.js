// ============================================================
//  K3-FIX-BEISEITE · 29.10.2026 — Koordinator #20 6492572997, Punkt 2 :
//  « überall, wo die UI eine feste Rollenliste prüft und der Server ein
//  Recht : auf rechtOderStandard umstellen, je Stelle ein Bankfall ».
//  Rechte-Regel ③ des Inhabers : « tout doit être flexible ».
//
//  Jede Stelle unten fragt jetzt das Recht, das der Server prüft. Der
//  Standard (Tabelle nicht geladen) ist GENAU die Liste von vorher, und
//  der Prod-Abzug `abzug/prod-role-permissions` @ 85caef48e trägt für jedes
//  dieser Rechte dieselben Rollen — heute ändert sich also nichts. Erst wenn
//  der Inhaber auf der Rechte-Seite gibt oder nimmt, folgt die App.
//  Je Stelle : (a) die feste Prüfung ist weg, (b) die Tabelle entscheidet.
//
//  ① und ② waren zuerst FRAGE (ältere Inhaber-Vorbehalte in fremden Bänken) ;
//  entschieden : Koordinator #36 6493013719 — Regel ③ geht vor, der Standard
//  bleibt das heutige Verhalten. Die alten Pins sind datiert nachgezogen.
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterEach } from "vitest";
import * as RS from "../../lib/rechteSpeicher.js";
import { kannBearbeiten, nurUrlaubKrank, siehtAltAntrag } from "../../modules/antraege/logic.js";
import { darfSchreiben } from "../../lib/roles.js";

const lies = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");
const APP = lies("../../legacy/App.jsx");
afterEach(() => RS.setRechteZeilen([]));
/** Nur `recht` gesetzt, an die genannten Server-Rollen — der Rest der Tabelle ist leer. */
const nur = (recht, rollen) => RS.setRechteZeilen(rollen.map((rolle) => ({ rolle, permission: recht })));

describe("① Tankbeleg zuordnen / aufheben (App.jsx, KraftstoffFuelView `kann`) → schreiben.tankbeleg_zuordnung UND schreiben.dateien", () => {
  const kann = (d) => darfSchreiben("tankbeleg_zuordnung", d, null) && darfSchreiben("dateien", d, null);
  it("keine feste Liste ; beide Rechte über darfSchreiben (Standard = Schreibmatrix = Katalog)", () => {
    expect(APP).not.toContain('const kann=["master","chefin","kraftstoff"].includes(drole||"");');
    // ft3 (fix_tranche3) : la 3e place de darfSchreiben reçoit la Schreibmatrix
    // des Stammdaten quand le drapeau est AN ; AUS → null, exactement comme avant.
    // La propriété (aucune liste figée, les deux droits via darfSchreiben) est intacte.
    const SR = 'ft3()?((props.data.stammdaten||{}).schreibrechte||null):null';
    expect(APP).toContain(`const kann=darfSchreiben("tankbeleg_zuordnung",drole||"",${SR})&&darfSchreiben("dateien",drole||"",${SR});`);
  });
  it("ohne Tabelle : der Standard der Schreibmatrix — master, chefin, kraftstoff UND lnb (wie in Prod)", () => {
    for (const [d, soll] of [["master", true], ["chefin", true], ["kraftstoff", true], ["lnb", true], ["qm", false], ["fuhrpark", false], ["verwaltung", false]])
      expect(kann(d), d).toBe(soll);
  });
  it("Prod (85caef48e) : der LN-Manager hat beide Rechte — er bekommt den Knopf ; ohne « dateien » keiner", () => {
    RS.setRechteZeilen([
      ...["administrator", "geschaeftsfuehrung", "kraftstoff", "ln_manager"].map((rolle) => ({ rolle, permission: "schreiben.tankbeleg_zuordnung" })),
      ...["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "ln_manager"].map((rolle) => ({ rolle, permission: "schreiben.dateien" }))]);
    expect(kann("lnb")).toBe(true);
    expect(kann("kraftstoff")).toBe(true);
    expect(kann("fuhrpark"), "dateien allein reicht nicht").toBe(false);
    expect(kann("qm")).toBe(false);
  });
});

describe("② Anzeige — Standard für alle (App.jsx, Einstellungen) → anzeige.write", () => {
  it("keine feste Prüfung auf master ; das Recht, Standard master", () => {
    expect(APP).not.toContain('{drole==="master"&&<Sec n="🔤" t="ANZEIGE — STANDARD FÜR ALLE"');
    expect(APP).toContain('{rechtOderStandard("anzeige.write",drole,["master"])&&<Sec n="🔤" t="ANZEIGE — STANDARD FÜR ALLE"');
  });
  it("die Tabelle entscheidet ; Prod : nur der Administrator", () => {
    expect(RS.rechtOderStandard("anzeige.write", "chefin", ["master"])).toBe(false);
    nur("anzeige.write", ["administrator", "geschaeftsfuehrung"]);
    expect(RS.rechtOderStandard("anzeige.write", "chefin", ["master"])).toBe(true);
  });
});

describe("③ Verwaltung — Rückweg in die Akte (VerwaltungBereich.jsx) → sonder.verwaltung_rueckweg", () => {
  const VB = lies("../../modules/verwaltung/components/VerwaltungBereich.jsx");
  it("das Écran fragt dasselbe Recht wie die Tür (verwaltung/repository.js:281)", () => {
    expect(VB).not.toContain("const darfRueckweg = VERWALTUNG_RUECKWEG_ROLLEN.includes(rolle);");
    expect(VB).toContain('const darfRueckweg = rechtOderStandard("sonder.verwaltung_rueckweg", rolle, VERWALTUNG_RUECKWEG_ROLLEN);');
  });
  it("die Tabelle entscheidet", () => {
    nur("sonder.verwaltung_rueckweg", ["administrator", "teamleiter"]);
    expect(RS.rechtOderStandard("sonder.verwaltung_rueckweg", "teamleiter", ["master", "chefin", "verwaltung"])).toBe(true);
    expect(RS.rechtOderStandard("sonder.verwaltung_rueckweg", "verwaltung", ["master", "chefin", "verwaltung"])).toBe(false);
  });
});

describe("④ Antrag Vorschuss entscheiden (antraege/logic.js kannBearbeiten) → antraege.vorschuss_entscheiden", () => {
  it("Standard wie vorher : master, chefin, lohn", () => {
    for (const [d, soll] of [["master", true], ["chefin", true], ["lohn", true], ["teamleiter", false], ["einsatzleiter", false]])
      expect(kannBearbeiten(d, "vorschuss"), d).toBe(soll);
  });
  it("die Tabelle entscheidet (der Server prüft trg_17, 20261027040785)", () => {
    nur("antraege.vorschuss_entscheiden", ["administrator", "teamleiter"]);
    expect(kannBearbeiten("teamleiter", "vorschuss")).toBe(true);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(false);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(false);
  });
  it("die anderen Antragsarten bleiben, wie sie waren", () => {
    nur("antraege.vorschuss_entscheiden", ["administrator"]);
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "krank")).toBe(true);
  });
});

describe("⑤ Nachtrag genehmigen / ablehnen (befehle.metier.js, Befehl nachtragStatus) → nachtrag.entscheiden", () => {
  const BM = lies("../../lib/befehle.metier.js");
  it("beide Stellen (prüfen, schreiben) fragen das Recht der RLS (nachtrag.entscheiden), Standard master, chefin", () => {
    expect(BM).not.toContain('istGf: ["master", "chefin"].includes(drole)');
    // Datiert nachgezogen, 04.12.2026 (M10-B3, Entscheidung der Inhaberin) : beide Stellen fragen die Zeile der Rechte-Matrix
    // « Nachträge entscheiden » (schreiben.nachtrag_entscheiden) — dieselbe wie der Schirm, der Schritt « rechte » und der Server
    // (trg_18) ; vorher die alte RLS-Permission nachtrag.entscheiden. Standard ohne Tabelle unverändert : master, chefin.
    expect(BM.split('istGf: darfSchreiben("nachtrag_entscheiden", drole)').length - 1).toBe(2);
  });
  it("die Tabelle entscheidet", () => {
    nur("nachtrag.entscheiden", ["administrator", "projektmanager"]);
    expect(RS.rechtOderStandard("nachtrag.entscheiden", "projektmanager", ["master", "chefin"])).toBe(true);
    expect(RS.rechtOderStandard("nachtrag.entscheiden", "chefin", ["master", "chefin"])).toBe(false);
  });
});

describe("⑥ Anträge — entscheiden, sehen, zählen (antraege/logic.js, App.jsx seesAntrag/sees/limited) → sonder.antrag_urlaub/_krank/_sonstige, antraege.vorschuss_entscheiden", () => {
  it("keine feste Rolle mehr in App.jsx ; Liste, Zähler und Abzeichen fragen dieselbe Funktion", () => {
    expect(APP).not.toContain('const limited=drole==="einsatzleiter";');
    expect(APP).not.toContain('if(drole==="lohn")return a.typ==="urlaub"||a.typ==="krank";');
    expect(APP).not.toContain('return drole==="einsatzleiter"?(a.typ==="urlaub"||a.typ==="krank"):true;');
    expect(APP).toContain("const limited=nurUrlaubKrank(drole);");
    expect(APP.split("return istZeitMeldung(a.typ)?darfZeitMeldungEntscheiden(drole,a.typ):siehtAltAntrag(drole,a.typ);").length - 1).toBe(2);   // 15.11.2026 (ASM-41-42, décision M4 yp5y) : T05 (d9c0e7cda9) enveloppe l'appel aux 2 mêmes endroits (Liste et Zähler) — siehtAltAntrag reste LA fonction pour les Anträge ordinaires, la Zeit-Meldung passe par darfZeitMeldungEntscheiden
  });
  it("Standard wie vorher : einsatzleiter und lohn sehen nur Urlaub/Krank, die anderen alles (ohne Tausch/Vorschuss)", () => {
    for (const d of ["einsatzleiter", "lohn"]) {
      expect(nurUrlaubKrank(d), d).toBe(true);
      expect(siehtAltAntrag(d, "urlaub")).toBe(true); expect(siehtAltAntrag(d, "krank")).toBe(true);
      expect(siehtAltAntrag(d, "gespraech")).toBe(false); expect(siehtAltAntrag(d, "sonstige")).toBe(false);
    }
    for (const d of ["master", "chefin", "teamleiter", "verwaltung"]) {
      expect(nurUrlaubKrank(d), d).toBe(false);
      expect(siehtAltAntrag(d, "gespraech"), d).toBe(true);
    }
    for (const d of ["master", "lohn"]) { expect(siehtAltAntrag(d, "tausch")).toBe(false); expect(siehtAltAntrag(d, "vorschuss")).toBe(false); }
  });
  it("PRÜFER-4 : lohn entscheidet in Prod Urlaub (sonder.antrag_urlaub) — kannBearbeiten sagt es jetzt auch", () => {
    expect(kannBearbeiten("lohn", "urlaub")).toBe(true);
    expect(kannBearbeiten("lohn", "krank")).toBe(false);
    expect(kannBearbeiten("einsatzleiter", "krank")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "urlaub")).toBe(false);
  });
  it("Standard je Typ = heutige Listen (darfEntscheiden in App.jsx, Katalog)", () => {
    const STD = { urlaub: ["chefin", "teamleiter", "master", "lohn", "verwaltung"],   // QCM B7 b (30.10.2026) : la Verwaltung approuve aussi
      krank: ["einsatzleiter", "chefin", "teamleiter", "master"], sonstige: ["chefin", "teamleiter", "master"], gespraech: ["chefin", "teamleiter", "master"], vorschuss: ["master", "chefin", "lohn"] };
    for (const [typ, rollen] of Object.entries(STD))
      for (const d of ["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "qm"])
        expect(kannBearbeiten(d, typ), `${d} ${typ}`).toBe(rollen.includes(d));
  });
  it("die Tabelle entscheidet : wer Urlaub entscheidet, sieht ihn — und die Liste folgt", () => {
    nur("sonder.antrag_urlaub", ["administrator", "verwaltung"]);
    expect(kannBearbeiten("verwaltung", "urlaub")).toBe(true);
    expect(kannBearbeiten("lohn", "urlaub")).toBe(false);
    RS.setRechteZeilen([{ rolle: "lohn", permission: "sonder.antrag_sonstige" }, { rolle: "administrator", permission: "sonder.antrag_sonstige" }]);
    expect(nurUrlaubKrank("lohn"), "lohn entscheidet jetzt auch Sonstige → sieht alles").toBe(false);
    expect(siehtAltAntrag("lohn", "sonstige")).toBe(true);
  });
  it("Tausch → sonder.antrag_tausch (neu, 20261031097000 ; Koordinator 6493588078) : Standard einsatzleiter, teamleiter, chefin, master", () => {
    for (const [d, soll] of [["einsatzleiter", true], ["teamleiter", true], ["chefin", true], ["master", true], ["lohn", false], ["verwaltung", false]])
      expect(kannBearbeiten(d, "tausch"), d).toBe(soll);
  });
  it("PRÜFER-5 (6493128529) : master ohne Recht → kein Knopf ; kein fester master/chefin/teamleiter-Durchgriff mehr bei bekannten Typen", () => {
    nur("antraege.vorschuss_entscheiden", ["geschaeftsfuehrung"]);
    expect(kannBearbeiten("master", "vorschuss")).toBe(false);
    nur("sonder.antrag_tausch", ["einsatzleiter"]);
    expect(kannBearbeiten("master", "tausch")).toBe(false);
    expect(kannBearbeiten("chefin", "tausch")).toBe(false);
    expect(kannBearbeiten("teamleiter", "tausch")).toBe(false);
    nur("sonder.antrag_urlaub", ["lohn"]);
    expect(kannBearbeiten("master", "urlaub")).toBe(false);
  });
  it("Tausch : die Tabelle entscheidet", () => {
    nur("sonder.antrag_tausch", ["administrator", "verwaltung"]);
    expect(kannBearbeiten("verwaltung", "tausch")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(false);
    expect(kannBearbeiten("teamleiter", "tausch")).toBe(false);
  });
});

describe("⑦ Papierkorb lesen (papierkorb/logic.js) → sonder.papierkorb_lesen (neu, 20261031097010) statt drole===\"verwaltung\"", () => {
  const PK = lies("../../modules/papierkorb/logic.js");
  it("keine Rollenbindung ; das Recht, Standard master + verwaltung ; vollzugriff bleibt", () => {
    expect(PK).not.toContain('drole === "verwaltung"');
    expect(PK).toContain('rechtOderStandard("sonder.papierkorb_lesen", drole, ["master", "verwaltung"]) && hatRecht("schreiben.dateien", drole)');
    expect(PK).toContain('hatRecht("sonder.vollzugriff", drole, VOLL)');
  });
  it("die Tabelle entscheidet", async () => {
    const { darfPapierkorbLesen } = await import("../../modules/papierkorb/logic.js");
    expect(darfPapierkorbLesen("verwaltung")).toBe(true);
    expect(darfPapierkorbLesen("teamleiter")).toBe(false);
    RS.setRechteZeilen([
      ...["administrator", "teamleiter"].map((rolle) => ({ rolle, permission: "sonder.papierkorb_lesen" })),
      ...["administrator", "teamleiter", "verwaltung"].map((rolle) => ({ rolle, permission: "schreiben.dateien" })),
      { rolle: "administrator", permission: "sonder.vollzugriff" }]);
    expect(darfPapierkorbLesen("teamleiter")).toBe(true);
    expect(darfPapierkorbLesen("verwaltung")).toBe(false);
  });
});

describe("⑧ Belegverlust : Tank-Manager-Grenze (kraftstoff/repository.js) → sonder.fehlendes_geld_buchen (bestehend ; Koordinator 6493588078, A4)", () => {
  const KR = lies("../../modules/kraftstoff/repository.js");
  it("keine feste Rolle ; das bestehende Recht, Standard kraftstoff + master (= Prod : kraftstoff, administrator)", () => {
    expect(KR).not.toContain('istTankManager: rolle === "kraftstoff" || rolle === "master"');
    expect(KR).toContain('istTankManager: rechtOderStandard("sonder.fehlendes_geld_buchen", rolle, ["kraftstoff", "master"])');
  });
  it("die Tabelle entscheidet ; die GF bekommt nichts dazu", () => {
    const tm = (d) => RS.rechtOderStandard("sonder.fehlendes_geld_buchen", d, ["kraftstoff", "master"]);
    expect(tm("chefin")).toBe(false);
    nur("sonder.fehlendes_geld_buchen", ["administrator", "ln_manager"]);
    expect(tm("lnb")).toBe(true);
    expect(tm("kraftstoff")).toBe(false);
  });
});
