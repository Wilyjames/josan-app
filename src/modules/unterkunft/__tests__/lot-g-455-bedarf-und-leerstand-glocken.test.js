// ============================================================
//  LOT G DU 455 . LES DEUX CLOCHES DU CONCEPT UNTERKUNFT §16 :
//  `unterkunft_bedarf_offen` et `unterkunft_leerstand_warnung`.
//
//  Chaque cloche a sa cle stable, ses lecteurs nommes, et son retrait quand le
//  fait est regle (§11.1). Le banc joue la couche pure ET la sentinelle de
//  sortie (`raeumeAuf`) sur le magasin de demonstration : ce qui n est plus
//  vrai s en va, ce qui l est encore reste.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  bedarfGlocken, leerstandGlocken, planEintraegeAb, ukBedarfGlockenId, ukLeerstandGlockenId,
  UK_BEDARF_LESER, UK_LEERSTAND_LESER, UK_BEDARF_PRAEFIX, UK_BEDARF_TYP,
  UK_LEERSTAND_PRAEFIX, UK_LEERSTAND_TYP, UK_GLOCKEN_RETRAIT,
} from "../glocken.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const HEUTE = "2026-09-07";
const HAUS = (o = {}) => ({ id: "uk-1", name: "Pension Speyer", plaetze: 10, kostenMonat: 3000,
  baustelle: "Speyer Bf", belegungen: [], ...o });
const ZUORD = (geplant, o = {}) => ({ id: "z-1", unterkunftId: "uk-1", baustelle: "Speyer Bf",
  von: "2026-09-01", bis: "", geplant, tatsaechlich: 0, ...o });
const LEUTE = [
  { name: "A", start: "10115 Berlin" }, { name: "B", start: "20095 Hamburg" },
  { name: "C", start: "67655 Kaiserslautern" },
];
const ADR = () => "67655 Kaiserslautern";
const bedarf = (zuordnungen = [], eintraege = LEUTE) => bedarfGlocken({
  planEintraege: { "Speyer Bf": eintraege }, baustellenAdr: ADR, zuordnungen,
  unterkuenfte: [HAUS()], heute: HEUTE });
const alle = async (drole, typ) =>
  (await notificationsRepository.list({ art: "dispo", drole })).filter((n) => n.typ === typ);

describe("les lecteurs et les faits de retrait sont nommes", () => {
  it("chaque cloche a ses lecteurs (jamais un nom de personne) et son fait de retrait", () => {
    expect(UK_BEDARF_LESER).toEqual(["unterkunft", "einsatzleiter"]);
    expect(UK_LEERSTAND_LESER).toEqual(["unterkunft", "verwaltung"]);
    expect(String(UK_GLOCKEN_RETRAIT[UK_BEDARF_TYP]).length).toBeGreaterThan(10);
    expect(String(UK_GLOCKEN_RETRAIT[UK_LEERSTAND_TYP]).length).toBeGreaterThan(10);
  });
  it("la cle porte le lecteur : deux profils, deux avis, aucun ne masque l autre", () => {
    expect(ukBedarfGlockenId("unterkunft", "Speyer Bf")).toBe("uk-bedarf:unterkunft:speyer-bf");
    expect(ukBedarfGlockenId("einsatzleiter", "Speyer Bf")).not.toBe(ukBedarfGlockenId("unterkunft", "Speyer Bf"));
    expect(ukLeerstandGlockenId("verwaltung", "uk-1")).toBe("uk-leerstand:verwaltung:uk-1");
  });
});

