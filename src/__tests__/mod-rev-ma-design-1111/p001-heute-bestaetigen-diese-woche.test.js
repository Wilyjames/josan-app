// Repris du parcours 001 (a/parcours-001-1111 @fafcfac52b), VERT dans la revue ma-design — était : « Schichten bestätigen · 3 offen · diese Woche » (Heute) compte, depuis la décision (c) du 08.11,
// les Schichten non confirmées de TOUTES les semaines publiées à venir, mais garde l'étiquette « diese Woche » —
// le Plan de la semaine dit « 1 Schicht wartet auf deine Antwort » et le badge de l'onglet Plan « 1 » —
// à verdir par la correction dans src/modules/ma-design/heuteBasis.js:57 (GRUPPE.bestaetigen = [1, "diese Woche"] :
// dire « offen » ou l'horizon réel, p. ex. « ab heute », quand le compte dépasse la semaine en cours).
//
// PARCOURS 001 (Mitarbeiter, Schichten) — vu à l'écran (build local, monde de banc, 390×844, mar. 10.11 23:30) :
// Heute « Schichten bestätigen 3 offen diese Woche » ; Plan KW 46 « 1 Schicht wartet auf deine Antwort » ;
// les deux autres sont lun. 16.11 et mar. 17.11 (KW 47).
import { describe, it, expect, afterAll } from "vitest";
import { lageMitarbeiter } from "../../lib/smart/lageMitarbeiter.js";
import { heuteBasis } from "../../modules/ma-design/heuteBasis.js";
import { emptyBlock, setBestaetigungsTor } from "../../lib/woche.js";
import { leereZeile } from "../../modules/einsatzsteuerung/logic.js";
import { weekTagFor } from "../../lib/dates.js";

const ICH = "Bank Person Woche";   // inventé
function woche(montagIso, tage) {
  const mo = new Date(`${montagIso}T00:00:00`).toISOString();
  const b = emptyBlock(); const r = leereZeile();
  for (const d of tage) {
    b.titles[d] = "Bankstadt Gbf";
    Object.assign(b.days[d], { uhrzeit: "07:00-15:00", status: "Erfolgreich", kunde: "Auftraggeber A" });
    r.perDay[d] = { funktion: "100 SI", gemeldet: ICH, abgerechnet: "", auto: "" };
  }
  b.pers.push(r);
  return { tag: weekTagFor(mo), monday: mo, blocks: [b] };
}
afterAll(() => setBestaetigungsTor(null));

describe("Heute : l'étiquette dit l'horizon que le chiffre compte", () => {
  it("1 Schicht à confirmer cette semaine + 2 la semaine prochaine : pas « 3 offen · diese Woche »", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });   // porte chargée, aucune confirmation
    const data = { weeks: [woche("2026-11-09", [3]), woche("2026-11-16", [0, 1])], stammdaten: { mitarbeiter: [{ id: "bank-w", name: ICH }] } };
    const lage = lageMitarbeiter({ data, person: { name: ICH, maId: "bank-w" }, jetzt: new Date("2026-11-10T10:00:00") });
    const z = heuteBasis({ lage }).find((x) => x.id === "bestaetigen");
    expect(z && z.sub).toMatch(/^3 offen/);                  // garde-fou : la décision (c) compte toutes les semaines
    const dieseWoche = 1;   // KW 46 (lun. 09 – dim. 15.11) : la seule Schicht du jeudi 12.11 ; les deux autres sont en KW 47
    expect(z.due, `« ${z.sub} · ${z.due} » alors que cette semaine n'en a que ${dieseWoche}`).not.toBe("diese Woche");
  });
});

// Revue ma-design : le libellé choisi et le repli.
describe("revue 11.11 · P001-6 : « ab heute » quand le compte couvre toutes les semaines", () => {
  it("compte de toutes les semaines (lage.bestaetigen) : « ab heute », même pour une seule Schicht", () => {
    expect(heuteBasis({ lage: { bestaetigen: { unbestaetigt: 3, geaendert: 0 } } }).find((x) => x.id === "bestaetigen").due).toBe("ab heute");
    const eine = heuteBasis({ lage: { bestaetigen: { unbestaetigt: 1 }, naechste: { unbestaetigt: true, baustelle: "BS-014" } } }).find((x) => x.id === "bestaetigen");
    expect(eine.verb).toBe("Schicht bestätigen"); expect(eine.due).toBe("ab heute");
  });
  it("Lage ancienne sans ce compte (repli sur l'horizon 7 jours) : « diese Woche » comme avant", () => {
    const z = heuteBasis({ lage: { horizonte: [{ id: "woche", stand: "offen", unbestaetigt: 2 }] } }).find((x) => x.id === "bestaetigen");
    expect(z.due).toBe("diese Woche");
  });
});
