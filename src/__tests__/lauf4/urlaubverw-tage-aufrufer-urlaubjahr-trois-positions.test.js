// ============================================================
//  NACHLAUF FEHLER 53 · LA SŒUR DE LA PORTE DU COMPTE DE CONGÉS RECEVAIT
//  AUSSI UN OBJET — ET ELLE, ELLE NE LÈVE PAS (31.10.2026).
//
//  FEHLER 53 a rendu ses trois positions à `urlaubSpeichern`. Sa sœur sur le
//  MÊME domaine ne les avait pas davantage :
//  `verwaltungRepository.urlaubJahrUebernehmen(maId, jahr, akteur)` — trois
//  positions (src/modules/verwaltung/repository.js:2144, exposée l.3532) ; la
//  carte `je` de repository.js:3608 la route sur `urlaubkonto` À CÔTÉ de
//  `urlaubSpeichern`, du même mot de l'Inhaber (QCM B7 b, 30.10.2026).
//
//  LE CORPUS, ET IL EXPLIQUE POURQUOI ÇA N'AVAIT PAS SAUTÉ AUX YEUX : sept
//  gestes appellent cette porte ; SIX nomment `maId` (« m03 ») et passent donc
//  par la signature — mesuré, `modus: "signature"`, sur 2026-11-26 z570/z572/
//  z573/z894/z928, 2026-11-27 z509 et 2026-12-04 z446. Le SEPTIÈME,
//  2027-01-04|verwaltung|urlaub-jahreswechsel|M01#regression, nomme son homme
//  « mitarbeiter » (« M01 »), comme l'écran le montre, et ne nomme pas
//  d'acteur : `argumenteNachSignatur` exige que CHAQUE nom de paramètre se
//  remplisse, `maId` manquait, et le repli « objet » prenait la main.
//
//  CE QUI REND CE DÉFAUT PIRE QUE CELUI DE SA SŒUR : `urlaubSpeichern` LEVAIT
//  (« Cannot read properties of undefined (reading 'jahr') »), et un jet se
//  voit. Celle-ci ne jette rien. Sa garde `if (!maId) throw` (l.2145) ne mord
//  pas, parce qu'un OBJET est vrai ; l'objet sert ensuite de clef dans
//  `(S.urlaubKonto || {})[maId]` (l.2148), ne trouve rien, et l.2149 rend
//  posément `{ uebernommen: 0, konto: null }`. Le banc a donc inscrit
//  « ergebnis: ok » pour une porte qui N'A RIEN FAIT — mesuré sur la ligne de
//  preuve du 04.01.2027 (`aufruf.modus: "objet"`, `rueckgabe:
//  { uebernommen: 0, konto: null }`, `art: "ok"`). Un silence qui passe pour
//  un succès est plus coûteux qu'un jet : rien dans le relevé ne le distingue
//  d'un vrai passage d'année.
//
//  CE BANC EST ROUGE SUR `f23fd4db9` ET VERT SUR LE CORRECTIF. Il mesure
//  quatre faits séparément : le SILENCE de la porte mal appelée (le témoin qui
//  reste vrai après le correctif, puisqu'il parle de la porte et non de
//  l'outil), la FORME de l'appel, son EFFET par la vraie porte, et le fait
//  qu'un homme que le monde ne porte pas rende un « monde » nommé sans qu'un
//  compte s'écrive sous une clef inventée. Il vérifie enfin que les SIX gestes
//  qui nomment `maId` continuent de passer : un adaptateur qui les casserait
//  paierait ce correctif plus cher qu'il ne vaut.
//
//  RIEN N'EST TOUCHÉ DU PRODUIT NI DU DROIT : pas de liste de droits, pas de
//  migration, pas de module. Le défaut est dans la table des appelants du
//  banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltJ0 } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen, zustandNehmen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { argumenteBauen } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { akteurVonDrole, alsSitzung } from "../../../scripts/v10/lauf4/banc/akteure.mjs";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";

