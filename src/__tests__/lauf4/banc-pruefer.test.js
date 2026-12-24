// ============================================================
//  LAUF 4 · LES TÉMOINS CONTRAIRES DES EXÉCUTEURS (Wortlaut 540, §5).
//
//  Le §5 veut qu'un contrôle du Gate Sweep cesse d'être une lecture du code
//  pour devenir un essai réel. Un essai qui ne sait que dire oui ne prouve
//  rien : ce banc joue donc CHAQUE exécuteur de
//  `scripts/v10/lauf4/banc/pruefer.mjs` deux fois, sur une porte dont on sait
//  qu'elle est juste et sur une porte dont on sait où elle est fautive
//  (`src/__tests__/lauf4/fixtures/falsche-tore.js`, une faute par porte).
//  Vert d'un côté, rouge de l'autre : c'est la seule façon de savoir que le
//  vert du jour veut dire quelque chose.
//
//  Il mesure aussi ce que le joueur fait d'un geste qu'il ne peut pas jouer :
//  un essai qui lève devient un rouge NOMMÉ et jamais un banc qui s'arrête ;
//  un geste déclaré non jouable au banc le reste ; une porte inconnue est une
//  faute de conversion (FEHLER) ; un monde qui ne porte pas l'objet est un M.
//
//  À blanc : MEM, mode démo, horloge pilotée, aucun réseau. Les portes
//  d'essai écrivent sur `state:lauf4_essai`, qui n'est à personne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { KONTROLLEN, pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { weltJ0, gesteSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen, zustandNehmen, neueMeldungen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { ESSAI_KEY, ESSAI_BEREICH } from "./fixtures/falsche-tore.js";

const TAG = "2026-11-26";
const FIX = "src/__tests__/lauf4/fixtures/falsche-tore.js";
const LOHN = { profil: "lohn", konto: "p-vt2609-lohn" };
/** Le monde du J0, où le registre de l'essai existe et est vide. */
let J0E = null;

/** Un geste d'essai : une porte, un ou plusieurs contrôles, rien de plus. */
function geste({ nom, tor, kontrollen, param = null, eingabe = null, ...rest }) {
  const g = {
    id: `${TAG}|lohn|essai-${nom}|E1`, tag: TAG, uhr: `${TAG}T09:00`, akteur: LOHN,
    quelle: "kontrolle", herkunft: `${FIX} (porte d'essai du lot K2)`,
    tor, torDatei: FIX,
    eingabe: eingabe || { satzId: nom, maId: "m01", datum: TAG, text: "Essai LAUF 4", grund: "LAUF 4 · motif de l'essai" },
    erwartet: { ergebnis: "ok" },
    kontrollen,
    deckt: kontrollen.length ? kontrollen.map((x) => `kontrolle:${x}`) : ["kontrolle:GOOD ACTOR"],
    banc: { spielbar: true },
    ecran: { spielbar: false, motif: "porte d'essai du banc : elle n'existe pas à l'écran" },
    text: `Porte d'essai « ${tor} » : ${kontrollen.join(", ") || "aucun contrôle"}`,
    ...rest,
  };
  if (param) g.kontrollParameter = param;
  return g;
}

const RECHTE = { bereich: ESSAI_BEREICH };
/** Le geste part toujours du même monde : un essai n'hérite jamais d'un autre. */
async function spiel(g) {
  await zustandSetzen(J0E);
  expect(pruefeGeste(g), g.id).toEqual([]);
  return gesteSpielen(g, { tag: TAG });
}
const kon = (z, name) => (z.kontrollen || []).find((x) => x.kontrolle === name);
/** Le verdict et le motif d'un contrôle, en une ligne lisible. */
async function essai(nom, tor, kontrolle, { param = null, ...rest } = {}) {
  const z = await spiel(geste({ nom, tor, kontrollen: [kontrolle], param, ...rest }));
  const k = kon(z, kontrolle);
  expect(k, `${kontrolle} n'a pas été joué sur ${tor}`).toBeTruthy();
  return { z, k };
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 25, 6), toFake: ["Date"] });
  const j0 = await weltJ0();
  J0E = { ...j0, mem: { ...j0.mem, [ESSAI_KEY]: [] } };
}, 300000);
afterAll(() => vi.useRealTimers());

