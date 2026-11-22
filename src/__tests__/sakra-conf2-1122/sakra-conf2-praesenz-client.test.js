// ============================================================
//  n°81 (M8, 22.11.2026) — BANC DE PRÄSENZ DU SAKRA (client) : la part réduite (AN) ne casse aucun écran du Sakra.
//  Le Sakra lit state:conf2 et state:durchfuehrung de ses collègues par trois chemins, tous joués ici, sur la part
//  d'aujourd'hui (TEIL_AUS) et sur la part réduite (TEIL_AN, celle que rend 20261122080000 sous AN) :
//   ① la porte de confirmation (woche.js torBestaetigt, par weekEinsaetze / bestaetigungsStand) et le constat
//     (durchfuehrungStatus) → la liste « ⭐ Team melden (Sakra) » de MaPlan.jsx (l.540 : même Block, même jour, pas
//     lui) : mêmes collègues, même wirk, même « unbestätigt », même état de confirmation ;
//   ② la Zeiterfassung « mein Team » (Zeiterfassung sicht="sakra" : zeitbefundAus → zeilenAus) : mêmes lignes,
//     même présence, même Durchführung (état, Grund, puce, libellé), même lecture seule (durchfuehrungLesen) ;
//   ③ les attendus métier tiennent sur les deux parts : Bernd confirmé (par la Dispo) → bestätigt ; Emil a refusé
//     → nicht bestätigt (unbestätigt) ; Dora « nicht durchgeführt — Krank gemeldet » (plus de question de confirmation).
//  Aucun serveur, aucune écriture. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { unpackWeek, weekEinsaetze, setBestaetigungsTor, setDurchfuehrung, bestaetigungsStand, durchfuehrungStatus } from "../../lib/woche.js";
import { istIchZelle } from "../../lib/sakraMaId.js";
import { zeitbefundAus } from "../../modules/zeitbefund/adapter.js";
import { zeilenAus } from "../../modules/zeitbefund/zeiterfassung.js";
import { durchfuehrungLesen } from "../../modules/zeitbefund/sakraRolleKnoepfe.js";
import { TAG, DIENSTAG, ANNA, BERND, DORA, EMIL, CONF2, DURCH, TEIL_AUS, TEIL_AN, GEHEIM, WOCHE_ROH } from "./_sakra-conf2-welt.js";

afterEach(() => { setBestaetigungsTor(null); setDurchfuehrung({}); });

/** ① ce que la liste « Team melden (Sakra) » voit, mardi, Block 0. */
function praesenzListe(teil) {
  setBestaetigungsTor({ conf: {}, conf2: teil["state:conf2"] });
  setDurchfuehrung(teil["state:durchfuehrung"]);
  const week = unpackWeek(JSON.parse(JSON.stringify(WOCHE_ROH)));
  const all = weekEinsaetze(week);
  return all.filter((x) => x.block === 0 && x.tag === 1 && !istIchZelle(x, ANNA.name, ANNA.maId))
    .map((x) => ({ name: x.name, pi: x.pi, unbestaetigt: !!x.unbestaetigt, wirk: x.wirk && x.wirk.label, zaehlt: x.wirk && x.wirk.zaehlt,
      stand: bestaetigungsStand({ ...x, weekTag: TAG, monday: week.monday }),
      durch: durchfuehrungStatus(TAG, x.name, x.block, x.tag, x.pi) }));
}
/** ② ce que la Zeiterfassung « mein Team » du Sakra affiche. */
function zeiterfassungTeam(teil) {
  setBestaetigungsTor({ conf: {}, conf2: teil["state:conf2"] });
  setDurchfuehrung(teil["state:durchfuehrung"]);
  const week = unpackWeek(JSON.parse(JSON.stringify(WOCHE_ROH)));
  const befunde = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: teil["state:durchfuehrung"], antraege: [], conf: teil["state:conf2"], week });
  const zeilen = zeilenAus({ zeitbefunde: befunde, klaerungen: [], sicht: "sakra", heute: DIENSTAG, eigenesTeam: "Baustelle A" }) || [];
  return zeilen.map((r) => ({ name: r.person.name, maId: r.person.maId, praesenz: r.praesenz.status, chipP: r.praesenz.chip,
    durch: r.durchfuehrung.status, grundId: r.durchfuehrung.grundId, chip: r.durchfuehrung.chip, label: r.durchfuehrung.label,
    lesen: durchfuehrungLesen(r.durchfuehrung) })).sort((a, b) => a.name.localeCompare(b.name));
}

