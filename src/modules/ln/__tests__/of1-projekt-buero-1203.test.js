// OF-1 · Offenbach (M9, 03.12) — clé ln:projekt_buero_1203 : AUS inerte, ciblage, variante Büro, règle de Freigabe.
import { describe, it, expect, afterEach } from "vitest";
import {
  LN_PROJEKT_BUERO_SCHALTER, lnProjektBueroAn, lnProjektBueroSetzen, LN_MODUS_INFRAGO_BUERO,
  istBueroProjekt, bueroProjekteFuer, gehoertZuBueroProjekt, unterschriftVorFreigabe, bueroUnterschrieben, bueroFreigabeErlaubt,
} from "../projektBuero.js";
import {
  LNW_INFRAGO_BUERO, LNW_INFRAGO_BUERO_VORLAGE, INFRAGO_BUERO_UNTERSCHRIFTEN, INFRAGO_BUERO_FELDER, infragoBueroFeld,
  BUERO_ZONE_ID, BUERO_ZONE_LABEL, BUERO_DROLEN,
} from "../../../lib/lnwInfragoBuero.js";
import { INFRAGO_UNTERSCHRIFTEN, LNW_UNTERSCHRIFTEN } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { UNTERSCHRIFT_FELDER, unterschriftFeld } from "../../../lib/dokument/original/unterschriftFelder.js";

const P_BUERO = { id: "p1", pnr: "", anrs: ["A-0001"], baustellen: ["Baustelle-1"], ln_modus: LN_MODUS_INFRAGO_BUERO };
const P_NORMAL = { id: "p2", pnr: "", anrs: ["A-0002"], baustellen: ["Baustelle-2"] };
const P_ARCHIV = { id: "p3", anrs: ["A-0003"], ln_modus: LN_MODUS_INFRAGO_BUERO, archiviert: true };
const PROJEKTE = [P_BUERO, P_NORMAL, P_ARCHIV];
const kasten = (tag, { anr = "", titel = "" } = {}) => {
  const days = Array.from({ length: 7 }, () => ({})); days[tag] = { anr };
  const titles = Array.from({ length: 7 }, () => ""); titles[tag] = titel;
  return { days, titles, pers: [] };
};

afterEach(() => lnProjektBueroSetzen(null));

describe("OF-1 · interrupteur", () => {
  it("la clé porte son nom, AUS par défaut (carte non lue)", () => {
    expect(LN_PROJEKT_BUERO_SCHALTER).toBe("ln:projekt_buero_1203");
    expect(lnProjektBueroAn()).toBe(false);
  });
  it("le banc force puis rend la main", () => {
    lnProjektBueroSetzen(true); expect(lnProjektBueroAn()).toBe(true);
    lnProjektBueroSetzen(false); expect(lnProjektBueroAn()).toBe(false);
    lnProjektBueroSetzen(null); expect(lnProjektBueroAn()).toBe(false);
  });
  it("AUS : aucun ciblage, Freigabe libre, même pour un projet Büro non signé", () => {
    expect(bueroProjekteFuer({ anr: "A-0001" }, PROJEKTE)).toEqual([]);
    expect(gehoertZuBueroProjekt(kasten(0, { anr: "A-0001" }), PROJEKTE)).toBe(false);
    expect(bueroFreigabeErlaubt({ dokument: { unterschriften: [] }, projekt: P_BUERO })).toEqual({ ok: true });
  });
});

