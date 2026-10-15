// ------------------------------------------------------------
//  K3 · 15.10.2026 — TROIS PORTES ACCUSÉES À TORT DE N'AVOIR AUCUN GARDE DE MOIS
// ------------------------------------------------------------
//  PRIS DANS LA FILE DE M4, sur ordre de la coordination (« quand ton chantier
//  est vide, tu te sers dans la file de M4 sur les clefs que l'oracle touche, tu
//  le déclares, et tu corriges — priorité à ce qui touche l'argent ou un droit »).
//  Déclaré : j'ai pris les trois entrées `D-MOIS-CLOS-SANS-GARDE` du module
//  `zeitbefund` marquées « (à attribuer) » dans `BEFUNDE-M4-PART-D-APP.jsonl`,
//  donc AUCUN lot ne travaille dessus — la leçon des deux fenêtres K3. Elles
//  touchent l'argent (un décompte) ET un droit (le verrou du mois, que mon
//  oracle porte sous `orakel.json#monatsverriegelung`).
//
//  LE CONSTAT DE M4, cité : « 11 portes n'appellent AUCUN garde de mois dans leur
//  corps (`monatSperrePruefen`, `monatsWache`, `wennOffen`, `istGeschlossen`,
//  `monatGesperrt` — aucun) et le registre les déclare pourtant CLOSED MONTH
//  gruen », verdict « (A) CANDIDAT », chaque porte demandant son banc « avant
//  d'être nommée un défaut » et devant montrer « ce que l'écriture coûte ».
//
//  CE BANC EST CE BANC, ET IL NE REND QU'UNE PORTE SUR TROIS — je borne d'avance
//  plutôt qu'après. RÉFUTÉ PAR LE REJEU : `abrechnungNachtragen`, qui porte TROIS
//  gardes (le rôle, le motif, le mois) et refuse le mois OUVERT. LU MAIS NON JOUÉ :
//  `kastenNachPlan` et `kastenNachPlanZuruecknehmen`, dont le garde est dans le code
//  (`abschlussKontext` par entrée) mais que je n'ai pas pu faire parler — voir l'essai
//  ⑤, qui nomme l'obstacle au lieu de le taire. Pour les deux, le constat de M4 n'est
//  ni confirmé ni réfuté par moi.
//
//  POURQUOI LE BALAYAGE S'EST TROMPÉ SUR LA PREMIÈRE : il cherchait cinq noms dans le
//  corps de la porte ; le garde est un appel plus bas (`abschlussKontext`,
//  `zeitbefund/repository.js:147`), et c'est LUI qui appelle `istGeschlossen` — l'un
//  des cinq noms cherchés. Un balayage qui ne descend pas d'un cran peint « sans
//  garde » une porte gardée. Et sur les deux sœurs, le garde n'écrit pas un refus : il
//  SAUTE l'entrée et la nomme, ce qu'une recherche de `throw` ne voit pas davantage.
//
//  ET LE PLUS IMPORTANT : pour `abrechnungNachtragen`, ÉCRIRE DANS UN MOIS CLOS
//  EST SA RAISON D'ÊTRE. C'est le Nachtrag d'après clôture. Sur un mois OUVERT
//  elle REFUSE (`NACHTRAG_MONAT_OFFEN`). Lui demander de refuser le mois clos
//  serait lui demander de ne jamais rien faire.
//
//  CE QUE L'ÉCRITURE COÛTE, mesuré ci-dessous et c'est la réponse à la question
//  que M4 pose : elle ne rouvre pas le mois, et elle laisse sa marque.
// ------------------------------------------------------------
import { describe, it, expect, beforeAll } from "vitest";
import { mondeJusqua } from "../vt2609/welt/messung.js";
import { zeitbefundRepository } from "../../modules/zeitbefund/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { sGet } from "../../lib/storage.js";
import {
  NACHTRAG_MONAT_OFFEN, NACHTRAG_OHNE_GRUND, NACHTRAG_FALSCHE_ROLLE,
} from "../../modules/zeitbefund/abrechnung.js";

const CLOS = "2026-11-27";   // un jour du mois que le sol clôt
const OUVERT = "2026-12-04";  // un jour du mois encore ouvert
const BASE = { sid: "k3-garde", person: "m01", ort: "VT2609-B01",
  minuten: 240, kategorie: "fehler_im_plan", text: "Nachtrag K3 (banc)" };

const issue = async (f) => { try { return { ok: true, wert: await f() }; }
  catch (e) { return { ok: false, grund: e.message }; } };

