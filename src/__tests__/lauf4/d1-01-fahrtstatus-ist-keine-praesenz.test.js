// ============================================================
//  LAUF 4 · LOT D1 · DÉFAUT ① — UN ÉTAT DE TRAJET N'EST PAS UNE PRÉSENCE.
//
//  LE DÉFAUT, TEL QUE M4 L'A RANGÉ (`BEFUNDE-M4.jsonl`, constat ④,
//  `src/modules/zeitbefund/adapter.js:184`, classe `defaut-app`) : la branche
//  ③ du Zeitbefund recopie `aw.st` — la valeur brute de `state:anwesen` — dans
//  `zb.praesenz.status` sans demander si ce mot est une présence. Trois
//  valeurs vivent dans cette même clé sans en être une : `unterwegs`,
//  `vorort`, `feierabend` — l'état de DÉPLACEMENT du téléphone, nommé
//  `FAHRT_STATUS` (einbindung.js:58) et exclu de `PRAESENZ_STATUS`
//  (logic.js:68).
//
//  CE QUE ÇA COÛTE, MESURÉ PAR LE BANC DE CONSTAT DE M4
//  (`befunde-04-fahrtstatus-als-praesenz.test.js`) : `wasFehlt` (logic.js:336)
//  ne réclame la présence que sur le mot exact `offen`. Avec `unterwegs` la
//  journée passe pour RENSEIGNÉE — `abschlussHindernis` rend `erlaubt: true`,
//  `namen: []`, et les heures réelles ne sont plus réclamées — pendant que
//  l'écran, lui, affiche « noch offen ». Deux lecteurs du même champ se
//  contredisent, et c'est la clôture du mois qui gagne.
//
//  CE BANC-CI N'EST PAS LE CONSTAT : C'EST LA GARDE.
//  Le banc de M4 épingle le code DÉFECTUEUX et il est donc vert tant que le
//  défaut vit. Celui-ci épingle la RÈGLE, et il est donc ROUGE tant que le
//  défaut vit :
//   ① la branche ③ ne recopie un mot dans `praesenz.status` que s'il est une
//      présence — une LISTE BLANCHE (`PRAESENZ_STATUS`), jamais une liste
//      noire des trois mots du jour : le quatrième mot qu'un téléphone
//      inventera demain doit tomber du bon côté sans qu'on y retouche ;
//   ② l'état de trajet n'est pas PERDU pour autant — il se range à part, sous
//      `zb.fahrt`, et le miroir (`zurueckInAlteSchluessel`) le repose tel
//      quel : l'aller-retour de l'adaptateur doit se refermer (en-tête du
//      fichier, l.17), sinon corriger la lecture effacerait la donnée du
//      téléphone à la première écriture ;
//   ③ la journée reste à réclamer, et la clôture NOMME l'homme ;
//   ④ le geste de masse « tous présents » ne le saute plus comme
//      « schon qualifiziert » : personne ne l'a qualifié.
//
//  ON NE REMONTE AUCUN CHIFFRE ET ON NE CONTOURNE AUCUNE GARDE : la porte de
//  Z1 (`anwesenAuftrag`, einbindung.js:148) refuse déjà ces trois mots en
//  ÉCRITURE, et ce banc exige qu'elle continue de les refuser. Le trou était
//  en LECTURE, et c'est la lecture qu'on répare.
//
//  MÉTHODE. `zeitbefundAus` (adapter.js) est pur : une semaine vivante, un
//  `state:anwesen` porteur d'un état de trajet, et on relit le Zeitbefund
//  produit, ce qui lui manque, ce que la clôture en conclut, ce que le geste
//  de masse en fait et ce que le miroir repose. Chaque règle a son témoin
//  contraire.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// T41 · P1 P19 : les deux corrections D1 sont sous read_from["zeit:schicht_fahrt_nachtrag"] (AUS par défaut).
// Ce banc les joue AN ; le dernier bloc rejoue AUS (le comportement d'aujourd'hui, inchangé).
const SCH = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => { const o = await orig();
  return { ...o, schalterAn: (d) => (d === "zeit:schicht_fahrt_nachtrag" ? SCH.an : o.schalterAn(d)) }; }); import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; schalterLeserSetzen(() => ({ "zeit:schicht_fahrt_nachtrag": SCH.an ? "an" : "aus" })); /* 15.11.2026 · VERLAUF n°4 : le module lit désormais le drapeau par le LECTEUR PUR de lib/schalterKarte.js (t40-regel-graph-rein). Dans l app, backendFlag.js pose ce lecteur ; ici, c est ce banc qui le pose, sur SA source, inchangée. La doublure de backendFlag reste pour les autres modules de ce banc. */
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { zeitbefundAus, zurueckInAlteSchluessel } from "../../modules/zeitbefund/adapter.js";
import { PRAESENZ_STATUS, praesenzMeta, wasFehlt, offeneNamen } from "../../modules/zeitbefund/logic.js";
import { FAHRT_STATUS, OHNE_ZEITBEFUND_STATUS, anwesenAuftrag } from "../../modules/zeitbefund/einbindung.js";
import { abschlussHindernis, zeilenAus, kastenAnwesendAuftrag,
  SPRUNG_SCHON_QUALIFIZIERT } from "../../modules/zeitbefund/zeiterfassung.js";