// ------------------------------------------------------------
//  ① La porte juste : les onze exécuteurs trouvent leur vert
// ------------------------------------------------------------
describe("LAUF 4 · exécuteurs · la porte juste", () => {
  let Z = null;
  beforeAll(async () => {
    Z = await spiel(geste({
      nom: "juste", tor: "essaiRepository.schreiben", kontrollen: [...KONTROLLEN],
      param: {
        "WRONG ACTOR": RECHTE, "LIVE RIGHT REMOVED": RECHTE,
        NOTIFICATION: { an: "ma:m01" },
        "RÜCKWEG": { tor: "essaiRepository.rueckweg", torDatei: FIX,
          eingabe: { satzId: "juste", maId: "m01", datum: TAG, grund: "LAUF 4 · Rückweg de l'essai" } },
      },
    }));
  }, 120000);

  it("① le geste est vert, et les onze contrôles ont été joués", () => {
    expect(Z.verdict, Z.motif).toBe("PASS");
    expect((Z.kontrollen || []).map((k) => k.kontrolle).sort()).toEqual([...KONTROLLEN].sort());
    expect(Z.ergebnis.erhalten).toBe("ok");
  });

  it("② les onze contrôles sont PASS ; la version périmée se mesure sur le serveur à versions", () => {
    // 05.11.2026 : STALE VERSION/CAS n'est plus « hors du banc ». Il se joue sur le
    // serveur à versions (banc/teamspeicher.mjs) : l'autre onglet écrit seul, puis
    // mon écriture tombe sur sa version. Son vert porte sa mesure (clés, piège).
    const parVerdict = {};
    for (const k of Z.kontrollen) (parVerdict[k.verdict] = parVerdict[k.verdict] || []).push(k.kontrolle);
    expect((parVerdict.PASS || []).sort()).toEqual([...KONTROLLEN].sort());
    expect(parVerdict.FAIL).toBeUndefined();
    const stale = kon(Z, "STALE VERSION/CAS");
    expect(stale.verdict).toBe("PASS");
    expect(stale.mesure.kas).toMatchObject({ cles: expect.any(Array) });
    expect(stale.mesure.kas.cles.length).toBeGreaterThan(0);
  });

  it("③ chaque vert porte sa mesure, pas seulement son mot", () => {
    expect(kon(Z, "WRONG ACTOR").mesure).toMatchObject({ bereich: ESSAI_BEREICH, ergebnis: "refus", geschrieben: [] });
    expect(kon(Z, "WRONG ACTOR").mesure.akteur).not.toBe("lohn");
    expect(kon(Z, "LIVE RIGHT REMOVED").mesure).toMatchObject({ entzogen: "lohn", ergebnis: "refus", geschrieben: [] });
    expect(kon(Z, "CLOSED MONTH").mesure).toMatchObject({ monat: "2026-11", ergebnis: "refus" });
    expect(kon(Z, "CLOSED MONTH").mesure.motif).toMatch(/geschlossen/);
    expect(kon(Z, "MISSING REASON").mesure).toMatchObject({ feld: "grund", ergebnis: "refus" });
    expect(kon(Z, "AUDIT").mesure.eintraege).toEqual([expect.objectContaining({
      domaene: "lauf4-essai", aktion: "essai_geschrieben", akteur: "VT2609 Lohn · Sabine Krug",
      grund: "LAUF 4 · motif de l'essai" })]);
    expect(kon(Z, "NOTIFICATION").mesure).toMatchObject({ erreicht: ["ma:m01"] });
    expect(kon(Z, "RÜCKWEG").mesure).toMatchObject({ tor: "essaiRepository.rueckweg", ergebnis: "ok", magasin: [] });
  });
});

