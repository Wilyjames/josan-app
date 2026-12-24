// ============================================================
//  AUTO-GELD (14.12.2026) HOTFIX — « Vor dem Senden prüfen » côté écran (clé hotfix:lexoffice_vorschau_1214).
//   ① AUS : le bouton et le formulaire d'hier ; la phrase d'hier ; les colonnes lues d'hier ; la feuille jamais montée
//   ② AN : « An Lexoffice freigeben » ouvre la feuille (aucun envoi au clic) ; tout ce qui part, modifiable ; aucun select
//   ③ logique : valeurs proposées = ce qui partirait ; la TVA suit brut et taux ; « geändert · vorher » ; règles du serveur ;
//     seul ce qui change part ; l'envoi passe par kraftstoff_lexoffice_vorschau_senden ; Abbrechen n'appelle rien
//   ④ la phrase claire de l'Abgleich (sens vérifié dans le code : Lexoffice interrogé, rien trouvé)
//  DONNÉES INVENTÉES. Aucun appel à Lexoffice (supabase simulé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = {};
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
let zeilen = [];
const spalten = [];
const from = vi.fn(() => ({ select: (s) => { spalten.push(s); return { order: () => ({ limit: async () => ({ data: zeilen, error: null }) }) }; } }));
const rpc = vi.fn(async () => ({ data: { status: "wartet" }, error: null }));
vi.mock("../../supabase.js", () => ({ supabase: { from: (...x) => from(...x), rpc: (...x) => rpc(...x) } }));

const L = await import("../../modules/kraftstoff/lexofficeStatus.js");
const V = await import("../../modules/kraftstoff/lexofficeVorschau1214.js");
const { default: LexofficeStatus } = await import("../../modules/kraftstoff/components/LexofficeStatus.jsx");
const { default: Blatt } = await import("../../modules/kraftstoff/components/LexofficeVorschauBlatt.jsx");

const STATUS = "kraftstoff:lexoffice_status_1201";
const KEY = "hotfix:lexoffice_vorschau_1214";
const ZEILE = { id: 5, beleg_id: "b-frei", status: "wartet_freigabe", voucher_nummer: "TB-4444444444", abgleich_am: "2026-12-08T09:15:00Z",
  abgleich_treffer: false, beleg_datum: "2026-12-06", betrag_gesendet: "60.00", betrag_aktuell: "60.00", datei_ids: ["d5", "d6"] };
beforeEach(() => {
  for (const k of Object.keys(karte)) delete karte[k];
  zeilen = [{ ...ZEILE }]; spalten.length = 0; from.mockClear(); rpc.mockClear();
  L.lexofficeCacheLeeren(); L.lexofficeVersandLeeren(); L.lexofficeFrischLeeren();
});
const pastille = (x = {}) => renderToStaticMarkup(<LexofficeStatus belegId="b-frei" name="Erika Beispiel" drole="kraftstoff" {...x} />);

