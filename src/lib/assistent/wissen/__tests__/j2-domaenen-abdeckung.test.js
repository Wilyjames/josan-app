// J2 (Z1, 13.12.2026) — « Josan ne lit pas tout » : chaque domaine, EXÉCUTÉ un par un sur des sources réalistes.
// Pour chacun des 66 domaines de `josan:wissen_voll_1213` :
//   ① il répond lu (gemessen) avec les données de sa source, sans montant, sans motif de santé, sans « undefined » ;
//   ② il LIT vraiment : la même source, lue mais vide, change la réponse (un texte fixe ne bougerait pas) ;
//   ③ sans sa source (retirée), il dit « nicht gelesen » — jamais « rien » ;
//   ④ les droits : avec les VRAIS menus (roles.js), les 15 profils et le Mitarbeiter — réponse si la vue est au menu,
//      sinon refus « kein_recht » et aucun lecteur appelé.
// Noms inventés seulement. Aucune source réseau : welt est posé à la main (j2-welten.js).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { betriebWelt, ressourcenWelt, kfWelt, zwillingWelt, holen, setzen, leeren } from "./j2-welten.js";

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));

const { ALLE_DOMAENEN, wissenStellen, darfDomain } = await import("../stellen.js");
const { DISPO_ALLOW, ansichtenVon } = await import("../../../roles.js");
const { TAGESBERICHT_SCHALTER } = await import("../../../../modules/tagesbericht/konstanten.js");

const SCHLUESSEL = ["josan:wissen_voll_1213", "zwilling:stundenkette_1213", "zwilling:ablauf_kontrolle_1213", "zwilling:ein_zustand_1213",
  "zwilling:katalog_verteilung_1213", "zwilling:regler_1213", "zwilling:mein_zwilling_1205", TAGESBERICHT_SCHALTER];
beforeEach(() => { karte = Object.fromEntries(SCHLUESSEL.map((k) => [k, "an"])); });