const ADAPTER = readFileSync(new URL("../../modules/zeitbefund/adapter.js", import.meta.url), "utf8");

const WEEKTAG = "23.11-29.11.26";
const NAME = "Hasan Yildiz";
const BAUSTELLE = "B01 Mainz";
const TS = "2026-11-25T06:40:00.000Z";

/** Un mot qu'aucune des deux listes ne connaît : la garde doit le traiter
 *  comme les trois autres, sinon c'est une liste noire déguisée. */
const UNBEKANNT = "rollt_noch";

/** Une semaine vivante : mercredi 25.11, une personne, 07:00–15:00. */
function woche() {
  const b = emptyBlock();
  b.titles[2] = BAUSTELLE;
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "DB Netz" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag: WEEKTAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}

/** La clé de `state:anwesen` pour cette case — celle que l'adapter lit. */
function schluessel(w) {
  const e = weekEinsaetze(w).find((x) => x && x.name === NAME);
  expect(e, "l'Einsatz de la fixture").toBeTruthy();
  return e.id;
}

/** Le Zeitbefund de cette case, avec la valeur brute donnée dans
 *  `state:anwesen`. `null` = magasin muet ; une chaîne = l'ancienne forme
 *  nue (App.jsx l. 13595), qui doit passer la même garde. */
function befund(st, { alsText = false } = {}) {
  const w = woche();
  const anwesen = st == null ? {}
    : { [schluessel(w)]: alsText ? st : { st, ts: TS } };
  const liste = zeitbefundAus({ week: w, anwesen });
  const zb = liste.find((x) => x.person && x.person.name === NAME);
  expect(zb, "le Zeitbefund de " + NAME).toBeTruthy();
  return zb;
}

/** Le Zeitbefund avec son constat de réalisation déjà posé — pour juger la
 *  PRÉSENCE seule, sans que `durchfuehrung` masque la mesure. */
const befundet = (zb) => ({ ...zb,
  durchfuehrung: { ...zb.durchfuehrung, status: "durchgefuehrt" } });

// ------------------------------------------------------------
//  ① LA GARDE DE LECTURE — UNE LISTE BLANCHE, NOMMÉE
// ------------------------------------------------------------
describe("① La branche ③ ne prend un mot que s'il est une présence", () => {
  it("les trois états de trajet ne deviennent PAS un statut de présence", () => {
    for (const st of FAHRT_STATUS) {
      const zb = befund(st);
      expect(zb.praesenz.status, st).toBe("offen");
      expect(PRAESENZ_STATUS, st).toContain(zb.praesenz.status);
    }
  });

  it("un mot qu'aucune liste ne connaît tombe du même côté (liste blanche)", () => {
    expect(PRAESENZ_STATUS).not.toContain(UNBEKANNT);
    expect(FAHRT_STATUS).not.toContain(UNBEKANNT);
    expect(befund(UNBEKANNT).praesenz.status).toBe("offen");
  });

  it("l'ancienne forme NUE passe la même garde", () => {
    expect(befund("unterwegs", { alsText: true }).praesenz.status).toBe("offen");
    expect(befund("anwesend", { alsText: true }).praesenz.status).toBe("anwesend");
  });

  it("TÉMOINS CONTRAIRES : les trois vraies présences entrent intactes", () => {
    expect(befund("anwesend").praesenz.status).toBe("anwesend");
    expect(befund("abwesend").praesenz.status).toBe("abwesend");
    expect(befund("offen").praesenz.status).toBe("offen");
    expect(befund(null).praesenz.status).toBe("offen");
    // Et une présence garde son horodatage : la garde filtre, elle n'ampute pas.
    expect(befund("anwesend").praesenz.ts).toBe(TS);
  });

  it("la garde se lit par la LISTE de logic.js, pas par trois mots recopiés", () => {
    // Doctrine S-072 : deux listes pour un seul fait divergent toujours.
    expect(ADAPTER).toMatch(/PRAESENZ_STATUS/);
    expect(ADAPTER, "les trois mots ne sont pas recopiés ici")
      .not.toMatch(/"unterwegs"|"vorort"|"feierabend"/);
  });
});