describe("OF-1 · ciblage (gehoertZuProjekt réutilisé)", () => {
  it("projet Büro : ln_modus exact, archivé exclu", () => {
    expect(istBueroProjekt(P_BUERO)).toBe(true);
    expect(istBueroProjekt(P_NORMAL)).toBe(false);
    expect(istBueroProjekt(P_ARCHIV)).toBe(false);
    expect(istBueroProjekt({ ln_modus: "infrago" })).toBe(false);
    expect(istBueroProjekt(null)).toBe(false);
  });
  it("Einsatz : par A-Nr ou par nom de Baustelle ; un autre projet ne change pas", () => {
    lnProjektBueroSetzen(true);
    expect(bueroProjekteFuer({ anr: "A-0001" }, PROJEKTE)).toEqual([P_BUERO]);
    expect(gehoertZuBueroProjekt({ baustelle: "baustelle-1" }, PROJEKTE)).toBe(true);
    expect(gehoertZuBueroProjekt({ anr: "A-0002", baustelle: "Baustelle-2" }, PROJEKTE)).toBe(false);
    expect(gehoertZuBueroProjekt({ anr: "A-0003" }, PROJEKTE)).toBe(false);
    expect(gehoertZuBueroProjekt({ anr: "A-0009" }, PROJEKTE)).toBe(false);
  });
  it("Kasten du plan : un jour suffit ; Kasten vide ou projets absents = non", () => {
    lnProjektBueroSetzen(true);
    expect(gehoertZuBueroProjekt(kasten(3, { anr: "A-0001" }), PROJEKTE)).toBe(true);
    expect(gehoertZuBueroProjekt(kasten(5, { titel: "Baustelle-1" }), PROJEKTE)).toBe(true);
    expect(gehoertZuBueroProjekt(kasten(2, { titel: "Baustelle-2" }), PROJEKTE)).toBe(false);
    expect(gehoertZuBueroProjekt({ days: [], titles: [] }, PROJEKTE)).toBe(false);
    expect(gehoertZuBueroProjekt({ anr: "A-0001" }, null)).toBe(false);
    expect(gehoertZuBueroProjekt(null, PROJEKTE)).toBe(false);
  });
  it("l'option an:false l'emporte sur le banc", () => {
    lnProjektBueroSetzen(true);
    expect(bueroProjekteFuer({ anr: "A-0001" }, PROJEKTE, { an: false })).toEqual([]);
  });
});

describe("OF-1 · variante LNW_INFRAGO_BUERO", () => {
  const SNAP = JSON.stringify(INFRAGO_UNTERSCHRIFTEN);
  const FELDER_SNAP = JSON.stringify(UNTERSCHRIFT_FELDER);
  it("même feuille Infrago", () => {
    expect(LNW_INFRAGO_BUERO).toBe("LNW_INFRAGO_BUERO");
    expect(LNW_INFRAGO_BUERO_VORLAGE).toBe("LNW-INFRAGO");
  });
  it("sakra → zone profil LN-Management (lnb, chefin, master)", () => {
    const zonen = INFRAGO_BUERO_UNTERSCHRIFTEN.filter((u) => u.art === "zone");
    expect(zonen.map((z) => z.id)).toEqual([BUERO_ZONE_ID, "auftraggeber"]);   // 03.12 (correction propriétaire) : le Bauüberwacher signe toujours
    expect(zonen[0].label).toBe(BUERO_ZONE_LABEL);
    expect(BUERO_ZONE_LABEL).toBe("Für die Richtigkeit: LN-Management");
    expect(zonen[0].recht).toEqual({ art: "profil", drolen: ["lnb", "chefin", "master"] });
    expect(BUERO_DROLEN).toEqual(["lnb", "chefin", "master"]);
  });
  it("auftraggeber GARDÉ tel quel (zone + Blockschrift, mêmes objets qu'Infrago) ; Blockschrift bureau = firme + fonction", () => {
    const ag = INFRAGO_UNTERSCHRIFTEN.filter((u) => u.id === "auftraggeber" || (u.kennung && u.kennung.vonZone === "auftraggeber"));
    expect(ag).toHaveLength(2);
    for (const u of ag) expect(INFRAGO_BUERO_UNTERSCHRIFTEN).toContain(u);
    expect(INFRAGO_BUERO_UNTERSCHRIFTEN.some((u) => JSON.stringify(u).includes("sakra"))).toBe(false);
    const k = INFRAGO_BUERO_UNTERSCHRIFTEN.filter((u) => u.art === "kennung" && u.blockschrift);
    expect(k).toHaveLength(1);
    expect(k[0].blockschrift.vonZone).toBe(BUERO_ZONE_ID);
    expect(k[0].blockschrift.funktion).toBe("LN-Management");
    const sakraK = INFRAGO_UNTERSCHRIFTEN.find((u) => u.blockschrift && u.blockschrift.vonZone === "sakra");
    expect(k[0].blockschrift.firma).toBe(sakraK.blockschrift.firma);
  });
  it("même rectangle PDF que la case Sakra", () => {
    expect(INFRAGO_BUERO_FELDER[BUERO_ZONE_ID]).toEqual({ x: 546, y: 479, w: 126, h: 23 });
    expect(infragoBueroFeld(BUERO_ZONE_ID)).toBe(UNTERSCHRIFT_FELDER.infrago.sakra);
    expect(infragoBueroFeld("auftraggeber")).toBe(UNTERSCHRIFT_FELDER.infrago.auftraggeber);
    expect(infragoBueroFeld("sakra")).toBeNull();
    expect(infragoBueroFeld("sakra")).toBeNull();
  });
  it("l'Infrago d'aujourd'hui intact (AUS à l'octet)", () => {
    expect(JSON.stringify(INFRAGO_UNTERSCHRIFTEN)).toBe(SNAP);
    expect(JSON.stringify(UNTERSCHRIFT_FELDER)).toBe(FELDER_SNAP);
    expect(INFRAGO_UNTERSCHRIFTEN.map((u) => u.id || u.label)).toEqual([
      "sakra", "Firma  und Name des SAKRA in Blockschrift", "auftraggeber", "Firma  und Name des Auftraggebers in Blockschrift"]);
    expect(LNW_UNTERSCHRIFTEN[LNW_INFRAGO]).toBe(INFRAGO_UNTERSCHRIFTEN);
    expect(unterschriftFeld("LNW-INFRAGO", "sakra")).toEqual({ x: 546, y: 479, w: 126, h: 23 });
    expect(unterschriftFeld("LNW-INFRAGO", "auftraggeber")).toEqual({ x: 683, y: 479, w: 124, h: 23 });
  });
});

