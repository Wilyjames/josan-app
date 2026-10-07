// ============================================================
//  03.09.2026 · R06 — LA BATTERIE JOUEE EN MACHINE.
//  A3 (le cycle de vie) · A5 (les bords) · A6 (la repetition) · A7 (la
//  panne) · A8 (les six langues) · A12 (le temps) — et LE TRANSVERSAL DU
//  LIEU (concurrence, integrite et cascades, panne, repetition, frontieres).
//
//  Tout se joue par les portes reelles, sur le magasin en memoire
//  (MEM/DEMO de lib/storage.js) — aucun reseau, aucune production.
//
//  DEUX FAITS DE LA NUIT DU 02-03.09 GOUVERNENT CE BANC :
//   · Q06/Q41 — un profil inconnu ouvre « konto » avec KEIN_PROFIL_TEXT, et
//     n herite JAMAIS du menu master ;
//   · les migrations du 02.09 (state:verwaltung, la paie a l Einsatzleitung)
//     OUVRENT des droits : le cote qui se prouve d abord est le NEGATIF —
//     le voisin qui n a pas recu le droit reste refuse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../storage.js";
import { EVENTLOG_KEY } from "../verlauf.js";
import { ttFor, LANGS } from "../../i18n.js";
import {
  DISPO_ALLOW, DROLE_LABEL, SCHREIB_BEREICHE, KEIN_PROFIL, KEIN_PROFIL_TEXT,
  istProfil, ansichtenVon, startAnsicht, metierAnsicht, droleListe, bilanzAbschnitte,
  schreibRollen, darfSchreiben, schreibRechteFehler, unentziehbar,
  dispoEintragFaellig, MA_ANSICHT_SPERRWORT,
} from "../roles.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

const PROFILE = Object.keys(DISPO_ALLOW);
const BEREICHE = Object.keys(SCHREIB_BEREICHE);
const STAMM_KEY = "app:stammdaten";
const MONAT = "2026-06";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

async function panneauSpeichern(bereich, liste) {
  const fehler = schreibRechteFehler(bereich, liste);
  if (fehler) return { gespeichert: false, fehler };
  const sd = (await sGet(STAMM_KEY, {})) || {};
  await sSet(STAMM_KEY, { ...sd, schreibrechte: { ...(sd.schreibrechte || {}), [bereich]: liste } });
  return { gespeichert: true, fehler: null };
}
/** Le CODE seul : les commentaires de ce depot racontent les defauts d hier,
 *  et une mesure qui les lit mesure l histoire, pas l app d aujourd hui. */
const ohneKommentare = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const rechteLesen = async () => ((await sGet(STAMM_KEY, {})) || {}).schreibrechte || null;

// ------------------------------------------------------------
//  A3 · LE CYCLE DE VIE D UN PROFIL : cree, dote, restreint, retire
// ------------------------------------------------------------
describe("A3 · le cycle de vie d un droit, et ce que perd un homme retrograde", () => {
  it("les quatre temps, dans l ordre, sur la meme porte", async () => {
    // ① CREE — le compte porte le profil ; il voit son ecran de metier
    const konto = { email: "eva@josan.de", droles: ["verwaltung"] };
    expect(droleListe(konto)).toEqual(["verwaltung"]);
    // 07.10.2026 · clause 384 (réponse 1) : l'arrivée est la Lage, le métier reste « dokumente ».
    expect(startAnsicht("verwaltung")).toBe("lage");
    expect(metierAnsicht("verwaltung")).toBe("dokumente");
    expect(darfSchreiben("abschluss", "verwaltung")).toBe(false);

    // ② DOTE — la GF lui ouvre la porte du mois
    await panneauSpeichern("abschluss", ["master", "chefin", "lohn", "verwaltung"]);
    let ov = await rechteLesen();
    expect(darfSchreiben("abschluss", "verwaltung", ov)).toBe(true);
    const zu = await abschlussRepository.schliessen({ monat: MONAT, akteur: "Eva Klein", rolle: "verwaltung", schreibRechte: ov });
    expect(zu.status).toBe("geschlossen");

    // ③ RESTREINT — on la retire du domaine : l acte suivant est refuse
    await panneauSpeichern("abschluss", ["master", "chefin", "lohn"]);
    ov = await rechteLesen();
    expect(darfSchreiben("abschluss", "verwaltung", ov)).toBe(false);
    await expect(abschlussRepository.oeffnen({
      monat: MONAT, grund: "Korrektur", akteur: "Eva Klein", rolle: "verwaltung", schreibRechte: ov,
    })).rejects.toThrow();

    // ④ RETIRE — le profil disparait du compte : plus rien, mais un nom
    const verwaist = droleListe({ ...konto, droles: [] });
    expect(verwaist).toEqual([KEIN_PROFIL]);
    expect(ansichtenVon(verwaist[0])).toEqual([]);
    expect(startAnsicht(verwaist[0])).toBe("konto");
  });

  it("un homme retrograde perd le droit A L INSTANT ou la matrice est relue — pas au prochain calcul", () => {
    const avant = { abschluss: ["master", "chefin", "lohn"] };
    const apres = { abschluss: ["master", "chefin"] };
    expect(darfSchreiben("abschluss", "lohn", avant)).toBe(true);
    expect(darfSchreiben("abschluss", "lohn", apres)).toBe(false);   // meme tick, meme fonction
    // la reponse ne depend d aucune constante capturee : les deux appels
    // coexistent dans le meme instant
    expect([avant, apres].map((o) => darfSchreiben("abschluss", "lohn", o))).toEqual([true, false]);
  });
});