// ------------------------------------------------------------
//  ② Les portes fautives : chaque exécuteur sait dire NON
// ------------------------------------------------------------
describe("LAUF 4 · exécuteurs · les portes fautives", () => {
  it("① GOOD ACTOR : une porte qui refuse celui qui a le droit, SUR son droit", async () => {
    const { z, k } = await essai("good", "laxRepository.immerRefus", "GOOD ACTOR");
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/refusé au bon acteur \(lohn\)/);
    expect(z.verdict).toBe("FAIL");
  });

  it("①b GOOD ACTOR : un refus de CHAMP ne juge pas le rôle, et il le dit", async () => {
    // 13.10.2026, mesuré : 498 échecs GOOD ACTOR sur 498 portaient sur un
    // refus, et la quasi-totalité disait « Titel ist Pflicht », « Belegung
    // nicht gefunden », « Büro-Monat ist geschlossen ». Aucun ne parle du
    // rôle : les compter accusait la matrice de l'app d'un défaut d'entrée.
    // L'exécuteur se déclare sans objet et NOMME le refus, pour qu'on remonte
    // à la bonne cause ; le refus lui-même reste jugé par l'issue du geste.
    const { k } = await essai("good", "laxRepository.refusChamp", "GOOD ACTOR");
    expect(k.verdict).toBe("NICHT_SPIELBAR");
    expect(k.motif).toMatch(/ne parle pas de droits : Titel ist Pflicht/);
  });

  it("② WRONG ACTOR : une porte sans garde laisse écrire un profil sans droit", async () => {
    const { k } = await essai("wrong", "ohneWacheRepository.schreiben", "WRONG ACTOR", { param: { "WRONG ACTOR": RECHTE } });
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/accepté sous « \w+ », qui n'a pas le droit « buero »/);
    expect(k.mesure.ergebnis).toBe("ok");
    expect(k.mesure.geschrieben).toEqual([ESSAI_KEY]);
  });

  it("③ LIVE RIGHT REMOVED : le droit retiré en cours de session ne change rien", async () => {
    const { k } = await essai("live", "ohneWacheRepository.schreiben", "LIVE RIGHT REMOVED", { param: { "LIVE RIGHT REMOVED": RECHTE } });
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/droit « buero » retiré à « lohn », l'écriture passe encore/);
  });

  it("④ CLOSED MONTH : une porte qui écrit encore une date du mois clos", async () => {
    const { k } = await essai("mois", "laxRepository.ohneMonatsschloss", "CLOSED MONTH");
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/2026-11 clos, l'écriture datée de 2026-11 passe/);
    expect(k.mesure.monat).toBe("2026-11");
  }, 60000);

  it("⑤ MISSING REASON : une porte qui accepte sans motif", async () => {
    const { k } = await essai("grund", "laxRepository.ohneGrund", "MISSING REASON");
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/sans « grund », l'écriture passe/);
  });

  it("⑥ DOUBLE CLICK et IDEMPOTENCE : une porte qui ajoute à chaque appel", async () => {
    const dc = await essai("dopp", "laxRepository.doppelt", "DOUBLE CLICK");
    expect(dc.k.verdict).toBe("FAIL");
    expect(dc.k.motif).toMatch(/deux appels en vol n'égalent pas un appel/);
    expect(dc.k.mesure.abweichung).toEqual([ESSAI_KEY]);
    const id = await essai("dopp2", "laxRepository.doppelt", "IDEMPOTENCE");
    expect(id.k.verdict).toBe("FAIL");
    expect(id.k.motif).toMatch(/le geste rejoué change le monde/);
  });

  it("⑦ AUDIT : une porte qui écrit sans rien dire au journal", async () => {
    const { k } = await essai("audit", "laxRepository.ohneJournal", "AUDIT");
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toBe("aucune entrée au journal");
    expect(k.mesure.eintraege).toEqual([]);
  });

  it("⑧ NOTIFICATION : aucun avis, l'avis au mauvais destinataire, l'avis qui part à deux, la cloche muette", async () => {
    // a) la porte écrit et ne sonne pas.
    const muet = await essai("avis0", "laxRepository.ohneJournal", "NOTIFICATION", { param: { NOTIFICATION: { an: "ma:m01" } } });
    expect(muet.k.verdict).toBe("FAIL");
    expect(muet.k.motif).toBe("aucun avis n'est parti");
    // b) elle sonne, mais pas chez celui qui est dû.
    const faux = await essai("avis1", "laxRepository.falscherEmpfaenger", "NOTIFICATION", { param: { NOTIFICATION: { an: "ma:m01" } } });
    expect(faux.k.verdict).toBe("FAIL");
    expect(faux.k.motif).toMatch(/avis non annoncé pour dispo:einsatzleiter/);
    // c) elle sonne chez celui qui est dû ET chez un autre, que le geste ne nomme pas.
    const deux = await essai("avis2", "laxRepository.zweiEmpfaenger", "NOTIFICATION", { param: { NOTIFICATION: { an: "ma:m01" } } });
    expect(deux.k.verdict).toBe("FAIL");
    expect(deux.k.motif).toMatch(/avis non annoncé pour dispo:verwaltung/);
    expect(deux.k.mesure.avis.map((n) => n.an).sort()).toEqual(["dispo:verwaltung", "ma:m01"]);
    // d) le geste annonce deux destinataires, la porte juste n'en sert qu'un :
    //    la cloche qui manque est nommée, et ce n'est pas la porte qu'on accuse à tort.
    const fehlt = await essai("avis3", "essaiRepository.schreiben", "NOTIFICATION",
      { param: { NOTIFICATION: { an: ["ma:m01", "dispo:lohn"] } } });
    expect(fehlt.k.verdict).toBe("FAIL");
    expect(fehlt.k.motif).toMatch(/l'avis pour « dispo:lohn » n'arrive pas à sa cloche/);
    // Témoin contraire : la même porte, pour le seul destinataire qu'elle sert, est verte.
    const ok = await essai("avis4", "essaiRepository.schreiben", "NOTIFICATION", { param: { NOTIFICATION: { an: "ma:m01" } } });
    expect(ok.k.verdict).toBe("PASS");
    expect(ok.k.motif).toMatch(/à ma:m01, et à lui seul/);
  });

  it("⑨ RÜCKWEG : un geste inverse qui laisse une trace, et un qui refuse", async () => {
    const spur = await essai("rw1", "essaiRepository.schreiben", "RÜCKWEG", {
      param: { "RÜCKWEG": { tor: "laxRepository.rueckwegMitSpur", torDatei: FIX,
        eingabe: { satzId: "rw1", maId: "m01", datum: TAG, grund: "LAUF 4 · Rückweg fautif" } } },
    });
    expect(spur.k.verdict).toBe("FAIL");
    expect(spur.k.motif).toMatch(/ne remet pas l'état d'avant/);
    expect(spur.k.mesure.magasin).toEqual([ESSAI_KEY]);
    const nein = await essai("rw2", "essaiRepository.schreiben", "RÜCKWEG", {
      param: { "RÜCKWEG": { tor: "laxRepository.rueckwegVerweigert", torDatei: FIX,
        eingabe: { satzId: "rw2", maId: "m01", datum: TAG, grund: "LAUF 4 · Rückweg refusé" } } },
    });
    expect(nein.k.verdict).toBe("FAIL");
    expect(nein.k.motif).toMatch(/refuse : Essai : dieser Rückweg ist nicht vorgesehen/);
  });

  // ------------------------------------------------------------
  //  UN CONTRÔLE NE CONCLUT PAS D'UN REFUS QUI PARLE D'AUTRE CHOSE (13.10.2026)
  // ------------------------------------------------------------
  //  La même règle que pour GOOD ACTOR, étendue aux trois contrôles qui posent
  //  une situation puis attendent un refus. Mesuré sur les 28 jours avant
  //  correctif : STALE VERSION/CAS 218 échecs sur 218 étaient « la première
  //  écriture est refusée », pas un seul défaut de collision ; CLOSED MONTH
  //  231 échecs dont 21 seulement sur un geste accepté ; MISSING REASON 157
  //  dont 32 ont un refus qui PARLE du motif (vrais désaccords registre/code,
  //  un par porte) et 122 un refus qui dit « Antrag nicht gefunden ». Soit 51
  //  constats réels contre 546 situations qu'on n'a pas pu éprouver.
  //
  //  Ces trois témoins tiennent le SILENCE, et les trois d'avant (④, ⑤, ⑩)
  //  tiennent la PAROLE : un contrôle qui ne sait que se taire ne vaut pas
  //  mieux qu'un contrôle qui ne sait que crier.
  // ------------------------------------------------------------
  //  LA PORTE S'APPELLE À L'HORLOGE DU GESTE (13.10.2026)
  // ------------------------------------------------------------
  //  Faux verdicts de MON banc : j'avançais l'horloge au mois suivant pour
  //  pouvoir ÉCRIRE la clôture, puis j'appelais la porte sans l'avoir
  //  restaurée. Une porte qui lit l'horloge AMBIANTE était donc interrogée sur
  //  un mois JAMAIS CLOS, et répondait honnêtement — le lecteur de verrou
  //  n'avait jamais menti. Avancer l'horloge sert à écrire la clôture, pas à
  //  jouer le geste.
  //
  //  Ce témoin tient la correction par la porte d'essai `nachUmgebungsUhr`,
  //  qui lit l'horloge ambiante comme les portes réelles et qui est JUSTE :
  //  elle refuse quand le mois courant est clos. Si le banc l'appelait encore
  //  à l'horloge avancée, elle écrirait, et le contrôle rendrait un faux
  //  verdict « le mois clos laisse écrire ».
  it("⑥b CLOSED MONTH : une porte qui lit l'horloge ambiante est appelée à l'heure du GESTE", async () => {
    const { k } = await essai("uhr", "laxRepository.nachUmgebungsUhr", "CLOSED MONTH");
    // La porte refuse pour le mois du geste : le verrou est éprouvé, donc vert.
    expect(k.verdict, k.motif).toBe("PASS");
    expect(k.motif).toMatch(/refus/);
    expect(k.motif).toMatch(/abgeschlossen/);
    expect(k.mesure.monat).toBe("2026-11");
  }, 60000);

  it("⑦b STALE VERSION/CAS : sans première écriture, il n'y a pas de collision à éprouver", async () => {
    const { k } = await essai("stale-refus", "laxRepository.refusChamp", "STALE VERSION/CAS");
    expect(k.verdict).toBe("NICHT_SPIELBAR");
    expect(k.motif).toMatch(/la première écriture est refusée \(Titel ist Pflicht\)/);
    expect(k.motif).toMatch(/pas de collision à éprouver/);
  });

  it("⑦c CLOSED MONTH : un refus qui ne parle pas du mois n'éprouve pas le verrou", async () => {
    const { k } = await essai("mois-refus", "laxRepository.refusChamp", "CLOSED MONTH");
    expect(k.verdict).toBe("NICHT_SPIELBAR");
    expect(k.motif).toMatch(/ne parle pas du mois clos \(Titel ist Pflicht\)/);
  });

  it("⑦d MISSING REASON : un refus qui ne parle pas du motif n'éprouve pas la règle du motif", async () => {
    const { k } = await essai("grund-refus", "laxRepository.refusChamp", "MISSING REASON");
    expect(k.verdict).toBe("NICHT_SPIELBAR");
    // Le motif dit CE QUE la porte a répondu, pour qu'on remonte à l'entrée.
    expect(k.motif).toMatch(/Titel ist Pflicht/);
  });

  it("⑩ STALE VERSION/CAS : une porte qui PORTE la collision la fait voir", async () => {
    const { k } = await essai("stale", "kollisionRepository.schreiben", "STALE VERSION/CAS");
    expect(k.verdict).toBe("PASS");
    expect(k.motif).toMatch(/la seconde est refusée, collision nommée/);
    expect(k.mesure).toMatchObject({ erste: "ok", zweite: "refus" });
  });
});

