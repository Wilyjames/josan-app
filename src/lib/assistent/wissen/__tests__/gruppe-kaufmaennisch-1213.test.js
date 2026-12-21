// JOSAN VOLL (Z1, 13.12.2026) — groupe « kaufmaennisch » : reconnaissance (de, fr), réponse lue,
// « nicht gelesen », refus sans la vue, mode aperçu ; et aucun montant, aucune donnée de santé.
import { describe, it, expect, vi } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));

const ALLE = ["projekte", "showroom", "ln", "lohnmonat", "lohn", "monat", "quartal", "notation", "auditmappe",
  "dokumente", "qmcockpit", "verlauf", "finanzen", "durchfuehrung"];
vi.mock("../../../roles.js", async (orig) => ({ ...(await orig()), ansichtenVon: (d) => (d === "chefin" ? ALLE : []) }));

const { wissenStellen } = await import("../stellen.js");
const { DOMAENEN } = await import("../gruppe-kaufmaennisch.js");
const { QUELLEN } = await import("../../../../modules/assistent/wissen/quellen-kaufmaennisch.js");

const tag = (u) => ({ uhrzeit: u, kunde: "Muster AG", status: "" });
const woche = { tag: "KW50", monday: "2026-12-07", blocks: [{ titles: ["Musterbaustelle", "Musterbaustelle", "", "", "", "", ""],
  days: [tag("07:00-15:00"), tag("07:00-15:00"), {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ gemeldet: "Max Muster", funktion: "SAKRA" }, { gemeldet: "Max Muster", funktion: "SAKRA" }, {}, {}, {}, {}, {}] }] }] };
const BASIS = { jetzt: "2026-12-10T12:00:00Z", data: { weeks: [woche] } };
const K = { drole: "chefin" };

