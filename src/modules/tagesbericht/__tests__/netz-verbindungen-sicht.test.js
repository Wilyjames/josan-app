// ============================================================
//  NETZ · « Verbindungen (Stufe) » (M9, 30.11) — la vue PURE (netzVerbindungen.js), le dépôt et le rendu serveur.
//   ① plafonds : la règle du catalogue (SCHUTZ, STUFE_FREIGEGEBEN, `ausserhalb`) ; S06 / F19 : aucun « Ja », « Lohn: bleibt
//      aus » ; S05 S08 S09 F01 F02 R37 B05 : jusqu'à 1 ; jamais au-dessus de 1 ; d'accord avec verdrahtungKern.stufeVon ;
//   ② fusion : groupes du catalogue, ordre, comptes, ligne serveur (état, version), niveau effectif plafonné, orphelines ;
//   ③ arguments : Ja (ja, 1), Nein (nein, 0), Zurücknehmen (offen, 0) ; version null sans ligne, sinon la lue ; refus ;
//   ④ erreurs : PT409 / 40001 → relire ; 42501 → page fermée aux gestes ; 22023 ; sans réseau ; le reste ;
//   ⑤ le dépôt : le nom de la RPC en littéral, les arguments exacts ; niveau 2 refusé SANS appel ;
//   ⑥ la page : le bloc replié pour la Leitung seule ; aucun appel au rendu ; classes d'hier ; ni lien ni liste native.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DRAHT_VORSCHLAEGE } from "../../../lib/zwilling/drahtVorschlaege.js";
import { stufeVon } from "../../../lib/zwilling/verdrahtungKern.js";
import { verbindungObergrenze, verbindungenSicht, verbindungEintrag, verbindungArgs, verbindungFehler, verbindungErfolg, verbindungTitel,
  VERBINDUNG_GRUPPEN, VERBINDUNG_STUFE_MAX } from "../netzVerbindungen.js";
import { verbindungenRepository, _bancNetzClientSetzen } from "../netzVorschlaege.js";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import NetzVerbindungen from "../components/NetzVerbindungen.jsx";

const draht = (id) => DRAHT_VORSCHLAEGE.find((d) => d.id === id);
const SIEBEN = ["S05", "S08", "S09", "F01", "F02", "R37", "B05"];
const PAIE = ["S06", "F19"];
const AUSSEN = ["S11", "S45"];
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const eintrag = (id, zeile = null) => verbindungEintrag(draht(id), zeile);
const zeile = (id, entscheidung, stufe, version) => ({ draht_id: id, entscheidung, stufe, version, geaendert_am: "2026-11-30T08:00:00Z" });

afterEach(() => { _bancNetzClientSetzen(null); });

describe("① plafonds", () => {
  it("S06 et F19 (paie) : plafond 0, aucun « Ja », la raison « Lohn: bleibt aus »", () => {
    for (const id of PAIE) {
      const g = verbindungObergrenze(draht(id));
      expect(g.max, id).toBe(0);
      expect(g.grenzeText, id).toBe("Lohn: bleibt aus");
      expect(eintrag(id).kannJa, id).toBe(false);
      expect(verbindungArgs(eintrag(id), "ja"), id).toBeNull();
    }
  });

  it("les 7 (S05 S08 S09 F01 F02 R37 B05) : jusqu'à 1 ; S09 garde « Geld »", () => {
    for (const id of SIEBEN) {
      expect(verbindungObergrenze(draht(id)).max, id).toBe(1);
      expect(eintrag(id).kannJa, id).toBe(true);
      expect(verbindungArgs(eintrag(id), "ja"), id).toEqual({ p_draht_id: id, p_entscheidung: "ja", p_stufe: 1, p_version: null });
    }
    expect(verbindungObergrenze(draht("S09")).grenzeText).toBe("Geld: höchstens Vorschlagen");
    expect(verbindungObergrenze(draht("S08")).grenzeText).toBe("");
  });

  it("hors de l'app (S11, S45) : plafond 0 ; jamais au-dessus de 1 ; d'accord avec stufeVon", () => {
    for (const id of AUSSEN) {
      const g = verbindungObergrenze(draht(id));
      expect(g.max, id).toBe(0);
      expect(g.gruende, id).toContain("ausserhalb");
      expect(g.grenzeText, id).toMatch(/^Außerhalb der App: bleibt aus/);
      expect(g.grenzeText, id).not.toMatch(/Inhaberin|\d{2}\.\d{2}/);
    }
    expect(VERBINDUNG_STUFE_MAX).toBe(1);
    for (const d of DRAHT_VORSCHLAEGE) {
      const g = verbindungObergrenze(d);
      expect(g.max, d.id).toBeGreaterThanOrEqual(0);
      expect(g.max, d.id).toBeLessThanOrEqual(1);
      if (!AUSSEN.includes(d.id)) expect(g.max, d.id).toBe(stufeVon(d, { [d.id]: 3 }).stufe);
    }
    expect(verbindungObergrenze(draht("S07")).max).toBe(1);   // person : 2 au garde-fou, 1 ouvert aujourd'hui
  });
});