// ------------------------------------------------------------
//  ③ Ce que le joueur fait de ce qu'il ne peut pas jouer
// ------------------------------------------------------------
describe("LAUF 4 · le joueur devant l'injouable", () => {
  it("① un essai qui lève devient un rouge NOMMÉ, et le geste continue", async () => {
    const { z, k } = await essai("lev", "essaiRepository.schreiben", "STALE VERSION/CAS", {
      param: { "STALE VERSION/CAS": { eingabe: { satzId: "lev", maId: "{{unbekannt:x}}", datum: TAG, grund: "x" } } },
    });
    expect(k.verdict).toBe("FAIL");
    expect(k.motif).toMatch(/l'essai a levé : gabarit inconnu/);
    // Le geste lui-même a bien été joué, et le banc n'est pas tombé.
    expect(z.ergebnis.erhalten).toBe("ok");
    expect(z.verdict).toBe("FAIL");
    expect(Number.isInteger(z.dauer_ms)).toBe(true);
  });

  it("② un geste déclaré non jouable au banc le reste, avec son motif", async () => {
    const z = await spiel(geste({ nom: "ns", tor: "essaiRepository.schreiben", kontrollen: ["GOOD ACTOR"],
      banc: { spielbar: false, motif: "la porte de cet essai est à nommer par le lot de conversion" } }));
    expect(z.verdict).toBe("NICHT_SPIELBAR");
    expect(z.motif).toMatch(/à nommer par le lot de conversion/);
    expect(z.kontrollen).toBeUndefined();
  });

  it("③ une porte que personne ne porte est une faute de conversion (FEHLER)", async () => {
    const z = await spiel(geste({ nom: "nix", tor: "nirgendsRepository.schreiben", kontrollen: ["GOOD ACTOR"], torDatei: null }));
    expect(z.verdict).toBe("FEHLER");
    // Le motif NOMME ce qui a été cherché : un rouge d'outil doit s'instruire
    // sans relire le code du joueur.
    expect(z.motif).toMatch(/porte inconnue du Gate Sweep, et introuvable/);
    expect(z.motif).toMatch(/src\/modules\/nirgendsRepository\/repository\.js/);
  });

  it("④ un monde qui ne porte pas l'objet du geste est un M, pas un rouge de l'app", async () => {
    const z = await spiel(geste({ nom: "monde", tor: "bestaetigungRepository.antwort", kontrollen: ["GOOD ACTOR"],
      // m05 ne travaille que sur B01 dans le monde du 12.10 (oracle K3) :
      // la cellule m05/B02 est vide, et c'est le monde qui le dit.
      torDatei: null, eingabe: { maId: "m05", baustelle: "B02", antwort: "bestaetigt" } }));
    expect(z.verdict).toBe("MONDE");
    expect(z.motif).toMatch(/n'existe pas au plan|aucune Schicht/);
  });
});

// ------------------------------------------------------------
//  LE RELEVÉ EST TROP PAUVRE POUR REJUGER CE QU'IL A MESURÉ
//  (15.10.2026, après le rejeu des 28 jours — correctif ②)
// ------------------------------------------------------------
//  Deux pertes, une seule cause, trouvées par deux lots qui ne se parlaient
//  pas : M4 cherchait à distinguer « la porte a REFUSÉ » de « la porte a
//  SAUTÉ » et n'a trouvé dans `ergebnis` ni le retour ni `anzahl` ni
//  `uebersprungen` ; K12 cherchait la forme de l'appel et n'a trouvé dans
//  `gespielt.eingabe` qu'une EMPREINTE — « bb53ad5b8dac ».
//
//  Conséquence : aucune de ces deux questions ne peut se rejuger sur preuve.
//  Il faut rejouer. Le faux vert de `zurueckziehenAlle` — « ok » avec
//  { entfernt: 0 }, c'est-à-dire rien retiré — est invisible dans le relevé
//  qui l'a pourtant produit.
//
//  L'empreinte a une raison (dire si une preuve est périmée) et elle RESTE :
//  on AJOUTE le brut à côté, borné, on ne remplace rien.
//
//  Et le brut, pas un drapeau « sauté » : un drapeau demande à l'instrument
//  de JUGER au moment où il mesure, et c'est ce que cette nuit a payé trois
//  fois. Le retour brut ne juge rien et se relit dans six mois.
// ------------------------------------------------------------
describe("LAUF 4 · le relevé doit pouvoir se relire", () => {
  it("① la preuve garde CE QUE LA PORTE A RENDU, et pas seulement « ok »", async () => {
    const z = await spiel(geste({ nom: "rueck", tor: "essaiRepository.schreiben", kontrollen: ["GOOD ACTOR"] }));
    expect(z.ergebnis.erhalten).toBe("ok");
    // Sans ceci, « ok » et « ok mais je n'ai rien fait » sont le même mot.
    expect(z.ergebnis).toHaveProperty("rueckgabe");
    expect(z.ergebnis.rueckgabe).not.toBeUndefined();
  });

  it("② la preuve garde L'ENTRÉE, à côté de son empreinte et non à sa place", async () => {
    const z = await spiel(geste({ nom: "ein", tor: "essaiRepository.schreiben", kontrollen: ["GOOD ACTOR"] }));
    // L'empreinte reste : elle sert à dire qu'une preuve est périmée.
    expect(z.gespielt.eingabe).toMatch(/^[0-9a-f]{8,}$/);
    // Et le brut est là, lisible, pour rejuger la FORME de l'appel.
    expect(z.gespielt.eingabeRoh).toMatchObject({ satzId: "ein", maId: "m01" });
  });

  it("③ une entrée ou un retour énormes ne font pas enfler la preuve", async () => {
    const enorme = { satzId: "gross", maId: "m01", datum: TAG, grund: "x",
      text: "x".repeat(50000), liste: Array.from({ length: 2000 }, (_, i) => ({ i, nom: `n${i}` })) };
    const z = await spiel(geste({ nom: "gross", tor: "essaiRepository.schreiben",
      kontrollen: ["GOOD ACTOR"], eingabe: enorme }));
    const brut = JSON.stringify(z.gespielt.eingabeRoh);
    expect(brut.length).toBeLessThan(2500);
    // Borné, mais pas muet : il doit DIRE qu'il a été coupé, sinon un
    // lecteur croira que le geste ne portait que cela.
    expect(brut).toMatch(/coupé|gekürzt|…/);
    expect(JSON.stringify(z.ergebnis.rueckgabe || "").length).toBeLessThan(2500);
  });

  it("④ l'empreinte garde sa vertu : deux entrées différentes ne la partagent pas", async () => {
    const a = await spiel(geste({ nom: "e1", tor: "essaiRepository.schreiben", kontrollen: ["GOOD ACTOR"] }));
    const b = await spiel(geste({ nom: "e2", tor: "essaiRepository.schreiben", kontrollen: ["GOOD ACTOR"],
      eingabe: { satzId: "e2", maId: "m02", datum: TAG, text: "autre", grund: "autre" } }));
    expect(a.gespielt.eingabe).not.toBe(b.gespielt.eingabe);
    expect(a.gespielt.eingabeRoh).not.toEqual(b.gespielt.eingabeRoh);
  });
});

// ------------------------------------------------------------
//  L'ASYMÉTRIE DU BANC, ET LE NOM QU'IL CHERCHAIT MAL
//  (15.10.2026 — correctifs ③ et M4-AUDIT:78)
// ------------------------------------------------------------
//  ③ Un vert qui affirme un REFUS vérifie TOUJOURS que rien n'a bougé
//  (`:282`, `:306`). Un vert qui affirme que L'ÉCRITURE PASSE ne consulte
//  JAMAIS `geschrieben` : il est accordé sur la seule foi de « la porte n'a
//  pas levé ». `mesure.geschrieben` est écrit sur les quatre lignes de preuve
//  et aucune ne le lit. Sur les 28 jours : 359 verts du passage, 84 sans
//  aucune écriture vue, 63 sur des portes d'ÉTAT après retrait des portes
//  d'avis — que `mitMeldungen: false` rend aveugles par construction.
//
//  Le verdict juste n'est pas un rouge : le registre affirme « l'écriture
//  passe encore », et si rien n'a été écrit l'affirmation n'est NI CONFIRMÉE
//  NI DÉMENTIE. Le banc tient déjà ce raisonnement dans l'autre sens à
//  `:376`. On ne crée pas une règle : on l'applique là où elle manque.
//
//  M4-AUDIT:78 — `treffer` comparait `e.akteur === wer` sur la chaîne brute.
//  Le banc cherche sous le LIBELLÉ (« VT2609 Projektmanager · Ruben Alt ») et
//  le journal porte le NOM (« Ruben Alt ») : 92 rouges du banc sur les 28
//  jours. La comparaison passe à `gleicherName`, l'autorité de la maison, et
//  le libellé est réduit à sa personne DES DEUX CÔTÉS — jamais d'un seul,
//  sinon on invente des égalités ailleurs. Deux cas restent rouges et le
//  doivent : le journal y enregistre un RÔLE là où il doit enregistrer une
//  personne.
// ------------------------------------------------------------
describe("LAUF 4 · le banc doit s'appliquer sa règle dans les deux sens", () => {
  it("① la règle du passage : rien d'écrit, donc on s'abstient — et elle DIT sa borne", async () => {
    const { passageOhneSchrift } = await import("../../../scripts/v10/lauf4/banc/pruefer.mjs");
    const motif = passageOhneSchrift([]);
    expect(motif).toBeTruthy();
    expect(motif).toMatch(/ni confirmé[e]? ni démenti[e]?/);
    // Une abstention qui tait sa limite se lit comme un constat : `abweichung`
    // est appelé avec `mitMeldungen: false`, donc une porte dont le seul effet
    // est un avis a un relevé vide par construction (21 des 84 cas mesurés).
    expect(motif).toMatch(/mitMeldungen/);
  });

  it("② et le vert tient dès qu'une seule clef a bougé : on n'éteint pas les vrais verts", async () => {
    const { passageOhneSchrift } = await import("../../../scripts/v10/lauf4/banc/pruefer.mjs");
    expect(passageOhneSchrift(["state:lauf4_essai"])).toBeNull();
    expect(passageOhneSchrift(["a", "b"])).toBeNull();
  });

  it("②b les quatre contrôles du passage passent par cette maison, et non chacun par la sienne", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("scripts/v10/lauf4/banc/pruefer.mjs", "utf8");
    // Une règle écrite quatre fois diverge quatre fois : c'est la dette que
    // ce fichier porte déjà ailleurs, et qu'on n'ajoute pas ici.
    // Pour CHAQUE occurrence des quatre codes, le premier `PASS` qui suit
    // doit être précédé d'un passage par la règle. C'est la formulation
    // exacte de ce qu'on veut : aucun vert du passage accordé sans elle.
    for (const code of ["W3", "V1", "M2", "G0"]) {
      const re = new RegExp(`s\\.code === "${code}"`, "g");
      let t; let n = 0;
      while ((t = re.exec(src))) {
        n++;
        const apres = src.slice(t.index);
        const jusquAuVert = apres.slice(0, apres.indexOf(", PASS,"));
        expect(jusquAuVert, `${code} (occurrence ${n}) accorde un vert sans passer par la règle`)
          .toMatch(/passageOhneSchrift/);
      }
      expect(n, `aucune branche ${code}`).toBeGreaterThan(0);
    }
  });

  it("③ « VT2609 Projektmanager · Ruben Alt » et « Ruben Alt » sont le même homme", async () => {
    const { personeDesLibelles } = await import("../../../scripts/v10/lauf4/banc/pruefer.mjs");
    expect(personeDesLibelles("VT2609 Projektmanager · Ruben Alt", "Ruben Alt")).toBe(true);
    expect(personeDesLibelles("VT2609 Lohn · Sabine Krug", "  sabine   krug ")).toBe(true);
  });

  it("④ et « Dennis Baum » n'est PAS « Fuhrpark-Manager » : ces deux rouges restent", async () => {
    const { personeDesLibelles } = await import("../../../scripts/v10/lauf4/banc/pruefer.mjs");
    // Le journal y enregistre un RÔLE là où il doit enregistrer une personne.
    // Les absorber serait éteindre le défaut au lieu de le montrer.
    expect(personeDesLibelles("VT2609 Fuhrpark · Dennis Baum", "Fuhrpark-Manager")).toBe(false);
    expect(personeDesLibelles("VT2609 qm · p-rolle-qm", "Qualitätsmanagement VT2609")).toBe(false);
  });
});

// ============================================================
//  CORRECTIF ⑤ · UNE CLOCHE RÉÉMISE SOUS LE MÊME ID SONNE QUAND MÊME.
//
//  Mesuré le 15.10 sur mon propre relevé : le 28.11,
//  `lnPostfachRepository.erwartungZuruecknehmen` a fait passer le titre de la
//  cloche des cinq profils de la vue ln de « Erwartung bestätigt » à
//  « Erwartung zurückgenommen », et mon contrôle NOTIFICATION a écrit
//  « aucun avis n'est parti ». La maison réutilise l'id EXPRÈS
//  (`ln-erwartung:<sid>:<rôle>`, postfachRepository.js:315 et :359) : une
//  cloche par Schicht et par rôle, qui porte la dernière décision.
//
//  CES TÉMOINS JOUENT LA VRAIE PORTE D'AVIS (`notificationsRepository.sende`),
//  pas une imitation : c'est elle qui décide ce que l'id veut dire.
// ============================================================
describe("correctif ⑤ — l'avis réémis sous un id déjà pris", () => {
  it("réémis AVEC un autre contenu : il est compté, et le relevé dit qu'il est réémis", async () => {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    const id = "ln-erwartung:essai-k2:lnb";
    await notificationsRepository.sende({ an: "dispo:lnb", id, typ: "ln_erwartung_bestaetigt",
      titel: "Erwartung bestätigt", text: "…", prioritaet: "normal" });
    const vor = await zustandNehmen();
    await notificationsRepository.sende({ an: "dispo:lnb", id, typ: "ln_erwartung_zurueckgenommen",
      titel: "Erwartung zurückgenommen", text: "…", prioritaet: "normal" });
    const neu = neueMeldungen(vor, await zustandNehmen()).filter((n) => n.id === id);
    // CE QUE CELA REMPLACE : [] — « aucun avis n'est parti », la cloche ayant sonné.
    expect(neu).toHaveLength(1);
    expect(neu[0].titel).toBe("Erwartung zurückgenommen");
    expect(neu[0].wieder).toBe(true);
  });

  it("réémis À L'IDENTIQUE : rien n'est compté, parce que la maison n'a rien touché", async () => {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    const id = "ln-erwartung:essai-k2-bis:lnb";
    const avis = { an: "dispo:lnb", id, typ: "ln_erwartung_bestaetigt",
      titel: "Erwartung bestätigt", text: "…", prioritaet: "normal" };
    await notificationsRepository.sende(avis);
    const vor = await zustandNehmen();
    await notificationsRepository.sende({ ...avis });
    expect(neueMeldungen(vor, await zustandNehmen()).filter((n) => n.id === id)).toHaveLength(0);
  });

  it("un id neuf reste un avis neuf, sans la marque de réémission", async () => {
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");
    const vor = await zustandNehmen();
    const id = "ln-erwartung:essai-k2-neuf:lnb";
    await notificationsRepository.sende({ an: "dispo:lnb", id, typ: "x", titel: "Neuf", text: "…" });
    const neu = neueMeldungen(vor, await zustandNehmen()).filter((n) => n.id === id);
    expect(neu).toHaveLength(1);
    expect(neu[0].wieder).toBeUndefined();
  });
});

// ============================================================
//  LES REMÈDES DE COÛT DU BAC À SABLE, ET LEURS GARDES (15.10.2026).
//
//  Venus de `claude/lauf4-banc-fini-105` (`e21c9c866`), repris ici avec deux
//  amendements. Un remède de coût qui change un jugement n'est pas un remède :
//  ces témoins tiennent ce qui ne doit pas changer.
// ============================================================
describe("le bac à sable rendu moins cher rend la même chose", () => {
  it("la copie : cycles gardés, fonction et symbole LÈVENT comme avant", async () => {
    const { tiefeKopie } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const a = { n: 1 }; a.moi = a; a.liste = [a, { x: a }];
    const c = tiefeKopie(a);
    // Sans la carte `vu`, ceci déborderait la pile : un rouge FABRIQUÉ.
    expect(c.moi).toBe(c);
    expect(c.liste[0]).toBe(c);
    expect(c.liste[1].x).toBe(c);
    // La garde de `structuredClone` n'est pas désarmée : un monde impossible
    // se dit tout de suite au lieu de traverser le banc en silence.
    expect(() => tiefeKopie({ f: () => 1 })).toThrow();
    expect(() => tiefeKopie({ s: Symbol("x") })).toThrow();
  });

  it("la copie : l'immuable est partagé, le mutable ne l'est jamais", async () => {
    const { tiefeKopie } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const texte = "data:application/pdf;base64,JVBERi0xLjQ=";
    const x = { texte, objet: { a: 1 }, tab: [{ b: 2 }], date: new Date("2026-11-26T12:30:00Z") };
    const c = tiefeKopie(x);
    expect(c.texte).toBe(texte);          // une chaîne est immuable : la partager est sûr
    expect(c.objet).not.toBe(x.objet);
    expect(c.tab[0]).not.toBe(x.tab[0]);
    expect(c.date).not.toBe(x.date);
    expect(c.date.getTime()).toBe(x.date.getTime());
    expect(c).toEqual(structuredClone(x));
  });

  it("le pré-contrôle d'identifiant ne change AUCUN jugement de `kanonisch`", async () => {
    const { kanonisch } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    // Ce qui était un id le reste…
    expect(kanonisch("3739c241-d11a-4a3f-93c1-451f0339e24f")).toBe("<id>");
    expect(kanonisch("s1-mwx32u80-8-oeucvl")).toBe("<id>");
    expect(kanonisch("nx-1764140700000-ab12cd")).toBe("<id>");
    // …et ce qui n'en était pas non plus, y compris la pièce de 1,68 Mo dont
    // le « : » du quatrième caractère suffit désormais à trancher.
    expect(kanonisch("data:application/pdf;base64,JVBERi0xLjQ=")).toBe("data:application/pdf;base64,JVBERi0xLjQ=");
    expect(kanonisch("VT2609-U01 Mannheim")).toBe("VT2609-U01 Mannheim");
    expect(kanonisch("file:doku-y2ucblv")).toBe("file:doku-y2ucblv");
  });

  it("AMENDEMENT : l'empreinte mémoïsée rend son invariant EXIGIBLE, pas supposé", async () => {
    const { fussabdruck } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const z = { mem: { "state:x": { a: 1 } }, meldungen: [] };
    const un = fussabdruck(z);
    expect(un["state:x"]).toBeTruthy();
    // CE QUE CELA REMPLACE : l'écriture passait, et la seconde empreinte
    // rendait la PÉRIMÉE — le banc disait « rien n'a bougé » sur un monde qui
    // avait bougé. Un faux vert silencieux, sur la garde qui sert à les
    // attraper. Désormais le monde pris est gelé en surface : ça LÈVE.
    expect(() => { z.mem["state:neuf"] = { b: 2 }; }).toThrow(TypeError);
    expect(() => { z.mem["state:x"] = { a: 9 }; }).toThrow(TypeError);
    expect(() => { delete z.mem["state:x"]; }).toThrow(TypeError);
    // Et un monde MODIFIÉ est un objet NEUF : son empreinte diffère.
    const neuf = { mem: { ...z.mem, "state:x": { a: 2 } }, meldungen: [] };
    expect(fussabdruck(neuf)["state:x"]).not.toBe(un["state:x"]);
  });

  it("l'empreinte réutilisée : même texte qu'au premier calcul, et toute différence se voit, même en profondeur, même sur l'objet d'hier", async () => {
    const { fussabdruck, kanonisch, strenggleich } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const wert = () => ({ b: [1, { t: "x", ts: "2026-12-24T10:00:00Z" }], a: { "s1-mwx32u80-8-oeucvl": { z: 1 } }, leer: null, weg: undefined });
    const f = (v, meldungen = []) => fussabdruck({ mem: { "state:probe1224": v }, meldungen })["state:probe1224"];
    const soll = JSON.stringify(kanonisch(wert()));
    expect(f(wert())).toBe(soll); expect(f(wert())).toBe(soll);
    const spaeter = wert(); expect(f(spaeter)).toBe(soll);
    spaeter.b[1].t = "y"; expect(f(spaeter)).toBe(JSON.stringify(kanonisch(spaeter))); expect(f(spaeter)).not.toBe(soll);
    for (const anders of [{ ...wert(), b: [1] }, { ...wert(), leer: 0 }, { ...wert(), b: { 0: 1, 1: wert().b[1] } }, { ...wert(), neu: undefined }])
      expect(f(anders)).toBe(JSON.stringify(kanonisch(anders)));
    expect(f(wert())).toBe(soll);
    const m = (titel) => fussabdruck({ mem: {}, meldungen: [{ id: "n1", titel }] })["<meldungen>"];
    expect(m("A")).toBe(m("A")); expect(m("A")).not.toBe(m("B"));
    expect(strenggleich({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(false);
    expect(strenggleich({ d: new Date(0) }, { d: new Date(0) })).toBe(false);   // forme inconnue : recalculée
    expect(strenggleich([NaN, undefined], [NaN, undefined])).toBe(true); expect(strenggleich([undefined], [null])).toBe(false); expect(strenggleich([0], [-0])).toBe(false);
  });
});

// ============================================================
//  CORRECTIF ⑦ — UN FILTRE SILENCIEUX EST PIRE QU'UN ROUGE.
//
//  `LESER` est indexé par la CLEF de l'écran (sept lecteurs) ; le geste nomme
//  souvent autre chose. La ligne d'avant écartait ces lectures SANS LE DIRE,
//  puis la règle stricte du magasin s'appliquait à une trace que le Rückweg
//  garde EXPRÈS. Mesuré : 1 126 lectures ont un lecteur, 12 218 étaient
//  écartées en silence.
// ============================================================
describe("correctif ⑦ — la lecture écartée se DIT", () => {
  it("la liste des écrans sans lecteur se calcule, et « absent » reste hors du compte", async () => {
    const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    const lesen = [
      { schirm: "plan" }, { schirm: "Leistungsnachweise" }, { schirm: "lohnmonat" },
      { schirm: "ln", zustand: "absent" },
    ];
    const lesbar = lesen.filter((l) => l.zustand !== "absent");
    const ohneLeser = [...new Set(lesbar.filter((l) => !LESER[l.schirm]).map((l) => l.schirm))];
    // « plan » a son lecteur ; les deux autres NON, et il faut le dire.
    expect(ohneLeser).toEqual(["Leistungsnachweise", "lohnmonat"]);
    // Une lecture déclarée « absent » n'entre pas dans le compte : le geste
    // dit lui-même qu'il n'y a rien à relire.
    expect(ohneLeser).not.toContain("ln");
  });

  it("LE TÉMOIN QUI MORD : le contrôle NOMME ce qu'il a perdu avant de juger au magasin", async () => {
    const { readFileSync } = await import("node:fs");
    const txt = readFileSync("scripts/v10/lauf4/banc/pruefer.mjs", "utf8");
    // Le filtre ne doit plus jeter en silence : la liste perdue est calculée…
    expect(txt).toContain("const ohneLeser = [...new Set(lesbar.filter((l) => !LESER[l.schirm])");
    // …portée dans la mesure, pour qu'un relevé la garde…
    expect(txt).toContain("mesure.ohneLeser = ohneLeser;");
    // …et dite dans le motif, avec le nom des écrans.
    expect(txt).toContain("le banc n'a AUCUN lecteur pour");
    // Et un rouge jugé au magasin SANS lecteur devient une abstention, jamais
    // une accusation : c'est la bascule que ce correctif tient.
    expect(txt).toContain('? r("RÜCKWEG", NS, s.text, `${inverse} ne remet pas l\'état du magasin');
    // Et la phrase d'origine reste INTACTE quand rien n'a été perdu.
    expect(txt).toContain('`${inverse} ne remet pas l\'état d\'avant : ${ab.details.join(" ; ")}`');
  });

  it("les deux VRAIS homonymes sont nommés, et PAS devinés", async () => {
    const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
    // Mesuré sur tout le Drehbuch : « lohnmonat » (369 lectures) et
    // « Wochenplan » (8) sont le même mot qu'une clef, dans une autre
    // écriture. On ne les ALIASE PAS ici : rapprocher un libellé d'une clef
    // par ressemblance est exactement le piège de la table `--banc-anker`,
    // où « plan » désigne deux écrans différents. Le banc DIT qu'il n'a pas
    // de lecteur ; c'est à l'écrivain du geste de nommer la clef.
    expect(LESER["lohn-monat"]).toBeTypeOf("function");
    expect(LESER.wochenplan).toBeTypeOf("function");
    expect(LESER.lohnmonat).toBeUndefined();
    expect(LESER.Wochenplan).toBeUndefined();
  });
});

// ============================================================
//  LE PIÈGE SYMÉTRIQUE, RENDU VISIBLE PAR D3 (15.10.2026).
//
//  Sa mise en garde est juste et je la garde telle quelle : en rendant
//  visible « cloche REMPLACÉE », un correctif maladroit pourrait rendre
//  invisible « AUCUNE cloche » — et cacher de vrais défauts au lieu d'en
//  inventer. Les deux cas doivent rester DEUX.
// ============================================================
describe("les deux cas restent deux : une absence n'est pas un envoi", () => {
  it("aucune cloche : rien n'est compté, le manque reste un manque", async () => {
    const { neueMeldungen } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const avis = { id: "x:1", an: "dispo:lnb", typ: "a", titel: "T", created_at: "2026-11-26T08:00:00.000Z" };
    // Le monde ne bouge pas : la porte n'a sonné nulle part.
    expect(neueMeldungen({ meldungen: [avis] }, { meldungen: [avis] })).toEqual([]);
    // Et un monde vide des deux côtés ne fabrique rien non plus.
    expect(neueMeldungen({ meldungen: [] }, { meldungen: [] })).toEqual([]);
    // C'est ce vide que NOTIFICATION lit comme « aucun avis n'est parti » :
    // le manque reste visible, et il doit le rester.
  });

  it("cloche remplacée : comptée, et marquée comme réémise", async () => {
    const { neueMeldungen } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const vieux = { id: "x:1", an: "dispo:lnb", typ: "a", titel: "Avant", created_at: "2026-11-26T08:00:00.000Z" };
    const neuf = { ...vieux, typ: "b", titel: "Après", created_at: "2026-11-26T09:00:00.000Z" };
    const r = neueMeldungen({ meldungen: [vieux] }, { meldungen: [neuf] });
    expect(r).toHaveLength(1);
    expect(r[0].wieder).toBe(true);
  });

  it("LA DATE SEULE NE FAIT PAS UN ENVOI : c'est la règle de l'app, pas la mienne", async () => {
    const { neueMeldungen } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");
    const vieux = { id: "x:1", an: "dispo:lnb", typ: "a", titel: "T", created_at: "2026-11-26T08:00:00.000Z" };
    // `meldungUnveraendert` exclut `created_at` et rien d'autre
    // (notifications/repository.js:318). Le banc suit cette exclusion-là,
    // parce que c'est elle que `sende` consulte.
    expect(neueMeldungen({ meldungen: [vieux] }, { meldungen: [{ ...vieux, created_at: "2026-12-01T00:00:00.000Z" }] }))
      .toEqual([]);
  });
});
