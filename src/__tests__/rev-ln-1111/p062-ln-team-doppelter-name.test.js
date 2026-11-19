// REV-LN 1111 (repris du parcours 062, vert) — était rouge : une personne posée sur deux fonctions le même jour s'affiche deux fois — « Kein Sakra — ganzes Team: Linus Tannreich, Linus Tannreich » — à verdir par la correction dans src/modules/ln/management.js:202 (`team: [...new Set(team.map((e) => e.name))]` ; `teamFns` garde les deux fonctions)
// ============================================================
//  PARCOURS 062 · Geschäftsführung · Leistungsnachweise (11.11.2026).
//
//  GESTE JOUÉ AU NAVIGATEUR : LN › Eingang & Prüfung › Details › carte
//  « Sa 07.11.26 · BÜ Wiesloch » : la ligne d'équipe dit « Kein Sakra —
//  ganzes Team: Linus Tannreich, Linus Tannreich » (la même personne en 300 SAS et
//  en 100 SI ce jour-là — la Zeiterfassung, elle, l'écrit proprement :
//  « 300 SAS · auch als 100 SI »). L'écran (LnManagementView.jsx:573) joint
//  `e.team` tel que `lnManagementListe` le rend : un nom par CASE, pas par
//  personne. `sakraZiele` dédoublonne déjà ; la liste affichée, non.
//
//  ATTENDU : `team` nomme chaque personne une fois ; `teamFns` garde ses
//  deux fonctions (la règle Sakra les lit). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { lnManagementListe, sakraZiele } from "../../modules/ln/management.js";

const TAG = "02.11-08.11.26";
const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function woche() {
  const b = emptyBlock();
  b.titles[5] = "BÜ Erfunden";
  b.days[5] = { ...b.days[5], uhrzeit: "14:00-22:00", kunde: "Fwd", anr: "A-0062" };
  b.pers = [mkPers(), mkPers()];
  b.pers[0].perDay[5] = { funktion: "300 SAS", gemeldet: "Tim Erfunden", abgerechnet: "", auto: "" };
  b.pers[1].perDay[5] = { funktion: "100 SI", gemeldet: "Tim Erfunden", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}

describe("P062 · une personne, deux fonctions, un nom", () => {
  it("la carte du jour nomme Tim une seule fois", () => {
    const e = lnManagementListe(woche(), {}, null).find((x) => x.d === 5);
    expect(e, "la carte du samedi existe").toBeTruthy();
    expect(e.team).toEqual(["Tim Erfunden"]);
  });

  it("témoin vert : la règle Sakra garde ses deux fonctions et un destinataire", () => {
    const e = lnManagementListe(woche(), {}, null).find((x) => x.d === 5);
    expect(e.teamFns.map((t) => t.funktion).sort()).toEqual(["100 SI", "300 SAS"]);
    expect(sakraZiele(e).ziele).toEqual(["Tim Erfunden"]);
  });
});