describe("② fusion", () => {
  it("les groupes du catalogue, dans l'ordre ; tout le catalogue ; sans ligne : offen", () => {
    const s = verbindungenSicht([]);
    expect(s.gruppen.map((g) => g.key)).toEqual(VERBINDUNG_GRUPPEN.map((g) => g.key));
    expect(s.eintraege.map((e) => e.id)).toEqual(DRAHT_VORSCHLAEGE.map((d) => d.id));
    expect(s.gruppen.reduce((n, g) => n + g.zahlen.alle, 0)).toBe(DRAHT_VORSCHLAEGE.length);
    expect(s.eintraege.every((e) => e.stand === "offen" && e.version === null && !e.kannZuruecknehmen)).toBe(true);
    expect(s.gruppen.find((g) => g.key === "S").eintraege[0].id).toBe("S01");
  });

  it("une ligne : état, version, niveau effectif plafonné ; orphelines comptées ; lignes illisibles ignorées", () => {
    const s = verbindungenSicht([zeile("S08", "ja", 1, 3), zeile("S06", "ja", 1, 2), zeile("S07", "nein", 0, 1), zeile("Z99", "ja", 1, 1),
      { draht_id: "kaputt" }, null]);
    const e = (id) => s.eintraege.find((x) => x.id === id);
    expect(e("S08")).toMatchObject({ entscheidung: "ja", stufe: 1, stand: "an", version: 3, kannJa: false, kannNein: true, kannZuruecknehmen: true });
    expect(e("S06")).toMatchObject({ entscheidung: "ja", stufe: 0, stand: "aus", kannJa: false });   // décidée avant le plafond : 0
    expect(e("S07")).toMatchObject({ stand: "aus", standText: "Ausgeschaltet", kannJa: true, kannNein: false, kannZuruecknehmen: true });
    expect(s.verwaist).toEqual(["Z99"]);
    const S = s.gruppen.find((g) => g.key === "S").zahlen;
    expect(S.an + S.offen + S.aus).toBe(S.alle);
    expect(S).toMatchObject({ an: 1, aus: 2 });
    expect(verbindungEintrag(draht("S08"), zeile("S08", "ja", 3, 1)).stufe).toBe(1);   // jamais au-dessus de 1
  });

  it("le titre : la source et la cible en mots, le nom du modèle s'il est là", () => {
    // M40-P8 (06.12) netz-libelles-alt ① : la source d'une Meldung dit le texte de GLOCKE_TEXT (hier : « Meldung · ln akzeptiert ») ;
    // la cible ne change pas (nom du modèle s'il est là, sinon l'id)
    expect(verbindungTitel(draht("S41"))).toBe("Meldung · Leistungsnachweis akzeptiert → startet einsatz zur rechnung");
    expect(verbindungTitel(draht("S41"), { modelle: [{ id: "einsatz_zur_rechnung", name: "Einsatz zur Rechnung" }] }))
      .toBe("Meldung · Leistungsnachweis akzeptiert → startet Einsatz zur Rechnung");
    expect(verbindungTitel(draht("U01"))).toBe("Schritt 2 von neue baustelle → startet sicherungsplan");
    expect(verbindungTitel(draht("F19"))).toBe("Ende von monatsabschluss lohn → startet ust bwa");
    expect(verbindungTitel(draht("R01"))).toBe("Meldung · Leistungsnachweis angefordert → meldet Schritt 1 von ln anforderung");   // M40-P8 netz-libelles-alt ① (hier : « ln angefordert »)
    expect(verbindungTitel(draht("B08"))).toBe("Ereignis · Rechnung bezahlt → beendet rechnung verfolgung");
    expect(verbindungTitel(draht("S46"))).toBe("Kalender · Monat → startet projekt controlling");
    expect(eintrag("S43").wenn).not.toMatch(/Schalter|M3|D2/);
  });
});

