// ============================================================
//  P3 P101 · part 1 · couloir RAPPELS, 14.11.2026 — LA DIRECTION RETIRE UN
//  MESSAGE ABUSIF DE « ALLE MITARBEITER ». PART CLIENT.
//
//  LA DÉCISION. M4 (12:12Z) a confirmé la part 1 du plan contre le verdict du
//  lot t2-droits, avec QUATRE conditions, et elles sont toutes tenues ici :
//  clé AUS ; le retrait est un MASQUAGE MARQUÉ (état + auteur + heure, au
//  journal), JAMAIS un DELETE ; réservé à la direction ; SQL par A.mig,
//  client par moi, quatre yeux par a2-droits.
//
//  LE CONSTAT. Le fil « Alle Mitarbeiter » (public.team_alle_nachrichten)
//  n'avait qu'UNE modération : `team_alle_zurueckziehen(id)`, par laquelle
//  l'AUTEUR retire SON message. Personne d'autre ne pouvait retirer un
//  message, même abusif. Côté écran, l'entrée « Für alle löschen » de
//  KommTeam ne paraît que sur `mein` (Blase, l.308) : la direction n'avait
//  donc aucun geste sur le message d'un autre.
//
//  LE SERVEUR EST POSÉ (A.mig, 20261113433745, v2 acceptée aux quatre yeux) :
//    public.team_alle_entfernen(p_id text, p_grund text default null) → boolean
//      · interrupteur AUS → 42501 ; sans le droit sonder.vollzugriff → 42501 ;
//      · p_grund facultatif, 1-500 signes après btrim, sinon 22023 ; il va AU
//        JOURNAL seulement (team.alle.entfernt), jamais à l'écran des lecteurs ;
//      · UPDATE de la seule ligne : zurueckgezogen_am = coalesce(…, now()),
//        entfernt_von = auth.uid(), entfernt_am = now(). LE TEXTE RESTE EN BASE
//        (preuve) ; aucun lecteur ne le rend plus ;
//      · rend true si la ligne vient d'être marquée, false si id inconnue ou
//        déjà retirée par la direction — rejouable, pas de second journal.
//
//  CE QUE CE BANC TIENT : le MIROIR client de ce contrat, et rien de plus. Il
//  ne joue aucun serveur (le banc SQL d'A.mig le fait,
//  src/__tests__/t42-sql/p101-alle-entfernen-leitung-pglite.test.js). Il tient
//  le droit, l'interrupteur, le motif, les deux issues et chaque message
//  d'erreur — pour que l'écran ne promette JAMAIS un geste que le serveur
//  refuserait, et ne taise jamais un refus.
//
//  SOUS AUS (la clé est absente de read_from aujourd'hui) : le geste n'est pas
//  offert, et l'écran ne change pas d'un signe. C'est la clause ①.
//  AUCUN NOM DE RÔLE ÉCRIT ICI : le droit se lit dans la matrice
//  (hatRecht('sonder.vollzugriff')), comme au serveur — rollen-inventar-wache.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ALLE_ENTFERNEN_SCHALTER, ALLE_ENTFERNEN_RECHT, ALLE_ENTFERNEN_GRUND_MAX,
  darfAlleEntfernen, entfernbar, entfernenGrund, entfernenFehlerText, entfernenErgebnisText }
  from "../../modules/chat/alleEntfernen.js";
import { teamServer } from "../../modules/chat/teamRechte.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";   // l'inventaire des noms, pris à la maison : aucun nom écrit ici
import { standardRollen } from "../../lib/rechteKatalog.js";    // le standard du droit, source unique de la maison

const fremd = { id: "a1", mein: false, zurueckgezogen: false };
const mien = { id: "a2", mein: true, zurueckgezogen: false };
const weg = { id: "a3", mein: false, zurueckgezogen: true };

describe("P101p1 ① sous AUS, aucun geste — l'écran d'aujourd'hui", () => {
  it("personne ne retire rien, pas même la direction", () => {
    for (const d of ["master", "chefin", "verwaltung", "teamleiter", "mitarbeiter", "", null])
      expect(darfAlleEntfernen(d, { an: false }), String(d)).toBe(false);
  });

  it("et le message étranger n'est pas « retirable » puisque le droit manque", () => {
    expect(entfernbar(fremd, { drole: "master", an: false })).toBe(false);
  });
});

