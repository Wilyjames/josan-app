import { describe, it, expect } from "vitest";
import { modell } from "../mitarbeiter.js";
import { opt, ohne, vertragPruefen, obj, bed, gesten, ohneQuelle } from "./_welt.js";
const M = modell(opt()), A = modell(opt({ ma: "m1" }));
describe("Mitarbeiter : qui peut travailler", () => {
  it("toute l'équipe, par état ; l'absence sans motif", () => {
    vertragPruefen(M); expect(M.objekte).toHaveLength(5);
    expect(obj(M, "mitarbeiter:m3")).toMatchObject({ stufe: "besetzung", zustand: "blockiert", grund: "Abwesend am 17.12.2026.", frist: "17.12.2026" }); expect(gesten(obj(M, "mitarbeiter:m3"))).toEqual(["ersatz", "akte"]);
    expect(obj(M, "mitarbeiter:m5")).toMatchObject({ stufe: "abwesend", zustand: "ok", grund: "Abwesend an 1 Tag dieser Woche." }); expect(gesten(obj(M, "mitarbeiter:m5"))).toEqual(["akte"]);
    expect(obj(M, "mitarbeiter:m4").stufe).toBe("bereit"); expect(bed(obj(M, "mitarbeiter:m2"), "doppelt").zustand).toBe("blockiert");
  });
  it("une personne sans Schicht et libre : on peut l'affecter", () => {
    const L = modell(opt({ kw: "2026-W50" })); expect(obj(L, "mitarbeiter:m4").stufe).toBe("frei"); expect(gesten(obj(L, "mitarbeiter:m4"))[0]).toBe("einteilen");
  });
  it("la semaine d'UNE personne : Schichten, lit, trajets, demandes, messages, chacun à son jour", () => {
    vertragPruefen(A); expect(A.titel).toBe("Anna Muster"); expect(new Set(A.objekte.map((o) => o.art))).toEqual(new Set(["person", "schicht", "bett", "fahrzeug", "antrag", "beleg", "dokument", "nachricht"]));
    expect(obj(A, "fahrt:2026-12-19:mitfahrer")).toMatchObject({ zustand: "offen", grund: "Fahrt ohne Schicht an diesem Tag.", stufe: "vorbereitung" });
    expect(obj(A, "tank:2026-12-14:0").grund).toBe("Der Tankbeleg fehlt noch."); expect(gesten(obj(A, "tank:2026-12-16:1"))).toEqual(["entscheiden"]);
    const antr = A.objekte.filter((o) => o.art === "antrag"); expect(antr.map((o) => [o.name, o.zustand, o.stufe])).toEqual([["Antrag Abwesenheit", "offen", "anmeldung"], ["Antrag Material", "ok", "anmeldung"]]); expect(antr[1].gesten).toEqual([]);
  });
  it("le Nachweis revient au Sakra : il n'est pas reproché à son collègue", () => {
    const B = modell(opt({ ziel: "m2" })); vertragPruefen(B); expect(bed(obj(B, "schicht:2026-12-14:0-1"), "nachweis")).toBeUndefined(); expect(bed(obj(A, "schicht:2026-12-14:0-1"), "nachweis").zustand).toBe("offen");
  });
  it("un compte Mitarbeiter ne voit que lui", () => {
    const o = opt({ profil: "mitarbeiter", selbst: "m1" }); expect(modell(o).objekte.map((x) => x.name)).toEqual(["Du"]); expect(modell({ ...o, ma: "m2" }).verweigert).toBe(true);
  });
  it("lectures tombées", () => {
    ohneQuelle(modell, ["sperren", "bestaetigungen", "unterkunft"]); ohneQuelle(modell, ["fahrgemeinschaft", "antraege", "tankanfragen", "nachrichten", "tagesberichte"], { ma: "m1" });
    expect(obj(modell(opt({ gelesen: ohne("sperren") })), "mitarbeiter:m5").zustand).toBe("ohne");
  });
  it("les réponses reçues par WhatsApp ou téléphone : jour, sens, état ; jamais le motif ; un droit refusé est dit", () => {
    const o = (rueckmeldungen) => obj(modell(opt({ gelesen: { ...opt().gelesen, rueckmeldungen } })), "mitarbeiter:m1").bedingungen.filter((b) => /^rueck/.test(b.id)).map((b) => b.name);
    expect(o([{ ma: "m1", rueck: [{ montag: "2026-12-14", umfang: "woche", antwort: "abgelehnt", quelle: "whatsapp", am: "2026-12-12", stand: "validiert", grund: "Grippe" }] }])).toEqual(["Antwort per WhatsApp am 12.12.2026: abgelehnt für die ganze Woche ab 14.12.2026, übernommen"]);
    expect(o([{ ma: "m1", rueck: [] }])).toEqual([]); expect(o([{ ma: "m1", zu: true }])[0]).toMatch(/^Antworten per WhatsApp und Telefon: .*nicht freigegeben/);
  });
  it("la distance vers la Baustelle, avec son origine ; inconnue : ce qui manque ; un droit refusé est dit", () => {
    const o = (z) => obj(modell(opt({ gelesen: { ...opt().gelesen, wege: z } })), "mitarbeiter:m1").bedingungen.filter((b) => /^weg\d/.test(b.id)).map((b) => b.name), w = (x) => o([{ ma: "m1", wege: [{ ort: "Gleis Nord", ...x }] }]);
    expect(w({ km: 40.26, art: "karte" })).toEqual(["Fahrt nach Gleis Nord: 40,3 km einfach, auf der Karte gemessen"]); expect(w({ km: 12, art: "geschaetzt" })[0]).toMatch(/12 km einfach, nur geschätzt, noch nicht gemessen$/); expect(w({ km: null, fehlt: "ziel" })).toEqual(["Fahrt nach Gleis Nord: Adresse der Baustelle nicht eingetragen"]);
    expect(o([{ ma: "m1", zu: true }])[0]).toMatch(/nicht freigegeben/); expect(o(undefined)).toEqual([]);
  });
});