const FAELLE = [
  { id: "kf_projekte", de: "Welche Projekte laufen gerade?", fr: "Quels projets sont en cours ?",
    welt: { wissen: { kfProjekte: { projekte: [{ id: "p1", titel: "Musterprojekt", kunde: "Muster AG", zeitraum: { von: "2026-12-01", bis: "2026-12-20" } }], nachtraege: [] } } },
    kopf: /1 aktives Projekt/, zeile: /Musterprojekt.*läuft bis 20\.12\.2026/, offen: true },
  { id: "kf_nachtraege", de: "Welche Nachträge sind offen?", fr: "Quels avenants sont ouverts ?",
    welt: { wissen: { kfProjekte: { projekte: [{ id: "p1", titel: "Musterprojekt" }], nachtraege: [{ id: "n1", projektId: "p1", status: "genehmigt", betreff: "Mehrstunden", genehmigtTs: "2026-11-01", betrag: 1234 }] } } },
    kopf: /Nachtrag liegt zu lange/, zeile: /Mehrstunden \(Musterprojekt\).*seit \d+ Tagen/, offen: true },
  { id: "kf_projektierung", de: "Welche Projektierungen warten auf Prüfung?", fr: "Où en est la projection ?",
    welt: { wissen: { kfProjektierung: [{ id: "x1", nummer: "PJ-1", zustand: "zur_pruefung", geltung: { bis: "2026-12-12" } }] } },
    kopf: /Projektierung/, zeile: /PJ-1 wartet auf Prüfung/, offen: true },
  { id: "kf_anforderungen", de: "Welche Anforderungen sind offen?", fr: "Combien de requetes sont en retard ?",
    welt: { wissen: { kfAnforderungen: { anforderungen: [{ id: "a1", typ: "ln_anfordern", gesamt: 3, erledigt: 1, ueberfaellig: 1, faelligkeit: { etikett: "seit gestern" } }] } } },
    kopf: /1 offene Anforderung/, zeile: /Leistungsnachweis anfordern: 1 von 3 erledigt.*überfällig/, offen: true },
  { id: "kf_ln", de: "Wie viele Leistungsnachweise fehlen?", fr: "Combien de justificatifs de prestation manquent ?",
    welt: { file: { lnLeistungOhneNachweis: [{ baustelle: "Musterbaustelle", tag: "2026-12-08" }], lnAbgelehnt2x: [] },
      lnState: { "KW50|0|0": { st: "abgelehnt" }, "KW50|0|1": { st: "hochgeladen" } } },
    kopf: /1 fehlen, 1 abgelehnt, 1 zu prüfen/, offen: true },
  { id: "kf_ln_postfach", de: "Was liegt im LN-Postfach?", fr: "Qu'y a-t-il dans la boite ln ?",
    welt: { file: { lnFreigabeOhneEmpfaenger: [{ titel: "Musterbaustelle" }] } },
    kopf: /1 freigegeben, noch nicht versendet/, zeile: /Musterbaustelle/, offen: true },
  { id: "kf_ln_pruefscore", de: "Welche LN haben einen schlechten Prüfscore?", fr: "Quel est le score de controle ?",
    welt: { wissen: { kfLnPruefscore: [{ titel: "LN prüfen · Musterbaustelle · 2 Abweichungen", anzahl: 2, stufe: "kritisch" }] } },
    kopf: /1 eingegangener LN weicht vom Plan ab, 1 davon kritisch/, zeile: /Musterbaustelle.*kritisch/, offen: true },
  { id: "kf_monatsabschluss", de: "Was blockiert den Monatsabschluss?", fr: "Où en est la clôture du mois ?",
    welt: { wissen: { kfAbschluss: { "2026-11": { status: "offen" } } }, file: { monatNichtAbschliessbar: [{ name: "2026-12", betroffen: [{ label: "LN unvollständig", anzahl: 2 }] }] } },
    kopf: /Monatsabschluss/, zeile: /11\/2026/, offen: true },
  { id: "kf_lohn_pruefung", de: "Welche Anomalien prüft der Lohn-Prüfassistent?", fr: "Quelles anomalies de paie existent ?",
    welt: { file: { lohnIstAbweichung: [{ name: "Max Muster", minuten: 120 }], lohnAbrechnungUngesehen: [] } },
    kopf: /prüft \d+ Anomaliearten/, zeile: /zuständig: Lohnbuchhaltung/, offen: true, statisch: true },
  { id: "kf_kennzahlen", de: "Wie viele Stunden sind diese Woche geplant? Kennzahlen bitte", fr: "Quel est le taux de couverture ?",
    welt: {}, kopf: /geplant 15 h, geleistet 15 h, Abdeckung 100 %/, offen: false },
  { id: "kf_notation", de: "Welche Notenvorschläge sind offen?", fr: "Combien de propositions de note ?",
    welt: { wissen: { kfNotation: { vorschlaege: [{ quelle: "puenktlichkeit" }], stellungnahmen: [], schuldfragen: 0 } } },
    kopf: /1 Vorschlag offen/, zeile: /Pünktlichkeit: 1 offen/, offen: true },
  { id: "kf_audit_probe", de: "Wie stehen die Audit-Proben? Audit-Probe", fr: "Où en est le radar d'audit ?",
    welt: { wissen: { kfAuditProbe: [{ bezeichnung: "Musterbaustelle", gedeckt: 4, gesamt: 6, luecken: 2, score: 67 }] } },
    kopf: /67 % gedeckt, 2 Lücken/, zeile: /Musterbaustelle: 67 %/, offen: true },
  { id: "kf_qm", de: "Was steht im Qualitätsmanagement?", fr: "Qu'en est-il de la gestion de la qualite ?",
    welt: { file: {} }, kopf: /QM-Lage: \d+ offene Punkte/, offen: false },
  { id: "kf_verlauf", de: "Zeig mir den Verlauf", fr: "Montre l'historique",
    welt: { wissen: { kfVerlauf: [{ ts: "2026-12-09T10:00:00Z", domaene: "projekte", aktion: "projekt_angelegt", akteur: "Muster" }] } },
    kopf: /letzten Aktionen/, zeile: /Projekte · .*Muster/, offen: false },
  { id: "kf_rechnungen", de: "Welche Rechnungen fehlen?", fr: "Quelles factures manquent ?",
    welt: {}, kopf: /1 aktive Baustelle ohne Rechnung/, zeile: /Rechnung fehlt: Musterbaustelle/, offen: true },
];

const alleTexte = (a) => [a.kopf, a.grenze || "", ...(a.zeilen || []).map((z) => z.text)].join("\n");