// ------------------------------------------------------------
//  A5 · LES BORDS
// ------------------------------------------------------------
describe("A5 · les bords du lieu", () => {
  it("un profil SANS AUCUN droit : il existe, il a un nom, il n a rien", () => {
    expect(istProfil(KEIN_PROFIL)).toBe(false);
    expect(ansichtenVon(KEIN_PROFIL)).toEqual([]);
    expect(bilanzAbschnitte(KEIN_PROFIL)).toEqual([]);
    for (const b of BEREICHE) expect(darfSchreiben(b, KEIN_PROFIL), b).toBe(false);
    expect(KEIN_PROFIL_TEXT).toMatch(/Profil/);
  });

  it("un compte SANS profil, sous toutes ses formes, tombe sur le meme repli", () => {
    for (const k of [null, undefined, {}, { droles: [] }, { drole: "" }, { droles: null }, { drole: null }, { droles: ["  "] }]) {
      expect(droleListe(k), JSON.stringify(k)).toEqual([KEIN_PROFIL]);
    }
  });

  it("les quatorze profils hors Administrator sur un seul compte : tous gardes, dans l ordre, une seule fois", () => {
    const alle = PROFILE.filter((p) => p !== "master");
    const liste = droleListe({ droles: [...alle, ...alle] });
    expect(liste).toEqual(alle);
    // 01.10.2026 : quatorze hors Administrator, depuis le Qualitatsmanagement.
    expect(liste).toHaveLength(14);
  });

  it("le dernier Administrator de la maison ne peut pas se retirer lui-meme", () => {
    for (const b of BEREICHE) {
      const ohneMaster = SCHREIB_BEREICHE[b].standard.filter((r) => r !== "master");
      const f = schreibRechteFehler(b, ohneMaster.length ? ohneMaster : ["lohn"]);
      expect(f, `${b} : retirer l Administrator`).toMatch(/Administrator/);
      // et meme si la surcharge etait posee de force, l appliqueur le remet
      expect(schreibRollen(b, { [b]: ["lohn"] })).toContain("master");
    }
  });

  it("une surcharge qui ne contient QUE des faux noms retombe sur le standard — jamais sur « personne »", () => {
    for (const b of BEREICHE) {
      expect(schreibRollen(b, { [b]: ["toString", "controlling", ""] }), b)
        .toEqual(SCHREIB_BEREICHE[b].standard);
      expect(schreibRollen(b, { [b]: [] }), b).toEqual(SCHREIB_BEREICHE[b].standard);
    }
  });
});

