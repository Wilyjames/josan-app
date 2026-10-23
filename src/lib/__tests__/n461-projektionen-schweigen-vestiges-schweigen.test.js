// ============================================================
//  28.09.2026 — DÉFAUT n°461 : LE MIROIR CRIAIT UNE PERTE POUR DEUX CLEFS
//  QUI NE PORTENT AUCUNE SAISIE, ET ÉCRIVAIT ENCORE DEUX CLEFS MORTES.
//
//  LA MESURE QUI L'A OUVERT : `docs/UPDATES-13/U14-blobs-contre-tables.md`,
//  relevé du 28.09, sections 2, 4 et 5. Il compte les vingt cinq clefs que
//  `spiegelSchreiben` (App.jsx) écrit en bloc et les range en trois natures :
//  vingt et une SOURCES DE VÉRITÉ, deux PROJECTIONS, deux VESTIGES. Toutes
//  les vingt cinq sortaient la même phrase au refus, sans jamais nommer la
//  donnée.
//
//    (a) LES DEUX PROJECTIONS NE MENTENT PLUS. `state:conf` est recalculée
//        par App.jsx (l. 14358 à 14369) depuis `state:conf2`, `state:fuelwk`
//        par `calcFuelWeek`. Elles partent SANS GESTE de la personne — la
//        première au seul affichage de la semaine. Un refus n'y perd rien :
//        l'écran se tait, relit, repose la projection sur la vérité fraîche.
//        Le relevé le dit (section 5, rang 13) : « le message est fréquent
//        et il est faux ».
//
//    (b) LES DEUX VESTIGES NE S'ÉCRIVENT PLUS. `state:brett` et
//        `state:brettack` n'ont plus qu'un écrivain, le semis de démo, et
//        qu'un lecteur, `migriereVomLegacy`, en lecture seule.
//
//    (c) LE REFUS NOMME LA DONNÉE. `kollisionsText.js` savait traduire une
//        clef en nom depuis le 05.09 et personne ne l'appelait là.
//
//  DEUX ÉTAGES, comme la maison l'exige. UNITÉ : les fonctions pures
//  (`projektionAufFrisch`, `istProjektion`, `kollisionsMeldung`). CHAÎNE : le
//  vrai `storage.js` contre un magasin à vraie sémantique compare-and-swap,
//  et le texte de `App.jsx` là où la maison le mesure déjà (banc n°460 ⑤).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { istProjektion, projektionAufFrisch, PROJEKTIONEN } from "../projektionen.js";
import { kollisionsMeldung, schluesselText } from "../kollisionsText.js";

// L'arbre des modules se paie AVANT la montre : un `import()` dynamique fait
// dans le premier `it` est facturé à ses vingt secondes (mémoire de la maison,
// « le chargement se paie avant la montre », 24.09).
await import("../storage.js");

const APP = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

/** Les vingt cinq clefs du miroir, dans l'ordre du relevé U14 section 2. */
const MIROIR = [
  "app:stammdaten", "state:lohnsaetze", "state:msgs", "state:ln", "state:finanzen",
  "state:qualis", "state:ist", "state:antraege", "state:showroom", "state:hinweise",
  "state:lohn", "state:rechnreg", "state:dispoprofiles", "state:dispomsgs", "state:anwesen",
  "state:psaq", "state:verf", "app:ui", "state:abschluss", "state:lohnabschluss",
  "state:wa", "state:conf", "state:fuelwk", "state:brett", "state:brettack",
];
const SATZ = "Ein anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert. Die Ansicht wird aktualisiert.";