describe("Josan voll — groupe kaufmaennisch", () => {
  it("jeder Bereich hat einen Fall, Ziele sind echte Menü-Ansichten, sechs Sprachen", async () => {
    const { DISPO_ALLOW } = await vi.importActual("../../../roles.js");
    const echt = new Set(Object.values(DISPO_ALLOW).flat());
    expect(FAELLE.map((f) => f.id).sort()).toEqual(DOMAENEN.map((d) => d.id).sort());
    for (const d of DOMAENEN) {
      for (const v of [].concat(d.ansicht)) expect(echt.has(v), `${d.id} ${v}`).toBe(true);
      for (const l of ["de", "fr", "en", "tr", "pl", "ro"]) expect(d.objekte[l].length, `${d.id} ${l}`).toBeGreaterThan(0);
    }
  });

  for (const f of FAELLE) {
    describe(f.id, () => {
      const welt = { ...BASIS, ...f.welt };
      it("erkennt de und fr", () => {
        expect(wissenStellen(f.de, K, welt).frage).toBe(`wissen:${f.id}`);
        expect(wissenStellen(f.fr, K, welt).frage).toBe(`wissen:${f.id}`);
      });
      it("antwortet gelesen, auf Deutsch, ohne Betrag", () => {
        const a = wissenStellen(f.de, K, welt).antwort;
        expect(a.gemessen).toBe(true);
        expect(a.kopf).toMatch(f.kopf);
        if (f.zeile) expect(a.zeilen.map((z) => z.text).join("\n")).toMatch(f.zeile);
        for (const z of a.zeilen) if (z.ziel) expect(ALLE).toContain(z.ziel.view);
        const t = alleTexte(a);
        expect(t).not.toMatch(/€|EUR\b|\d+,\d{2}\s*€/);
        expect(t).not.toMatch(/G25|Untersuchung|Max Muster|Vorschuss/);
      });
      it("sagt « nicht gelesen », wenn die Quelle fehlt", () => {
        const leer = f.id === "kf_kennzahlen" || f.id === "kf_rechnungen" ? { jetzt: BASIS.jetzt } : { jetzt: BASIS.jetzt };
        const d = DOMAENEN.find((x) => x.id === f.id);
        const a = d.leser({ text: f.de, absichten: ["liste"], drole: "chefin", ueberblick: !!f.statisch }, leer);
        expect(a.gemessen).toBe(false);
        expect(a.kopf).toMatch(/nicht gelesen/);
      });
      it("verweigert ohne die Ansicht (Relais)", () => {
        const e = wissenStellen(f.de, { drole: "verwaltung" }, welt);
        expect(e.refus.code).toBe("kein_recht");
        expect(e.antwort).toBeUndefined();
      });
      it("Überblick: kurzer Kopf, nur Offenes", () => {
        const d = DOMAENEN.find((x) => x.id === f.id);
        const a = d.leser({ text: "", absichten: ["ueberblick"], drole: "chefin", ueberblick: true }, welt);
        expect(a.gemessen).toBe(true);
        expect(a.kopf.length).toBeLessThan(120);
        if (f.offen) expect(a.zeilen.length).toBeGreaterThan(0); else expect(a.zeilen).toHaveLength(0);
      });
    });
  }

  it("Überblick über alles: die offenen Bereiche des Profils", () => {
    const welt = { ...BASIS, ...FAELLE.reduce((w, f) => ({ wissen: { ...(w.wissen || {}), ...((f.welt && f.welt.wissen) || {}) },
      file: { ...(w.file || {}), ...((f.welt && f.welt.file) || {}) } }), {}) };
    const e = wissenStellen("Was ist offen?", K, welt);
    expect(e.frage).toBe("wissen:ueberblick");
    expect(e.antwort.zeilen.length).toBeGreaterThan(5);
  });

  it("Quellen: ohne Ansicht wird nichts gelesen, ein Fehler wird null", async () => {
    for (const laden of Object.values(QUELLEN)) expect(await laden({ drole: "verwaltung" })).toBeUndefined();
    const r = await QUELLEN.kfLnPruefscore({ drole: "chefin" });
    expect(r === null || Array.isArray(r)).toBe(true);
  });
});