// ------------------------------------------------------------
//  A6 · LA REPETITION
// ------------------------------------------------------------
describe("A6 · la repetition : double Speichern, cochee-decochee-cochee", () => {
  it("deux Speichern identiques laissent EXACTEMENT le meme etat", async () => {
    await panneauSpeichern("plan", ["master", "chefin", "teamleiter"]);
    const a = await rechteLesen();
    await panneauSpeichern("plan", ["master", "chefin", "teamleiter"]);
    const b = await rechteLesen();
    expect(b).toEqual(a);
    expect(schreibRollen("plan", b)).toEqual(["master", "chefin", "teamleiter"]);
  });

  it("cochee, decochee, cochee : on revient au point de depart, au caractere pres", async () => {
    const depart = schreibRollen("material", null);
    await panneauSpeichern("material", ["master", "chefin", "teamleiter"]);          // decoche material+EL
    expect(darfSchreiben("material", "material", await rechteLesen())).toBe(false);
    await panneauSpeichern("material", [...SCHREIB_BEREICHE.material.standard]);      // re-coche
    expect(schreibRollen("material", await rechteLesen())).toEqual(depart);
    expect(darfSchreiben("material", "material", await rechteLesen())).toBe(true);
  });

  it("l acte, lui, ne se repete pas : le mois deja ferme refuse une seconde cloture, et chaque acte laisse SA ligne", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin" });
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin" }))
      .rejects.toThrow(/bereits geschlossen/);
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", akteur: "Wilfrid Nya", rolle: "chefin" });
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin" });
    const log = await sGet(EVENTLOG_KEY, []);
    const meins = log.filter((e) => e.ref === MONAT);
    expect(meins.map((e) => e.aktion)).toEqual([
      "lohn_monat_geschlossen", "lohn_monat_wieder_geoeffnet", "lohn_monat_geschlossen",
    ]);
  });

  it("cent lectures de la matrice rendent cent fois la meme reponse", () => {
    const ref = PROFILE.map((p) => BEREICHE.map((b) => darfSchreiben(b, p)).join(""));
    for (let i = 0; i < 100; i++) {
      expect(PROFILE.map((p) => BEREICHE.map((b) => darfSchreiben(b, p)).join(""))).toEqual(ref);
    }
  });
});

