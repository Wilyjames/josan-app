// ============================================================
//  S11 (scenarios terrain, 05.09.2026) — LES DEUX PORTES DU FUHRPARK
//  QUI NE DISAIENT RIEN.
//
//  CE QUE L'OEIL A MESURE le 04→05.09 (verdikt ROUGE) : « Vehicule
//  H-JS 412 absent de la flotte ; 2 tentatives de semis via le
//  formulaire d'ajout n'ont pas persiste ». Le mesureur a lu l'ABSENCE
//  du vehicule — jamais un motif. Le banc voisin
//  (`kraftstoff/__tests__/agenten-szenario-s11-tankbeleg-lohnart-2000`)
//  prouve que la PORTE, elle, tient : `speichern` persiste et se relit.
//  Ce qui manquait n'etait donc pas l'ecriture — c'etait LA PAROLE.
//
//  ① LE REFUS QUI S'EFFACE. `fahrzeugFehler` (logic.js) nomme quatre
//     refus, traduits dans les six langues. Le formulaire les envoyait
//     tous dans un TOAST — un mot qui s'efface — et rien ne restait a
//     l'ecran. Celui qui semait deux fois le meme Kennzeichen voyait
//     donc, deux fois, exactement rien. Doctrine n°83 : ce qui refuse
//     une saisie parait a l'endroit meme ou on l'a saisie.
//
//  ② LA PORTE MUREE. `useFuhrpark().protokollWiderrufen` passait par
//     `aktion`, un emballage a UN SEUL argument. L'ecran appelle
//     `fp.protokollWiderrufen(p.id, a.text, akteur, { rolle, schreibRechte })`
//     et la porte recevait `grund`, `wer` et `rolle` a `undefined` : sa
//     PREMIERE garde refusait le Fuhrpark-Manager en lui disant qu'il
//     n'est pas le Fuhrpark. Le retrait d'un PV signe — la « DIGNITE »
//     du 04.09, dont le banc voisin `agenten-bauB-das-protokoll-widerruft-sich`
//     prouve la porte — n'a JAMAIS pu s'exercer depuis un ecran.
//     Ce banc rejoue l'emballage fautif, lit le mensonge, puis prouve
//     la forme neuve.
//
//  Le depot n'a pas de jsdom : ① se prouve sur la SOURCE, bornee a la
//  bande du composant (comme S58/S77) ; ② se joue sur la VRAIE porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const MOD = path.dirname(fileURLToPath(import.meta.url));
const BEREICH = fs.readFileSync(
  path.resolve(MOD, "..", "components", "FuhrparkBereich.jsx"), "utf8");
const HOOKS = fs.readFileSync(path.resolve(MOD, "..", "hooks.js"), "utf8");

/** La bande du composant `FahrzeugFormular` — du nom de la fonction au
 *  suivant. On ne juge QUE ce formulaire, jamais les voisins. */
function bandeFormular() {
  const i = BEREICH.indexOf("function FahrzeugFormular(");
  expect(i, "le composant FahrzeugFormular a disparu").toBeGreaterThan(-1);
  const j = BEREICH.indexOf("\nfunction ", i + 10);
  return BEREICH.slice(i, j > i ? j : BEREICH.length);
}

const MANAGER = "P-KETTE-S11-FUHRPARK";
const RECHT = { rolle: "fuhrpark" };
const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: MANAGER, rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: "fz-s11", kennzeichen: "H-JS 412", name: "VW Caddy", typ: "auto",
      tuevBis: "2026-11-30", status: "verfuegbar", mitarbeiterId: "p-kette-alt" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: { "p-kette-piotr": { nummer: "B-1", gueltigBis: IN_TAGEN(300), klassen: "B" } },
    protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
});

