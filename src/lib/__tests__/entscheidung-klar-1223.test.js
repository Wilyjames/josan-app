import { describe, it, expect } from "vitest";
import { entscheidungen, regelVon } from "../entscheidungen.js";
import { FOLGE, folgeVon, fristWorte, regelFuerKarte, titelJetzt } from "../entscheidungKlar.js";
import { faktAlsEintrag, ohneDoppelteWarnung } from "../../modules/zwillingZustand/zustand.js";

const JETZT = new Date("2026-12-23T09:00:00Z");
describe("une carte de la file dit depuis quand et ce qui se passe sinon", () => {
  it("le temps en mots, au jour de Berlin ; sans date : rien", () => {
    expect(fristWorte("2026-12-17", JETZT)).toEqual({ tage: -6, vorbei: true, worte: "seit 6 Tagen" });
    expect(fristWorte("2026-12-22", JETZT).worte).toBe("seit gestern");
    expect(fristWorte("2026-12-23", JETZT)).toEqual({ tage: 0, vorbei: false, worte: "heute" });
    expect(fristWorte("2026-12-26", JETZT).worte).toBe("in 3 Tagen");
    expect(fristWorte("2026-12-23", new Date("2026-12-23T23:30:00Z")).worte).toBe("seit gestern");
    for (const x of ["", null, "0", "Montag"]) expect(fristWorte(x, JETZT)).toBe(null);
  });
  it("un TÜV fini n'est plus « läuft ab » ; un TÜV qui vient le reste", () => {
    const f = (stand, frist) => entscheidungen({ jetzt: JETZT.toISOString(), fahrzeugTuevLaeuftAb: [{ id: "f1", name: "XX-UE 101", stand, frist }] }).find((e) => e.regel === "fahrzeug_tuev_laeuft_ab");
    expect(f("abgelaufen", "2026-12-17").text).toBe("TÜV eines Fahrzeugs ist abgelaufen");
    expect(f("dringend", "2026-12-30").text).toBe("TÜV eines Fahrzeugs läuft ab");
    expect(f("abgelaufen", "2026-12-17").id).toBe(f("dringend", "2026-12-30").id);
  });
  it("un fait du serveur : titre vrai, règle reconnue, chaîne sans règle inventée", () => {
    const e = { zustandQuelle: "ereignis", regel: "kette_schritt_wartet", text: "TÜV läuft ab — Erneuerung vorbereiten" };
    expect(titelJetzt(e, JETZT)).toBe("TÜV ist fällig — Erneuerung vorbereiten");
    expect(folgeVon(e)).toBe("Ohne gültigen TÜV darf das Fahrzeug nicht fahren");
    expect(titelJetzt({ zustandQuelle: "kompass", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", anzahl: 10 }, JETZT)).toBe("Offene Zusagen");   // C2 O5 : 10 Zusagen, pas 10 Schichten
    expect(titelJetzt({ zustandQuelle: "kompass", regel: "schicht_unbestaetigt", text: "Schicht nicht bestätigt", anzahl: 1 }, JETZT)).toBe("Schicht nicht bestätigt");
    expect(titelJetzt({ zustandQuelle: "kompass", text: "TÜV eines Fahrzeugs läuft ab", frist: "2026-12-17" }, JETZT)).toBe("TÜV eines Fahrzeugs ist abgelaufen");
    expect(regelFuerKarte({ ...e, zustandQuelle: "netz" })).toBe("");
    expect(regelFuerKarte({ ...e, text: "Neuer Auftrag — Baustelle vorbereiten" })).toBe("");
  });
  it("chaque suite appartient à une règle qui existe", () => {
    expect(Object.keys(FOLGE).filter((k) => !regelVon(k))).toEqual([]);
  });
  it("une pré-alerte s'efface quand son fait est dans la file, et reste sinon", () => {
    const w = { id: "vorwarnung:1", quelleFakt: "kompass:rechnung_fehlt:x|4", zustandQuelle: "ereignis", quelleRegel: "rechnung_fehlt", text: "Frist heute: Rechnung fehlt" };
    expect(ohneDoppelteWarnung([{ id: "rechnung_fehlt:x|4" }, w]).map((e) => e.id)).toEqual(["rechnung_fehlt:x|4"]);
    expect(ohneDoppelteWarnung([{ id: "rechnung_fehlt:x|5" }, w])).toHaveLength(2);
    expect(folgeVon(w)).toBe("Die Leistung bleibt unbezahlt");
  });
  it("un fait trouvé par l'assistent garde sa raison et sa suite", () => {
    const e = faktAlsEintrag({ id: "assistent:x", quelle: "assistent", regel: "lv_waechter", titel: "LV-Wächter · Los 1", daten: { text: "betrifft 21 geplante Schichten" }, schwere: "info" }, new Set());
    expect(e.ursache).toBe("betrifft 21 geplante Schichten");
    expect(folgeVon(e)).toBe("Mehrstunden bleiben ohne Nachtrag unbezahlt");
  });
});
