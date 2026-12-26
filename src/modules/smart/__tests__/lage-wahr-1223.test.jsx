// S5-LAGE · 23.12.2026 — was die Lage nicht mehr falsch sagt : « bestätigt » trotz Absage,
// « nichts » ohne Lesung, « Zur Lage » in der Lage, der falsche Reiter bei « LN fehlt ». Erfundene Namen.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup as html } from "react-dom/server";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { lnZielVon } from "../lageListe.js";
import { absageLeser, absageText } from "../absageHeute.js";
import { lnTageSatz } from "../../ln/lnTage1223.js";
import { dateLabel } from "../../../lib/dates.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { dispoHeute } from "../../../lib/smart/startTag.js";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import LageNeu from "../components/LageNeu.jsx";
import LageKetten from "../components/LageKetten.jsx";

const jetzt = Date.parse("2030-01-09T08:00:00+01:00");
const file = (p, faelle) => wasLiegtBei({ profil: p, jetzt, teile: { FILES: { [p]: { faelle } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } });

describe("eine gemeldete Absage ist nicht « bestätigt »", () => {
  const montag = new Date(2030, 0, 7), tag = new Date(2030, 0, 9, 8), datum = new Date(2030, 0, 9);
  const b = emptyBlock(); b.titles[0] = "Baustelle A"; b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d === 2 ? "150 SA" : "", gemeldet: d === 2 ? "Piet Entwurf" : "", maId: d === 2 ? "m1" : "", abgerechnet: "", auto: "" })) }];
  const week = { tag: "07.01-13.01.30", monday: montag.toISOString(), blocks: [b] };
  const msg = (mehr = {}) => ({ id: "x", from: "ma", maId: "m1", ts: "2030-01-09T05:10:00.000Z", text: `✋ ABSAGE · Baustelle A · Mittwoch ${dateLabel(datum)}: geheimer Grund`, ...mehr });
  const h = (o) => dispoHeute({ weeks: [week], jetzt: tag, absage: absageLeser({ drole: "einsatzleiter", erlaubt: ["msgs"], ...o }) });
  it("nennt sie mit der Uhrzeit, ohne den Grund", () => {
    const e = weekEinsaetze(week)[0]; expect(e.maId).toBe("m1");
    const r = h({ msgs: [msg()] }); expect(r.absagen).toHaveLength(1); expect(r.baustellen[0]).toMatchObject({ leute: 1, unbestaetigt: 0 });
    expect(absageText(r.absagen)).toBe("Absage gemeldet 06:10");
  });
  it("danach bestätigt, ohne Recht oder ohne Nachricht: keine Absage", () => {
    const id = weekEinsaetze(week)[0].id;
    expect(h({ msgs: [msg()], statusMap: new Map([[id, { st: "bestaetigt", ts: "2030-01-09T06:00:00.000Z" }]]) }).absagen).toEqual([]);
    expect(h({ msgs: [] }).absagen).toEqual([]); expect(h({ msgs: [msg()], erlaubt: [] }).absagen).toBeUndefined();
  });
});

describe("was nicht gelesen ist, heißt nicht « nichts »", () => {
  afterEach(() => _leseFehlerVergessen());
  const leer = file("einsatzleiter", []), zeigen = (l) => html(<LageNeu liste={{ ...l, gelesen: true }} jetzt={jetzt} oeffnen={() => {}} offen />);
  const ketten = () => html(<LageKetten ketten={{ gelesen: true, laeuft: 0, wartetAufDich: [], wartetAufAndere: 0 }} />);
  it("gelesen: der Satz bleibt ; gefallen: weder « nichts » noch 0", () => {
    expect(zeigen(leer)).toContain("Bei dir liegt gerade nichts."); expect(ketten()).toContain("0 laufen");
    leseFehlerMelden("state:antraege", new Error("weg"));
    const h = zeigen(leer); expect(h).not.toMatch(/liegt gerade nichts|>0 offen|<b>0<\/b>|nichts offen/); expect(h).toContain("nicht alles geladen");
    expect(ketten()).not.toMatch(/0 läuft|Keine Kette/);
  });
  it("« Zur Lage » steht nie in der Lage : der Knopf sagt « Fall öffnen »", () => {
    const l = file("material", [{ id: "fahrzeug_tuev_laeuft_ab:f1", regel: "fahrzeug_tuev_laeuft_ab", schwere: "rot", text: "TÜV", tag: "2030-01-09" }]);
    const h = zeigen(l); expect(h).not.toContain("Zur Lage"); expect(h).toContain("Fall öffnen"); expect(l.eintraege[0].geste).toBe("Fall öffnen");   // 656245a9fe3 : le bouton dit ce qu'il ouvre, partout
  });
});

describe("LN", () => {
  it("« LN fehlt » trägt den Reiter « Fehlend » und die Woche der Sache", () => {
    const e = file("lnb", [{ id: "ln_fehlt:1", regel: "ln_fehlt", schwere: "orange", text: "LN fehlt", tag: "2030-01-08" }]).eintraege[0], w = [{ tag: "KW-A", monday: new Date(2030, 0, 7).toISOString() }];
    expect(lnZielVon(e.ziel, e, w)).toEqual({ view: "ln", unteransicht: "zeitraum", weekTag: "KW-A" }); expect(lnZielVon(e.ziel, e, [])).toEqual({ view: "ln", unteransicht: "zeitraum" }); expect(lnZielVon({ view: "plan" }, e, w)).toBe(null);
  });
  it("die Kachel « ohne LN »: ihre Worte ergeben ihre Zahl", () => {
    const week = { tag: "W", monday: new Date(2030, 0, 7).toISOString() }, t = [0, 1, 2, 5].map((tag) => ({ tag, block: 0, uhrzeit: "07:00-15:00" }));
    expect(lnTageSatz(t, week, { "W|0|0": { st: "hochgeladen", dateien: [{ id: "d" }] }, "W|0|1": { st: "abgelehnt" } }, new Date(2030, 0, 10))).toBe("2 fehlen (1 abgelehnt) · 1 zu prüfen · 1 kommt noch"); expect(lnTageSatz([], week, {})).toBe("");
  });
});

describe("Karte « Ketten » (CSS-BUERO, 26.12) : jede Zeile hat ihr Zeichen", () => {
  it("ohne Zeichen fiel der Text in die Spalte des Zeichens (42 px)", () => {
    const h = html(<LageKetten ketten={{ gelesen: true, laeuft: 1, wartetAufDich: [{ id: "k1", kette: "abwesenheit", schritt: "ersatz", art: "freigabe", name: "Muster", seit: "2026-12-24" }], wartetAufAndere: 0 }} />);
    expect(h).toContain('class="sx-tun-zeile"><span class="sx-tun-ic');
  });
});
