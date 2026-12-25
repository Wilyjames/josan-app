// Z1 · 25.12.2026 — « wie viele Anträge warten ? » : dieselbe Zahl in Lage, Cockpit, Tagesanfang, Diagnose und Stadt (COORD2 : 8 / 7 / 7 / 6).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { wartendeAntraegeVon, wartendeSonstigeVon, offeneKennungen } from "../../lib/antraegeWarten1225.js";
import { antragDerGlocke } from "../../modules/signale1216/signalErledigt.js";
import { wartendeAntraege } from "../../modules/v2/ansicht/heuteBuero/zaehlen.js";
import { modell } from "../../modules/planspiel1215/lesen/innen/modell1222/domaenen/signale.js";
import { buendeln } from "../../modules/planspielFassung/direkt/form/buendeln.js";

const A = [...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `a${n}`, typ: "urlaub", status: "eingereicht", createdAt: "2026-12-20T08:00:00Z" })), { id: "a7", typ: "urlaub", status: "in_pruefung" },
  { id: "a8", typ: "urlaub", status: "genehmigt" }, { id: "a9", typ: "krank", status: "eingereicht", deletedAt: "2026-12-24" }, { id: "a0", typ: "urlaub", status: "eingereicht", createdAt: "2026-10-01T08:00:00Z" }];
const S = [{ id: "s1", typ: "vorschuss", status: "beantragt" }, { id: "s2", typ: "tausch", status: "genehmigt" }];
const glocke = (id, titel = "Neu: Urlaubsantrag") => ({ id, typ: "antrag_neu", titel, an: "dispo:chefin", created_at: "2026-12-23T08:00:00Z", prioritaet: "wichtig", ziel: { view: "antr" } });
const zeilen = (meldungen, antraegeWarten) => modell({ gelesen: { meldungen, mitarbeiter: [], baustellen: [], feiertage: [], ...(antraegeWarten ? { antraegeWarten } : {}) }, heute: "2026-12-25", profil: "chefin", rechte: ["antr"] }).objekte;

describe("die Regel", () => {
  it("in Prüfung wartet auch ; entschieden, gelöscht, vor dem Stichtag nicht ; der Vorschuss zählt extra", () => {
    expect(wartendeAntraegeVon(A)).toHaveLength(7); expect(wartendeSonstigeVon(S)).toHaveLength(0);
    expect(wartendeSonstigeVon([{ id: "s3", typ: "tausch", status: "beantragt" }])).toHaveLength(1);
    expect(wartendeAntraege({ antraege: A }, { darf: { antraege: true } })).toBe(7);
    expect(wartendeAntraegeVon(null)).toEqual([]);
  });
  it("kein Schirm zählt mehr nur « eingereicht »", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8"), dia = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    expect(app).not.toContain('(antraegeSicht||antraege||[]).filter(a=>a.status==="eingereicht")'); expect(app).toContain("antraegeOffen:openA+openS.length"); expect(dia).toContain("wartendeAntraegeVon(antraege).length");
  });
});
describe("die Stadt zählt Anträge, nicht Glocken", () => {
  const M = [...A.slice(0, 7).map((a) => glocke(`antrag:${a.id}`)), glocke("antrag:a1:p:chefin"), glocke("antrag:a8"), glocke("antrag:a9", "Krankmeldung zurückgenommen — wieder verfügbar")];
  it("die Kennung aus der Glocke", () => { expect(["antrag:a1", "antrag:a1:gf", "urlaub-aenderung:a1:p:chefin", null].map(antragDerGlocke)).toEqual(["a1", "a1", "", ""]); });
  it("zwei Glocken zu einem Antrag zählen einmal ; entschieden oder zurückgenommen zählt nicht", () => {
    const l = zeilen(M, offeneKennungen(A, S)); expect(l).toHaveLength(7);
    expect(buendeln(l, "signale").map((o) => o.name)).toEqual(["7 Anträge warten auf eine Entscheidung"]);
  });
  it("die Listen sind nicht gelesen : keine Glocke fällt weg", () => { expect(zeilen(M)).toHaveLength(9); });
  it("eine Urlaubsänderung hat ihren eigenen Namen und zählt nicht als neuer Antrag ; der Vorschuss bleibt beim Lohn", () => {
    const l = zeilen([glocke("antrag:s1", "Neuer Vorschuss-Antrag"), glocke("urlaub-aenderung:a8:p:chefin", "Urlaub: Änderung beantragt")], offeneKennungen(A, S));
    expect(l.map((o) => o.name).sort()).toEqual(["Urlaub soll geändert werden – Urlaub"]);
  });
});