const W = { b: betriebWelt, r: ressourcenWelt, k: kfWelt, z: zwillingWelt };
const PERSON = { name: "Muster Anna", maId: "" };
// id → [monde, question, sources à retirer (« nicht gelesen »), sources vidées (preuve de lecture) | { pfad: wert }]
const R = (welt, frage, weg, leer = weg) => ({ welt, frage, weg, leer });
const FAELLE = {
  zwilling_stundenkette: R("z", "Wo verlieren wir diese Woche Stunden?", ["wissen.zwillingSoll"], { lnState: {} }),
  zwilling_vorausblick: R("z", "Was droht?", ["wissen.zwillingAblaufKontrolle", "data"], ["wissen.zwillingAblaufKontrolle"]),
  zwilling_mein_offen: R("z", "Was ist für mich offen?", ["file", "wissen.zwillingMeinZwilling", "wissen.zwillingMeineAblaeufe"], ["wissen.zwillingMeineAblaeufe", "wissen.zwillingMeinZwilling", "file"]),
  zwilling_regler: R("z", "Welche Stufe der Selbstständigkeit gilt?", ["wissen.zwillingRegler", "wissen.zwillingAutonomie"], ["wissen.zwillingRegler"]),
  zwilling_erfahrung: R("z", "Welche Lehren gelten diese Woche?", ["wissen.zwillingLehren"]),
  zwilling_ketten: R("z", "Welche Ketten laufen?", ["wissen.zwillingKetten"]),
  zwilling_netz: R("z", "Welche Signale bekomme ich?", ["wissen.zwillingMeinZwilling"]),
  zwilling_bilanz: R("z", "Wie ist die Wochenbilanz?", ["wissen.zwillingBilanzWochen"]),
  zwilling_diagnose: R("z", "Wie aktuell ist der digitale Zwilling?", ["wissen", "data", "file"], { "wissen.zwillingSoll": null }),
  meine_schicht: R("b", "Wann ist meine nächste Schicht?", ["data"], ["data.weeks"]),
  meine_antraege: R("b", "Ist mein Urlaub genehmigt?", ["antraege"]),
  schichten_unbesetzt: R("b", "Welche Schichten sind unbesetzt?", ["data"], ["data.weeks"]),
  schichten_problem: R("b", "Welche Schichten haben ein Problem?", ["data"], ["data.weeks"]),
  bestaetigung: R("b", "Welche Schichten sind nicht bestätigt?", ["file"], ["file.schichtUnbestaetigt"]),
  zeitbefund: R("b", "Welche Ist-Zeiten sind offen?", ["wissen.betriebZeitbefunde"], { "wissen.betriebZeitbefunde": {} }),
  zeitmeldung: R("b", "Welche Reklamationen sind offen?", ["antraege"]),
  durchfuehrung: R("b", "Welche Schichten sind nicht durchgeführt?", ["wissen.betriebDurchfuehrung"], { "wissen.betriebDurchfuehrung": {} }),
  bautagebuch: R("b", "Wie steht das Bautagebuch?", ["wissen.betriebBautagebuch"]),
  mein_tagesbericht: R("b", "Wie vollständig ist mein Tagesbericht?", ["wissen.betriebTagesbericht"]),
  abteilungsberichte: R("b", "Welche Berichte sind offen?", ["wissen.betriebKoordination"]),
  abwesenheit: R("b", "Welche Urlaubsanträge sind offen?", ["antraege"]),
  antraege_sonstige: R("b", "Welche Schichttausch-Anträge sind offen?", ["wissen.betriebSonstigeAntraege"]),
  aufgaben: R("b", "Welche Aufgaben sind überfällig?", ["wissen.betriebKoordination"]),
  entscheidungsliste: R("z", "Was steht in der Entscheidungsliste?", ["file"], { file: {} }),
  einsatzsteuerung: R("b", "Was ist in der Einsatzsteuerung zu tun?", ["data"], ["data.weeks"]),
  nachrichten: R("b", "Habe ich ungelesene Nachrichten?", ["wissen.betriebMitteilungen", "wissen.betriebPostfach"]),
  benachrichtigungen: R("b", "Wie viele Benachrichtigungen habe ich?", ["wissen.betriebGlocke"]),
  wochenplan: R("b", "Wie sieht der Wochenplan aus?", ["data"], ["data.weeks"]),
  fuhrpark_fahrzeuge: R("r", "Welche Fahrzeuge haben wir?", ["wissen.r_fuhrpark"]),
  fuhrpark_zuordnung: R("r", "Zeig die Zuordnungen", ["wissen.r_fuhrpark"]),
  fuhrpark_tuev: R("r", "Wann ist der nächste TÜV?", ["wissen.r_fuhrpark", "file.fahrzeugTuevLaeuftAb"], ["wissen.r_fuhrpark"]),
  fuhrpark_anfragen: R("r", "Offene Fahrzeuganfragen?", ["wissen.r_fuhrpark"]),
  fuhrpark_fuehrerschein: R("r", "Wer hat keinen gültigen Führerschein?", ["wissen.r_fuhrpark", "file.fuehrerscheinLaeuftAb"], ["wissen.r_fuhrpark", "file.fuehrerscheinLaeuftAb"]),
  kraftstoff_anfragen: R("r", "Wie viele Kraftstoff-Anfragen sind offen?", ["wissen.r_kraftstoff", "file.kraftstoffOffen"], ["wissen.r_kraftstoff"]),
  kraftstoff_belege: R("r", "Welche Tankbelege fehlen?", ["wissen.r_kraftstoff", "file.belegeFehlen"], { "wissen.r_kraftstoff": { anfragen: [], belegFehlt: [] } }),
  kraftstoff_plausibel: R("r", "Wie ist die Plausibilität?", ["wissen.r_kraftstoff"]),
  unterkunft_betten: R("r", "Wie viele Betten sind frei?", ["wissen.r_unterkuenfte"]),
  unterkunft_fehlt: R("r", "Wer ist ohne Unterkunft?", ["file.unterkunftFehlt"]),
  fahrgemeinschaft: R("r", "Wo ist der Treffpunkt?", ["wissen.r_fahrgemeinschaften", "file.fahrtNachPlanaenderung"]),
  material_bestand: R("r", "Wie viel Material ist im Lager?", ["wissen.r_material", "file.materialNichtBereit"]),
  material_nachbestellung: R("r", "Was muss nachbestellt werden?", ["wissen.r_material"]),
  material_ausgabe: R("r", "Zeig die Materialausgabe", ["wissen.r_material", "file.materialRueckgabeUeberfaellig"]),
  dokumente_ablauf: R("r", "Welche Dokumente laufen ab?", ["wissen.r_verwaltung"]),
  dokument_auffaelligkeiten: R("r", "Gibt es Dubletten?", ["file.dokumentAuffaelligkeiten"]),
  postfach: R("r", "Was liegt im Postfach?", ["wissen.r_postfachOffen", "wissen.r_postfachStatus", "data"], ["wissen.r_postfachOffen", "wissen.r_postfachStatus"]),
  pflicht_vor_einsatz: R("r", "Welche Pflichten sind offen?", ["file.pflichtVorEinsatz"]),
  qualifikationen: R("r", "Welche Qualifikationen sind abgelaufen?", ["wissen.r_verwaltung", "file.maNichtPlanbar"], ["wissen.r_verwaltung"]),
  stamm_mitarbeiter: R("r", "Wie viele aktive Mitarbeiter?", ["data.stammdaten"]),
  stamm_funktionen: R("r", "Welche Funktionen gibt es?", ["data.stammdaten"]),
  stamm_baustellen: R("r", "Welche Baustellen sind aktiv?", ["data"], ["data.weeks"]),
  stamm_kunden: R("r", "Welche Kunden haben wir?", ["data.stammdaten"]),
  kf_projekte: R("k", "Welche Projekte laufen gerade?", ["wissen.kfProjekte"]),
  kf_nachtraege: R("k", "Welche Nachträge sind offen?", ["wissen.kfProjekte"]),
  kf_projektierung: R("k", "Welche Projektierungen warten auf Prüfung?", ["wissen.kfProjektierung"]),
  kf_anforderungen: R("k", "Welche Anforderungen sind offen?", ["wissen.kfAnforderungen"]),
  kf_ln: R("k", "Wie viele Leistungsnachweise fehlen?", ["file", "lnState"], ["file.lnLeistungOhneNachweis", "lnState"]),
  kf_ln_postfach: R("k", "Was liegt im LN-Postfach?", ["file"], ["file.lnFreigabeOhneEmpfaenger"]),
  kf_ln_pruefscore: R("k", "Welche LN haben einen schlechten Prüfscore?", ["wissen.kfLnPruefscore"]),
  kf_monatsabschluss: R("k", "Was blockiert den Monatsabschluss?", ["wissen.kfAbschluss", "file.monatNichtAbschliessbar"]),
  kf_lohn_pruefung: R("k", "Welche Anomalien prüft der Lohn-Prüfassistent?", ["file"], ["file.lohnIstAbweichung"]),
  kf_kennzahlen: R("k", "Wie viele Stunden sind diese Woche geplant? Kennzahlen bitte", ["data"], ["data.weeks"]),
  kf_notation: R("k", "Welche Notenvorschläge sind offen?", ["wissen.kfNotation"]),
  kf_audit_probe: R("k", "Wie stehen die Audit-Proben? Audit-Probe", ["wissen.kfAuditProbe"]),
  kf_qm: R("k", "Was steht im Qualitätsmanagement?", ["file"], ["file.einweisungFehlt"]),
  kf_verlauf: R("k", "Zeig mir den Verlauf", ["wissen.kfVerlauf"]),
  kf_rechnungen: R("k", "Welche Rechnungen fehlen?", ["file", "data"], ["data.weeks"]),
};