describe("③ arguments", () => {
  it("première décision : p_version null ; ensuite la version lue", () => {
    expect(verbindungArgs(eintrag("S08"), "nein")).toEqual({ p_draht_id: "S08", p_entscheidung: "nein", p_stufe: 0, p_version: null });
    const e = eintrag("S08", zeile("S08", "nein", 0, 4));
    expect(verbindungArgs(e, "ja")).toEqual({ p_draht_id: "S08", p_entscheidung: "ja", p_stufe: 1, p_version: 4 });
    expect(verbindungArgs(e, "nein")).toBeNull();                       // déjà « nein »
    expect(verbindungArgs(e, "zuruecknehmen")).toEqual({ p_draht_id: "S08", p_entscheidung: "offen", p_stufe: 0, p_version: 4 });
    expect(verbindungArgs(eintrag("S08"), "zuruecknehmen")).toBeNull(); // rien à reprendre
    expect(verbindungArgs(eintrag("S08"), "automatisch")).toBeNull();
    expect(verbindungArgs(null, "ja")).toBeNull();
  });

  it("jamais au-dessus du plafond ni de 1, même avec un eintrag forcé", () => {
    expect(verbindungArgs({ ...eintrag("S06"), kannJa: true }, "ja")).toBeNull();
    expect(verbindungArgs({ ...eintrag("S08"), maxStufe: 3 }, "ja").p_stufe).toBe(1);
    expect(verbindungArgs(eintrag("S06"), "nein")).toEqual({ p_draht_id: "S06", p_entscheidung: "nein", p_stufe: 0, p_version: null });
    for (const d of DRAHT_VORSCHLAEGE) for (const a of ["ja", "nein", "zuruecknehmen"]) {
      const x = verbindungArgs(eintrag(d.id, zeile(d.id, "ja", 1, 2)), a);
      if (x) expect(x.p_stufe, `${d.id} ${a}`).toBeLessThanOrEqual(verbindungObergrenze(d).max);
    }
  });
});

describe("④ erreurs", () => {
  it("PT409 / 40001 relisent ; 42501 ferme ; 22023 ; sans réseau ; le reste", () => {
    for (const code of ["PT409", "40001"]) expect(verbindungFehler({ fehler: "x", code })).toMatchObject({ neuLaden: true, gesperrt: false, text: expect.stringMatching(/schneller/) });
    expect(verbindungFehler({ fehler: "x", code: "42501" })).toEqual({ text: "Nur die Geschäftsführung entscheidet über Verbindungen.", neuLaden: false, gesperrt: true });
    expect(verbindungFehler({ fehler: "x", code: "22023" }).text).toBe("Angabe ungültig — bitte neu laden.");
    expect(verbindungFehler({ fehler: "x", code: null, ohneNetz: true }).text).toMatch(/Keine Verbindung/);
    expect(verbindungFehler({ fehler: "boom", code: "XX000" }).text).toBe("Entscheidung nicht gespeichert — bitte erneut versuchen.");
    expect(verbindungErfolg("S08", "ja")).toBe("S08: Vorschlagen erlaubt.");
    expect(verbindungErfolg("S08", "zuruecknehmen")).toBe("S08: Entscheidung zurückgenommen — wieder offen.");
  });
});

describe("⑤ le dépôt", () => {
  it("le nom de la RPC, les arguments exacts ; PT409 du serveur → code de conflit ; niveau 2 refusé sans appel", async () => {
    const rpc = vi.fn(async (name, args) => (name === "tagesbericht_draehte_lesen" ? { data: [], error: null }
      : args.p_version === 9 ? { data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } }
        : { data: { draht_id: args.p_draht_id, entscheidung: args.p_entscheidung, stufe: args.p_stufe, version: 1 }, error: null }));
    _bancNetzClientSetzen({ rpc });
    expect(await verbindungenRepository.lesen()).toEqual([]);
    expect(rpc).toHaveBeenLastCalledWith("tagesbericht_draehte_lesen", {});
    const a = verbindungArgs(eintrag("S08"), "ja");
    expect(await verbindungenRepository.entscheiden(a)).toMatchObject({ draht_id: "S08", stufe: 1 });
    expect(rpc).toHaveBeenLastCalledWith("tagesbericht_draht_entscheiden", { p_draht_id: "S08", p_entscheidung: "ja", p_stufe: 1, p_version: null });
    const k = await verbindungenRepository.entscheiden({ ...a, p_version: 9 });
    expect(verbindungFehler(k).neuLaden).toBe(true);
    rpc.mockClear();
    for (const falsch of [{ ...a, p_stufe: 2 }, { ...a, p_stufe: 3 }, { ...a, p_draht_id: "s08" }, { ...a, p_entscheidung: "vielleicht" }, { ...a, p_version: 0 }]) {
      expect((await verbindungenRepository.entscheiden(falsch)).code).toBe("22023");
    }
    expect(rpc).not.toHaveBeenCalled();
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/netzVorschlaege.js"), "utf8");
    expect(src).toContain('s.rpc("tagesbericht_draehte_lesen", {})');
    expect(src).toContain('s.rpc("tagesbericht_draht_entscheiden",');
  });
});