// ------------------------------------------------------------
//  ① LE REFUS S'ECRIT AU FORMULAIRE, ET IL Y RESTE
// ------------------------------------------------------------
describe("S11 · ① le formulaire du vehicule NOMME ce qu'il refuse", () => {
  it("le composant tient un motif de refus, et ce n'est plus seulement un toast", () => {
    const b = bandeFormular();
    expect(b, "aucun etat ne garde le motif du refus").toMatch(/useState\(""\)/);
    expect(b, "le motif ne s'affiche nulle part").toMatch(/hint rot/);
    // Le motif AFFICHE est celui que la porte a rendu, jamais une phrase inventee.
    expect(b, "le message de la porte n'atteint pas l'ecran").toMatch(/setFehler\(/);
    // BUGS-947 S136-2 (16.10.2026) — LA FORME A CHANGE, L INTENTION EST
    // RENFORCEE. Cette clause visait `toast(tt(e.message), "err")` au mot.
    // Or `tt(undefined)` rend undefined : un rejet portant une chaine nue
    // donnait un toast VIDE, et `e.message` sur un rejet `null` jetait DANS
    // le catch, laissant `busy` accroche — le formulaire se figeait sans un
    // mot, ce que cette clause-la est precisement ecrite pour interdire. Le
    // toast lit donc le motif de la MEME maniere gardee que `setFehler` juste
    // au-dessus. La clause continue d exiger qu un toast d erreur parte, ET
    // qu il porte le motif de la porte — elle exige en plus, maintenant, que
    // ce motif soit lu sans jamais jeter.
    expect(b, "le toast reste — il alerte, il ne remplace pas l'ecrit")
      .toMatch(/toast && toast\(tt\(e && e\.message \? e\.message : "Fahrzeug nicht gespeichert"\), "err"\)/);
    expect(b, "le toast ne doit pas crier dans le vide sur un rejet sans message")
      .not.toMatch(/toast\(tt\(e\.message\), "err"\)/);
  });

  it("un refus NE FERME PAS le formulaire — la saisie ne se retape pas", () => {
    const b = bandeFormular();
    const i = b.indexOf("catch (e)");
    expect(i, "le formulaire ne rattrape plus le refus").toBeGreaterThan(-1);
    const j = b.indexOf("setBusy(false)", i);
    const fang = b.slice(i, j > i ? j : b.length);
    expect(fang, "un refus refermait le formulaire et effacait huit champs")
      .not.toMatch(/schliessen\(\)/);
  });

  it("editer un champ efface le motif — il ne survit pas a la correction", () => {
    const b = bandeFormular();
    const i = b.indexOf("const patch =");
    const patch = b.slice(i, b.indexOf("\n", b.indexOf(";", i)));
    expect(patch, "le motif restait affiche apres correction").toMatch(/setFehler\(""\)/);
  });

  it("les quatre refus de la porte sont deja traduits — rien de neuf a traduire", async () => {
    // Le seul mot que l'ecran ajoute est un repli ; les motifs, eux, viennent
    // de `fahrzeugFehler` et existent dans i18n depuis longtemps.
    await expect(fuhrparkRepository.speichern({ kennzeichen: "  ", typ: "auto" }))
      .rejects.toThrow(/Kennzeichen ist Pflicht/);
    await expect(fuhrparkRepository.speichern({ kennzeichen: "h-js 412", typ: "auto" }))
      .rejects.toThrow(/Kennzeichen bereits vergeben/);
    await expect(fuhrparkRepository.speichern({ kennzeichen: "H-JS 999", typ: "auto", verbrauch: 0 }))
      .rejects.toThrow(/Verbrauch muss größer 0 sein/);
    await expect(fuhrparkRepository.speichern({ kennzeichen: "H-JS 999", typ: "auto", status: "quatsch" }))
      .rejects.toThrow(/Unbekannter Status/);
  });
});

// ------------------------------------------------------------
//  ② LA PORTE MUREE : protokollWiderrufen
// ------------------------------------------------------------
describe("S11 · ② le retrait d'un PV signe atteint enfin sa porte", () => {
  /** Un PV d'Uebernahme signe : la voiture passe a Piotr. */
  const uebernahme = () => fuhrparkRepository.protokollAnlegen({
    fahrzeugId: "fz-s11", art: "uebernahme", maId: "p-kette-piotr",
    maName: "P-KETTE Piotr Kowal", km: 42000, tank: "voll", zustand: "gut",
    bedingungen: "Schäden/Strafen", bedingungenOk: true, schaedenUebernahme: true,
    unterschriftId: "file:sig-s11", wer: MANAGER, rolle: "fuhrpark" });

  it("L'EMBALLAGE D'AVANT, rejoue : la porte accuse le Fuhrpark de n'etre pas le Fuhrpark",
    async () => {
      const p = await uebernahme();
      // `aktion` de hooks.js, mot pour mot : un seul argument passe.
      const aktion = (fn) => async (args) => fn(args);
      const alt = aktion((id, grund, wer, opt) =>
        fuhrparkRepository.protokollWiderrufen(id, grund, wer, opt));
      await expect(alt(p.id, "Falsches Fahrzeug gescannt", MANAGER, RECHT))
        .rejects.toThrow(/Nur der Fuhrpark/);
      const u = await fuhrparkRepository.uebersicht();
      expect(u.protokolle.find((x) => x.id === p.id).widerrufen,
        "le PV est reste pose, et l'ecran ne pouvait rien y faire").toBeFalsy();
    });

  it("LA FORME NEUVE : les quatre arguments arrivent, le PV se revoque", async () => {
    const p = await uebernahme();
    // La forme exacte que `useFuhrpark` expose desormais.
    const neu = async (id, grund, wer, opt) =>
      fuhrparkRepository.protokollWiderrufen(id, grund, wer, opt);
    const w = await neu(p.id, "Falsches Fahrzeug gescannt", MANAGER, RECHT);
    expect(w.widerrufen).toBe(true);
    expect(w.widerrufGrund).toMatch(/Falsches Fahrzeug/);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((f) => f.id === "fz-s11").mitarbeiterId,
      "la voiture doit retourner dans la main d'avant").toBe("p-kette-alt");
  });

  it("le hook ne re-emballe plus ce geste dans `aktion` — la regression est fermee", () => {
    // On lit la DECLARATION, jamais le commentaire qui la precede (il cite
    // le point d'appel, et l'ancre y tomberait la premiere).
    const i = HOOKS.indexOf("protokollWiderrufen:");
    expect(i, "le geste a disparu du hook").toBeGreaterThan(-1);
    const bande = koerperAb(HOOKS, i);
    expect(bande, "`aktion` ne porte QU'UN argument — il ne doit plus toucher ce geste")
      .not.toMatch(/protokollWiderrufen:\s*aktion\(/);
    expect(bande, "les quatre arguments doivent voyager ensemble")
      .toMatch(/protokollWiderrufen\(id,\s*grund,\s*wer,\s*opt\)/);
    expect(bande, "la liste doit se rafraichir apres le retrait").toMatch(/refresh\(\)/);
  });
});
