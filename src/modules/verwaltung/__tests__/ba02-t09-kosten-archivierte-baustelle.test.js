// ============================================================
//  M1.ba-02 · T09 (FILE commune, validé par le propriétaire 12.11) — IMPUTER UN
//  COÛT À UNE BAUSTELLE ARCHIVÉE.
//  La facture finale (container, logement) arrive après l'archivage. Le
//  formulaire « Kosten » de la Verwaltung ne propose que les Baustellen non
//  archivées (legacy/App.jsx:6064 → ohneArchivierte) : pour imputer, il fallait
//  DÉSARCHIVER. Attendu, derrière read_from["verwaltung:kosten_archiviert"] = "an"
//  (STANDARD AUS = l'app d'aujourd'hui) :
//   (1) « auch archivierte » + recherche dans le sélecteur, badge « archiviert » ;
//   (2) l'imputation ne désarchive pas la Baustelle ;
//   (3) la Nachkalkulation (Rentabilität) compte le coût sur ce chantier.
//  DONNÉES FICTIVES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const SD = { baustellenArchiv: { "Probe Nord": { am: "2026-10-01T00:00:00.000Z", wer: "Dispo" }, "Probe Süd": { am: "2026-10-02T00:00:00.000Z", wer: "" } } };
const AKTIV = ["Probe Ost", "Probe West"];
const lade = () => import("../kostenArchiv.js");
const kostenTab = () => { const i = SRC.indexOf("export function KostenTab("); return SRC.slice(i, SRC.indexOf("\nexport function ", i + 10) > 0 ? SRC.indexOf("\nexport function ", i + 10) : SRC.length); };

describe("T09 · (1) le sélecteur de coûts propose aussi les Baustellen archivées", () => {
  it("archivierteKostenZiele : les archivées hors liste active, triées, filtrées par la recherche", async () => {
    const { archivierteKostenZiele } = await lade();
    expect(archivierteKostenZiele(SD, AKTIV, "")).toEqual(["Probe Nord", "Probe Süd"]);
    expect(archivierteKostenZiele(SD, AKTIV, "süd")).toEqual(["Probe Süd"]);
    expect(archivierteKostenZiele(SD, [...AKTIV, "probe nord"], "")).toEqual(["Probe Süd"]);
    expect(archivierteKostenZiele(null, AKTIV, "")).toEqual([]);
  });
  it("l'interrupteur s'appelle verwaltung:kosten_archiviert et est ÉTEINT par défaut", async () => {
    const { KOSTEN_ARCHIV_SCHALTER, kostenArchivAn } = await lade();
    expect(KOSTEN_ARCHIV_SCHALTER).toBe("verwaltung:kosten_archiviert");
    expect(kostenArchivAn()).toBe(false);
  });
  it("le formulaire Kosten reçoit les Stammdaten et peint « auch archivierte », la recherche et le badge, sous l'interrupteur", () => {
    expect(SRC).toMatch(/<KostenTab [^>]*einstellungen=\{einstellungen\}/);
    const t = kostenTab();
    expect(t).toMatch(/archivAn && auchArchiv \? archivierteKostenZiele\(einstellungen, baustellen, archivSuche\)/);
    expect(t).toContain('data-anker="kosten.auch-archivierte"');
    expect(t).toContain('data-anker="kosten.archiviert-badge"');
    expect(t).toMatch(/archivZiele\.map\(\(b\) => <option key=\{"archiv:" \+ b\} value=\{b\}>\{b\} · \{tt\("archiviert"\)\}<\/option>\)/);
  });
});

describe("T09 · (2) imputer ne désarchive pas", () => {
  it("la liste se calcule sans toucher les Stammdaten (pur)", async () => {
    const { archivierteKostenZiele } = await lade();
    const avant = JSON.stringify(SD);
    archivierteKostenZiele(SD, AKTIV, "nord");
    expect(JSON.stringify(SD)).toBe(avant);
  });
  it("le formulaire Kosten n'a aucun geste sur l'archive (ni mutiereStammdaten, ni ohneBaustelleArchiviert)", () => {
    const t = kostenTab();
    expect(t).not.toMatch(/mutiereStammdaten|ohneBaustelleArchiviert|mitBaustelleArchiviert/);
  });
});

describe("T09 · (3) Zeuge : la Nachkalkulation compte le coût sur le chantier archivé", () => {
  it("zielBaustelleVon garde le nom archivé ; la statistik ne filtre pas l'archive", async () => {
    const { zielBaustelleVon } = await import("../../statistik/logic.js");
    expect(zielBaustelleVon({ baustelle: "Probe Nord" }, [{ baustelle: "Probe Nord", anr: "" }])).toBe("Probe Nord");
    for (const f of ["../../statistik/logic.js", "../../statistik/firmenkosten.js"]) {
      expect(readFileSync(new URL(f, import.meta.url), "utf8")).not.toMatch(/baustellenArchiv|istBaustelleArchiviert|ohneArchivierte/);
    }
  });
});