describe("unterkunft_bedarf_offen : le besoin non couvert sonne, le couvert se tait", () => {
  it("deux hommes de loin, aucune place prevue : une cloche par lecteur", () => {
    const b = bedarf([]);
    expect(b.befunde[0].fehlt).toBe(2);
    expect(b.lot).toHaveLength(UK_BEDARF_LESER.length);
    expect(b.lot.map((n) => n.an).sort()).toEqual(["dispo:einsatzleiter", "dispo:unterkunft"]);
    expect(b.lot.every((n) => n.typ === UK_BEDARF_TYP && n.id.startsWith(UK_BEDARF_PRAEFIX))).toBe(true);
    expect(b.sollIds).toEqual(b.lot.map((n) => n.id));
    expect(b.lot[0].text).toContain("Speyer Bf");
    expect(b.lot[0].text).toContain("2");
  });

  it("des places prevues pour tous : rien ne sonne", () => {
    const b = bedarf([ZUORD(2)]);
    expect(b.lot).toEqual([]);
    expect(b.sollIds).toEqual([]);
  });

  it("une adresse inconnue ne fait pas un besoin : on ne devine pas (« pruefen »)", () => {
    const b = bedarf([], [{ name: "D", start: "" }]);
    expect(b.lot).toEqual([]);
  });

  it("le plan vide ou la Baustelle sans personne : aucune cloche", () => {
    expect(bedarfGlocken({ planEintraege: {}, baustellenAdr: ADR, heute: HEUTE }).lot).toEqual([]);
  });

  it("le fait regle retire la cloche : une Zuordnung est posee, l avis s en va", async () => {
    const vorher = bedarf([]);
    await notificationsRepository.sendeAlle(vorher.lot);
    expect(await alle("unterkunft", UK_BEDARF_TYP)).toHaveLength(1);
    expect(await alle("einsatzleiter", UK_BEDARF_TYP)).toHaveLength(1);
    // le lendemain, la place est prevue
    const nachher = bedarf([ZUORD(2)]);
    await notificationsRepository.raeumeAuf({ praefix: UK_BEDARF_PRAEFIX, typen: [UK_BEDARF_TYP],
      sollIds: nachher.sollIds });
    expect(await alle("unterkunft", UK_BEDARF_TYP)).toHaveLength(0);
    expect(await alle("einsatzleiter", UK_BEDARF_TYP)).toHaveLength(0);
  });

  it("rejouer le meme calcul REMPLACE l avis, il ne l empile pas", async () => {
    await notificationsRepository.sendeAlle(bedarf([]).lot);
    await notificationsRepository.sendeAlle(bedarf([]).lot);
    expect(await alle("unterkunft", UK_BEDARF_TYP)).toHaveLength(1);
  });

  it("le balayage ne touche pas aux avis d un AUTRE emetteur du meme type", async () => {
    await notificationsRepository.sende({ id: "manuel:1", an: "dispo:unterkunft", typ: UK_BEDARF_TYP,
      titel: "Envoi manuel", text: "x" });
    await notificationsRepository.raeumeAuf({ praefix: UK_BEDARF_PRAEFIX, typen: [UK_BEDARF_TYP], sollIds: [] });
    expect(await alle("unterkunft", UK_BEDARF_TYP)).toHaveLength(1);
  });
});

describe("le plan : seuls les jours a venir reclament un lit", () => {
  const WOCHE = (lundi, status = "") => ({ monday: lundi, blocks: [{
    titles: { 0: "Speyer Bf", 1: "Speyer Bf" },
    days: { 0: { status }, 1: { status } },
    pers: [{ perDay: { 0: { gemeldet: "A", abgerechnet: "A" }, 1: { gemeldet: "B", abgerechnet: "B" } } }] }] });
  const MAS = [{ name: "A", start: "10115 Berlin" }, { name: "B", start: "20095 Hamburg" }];

  it("une Schicht passee ne compte pas, une a venir compte", () => {
    const p = planEintraegeAb([WOCHE("2026-09-07")], MAS, "2026-09-08");
    expect(p["Speyer Bf"].map((x) => x.name)).toEqual(["B"]);
    const alles = planEintraegeAb([WOCHE("2026-09-07")], MAS, "");
    expect(alles["Speyer Bf"].map((x) => x.name).sort()).toEqual(["A", "B"]);
  });
  it("une Schicht storniert ne reclame aucun lit", () => {
    expect(planEintraegeAb([WOCHE("2026-09-07", "Storniert")], MAS, "2026-09-01")).toEqual({});
  });
  it("l adresse de depart vient du Stammdaten, et un nom absent se dit vide", () => {
    const p = planEintraegeAb([WOCHE("2026-09-07")], [{ name: "A", start: "10115 Berlin" }], "2026-09-01");
    const par = Object.fromEntries(p["Speyer Bf"].map((x) => [x.name, x.start]));
    expect(par).toEqual({ A: "10115 Berlin", B: "" });
  });
});