const TOR = "verwaltungRepository.urlaubJahrUebernehmen";
const MA = "m01";
const ZIEL = 2027;
// Un compte resté sur 2026 dont la poche porte DÉJÀ des jours de 2027 : c'est
// exactement ce que `jahresUebergang` (logic.js:1309) demande pour reporter
// quelque chose — sans poche pour l'année visée, la porte ne touche à rien,
// et un `uebernommen: 0` ne distinguerait plus le bon appel du mauvais.
const KONTO_2026 = Object.freeze({ jahr: 2026, anspruch: 30, genommen: 4, uebertrag: 1,
  genommenJahre: Object.freeze({ 2027: 9 }) });
// La forme EXACTE du geste du 04.01.2027 : l'homme sous « mitarbeiter », et
// aucun acteur nommé.
const eingabeDuGeste = (homme) => ({ mitarbeiter: homme, jahr: ZIEL });

let ctx = null; let akteur = null; let J0 = null;

/** Repose le monde du banc, puis sème le compte 2026 de MA dans le magasin. */
async function monde() {
  await zustandSetzen(J0);
  const z = await zustandNehmen();
  const S = { ...(z.mem[VERWALTUNG_KEY] || {}) };
  S.urlaubKonto = { ...(S.urlaubKonto || {}), [MA]: { ...KONTO_2026 } };
  z.mem[VERWALTUNG_KEY] = S;
  await zustandSetzen(z);
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2027, 0, 4, 9, 0), toFake: ["Date"] });
  J0 = await weltJ0();
  // Le geste est joué par la Verwaltung, comme sur la ligne du 04.01.
  akteur = akteurVonDrole("verwaltung");
  ctx = { akteur, tag: "2027-01-04", geste: { id: "banc-nachlauf-f53", eingabe: null }, tor: null };
}, 300000);
afterAll(() => vi.useRealTimers());

describe("Nachlauf FEHLER 53 · la porte mal appelée ne lève pas, elle SE TAIT", () => {
  // CE TÉMOIN RESTE VRAI APRÈS LE CORRECTIF : il parle de la porte, pas de la
  // table des appelants. C'est lui qui explique pourquoi le registre portait
  // « ok » et pourquoi aucune colonne ne l'a jamais signalé.
  it("l'objet du geste en premier argument : aucun jet, et « uebernommen: 0, konto: null »", async () => {
    await monde();
    const e = eingabeDuGeste("M01");
    // L'appel tel que le repli « objet » le formait : UN objet, rien d'autre.
    const r = await alsSitzung(akteur, () => verwaltungRepository.urlaubJahrUebernehmen(e));
    expect(r).toEqual({ uebernommen: 0, konto: null });
    // Et le compte de 2026 n'a pas bougé d'un jour : le passage n'a pas eu lieu.
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[MA].jahr).toBe(2026);
    expect(u.urlaubKonto[MA].genommen).toBe(KONTO_2026.genommen);
  });
});

