import { describe, it, expect } from "vitest";
import { modell } from "../baustelle.js";
import { EINZELN } from "../_stuecke1222.js";
import { opt, GELESEN, vertragPruefen, obj, bed, gesten, ohneQuelle, HEUTE } from "./_welt.js";
const M = modell(opt({ ziel: "nord" }));
describe("UNE Baustelle, jour par jour", () => {
  it("ses Schichten, ses preuves et son matériel à leur jour ; équipe, lit, véhicule sur la semaine", () => {
    vertragPruefen(M); expect(M.titel).toBe("Gleis Nord");
    const art = (a) => M.objekte.filter((o) => o.art === a);
    expect(art("schicht")).toHaveLength(4); expect(art("beleg")).toHaveLength(3); expect(art("material")).toHaveLength(2); expect(art("person")).toHaveLength(2); expect(art("bett")).toHaveLength(1); expect(art("fahrzeug")).toHaveLength(1); expect(art("dokument")).toHaveLength(5);
    expect(M.antwort).toMatch(/^Nein: Doppelt eingeteilt: Bert Beispiel/);
  });
  it("le matériel non livré bloque sa ligne, pas les autres", () => {
    expect(obj(M, "material:0-3-0")).toMatchObject({ zustand: "offen", titel: "Warnleuchte, 12 Stück", grund: "Stand: nicht geliefert.", verantwortlich: "Material", frist: "17.12.2026" }); expect(gesten(obj(M, "material:0-3-0"))).toEqual(["material"]);
    expect(gesten(obj(M, "material:0-2-0"))).toEqual([]);
  });
  it("le lit s'arrête avant la dernière Schicht : on le dit, et la geste est de prolonger", () => {
    const b = obj(M, "bett:m1:2026-12-13"); expect(b).toMatchObject({ zustand: "offen", grund: "Kein Bett am 17.12.2026.", frist: "17.12.2026" }); expect(gesten(b)).toEqual(["bett"]);
  });
  it("Tagesberichte : comptés, jamais le statut du jour", () => { const d = obj(M, "tagesbericht:2026-12-14"); expect(bed(d, "eingetragen").name).toBe("Eingetragen: 1 von 2"); expect(d.zustand).toBe("offen"); });
  it("H.4 : photos, factures, documents à signer : chacun dans sa pièce, avec ses étapes ; les autres semaines comptées", () => {
    const f1 = obj(M, "stueck:foto:f1"); expect(f1).toMatchObject({ stufe: "nachweis", zustand: "offen", name: "Foto 14.12.2026", grund: "Erhalten, noch nicht geprüft." }); expect(f1.links).toHaveLength(1);
    expect(f1.bedingungen.map((b) => [b.id, b.zustand])).toEqual([["erhalten", "ok"], ["zugeordnet", "ok"], ["geprueft", "offen"]]);
    expect(obj(M, "stueck:foto:f2")).toMatchObject({ stufe: "ablage", zustand: "ok", grund: null });
    expect(obj(M, "stuecke:fotos:andere:offen")).toMatchObject({ name: "1 Foto", stufe: "nachweis", zustand: "offen" }); expect(obj(M, "stuecke:rechnungsdateien:andere:fertig")).toMatchObject({ stufe: "ablage", zustand: "ok" });
    const u = obj(M, "stueck:ausgangsdokument:1"); expect(u.grund).toBe("Gesendet, die Unterschrift fehlt."); expect(bed(u, "angenommen").zustand).toBe("offen");
    expect(M.objekte.some((o) => o.id === "stueck:foto:f4")).toBe(false);   // une autre Baustelle
  });
  it("H.4 : Prüfstand non lu ≠ non contrôlé ; fichier absent dit ; au-delà de la limite, un paquet", () => {
    const foto = (i, x) => ({ ...GELESEN.fotos[0], id: `foto:x${String(i).padStart(2, "0")}`, ...x }), mit = (fotos) => { const A = modell(opt({ ziel: "nord", gelesen: { ...GELESEN, fotos } })); vertragPruefen(A); return A; };
    const A = mit([foto(1, { stand: null }), foto(2, { datei: false, stand: "bearbeitet" })]);
    expect(obj(A, "stueck:foto:x01")).toMatchObject({ zustand: "ohne", grund: "Erhalten, der Prüfstand wurde nicht gelesen." }); expect(obj(A, "stueck:foto:x02")).toMatchObject({ stufe: "nachweis", zustand: "offen", grund: "Die Datei fehlt." });
    const B = mit(Array.from({ length: EINZELN + 3 }, (_, i) => foto(i))); expect(B.objekte.filter((o) => o.id.startsWith("stueck:foto"))).toHaveLength(EINZELN); expect(obj(B, "stuecke:fotos:woche:offen").name).toBe("3 Fotos");
  });
  it("sans ziel : le tri des Baustellen ; sans Schicht : la phrase vraie", () => {
    expect(modell(opt()).ausgang.domaene).toBe("berichte"); expect(modell(opt({ ziel: "nord", kw: "2027-W05" })).leer).toBe("Keine Schicht in der KW 5.");
  });
  it("lectures tombées : lit et véhicule non lus ne deviennent pas « rien »", () => {
    ohneQuelle(modell, ["unterkunft", "fahrzeuge", "tagesberichte", "bestaetigungen", "fotos", "rechnungsdateien", "unterschriftsdokumente"], { ziel: "nord" });
    void HEUTE;
  });
});
