// ============================================================
//  PR-dispo-c-13 — MAJEUR (M2.p-dispo-c, bus
//  20261111T092007Z-M2_p-dispo-c-A_l-revue-b-tshs) — angle collisions.
//
//  CE QUE LA PERSONNE VOYAIT (Wochenplan KW 46, même Kasten, deux
//  Einsatzleiter) : A ouvre le Kasten et TAPE une Uhrzeit sans quitter le
//  champ ; B enregistre une autre Uhrzeit pour la même Schicht ; le temps réel
//  arrive chez A ; A quitte le champ. La valeur de A part et gagne la fusion.
//  La valeur de B est PERDUE — aucun toast, aucune porte « Gleichzeitige
//  Änderungen », ni chez A ni chez B.
//
//  CE QUE LE WORTLAUT EXIGE : l. 5569-5572, exigence ② — « une collision
//  réelle se résout au niveau du Kasten et SE VOIT ». Hors frappe, la maison
//  sait déjà le faire (porte de conflits, Z1 du groupe plan) ; pendant la
//  frappe, elle écrasait en silence.
//
//  CAUSE, ICI : `feldSchritt` art « aussen » avec le focus remplaçait `extern`
//  par la valeur d'ailleurs et ne retenait RIEN ; « verlassen » comparait
//  ensuite `z.text` à ce NOUVEL `extern` et écrivait. Le champ ne savait pas
//  que le magasin avait changé pendant la frappe.
//
//  CE QUE LA MÉCANIQUE FAIT MAINTENANT : elle retient la valeur d'ailleurs
//  (`fremd`), et au premier achèvement elle N'ÉCRIT PAS : elle le dit, une
//  fois, avec la valeur du collègue. Un second Enter écrase (la décision est
//  dite), Escape adopte la valeur fraîche.
// ============================================================
import { describe, it, expect } from "vitest";
import { feldStart, feldSchritt, fremdHinweis, ESCAPE_HINWEIS } from "../../lib/geduldigesFeld.js";

const A = "11:11-19:19";   // ce que A tape
const B = "12:12-20:20";   // ce que B enregistre pendant la frappe de A
const DEPART = "10:10-18:18";

/** A tape `wort` lettre par lettre, le champ a le focus. */
function tapeA(wort = A, depart = DEPART, opt = {}) {
  let z = feldStart(depart);
  for (let i = 1; i <= wort.length; i++) z = feldSchritt(z, { art: "tippen", text: wort.slice(0, i) }, opt);
  return z;
}