describe("P101p1 ② sous EIN, le droit — et PAS un nom de rôle", () => {
  it("le droit lu est sonder.vollzugriff, celui du serveur", () => {
    expect(ALLE_ENTFERNEN_RECHT).toBe("sonder.vollzugriff");
  });

  it("aux droits standard, les porteurs du droit l'ont ; les autres non", () => {
    // Le standard de ce droit est celui du CATALOGUE de la maison
    // (rechteKatalog.js, `standard` de sonder.vollzugriff) : on ne le recopie
    // pas ici, on le LIT. Ainsi la porte suit la maison, et le jour où le
    // propriétaire change ce standard, ce banc le suit sans retouche.
    const std = standardRollen(ALLE_ENTFERNEN_RECHT);
    expect(Array.isArray(std) && std.length > 0, "le droit a son standard au catalogue").toBe(true);
    for (const d of std) expect(darfAlleEntfernen(d, { an: true }), d).toBe(true);
    const dehors = [...new Set(Object.values(ROLLE_ZU_DROLE))].filter((d) => !std.includes(d));
    expect(dehors.length, "il reste des profils hors du standard à éprouver").toBeGreaterThan(0);
    for (const d of dehors) expect(darfAlleEntfernen(d, { an: true }), d).toBe(false);
  });

  it("sans profil, rien : on ne devine pas un droit", () => {
    for (const d of [null, undefined, "", "   ", 0, "erfunden"])
      expect(darfAlleEntfernen(d, { an: true }), String(d)).toBe(false);
  });
});

describe("P101p1 ③ sur QUEL message le geste s'offre", () => {
  it("le message d'un AUTRE, pas encore retiré : oui", () => {
    expect(entfernbar(fremd, { drole: "master", an: true })).toBe(true);
  });

  it("son propre message : non — il a déjà « Für alle löschen »", () => {
    expect(entfernbar(mien, { drole: "master", an: true })).toBe(false);
  });

  it("un message DÉJÀ retiré : non — on ne retire pas deux fois", () => {
    expect(entfernbar(weg, { drole: "master", an: true })).toBe(false);
  });

  it("rien qui ne soit un message ne devient un geste", () => {
    for (const n of [null, undefined, {}, { mein: false }])
      expect(entfernbar(n, { drole: "master", an: true }), JSON.stringify(n)).toBe(false);
  });
});

describe("P101p1 ④ le motif : facultatif, borné à 500, et il va au JOURNAL", () => {
  it("la borne est celle du serveur", () => {
    expect(ALLE_ENTFERNEN_GRUND_MAX).toBe(500);
  });

  it("vide ou blanc = pas de motif (null), et c'est permis", () => {
    for (const r of ["", "   ", null, undefined])
      expect(entfernenGrund(r), String(r)).toEqual({ grund: null, fehler: "" });
  });

  it("un motif est resserré, comme btrim au serveur", () => {
    expect(entfernenGrund("  Beleidigung  ")).toEqual({ grund: "Beleidigung", fehler: "" });
  });

  it("500 signes passent, 501 sont REFUSÉS AVANT l'appel — avec le mot du serveur", () => {
    expect(entfernenGrund("x".repeat(500))).toEqual({ grund: "x".repeat(500), fehler: "" });
    const trop = entfernenGrund("x".repeat(501));
    expect(trop.grund).toBe(null);
    expect(trop.fehler).toMatch(/höchstens 500 Zeichen/);
  });
});

