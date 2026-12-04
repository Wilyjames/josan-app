// ============================================================
//  LES RESTES LATENTS DU RELEVÉ n°101 COMPTENT EN JOURS DE BERLIN (13.10.2026).
//
//  D'OÙ ILS VIENNENT. Le cœur du n°101 — « la semaine d'aujourd'hui n'est pas
//  celle que l'écran du Mitarbeiter trouve » — est réparé : `weekIndexForDate`
//  compare des jours de Berlin. Mais la mesure du lot K14 (annexe
//  BEFUNDE-101-PAARE.jsonl, treize paires) a montré que la même faute de
//  compte vivait ailleurs, sous une forme qui ne mordait pas encore : AUCUN
//  écrivain de l'app ne pose un lundi en date seule aujourd'hui. « Pas encore »
//  n'est pas « jamais » — un outil, un import à la main ou un magasin écrit
//  hors chemin pose un jour sans heure, et c'est déjà arrivé aux instruments.
//  Proprietaire, 13.10.2026 : « corrige aussi les restes latents ».
//
//  LA FAUTE, UNE SEULE, SOUS QUATRE VISAGES. Une chaîne « AAAA-MM-JJ » donnée
//  à `new Date()` se lit MINUIT UTC, soit 01:00 ou 02:00 à Berlin. Soustraire
//  deux instants puis diviser par 86 400 000 ne compte donc pas des jours : ça
//  compte des tranches de 24 h, et l'écart du poste s'y glisse. Selon le sens
//  de la soustraction il s'absorbe (rien ne se voit) ou il se RETRANCHE (un
//  jour entier disparaît). C'est pour cela que le défaut semblait capricieux.
//
//  CE QUE CE BANC MESURE, dans l'ordre de l'annexe : la colonne du Cockpit
//  (paire 3), les deux fenêtres de `ladeplan` (paires 8 et 9), le compte des
//  jours restants à l'ouest de Greenwich (paire 10), et le fait qui borne tout
//  le reste — les écrivains de la maison écrivent des instants (paire 13).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import process from "node:process";
import { berlinTageDiff, berlinTag, isoDay, today0 } from "../dates.js";
import { laufendeWocheFehlt, wocheNeuVerankern } from "../ladeplan.js";
import { packWeek } from "../woche.js";
// Les instants du banc sont posés à l'heure de la maison (heure LOCALE = Berlin) ; les tests qui changent de fuseau le rendent ensuite (TZ0). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

/** Le lundi d'une semaine, écrit comme un INSTRUMENT l'écrit : en date seule.
 *  C'est la forme qui réveille les paires latentes. */
const nackt = (a, m, j) => `${a}-${String(m).padStart(2, "0")}-${String(j).padStart(2, "0")}`;
const woche = (monday) => ({ tag: "T", monday, blocks: [] });
function umUhr(jahr, monat, tag, stunde, minute = 0) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(jahr, monat - 1, tag, stunde, minute, 0, 0));
}
afterEach(() => { vi.useRealTimers(); });

