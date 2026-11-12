// ============================================================
//  12.11.2026 · FZ — CE QUE L'APP REND AUJOURD'HUI (M1.ba-11, lecture seule ; A …4wf8, …tjbx).
//
//  Règle du propriétaire : la SEULE source du FZ est la liste des jours fériés réglée dans l'app
//  (Lohn › Konditionen › FEIERTAGE, `sd.zuschlaege.feiertage`), aucune date en dur.
//  Ce banc FIXE le comportement d'aujourd'hui (prod 33), il ne change rien :
//   · Q1 : le FZ suit la liste réglée — un jour ajouté devient férié, un jour retiré ne l'est plus ;
//   · Q2 : pas de 24.12, pas de 31.12, pas de 14:00 — ces jours ne portent rien tant qu'ils ne sont pas réglés ;
//   · Q3 : Schicht à cheval sur minuit — depuis le 01.12.2026, la règle ⑤ FZ_GANZE_SCHICHT
//     (lib/lnOptimierung.js:51, :186) donne le FZ à la Schicht ENTIÈRE selon son JOUR DE DÉBUT :
//     24.12 20:00 → 25.12 04:00 = 0 h FZ ; avec le Stichtag ⑤ sur « aus », 3,5 h (4 h du 25.12 moins la pause
//     de 30 min, posée après minuit : pauseNachMitternachtAb).
//  Monde inventé : aucun nom, Grundlohn 15 €.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, zuschlaegeFuer, netMinutes } from "../../../lib/lohn.js";
import { feiertagHinzufuegen, feiertagEntfernen } from "../../../lib/feiertagListe.js";

const SATZ = 15;
const basisSd = () => normSd({ mitarbeiter: [], loehne: {} });
const fzStunden = (sd, iso, von, bis) => {
  const d = new Date(iso + "T00:00:00");
  const net = netMinutes(von, bis, d);
  const z = zuschlaegeFuer(sd, { von, bis, net }, d, SATZ);
  return Math.round(z.list.filter((x) => /Feiertag/.test(String(x.name))).reduce((s, x) => s + x.h, 0) * 100) / 100;
};
const mit = (sd, f) => { const r = f(sd); expect(r.fehler).toBeUndefined(); return r.sd; };

describe("Q3 · Schicht über Mitternacht — Wert der App heute (prod 33)", () => {
  it("24.12 20:00 → 25.12 04:00, 25.12 réglé férié : 0 h FZ (règle ⑤, jour de début non férié)", () => {
    expect(fzStunden(basisSd(), "2026-12-24", "20:00", "04:00")).toBe(0);
  });
  it("31.12 20:00 → 01.01 04:00 (01.01.2027 de la liste de départ) : 0 h FZ", () => {
    expect(fzStunden(basisSd(), "2026-12-31", "20:00", "04:00")).toBe(0);
  });
  it("26.12 20:00 → 27.12 04:00 (début férié, fin non fériée) : 7,5 h FZ — toute la Schicht nette", () => {
    expect(fzStunden(basisSd(), "2026-12-26", "20:00", "04:00")).toBe(7.5);
  });
  it("hors férié (16.12 20:00 → 17.12 04:00) : 0 h FZ", () => {
    expect(fzStunden(basisSd(), "2026-12-16", "20:00", "04:00")).toBe(0);
  });
  it("témoin : règle ⑤ sur « aus » → heure par heure : 3,5 h (24.12→25.12), 3,5 h (31.12→01.01), 4 h (26.12→27.12)", () => {
    const sd = { ...basisSd(), feiertagGanzeSchichtAb: "aus" };
    expect(fzStunden(sd, "2026-12-24", "20:00", "04:00")).toBe(3.5);
    expect(fzStunden(sd, "2026-12-31", "20:00", "04:00")).toBe(3.5);
    expect(fzStunden(sd, "2026-12-26", "20:00", "04:00")).toBe(4);
    expect(fzStunden(sd, "2026-12-16", "20:00", "04:00")).toBe(0);
  });
});

describe("Q1 · la liste réglée dans l'app est la source", () => {
  it("24.12 ajouté dans l'app → férié comme les autres (toute la Schicht, règle ⑤) ; 25.12 retiré → plus de FZ", () => {
    const avec24 = mit(basisSd(), (sd) => feiertagHinzufuegen(sd, "2026-12-24", "Heiligabend"));
    expect(fzStunden(avec24, "2026-12-24", "20:00", "04:00")).toBe(7.5);
    expect(fzStunden(avec24, "2026-12-24", "06:00", "14:00")).toBe(7.5);
    const ohne25 = mit(basisSd(), (sd) => feiertagEntfernen(sd, "2026-12-25"));
    expect(fzStunden(ohne25, "2026-12-25", "08:00", "16:00")).toBe(0);
    expect(fzStunden(basisSd(), "2026-12-25", "08:00", "16:00")).toBe(7.5);
  });
});

describe("Q2 · aucun 24.12 / 31.12 / 14:00 en dur", () => {
  it("24.12 et 31.12 non réglés : 0 h avant et après 14:00", () => {
    for (const iso of ["2026-12-24", "2026-12-31"]) {
      expect(fzStunden(basisSd(), iso, "06:00", "14:00")).toBe(0);
      expect(fzStunden(basisSd(), iso, "14:00", "22:00")).toBe(0);
    }
  });
});