describe("P101p1 ⑤ les deux issues, et chaque refus DIT quelque chose", () => {
  it("true = retiré maintenant ; false = id inconnue ou déjà retiré", () => {
    expect(entfernenErgebnisText(true)).toMatch(/entfernt/i);
    expect(entfernenErgebnisText(false)).toMatch(/schon|nicht/i);
  });

  it("42501 : le refus du droit ou de l'interrupteur se dit, il ne se tait pas", () => {
    const t = entfernenFehlerText({ code: "42501", message: "Keine Berechtigung" });
    expect(t.length).toBeGreaterThan(0);
    expect(t).not.toMatch(/undefined|\[object/);
  });

  it("22023 : le motif trop long se dit, et nomme la borne", () => {
    expect(entfernenFehlerText({ code: "22023", message: "Grund zu lang" })).toMatch(/500/);
  });

  it("une panne sans code ne se déguise pas en refus de droit", () => {
    const t = entfernenFehlerText(new Error("Failed to fetch"));
    expect(t).not.toMatch(/Berechtigung/);
    expect(t.length).toBeGreaterThan(0);
  });
});

describe("P101p1 ⑥ la porte serveur est appelée avec les BONS arguments, et elle garde son code", () => {
  it("teamServer.alleEntfernen existe et nomme la rpc du serveur", () => {
    expect(typeof teamServer.alleEntfernen).toBe("function");
    const SRC = readFileSync(new URL("../../modules/chat/teamRechte.js", import.meta.url), "utf8");
    expect(SRC).toMatch(/"team_alle_entfernen"/);
    expect(SRC).toMatch(/p_id: id, p_grund: grund/);
    // le code d'erreur du serveur DOIT survivre : sinon 42501 et 22023 se
    // confondent avec une panne de réseau.
    expect(SRC).toMatch(/\.code = /);
  });

  it("aucun DELETE, aucun nom de table, aucun nom de rôle dans la règle", () => {
    const R = readFileSync(new URL("../../modules/chat/alleEntfernen.js", import.meta.url), "utf8");
    const code = R.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    for (const mot of ["delete", "team_alle_nachrichten", "administrator", "geschaeftsfuehrung"])
      expect(code.toLowerCase(), mot).not.toMatch(new RegExp(mot.toLowerCase()));
    expect((code.match(/"chat:alle_entfernen_leitung"/g) || []).length).toBe(1);
    expect(code).toMatch(/schalterAn\(ALLE_ENTFERNEN_SCHALTER\)/);
  });
});

describe("P101p1 ⑦ l'interrupteur et sa fiche", () => {
  it("la clé est celle de la migration", () => {
    expect(ALLE_ENTFERNEN_SCHALTER).toBe("chat:alle_entfernen_leitung");
  });

  it("la fiche existe, nomme la clé, le droit et le journal", () => {
    const f = readFileSync(new URL("../../../docs/schalter/chat-alle-entfernen-leitung.md", import.meta.url), "utf8");
    expect(f).toMatch(/chat:alle_entfernen_leitung/);
    expect(f).toMatch(/sonder\.vollzugriff/);
    expect(f).toMatch(/team\.alle\.entfernt/);
  });
});

describe("P101p1 ⑧ AUCUN nom de rôle en dur — le témoin de rollen-inventar-wache", () => {
  // 14.11, correctif demandé par M4 (14:05Z) : mon premier jet portait une
  // liste littérale sous le nom STANDARD, ce qui contredisait mon propre RENDU
  // et faisait doublon avec le catalogue. `rollen-inventar-wache` l'a dit par
  // commande, à la ligne : « src/modules/chat/alleEntfernen.js:44 STANDARD =
  // [...] ». Ce témoin tient la place désormais, pour que la faute ne revienne pas.
  const SRC = readFileSync(new URL("../../modules/chat/alleEntfernen.js", import.meta.url), "utf8");
  const code = SRC.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  /** Tous les noms de la maison : les rôles du serveur ET les profils de l'écran. */
  const NAMEN = [...new Set([...Object.keys(ROLLE_ZU_DROLE), ...Object.values(ROLLE_ZU_DROLE)])];

  it("le décor tient : l'inventaire de la maison n'est pas vide", () => {
    expect(NAMEN.length).toBeGreaterThan(10);
  });

  it("aucun nom de profil ni de rôle serveur n'apparaît dans la règle", () => {
    const trouves = NAMEN.filter((n) => code.includes('"' + n + '"') || code.includes("'" + n + "'"));
    expect(trouves, "rollen-inventar-wache refuse un droit accroché à un nom de rôle").toEqual([]);
  });

  it("le droit se lit SANS repli écrit : hatRecht(recht, profil), deux arguments", () => {
    expect(code).toMatch(/hatRecht\(ALLE_ENTFERNEN_RECHT,\s*d\)/);
    expect(code, "aucun troisième argument : le standard vient du catalogue")
      .not.toMatch(/hatRecht\(ALLE_ENTFERNEN_RECHT,\s*d\s*,/);
  });

  it("et le verdict ne change pas : le catalogue porte déjà ce standard", () => {
    // C'est ce qui rend le retrait du littéral SANS effet : standardRollen lit
    // rechteKatalog.js, où `sonder.vollzugriff` a son `standard`. Le littéral
    // était une copie, pas une source.
    const std = standardRollen(ALLE_ENTFERNEN_RECHT);
    expect(std, "le catalogue, pas une copie").not.toBe(null);
    expect(std.length).toBeGreaterThan(0);
  });
});