const texte = (a) => [a.kopf, a.grenze || "", ...(a.zeilen || []).map((z) => z.text)].join("\n");
const lesen = (d, welt, drole = "chefin") => d.leser({ text: FAELLE[d.id].frage, absichten: ["liste"], zeit: null, drole, person: PERSON, kontext: { drole, person: PERSON } }, welt);
function mitLeer(f) {
  const w = W[f.welt]();
  if (Array.isArray(f.leer)) for (const p of f.leer) setzen(w, p, leeren(holen(w, p)));
  else for (const [p, v] of Object.entries(f.leer)) setzen(w, p, v);
  return w;
}
function ohne(f) { const w = W[f.welt](); for (const p of f.weg) setzen(w, p, undefined); return w; }

describe("J2 — les 66 domaines lisent vraiment leur source", () => {
  it("le banc couvre chaque domaine, et rien d'autre", () => {
    expect(Object.keys(FAELLE).sort()).toEqual(ALLE_DOMAENEN.map((d) => d.id).sort());
    expect(ALLE_DOMAENEN.length).toBe(66);
  });
  for (const d of ALLE_DOMAENEN) {
    describe(d.id, () => {
      const f = FAELLE[d.id];
      it("① répond lu, avec les données, sans montant ni motif de santé", () => {
        const a = lesen(d, W[f.welt]());
        expect(a.gemessen, a.kopf).toBe(true);
        expect(texte(a)).not.toMatch(/undefined|NaN|\[object|€|777|1234|GEHEIM/);
      });
      it("② lit la source : la même source vide change la réponse", () => {
        const voll = texte(lesen(d, W[f.welt]()));
        const leer = texte(lesen(d, mitLeer(f)));
        expect(leer, `${d.id} rend le même texte avec une source vide`).not.toBe(voll);
      });
      it("③ sans la source : « nicht gelesen », jamais « rien »", () => {
        const a = lesen(d, ohne(f));
        if (d.id === "zwilling_diagnose") {   // le diagnostic DIT ce qui n'est pas lu, partie par partie
          expect(texte(a)).toMatch(/0 gelesen/);
          expect(texte(a)).toMatch(/Wochenplan: nicht gelesen/);
          return;
        }
        expect(a.gemessen, a.kopf).toBe(false);
        expect(a.kopf).toMatch(/nicht gelesen|nicht gemessen/);
      });
    });
  }
});

describe("J2 — les droits, avec les vrais menus : 15 profils et le Mitarbeiter", () => {
  const PROFILE = Object.keys(DISPO_ALLOW);
  it("quinze profils dans la matrice", () => { expect(PROFILE.length).toBe(15); });
  const erwartet = (d, drole) => {
    if (!d.ansicht) return true;
    const menu = ansichtenVon(drole) || [];
    return [].concat(d.ansicht).some((a) => menu.includes(a));
  };
  for (const drole of PROFILE) {
    it(`${drole} : réponse si la vue est au menu, refus sinon`, () => {
      const faux = [];
      for (const d of ALLE_DOMAENEN) {
        const k = { drole, person: PERSON };
        const e = wissenStellen(FAELLE[d.id].frage, k, W[FAELLE[d.id].welt]());
        if (!e || e.frage !== `wissen:${d.id}`) continue;   // la phrase de banc va à un autre domaine pour ce profil : couvert par wissen-alle
        const ok = erwartet(d, drole);
        if (darfDomain(d, k) !== ok) faux.push(`${d.id}: darfDomain`);
        if (ok && (e.refus || !e.antwort)) faux.push(`${d.id}: refusé à tort`);
        if (!ok && (!e.refus || e.refus.code !== "kein_recht" || e.antwort)) faux.push(`${d.id}: lu sans droit`);
      }
      expect(faux).toEqual([]);
    });
  }
  it("Mitarbeiter (drole null, sa personne) : seulement les domaines « soi-même »", () => {
    const k = { drole: null, person: PERSON };
    for (const d of ALLE_DOMAENEN) expect(darfDomain(d, k), d.id).toBe(!d.ansicht);
    const e = wissenStellen("Welche Fahrzeuge haben wir?", k, ressourcenWelt());
    expect(e.refus && e.refus.code).toBe("kein_recht");
  });
  it("sans profil ni personne : rien", () => {
    for (const d of ALLE_DOMAENEN) expect(darfDomain(d, null), d.id).toBe(false);
  });
});

describe("J2 — les corrections, prouvées", () => {
  const dom = (id) => ALLE_DOMAENEN.find((d) => d.id === id);
  it("Lohn-Prüfassistent : sans la file, « nicht gelesen » (plus « nichts offen ») ; le catalogue reste, marqué", () => {
    const d = dom("kf_lohn_pruefung");
    const p = (text) => ({ text, absichten: text.includes("offen") ? ["offen"] : ["liste"], drole: "lohn" });
    const offen = d.leser(p("Was ist im Lohn offen?"), { jetzt: "2026-12-10T12:00:00Z" });
    expect(offen.gemessen).toBe(false);
    expect(offen.kopf).toMatch(/noch nicht gelesen/);
    const katalog = d.leser(p("Welche Anomalien prüft der Lohn-Prüfassistent?"), {});
    expect(katalog.gemessen).toBe(false);
    expect(katalog.kopf).toMatch(/aktuellen Hinweise sind auf diesem Gerät noch nicht gelesen/);
    expect(katalog.zeilen.length).toBeGreaterThan(5);
    const lu = d.leser(p("Welche Anomalien prüft der Lohn-Prüfassistent?"), kfWelt());
    expect(lu.gemessen).toBe(true);
    expect(lu.zeilen[0].text).toBe("Ist-Stunden weichen vom Plan ab: 1 — zuständig: Lohnbuchhaltung");
    expect(JSON.stringify(lu)).not.toMatch(/Max Muster|120/);
  });
  it("Baustellen-Postfach : la réponse tirée du plan dit ce qui n'est pas lu", () => {
    const w = ressourcenWelt(); delete w.wissen.r_postfachOffen; delete w.wissen.r_postfachStatus;
    const a = dom("postfach").leser({ text: "Was liegt im Postfach?", absichten: ["liste"], drole: "chefin" }, w);
    expect(a.gemessen).toBe(true);
    expect(a.grenze).toBe("Auf diesem Gerät noch nicht gelesen: die offenen Pflichtangaben und der Bearbeitungsstand der Dateien.");
    const voll = dom("postfach").leser({ text: "Was liegt im Postfach?", absichten: ["liste"], drole: "chefin" }, ressourcenWelt());
    expect(voll.grenze).toBeUndefined();
  });
});
