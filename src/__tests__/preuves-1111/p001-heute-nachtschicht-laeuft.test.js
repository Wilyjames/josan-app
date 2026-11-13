// BANC (vert sur la prod 145305cc56, la faute est corrigée) : à 00:30, l'accueil (« Heute ») d'un Mitarbeiter en pleine Schicht de nuit (veille 20:00–04:30) dit
// « Heute frei — Erhol dich gut » et annonce la Schicht SUIVANTE : la Schicht en cours a disparu de « naechste » —
// à verdir par la correction dans src/lib/smart/lageMitarbeiter.js:206 (`schichtTag(x) >= heute` : jour de
// calendrier au lieu de la fin de Schicht ; même filtre l.150, l.199-200 et l.212).
//
// PARCOURS 001 (Mitarbeiter, Schichten) — vu à l'écran (build local MA_SCHLANK an, monde de banc, 390×844) :
//   di. 10.11 23:30 : « LÄUFT · NOCH 5 STD. 0 MIN. · 20:00 – 04:30 Karlsruhe Gbf … 📍 Ich bin vor Ort » ;
//   me. 11.11 00:30 : « HEUTE · MI., 11.11. Heute frei Erhol dich gut. Nächste Schicht: Mo., 07:00 » —
//   la Schicht court jusqu'à 04:30, le bouton « Ich bin vor Ort » a disparu avec elle.
// `nextShifts` (lib/woche.js) garde déjà la Schicht (fenêtre de 6 h) : c'est le tri par JOUR de la Lage qui la jette.
import { describe, it, expect } from "vitest";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { emptyBlock } from "../../lib/woche.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";
import { weekTagFor } from "../../lib/dates.js";

const ICH = "Bank Person Nacht";   // inventé
function welt() {
  const mo = new Date("2026-11-09T00:00:00").toISOString();
  const b = emptyBlock();
  b.titles[1] = "Bankstadt Gbf";
  Object.assign(b.days[1], { uhrzeit: "20:00-04:30", status: "Erfolgreich", kunde: "Auftraggeber A" });
  const r = leereZeile(); r.perDay[1] = { funktion: "100 SI", gemeldet: ICH, abgerechnet: "", auto: "" }; b.pers.push(r);
  const b2 = emptyBlock();
  b2.titles[4] = "Bankdorf"; Object.assign(b2.days[4], { uhrzeit: "07:00-15:00", status: "Erfolgreich", kunde: "Auftraggeber A" });
  const r2 = leereZeile(); r2.perDay[4] = { funktion: "100 SI", gemeldet: ICH, abgerechnet: "", auto: "" }; b2.pers.push(r2);
  return { weeks: [{ tag: weekTagFor(mo), monday: mo, blocks: [b, b2] }], stammdaten: { mitarbeiter: [{ id: "bank-n", name: ICH }] } };
}

describe("Heute : la Schicht de nuit en cours reste « la » Schicht après minuit", () => {
  it("garde-fou : mar. 23:30, naechste = la Schicht de nuit du mardi", () => {
    const lage = lageMitarbeiter({ data: welt(), person: { name: ICH, maId: "bank-n" }, jetzt: new Date("2026-11-10T23:30:00") });
    expect(lage.naechste && lage.naechste.tag).toBe("2026-11-10");
  });
  it("mer. 00:30 (Schicht jusqu'à 04:30) : naechste reste la Schicht en cours, pas celle du vendredi", () => {
    const lage = lageMitarbeiter({ data: welt(), person: { name: ICH, maId: "bank-n" }, jetzt: new Date("2026-11-11T00:30:00") });
    expect(lage.naechste && lage.naechste.tag, "Heute dit « Heute frei » au milieu d'une Schicht de nuit").toBe("2026-11-10");
  });
});
