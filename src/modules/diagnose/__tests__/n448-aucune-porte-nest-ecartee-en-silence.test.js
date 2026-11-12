// ============================================================
//  n°448 — LES DEUX DERNIERS CONTRÔLES DE SYSTEM-HEALTH REÇOIVENT LEURS
//          DONNÉES, ET AUCUNE PORTE N'EST PLUS ÉCARTÉE EN SILENCE.
//
//  CONTEXTE. Le §13.2 déclare onze contrôles. Neuf recevaient leurs données ;
//  ⑤ (« Meldungen ohne Empfänger ») et ⑥ (« Aktionen ohne Verlauf ») se
//  disaient « nicht geprüft » depuis l'origine. Le motif écrit dans l'écran
//  pour ⑤ était « la cloche est par profil : pas de vue globale ici ». C'était
//  vrai de l'API du dépôt, dont `list(who)` ne rend que ce qui revient à UNE
//  personne ; c'était faux du magasin, où toutes les cloches vivent dans un
//  seul tableau qui porte leurs adresses.
//
//  ORDRE DE LE PROPRIÉTAIRE, 24.09.2026 : « toutes les portes doivent être mesurées ».
//  Ma première version de ⑥ écartait les portes dont le contrôle AUDIT du Gate
//  Sweep vaut « ohne » — sept ce jour-là. Les écarter revenait à faire
//  disparaître la question au lieu d'y répondre. Elles sont désormais rendues
//  avec `hatVerlauf: null` et le CODE de leur dispense, et une porte qui
//  n'aurait ni verdict ni dispense écrite devient un constat à elle seule.
//
//  D'OÙ VIENNENT LES DISPENSES, puisque ce banc les laisse passer. Pas de moi :
//  de la liste BEKANNT du banc n°158, et deux d'entre elles ont été tranchées
//  par le propriétaire (Q8 : une LECTURE ne va pas au Verlauf universel). Le collecteur
//  ne les accorde pas, il les transmet avec leur code pour qu'elles restent
//  lisibles et contestables.
//
//  CE QUE CE BANC GARDE :
//   ① ⑤ ne juge RIEN tant que ses deux sources ne sont pas lues — sans les
//     comptes, toute adresse `konto:` passerait pour morte ;
//   ② ⑤ reconnaît les cinq formes d'adresse de la maison, et ces cinq-là ;
//   ③ ⑥ rend TOUTES les portes écrivantes, aucune n'est perdue en chemin ;
//   ④ une porte sans verdict et sans dispense déclarée allume son constat ;
//   ⑤ le registre RÉEL du dépôt ne porte aucune porte de cette sorte.
// ============================================================
import { describe, it, expect } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";
import {
  diagnoseDaten,
  meldungenFuerDiagnose, gueltigeZieleFuerDiagnose,
  aktionenFuerDiagnose, aktionenQuelleFuerDiagnose,
} from "../sammler.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import GATE from "../../../diagnose/gate-sweep.json";

const befundVon = (ergebnis, schluessel) =>
  (ergebnis.befunde || []).find((b) => b.pruefung === schluessel) || null;

// ---------------------------------------------------------------------------
//  ① ET ② — LES CLOCHES
// ---------------------------------------------------------------------------
describe("n°448 ① — ⑤ ne juge rien tant qu'il n'a pas lu ses deux sources", () => {
  it("sans la liste des cloches, il n'y a pas de mesure", () => {
    expect(meldungenFuerDiagnose(null)).toBeNull();
    expect(meldungenFuerDiagnose(undefined)).toBeNull();
    expect(meldungenFuerDiagnose("pas un tableau")).toBeNull();
  });

  it("sans les COMPTES, les adresses valides restent nulles", () => {
    // Le cas qui coûte : si l'on répondait ici, toute adresse `konto:<id>`
    //  serait comptée comme n'atteignant personne, et le contrôle accuserait
    //  l'app d'un défaut né d'une lecture manquée.
    expect(gueltigeZieleFuerDiagnose({ mitarbeiter: [{ id: "m1" }], konten: null })).toBeNull();
  });

  it("sans les SALARIÉS non plus", () => {
    expect(gueltigeZieleFuerDiagnose({ mitarbeiter: null, konten: [{ id: "k1" }] })).toBeNull();
  });

  it("une liste vide des deux côtés reste une MESURE, pas une absence", () => {
    const ziele = gueltigeZieleFuerDiagnose({ mitarbeiter: [], konten: [] });
    expect(Array.isArray(ziele)).toBe(true);
    // Le tronc commun et la diffusion à tous les salariés existent toujours.
    expect(ziele).toContain("dispo");
    expect(ziele).toContain("ma:*");
  });
});