describe("① AUS : la prod d'hier", () => {
  it("bouton, formulaire et colonnes d'hier ; la feuille n'est pas montée", async () => {
    karte[STATUS] = "an";
    await L.lexofficeZeilenLaden();
    expect(spalten[0]).not.toContain("voucher_nummer");
    const h = pastille();
    expect(h).toContain(">An Lexoffice freigeben<");
    expect(h).not.toContain("Vor dem Senden prüfen");
    const f = pastille({ startFrage: true });
    expect(f).toContain("Freigabe bestätigen");
    expect(f).not.toContain("kraftstoff.lexoffice-vorschau");
    expect(V.lexofficeVorschauAn()).toBe(false);
  });
  it("la phrase de l'Abgleich reste celle d'hier", () => {
    karte["kraftstoff:lexoffice_schon_da_1208"] = "an";
    expect(L.lexofficeSchonDaAnzeige(ZEILE).abgleich).toMatch(/^Mit Lexoffice abgeglichen: nicht vorhanden \(/);
  });
});

describe("② AN : la feuille", () => {
  it("le bouton reste ; lire la ligne prend aussi le numéro TB ; le clic ne part plus (oeffnenRoh → feuille)", async () => {
    karte[STATUS] = "an"; karte[KEY] = "an";
    await L.lexofficeZeilenLaden();
    expect(spalten[0]).toMatch(/,voucher_nummer$/);
    expect(pastille()).toContain(">An Lexoffice freigeben<");
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/LexofficeStatus.jsx"), "utf8");
    expect(src).toMatch(/const oeffnenRoh = \(i\) => \{ if \(lexofficeVorschauAn\(\) && zeilen\[i\] && zeilen\[i\]\.status === "wartet_freigabe" && bearbeitbar\(zeilen\[i\]\)\) \{ setBlatt\(\{ i \}\); return; \}/);
    expect(src).toMatch(/await mitAntwortFrist\(vs \? lexofficeVorschauSenden\(belegId, z\.teil_id \|\| null, aend, vs\.werte\) : lexofficeFreigeben\(/);
  });
  it("tout ce qui partira, en champs ; lecture expliquée ; pièces ; boutons ; aucun select, aucun px", () => {
    const h = renderToStaticMarkup(<Blatt zeile={ZEILE} name="Erika Beispiel" person="Erika Beispiel" onSenden={() => {}} onAbbrechen={() => {}} />);
    for (const t of ["Vor dem Senden prüfen", "Lieferant (Tankstelle) in Lexoffice", "Bezeichnung / Verwendungszweck", "Belegdatum", "Leistungsdatum",
      "Bruttobetrag (€)", "MwSt-Satz", "MwSt-Betrag (€)", "Nettobetrag (€)", "Kategorie in Lexoffice", "Fahrtkosten MA", "Person / Kostenstelle",
      "Belegnummer in Lexoffice", "TB-4444444444", "2 Anhänge", "An Lexoffice senden", "Abbrechen", "Fälligkeit (optional)", "In die Bemerkung übernehmen",
      "Geht als: „Tankbeleg TB-4444444444 · Person: Erika Beispiel“", "noch nicht gelesen"]) expect(h, t).toContain(t);
    const haken = (h.match(/<input[^>]*type="checkbox"[^>]*>/) || [""])[0];
    expect(haken, "case « Person » cochée par défaut").toMatch(/\bchecked=""/);
    expect(h).toContain('value="Erika Beispiel"');
    expect(h).toContain('value="Tankbeleg TB-4444444444"');
    expect(h).toContain('value="60,00"');
    expect(h).toContain('value="9,58"');
    expect(h).toContain(">50,42<");
    expect(h).not.toMatch(/<select|type="time"/);
    expect(h).not.toContain("geändert");
    const css = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/geld-lexoffice-vorschau-1214.css"), "utf8");
    expect(css.replace(/\/\*[^]*?\*\//g, "")).not.toMatch(/(?<![0-9.])(?!1px)\d*\.?\d+px|#000\b/);
    const jsx = fs.readFileSync(path.join(process.cwd(), "src/modules/kraftstoff/components/LexofficeVorschauBlatt.jsx"), "utf8");
    expect(jsx).not.toMatch(/style=\{\{/);
  });
  it("(a) catégories lues : le sélecteur maison (bouton + liste), aucun select", () => {
    const k = [{ id: "0a1b2c3d-1111-4222-8333-444455556666", name: "Kraftstoff", gruppe: "Kfz" }];
    const h = renderToStaticMarkup(<Blatt zeile={ZEILE} name="Erika Beispiel" kategorien={k} start={{ kategorie_id: k[0].id }} onSenden={() => {}} onAbbrechen={() => {}} />);
    expect(h).toContain('aria-haspopup="listbox"');
    expect(h).toContain(">Kraftstoff<");
    expect(h).toContain("geändert · vorher: Fahrtkosten MA");
    expect(h).not.toMatch(/<select/);
  });
  it("une valeur changée porte « geändert · vorher: … »", () => {
    const h = renderToStaticMarkup(<Blatt zeile={ZEILE} name="Erika Beispiel" start={{ brutto: "58,00", bemerkung: "Diesel Woche 49" }} onSenden={() => {}} onAbbrechen={() => {}} />);
    expect(h).toContain("geändert · vorher: 60,00 €");
    expect(h).toContain("geändert · vorher: Tankbeleg TB-4444444444");
    expect((h.match(/data-anker="kraftstoff.lexoffice-vorschau-geaendert"/g) || []).length).toBe(2);
  });
});

describe("③ logique", () => {
  const o = V.vorschauVorgaben(ZEILE, "Erika Beispiel");
  it("valeurs proposées = ce qui partirait sans rien toucher", () => {
    expect(o).toMatchObject({ lieferant: "Erika Beispiel", datum: "2026-12-06", leistung_datum: "", brutto: "60,00", mwst_satz: 19, steuer: "9,58",
      bemerkung: "Tankbeleg TB-4444444444", faellig: "", kategorie_id: "", personInBemerkung: true });
    expect(V.vorschauAuftrag(o, o), "sans personne connue : rien ne change").toEqual({ aend: { bezeichnung: null, betrag: null }, werte: {} });
    expect(V.vorschauAuftrag(o, o, "Erika Beispiel"), "(c) case cochée par défaut").toEqual({ aend: { bezeichnung: null, betrag: null },
      werte: { bemerkung: "Tankbeleg TB-4444444444 · Person: Erika Beispiel" } });
    expect(V.vorschauAuftrag({ ...o, personInBemerkung: false }, o, "Erika Beispiel").werte).toEqual({});
    expect(V.vorschauAuftrag({ ...o, faellig: "2026-12-24", kategorie_id: "0a1b2c3d-1111-4222-8333-444455556666", personInBemerkung: false }, o, "Erika Beispiel").werte)
      .toEqual({ faellig: "2026-12-24", kategorie_id: "0a1b2c3d-1111-4222-8333-444455556666" });
  });
  it("la TVA suit le brut et le taux tant qu'elle n'est pas saisie ; 0 % → 0", () => {
    let f = V.vorschauSetzen(o, "brutto", "50,00");
    expect(f.steuer).toBe("7,98");
    f = V.vorschauSetzen(f, "mwst_satz", 7);
    expect(f.steuer).toBe("3,27");
    f = V.vorschauSetzen(f, "steuer", "3,00");
    expect(V.vorschauSetzen(f, "brutto", "40,00").steuer).toBe("3,00");
    expect(V.vorschauSetzen(f, "mwst_satz", 0).steuer).toBe("0,00");
    expect(V.nettoText(f)).toBe("47,00");
  });
  it("règles du serveur ; seul ce qui change part", () => {
    expect(V.vorschauFehler(o, o)).toBeNull();
    expect(V.vorschauFehler({ ...o, lieferant: "" }, o)).toMatch(/^Lieferant/);
    expect(V.vorschauFehler({ ...o, brutto: "0" }, o)).toMatch(/^Bruttobetrag/);
    expect(V.vorschauFehler({ ...o, datum: "" }, o)).toBe("Belegdatum fehlt");
    expect(V.vorschauFehler({ ...o, datum: "2024-01-01" }, o)).toMatch(/^Belegdatum/);
    expect(V.vorschauFehler({ ...o, steuer: "60,00" }, o)).toMatch(/^MwSt-Betrag/);
    expect(V.vorschauFehler({ ...o, bemerkung: " " }, o)).toMatch(/^Bemerkung/);
    const f = { ...o, lieferant: "Tankstelle Nord", brutto: "58,00", datum: "2026-12-05", leistung_datum: "2026-12-04", mwst_satz: 7, steuer: "3,50", bemerkung: "Diesel Woche 49", steuerVonHand: true };
    expect(V.vorschauGeaendert(f, o)).toEqual({ lieferant: "Erika Beispiel", brutto: "60,00", datum: "2026-12-06", leistung_datum: "", mwst_satz: 19, steuer: "9,58", bemerkung: "Tankbeleg TB-4444444444" });
    expect(V.vorschauFehler({ ...o, faellig: "2030-01-01" }, o)).toMatch(/^Fälligkeit/);
    expect(V.vorschauAuftrag(f, o)).toEqual({ aend: { bezeichnung: "Tankstelle Nord", betrag: 58 },
      werte: { datum: "2026-12-05", leistung_datum: "2026-12-04", mwst_satz: 7, steuer: 3.5, bemerkung: "Diesel Woche 49" } });
  });
  it("l'envoi passe par kraftstoff_lexoffice_vorschau_senden, avec ce qui a été réglé", async () => {
    await V.lexofficeVorschauSenden("b-frei", null, { bezeichnung: "Tankstelle Nord", betrag: 58 }, { mwst_satz: 7 });
    expect(rpc).toHaveBeenCalledWith("kraftstoff_lexoffice_vorschau_senden",
      { p_beleg_id: "b-frei", p_teil_id: null, p_bezeichnung: "Tankstelle Nord", p_betrag: 58, p_werte: { mwst_satz: 7 } });
  });
});

describe("④ la phrase claire de l'Abgleich", () => {
  it("AN : « Noch nicht in Lexoffice — wird beim Senden angelegt (geprüft …) »", () => {
    karte["kraftstoff:lexoffice_schon_da_1208"] = "an"; karte[KEY] = "an";
    expect(L.lexofficeSchonDaAnzeige(ZEILE).abgleich).toMatch(/^Noch nicht in Lexoffice — wird beim Senden angelegt \(geprüft (08\.12\.2026 )?10:15\)$/);
  });
});