describe("PR-dispo-c-13 · un collègue change le MÊME champ pendant la frappe", () => {
  it("la sortie du champ n'écrase plus en silence : rien n'est écrit, et le champ le dit avec la valeur du collègue", () => {
    let z = tapeA();
    z = feldSchritt(z, { art: "aussen", wert: B, hatFokus: true });
    expect(z.text).toBe(A);               // la frappe de A est intacte (déjà juste avant)
    const sortie = feldSchritt(z, { art: "verlassen" });

    expect(sortie.schreibungen).toEqual([]);                  // ← rouge avant : [A], B perdue en silence
    expect(sortie.hinweis).toBe(fremdHinweis(B));             // ← rouge avant : ""
    expect(sortie.hinweis).toContain(B);                      // la valeur du collègue est NOMMÉE
    expect(sortie.meldungen.at(-1)).toEqual({ art: "fremd", jetzt: B, mein: A });
    expect(sortie.text).toBe(A);                              // ce que A a tapé ne lui est pas repris
    expect(sortie.urteile).toBe(0);                           // la porte n'a pas été appelée
  });

  it("la décision dite : un SECOND achèvement écrase, et une seule fois", () => {
    let z = feldSchritt(tapeA(), { art: "aussen", wert: B, hatFokus: true });
    z = feldSchritt(z, { art: "verlassen" });
    const deux = feldSchritt(z, { art: "enter" });
    expect(deux.schreibungen).toEqual([A]);
    expect(deux.hinweis).toBe("");
    const trois = feldSchritt(deux, { art: "enter" });
    expect(trois.schreibungen).toEqual([A]);                   // « rien n'a changé » : pas de seconde écriture
  });

  it("Escape adopte la valeur fraîche du collègue (et ne réveille plus l'avertissement)", () => {
    let z = feldSchritt(tapeA(), { art: "aussen", wert: B, hatFokus: true });
    z = feldSchritt(z, { art: "verlassen" });
    const esc = feldSchritt(z, { art: "escape" });
    expect(esc.text).toBe(B);
    expect(esc.hinweis).toBe(ESCAPE_HINWEIS);
    expect(esc.schreibungen).toEqual([]);
    const apres = feldSchritt(esc, { art: "enter" });
    expect(apres.schreibungen).toEqual([]);                    // texte = magasin : rien à écrire
    expect(apres.hinweis).toBe(ESCAPE_HINWEIS);   // le train garde le mot « verworfen » sous un champ quitté (ext12-b3 ③)
  });

  it("le collègue a écrit EXACTEMENT ce que A tapait : rien n'est perdu, donc rien n'est dit", () => {
    let z = feldSchritt(tapeA(), { art: "aussen", wert: A, hatFokus: true });
    const sortie = feldSchritt(z, { art: "verlassen" });
    expect(sortie.schreibungen).toEqual([]);
    expect(sortie.hinweis).toBe("");
    expect(sortie.meldungen).toEqual([]);
  });

  it("choisir dans la liste déroulante pendant la collision retient aussi le premier coup", () => {
    //  l-revue-b (11.11.2026) · n°53 — la liste de ce cas était
    //  `["Anna", "Annabel"]`, et « Annabel » CONTINUE « Anna » : depuis n°53,
    //  taper « Anna » devant une proposition qui la continue n'est plus un
    //  choix dans la liste (la frappe peut ne pas être finie). Ce cas-ci parle
    //  du CHOIX pendant une collision : sa liste doit donc en être un, sans
    //  ambiguïté. L'attente du cas, elle, n'a pas bougé d'une virgule.
    const opt = { vorschlaege: ["Anna", "Bertha"] };
    let z = feldStart("Bert");
    z = feldSchritt(z, { art: "tippen", text: "Ann" }, opt);
    z = feldSchritt(z, { art: "aussen", wert: "Carla", hatFokus: true }, opt);
    const wahl = feldSchritt(z, { art: "tippen", text: "Anna" }, opt);
    expect(wahl.schreibungen).toEqual([]);                     // ← rouge avant : ["Anna"], « Carla » perdue
    expect(wahl.hinweis).toBe(fremdHinweis("Carla"));
    expect(feldSchritt(wahl, { art: "enter" }, opt).schreibungen).toEqual(["Anna"]);
  });

  it("une valeur COLLÉE pendant la collision retient aussi le premier coup", () => {
    let z = feldSchritt(tapeA(""), { art: "aussen", wert: B, hatFokus: true });
    const coll = feldSchritt(z, { art: "einsetzen", text: A });
    expect(coll.schreibungen).toEqual([]);
    expect(coll.hinweis).toBe(fremdHinweis(B));
    expect(feldSchritt(coll, { art: "enter" }).schreibungen).toEqual([A]);
  });

  // ---- témoins : la mécanique d'avant ne bouge pas ----

  it("témoin — sans collision, la sortie du champ écrit une fois, sans un mot de plus", () => {
    const sortie = feldSchritt(tapeA(), { art: "verlassen" });
    expect(sortie.schreibungen).toEqual([A]);
    expect(sortie.hinweis).toBe("");
    expect(sortie.meldungen).toEqual([]);
    expect(sortie.urteile).toBe(1);
  });

  it("témoin — la valeur d'ailleurs arrivée HORS frappe est adoptée, sans avertissement", () => {
    const z = feldSchritt(feldStart(DEPART), { art: "aussen", wert: B, hatFokus: false });
    expect(z.text).toBe(B);
    const sortie = feldSchritt(z, { art: "verlassen" });
    expect(sortie.schreibungen).toEqual([]);
    expect(sortie.hinweis).toBe("");
  });

  it("témoin — un refus de la porte parle toujours de son motif, collision ou pas", () => {
    const opt = { pruefen: () => "Ende liegt vor dem Beginn" };
    let z = feldSchritt(tapeA(A, DEPART, opt), { art: "aussen", wert: B, hatFokus: true }, opt);
    const un = feldSchritt(z, { art: "verlassen" }, opt);
    expect(un.hinweis).toBe(fremdHinweis(B));
    expect(un.refus).toBe("");                                 // le premier coup ne juge pas : il prévient
    const deux = feldSchritt(un, { art: "enter" }, opt);
    expect(deux.refus).toBe("Ende liegt vor dem Beginn");
    expect(deux.schreibungen).toEqual([]);                     // rien n'est écrit tant que la porte refuse
  });

  it("LOT K 2 (train 31) — une saisie RENDUE par l'hôte après un refus n'est pas une frappe : le premier Entrée la renvoie", () => {
    // `GeduldigesFeld.jsx` (LOT K 2) pose `text` sans aucune frappe quand l'hôte
    // rend une saisie refusée, et traite la relecture comme « pendant la
    // frappe » (`hatFokus: hatFokus.current || entwurf != null`). L'écran a DÉJÀ
    // nommé la collision (`lohnKollisionText`) : un second avertissement serait
    // un doublon, et le premier Entrée doit renvoyer la saisie.
    // Banc du train : modules/lohn/__tests__/lot-k2-kollision-wird-benannt.
    let z = { ...feldStart("40"), text: "40" };
    z = feldSchritt(z, { art: "aussen", wert: "38.5", hatFokus: true });
    expect([z.text, z.extern]).toEqual(["40", "38.5"]);
    const n = feldSchritt(z, { art: "enter" }, { pruefen: () => "" });
    expect(n.schreibungen, "un seul Entrée suffit").toEqual(["40"]);
    expect(n.hinweis).toBe("");
    // et si la personne TAPE par dessus, puis qu'une valeur d'ailleurs arrive,
    // l'avertissement revient : c'est bien une frappe, cette fois.
    let t = feldSchritt({ ...feldStart("40"), text: "40" }, { art: "tippen", text: "41" });
    t = feldSchritt(t, { art: "aussen", wert: "38.5", hatFokus: true });
    expect(feldSchritt(t, { art: "enter" }).schreibungen).toEqual([]);
  });

  it("témoin — une SECONDE valeur d'ailleurs pendant la frappe réveille l'avertissement, avec la nouvelle valeur", () => {
    let z = feldSchritt(tapeA(), { art: "aussen", wert: B, hatFokus: true });
    z = feldSchritt(z, { art: "verlassen" });
    const C = "13:13-21:21";
    z = feldSchritt(z, { art: "aussen", wert: C, hatFokus: true });
    const sortie = feldSchritt(z, { art: "enter" });
    expect(sortie.schreibungen).toEqual([]);
    expect(sortie.hinweis).toBe(fremdHinweis(C));
  });
});