describe("⑥ la page", () => {
  const repo = () => ({ lesen: vi.fn(async () => []), entscheiden: vi.fn(async () => ({})), stand: vi.fn(async () => null) });
  const vrepo = () => ({ lesen: vi.fn(async () => []), entscheiden: vi.fn(async () => ({})) });

  it("Leitung : le bloc replié sous le Netz-Stand, aucun appel ; Büro : rien", () => {
    const v = vrepo();
    const h = renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: true, start: [], repo: repo(), verbindungenRepo: v,
      startStand: { letzter_lauf: "2026-11-30T01:00:00Z", zaehler: { links: 159 } } }));
    expect(h).toContain('data-anker="tagesbericht.netz.verbindungen"');
    expect(h).toMatch(/<button type="button" class="tb-knopf" aria-expanded="false" aria-controls="[^"]+">Verbindungen \(Stufe\)<\/button>/);
    expect(h.indexOf("Verknüpfungen 159")).toBeLessThan(h.indexOf("Verbindungen (Stufe)"));
    expect(h).not.toContain("data-verbindung=");
    expect(v.lesen).not.toHaveBeenCalled();
    const b = renderToStaticMarkup(createElement(NetzVorschlaege, { darfEntscheiden: false, start: [{ id: "x", tun: "starten", ablauf_id: "a", anlass: "a:1",
      quelle: "glocke:a", erstellt_am: "2026-11-30T08:00:00Z" }], repo: repo(), verbindungenRepo: v }));
    expect(b).not.toContain("tagesbericht.netz.verbindungen");
    expect(b).not.toContain("Verbindungen");
  });

  it("déplié : S06 et F19 sans « Ja », avec la raison ; S08 « Ja » et « Nein » ; ni lien ni liste native ; classes d'hier", () => {
    const h = renderToStaticMarkup(createElement(NetzVerbindungen, { start: [zeile("S05", "ja", 1, 2)], startOffen: true, startGruppen: ["S", "F", "R", "B", "U"], repo: vrepo() }));
    const karte = (id) => (h.match(new RegExp(`<li[^>]*data-verbindung="${id}"[\\s\\S]*?</li>`)) || [""])[0];
    for (const id of PAIE) {
      expect(karte(id), id).toContain("Lohn: bleibt aus");
      expect(karte(id), id).not.toContain('data-verbindung-geste="ja"');
    }
    expect(karte("S08")).toContain('data-verbindung-geste="ja"');
    expect(karte("S08")).toContain('data-verbindung-geste="nein"');
    expect(karte("S08")).not.toContain('data-verbindung-geste="zuruecknehmen"');
    expect(karte("S05")).toContain("Vorschlagen erlaubt");
    expect(karte("S05")).toContain('data-verbindung-geste="zuruecknehmen"');
    expect(karte("S05")).not.toContain('data-verbindung-geste="ja"');
    expect((h.match(/<li /g) || []).length).toBe(DRAHT_VORSCHLAEGE.length);
    expect(h).toContain('aria-live="polite"');
    expect(h).not.toMatch(/<select|<a\s|href=/);
    expect(text(h)).not.toMatch(/Schalter|\bM3\b|\bD2\b|Inhaberin/);
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/NetzVerbindungen.jsx"), "utf8");
    const klassen = new Set([...src.matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
    const css = fs.readFileSync(path.join(process.cwd(), "src/styles/tagesbericht.js"), "utf8");
    for (const k of klassen) {
      expect(["tb-hinweis", "tb-fehler", "tb-knopf", "tb-ablauf-schritte", "tb-ablauf-schritt", "tb-ablauf-titel", "tb-ablauf-stand",
        "tb-ablauf-name", "tb-ablauf-aktion"], k).toContain(k);
      expect(css, k).toContain(`.${k}`);
    }
    expect(src).not.toMatch(/\bimport\s*\(|React\.lazy|\blazy\(/);   // aucun morceau neuf (M3 : 140 assets)
  });
});