// ------------------------------------------------------------
//  ② L'ÉTAT DE TRAJET N'EST PAS PERDU — IL EST RANGÉ À PART
// ------------------------------------------------------------
describe("② L'état de trajet voyage sous son propre nom", () => {
  it("il se retrouve dans `zb.fahrt`, avec son horodatage", () => {
    for (const st of FAHRT_STATUS) {
      const zb = befund(st);
      expect(zb.fahrt, st).toBeTruthy();
      expect(zb.fahrt.status, st).toBe(st);
      expect(zb.fahrt.ts, st).toBe(TS);
    }
    expect(befund(UNBEKANNT).fahrt.status).toBe(UNBEKANNT);
  });

  it("TÉMOINS CONTRAIRES : une présence ou un magasin muet ne font pas de trajet", () => {
    expect(befund("anwesend").fahrt).toBeNull();
    expect(befund("abwesend").fahrt).toBeNull();
    expect(befund(null).fahrt).toBeNull();
  });

  it("L'ALLER-RETOUR SE REFERME : le miroir repose l'état de trajet tel quel", () => {
    for (const st of FAHRT_STATUS) {
      const spiegel = zurueckInAlteSchluessel(befund(st));
      expect(spiegel.anwesen.wert, st).toBeTruthy();
      expect(spiegel.anwesen.wert.st, st).toBe(st);
      expect(spiegel.anwesen.wert.ts, st).toBe(TS);
    }
    // L'ancienne forme nue repart nue : le miroir ne change pas de forme.
    expect(zurueckInAlteSchluessel(befund("unterwegs", { alsText: true })).anwesen.wert)
      .toBe("unterwegs");
  });

  it("TÉMOINS CONTRAIRES du miroir : muet reste muet, présence reste présence", () => {
    expect(zurueckInAlteSchluessel(befund(null)).anwesen.wert).toBeNull();
    expect(zurueckInAlteSchluessel(befund("offen")).anwesen.wert).toBeNull();
    expect(zurueckInAlteSchluessel(befund("anwesend")).anwesen.wert.st).toBe("anwesend");
  });
});

// ------------------------------------------------------------
//  ③ LA JOURNÉE RESTE À RÉCLAMER, ET LA CLÔTURE NOMME L'HOMME
// ------------------------------------------------------------
describe("③ La clôture du mois ne croit plus la présence connue", () => {
  it("`wasFehlt` réclame la présence pour les trois états de trajet", () => {
    for (const st of FAHRT_STATUS) expect(wasFehlt(befund(st)), st).toContain("praesenz");
  });

  it("et la clôture BLOQUE en nommant la personne", () => {
    for (const st of FAHRT_STATUS) {
      const zb = befundet(befund(st));
      const h = abschlussHindernis({ zeitbefunde: [zb], monat: "2026-11" });
      expect(h.erlaubt, st).toBe(false);
      expect(h.namen, st).toEqual([NAME]);
      expect(h.anzahl, st).toBe(1);
      expect(offeneNamen([zb]), st).toEqual([NAME]);
    }
  });

  it("TÉMOIN CONTRAIRE : une présence constatée avec ses heures laisse clore", () => {
    const zb = { ...befundet(befund("anwesend")),
      ist: { von: "07:00", bis: "15:00", abgleich: "ok", planNetto: 480 } };
    expect(wasFehlt(zb)).toEqual([]);
    const h = abschlussHindernis({ zeitbefunde: [zb], monat: "2026-11" });
    expect(h.erlaubt).toBe(true);
    expect(h.namen).toEqual([]);
  });

  it("LA CONTRADICTION EST LEVÉE : l'écran et la clôture disent le même mot", () => {
    for (const st of FAHRT_STATUS) {
      const zb = befund(st);
      expect(praesenzMeta(zb.praesenz.status).wort, st).toBe("noch offen");
      expect(praesenzMeta(zb.praesenz.status).chip, st).toBe("slate");
      expect(wasFehlt(zb), st).toContain("praesenz");
    }
  });
});