describe("unterkunft_leerstand_warnung : la maison payee et vide, ou presque", () => {
  const leer = (o = {}) => leerstandGlocken({ unterkuenfte: [HAUS(o.haus)], zuordnungen: o.zuordnungen || [],
    vertraege: [], heute: HEUTE });

  it("une maison payee que personne n occupe : « leer », une cloche par lecteur", () => {
    const l = leer();
    expect(l.lot).toHaveLength(UK_LEERSTAND_LESER.length);
    expect(l.lot.map((n) => n.an).sort()).toEqual(["dispo:unterkunft", "dispo:verwaltung"]);
    expect(l.lot[0].prioritaet).toBe("warnung");
    expect(l.lot[0].text).toContain("leer");
    expect(l.lot[0].text).toContain("3.000,00");   // AUD-D17-301 (04.11.2026) : point de milliers de-DE
    expect(l.lot.every((n) => n.id.startsWith(UK_LEERSTAND_PRAEFIX) && n.typ === UK_LEERSTAND_TYP)).toBe(true);
  });

  it("a moins de la moitie des places : « kaum belegt », en information", () => {
    const l = leer({ zuordnungen: [ZUORD(3)] });
    expect(l.lot).toHaveLength(2);
    expect(l.lot[0].prioritaet).toBe("info");
    expect(l.lot[0].text).toContain("3/10");
    expect(l.lot[0].text).toContain("leere Plätze");
  });

  it("assez occupee : rien ne sonne", () => {
    expect(leer({ zuordnungen: [ZUORD(7)] }).lot).toEqual([]);
  });

  it("une maison qui ne coute rien ne perd rien : pas de cloche", () => {
    expect(leer({ haus: { kostenMonat: 0 } }).lot).toEqual([]);
  });

  it("une maison pas active (terminee, indisponible) ne sonne pas", () => {
    expect(leer({ haus: { status: "Nicht verfügbar" } }).lot).toEqual([]);
    expect(leer({ haus: { verfuegbarBis: "2026-08-31" } }).lot).toEqual([]);
  });

  it("le seuil regle par la maison fait foi (warnAuslastung)", () => {
    const l = leerstandGlocken({ unterkuenfte: [HAUS()], zuordnungen: [ZUORD(7)], vertraege: [],
      heute: HEUTE, warnAuslastung: 0.8 });
    expect(l.lot).toHaveLength(2);
  });

  it("quelqu un emmenage : la cloche s en va", async () => {
    await notificationsRepository.sendeAlle(leer().lot);
    expect(await alle("verwaltung", UK_LEERSTAND_TYP)).toHaveLength(1);
    expect(await alle("unterkunft", UK_LEERSTAND_TYP)).toHaveLength(1);
    const nachher = leer({ zuordnungen: [ZUORD(8)] });
    await notificationsRepository.raeumeAuf({ praefix: UK_LEERSTAND_PRAEFIX, typen: [UK_LEERSTAND_TYP],
      sollIds: nachher.sollIds });
    expect(await alle("verwaltung", UK_LEERSTAND_TYP)).toHaveLength(0);
    expect(await alle("unterkunft", UK_LEERSTAND_TYP)).toHaveLength(0);
  });

  it("de « leer » a « kaum belegt » : le meme id, l avis est remplace", async () => {
    await notificationsRepository.sendeAlle(leer().lot);
    await notificationsRepository.sendeAlle(leer({ zuordnungen: [ZUORD(3)] }).lot);
    const liste = await alle("verwaltung", UK_LEERSTAND_TYP);
    expect(liste).toHaveLength(1);
    expect(liste[0].text).toContain("3/10");
  });
});
