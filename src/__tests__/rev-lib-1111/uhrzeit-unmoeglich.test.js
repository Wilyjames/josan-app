// Repris du parcours 061 (P061-2), vert depuis l audit mod-lib M4 (73ef1685f2 / eafb57eed5) et rev-lib 11.11. Avant : ROUGE : une heure impossible (« 25:99-15:00 », « 07:60-15:00 ») passe pour une Uhrzeit valable — à verdir par la correction dans src/lib/schichtVollstaendig.js:67 (et le même contrôle à l'écran, src/legacy/App.jsx:10231)
// ============================================================
//  PARCOURS 061 (Geschäftsführung · Wochenplan, Kasten) — 11.11.2026.
//
//  Vu dans l'app locale : Uhrzeit « 25:99-15:00 » tapée dans le Kasten du lundi.
//  · Le champ reste neutre : ni bordure rouge ni « ⚠ Format 07:00-15:00 — sonst
//    zählt die Schicht 0 Stunden » (alors que « 5,5 » ou un emoji les montrent).
//  · La valeur est ENREGISTRÉE (plan_woche_schreiben_zeile).
//  · La paie la compte 0 h (lib/lohn.js `netMinutes`, AUDIT G16) : le bandeau
//    passe de « 53:00 h geplant · Lohn ≈ 1.091,63 € » à « 38:00 h · 802,88 € »,
//    tandis que la ligne de la personne lit « ⏱ 5,0 h · ⚠ <11h Ruhe » (parseHM).
//  · La Schicht n'est pas signalée incomplète (schichtLuecken l'accepte).
//  Cause : `schichtLuecken` juge le format par `splitUhrzeit`, qui accepte deux
//  chiffres quelconques ; l'écran (App.jsx:10231) fait de même par sa regex.
//  La garde stricte existe déjà : `istHM` (lib/bugs947/zeit.js). 24:00 reste une
//  fin de poste valable (lohn.js:1061, décision de la maison).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { schichtLuecken } from "../../lib/schichtVollstaendig.js";

const kastenMit = (uhrzeit) => {
  const b = emptyBlock();
  b.titles[0] = "Baustelle Erfunden";
  const D = b.days[0];
  Object.assign(D, { uhrzeit, kunde: "Kunde Erfunden", anr: "A-9001", ap: "Ansprechpartner Erfunden", tp: "Treffpunkt Erfunden" });
  return b;
};
const codes = (uhrzeit) => schichtLuecken(kastenMit(uhrzeit), 0).map((l) => l.code);

describe("parcours 061 · une Uhrzeit impossible est signalée comme mal formée", () => {
  it("témoin : 07:00-15:00 et 22:00-24:00 ne sont pas des fautes de format", () => {
    expect(codes("07:00-15:00")).not.toContain("uhrzeit_format");
    expect(codes("22:00-24:00")).not.toContain("uhrzeit_format");
    expect(codes("5,5")).toContain("uhrzeit_format");
  });
  it("25:99-15:00 (heure 25, minute 99) est une faute de format", () => {
    expect(codes("25:99-15:00")).toContain("uhrzeit_format");
  });
  it("07:60-15:00 (minute 60) est une faute de format", () => {
    expect(codes("07:60-15:00")).toContain("uhrzeit_format");
  });
  it("07:00-31:00 (fin à 31 h) est une faute de format", () => {
    expect(codes("07:00-31:00")).toContain("uhrzeit_format");
  });
});
