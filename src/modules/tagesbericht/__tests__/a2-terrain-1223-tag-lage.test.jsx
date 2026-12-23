// A2-TERRAIN (23.12) — la tête de « Mein Tagesbericht ». Données inventées. 23.12.2026 = mercredi.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zaehlen } from "../../gemeinsam/info/info.js";
import { tagLage, tagLageAn, TAG_LAGE_SCHALTER } from "../tagLage.js";
import TagLage from "../components/TagLage.jsx";

const heute = "2026-12-23", gelesen = { von: "2026-11-16", bis: "2027-01-03" };
const voll = (d) => ({ datum: d, status: null, eintraege: [{ erledigt: "Aufmaß" }] });
const zu = [{ gueltig_ab: "2026-01-01", gueltig_bis: null }];
const bericht = (tage) => ({ profil_id: "p1", tage, zuordnungen: zu });
const alle = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-21", "2026-12-22"];
const schritt = (id, deadline, naechster = { funktion_name: "Lohnbüro" }) => ({ name: "Neue Baustelle", nr: 2, anzahl: 4, anlass: "Probeheim", schritt: { titel: "Material bestellen" }, naechster, aufgabe: { id, deadline } });
afterEach(() => _readFromFuerBank({}));

describe("tagLage", () => {
  it("clé : seule « an » allume", () => {
    for (const [v, a] of [["an", true], ["aus", false], ["", false]]) { _readFromFuerBank({ [TAG_LAGE_SCHALTER]: v }); expect(tagLageAn()).toBe(a); }
  });
  it("tout rempli sauf aujourd'hui : pas de ligne, aujourd'hui n'est pas un retard", () => {
    const l = tagLage({ bericht: bericht(alle.map(voll)), heute, gelesen, schritte: [] });
    expect(l.punkte).toEqual([]);
    expect(l.satz).toBe("Für heute ist noch nichts eingetragen. Seit 14.12.2026 fehlt kein Arbeitstag.");
  });
  it("jours manquants : nombre = liste, week-end jamais compté, un statut Krank compte comme saisi", () => {
    const t = [...alle.filter((d) => !["2026-12-17", "2026-12-18", "2026-12-22"].includes(d)).map(voll), { datum: "2026-12-18", status: "krank", eintraege: [] }];
    const [p] = tagLage({ bericht: bericht(t), heute, gelesen }).punkte;
    expect(p.anzahl).toBe(2); expect(p.eintraege.map((e) => e.id)).toEqual(["2026-12-17", "2026-12-22"]);
    expect(p.tun.ziel).toEqual({ tag: "2026-12-17" }); expect(zaehlen(p)).toBe(7);
  });
  it("pas lu, ou aujourd'hui hors de la lecture : rien n'est affirmé ; lecture courte : la phrase dit depuis quand", () => {
    expect(tagLage({ bericht: null, heute, gelesen })).toBe(null);
    expect(tagLage({ bericht: bericht([]), heute, gelesen: { von: "2026-09-01", bis: "2026-10-04" } })).toBe(null);
    const l = tagLage({ bericht: bericht([]), heute, gelesen: { von: "2026-12-21", bis: "2026-12-31" } });
    expect(l.punkte[0].anzahl).toBe(2); expect(l.satz).toContain("Seit 21.12.2026 fehlen 2 Arbeitstage.");
  });
  it("étapes : une ligne chacune, échéance passée = heute ; non lues : la phrase n'en dit rien", () => {
    const l = tagLage({ bericht: bericht(alle.map(voll)), heute, gelesen, schritte: [schritt("a", "2026-12-21"), schritt("b", "2026-12-24"), schritt("c", null, null)] });
    expect(l.punkte.map((p) => p.gruppe)).toEqual(["heute", "woche", "spaeter"]);
    expect(l.punkte[0].bis).toBe("überfällig seit 21.12.2026"); expect(l.punkte[0].folge).toContain("Lohnbüro"); expect(l.punkte[2].folge).toBe("Der Ablauf wird nicht fertig");
    expect(l.satz).toContain("3 Ablauf-Schritte warten auf dich.");
    expect(tagLage({ bericht: bericht(alle.map(voll)), heute, gelesen, schritte: null }).satz).not.toContain("Schritt");
  });
  it("rendu : la phrase et la liste", () => {
    const h = renderToStaticMarkup(<TagLage bericht={bericht([])} heute={heute} gelesen={gelesen} onTag={() => {}} />);
    expect(h).toContain("fehlen 7 Arbeitstage"); expect(h).toContain("data-info=\"tage\"");
  });
});