describe("n°81 · banc de Präsenz du Sakra : la part réduite (AN) rend le même écran que la part d'aujourd'hui (AUS)", () => {
  it("le monde est bien celui du défaut : la part AUS porte les champs retirés, la part AN ne les porte plus", () => {
    const kollegen = (t) => JSON.stringify(Object.entries(t).flatMap(([, karte]) => Object.entries(karte).filter(([k]) => !k.endsWith("_anna arndt"))));
    expect(kollegen(TEIL_AUS)).toMatch(GEHEIM);
    expect(kollegen(TEIL_AN)).not.toMatch(GEHEIM);
    expect(TEIL_AN["state:conf2"][`${TAG}_anna arndt`]).toEqual(CONF2[`${TAG}_anna arndt`]);   // ses entrées : entières
    expect(TEIL_AN["state:durchfuehrung"][`${TAG}_anna arndt`]).toEqual(DURCH[`${TAG}_anna arndt`]);
  });

  it("① liste « Team melden (Sakra) » : mêmes collègues, même confirmation, même constat", () => {
    const aus = praesenzListe(TEIL_AUS);
    const an = praesenzListe(TEIL_AN);
    expect(aus.map((x) => x.name).sort()).toEqual([BERND.name, DORA.name, EMIL.name]);
    expect(an).toEqual(aus);
  });

  it("② Zeiterfassung « mein Team » : mêmes lignes, même présence, même Durchführung et même lecture seule", () => {
    const aus = zeiterfassungTeam(TEIL_AUS);
    const an = zeiterfassungTeam(TEIL_AN);
    expect(aus.map((r) => r.name)).toEqual([ANNA.name, BERND.name, DORA.name, EMIL.name]);
    expect(an).toEqual(aus);
  });

  it("③ les attendus métier, sur les deux parts : Bernd bestätigt, Emil nicht ; Dora nicht durchgeführt — Krank", () => {
    for (const teil of [TEIL_AUS, TEIL_AN]) {
      const liste = Object.fromEntries(praesenzListe(teil).map((x) => [x.name, x]));
      expect(liste[BERND.name]).toMatchObject({ stand: true, unbestaetigt: false, durch: "durchgefuehrt" });
      expect(liste[EMIL.name]).toMatchObject({ stand: false, unbestaetigt: true, durch: "offen" });
      expect(liste[DORA.name]).toMatchObject({ stand: null, durch: "nicht_durchgefuehrt" });
      const ze = Object.fromEntries(zeiterfassungTeam(teil).map((r) => [r.name, r]));
      expect(ze[DORA.name]).toMatchObject({ durch: "nicht_durchgefuehrt", grundId: "krank", maId: DORA.maId });
      expect(ze[DORA.name].lesen).toMatch(/Krank/);
      expect(ze[BERND.name]).toMatchObject({ durch: "durchgefuehrt", maId: BERND.maId });
    }
  });

  it("le banc a des dents : une part qui perdrait st (conf2) ou grundId (durchfuehrung) changerait l'écran", () => {
    const ohne = (feld) => JSON.parse(JSON.stringify(TEIL_AN), (k, v) => (v && typeof v === "object" && !Array.isArray(v) && feld in v && "ts" in v ? Object.fromEntries(Object.entries(v).filter(([x]) => x !== feld)) : v));
    const ohneSt = { ...TEIL_AN, "state:conf2": ohne("st")["state:conf2"] };
    expect(praesenzListe(ohneSt)).not.toEqual(praesenzListe(TEIL_AUS));
    const ohneGrund = { ...TEIL_AN, "state:durchfuehrung": ohne("grundId")["state:durchfuehrung"] };
    expect(zeiterfassungTeam(ohneGrund)).not.toEqual(zeiterfassungTeam(TEIL_AUS));
  });

  it("la part réduite ne rend pas plus favorable : sans v/snap la porte ne confirme rien de plus (témoin)", () => {
    // témoin : si la projection perdait `v` (l'empreinte), une Schicht modifiée après la confirmation passerait pour
    // confirmée — on vérifie que la part AN garde bien de quoi juger la version (st, ts, v, snap).
    const b = TEIL_AN["state:conf2"][`${TAG}_bernd baum`].schichten["b0:t1:p1"];
    expect(Object.keys(b).sort()).toEqual(["snap", "st", "ts", "v"]);
    const d = TEIL_AN["state:durchfuehrung"][`${TAG}_bernd baum`].schichten["b0:t1:p1"];
    expect(Object.keys(d).sort()).toEqual(["grundId", "maId", "st", "ts"]);
  });
});