describe("OF-1 · Freigabe (complément 5)", () => {
  const signiert = { unterschriften: [{ zone: BUERO_ZONE_ID, person: "lnb", zeit: "2026-12-14T08:00:00Z" }] };
  const leer = { unterschriften: [] };
  it("réglage par défaut : ja ; seul false explicite le lève", () => {
    expect(unterschriftVorFreigabe(P_BUERO)).toBe(true);
    expect(unterschriftVorFreigabe({ ...P_BUERO, unterschrift_vor_freigabe: null })).toBe(true);
    expect(unterschriftVorFreigabe({ ...P_BUERO, unterschrift_vor_freigabe: false })).toBe(false);
    expect(unterschriftVorFreigabe(null)).toBe(true);
  });
  it("zone bureau signée ?", () => {
    expect(bueroUnterschrieben(signiert)).toBe(true);
    expect(bueroUnterschrieben(leer)).toBe(false);
    expect(bueroUnterschrieben({ unterschriften: [{ zone: "sakra" }] })).toBe(false);
    expect(bueroUnterschrieben(null)).toBe(false);
  });
  it("AN : sans signature bureau, pas de Freigabe ; signée : oui", () => {
    lnProjektBueroSetzen(true);
    expect(bueroFreigabeErlaubt({ dokument: leer, projekt: P_BUERO })).toEqual({ ok: false, grund: "unterschrift_vor_freigabe" });
    expect(bueroFreigabeErlaubt({ dokument: null, projekt: P_BUERO })).toEqual({ ok: false, grund: "unterschrift_vor_freigabe" });
    expect(bueroFreigabeErlaubt({ dokument: signiert, projekt: P_BUERO })).toEqual({ ok: true });
  });
  it("AN : unterschrift_vor_freigabe=false → Freigabe directe ; projet non Büro → inchangé", () => {
    lnProjektBueroSetzen(true);
    expect(bueroFreigabeErlaubt({ dokument: leer, projekt: { ...P_BUERO, unterschrift_vor_freigabe: false } })).toEqual({ ok: true });
    expect(bueroFreigabeErlaubt({ dokument: leer, projekt: P_NORMAL })).toEqual({ ok: true });
    expect(bueroFreigabeErlaubt({ dokument: leer, projekt: P_ARCHIV })).toEqual({ ok: true });
    expect(bueroFreigabeErlaubt()).toEqual({ ok: true });
  });
});
