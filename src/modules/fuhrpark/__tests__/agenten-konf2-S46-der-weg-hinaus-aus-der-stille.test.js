// ============================================================
//  S46 / KONF2 — DER WEG HINAUS AUS DER STILLE.
//
//  CE QUI L'A FAIT NAÎTRE — la confirmation KONF2 du 05.09.2026 (voie5,
//  passage de 22 h), docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05-KONF2/
//  S46.confirm.json. Verdikt ROUGE, une seule ligne rouge, citée verbatim :
//
//    was      : « KONF2 repariert[1] — l'écran doit dire qu'il envoie puis,
//               passé 6 s, nommer le silence »
//    wo       : « FUHRPARK > Fahrzeugliste, .fp-form-warte / .fp-form-stumm »
//    gelesen  : « Non observé : écriture répondue en moins d'une seconde ce
//               passage, et FuhrparkBereich.jsx modifié 21h35 (après le build
//               19h22-19h23) — code non présent dans le JS servi. »
//    ecran_manquant : false
//
//  DEUX CAUSES DANS CE MOTIF, ET ELLES N'ONT PAS LE MÊME SORT.
//
//   (a) LE BUILD. Elle est ÉTEINTE, et par un fait, pas par un avis : le
//       build servi a été refait le 06.09 à 00 h 53 min 34 s, et
//       `dist/assets/index-CqiopilJ.js` — celui que `dist/index.html`
//       référence — PORTE `fp-form-warte` ET `fp-form-stumm`. Zéro fichier
//       .js/.jsx de src/ n'est plus récent que ce build. Le mesureur a mesuré
//       juste, sur un build qui n'existe plus.
//
//   (b) L'OCCASION. Elle reste, ENTIÈRE, et c'est un défaut d'INSTRUMENT, pas
//       de maison : `.fp-form-warte` ne vit que pendant l'envoi (une écriture
//       saine revient sous la seconde, la sonde lit toutes les 500 ms), et
//       `.fp-form-stumm` ne paraît qu'après 6 s de promesse pendante — aucune
//       écriture saine ne se tait 6 s. La sonde ATTENDAIT un silence qu'elle
//       EMPÊCHAIT. Un instrument crée son occasion ; il ne l'espère pas.
//       Corrigé DANS la sonde (bloc ③) : l'écriture d'état est TENUE au
//       réseau — ni `continue()`, ni `abort()` — le temps que les deux phrases
//       paraissent, puis relâchée pour que le véhicule existe pour de vrai.
//
//  ET UN TROISIÈME FAIT, TROUVÉ EN REPRENANT LE ROUGE — celui qui vaut le
//  code de ce banc. La phrase du silence promet « Deine Eingabe bleibt
//  stehen — nichts ist verloren », et l'écran la CONTREDISAIT dans la même
//  carte : les DEUX boutons portaient `disabled={busy}`, « Abbrechen »
//  compris. Or une écriture qui ne revient jamais laisse `busy` vrai POUR
//  TOUJOURS — `lib/storage.js#sSet` attend `window.storage.set` sans aucune
//  échéance (bloc ①, mesuré ici, pas supposé). L'homme lisait donc « ta
//  saisie reste » devant deux boutons morts, et sa seule issue était de
//  recharger la page : le seul geste qui, LUI, perd vraiment la saisie.
//  La promesse était juste ; la porte de sortie manquait. Elle est posée.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ECRAN = readFileSync(
  join(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
const iForm = ECRAN.indexOf("function FahrzeugFormular");
const iTab = ECRAN.indexOf("function FahrzeuglisteTab");
const BLOC_FORM = ECRAN.slice(iForm, iTab);

const SONDE = readFileSync(
  join(process.cwd(), "scripts/v10/schirm/proben/s44-45-46-konf2-voie5.schirm.mjs"), "utf8");
const iClic = SONDE.indexOf("s46_clic_fahrzeug_speichern");
// De l'armement de l'intercepteur (posé AVANT le clic — il doit l'être) à la
// fin du bloc de création, largement avant `dialogLire` : tout ce qui suit
// appartient à la suppression, qui n'a rien à voir avec le silence.
const BLOC_SONDE = SONDE.slice(SONDE.indexOf("const retenue = {"), iClic + 5000);

/** Le magasin le plus simple qui ne répond JAMAIS : la promesse qu'il rend
 *  n'est ni tenue ni rompue. C'est exactement l'état que l'écran nomme —
 *  « der Speicher hat noch nicht geantwortet » — et il n'est pas imité ici,
 *  il est POSÉ. */
const magasinMuet = () => ({
  kontoId: () => null,
  get: async () => null,
  set: () => new Promise(() => { /* jamais réglée : c'est tout le sujet */ }),
});

const faussesCles = () => {
  const sac = new Map();
  return {
    getItem: (k) => (sac.has(k) ? sac.get(k) : null),
    setItem: (k, v) => { sac.set(k, String(v)); },
    removeItem: (k) => { sac.delete(k); },
    clear: () => sac.clear(),
    key: (i) => [...sac.keys()][i] ?? null,
    get length() { return sac.size; },
  };
};

/** Rend « stumm » si `promesse` ne s'est pas réglée dans `ms`, sinon le mot
 *  que la promesse a rendu. Aucune horloge feinte : on mesure du temps réel,
 *  parce que c'est du temps réel que l'homme passe devant son écran. */
const courseContreLeTemps = (promesse, ms) => Promise.race([
  promesse.then(() => "geantwortet", () => "abgelehnt"),
  new Promise((r) => setTimeout(() => r("stumm"), ms)),
]);

// ============================================================
//  ① LA PORTE — POURQUOI LA SORTIE EST NÉCESSAIRE.
//  Ce que le fix.json précédent avait laissé en `offen` sans le mesurer :
//  une écriture qui ne répond pas ne rend JAMAIS la main. Mesuré ici.
// ============================================================
describe("S46/KONF2 · ① UNE ÉCRITURE SANS RÉPONSE NE REND JAMAIS LA MAIN", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", faussesCles());
    vi.resetModules();
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("`sSet` attend sans échéance — la promesse du formulaire pend pour toujours", async () => {
    const S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = magasinMuet();

    const sort = await courseContreLeTemps(S.sSet("state:p-kette-s46-stumm", { a: 1 }), 400);

    // C'est CE fait qui rend `busy` éternel dans `FahrzeugFormular` : le
    // `await speichern(...)` ne revient pas, donc ni `schliessen()`, ni le
    // `catch`, ni `setBusy(false)` n'arrivent — jamais.
    expect(sort, "sSet a fini par répondre : le silence éternel n'existe plus, ce banc est à revoir").toBe("stumm");
  });

  it("la saisie EST tout de même en mémoire — la phrase « nichts ist verloren » ne ment pas", async () => {
    const S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = magasinMuet();

    S.sSet("state:p-kette-s46-mem", { plaque: "P-KETTE-S46" });   // volontairement pas attendu
    await new Promise((r) => setTimeout(r, 50));

    // `MEM[key]` est posé AVANT l'aller-retour réseau. La promesse de l'écran
    // (« ta saisie reste ») est donc vraie — tant que l'écran, lui, reste.
    expect(S.MEM["state:p-kette-s46-mem"], "la saisie n'est même pas en mémoire").toEqual({ plaque: "P-KETTE-S46" });
  });

  it("et elle bloque TOUTES les suivantes sur la même clé — `sSeriell` chaîne derrière", async () => {
    const S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = magasinMuet();
    const CLE = "state:p-kette-s46-schlange";

    let suivanteALance = false;
    S.sSeriell(CLE, () => S.sSet(CLE, { n: 1 })).catch(() => {});
    S.sSeriell(CLE, async () => { suivanteALance = true; }).catch(() => {});
    await new Promise((r) => setTimeout(r, 400));

    expect(suivanteALance, "la file s'est débloquée seule : la doctrine de `offen` a changé").toBe(false);
  });
});