// ------------------------------------------------------------
//  ÉTAGE UNITÉ — les fonctions pures, sans magasin ni navigateur.
// ------------------------------------------------------------
describe("n°461 UNITÉ — ce qu'une projection est, et ce qu'elle redevient", () => {
  it("① deux clefs et deux seulement sont des projections ; les vingt et une autres sont des saisies", () => {
    expect(PROJEKTIONEN).toEqual(["state:conf", "state:fuelwk"]);
    expect(istProjektion("state:conf")).toBe(true);
    expect(istProjektion("state:fuelwk")).toBe(true);
    for (const k of MIROIR) {
      if (k === "state:conf" || k === "state:fuelwk") continue;
      expect(istProjektion(k), `${k} porte une saisie — son refus se DIT`).toBe(false);
    }
    expect(istProjektion(null)).toBe(false);
    expect(istProjektion("")).toBe(false);
  });

  it("② la projection reposée garde ce que l'autre appareil a posé, et n'y ressuscite rien", () => {
    // Ce navigateur avait lu { A } ; il pose C. Pendant ce temps l'autre a
    // posé B et changé A. Notre copie de A est PÉRIMÉE : elle ne doit pas
    // repasser par-dessus — ce serait l'écrasement silencieux du 06.08.
    const vorher = { A: "lundi" };
    const unser = { A: "lundi", C: "mercredi" };
    const frisch = { A: "lundi-corrigé", B: "mardi" };
    expect(projektionAufFrisch(vorher, unser, frisch))
      .toEqual({ A: "lundi-corrigé", B: "mardi", C: "mercredi" });
  });

  it("③ une entrée que CE navigateur a retirée est retirée, pas réanimée par la relecture", () => {
    // `setConf` retire une entrée quand la semaine n'est plus toute verte
    // (App.jsx l. 14369). Le refus ne doit pas la faire revenir.
    const vorher = { A: "x", B: "y" };
    const unser = { A: "x" };
    const frisch = { A: "x", B: "y", C: "z" };
    expect(projektionAufFrisch(vorher, unser, frisch)).toEqual({ A: "x", C: "z" });
  });

  it("④ un objet égal au contenu près n'est pas un changement — la comparaison trie les clefs", () => {
    const vorher = { A: { km: 10, l: 2 } };
    const unser = { A: { l: 2, km: 10 } };                 // même chose, autre ordre
    const frisch = { A: { km: 99, l: 9 } };                // l'autre a recalculé
    expect(projektionAufFrisch(vorher, unser, frisch)).toEqual({ A: { km: 99, l: 9 } });
  });

  it("⑤ un refus NOMME la donnée, pour les vingt cinq clefs, et jamais par sa clef brute", () => {
    for (const k of MIROIR) {
      const m = kollisionsMeldung(k, SATZ);
      expect(m, `${k} doit garder la phrase de la maison`).toContain(SATZ);
      expect(m, `${k} ne doit pas se dire par sa clef`).not.toMatch(/state:|app:/);
      expect(m, `${k} doit être nommée`).not.toBe(SATZ);
      expect(m.startsWith("„"), `${k} : le nom vient devant`).toBe(true);
    }
    expect(kollisionsMeldung("state:finanzen", SATZ)).toBe(`„Finanzen“: ${SATZ}`);
  });

  it("⑥ une clef que la table ne connaît pas ne reçoit pas de nom inventé — et ne montre pas sa clef", () => {
    // La règle du module tient : « on ne mappe QUE ce dont on est sûr ». Une
    // clef hors table rend sa propre valeur brute dans `schluesselText` ; le
    // message, lui, se passe alors de nom plutôt que d'afficher « state:xyz ».
    expect(schluesselText("state:gibtsnicht").text).toBe("state:gibtsnicht");
    const m = kollisionsMeldung("state:gibtsnicht", SATZ);
    expect(m).toBe(SATZ);
    expect(m).not.toMatch(/state:/);
    expect(kollisionsMeldung("", SATZ)).toBe(SATZ);
    expect(kollisionsMeldung(null, SATZ)).toBe(SATZ);
  });
});

// ------------------------------------------------------------
//  ÉTAGE CHAÎNE — le vrai `storage.js` contre un magasin qui refuse pour de
//  bon, et la réparation silencieuse jouée de bout en bout.
// ------------------------------------------------------------
/** Magasin d'équipe à vraie sémantique CAS, comme dans le banc n°460 :
 *  la version s'incrémente, une écriture qui porte une version périmée est
 *  refusée. Toute collision observée ici a un auteur nommé. */
