// FAUTE FERMÉE le 11.11.2026 (src/lib/planMerge.js, blockFusion) — constat d'origine : la fusion à trois voies du plan jette la ligne (`zeile`), la Spur (`spur`) et la Sollbesetzung (`soll`) d'un Kasten — à verdir par la correction dans src/lib/planMerge.js (blockFusion, l.440)
//
// PARCOURS 031 (Disposition · Plan, 11.11.2026). Geste joué au téléphone, profil
// Einsatzleitung, KW 46, monde de banc local : Wochenplan → « ＋ Schicht » (ou
// « ＋ Früh ») → cocher « Frühschicht » → « Schichten anlegen ». Le toast dit
// « Früh — ohne Uhrzeit angelegt », le Kasten montre « F » une fraction de
// seconde, puis il revient SANS Spur ; aucune écriture `plan_woche_schreiben`
// ne part, le serveur ne garde rien. Même sort pour « Soll » (Sollbesetzung)
// et pour l'ordre des lignes (« ↑ ↓ », qui vit sur les `zeile`).
//
// Cause : `planungRepository.writeWeekZusammengefuehrt` (src/data/repositories/
// planung.js:958) fusionne basis / meins / server par `planZusammenfuehren`.
// `blockFusion` (src/lib/planMerge.js:418-441) reconstruit le Kasten champ par
// champ : addr, rechnr, titles, days, pers, mat, eigentum, nachweis — mais PAS
// zeile, spur, soll (que packWeek porte pourtant : `zl`, `sp`, `sl`,
// src/lib/woche.js:534-537). Le résultat fusionné = la semaine du serveur, la
// saisie se perd sans un mot (même famille que Wortlaut 293 pour eigentum/nachweis).
import { describe, it, expect } from "vitest";
import { unpackWeek, packWeek, emptyBlock } from "../../lib/woche.js";
import { planZusammenfuehren } from "../../lib/planMerge.js";
import { spurenAnlegen } from "../../lib/schichtSpuren.js";
import { wocheAendern } from "../../lib/wocheEntwurf.js";
import { ohneStand } from "../../lib/planStand.js";

const MONTAG = "2026-11-09T00:00:00.000Z";
function woche() {
  const b = emptyBlock();
  b.titles = ["Baustelle Nord", "Baustelle Nord", "", "", "", "", ""];
  b.days[0].z = "06:00-14:00";
  b.days[1].z = "06:00-14:00";
  const b2 = emptyBlock();
  b2.titles = ["", "", "", "", "Baustelle Süd", "", ""];
  b2.days[4].z = "22:00-06:00";
  // l'identité des Schichten, comme le serveur la rend (`sid` posé, src/lib/schichtId.js)
  b.days.forEach((c, i) => { c.sid = `s1-p031nord-${i}-x`; });
  b2.days.forEach((c, i) => { c.sid = `s1-p031sued-${i}-x`; });
  // la forme normalisée, celle que le serveur rend (pack ∘ unpack)
  return unpackWeek(packWeek({ tag: "09.11-15.11.26", monday: MONTAG, blocks: [b, b2] }));
}
/** Ce que fait `writeWeekZusammengefuehrt` quand personne d'autre n'a écrit : basis = server. */
const speichern = (basis, meins, server) => planZusammenfuehren(ohneStand(basis), ohneStand(meins), ohneStand(server)).ergebnis;
const form = (w) => JSON.stringify(packWeek(w));

describe("PARCOURS 031 · Wochenplan — ce que la Disposition pose sur un Kasten survit à l'enregistrement", () => {
  it("« Schichten anlegen » (Früh seule) : la Spur et la ligne du Kasten sont enregistrées", () => {
    const server = woche();
    // exactement le `mut` de spurenAusfuehren (App.jsx:8329)
    const meins = wocheAendern(woche(), (w) => { const r = spurenAnlegen(w, 0, ["F"]); if (r.refus) return; w.blocks = r.woche.blocks; });
    expect(meins.blocks[0].spur).toBe("F");   // l'écran le montre
    const gespeichert = speichern(woche(), meins, server);
    expect(gespeichert.blocks[0].spur).toBe("F");
    expect(gespeichert.blocks[0].zeile).toBe(meins.blocks[0].zeile);
  });

  it("« Rund um die Uhr » (Früh + Spät) : le Kasten de départ reste sur la MÊME ligne que la Schicht créée", () => {
    const meins = wocheAendern(woche(), (w) => { const r = spurenAnlegen(w, 0, ["F", "S"]); if (r.refus) return; w.blocks = r.woche.blocks; });
    const gespeichert = speichern(woche(), meins, woche());
    expect(gespeichert.blocks).toHaveLength(meins.blocks.length);
    expect(gespeichert.blocks[0].zeile).toBeTruthy();
    expect(gespeichert.blocks[0].zeile).toBe(gespeichert.blocks[2].zeile);
    expect(form(gespeichert)).toBe(form(meins));
  });

  it("« Soll » : la Sollbesetzung posée est enregistrée", () => {
    const meins = woche();
    meins.blocks[0].soll = [{ funktion: "SI", anzahl: 2 }];
    const normiert = unpackWeek(packWeek(meins));
    expect(normiert.blocks[0].soll).toHaveLength(1);   // la forme stockée la porte
    const gespeichert = speichern(woche(), normiert, woche());
    expect(gespeichert.blocks[0].soll).toEqual(normiert.blocks[0].soll);
  });

  it("témoin : un champ que la fusion connaît (adresse) passe — le banc juge bien la fusion", () => {
    const meins = woche();
    meins.blocks[0].addr = "Güterbahnhof, Tor 3";
    expect(speichern(woche(), meins, woche()).blocks[0].addr).toBe("Güterbahnhof, Tor 3");
  });

  it("un collègue a changé la Spur entre-temps et moi non : la sienne reste (pas de retour en arrière)", () => {
    const basis = woche();
    const server = wocheAendern(woche(), (w) => { const r = spurenAnlegen(w, 0, ["N"]); w.blocks = r.woche.blocks; });
    expect(server.blocks[0].spur).toBe("N");
    const gespeichert = speichern(basis, woche(), server);
    expect(gespeichert.blocks[0].spur).toBe("N");
    expect(gespeichert.blocks[0].zeile).toBe(server.blocks[0].zeile);
  });
});
