// ============================================================
//  22.08 · DÉFAUT n°333 — « FÜHRERSCHEIN-DATENBANK (5/69) » AU-DESSUS D'UN
//  TABLEAU OÙ UN SEUL DES 69 HOMMES AVAIT UN PERMIS.
//
//  MESURÉ À L'ÉCRAN (production, josan-cockpit.de, chunk `index-Q3qZkP4m.js`,
//  profil 🚐 Fuhrpark, 22.08.2026), écran « Auto ↔ Mitarbeiter » :
//
//    en-tête   : FÜHRERSCHEIN-DATENBANK (5/69)
//    sous-titre: « Der Führerschein JEDES Mitarbeiters wird hier geprüft und
//                  erfasst — ohne gültigen Führerschein keine Fahrzeug-
//                  Übernahme (auch nicht per QR). »
//    tableau   : 69 lignes — 68 × « FÜHRERSCHEIN FEHLT », 1 × « GÜLTIG »
//                (T4-MA-STORNO · P-TEST17-FS-0001 · B · 2028-12-31)
//
//  68 + 1 = 69 : le tableau est cohérent avec lui-même. C'est l'en-tête qui
//  contredit son propre corps. Le magasin `state:fuhrpark.fuehrerscheine`
//  relu depuis les props React de la page portait EXACTEMENT cinq clés :
//
//    22zxqsj       · FT-FS-01          · B · 2029-12-31   ← aucun Mitarbeiter
//    p-saat-alpha  · (aucun numéro)    · B · (aucune date) ← aucun Mitarbeiter
//    p-saat-bravo  · (aucun numéro)    · B · (aucune date) ← aucun Mitarbeiter
//    p-saat-delta  · (aucun numéro)    · B · (aucune date) ← aucun Mitarbeiter
//    74mhuf0       · P-TEST17-FS-0001  · B · 2028-12-31   ← T4-MA-STORNO
//
//  QUATRE clés sur cinq n'appartiennent à personne, et TROIS ne portent aucun
//  numéro — `fuehrerscheinStatus` les rend « fehlt », ce ne sont donc même pas
//  des permis. Le Fuhrpark-Manager qui lit « 5/69 » croit cinq de ses hommes
//  couverts. Il en a UN.
//
//  FAMILLE (ii) — une valeur que personne ne lit. Le fait « cette clé
//  n'appartient à aucun Mitarbeiter » est établi et lu par le tableau UNE
//  LIGNE PLUS BAS (`liste.map` boucle sur `mitarbeiter`, pas sur les clés) ;
//  l'en-tête comptait `Object.keys(fuehrerscheine).length` et n'a jamais
//  regardé la liste dont il affichait pourtant le total au dénominateur.
//  Invariant IDENTITY : le même homme, une seule identité d'un bout à l'autre.
//
//  LES ENTRÉES ORPHELINES NE SONT PAS EFFACÉES — le worker ne détruit pas de
//  données ; elles sont DITES (chip « n Einträge ohne Mitarbeiter »), sinon
//  le correctif remplacerait un mensonge par un silence.
//
//  ATTENDUS : dérivés de ce que l'écran promet (« der Führerschein JEDES
//  Mitarbeiters ») et du relevé DOM ci-dessus, jamais de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { fuehrerscheinBestand } from "../logic.js";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";

const AUJ = new Date("2026-08-22T09:00:00");