describe("Wortlaut 541 · K14 — les paires latentes du n°101 comptent en jours de Berlin", () => {
  // ----- paire 3 : la colonne du Cockpit
  it("① LA COLONNE DU COCKPIT — un lundi en date seule ne désigne plus la veille, aucun jour de la semaine", () => {
    const lundi = nackt(2026, 10, 12);
    // Le défaut n'était PAS réservé au lundi : il valait k−1 toute la semaine.
    for (const [j, attendu] of [[12, 0], [13, 1], [14, 2], [15, 3], [16, 4], [17, 5], [18, 6]]) {
      umUhr(2026, 10, j, 9, 0);
      const now = today0();
      expect(berlinTageDiff(lundi, now), `le ${j}.10`).toBe(attendu);
      // l'ancienne écriture, gardée ici comme témoin de ce qui est réparé
      expect(Math.floor((now - new Date(lundi)) / 86400000), `témoin ${j}.10`).toBe(attendu - 1);
      vi.useRealTimers();
    }
  });

  it("② LA MÊME COLONNE, L'AUTRE FORME — un lundi écrit comme la maison l'écrit compte pareil", () => {
    umUhr(2026, 10, 14, 9, 0);
    const instant = packWeek(woche(new Date(2026, 9, 12))).monday;
    expect(berlinTageDiff(instant, today0())).toBe(2);
    expect(berlinTageDiff(nackt(2026, 10, 12), today0())).toBe(2);
  });

  it("③ LA NUIT DE BASCULE — la semaine de 25 heures compte sept colonnes, pas huit", () => {
    // 25.10.2026 : la nuit dure 25 h. En tranches de 24 h, le dimanche tombait
    // sur la colonne du samedi.
    const lundi = nackt(2026, 10, 19);
    for (const [j, attendu] of [[24, 5], [25, 6]]) {
      umUhr(2026, 10, j, 12, 0);
      expect(berlinTageDiff(lundi, today0()), `le ${j}.10`).toBe(attendu);
      vi.useRealTimers();
    }
  });

  // ----- paires 8 et 9 : les deux fenêtres de ladeplan
  it("④ LA SEMAINE EN DOUBLE — `laufendeWocheFehlt` reconnaît un lundi en date seule", () => {
    umUhr(2026, 10, 14, 9, 0);
    // La semaine du jour EST chargée, sous sa forme nue : rien à créer.
    expect(laufendeWocheFehlt([woche(nackt(2026, 10, 12))], today0(), [])).toBeNull();
    // Et le vrai manque se voit toujours : une semaine d'un autre mois.
    const manque = laufendeWocheFehlt([{ tag: "A", monday: nackt(2026, 9, 7), blocks: [] }], today0(), []);
    expect(manque && manque.tag, "la semaine courante manque pour de bon").toBeTruthy();
  });

  it("⑤ LE REPLI DE `wocheNeuVerankern` — il retrouve la semaine du jour, pas celle d'avant", () => {
    umUhr(2026, 10, 14, 9, 0);
    // Aucun tag ne correspond (les semaines sont renommées) : c'est le repli
    // par la fenêtre qui tranche, et c'est lui qui rendait la semaine d'avant.
    const neu = [{ tag: "X1", monday: nackt(2026, 10, 5), blocks: [] },
      { tag: "X2", monday: nackt(2026, 10, 12), blocks: [] }];
    expect(wocheNeuVerankern([{ tag: "ancien" }], neu, 0, today0())).toBe(1);
  });

  // ----- paire 10 : les jours restants, à l'ouest de Greenwich
  it("⑥ LES JOURS RESTANTS — le MÊME INSTANT rend le même compte sous tous les fuseaux (étalon n°252)", () => {
    // L'étalon n°252 : l'entreprise décide, pas le navigateur. Le fuseau du
    // lecteur ne doit pas changer la réponse pour un instant donné.
    const TZ0 = process.env.TZ;
    const instant = new Date("2026-10-13T07:00:00.000Z");   // 09:00 à Berlin
    const ablauf = nackt(2026, 11, 1);
    const vus = [];
    try {
      for (const tz of ["Europe/Berlin", "UTC", "America/New_York", "Pacific/Auckland"]) {
        process.env.TZ = tz;
        vus.push(berlinTageDiff(instant, ablauf));
      }
    } finally { process.env.TZ = TZ0; }
    expect(new Set(vus).size, `une seule réponse pour quatre fuseaux : ${vus.join(", ")}`).toBe(1);
    expect(vus[0], "du 13.10 au 01.11, dix-neuf jours").toBe(19);
  });

  it("⑦ L'OUEST DE GREENWICH — le jour que l'ancienne soustraction perdait est revenu", () => {
    // Le défaut nommé par l'annexe (paire 10) : « à l'OUEST il se retranche et
    // le compte perd un jour ». On le mesure là où il mordait, et on garde le
    // témoin de l'ancienne écriture à côté.
    const TZ0 = process.env.TZ;
    const ablauf = nackt(2026, 11, 1);
    try {
      process.env.TZ = "America/New_York";
      umUhr(2026, 10, 13, 9, 0);
      const now = today0();
      expect(berlinTageDiff(now, ablauf), "le compte juste").toBe(19);
      expect(Math.floor((new Date(ablauf) - now) / 86400000), "témoin de l'ancien compte").toBe(18);
    } finally { process.env.TZ = TZ0; vi.useRealTimers(); }
  });

  it("⑧ UNE ÉCHÉANCE ILLISIBLE N'EST PAS UNE ÉCHÉANCE À ZÉRO JOUR", () => {
    // La règle de la maison : un inconnu se montre comme un fait. `null`, et
    // l'appelant décide — il ne crie pas « abgelaufen » sur une date cassée.
    for (const x of ["pas une date", "", null, undefined, new Date("x")])
      expect(berlinTageDiff(today0(), x), String(x)).toBeNull();
    expect(berlinTageDiff(null, nackt(2026, 11, 1))).toBeNull();
    expect(berlinTageDiff(nackt(2026, 11, 1), nackt(2026, 11, 1)), "le jour même : zéro").toBe(0);
    expect(berlinTageDiff(nackt(2026, 11, 2), nackt(2026, 11, 1)), "déjà passé : négatif").toBe(-1);
  });

  // ----- paire 13 : le fait qui borne tout
  it("⑨ CE QUI BORNAIT LE DÉFAUT — les écrivains de la maison écrivent des instants, pas des jours nus", () => {
    const emballe = packWeek(woche(new Date(2026, 9, 12)));
    expect(emballe.monday, "packWeek écrit un instant complet").toMatch(/T\d{2}:\d{2}/);
    expect(berlinTag(emballe.monday)).toBe("2026-10-12");
    // et un jour nu, s'il entre quand même, se lit au bon jour
    expect(berlinTag(isoDay(new Date(2026, 9, 12)))).toBe("2026-10-12");
  });
});
