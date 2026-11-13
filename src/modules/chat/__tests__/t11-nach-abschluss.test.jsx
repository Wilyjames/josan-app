// T11 (12.11.2026, M1.ba-12) — le fil d'une Baustelle terminée s'écrit encore N jours (30 par défaut), puis lecture seule.
// Interrupteur read_from["chat:nach_abschluss"] = "ein" (AUS = aujourd'hui). Le côté serveur :
// src/__tests__/t11-1112/t11-chat-nach-abschluss-pglite.test.js. Données inventées.
import { describe, it, expect, afterEach, vi } from "vitest";
vi.mock("../hooks.js", () => ({ useKonversation: () => ({ list: [], senden: async () => ({}) }) }));
vi.mock("../useReaktionen.js", () => ({ useReaktionen: () => ({ von: () => null, offen: null, setOffen: () => {}, waehlen: () => {}, gesten: () => ({}), aus: true }) }));
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { konvArchiviert } from "../logic.js";
import { konvLetzterTag, nachAbschlussRest, nachAbschlussOffen, nachAbschlussFrist, nachAbschlussText } from "../nachAbschluss.js";
import TeamFil from "../../maTeamB1/TeamFil.jsx";

// Semaine 02.11–08.11.2026 : le fil de Baustelle finit le dimanche 08.11 (J) ; la Schicht du mardi (t1) le 03.11.
const BAU = "b_02-11-08-11-26_b3";
const SCHICHT = "s_02-11-08-11-26_b3_t1";
const EIN = { "chat:nach_abschluss": "ein" };
const tag = (d) => new Date(2026, 10, d, 10, 0, 0);   // novembre 2026, 10 h
afterEach(() => _readFromFuerBank(null));

describe("T11 · le délai après la fin", () => {
  it("J lu dans l'id, comme konvArchiviert (même porte que le serveur)", () => {
    expect(konvLetzterTag(BAU).getDate()).toBe(8);
    expect(konvLetzterTag(SCHICHT).getDate()).toBe(3);
    expect(konvLetzterTag("d_" + BAU + "_anna-bert").getDate()).toBe(8);
    expect(konvLetzterTag("abteilung:lohn")).toBeNull();
    for (const d of [8, 9, 20]) expect(konvArchiviert(BAU, new Date(2026, 10, d)), String(d)).toBe(d > 8);
  });
  it("AUS (absent, « an ») : rien ne change — le fil terminé reste en lecture seule", () => {
    for (const k of [{}, { "chat:nach_abschluss": "an" }]) {
      expect(nachAbschlussRest(BAU, { heute: tag(9), karte: k })).toBeNull();
      expect(nachAbschlussOffen(BAU, { heute: tag(9), karte: k })).toBe(false);
    }
  });
  it("EIN : J+29 et J+30 écrivent, J+31 non (N = 30)", () => {
    // J = 08.11 → J+29 = 07.12, J+30 = 08.12, J+31 = 09.12
    const am = (m, d) => new Date(2026, m, d, 9, 0, 0);
    expect(nachAbschlussRest(BAU, { heute: am(11, 7), karte: EIN })).toBe(1);
    expect(nachAbschlussOffen(BAU, { heute: am(11, 7), karte: EIN })).toBe(true);
    expect(nachAbschlussOffen(BAU, { heute: am(11, 8), karte: EIN })).toBe(true);
    expect(nachAbschlussOffen(BAU, { heute: am(11, 9), karte: EIN })).toBe(false);
  });
  it("le délai se règle (read_from[\"chat:nach_abschluss_tage\"]) ; une valeur fausse vaut 30", () => {
    expect(nachAbschlussFrist({ "chat:nach_abschluss_tage": "7" })).toBe(7);
    expect(nachAbschlussFrist({ "chat:nach_abschluss_tage": 0 })).toBe(0);
    for (const w of ["-1", "abc", "400", "7.5", null]) expect(nachAbschlussFrist({ "chat:nach_abschluss_tage": w }), String(w)).toBe(30);
    const k = { ...EIN, "chat:nach_abschluss_tage": "7" };
    expect(nachAbschlussOffen(BAU, { heute: tag(15), karte: k })).toBe(true);
    expect(nachAbschlussOffen(BAU, { heute: tag(16), karte: k })).toBe(false);
  });
  it("le bandeau : « Baustelle abgeschlossen – noch X Tage »", () => {
    expect(nachAbschlussText(29)).toBe("Baustelle abgeschlossen – noch 29 Tage");
    expect(nachAbschlussText(1)).toBe("Baustelle abgeschlossen – noch 1 Tag");
    expect(nachAbschlussText(-1)).toBe("");
  });
});

describe("T11 · le fil de Team (TeamFil)", () => {
  // un fil terminé hier (J = hier) : aktiv.archiviert = true, comme maBaustellen le rend
  const gestern = new Date(); gestern.setDate(gestern.getDate() - 1);
  const montag = new Date(gestern); montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7));
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  const p = (n) => String(n).padStart(2, "0");
  const wt = `${p(montag.getDate())}-${p(montag.getMonth() + 1)}-${p(so.getDate())}-${p(so.getMonth() + 1)}-${String(so.getFullYear()).slice(2)}`;
  const konvId = `s_${wt}_b0_t${(gestern.getDay() + 6) % 7}`;
  const aktiv = { konvId, art: "gruppe", archiviert: true, schicht: { baustelle: "Probe-Stadt", team: [] } };
  const html = () => renderToStaticMarkup(<TeamFil aktiv={aktiv} name="Probe" michId="ma-p" repo={{ alsGelesen: async () => {} }} />);

  it("AUS : « archiviert (nur lesen) », pas de saisie — l'écran d'aujourd'hui", () => {
    const h = html();
    expect(h).toContain("der Chat ist archiviert (nur lesen)");
    expect(h).not.toContain('data-a="w-senden"');
    expect(h).not.toContain("nach-abschluss");
  });
  it("EIN : la saisie revient, sous le bandeau « noch 29 Tage »", () => {
    _readFromFuerBank(EIN);
    const h = html();
    expect(h).toContain("Baustelle abgeschlossen – noch 29 Tage");
    expect(h).toContain('data-a="w-senden"');
    expect(h).not.toContain("der Chat ist archiviert (nur lesen)");
  });
});