// Le magasin RELEVÉ EN PRODUCTION le 22.08, à la clé près.
const MAGASIN_REEL = {
  "22zxqsj":      { nummer: "FT-FS-01",         klasse: "B", gueltigBis: "2029-12-31" },
  "p-saat-alpha": { nummer: null,               klasse: "B", gueltigBis: null },
  "p-saat-bravo": { nummer: null,               klasse: "B", gueltigBis: null },
  "p-saat-delta": { nummer: null,               klasse: "B", gueltigBis: null },
  "74mhuf0":      { nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis: "2028-12-31" },
};
// Les 69 Mitarbeiter : seul `74mhuf0` porte une des cinq clés.
const MA_69 = Array.from({ length: 68 }, (_, i) => ({ id: "ma" + i, name: "Mitarbeiter " + i }))
  .concat([{ id: "74mhuf0", name: "T4-MA-STORNO" }]);

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : le compteur, sur le magasin réel.
// ════════════════════════════════════════════════════════════
describe("n°333 · UNIT — un numérateur et un dénominateur qui parlent du même ensemble", () => {
  it("① LE CAS MESURÉ — cinq clés, soixante-neuf hommes, UN permis", () => {
    const b = fuehrerscheinBestand(MAGASIN_REEL, MA_69, AUJ);
    expect(b.gesamt).toBe(69);
    expect(b.erfasst, "l'écran promet « der Führerschein JEDES Mitarbeiters »").toBe(1);
    expect(b.fehlt, "et le tableau affiche 68 × FÜHRERSCHEIN FEHLT").toBe(68);
    expect(b.erfasst + b.fehlt).toBe(b.gesamt);
    expect(b.fahrbereit).toBe(1);
    expect(b.abgelaufen).toBe(0);
  });

  it("② LES QUATRE ORPHELINES SONT COMPTÉES À PART, ET NOMMÉES", () => {
    const b = fuehrerscheinBestand(MAGASIN_REEL, MA_69, AUJ);
    expect(b.verwaist).toBe(4);
    expect(b.verwaisteIds.sort())
      .toEqual(["22zxqsj", "p-saat-alpha", "p-saat-bravo", "p-saat-delta"]);
    expect(b.verwaisteIds, "un permis valable jusqu'en 2029 sans porteur : dit, pas effacé")
      .toContain("22zxqsj");
  });

  it("③ UNE ENTRÉE SANS NUMÉRO N'EST PAS UN PERMIS", () => {
    const b = fuehrerscheinBestand(
      { m1: { nummer: null, klasse: "B", gueltigBis: null } },
      [{ id: "m1", name: "Sans papier" }], AUJ);
    expect(b.erfasst).toBe(0);
    expect(b.fehlt).toBe(1);
    expect(b.verwaist).toBe(0);
  });

  it("④ LES QUATRE ÉTATS SE COMPTENT SÉPARÉMENT — et le périmé reste ERFASST", () => {
    const b = fuehrerscheinBestand({
      a: { nummer: "A", gueltigBis: "2028-12-31" },   // valide
      c: { nummer: "C", gueltigBis: "2026-09-15" },   // dans 24 jours
      d: { nummer: "D", gueltigBis: "2026-07-31" },   // périmé depuis 22 jours
    }, [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }], AUJ);
    expect(b).toMatchObject({ gesamt: 4, erfasst: 3, fehlt: 1,
      fahrbereit: 2, laeuftAb: 1, abgelaufen: 1, verwaist: 0 });
    expect(b.fahrbereit + b.abgelaufen, "un permis périmé reste un permis au dossier")
      .toBe(b.erfasst);
  });

  it("⑤ magasin vide, liste vide : aucun NaN, aucune division cachée", () => {
    expect(fuehrerscheinBestand(null, null, AUJ))
      .toEqual({ gesamt: 0, erfasst: 0, fehlt: 0, fahrbereit: 0, laeuftAb: 0,
        abgelaufen: 0, verwaist: 0, verwaisteIds: [] });
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : le VRAI dépôt écrit, le compteur relit.
//    amont : fuehrerscheinSetzen → ce que uebersicht() rend
//    aval  : uebersicht()        → ce que l'en-tête affiche
// ════════════════════════════════════════════════════════════
describe("n°333 · KETTE — du dépôt Fuhrpark au chiffre de l'en-tête", () => {
  it("⑥ AMONT — le dépôt écrit sous l'id, et le compteur le retrouve", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("74mhuf0",
      { nummer: "P-TEST17-FS-0001", klasse: "B", gueltigBis: "2028-12-31" });
    const S = await fuhrparkRepository.uebersicht();
    expect(Object.keys(S.fuehrerscheine)).toEqual(["74mhuf0"]);
    const b = fuehrerscheinBestand(S.fuehrerscheine, MA_69, AUJ);
    expect(b.erfasst).toBe(1);
    expect(b.gesamt).toBe(69);
    expect(b.verwaist).toBe(0);
  });

  it("⑦ AVAL — un permis posé sur un id INCONNU ne gonfle plus le numérateur", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("p-saat-alpha", { nummer: null, klasse: "B" });
    await fuhrparkRepository.fuehrerscheinSetzen("22zxqsj",
      { nummer: "FT-FS-01", klasse: "B", gueltigBis: "2029-12-31" });
    const S = await fuhrparkRepository.uebersicht();
    expect(Object.keys(S.fuehrerscheine)).toHaveLength(2);
    const b = fuehrerscheinBestand(S.fuehrerscheine, MA_69, AUJ);
    expect(b.erfasst, "deux clés au magasin, zéro homme couvert").toBe(0);
    expect(b.verwaist).toBe(2);
    expect(b.gesamt).toBe(69);
  });

  it("⑧ AVAL — le chiffre SUIT le geste : +1 homme couvert par saisie réelle", async () => {
    const avant = fuehrerscheinBestand((await fuhrparkRepository.uebersicht()).fuehrerscheine, MA_69, AUJ);
    expect(avant.erfasst).toBe(0);
    await fuhrparkRepository.fuehrerscheinSetzen("ma7",
      { nummer: "P-TEST71-FS-0007", klasse: "B", gueltigBis: "2029-01-31" });
    const apres = fuehrerscheinBestand((await fuhrparkRepository.uebersicht()).fuehrerscheine, MA_69, AUJ);
    expect(apres.erfasst).toBe(avant.erfasst + 1);
    expect(apres.fehlt).toBe(avant.fehlt - 1);
    expect(apres.gesamt, "le dénominateur ne bouge pas : ce sont les mêmes hommes").toBe(69);
  });

  it("⑨ AVAL — un permis qui expire fait basculer fahrbereit vers abgelaufen, pas vers fehlt", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("ma7",
      { nummer: "P-TEST71-FS-0007", klasse: "B", gueltigBis: "2029-01-31" });
    const vert = fuehrerscheinBestand((await fuhrparkRepository.uebersicht()).fuehrerscheine, MA_69, AUJ);
    expect(vert).toMatchObject({ erfasst: 1, fahrbereit: 1, abgelaufen: 0, fehlt: 68 });
    await fuhrparkRepository.fuehrerscheinSetzen("ma7",
      { nummer: "P-TEST71-FS-0007", klasse: "B", gueltigBis: "2026-07-31" });
    const rouge = fuehrerscheinBestand((await fuhrparkRepository.uebersicht()).fuehrerscheine, MA_69, AUJ);
    expect(rouge).toMatchObject({ erfasst: 1, fahrbereit: 0, abgelaufen: 1, fehlt: 68 });
  });
});
