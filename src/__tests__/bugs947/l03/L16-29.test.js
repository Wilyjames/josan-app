// BUGS-947 / L03 — DEFAUT 29 (route par le lot L16)
// LE REPOS SE COMPTE DEPUIS LA DERNIERE FIN, PAS DEPUIS LA FIN DU VOISIN.
//
// `arbzgMap` (et sa jumelle `arbzgMessung`) comparaient des paires
// CONSECUTIVES apres un tri par heure de DEBUT. Un service court englobe par
// un service long cassait la chaine. Le cas du rapport, trois services le
// meme jour :
//   · 06:00-22:00  → debut 360, fin 1 320
//   · 08:00-10:00  → debut 480, fin 600
//   · 23:00-23:30  → debut 1 380
// Paire 1 : 480 − 1 320 = −840, negatif, ignore.
// Paire 2 : 1 380 − 600 = 780 ≥ 660, donc AUCUN avertissement.
// Alors que la derniere fin reelle est 22:00 (1 320) et que le repos vaut
// 1 380 − 1 320 = 60 minutes, soit UNE heure contre onze exigees.
// « >10h » sortait ; « <11h Ruhe » jamais — un avertissement de SECURITE qui
// manque.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../../lib/arbzg.js";
import { namensSchluessel, arbzgSchluessel } from "../../../lib/format.js";

const NAME = "P-L1629-MA Muster";
const KEY = namensSchluessel(NAME);
const MONTAG = new Date(2026, 7, 17);
const MO = 0;

/** Un bloc = un creneau : trois blocs pour trois services du meme lundi. */
function block(uhrzeit) {
  const b = emptyBlock();
  b.titles[MO] = "P-L1629-MUSTERSTADT";
  b.days[MO] = { ...b.days[MO], uhrzeit, status: "Erfolgreich" };
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return b;
}
const woche = (...zeiten) => ({
  tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: zeiten.map(block),
});

describe("Defaut 29 — un service long englobant ne casse plus la chaine du repos", () => {
  it("LE CAS DU RAPPORT : arbzgMap signale enfin « <11h Ruhe »", () => {
    const w = woche("06:00-22:00", "08:00-10:00", "23:00-23:30");
    const avis = arbzgMap(w)[arbzgSchluessel(KEY, MO)] || [];
    expect(avis).toContain(">10h");
    expect(avis).toContain("<11h Ruhe");
  });

  it("et arbzgMessung mesure la MEME heure de repos", () => {
    const w = woche("06:00-22:00", "08:00-10:00", "23:00-23:30");
    const m = arbzgMessung(w, NAME);
    // La derniere lacune est celle du service de 23:00 : 1 380 − 1 320 = 60.
    const derniere = m.ruheLuecken[m.ruheLuecken.length - 1];
    expect(derniere.minuten).toBe(60);
    expect(derniere.minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);
  });

  it("un vrai repos de douze heures apres le service long ne declenche rien", () => {
    // 06:00-18:00 (fin 1 080) ; 08:00-10:00 ; puis le MARDI 06:00.
    const b3 = emptyBlock();
    b3.titles[1] = "P-L1629-MUSTERSTADT";
    b3.days[1] = { ...b3.days[1], uhrzeit: "06:00-14:00", status: "Erfolgreich" };
    const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    perDay[1] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
    b3.pers = [{ perDay }];
    const w = { tag: "17.08-23.08.26", monday: MONTAG.toISOString(),
      blocks: [block("06:00-18:00"), block("08:00-10:00"), b3] };
    // Mardi 06:00 = 1 440 + 360 = 1 800 ; derniere fin du lundi = 1 080.
    // Repos = 720 minutes = DOUZE heures.
    const m = arbzgMessung(w, NAME);
    const mardi = m.ruheLuecken.find((l) => l.tag === 1);
    expect(mardi.minuten).toBe(720);
    expect((arbzgMap(w)[arbzgSchluessel(KEY, 1)] || [])).not.toContain("<11h Ruhe");
  });

  it("les deux mesures de la maison ne divergent pas sur le chevauchement", () => {
    // Deux services qui se chevauchent : zero minute de repos des deux cotes.
    const w = woche("06:00-18:00", "10:00-14:00");
    const m = arbzgMessung(w, NAME);
    expect(m.ruheLuecken.some((l) => l.minuten === 0)).toBe(true);
    expect(arbzgMap(w)[arbzgSchluessel(KEY, MO)] || []).toContain("<11h Ruhe");
  });
});