describe("Nachlauf FEHLER 53 · l'appel de urlaubJahrUebernehmen", () => {
  it("un homme que le monde porte : trois positions, l'homme résolu en son id", async () => {
    await monde();
    const e = eingabeDuGeste("M01");
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    expect(built.monde ?? null).toBe(null);
    expect(built.unspielbar ?? null).toBe(null);
    // LE CŒUR DU ROUGE : avant, `modus` valait « objet » et `args` une case.
    expect(built.modus).toBe("adaptateur");
    expect(built.args).toHaveLength(3);
    expect(built.args[0]).toBe(MA);
    expect(built.args[1]).toBe(ZIEL);
    expect(built.args[2]).toBe(akteur.name);
  });

  it("et la vraie porte, appelée avec ces positions, REPORTE vraiment les jours", async () => {
    await monde();
    const e = eingabeDuGeste("M01");
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    const r = await alsSitzung(akteur, () => verwaltungRepository.urlaubJahrUebernehmen(...built.args));
    // Avant : { uebernommen: 0, konto: null } — le silence.
    expect(r.uebernommen).toBe(9);
    expect(r.konto).toBeTruthy();
    expect(r.konto.jahr).toBe(ZIEL);
    // L'année qui s'ouvre ne porte QUE ses jours, et 2026 range les siens dans
    // sa poche : rien ne disparaît (logic.js:1320-1324).
    expect(r.konto.genommen).toBe(9);
    expect(+r.konto.genommenJahre[String(2026)] || 0).toBe(KONTO_2026.genommen);
    expect(+r.konto.genommenJahre[String(ZIEL)] || 0).toBe(0);
    // Et le magasin le porte, pas seulement la valeur rendue.
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[MA].jahr).toBe(ZIEL);
    expect(u.urlaubKonto[MA].genommen).toBe(9);
  });

  it("un homme que le monde NE porte pas : un « monde » nommé, et aucun compte écrit", async () => {
    await monde();
    // 31.10.2026 · K1-TRAIN-5 (r363.5) — l'exemple change, pas la clause, comme K1-M16-BAU l'a fait
    //  pour la sœur f53 (5d8bf1037) : « Nadia Schäfer » est un homme du monde depuis M16 (fb2c97120).
    const e = eingabeDuGeste("Niemand Unbekannt (M99)");
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    expect(String(built.monde || "")).toMatch(/aucun Mitarbeiter « Niemand Unbekannt \(M99\) » dans le monde/);
    expect(built.args ?? null).toBe(null);
    // Rien sous une clef inventée : ni le nom, ni « m99 ».
    const u = await verwaltungRepository.uebersicht();
    expect(Object.keys(u.urlaubKonto || {})).not.toContain("Niemand Unbekannt (M99)");
    expect(Object.keys(u.urlaubKonto || {})).not.toContain("m99");
  });

  // LES SIX AUTRES GESTES NE DOIVENT RIEN PERDRE, et c'est la question la plus
  // sérieuse que pose ce correctif : l'adaptateur passe AVANT la lecture de
  // signature, donc les six qui passaient par elle passeront désormais par lui.
  //
  // CE QUI DOIT ÊTRE ÉGAL, ce n'est pas le CHEMIN mais les TROIS POSITIONS.
  // Par la signature, elles valaient [eingabe.maId, eingabe.jahr,
  // SITZUNGSFELD.akteur(ctx)] — et `akteur` est un champ de SESSION
  // (aufrufer.mjs:871 : `akteur: (ctx) => ctx.akteur.name`), donc le nom que
  // le geste écrit lui-même (« Petra Sommer ») n'a JAMAIS été celui qui part
  // à la porte. Par l'adaptateur elles valent [personVon(maId).id, +jahr,
  // ctx.akteur.name] : les mêmes, tant que `personVon("m03")` rend « m03 ».
  // C'est cela que mesure cette clause.
  //
  // (Ce banc ne peut PAS mesurer le chemin lui-même : son `ctx.tor` est nul,
  // donc `namenAusDeklaration` n'a pas de fichier à lire et la signature
  // décline ici même pour la forme qui passe en vrai. La preuve du chemin est
  // ailleurs, et elle est committée : `modus: "signature"` sur les lignes
  // 2026-11-26 z570/z572/z573/z894/z928, 2026-11-27 z509 et 2026-12-04 z446.
  // La contre-épreuve JOUÉE du 26.11 est au rapport.)
  it("la forme des six gestes qui nomment maId rend les MÊMES trois positions", async () => {
    await monde();
    const e = { maId: MA, jahr: ZIEL, akteur: "Petra Sommer",
      basis: { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:verwaltung" } } };
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    expect(built.monde ?? null).toBe(null);
    expect(built.unspielbar ?? null).toBe(null);
    // Les trois positions, à l'identique de ce que rendait la signature.
    expect(built.args).toEqual([MA, ZIEL, akteur.name]);
    // Et le nom que le geste écrit n'est PAS celui qui part : il ne l'a jamais été.
    expect(built.args[2]).not.toBe("Petra Sommer");
  });
});
