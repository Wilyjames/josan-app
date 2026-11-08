// ============================================================
//  R34 · W1 — une Restzeile vide du plan (KW44 « ECRAN-TEST Mannheim » :
//  client et ANR, mais personne et aucune heure) n'est un « jour à
//  prouver » NULLE PART : ni dans la chaîne LN/RE, ni au Postfach, ni dans
//  ce que l'audit et la Checkliste en lisent (postfachLn). Une seule règle :
//  lib/tagMarken.js#tagNachweisbar.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { tagNachweisbar, tagGeplant } from "../../../lib/tagMarken.js";
import { lnBaustellenboxen, lnManagementListe } from "../management.js";
import { baustellenDerWoche } from "../rechnung.js";
import { postfachLn, postfachBaustellen } from "../../dateien/logic.js";
import { computeWeek } from "../../../lib/woche.js";

function block(titel, { leer }) {
  const b = emptyBlock();
  b.titles[0] = titel; b.titles[1] = titel;
  for (const d of [0, 1]) { b.days[d].kunde = "DB InfraGO"; b.days[d].anr = "A-44"; }
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  if (!leer) {
    for (const d of [0, 1]) { b.days[d].uhrzeit = "06:00-14:00"; b.pers[0].perDay[d].gemeldet = "M01 Jonas Weber"; b.pers[0].perDay[d].funktion = "100"; }
  }
  return b;
}
const WOCHE = { tag: "2026-10-26", monday: new Date("2026-10-26T12:00:00.000Z"),
  blocks: [block("ECRAN-TEST", { leer: false }), block("ECRAN-TEST Mannheim", { leer: true })] };

describe("R34 · W1 — une ligne vide du plan n'est pas un jour à prouver", () => {
  it("la règle : planifiée pour le plan, mais rien à prouver sans heure ni personne", () => {
    const leer = WOCHE.blocks[1];
    expect(tagGeplant(leer.days[0])).toBe(true);
    expect(tagNachweisbar(leer, 0)).toBe(false);
    expect(tagNachweisbar(WOCHE.blocks[0], 0)).toBe(true);
    // une heure sans poste prévu : à prouver ; une personne, même sans heure : à prouver
    const nurZeit = block("X", { leer: true }); nurZeit.days[0].uhrzeit = "06:00-14:00";
    expect(tagNachweisbar(nurZeit, 0)).toBe(true);
    // W1-Rest (Retest 3.4, KW45 « Musterstadt ») : une heure ET des postes prévus,
    // mais personne dessus — une demande, pas un travail à prouver.
    const muster = block("X", { leer: true }); muster.days[0].uhrzeit = "06:00-14:00"; muster.pers[0].perDay[0].funktion = "100";
    expect(tagNachweisbar(muster, 0)).toBe(false);
    const nurMa = block("X", { leer: true }); nurMa.pers[0].perDay[0].gemeldet = "M02 Emre Kaya";
    expect(tagNachweisbar(nurMa, 0)).toBe(true);
  });

  it("chaîne LN/RE : ni box, ni ligne, ni Kasten de Rechnung pour la Restzeile", () => {
    const titres = lnBaustellenboxen(WOCHE).map((b) => b.title);
    expect(titres).toContain("ECRAN-TEST");
    expect(titres).not.toContain("ECRAN-TEST Mannheim");
    expect(lnManagementListe(WOCHE).filter((e) => e.bi === 1)).toEqual([]);
    expect(baustellenDerWoche(WOCHE).some((x) => /Mannheim/.test(JSON.stringify(x)))).toBe(false);
  });

  it("Postfach (et l'audit / la Checkliste qui le lisent) : aucun jour à prouver", () => {
    expect(postfachLn(WOCHE, 1, {}).tage).toEqual([]);
    expect(postfachLn(WOCHE, 0, {}).tage.length).toBe(2);
    expect(postfachBaustellen([WOCHE]).some((x) => /Mannheim/.test(JSON.stringify(x)))).toBe(false);
  });

  it("W1-Rest · Wochenbilanz et compteur lnb : les lignes Musterstadt (heure et postes, personne dessus) ne comptent pas", () => {
    const muster = Array.from({ length: 3 }, () => { const b = block("Musterstadt", { leer: true }); for (const d of [0, 1]) { b.days[d].uhrzeit = "07:00-15:00"; b.pers[0].perDay[d].funktion = "100"; } return b; });
    const w = { ...WOCHE, blocks: [WOCHE.blocks[0], ...muster] };
    const S = computeWeek(w);
    expect(S.bstTage).toBe(2);
    expect(S.oLN).toBe(2);
    expect(lnManagementListe(w).length).toBe(2);
  });
});
