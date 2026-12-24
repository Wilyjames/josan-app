// MA-3 · 23.12.2026 — la Lage quand le serveur ne répond pas : aucune ligne n'affirme « 0 », « keine » ou « alles »
// d'une source non lue ; dès que la source est lue, les phrases d'hier reviennent.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { dispoErledigen } from "../../../lib/smart/startTag.js";
import { abendSaetze } from "../../../lib/assistent/abend.js";
import LageKetten from "../components/LageKetten.jsx";
import { CockpitMetierAnsicht } from "../../cockpitMetier/CockpitMetier.jsx";
import { wocheLeer } from "../../zwillingRegler/leitstand/lagePlan1223.js";

const aus = (k) => leseFehlerMelden(k, new Error("503"));
const ein = () => _leseFehlerVergessen();
beforeEach(ein); afterEach(ein);
const tueren = () => dispoErledigen({ lnOffen: 0, antraegeOffen: 0, ungelesen: 0, erlaubt: ["antr", "ln", "msgs"] });
const worte = () => tueren().map((z) => z.verb).join(" | ");
const abend = () => abendSaetze({ auftraegeGelesen: true, tagGemessen: true, getan: [], bleibt: [], morgen: [], ohneZeit: [], nichts: true });
const ketten = (k) => renderToStaticMarkup(<LageKetten ketten={k} />);
const LEER = { gelesen: true, laeuft: 0, wartetAufDich: [], wartetAufAndere: 0 };

describe("Lage : nicht gelesen ist nicht null", () => {
  it("die Türen : nur die nicht gelesene Quelle verliert ihr « Keine »", () => {
    expect(worte()).toContain("Keine Anträge offen");
    aus("state:antraege");
    expect(worte()).not.toContain("Keine Anträge offen"); expect(worte()).toContain("Alle Leistungsnachweise da");
    aus("plan:index"); expect(worte()).not.toContain("Alle Leistungsnachweise da");
    aus("state:msgs"); expect(worte()).not.toContain("Alle Mitarbeiter-Nachrichten gelesen");
    expect(tueren().some((z) => z.fertig)).toBe(false);
    ein(); expect(worte()).toContain("Keine Anträge offen");
  });
  it("eine echte Zahl bleibt, auch wenn die Quelle später ausfällt", () => {
    aus("state:antraege");
    expect(dispoErledigen({ antraegeOffen: 3, erlaubt: ["antr"] }).find((z) => z.id === "antr").zahl).toBe(3);
  });
  it("der Abend", () => {
    expect(abend().map((s) => s.text)).toContain("Heute ist nichts offen geblieben.");
    aus("state:antraege");
    const t = abend(); expect(t.map((s) => s.text)).not.toContain("Heute ist nichts offen geblieben.");
    expect(t.find((s) => s.id === "morgen").zahl).toBeUndefined();
  });
  it("die Ketten : « 0 läuft » nur, wenn sie gelesen sind", () => {
    expect(ketten(LEER)).toContain("Keine Kette wartet auf dich.");
    aus("state:ketten");
    expect(ketten(LEER)).toContain("Die Ketten wurden nicht gelesen."); expect(ketten(LEER)).not.toContain("läuft");
    expect(ketten({ ...LEER, laeuft: 2 })).toContain("2 laufen");
  });
  it("die Kacheln der Verwaltung und die leere Woche", () => {
    const k = () => renderToStaticMarkup(<CockpitMetierAnsicht kennzahlen={[{ regel: "x", wort: "Nachweise laufen ab", ziel: "dokumente", wert: 0 }]} aufgaben={[]} />);
    expect(k()).toContain('data-wert="0"'); expect(wocheLeer([]).satz).toContain("noch niemand eingeplant");
    aus("plan:index");
    expect(k()).not.toContain('data-wert="0"'); expect(wocheLeer([]).satz).toContain("nicht geladen");
  });
});
describe("Fahrgemeinschaft : nicht gelesen ist nicht null", () => {
  it("Statistik und Probleme", async () => {
    const { default: St } = await import("../../fahrgemeinschaft/components/FgStatistik.jsx");
    const bild = () => renderToStaticMarkup(<St fg={{ gemeinschaften: [], regeln: {} }} vorschlaege={[]} drole="chefin" toast={() => {}} />);
    const vorher = bild(); expect(vorher).toContain('<div class="kv">0</div>');
    aus("state:fahrgemeinschaft");
    expect(bild()).not.toContain('<div class="kv">0</div>'); expect(bild()).toContain('<div class="kv">–</div>');
    ein(); expect(bild()).toBe(vorher);
  });
});