function casSpeicher() {
  const lager = new Map();
  return {
    speicher: {
      kontoId() { return "u-test"; },
      async get(k) {
        return lager.has(k)
          ? { value: lager.get(k).value, version: lager.get(k).version, da: true } : null;
      },
      async set(k, v, erw) {
        const da = lager.get(k);
        if (erw && erw.v != null && erw.da) {
          if (!da || da.version !== erw.v) {
            const f = new Error("Kollision: " + k); f.kollision = true; throw f;
          }
          lager.set(k, { value: v, version: da.version + 1 });
          return { version: da.version + 1 };
        }
        if (erw && erw.da === false && da) {
          const f = new Error("Kollision: " + k); f.kollision = true; throw f;
        }
        lager.set(k, { value: v, version: (da ? da.version : 0) + 1 });
        return { version: (da ? da.version : 0) + 1 };
      },
      subscribe() { return () => {}; },
    },
    /** L'autre appareil, qui écrit sans passer par nous. */
    fremdSchreiben: (k, wert) => {
      const da = lager.get(k);
      lager.set(k, { value: JSON.stringify(wert), version: (da ? da.version : 0) + 1 });
    },
    wert: (k) => (lager.has(k) ? JSON.parse(lager.get(k).value) : null),
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

describe("n°461 CHAÎNE — la projection se refait en silence, sur le vrai magasin", () => {
  let welt, S, infos;
  beforeEach(async () => {
    welt = casSpeicher();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", stubLocalStorage());
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.speicher;
    infos = [];
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation((...a) => { infos.push(a.join(" ")); });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  /** La réparation que `App.jsx#projektionStillNeuLegen` joue, rejouée ici
   *  contre le vrai `storage.js`. Rend `{toast, wert}` : `toast` est ce que
   *  l'écran aurait dit — et pour une projection il doit rester vide. */
  async function spiegelSchreibenWieImSchirm(key, v, opt) {
    try { await S.sSet(key, v); return { toast: "", ok: true }; }
    catch (e) {
      if (!S.istKollision(e)) return { toast: "", ok: false };
      if (istProjektion(key)) {
        for (let i = 0; i < 3; i++) {
          try {
            S.schreibMarkeVergessen(key);
            const frisch = await S.sGet(key, {});
            const neu = projektionAufFrisch(opt && opt.vorher, v, frisch);
            await S.sSet(key, neu);
            if (opt && opt.anwenden) opt.anwenden(neu);
            console.info("[projektion]", key, "— Kollision ohne Verlust: neu berechnet und still abgelegt");
            return { toast: "", ok: true };
          } catch (e2) { if (!S.istKollision(e2)) return { toast: "", ok: false }; }
        }
        return { toast: "", ok: false };
      }
      return { toast: kollisionsMeldung(key, SATZ), ok: false };
    }
  }

  it("⑦ `state:conf` refusée : aucun toast, la projection est reposée sur la vérité fraîche", async () => {
    await S.sSet("state:conf", { A: "lundi" });
    await S.sGet("state:conf", {});                         // ce navigateur connaît la version 1
    welt.fremdSchreiben("state:conf", { A: "lundi", B: "mardi" });   // l'autre appareil

    let imSchirm = null;
    const r = await spiegelSchreibenWieImSchirm("state:conf", { A: "lundi", C: "mercredi" },
      { vorher: { A: "lundi" }, anwenden: (n) => { imSchirm = n; } });

    expect(r.toast, "une projection ne dit JAMAIS une perte").toBe("");
    expect(r.ok).toBe(true);
    // Rien de perdu, rien d'écrasé : les trois entrées coexistent.
    expect(welt.wert("state:conf")).toEqual({ A: "lundi", B: "mardi", C: "mercredi" });
    // Et l'écran montre ce que le magasin porte VRAIMENT, pas notre copie.
    expect(imSchirm).toEqual({ A: "lundi", B: "mardi", C: "mercredi" });
    expect(infos.join(" ")).toMatch(/\[projektion\].*state:conf/);
  });

  it("⑧ `state:fuelwk` refusée : même silence, et le calcul de l'autre semaine survit", async () => {
    await S.sSet("state:fuelwk", { "s1": { eur: 10 } });
    await S.sGet("state:fuelwk", {});
    welt.fremdSchreiben("state:fuelwk", { "s1": { eur: 10 }, "s2": { eur: 20 } });

    const r = await spiegelSchreibenWieImSchirm("state:fuelwk",
      { "s1": { eur: 10 }, "s3": { eur: 30 } }, { vorher: { "s1": { eur: 10 } } });

    expect(r.toast).toBe("");
    expect(welt.wert("state:fuelwk")).toEqual({ s1: { eur: 10 }, s2: { eur: 20 }, s3: { eur: 30 } });
  });

  it("⑨ une SOURCE DE VÉRITÉ refusée dit toujours la perte — et dit désormais laquelle", async () => {
    await S.sSet("state:finanzen", { ausgaben: [1] });
    await S.sGet("state:finanzen", {});
    welt.fremdSchreiben("state:finanzen", { ausgaben: [1, 2] });

    const r = await spiegelSchreibenWieImSchirm("state:finanzen", { ausgaben: [1, 3] }, null);

    expect(r.ok).toBe(false);
    expect(r.toast).toContain(SATZ);                        // la phrase du 06.08 reste
    expect(r.toast).toContain("Finanzen");                  // et la donnée est nommée
    expect(r.toast).not.toMatch(/state:/);
    // La saisie de l'autre n'est pas écrasée : c'est tout le point du CAS.
    expect(welt.wert("state:finanzen")).toEqual({ ausgaben: [1, 2] });
  });
});

// ------------------------------------------------------------
//  ÉTAGE CHAÎNE (suite) — ce que l'ÉCRAN fait vraiment. Les assertions sur le
//  texte de `App.jsx` sont la façon dont la maison mesure ce fichier-là
//  (banc n°460 ⑤) : il ne se monte pas hors navigateur.
// ------------------------------------------------------------
describe("n°461 ÉCRAN — le câblage est dans App.jsx, pas dans ce banc", () => {
  it("⑩ le miroir passe par les deux modules purs, et la projection court-circuite le toast", () => {
    expect(APP).toMatch(/import \{ istProjektion, projektionAufFrisch \} from "\.\.\/lib\/projektionen\.js"/);
    expect(APP).toMatch(/import \{ kollisionsMeldung, schreibFehlerSatz/);
    // L'ordre compte : le test de projection est AVANT le toast, sinon la
    // personne verrait quand même la phrase.
    const fang = APP.slice(APP.indexOf("const spiegelSchreiben=useCallback"));
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : depuis 2b34c7817 (O1,
    // App.jsx:1928) le miroir porte DEUX toasts `kollisionsMeldung` — celui
    // du refus hors collision, puis celui de la collision. Ce banc mesure la
    // collision : l'ancre est donc SA phrase, et non plus le premier toast.
    const iProj = fang.indexOf("istProjektion(key)");
    const iToast = fang.indexOf('toast(kollisionsMeldung(key,tt("Ein anderes Gerät war schneller');
    expect(iProj, "la porte des projections existe").toBeGreaterThan(-1);
    expect(iToast, "le toast nomme la donnée").toBeGreaterThan(-1);
    expect(iProj, "la projection sort AVANT le toast").toBeLessThan(iToast);
    expect(fang.slice(0, iToast)).toMatch(/projektionStillNeuLegen\(key,v,opt\)\.catch\(/);
    // …et le toast hors collision (2b34c7817) est lui aussi fermé aux projections.
    expect(fang.slice(0, iToast)).toContain("if(!istProjektion(key)&&!e?.bereitsGemeldet)toast(kollisionsMeldung(key,");
  });

  it("⑪ la réparation silencieuse relit, recalcule, redépose — et ne pose aucun toast", () => {
    const bloc = APP.slice(APP.indexOf("const projektionStillNeuLegen=useCallback"),
      APP.indexOf("const spiegelSchreiben=useCallback"));
    expect(bloc).toMatch(/schreibMarkeVergessen\(key\)/);      // la garde anti-écho lâche
    expect(bloc).toMatch(/await sGet\(key,\{\}\)/);            // la clef fraîche
    expect(bloc).toMatch(/projektionAufFrisch\(o\.vorher,unser,frisch\)/);
    expect(bloc).toMatch(/await sSet\(key,neu\)/);             // redéposée
    expect(bloc).toMatch(/console\.info\("\[projektion\]"/);   // une ligne, pas un toast
    expect(bloc, "aucun toast dans la réparation silencieuse").not.toMatch(/toast\(/);
    // Trois refus et on s'arrête : une réparation, pas une boucle.
    expect(bloc).toMatch(/for\(let i=0;i<3;i\+\+\)/);
  });

  it("⑫ les deux projections passent leur base et leur façon de s'afficher", () => {
    // 16.10.2026 (BUGS-947 L01) — `setConf` accepte desormais une mise a jour
    // FONCTIONNELLE : la valeur est resolue par `frischerWert` AVANT l'ecriture du
    // miroir (sinon c'etait la FONCTION qui partait dans le magasin), et la base
    // est la valeur FRAICHE au lieu de la fermeture du rendu. Les deux noms ont
    // donc change. CE QUE LA NOUVELLE FORME GARDE est exactement ce que ce cas
    // protege, en plus solide : la projection part avec SA BASE et SA FACON DE
    // S'AFFICHER. On le derive au lieu de l'epingler.
    const CONF = APP.slice(APP.indexOf("const setConf=("), APP.indexOf("const setWaState=("));
    const appel = CONF.match(/spiegelSchreiben\("state:conf",(\w+),\{vorher:(\w+),anwenden:(\w+)\}\)/);
    expect(appel, "la projection conf ne passe plus sa base et son anwenden").not.toBeNull();
    expect(appel[3], "la facon de s'afficher n'est plus confAnwenden").toBe("confAnwenden");
    expect(appel[1], "la valeur ecrite et la base sont devenues la meme chose").not.toBe(appel[2]);
    expect(CONF, "la base n'est plus declaree dans ce corps-ci").toContain(`const ${appel[2]}=`);
    expect(CONF, "la valeur ecrite ne passe plus par frischerWert")
      .toContain(`const ${appel[1]}=frischerWert(frisch,"conf",`);
    expect(APP).toMatch(/spiegelSchreiben\("state:fuelwk",v,\{vorher:fuelwk,anwenden:setFuelwkS\}\)/);
  });

  it("⑬ le correctif n°460 est intact : la source de vérité relit sa clef et lâche sa garde", () => {
    expect(APP).toContain("schreibMarkeVergessen(key);");
    expect(APP).toContain("frischLesen.current({key})");
    expect(APP).toContain("frischLesen.current=refresh;");
    expect(APP).toContain(SATZ);                               // la phrase de la maison, inchangée
  });

  it("⑭ les deux vestiges ne sont plus des miroirs — seul le semis de démo les écrit", () => {
    expect(APP).toMatch(/const setBrett=\(v\)=>\{setBrettS\(v\);\}/);
    expect(APP).toMatch(/const setBrettAck=\(v\)=>\{setBrettAckS\(v\);\}/);
    expect(APP, "plus aucun miroir sur le Brett").not.toMatch(/spiegelSchreiben\("state:brett/);
    // L'unique écriture restante, et elle est dans `useDemo`.
    for (const k of ["state:brett", "state:brettack"]) {
      const n = (APP.match(new RegExp(`sSet\\("${k}"`, "g")) || []).length;
      expect(n, `${k} : une seule écriture dans tout App.jsx`).toBe(1);
    }
    const demo = APP.slice(APP.indexOf("const useDemo=async()=>"), APP.indexOf("if(!loaded)return"));
    expect(demo).toMatch(/await sSet\("state:brett",dBrett\)/);
    expect(demo).toMatch(/await sSet\("state:brettack",dBrettAck\)/);
  });

  it("⑮ la migration legacy reste en LECTURE SEULE — elle est le dernier lecteur", () => {
    const REPO = fs.readFileSync(
      path.resolve(process.cwd(), "src/modules/anschlaege/repository.js"), "utf8");
    expect(REPO).toMatch(/await sGet\("state:brett", \[\]\)/);
    expect(REPO).toMatch(/await sGet\("state:brettack", \{\}\)/);
    expect(REPO, "la migration ne réécrit jamais les vestiges").not.toMatch(/sSet\("state:brett/);
  });

  it("⑯ les dix huit noms neufs sont dans les cinq langues", () => {
    const I18N = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.auto.js"), "utf8");
    for (const nom of ["Finanzen", "Ist-Zeiten", "Verfügbarkeit", "Interne Post",
      "Baustellen-Hinweise", "PSA-Quittungen", "Rechnungsausgang-Register",
      "Wochen-Bestätigung", "Kraftstoff-Woche", "Disposition-Zugänge",
      "Nachweise & Qualifikationen", "Lesebestätigungen am Schwarzen Brett",
      "WhatsApp-Versand"]) {
      const n = (I18N.match(new RegExp(`"${nom.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}":`, "g")) || []).length;
      expect(n, `${nom} dans les cinq langues`).toBe(5);
    }
  });
});