// ------------------------------------------------------------
//  ④ LE GESTE DE MASSE NE SAUTE PLUS L'HOMME EN ROUTE
// ------------------------------------------------------------
describe("④ « Tous présents » reprend la ligne que personne n'a qualifiée", () => {
  const kasten = (zb) => ({ zeilen: zeilenAus({ zeitbefunde: [zb] }) });

  it("l'homme en route reçoit son ordre, et n'est pas déclaré déjà qualifié", () => {
    for (const st of FAHRT_STATUS) {
      const r = kastenAnwesendAuftrag(kasten(befund(st)));
      expect(r.uebersprungen, st).toEqual([]);
      expect(r.auftraege.map((a) => a.person.name), st).toEqual([NAME]);
      expect(r.auftraege[0].status, st).toBe("anwesend");
    }
  });

  it("TÉMOIN CONTRAIRE : une présence DÉJÀ qualifiée reste sautée", () => {
    const r = kastenAnwesendAuftrag(kasten(befund("anwesend")));
    expect(r.auftraege).toEqual([]);
    expect(r.uebersprungen).toEqual([{ name: NAME, grund: SPRUNG_SCHON_QUALIFIZIERT }]);
  });
});

// ------------------------------------------------------------
//  ⑤ LA PORTE D'ÉCRITURE DE Z1 REFUSE TOUJOURS CES MOTS
// ------------------------------------------------------------
describe("⑤ Aucune garde n'a été contournée en chemin", () => {
  it("`anwesenAuftrag` refuse encore les trois états de trajet, par son motif nommé", () => {
    const w = woche();
    for (const st of FAHRT_STATUS) {
      const a = anwesenAuftrag({ wochen: [w], id: schluessel(w), wert: { st } });
      expect(a.fehlt, st).toBe(OHNE_ZEITBEFUND_STATUS);
    }
    const ok = anwesenAuftrag({ wochen: [w], id: schluessel(w), wert: { st: "anwesend" } });
    expect(ok.fehlt).toBeFalsy();
    expect(ok.befehl).toBeTruthy();
  });

  it("les deux listes restent disjointes", () => {
    expect(PRAESENZ_STATUS).toEqual(["anwesend", "abwesend", "offen"]);
    expect(FAHRT_STATUS).toEqual(["unterwegs", "vorort", "feierabend"]);
    for (const s of FAHRT_STATUS) expect(PRAESENZ_STATUS).not.toContain(s);
  });
});

// ------------------------------------------------------------
//  AUS (T41 · P1 P19) — l'interrupteur fermé : la lecture d'aujourd'hui
// ------------------------------------------------------------
describe("AUS · zeit:schicht_fahrt_nachtrag fermé : rien ne change", () => {
  afterEach(() => { SCH.an = true; });
  it("un état de trajet reste lu comme aujourd'hui (recopié dans la présence), sans branche `fahrt`", () => {
    SCH.an = false;
    for (const st of FAHRT_STATUS) {
      const zb = befund(st);
      expect(zb.praesenz.status, st).toBe(st);
      expect(zb.fahrt, st).toBe(null);
    }
  });
  it("une vraie présence et le magasin muet : identiques AN et AUS", () => {
    for (const st of [...PRAESENZ_STATUS.filter((x) => x !== "offen"), null]) {
      SCH.an = true; const an = befund(st).praesenz;
      SCH.an = false; const aus = befund(st).praesenz;
      expect(aus, String(st)).toEqual(an);
    }
  });
});