// ============================================================
//  ② L'ÉCRAN — LA SORTIE EXISTE, ET ELLE NE MENT PAS.
// ============================================================
describe("S46/KONF2 · ② PASSÉ LA FRIST, LA CARTE REND LA MAIN", () => {
  // BUGS-947 S136-1 : la sortie passe desormais par `verlassenUndSchliessen`,
  // qui LEVE LE DRAPEAU d abandon avant de fermer — sans quoi l ecriture qui
  // revenait apres coup fermait le formulaire ALORS ouvert chez le parent. La
  // clause garde exactement son objet : la sortie n est plus l otage de `busy`
  // seul. Elle nomme donc la fermeture par ce que fait le geste, pas par un
  // seul nom de fonction.
  const FERMETURE = "(?:schliessen|verlassenUndSchliessen)";
  it("« Abbrechen » ne meurt plus avec `busy` seul — il revit dans le silence", () => {
    expect(BLOC_FORM, "« Abbrechen » est encore l'otage de `busy`")
      .toMatch(new RegExp(`disabled=\\{busy && !wartet\\}[^>]*onClick=\\{${FERMETURE}\\}`));
    expect(BLOC_FORM, "l'ancien `disabled={busy}` est resté sur la sortie")
      .not.toMatch(new RegExp(`disabled=\\{busy\\}[^>]*onClick=\\{${FERMETURE}\\}`));
  });

  it("le bouton d'ENVOI, lui, reste mort pendant l'envoi — on n'écrit pas deux fois par-dessus", () => {
    expect(BLOC_FORM, "on peut relancer une écriture par-dessus une écriture pendante")
      .toMatch(/disabled=\{busy\}[^>]*onClick=\{tuSpeichern\}/);
  });

  it("la sortie a sa propre ligne, et elle ne paraît que dans le silence", () => {
    expect(BLOC_FORM, "aucune ligne ne dit à l'homme qu'il peut partir").toMatch(/fp-form-stumm-weg/);
    expect(BLOC_FORM, "la sortie paraît hors du silence").toMatch(/\{busy && wartet && <div className="hint fp-form-stumm-weg">/);
  });

  it("elle est À CÔTÉ du silence, jamais DEDANS — deux nouvelles, deux cellules", () => {
    const iStumm = BLOC_FORM.indexOf('className="hint rot fp-form-stumm"');
    const iWeg = BLOC_FORM.indexOf('className="hint fp-form-stumm-weg"');
    expect(iStumm, "la ligne du silence a disparu").toBeGreaterThan(-1);
    expect(iWeg, "la ligne de sortie a disparu").toBeGreaterThan(-1);
    expect(iWeg, "la sortie est passée AVANT le silence").toBeGreaterThan(iStumm);
    // Le div du silence se referme AVANT que celui de la sortie ne s'ouvre :
    // une sonde qui lit `.fp-form-stumm` ne doit jamais ramasser les deux.
    expect(BLOC_FORM.slice(iStumm, iWeg), "la sortie est imbriquée dans la phrase du silence").toContain("</div>}");
  });

  it("la sortie DIT son prix et l'endroit où la vérité se lira — sans rien inventer sur l'issue", () => {
    const phrase = "Du kannst trotzdem schließen — die Felder sind dann fort, und ob die Schreibung ankommt, sagt dir erst die Liste.";
    expect(BLOC_FORM, "la phrase de sortie a changé de mot").toContain(`tt("${phrase}")`);
    // Elle ne PROMET rien : ni que c'est perdu, ni que c'est arrivé. À cet
    // instant l'écran ne le sait pas, et il ne l'invente pas (doctrine n°83).
    expect(phrase, "la sortie prétend savoir l'issue").not.toMatch(/fehlgeschlagen|gespeichert|verloren|Fehler|erfolgreich/);
    expect(phrase, "elle ne nomme pas ce que fermer coûte").toMatch(/schließen/);
    expect(phrase, "elle n'envoie l'homme nulle part pour savoir").toMatch(/Liste/);
    // Information, pas alarme : la ligne rouge reste celle du silence.
    expect(BLOC_FORM, "la sortie s'est déguisée en erreur").not.toMatch(/hint rot fp-form-stumm-weg/);
  });

  it("la phrase du silence, elle, N'A PAS BOUGÉ — la ligne déjà confirmée reste intacte", () => {
    expect(BLOC_FORM).toContain("Der Speicher hat noch nicht geantwortet. Deine Eingabe bleibt stehen — nichts ist verloren.");
    expect(BLOC_FORM, "l'écrit d'envoi a disparu").toMatch(/fp-form-warte/);
    expect(ECRAN, "le délai n'est plus nommé").toMatch(/const ANTWORT_FRIST_MS = 6000/);
  });

  it("le mot des boutons n'a pas bougé d'un caractère (S73, n°145)", () => {
    const n = [...ECRAN.matchAll(/\{tt\("Fahrzeug speichern"\)\}<\/button>/g)].length;
    expect(n, "« Fahrzeug speichern » doit rester unique dans l'écran").toBe(1);
    expect(BLOC_FORM, "« Abbrechen » a changé de mot — toutes les sondes le visent par là").toMatch(/\{tt\("Abbrechen"\)\}<\/button>/);
  });
});

// ============================================================
//  ③ LA SONDE — ELLE CRÉE L'OCCASION QU'ELLE ATTENDAIT.
// ============================================================
describe("S46/KONF2 · ③ LA SONDE PROVOQUE LE SILENCE AU LIEU DE L'ESPÉRER", () => {
  it("elle arme l'intercepteur réseau, comme m9-k0336 et a9-r24 avant elle", () => {
    expect(BLOC_SONDE, "aucune interception : le silence reste inatteignable")
      .toMatch(/page\.setRequestInterception\(true\)/);
    expect(BLOC_SONDE, "le témoin de l'armement n'est pas rendu").toMatch(/s46_intercepteur_arme/);
  });

  it("elle TIENT l'écriture d'état — ni `continue()`, ni `abort()` : la promesse pend pour de vrai", () => {
    // Les antislashs de la regex de la sonde sont retirés avant comparaison :
    // on mesure la ROUTE visée, pas la façon dont elle est échappée.
    expect(BLOC_SONDE.replace(/\\/g, ""), "la sonde ne vise pas l'écriture d'état")
      .toMatch(/\/rest\/v1\/app_state/);
    expect(BLOC_SONDE, "la requête n'est pas RETENUE, elle est laissée partir ou avortée")
      .toMatch(/pendantes\.push\(req\)/);
    // Une écriture avortée rendrait un REFUS (`.fp-form-fehler`), pas un
    // SILENCE : ce n'est pas la même cellule, et ce serait un faux vert.
    expect(BLOC_SONDE, "l'écriture est avortée — cela mesurerait un refus, pas le silence")
      .not.toMatch(/estEcritureEtat[\s\S]{0,200}abort\(/);
  });

  it("elle RELÂCHE ce qu'elle a tenu — le véhicule existe pour de vrai, la maison ne reste pas figée", () => {
    expect(BLOC_SONDE, "rien ne relâche les requêtes tenues").toMatch(/const relacher = \(\) =>/);
    expect(BLOC_SONDE, "l'intercepteur reste armé après le geste").toMatch(/setRequestInterception\(false\)/);
    expect(BLOC_SONDE, "aucun filet si une exception saute le relâchement").toMatch(/filetSicherheit/);
  });

  it("elle GARDE la transitoire au lieu de l'écraser — c'était le troisième aveuglement", () => {
    // `diagApres` seul était réécrit à chaque tour de boucle : même vue au
    // tour 1, l'attente ne survivait pas jusqu'au rapport.
    expect(BLOC_SONDE, "la première lecture de l'attente est encore écrasée")
      .toMatch(/if \(diagApres\.attente && !vu\.attente\) vu\.attente = diagApres\.attente/);
    expect(BLOC_SONDE, "la première lecture du silence est encore écrasée")
      .toMatch(/if \(diagApres\.silenceNomme && !vu\.silence\)/);
    expect(BLOC_SONDE, "le relevé accumulé n'est pas rendu").toMatch(/s46_vu_pendant_envoi/);
  });

  it("elle lit la SORTIE dans le silence — le bouton vivant et la ligne qui le dit", () => {
    expect(BLOC_SONDE, "l'état d'« Abbrechen » n'est jamais lu").toMatch(/abbrechenLebt/);
    expect(BLOC_SONDE, "la ligne de sortie n'est jamais lue").toMatch(/fp-form-stumm-weg/);
    expect(BLOC_SONDE, "rien ne tranche que l'homme peut partir")
      .toMatch(/vu\.abbrechenLebtInDerStille === true/);
  });
});