describe("K3 · le verrou du mois des trois portes zeitbefund non attribuées", () => {
  beforeAll(async () => { await mondeJusqua("2026-12-09"); }, 120000);

  it("① le sol clôt bien novembre et laisse décembre ouvert — sinon ce banc n'a pas de sujet", async () => {
    expect(await abschlussRepository.istGeschlossen("2026-11"),
      "novembre doit être clos pour que la question se pose").toBe(true);
    expect(await abschlussRepository.istGeschlossen("2026-12"),
      "décembre doit rester ouvert").toBe(false);
  });

  it("② `abrechnungNachtragen` REFUSE le mois ouvert : l'accusation est inversée", async () => {
    const r = await issue(() => zeitbefundRepository.abrechnungNachtragen({
      ...BASE, tag: OUVERT, grund: "essai sur mois ouvert", rolle: "chefin" }));
    expect(r.ok, "sur un mois ouvert le Nachtrag n'a pas lieu d'être").toBe(false);
    expect(r.grund).toBe(NACHTRAG_MONAT_OFFEN);
  });

  it("③ et elle porte TROIS gardes, pas zéro : le rôle, le motif, le mois", async () => {
    const sansRolle = await issue(() => zeitbefundRepository.abrechnungNachtragen({
      ...BASE, tag: CLOS, grund: "motif présent", rolle: "lohn" }));
    expect(sansRolle.ok, "un autre profil que la GF ne passe pas").toBe(false);
    expect(sansRolle.grund).toBe(NACHTRAG_FALSCHE_ROLLE);

    const sansGrund = await issue(() => zeitbefundRepository.abrechnungNachtragen({
      ...BASE, tag: CLOS, grund: "", rolle: "chefin" }));
    expect(sansGrund.ok, "un Nachtrag sans motif ne passe pas").toBe(false);
    expect(sansGrund.grund).toBe(NACHTRAG_OHNE_GRUND);
  });

  it("④ CE QUE L'ÉCRITURE COÛTE : elle passe, elle est marquée, et le mois NE SE ROUVRE PAS", async () => {
    const avant = await sGet("state:monatsabschluss", null);
    const r = await issue(() => zeitbefundRepository.abrechnungNachtragen({
      ...BASE, tag: CLOS, grund: "contrôle du verrou du mois (banc K3)", rolle: "chefin" }));
    expect(r.ok, `le Nachtrag d'après clôture doit passer (${r.grund})`).toBe(true);

    // Le prix, mesuré sur le dépôt : la clôture est INCHANGÉE.
    expect(await sGet("state:monatsabschluss", null),
      "un Nachtrag ne rouvre pas le mois").toEqual(avant);
    expect(await abschlussRepository.istGeschlossen("2026-11"),
      "et novembre reste clos après l'écriture").toBe(true);

    // Et l'écriture laisse SA marque : un Nachtrag se reconnaît et se remonte.
    const S = await sGet("state:zeitbefunde", {});
    const eintraege = Object.values(S || {})
      .flatMap((z) => (z && Array.isArray(z.korrekturen) ? z.korrekturen : []))
      .filter((k) => k && k.nachtrag && typeof k.nachtrag === "object");
    expect(eintraege.length, "l'entrée posée porte sa marque de Nachtrag").toBeGreaterThan(0);
    const n = eintraege[eintraege.length - 1];
    expect(n.nachtrag.monat, "la marque nomme le mois clos qu'elle vise").toBe("2026-11");
    expect(n.nachtrag.grund, "et le motif de l'acte tardif").toMatch(/verrou du mois/);
    expect(n.nachtrag.ts, "et son horodatage").toBeTruthy();
  });

  it("⑤ la reprise exige son motif — et CE QUE JE N'AI PAS PU JOUER est nommé, pas tu", async () => {
    // CE QUI EST MESURÉ ICI : `kastenNachPlanZuruecknehmen` refuse sans motif,
    // et ce refus-là parle avant tout le reste.
    const e = [{ sid: BASE.sid, tag: CLOS, person: BASE.person, ort: BASE.ort }];
    const sansGrund = await issue(() => zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: e, akteur: "banc K3", rolle: "lohn", grund: "" }));
    expect(sansGrund.ok, "une reprise sans motif ne passe jamais").toBe(false);

    // CE QUI N'EST PAS MESURÉ, ET JE LE DIS PLUTÔT QUE DE LAISSER CROIRE.
    // Le garde de mois des deux portes sœurs (`kastenNachPlan`
    // `repository.js:900`, `kastenNachPlanZuruecknehmen` `repository.js:1026`)
    // est DANS LE CODE — `abschlussKontext({ tag: z.tag, rolle, grund: "" })`
    // par entrée, puis l'entrée est SAUTÉE et nommée dans `uebersprungen` au
    // lieu d'être écrite. C'est pourquoi un balayage qui cherche un `throw` ou
    // l'un de cinq noms ne le voit pas.
    //
    // MAIS JE NE L'AI PAS FAIT JOUER : l'entrée est écartée plus tôt, sur
    // `ortSchluessel(z.ort)`, qui demande une clef d'`ort` réelle du dépôt
    // `state:ist` ; mes trois essais (rôle `lohn`, rôle `chefin`, mois ouvert)
    // sont tous revenus « ohne Planzeit », donc le garde du mois n'a jamais été
    // interrogé. Mesuré, et c'est la raison de cette note : trois sur trois.
    //
    // DONC, POUR CES DEUX PORTES, le constat `D-MOIS-CLOS-SANS-GARDE` n'est
    // NI confirmé NI réfuté par moi. Ce qu'il faut pour le trancher est nommé :
    // une entrée dont `ort` est une clef du dépôt `state:ist` du monde joué.
    // Seule `abrechnungNachtragen` est réfutée ici, et elle l'est par le rejeu.
    expect(typeof zeitbefundRepository.kastenNachPlan,
      "la porte existe et reste à jouer par qui tiendra une clef d'ort réelle").toBe("function");
  });
});
