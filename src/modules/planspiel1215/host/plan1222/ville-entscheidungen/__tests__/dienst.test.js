// K10 · lot 1 : l'équipe entière, une personne comptée une fois, le degré de certitude (concept V2 7.4 à 7.6). Données inventées.
import { describe, it, expect } from "vitest";
import { stand, gelesen } from "./_woche.js";
import { dienstModell } from "../dienst.js";
import { gewissheit, stufeVon, STUFEN } from "../gewissheit.js";
import { dienstBlock } from "../malen.js";

const modell = (blocks, koennen, o) => { const g = gelesen(stand(blocks, koennen, o)); return dienstModell(g.w, g.verdikte, g); };
const bei = (m, bau) => m.zeilen.find((z) => z.baustelle === bau);

describe("l'équipe entière", () => {
  it("tableau 7.6 : X et Y savent SI, X seul sait SA → les deux postes sont tenus, jamais deux fois par X", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", null]]], ["Süd", 1, "07:00-15:00", [["150 SA", null]]]], { "100 SI": [0, 1], "150 SA": [0] });
    expect(bei(m, "Nord").posten[0].wer).toBe("Bruno Probe");
    expect(bei(m, "Süd").posten[0].wer).toBe("Alba Probe");
    expect(m.kontrolle).toMatchObject({ posten: 2, imPlan: 0, vorgeschlagen: 2, ohne: 0, teamsVoll: 2 });
    // une proposition reste ouverte au plan réel : rien n'est « bereit »
    expect(m.stundenBereit).toBe("0 Std.");
    expect(bei(m, "Nord")).toMatchObject({ lage: "verhindert", lageSatz: "Im Plan fehlt jemand, ein Vorschlag liegt vor." });
    expect(bei(m, "Nord").gewissheit.stufe).toBe("bedingt");
  });
  it("une personne sans titre recordé n'est pas proposée ; elle est comptée à part", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", null]]]], { "150 SA": [0] });
    const p = bei(m, "Nord").posten[0];
    expect(p).toMatchObject({ wer: null, id: null, frei: 0, ohneNachweis: 5 });
    expect(m.kontrolle.ohne).toBe(1);
    expect(bei(m, "Nord").weg[0].was).toContain("keinen gültigen Nachweis");
  });
  it("trois postes sur quatre ne font pas 75 % : 0 Std. bereit", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", 0], ["100 SI", 1], ["100 SI", 2], ["150 SA", null]]]], { "100 SI": [0, 1, 2], "150 SA": [] });
    expect(m.stundenBereit).toBe("0 Std."); expect(m.stundenAlle).toBe("32 Std."); expect(m.zahl.verhindert).toBe(1);
  });
  it("complet avec un remplaçant sûr = bereit ; sans remplaçant = bereit, ohne Reserve ; les deux comptent dans les heures prêtes", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", 0]]], ["Süd", 3, "07:00-15:00", [["150 SA", 2]]]], { "100 SI": [0, 1], "150 SA": [2] });
    expect(bei(m, "Nord")).toMatchObject({ lage: "bereit" }); expect(bei(m, "Nord").gewissheit.stufe).toBe("bereit");
    expect(bei(m, "Süd").lage).toBe("fragil"); expect(m.stundenBereit).toBe("16 Std.");
  });
  it("double affectation au plan : dite, et comptée une fois", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", 0]]], ["Süd", 1, "07:00-15:00", [["100 SI", 0]]]], { "100 SI": [0] });
    expect(m.doppelt[0]).toContain("Alba Probe"); expect(m.kontrolle.gesperrt).toBe(2); expect(bei(m, "Süd").posten[0].planWer).toBe("Alba Probe");
    expect(m.kontrolle.posten).toBe(2); expect(m.kontrolle.imPlan + m.kontrolle.vorgeschlagen).toBeLessThan(2);
  });
  it("un service déjà fini n'est plus à tenir", () => {
    const g = gelesen(stand([["Nord", 1, "07:00-15:00", [["100 SI", 0]]]], { "100 SI": [0] }));
    const m = dienstModell(g.w, g.verdikte, { ...g, jetzt: g.w.l.r.verdikte[0].segment.bis });
    expect(m.zeilen).toHaveLength(0); expect(m.vorbei).toBe(1);
  });
  it("sans droit (aucun verdict visible) : aucun Einsatz, aucun nom", () => {
    const g = gelesen(stand([["Nord", 1, "07:00-15:00", [["100 SI", 0]]]], { "100 SI": [0] }));
    expect(JSON.stringify(dienstModell(g.w, [], g))).not.toMatch(/Probe|Nord/);
  });
});

describe("le degré de certitude", () => {
  it("cinq réponses ; un arrêt de recherche ne prouve rien", () => {
    expect(Object.keys(STUFEN)).toHaveLength(5);
    expect(stufeVon({ zustand: "nicht_moeglich", vollstaendig: false })).toBe("abgebrochen");
    expect(stufeVon({ zustand: "nicht_moeglich", vollstaendig: false, belegt: true })).toBe("unvereinbar");
    expect(stufeVon({ zustand: "zu_bestaetigen", codes: ["SUCHE_ABGEBROCHEN"] })).toBe("abgebrochen");
    expect(stufeVon({ zustand: "zu_bestaetigen", ungelesen: ["Schulungen"] })).toBe("quellen");
    expect(stufeVon({ zustand: "bereit", ungelesen: ["Schulungen"] })).toBe("quellen");
    expect(stufeVon({ zustand: "bereit" })).toBe("bereit");
  });
  it("« optimal » n'est jamais dit ; prêt dit la lecture et la prochaine vérification", () => {
    for (const s of Object.keys(STUFEN)) expect(gewissheit(s).satz).not.toMatch(/optimal/i);
    expect(gewissheit("bereit", { gelesen: "21.12.2026, 04:55 Uhr", wann: "Di 22.12.2026, 7–15 Uhr" }).satz).toContain("Nächste Prüfung: vor Dienstbeginn, Di 22.12.2026");
  });
  it("source non lue : pas de verdict complet, la source est nommée", () => {
    const m = modell([["Nord", 1, "07:00-15:00", [["100 SI", 0]]]], { "100 SI": [0, 1] }, { extra: { schulungen: null } });
    expect(bei(m, "Nord").gewissheit).toMatchObject({ stufe: "quellen" }); expect(bei(m, "Nord").gewissheit.satz).toContain("Schulungen");
  });
});

describe("le dessin", () => {
  it("textes échappés, aucune liste déroulante, aucun identifiant", () => {
    const m = modell([["<b>Nord", 1, "07:00-15:00", [["100 SI", 0], ["150 SA", null]]]], { "100 SI": [0], "150 SA": [] });
    const h = dienstBlock(m, new Set());
    expect(h).toContain("&lt;b&gt;Nord"); expect(h).not.toContain("<b>Nord"); expect(h).not.toMatch(/<select|probe-ma-/);
    expect(h).toContain("Beweis: jede Person zählt nur einmal");
  });
});