describe("n°448 ② — ⑤ connaît les cinq formes d'adresse de la maison", () => {
  const mitarbeiter = [{ id: "dorian" }, { id: "jana" }];
  const konten = [{ id: "k-01" }];
  const ziele = gueltigeZieleFuerDiagnose({ mitarbeiter, konten });

  it("les cinq formes vivantes sont reconnues", () => {
    for (const rolle of Object.keys(DISPO_ALLOW)) expect(ziele).toContain("dispo:" + rolle);
    expect(ziele).toContain("dispo");
    expect(ziele).toContain("ma:*");
    expect(ziele).toContain("ma:dorian");
    expect(ziele).toContain("konto:k-01");
  });

  it("une cloche adressée à un profil inconnu n'atteint personne, et le contrôle le dit", () => {
    const meldungen = meldungenFuerDiagnose([
      { id: "n1", an: "dispo:master" },
      { id: "n2", an: "ma:dorian" },
      { id: "n3", an: "konto:k-01" },
      { id: "n4", an: "dispo:hausmeister" }, // rôle qui n'existe pas
      { id: "n5", an: "ma:niemand" },        // salarié qui n'existe pas
      { id: "n6", an: "" },                  // sans adresse du tout
    ]);
    const r = diagnose({ meldungen, gueltigeZiele: ziele });
    const b = befundVon(r, "meldungen_ohne_empfaenger");
    expect(b).toBeTruthy();
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen.sort()).toEqual(["n4", "n5", "n6"]);
    expect(r.nichtGeprueft || []).not.toContain("Meldungen");
  });

  it("quand toutes les adresses portent, le contrôle est vert et n'invente rien", () => {
    const meldungen = meldungenFuerDiagnose([
      { id: "n1", an: "dispo" }, { id: "n2", an: "ma:*" }, { id: "n3", an: "konto:k-01" },
    ]);
    const b = befundVon(diagnose({ meldungen, gueltigeZiele: ziele }), "meldungen_ohne_empfaenger");
    expect(b.schwere).toBe("hinweis");
    expect(b.betroffen).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
//  ③ ④ ⑤ — LES PORTES
// ---------------------------------------------------------------------------
const registre = (tore, erzeugtAm = "2026-09-24T04:00:00.000Z") =>
  ({ erzeugtAm, quelle: "banc n°448", tore });
const tor = (porte, stand, grund = "") => ({
  porte, modul: "essai", schreibend: true,
  kontrollen: { AUDIT: stand === null ? { stand: "ohne", grund } : { stand, grund } },
});

describe("n°448 ③ — ⑥ rend TOUTES les portes écrivantes, aucune n'est perdue", () => {
  it("un registre illisible ne rend pas une liste vide, il rend null", () => {
    expect(aktionenFuerDiagnose(null)).toBeNull();
    expect(aktionenFuerDiagnose({})).toBeNull();
    expect(aktionenFuerDiagnose({ tore: [] })).toBeNull();
    // Un registre qui n'a QUE des portes de lecture n'a rien à mesurer ici.
    expect(aktionenFuerDiagnose({ tore: [{ porte: "a", schreibend: false }] })).toBeNull();
  });

  it("les trois états arrivent entiers, et la dispense garde son code", () => {
    const liste = aktionenFuerDiagnose(registre([
      tor("a.trace", "gruen"), tor("b.muet", "rot"), tor("c.quittance", null, "P2"),
    ]));
    expect(liste).toHaveLength(3);
    expect(liste.find((x) => x.id === "a.trace").hatVerlauf).toBe(true);
    expect(liste.find((x) => x.id === "b.muet").hatVerlauf).toBe(false);
    const dispensee = liste.find((x) => x.id === "c.quittance");
    expect(dispensee.hatVerlauf).toBeNull();
    expect(dispensee.befreit, "la dispense sans son motif ne vaut rien").toBe("P2");
  });

  it("le contrôle nomme les muettes ET compte les dispensées", () => {
    const b = befundVon(diagnose({
      aktionen: aktionenFuerDiagnose(registre([
        tor("a.trace", "gruen"), tor("b.muet", "rot"), tor("c.quittance", null, "P2"),
      ])),
      aktionenQuelle: "banc n°448, 2026-09-24",
    }), "aktionen_ohne_verlauf");
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen).toEqual(["essai:b.muet"]);
    expect(b.text).toContain("1 erklärt befreit");
    // AUD-D19-G1-005 (04.11.2026) : la phrase dit le Stand en TT.MM.JJJJ ;
    // l'origine COMPLÈTE voyage en `herkunft` (title= à l'écran), sans disparaître.
    expect(b.text, "un verdict dit d'où il vient").toContain("(Stand 24.09.2026)");
    expect(b.herkunft, "l'origine complète voyage avec le verdict").toBe("banc n°448, 2026-09-24");
  });
});

describe("n°448 ④ — une porte sans verdict et sans dispense allume son constat", () => {
  it("elle n'est plus écartée en silence", () => {
    const r = diagnose({
      aktionen: aktionenFuerDiagnose(registre([
        tor("a.trace", "gruen"), tor("z.oubliee", null, ""),
      ])),
    });
    const b = befundVon(r, "tore_ohne_messung");
    expect(b, "l'ordre du 24.09 : toutes les portes doivent être mesurées").toBeTruthy();
    expect(b.schwere).toBe("warnung");
    expect(b.betroffen).toEqual(["essai:z.oubliee"]);
  });

  it("et quand chacune a son verdict ou sa dispense, ce constat n'existe pas", () => {
    const r = diagnose({
      aktionen: aktionenFuerDiagnose(registre([
        tor("a.trace", "gruen"), tor("c.quittance", null, "P2"),
      ])),
    });
    expect(befundVon(r, "tore_ohne_messung")).toBeNull();
  });
});

describe("n°448 ⑤ — le registre RÉEL du dépôt tient cette règle", () => {
  const liste = aktionenFuerDiagnose(GATE);

  it("il est lisible, et il porte des portes écrivantes", () => {
    expect(Array.isArray(liste)).toBe(true);
    expect(liste.length).toBeGreaterThan(100);
  });

  it("aucune porte écrivante n'y est sans verdict ni dispense déclarée", () => {
    const orphelines = liste
      .filter((a) => a.hatVerlauf !== true && a.hatVerlauf !== false && !a.befreit)
      .map((a) => `${a.typ}:${a.id}`);
    expect(orphelines, "mesurer, ou écrire pourquoi la porte en est dispensée").toEqual([]);
  });

  it("chaque dispense porte un code que la légende du registre explique", () => {
    const legende = GATE.gruende || {};
    const inconnues = liste
      .filter((a) => a.befreit && !legende[a.befreit])
      .map((a) => `${a.id} → « ${a.befreit} »`);
    expect(inconnues, "une dispense dont le motif n'est expliqué nulle part n'en est pas une").toEqual([]);
  });

  it("la provenance du verdict est datée, pas inventée", () => {
    const quelle = aktionenQuelleFuerDiagnose(GATE);
    expect(quelle).toMatch(/\d{4}-\d{2}-\d{2}$/);
    expect(aktionenQuelleFuerDiagnose(null)).toBe("");
  });
});

// ---------------------------------------------------------------------------
//  ⑥ LE VERT QUI NE MESURE RIEN, ET LA CHAÎNE QUI PERD LA DONNÉE
//
//  MESURÉ À L'ÉCRAN le 24.09 par la fenêtre Gate Sweep, le jour même du
//  câblage, sur le staging : ⑥ restait « Nicht geprüft » parce que
//  `diagnoseDaten` ne recopiait pas `aktionen` — le contrôle et son banc
//  étaient justes, c'est LA CHAÎNE qui perdait la donnée en route. Mon banc
//  éprouvait `diagnose()` en direct et ne l'aurait jamais vu : « un banc
//  n'est pas un navigateur », et ce jour-là ça a coûté deux contrôles.
//
//  Le second est pire, et il est de moi. ⑤ écarte une cloche si son adresse
//  est vide OU si la liste des adresses valides est non vide et ne la
//  contient pas. Liste manquante = ensemble vide = seconde condition jamais
//  déclenchée : il ne reste qu'un contrôle de chaîne vide, et l'écran affiche
//  pourtant « alle Benachrichtigungen haben einen Empfänger ». Un vert qui
//  n'a rien mesuré est plus dangereux qu'un « nicht geprüft » honnête.
// ---------------------------------------------------------------------------
describe("n°448 ⑥ — ⑤ refuse de juger sans ses DEUX entrées", () => {
  const meldungen = meldungenFuerDiagnose([{ id: "n1", an: "dispo:master" }]);

  it("sans la liste des adresses valides, il ne rend AUCUN verdict", () => {
    const r = diagnose({ meldungen });
    expect(befundVon(r, "meldungen_ohne_empfaenger"),
      "un vert sans les adresses valides n'aurait mesuré que la chaîne vide").toBeNull();
    expect(r.nichtGeprueft || []).toContain("Meldungen");
  });

  it("une liste VIDE est une mesure et fait juger, une liste absente non", () => {
    const r = diagnose({ meldungen, gueltigeZiele: [] });
    expect(befundVon(r, "meldungen_ohne_empfaenger")).toBeTruthy();
    expect(r.nichtGeprueft || []).not.toContain("Meldungen");
  });
});

describe("n°448 ⑦ — la CHAÎNE entière, pas seulement le contrôle", () => {
  it("⑤ traverse diagnoseDaten quand ses deux entrées sont là", () => {
    const daten = diagnoseDaten({
      meldungen: meldungenFuerDiagnose([{ id: "n1", an: "dispo:hausmeister" }]),
      gueltigeZiele: gueltigeZieleFuerDiagnose({ mitarbeiter: [], konten: [] }),
    });
    expect(daten.meldungen, "la plomberie perdait la donnée en route").toBeTruthy();
    expect(Array.isArray(daten.gueltigeZiele)).toBe(true);
    const b = befundVon(diagnose(daten), "meldungen_ohne_empfaenger");
    expect(b.betroffen).toEqual(["n1"]);
  });

  it("⑥ traverse diagnoseDaten avec sa provenance", () => {
    const daten = diagnoseDaten({
      aktionen: aktionenFuerDiagnose(GATE),
      aktionenQuelle: aktionenQuelleFuerDiagnose(GATE),
    });
    expect(daten.aktionen, "diagnoseDaten ne recopiait pas aktionen").toBeTruthy();
    const r = diagnose(daten);
    expect(r.nichtGeprueft || [], "⑥ doit avoir un verdict, pas une absence")
      .not.toContain("Aktionen");
    const b = befundVon(r, "aktionen_ohne_verlauf");
    expect(b).toBeTruthy();
    // AUD-D19-G1-005 : le Stand dans la phrase (TT.MM.JJJJ), l'origine en `herkunft`.
    expect(b.text, "un verdict dit d'où il vient").toMatch(/\(Stand \d{2}\.\d{2}\.\d{4}\)/);
    expect(b.herkunft, "l'origine complète voyage avec le verdict").toMatch(/gate-sweep|Gate Sweep|\d{4}-\d{2}-\d{2}/);
  });
});