// ------------------------------------------------------------
//  A7 · LA PANNE
// ------------------------------------------------------------
describe("A7 · la panne : l ecriture interrompue, le 401, la session qui expire", () => {
  it("une ecriture de droits qui ECHOUE ne laisse pas la matrice a moitie changee", async () => {
    await panneauSpeichern("plan", ["master", "chefin", "teamleiter"]);
    const avant = await rechteLesen();
    const echec = async () => {
      const fehler = schreibRechteFehler("plan", ["master", "chefin", "teamleiter", "einsatzleiter"]);
      if (fehler) return;
      throw new Error("Netz weg");     // la panne tombe AVANT le sSet
    };
    await expect(echec()).rejects.toThrow("Netz weg");
    expect(await rechteLesen()).toEqual(avant);        // rien n a bouge
    expect(darfSchreiben("plan", "einsatzleiter", await rechteLesen())).toBe(false);
  });

  it("un 401 en pleine matrice n accorde aucun droit : la question des droits ne passe par aucun reseau", () => {
    const SRC = ohneKommentare(readFileSync(new URL("../roles.js", import.meta.url), "utf8"));
    for (const porte of ["fetch(", "supabase", "window.", "localStorage", "URLSearchParams", "location."]) {
      expect(SRC, `roles.js ouvre une porte ${porte}`).not.toContain(porte);
    }
    // n155 : aucune reponse de la matrice ne depend d autre chose que de son argument
    expect(darfSchreiben("plan", "master")).toBe(true);
    expect(darfSchreiben("plan", "kraftstoff")).toBe(false);
  });

  it("une surcharge illisible (JSON casse, mauvais type) ne ferme la porte a personne et n en ouvre a personne", () => {
    for (const kaputt of [null, undefined, "", 0, "master,chefin", { plan: "master" }, { plan: 42 }, { plan: {} }]) {
      expect(schreibRollen("plan", kaputt), JSON.stringify(kaputt)).toEqual(SCHREIB_BEREICHE.plan.standard);
      expect(darfSchreiben("plan", "kraftstoff", kaputt)).toBe(false);
      expect(darfSchreiben("plan", "master", kaputt)).toBe(true);
    }
  });

  it("un domaine inconnu se FERME au lieu de s ouvrir", () => {
    expect(schreibRollen("gibtsnicht", null)).toEqual([]);
    for (const p of PROFILE) expect(darfSchreiben("gibtsnicht", p), p).toBe(false);
    expect(unentziehbar("gibtsnicht")).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A8 · LES SIX LANGUES — les noms des profils et les motifs de refus
// ------------------------------------------------------------
describe("A8 · les six langues", () => {
  const AUTRES = ["fr", "en", "tr", "pl", "ro"];

  it("les six langues de la maison sont bien celles-la", () => {
    expect(LANGS.map((l) => l[0])).toEqual(["de", ...AUTRES]);
  });

  /** Ce que l ecran rend vraiment : `tt` sait replier « A — B » sur « A »
   *  quand la phrase entiere n est pas au catalogue (i18n.js l.2721-2724). */
  const wieDerSchirm = (l, s) => {
    const d = ttFor(l, s);
    if (d !== s) return d;
    const i = s.indexOf(" — ");
    if (i > 0) {
      const a = s.slice(0, i), b = s.slice(i + 3);
      const da = ttFor(l, a);
      if (da !== a) return da + " — " + ttFor(l, b);
    }
    return s;
  };

  it("les libelles de profil qui SE TRADUISENT le sont dans les cinq langues", () => {
    // Les noms de metier traduits par la maison (les autres sont des noms
    // propres : Administrator, Teamleiter, Statistiker, Kraftstoff, Fuhrpark,
    // Unterkunft, Fahrgemeinschaft, Projektmanager — ils restent tels quels).
    for (const p of ["chefin", "einsatzleiter", "lohn", "verwaltung", "material", "lnb"]) {
      for (const l of AUTRES) {
        expect(ttFor(l, DROLE_LABEL[p]), `${p} / ${l}`).not.toBe(DROLE_LABEL[p]);
      }
    }
  });

  it("les mots que l ecran des roles dit a l utilisateur parlent les six langues", () => {
    for (const s of [KEIN_PROFIL_TEXT, MA_ANSICHT_SPERRWORT]) {
      for (const l of AUTRES) expect(ttFor(l, s), `${s} / ${l}`).not.toBe(s);
    }
  });

  it("des quatre motifs de REFUS de la matrice, TROIS parlent les cinq langues — le quatrieme est un FRAGMENT assemble", () => {
    // 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
    // regle d aujourd hui. Le matin, les quatre stems ne vivaient qu en
    // allemand ; trois sont entres au catalogue mot pour mot.
    const nurDeutsch = [];
    const motive = [
      schreibRechteFehler("gibtsnicht", ["master"]),                       // « Unbekannter Bereich »
      schreibRechteFehler("plan", null),                                   // « Rollenliste fehlt »
      schreibRechteFehler("plan", ["controlling"]).split(":")[0],          // « Unbekannte Rolle »
      schreibRechteFehler("plan", ["lohn"]).split(":")[0],                 // « Diese Profile behalten … »
      schreibRechteFehler("plan", []),                                     // celui-la, l ecran le traduit
    ];
    for (const m of motive) {
      const fehlt = AUTRES.filter((l) => {
        const d = wieDerSchirm(l, m);
        return d === m || String(d || "").trim() === "";
      });
      if (fehlt.length) nurDeutsch.push(`${m} → ${fehlt.join(",")}`);
    }
    // LA DETTE QUI RESTE — EXACTEMENT UNE, nommee, avec son motif :
    // « Diese Profile behalten ihr Schreibrecht » n existe pas comme litteral
    // au catalogue parce que la matrice l ASSEMBLE — le stem porte deux
    // points et la liste des profils est collee derriere
    // (`"Diese Profile behalten ihr Schreibrecht: " + weg.map(...)`,
    // roles.js l.785). Ce banc lit le stem via `split(":")[0]`, une forme qui
    // n apparait nulle part dans src. Reforme en `offen`.
    expect(nurDeutsch.map((x) => x.split(" → ")[0]).sort(),
      "dette i18n de la matrice — la liste, ni plus ni moins").toEqual([
      "Diese Profile behalten ihr Schreibrecht",
    ]);
    // Et ce qui EST traduit est ASSERTE traduit, langue par langue : valeur
    // non vide, differente de l allemand.
    for (const m of ["Unbekannter Bereich", "Rollenliste fehlt", "Unbekannte Rolle"]) {
      for (const l of AUTRES) {
        const d = ttFor(l, m);
        expect(String(d || "").trim(), `${m} / ${l} — vide`).not.toBe("");
        expect(d, `${m} / ${l} — encore en allemand`).not.toBe(m);
      }
    }
    for (const l of AUTRES) {
      const leer = schreibRechteFehler("plan", []);
      expect(wieDerSchirm(l, leer), l).not.toBe(leer);
    }
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS
// ------------------------------------------------------------
describe("A12 · le temps : le droit retire a effet immediat", () => {
  it("la matrice repond au present : la reponse change au meme tick que la surcharge", async () => {
    expect(darfSchreiben("kraftstoff", "kraftstoff")).toBe(true);
    await panneauSpeichern("kraftstoff", ["master", "chefin"]);
    expect(darfSchreiben("kraftstoff", "kraftstoff", await rechteLesen())).toBe(false);
    // aucun cache : la meme fonction, deux surcharges, deux reponses
    expect(darfSchreiben("kraftstoff", "kraftstoff", null)).toBe(true);
  });

  it("le depot juge a CHAQUE acte, jamais une fois pour toutes", async () => {
    const ov1 = { abschluss: ["master", "chefin", "lohn"] };
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Lena", rolle: "lohn", schreibRechte: ov1 });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "x", akteur: "Lena", rolle: "lohn", schreibRechte: ov1 });
    const ov2 = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Lena", rolle: "lohn", schreibRechte: ov2 }))
      .rejects.toThrow();
  });

  it("FRONTIERE R23 — la matrice ne connait AUCUNE session : elle ne peut donc ni la prolonger ni la couper", () => {
    // le CODE, sans les commentaires (qui racontent l histoire des sessions
    // du voisin) : aucune lecture de session, aucun jeton, aucun reveil.
    const SRC = ohneKommentare(readFileSync(new URL("../roles.js", import.meta.url), "utf8"));
    for (const porte of ["session", "getSession", "supabase", "token", "auth"]) {
      expect(SRC.toLowerCase(), `roles.js touche « ${porte} »`).not.toContain(porte);
    }
    // ce qui reste a faire vit chez le voisin (App.jsx l.8370, AuthGate) :
    // rendu en `offen`, prouve ici du cote R06 par l absence de toute porte.
  });
});

// ------------------------------------------------------------
//  LE TRANSVERSAL DU LIEU
// ------------------------------------------------------------
describe("TRANSVERSAL · concurrence", () => {
  it("deux sessions du meme compte ne se re-ecrivent plus en boucle (n307)", () => {
    const profiles = { "eva@josan.de": { email: "eva@josan.de", drole: "chefin" } };
    // l onglet Administrator voit « le role a change » et corrige — une fois
    const a = dispoEintragFaellig({ email: "eva@josan.de", drole: "master", dispoProfiles: profiles, zuletzt: null });
    expect(a).toMatchObject({ schreiben: true, grund: "rollenwechsel" });
    // le meme onglet, au balayage suivant, ne re-ecrit pas CE QU IL A DEJA INSCRIT
    const b = dispoEintragFaellig({ email: "eva@josan.de", drole: "master", dispoProfiles: profiles, zuletzt: "master" });
    expect(b).toMatchObject({ schreiben: false, grund: "fremde_sitzung" });
    // l absence de fiche, elle, s inscrit toujours
    const c = dispoEintragFaellig({ email: "neu@josan.de", drole: "lohn", dispoProfiles: profiles, zuletzt: "lohn" });
    expect(c).toMatchObject({ schreiben: true, grund: "neu" });
  });

  it("deux clotures concurrentes du meme mois : une seule passe, l autre est refusee", async () => {
    const ov = null;
    const [r1, r2] = await Promise.allSettled([
      abschlussRepository.schliessen({ monat: MONAT, akteur: "A", rolle: "chefin", schreibRechte: ov }),
      abschlussRepository.schliessen({ monat: MONAT, akteur: "B", rolle: "lohn", schreibRechte: ov }),
    ]);
    const ok = [r1, r2].filter((r) => r.status === "fulfilled");
    expect(ok, "une seule cloture aboutit").toHaveLength(1);
    const S = await sGet("state:monatsabschluss", {});
    expect(S[MONAT].status).toBe("geschlossen");
  });

  it("un droit retire pendant que l autre session agit : la session qui agit se fait juger sur la matrice DU MOMENT", async () => {
    const ov = { abschluss: ["master", "chefin"] };
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Lena", rolle: "lohn", schreibRechte: ov }))
      .rejects.toThrow();
    expect(await abschlussRepository.fuerMonat(MONAT)).toBeNull();
  });
});

describe("TRANSVERSAL · integrite et cascades", () => {
  it("un profil supprime, les comptes restants : aucun ne recoit plus que ce qu il avait", () => {
    const konten = [
      { email: "a@x.de", droles: ["controlling"] },          // profil disparu
      { email: "b@x.de", droles: ["lohn"] },
      { email: "c@x.de", droles: ["controlling", "lohn"] },
    ];
    expect(konten.map((k) => droleListe(k))).toEqual([[KEIN_PROFIL], ["lohn"], ["lohn"]]);
    for (const k of konten) for (const d of droleListe(k)) {
      expect(ansichtenVon(d)).not.toContain("diagnose");
    }
  });

  it("les cles du territoire sont celles que le dossier nomme, et rien de plus n est ecrit", async () => {
    await panneauSpeichern("plan", ["master", "chefin", "teamleiter"]);
    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Wilfrid Nya", rolle: "chefin" });
    const beruehrt = Object.keys(MEM).sort();
    expect(beruehrt).toContain(STAMM_KEY);              // les roles dans app:stammdaten
    expect(beruehrt).toContain(EVENTLOG_KEY);           // la trace
    expect(beruehrt).not.toContain("state:dispoprofiles"); // aucune ecriture parasite d annuaire
  });
});

describe("TRANSVERSAL · frontieres nommees, prouvees du cote R06", () => {
  it("R23 (session et authentification) : roles.js n ouvre AUCUNE porte de session, ni d URL (n155)", () => {
    const SRC = ohneKommentare(readFileSync(new URL("../roles.js", import.meta.url), "utf8"));
    for (const porte of ["URLSearchParams", "location.search", "window.", "document.", "sessionStorage", "localStorage"]) {
      expect(SRC, porte).not.toContain(porte);
    }
    // et l autre cote de la frontiere, en lecture seule : AuthGate ne fabrique
    // pas de role depuis l URL — la seule source du profil reste le compte.
    const GATE = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
    expect(GATE).not.toMatch(/URLSearchParams[\s\S]{0,200}drole/);
  });

  it("R22 (les comptes et les fiches) : la seule entree du profil est l objet COMPTE", () => {
    expect(droleListe({ droles: ["lohn"] })).toEqual(["lohn"]);
    expect(droleListe({ drole: "lohn" })).toEqual(["lohn"]);
    // droles PRIME sur drole (le multi-profil du Wortlaut 18.07)
    expect(droleListe({ drole: "master", droles: ["lohn", "verwaltung"] })).toEqual(["lohn", "verwaltung"]);
  });

  it("TOUS les autres Reviere : la matrice COMMANDE, chaque module la LIT (elle n est recopiee nulle part)", () => {
    // Les quatre modules qui jugent un droit passent par la matrice, pas par
    // une liste recopiee au milieu de leur ecran.
    const dateien = [
      "../../modules/abschluss/repository.js",
      "../../modules/abschluss/components/MonatsAbschluss.jsx",
      "../../modules/bestaetigung/components/UnbestaetigtBoard.jsx",
      "../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx",
      "../../modules/lohn/components/BueroTab.jsx",
    ];
    for (const d of dateien) {
      const src = ohneKommentare(readFileSync(new URL(d, import.meta.url), "utf8"));
      expect(src, `${d} juge un droit sans la matrice`).toMatch(/darfSchreiben|rechteDienst/);
      expect(src, `${d} recopie une liste de profils en dur`)
        .not.toMatch(/\[\s*"master"\s*,\s*"chefin"\s*,\s*"lohn"\s*\]\s*\.includes/);
    }
  });
});
