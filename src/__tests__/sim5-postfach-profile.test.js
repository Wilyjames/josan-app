// ============================================================
//  SIM5 · t9-postfach-profile — CHAQUE PROFIL A SON POSTFACH, ET CE SONT
//  DES SOUS-POSTFACH DU POSTFACH GÉNÉRAL DE L'APP.
//
//  L'ORDRE (Wortlaut, 24.10.2026) :
//    « chaque profil doit avoir son Postfach.. mais qui sont des
//      sous-Postfach du Postfach général de l'app » ;
//    « même les Mitarbeiter doivent avoir leur Postfach » ;
//    « l'administrateur est le Dieu de l'app, il voit tout, il sait tout,
//      il peut tout ».
//
//  PHASE 1, approuvée : un sélecteur de sous-Postfach au-dessus du centre de
//  notifications existant, qui FILTRE PAR DESTINATAIRE. Le Postfach général
//  est l'UNION (vue de l'Administrator) ; chaque profil ne voit que le sien ;
//  les Mitarbeiter voient le leur (`ma:<id>`). Aucun émetteur ne change,
//  aucune adresse ne change : les cinq formes de `an=` (dispo · dispo:<drole>
//  · ma:* · ma:<id> · konto:<id>) sont celles d'hier.
//
//  LA DÉCISION FRAÎCHE DU 24.10, qui commande tout le reste :
//    « on ne doit pas voir ce que l'admin fait.. toutes les traces de l'admin
//      sont invisibles ».
//  Conséquence mesurée ici : la CONSULTATION par l'Administrator de la boîte
//  d'un autre n'écrit RIEN. Ni `gelesen_am` (doctrine n°302 — une quittance
//  de lecture n'appartient qu'à celui qui lit), ni une ligne de Verlauf, ni
//  quoi que ce soit dans `state:notifv2` ou `state:notifstatus`. Et le
//  sélecteur ne lui offre AUCUN geste de mutation dans la boîte d'un autre :
//  les deux chemins qui journalisent par `spure`
//  (`notifications_alle_gelesen`, l.491/1199 ·
//   `notifications_lesemarkierung_zurueckgenommen`, l.531/1316) ne doivent
//  pas être ATTEIGNABLES depuis une boîte étrangère.
//
//  CE QUI EST MESURÉ : les fonctions réelles de `notifications/postfach.js`
//  sur le stockage mémoire, le backend KV réel (`_kvBackend`, « c'est CE
//  chemin qui tourne en production »), le VRAI lecteur du Verlauf
//  (`verlaufListe`), et les SOURCES des deux écrans pour les gardes de
//  câblage — aucun mock, aucun écran supposé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet as sGetTest } from "../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../lib/roles.js";
import { KV_NOTIF_V2_KEY, KV_STATUS_KEY, _resetDemo } from "../modules/notifications/repository.js";
import {
  ALLGEMEIN, imPostfach, istAllesSeher, istFremdesPostfach, postfachFilter, postfachId,
  postfachLabel, postfachUnion, postfaecherFuer,
} from "../modules/notifications/postfach.js";

const ADMIN = { art: "dispo", drole: "master" };
const LOHN = { art: "dispo", drole: "lohn" };
const MA = { art: "ma", id: "enno-sandmark" };

const PF_SRC = readFileSync(new URL("../modules/notifications/postfach.js", import.meta.url), "utf8");
const GLOCKE_SRC = readFileSync(
  new URL("../modules/notifications/components/NotificationBell.jsx", import.meta.url), "utf8");
const WAHL_SRC = readFileSync(new URL("../components/PostfachWahl.jsx", import.meta.url), "utf8");

/** Le courrier du banc — une pièce par forme d'adresse, pas une de plus. */
const POST = [
  { id: "p-tronc", an: "dispo", typ: "plan_geaendert", prioritaet: "info",
    titel: "Plan geändert", created_at: "2026-10-20T08:00:00.000Z" },
  { id: "p-lohn", an: "dispo:lohn", typ: "lohn_monat", prioritaet: "wichtig",
    titel: "Lohnmonat offen", created_at: "2026-10-21T08:00:00.000Z" },
  { id: "p-kraft", an: "dispo:kraftstoff", typ: "tankbeleg_fehlt", prioritaet: "wichtig",
    titel: "Tankbeleg fehlt", created_at: "2026-10-21T09:00:00.000Z" },
  { id: "p-alle-ma", an: "ma:*", typ: "anschlag", prioritaet: "info",
    titel: "Anschlag", created_at: "2026-10-22T08:00:00.000Z" },
  { id: "p-dorian", an: "ma:enno-sandmark", typ: "schicht_zuweisung", prioritaet: "kritisch",
    titel: "Schicht zugewiesen", created_at: "2026-10-22T09:00:00.000Z" },
  { id: "p-samir", an: "ma:samir-khaled", typ: "schicht_aenderung", prioritaet: "kritisch",
    titel: "Schicht geändert", created_at: "2026-10-22T10:00:00.000Z" },
  { id: "p-konto", an: "konto:k-7731", typ: "recht_geaendert", prioritaet: "wichtig",
    titel: "Recht geändert", created_at: "2026-10-23T08:00:00.000Z" },
];

/** L'état lu de CHACUN, rangé sous son propre carnet (n°54 : la lecture est
 *  personnelle). Dorian a lu sa Schicht ; personne d'autre n'a rien lu. */
const STATUS = { "ma:enno-sandmark": { "p-dorian": { g: "2026-10-22T11:00:00.000Z" } } };

async function postKleben() {
  await sSet(KV_NOTIF_V2_KEY, POST);
  await sSet(KV_STATUS_KEY, STATUS);
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
  _resetDemo && _resetDemo();
  await postKleben();
});

// ------------------------------------------------------------
//  ① L'ADMINISTRATOR VOIT TOUT — le Postfach général et toutes ses boîtes.
// ------------------------------------------------------------
describe("SIM5 · Postfach — l'Administrator voit tout", () => {
  it("il a le Postfach général, sa boîte, toutes les boîtes Dispo, celles des MA et des comptes", async () => {
    const union = await postfachUnion();
    const boxen = postfaecherFuer(ADMIN, { adressen: union.map((n) => n.an) });
    const ids = boxen.map((b) => b.id);
    expect(istAllesSeher(ADMIN), "l'Administrator est le seul à tout voir").toBe(true);
    expect(ids, "le Postfach général — l'union — doit être offert").toContain(ALLGEMEIN);
    expect(ids[0], "sa propre boîte vient d'abord : c'est la vue d'hier, inchangée")
      .toBe("dispo:master");
    for (const drole of Object.keys(DISPO_ALLOW))
      expect(ids, `la boîte du profil ${drole} manque`).toContain("dispo:" + drole);
    expect(ids, "« même les Mitarbeiter doivent avoir leur Postfach »").toContain("ma:enno-sandmark");
    expect(ids, "le Mitarbeiter d'à côté aussi").toContain("ma:samir-khaled");
    expect(ids, "la cinquième forme d'adresse a sa boîte").toContain("konto:k-7731");
    expect(new Set(ids).size, "aucune boîte en double").toBe(ids.length);
  });

  it("le Postfach général EST l'union : rien de ce qui a été posté n'en est absent", async () => {
    const union = await postfachUnion();
    expect(postfachFilter(union, ALLGEMEIN).map((n) => n.id).sort())
      .toEqual(POST.map((n) => n.id).sort());
  });

  it("il SAIT tout : l'état lu qu'il consulte est celui du PROPRIÉTAIRE, pas le sien", async () => {
    const union = await postfachUnion();
    const dorian = postfachFilter(union, "ma:enno-sandmark").find((n) => n.id === "p-dorian");
    expect(dorian.gelesen_am, "Dorian a lu sa Schicht : l'Administrator doit le voir")
      .toBe("2026-10-22T11:00:00.000Z");
    const samir = postfachFilter(union, "ma:samir-khaled").find((n) => n.id === "p-samir");
    expect(samir.gelesen_am, "Samir n'a rien lu — et le carnet de Dorian ne parle pas pour lui")
      .toBeFalsy();
  });
});

// ------------------------------------------------------------
//  ② UN MITARBEITER NE VOIT QUE `ma:<son id>`.
// ------------------------------------------------------------
describe("SIM5 · Postfach — un Mitarbeiter ne voit que le sien", () => {
  it("une seule boîte, la sienne — ni le général, ni celle du voisin", () => {
    const boxen = postfaecherFuer(MA, { adressen: POST.map((n) => n.an) });
    expect(boxen.map((b) => b.id)).toEqual(["ma:enno-sandmark"]);
    expect(boxen[0].eigen, "sa boîte est la SIENNE : tous les gestes y restent armés").toBe(true);
    expect(postfachId(MA)).toBe("ma:enno-sandmark");
    expect(istAllesSeher(MA)).toBe(false);
  });

  it("sa boîte porte ce qui lui est adressé ET la diffusion `ma:*` — rien du voisin", async () => {
    const union = await postfachUnion();
    expect(postfachFilter(union, "ma:enno-sandmark").map((n) => n.id).sort())
      .toEqual(["p-alle-ma", "p-dorian"]);
    expect(postfachFilter(union, "ma:samir-khaled").map((n) => n.id).sort())
      .toEqual(["p-alle-ma", "p-samir"]);
  });

  it("une seule boîte = le sélecteur ne se monte pas : l'écran d'hier, au pixel", () => {
    expect(postfaecherFuer(MA, { adressen: POST.map((n) => n.an) }).length).toBe(1);
    expect(GLOCKE_SRC, "le sélecteur n'apparaît qu'au-dessus de DEUX boîtes ou plus")
      .toContain("pf.boxen.length > 1");
  });
});

// ------------------------------------------------------------
//  ③ UN PROFIL DISPO NE VOIT QUE SA BOÎTE.
// ------------------------------------------------------------
describe("SIM5 · Postfach — un profil ne voit que sa boîte", () => {
  it("la Lohnbuchhaltung n'a QUE `dispo:lohn` — pas le général, pas Kraftstoff", () => {
    const ids = postfaecherFuer(LOHN, { adressen: POST.map((n) => n.an) }).map((b) => b.id);
    expect(ids).toEqual(["dispo:lohn"]);
    expect(ids, "le Postfach général est la vue de l'Administrator SEUL").not.toContain(ALLGEMEIN);
    expect(ids).not.toContain("dispo:kraftstoff");
    expect(ids).not.toContain("ma:enno-sandmark");
  });

  it("sa boîte = son domaine + le tronc commun, et rien d'autre", async () => {
    const union = await postfachUnion();
    expect(postfachFilter(union, "dispo:lohn").map((n) => n.id).sort())
      .toEqual(["p-lohn", "p-tronc"]);
    expect(postfachFilter(union, "dispo:kraftstoff").map((n) => n.id).sort())
      .toEqual(["p-kraft", "p-tronc"]);
  });

  it("le filtre est celui des adresses d'hier — les cinq formes, pas une sixième", () => {
    expect(imPostfach({ an: "dispo" }, "dispo:lohn"), "le tronc commun est à tout le monde").toBe(true);
    expect(imPostfach({ an: "dispo:lohn" }, "dispo:kraftstoff")).toBe(false);
    expect(imPostfach({ an: "ma:*" }, "ma:samir-khaled")).toBe(true);
    expect(imPostfach({ an: "ma:*" }, "dispo:master"), "un avis des salariés n'entre pas chez la Dispo")
      .toBe(false);
    expect(imPostfach({ an: "konto:k-7731" }, "konto:k-7731")).toBe(true);
    expect(imPostfach({ an: "konto:k-7731" }, "dispo:lohn"),
      "une adresse personnelle n'est pas celle d'un service").toBe(false);
    expect(imPostfach({ an: "dispo:GibtEsNicht" }, "dispo:master"),
      "une adresse fautive n'atterrit chez personne, pas même chez lui (15F ④)").toBe(false);
    // La boîte `dispo:master` est celle du n°59 : TOUTE adresse de la Dispo.
    expect(imPostfach({ an: "dispo:lohn" }, "dispo:master")).toBe(true);
  });

  it("chaque boîte porte son nom d'écran, jamais un identifiant nu", () => {
    expect(postfachLabel({ id: "dispo:lohn", art: "dispo" })).toContain(DROLE_LABEL.lohn);
    expect(postfachLabel({ id: "ma:enno-sandmark", art: "ma" })).toContain("enno-sandmark");
    expect(postfachLabel({ id: ALLGEMEIN, art: "allgemein" })).toBe("Allgemeines Postfach");
  });
});

// ------------------------------------------------------------
//  ④ LA CONSULTATION D'UNE BOÎTE ÉTRANGÈRE N'ÉCRIT RIEN.
//     « on ne doit pas voir ce que l'admin fait.. toutes les traces de
//       l'admin sont invisibles » (24.10).
// ------------------------------------------------------------
describe("SIM5 · Postfach — consulter la boîte d'un autre n'écrit RIEN", () => {
  it("notifv2 et notifstatus restent inchangés OCTET POUR OCTET, et le Verlauf reste muet", async () => {
    const vorherV2 = JSON.stringify(MEM["state:notifv2"]);
    const vorherStatus = JSON.stringify(MEM["state:notifstatus"]);
    const vorherSchluessel = Object.keys(MEM).sort();

    // la lecture complète du Postfach général, puis trois boîtes étrangères
    const union = await postfachUnion();
    postfachFilter(union, ALLGEMEIN);
    postfachFilter(union, "ma:enno-sandmark");
    postfachFilter(union, "ma:samir-khaled");
    postfachFilter(union, "dispo:lohn");
    postfachFilter(union, "konto:k-7731");

    expect(JSON.stringify(MEM["state:notifv2"]), "la consultation a touché state:notifv2")
      .toBe(vorherV2);
    expect(JSON.stringify(MEM["state:notifstatus"]),
      "n°302 : une quittance de lecture n'appartient qu'à celui qui lit").toBe(vorherStatus);
    expect(Object.keys(MEM).sort(), "la consultation a fabriqué une clé de stockage")
      .toEqual(vorherSchluessel);
    expect(await verlaufListe("notifications"),
      "« toutes les traces de l'admin sont invisibles » — pas une ligne de Verlauf").toEqual([]);
  });

  it("aucun appel `spure` n'est possible : le module de Postfach n'a AUCUNE porte d'écriture", () => {
    expect(PF_SRC, "spure() journalise — il n'a rien à faire dans une consultation")
      .not.toMatch(/\bspure\s*\(/);
    expect(PF_SRC, "sSet écrit le magasin").not.toMatch(/\bsSet\s*\(/);
    expect(PF_SRC, "sSeriell n'existe que pour écrire").not.toMatch(/\bsSeriell\s*\(/);
    expect(PF_SRC, "logEreignis est la porte du Verlauf").not.toMatch(/\blogEreignis\b/);
    expect(PF_SRC, "la lecture du Postfach ne passe que par sGet").toMatch(/\bsGet\s*\(/);
  });

  it("une boîte étrangère se RECONNAÎT — et seule la boîte propre ne l'est pas", () => {
    expect(istFremdesPostfach(ADMIN, "dispo:master"),
      "sa propre boîte n'est pas étrangère : l'écran d'hier garde tous ses gestes").toBe(false);
    expect(istFremdesPostfach(ADMIN, ALLGEMEIN),
      "le général porte le courrier des autres : consultation pure").toBe(true);
    expect(istFremdesPostfach(ADMIN, "ma:enno-sandmark")).toBe(true);
    expect(istFremdesPostfach(ADMIN, "dispo:lohn")).toBe(true);
    expect(istFremdesPostfach(MA, "ma:enno-sandmark")).toBe(false);
  });
});

// ------------------------------------------------------------
//  ⑤ LE SÉLECTEUR N'OFFRE AUCUN GESTE DE MUTATION DANS LA BOÎTE D'UN AUTRE.
//     Les deux chemins qui journalisent par `spure` ne doivent pas être
//     ATTEIGNABLES depuis une boîte étrangère.
// ------------------------------------------------------------
describe("SIM5 · Postfach — dans la boîte d'un autre, aucun geste n'est armé", () => {
  it("la boîte étrangère se lit comme une VUE EMPRUNTÉE — le levier qui existe déjà (n°302)", () => {
    expect(GLOCKE_SRC, "un seul concept : la boîte d'un autre = `quittiert` faux")
      .toContain("const quittiert = quittProp && !pf.fremd");
  });

  it("« Alle als gelesen » (spure → notifications_alle_gelesen) n'a pas de bouton", () => {
    // La garde du n°302 est déjà posée côté panneau : « sans handler, pas de
    // bouton ». Il suffit que le handler manque — et il manque parce que
    // `quittiert` est faux dans la boîte d'un autre.
    expect(GLOCKE_SRC).toContain("onAlleGelesen={quittiert ? markAlleGelesen : null}");
    const nc = readFileSync(
      new URL("../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8");
    expect(nc).toContain("{ungelesen && onAlleGelesen && (");
  });

  it("« Alle-gelesen zurücknehmen » (spure → …_lesemarkierung_zurueckgenommen) non plus", () => {
    expect(GLOCKE_SRC).toContain("const lesemarkierungZurueck = quittiert ? async () => {");
    const nc = readFileSync(
      new URL("../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8");
    expect(nc).toContain("{onLesemarkierungZurueck && (");
  });

  it("ni la reprise de marquage, ni le balayage 🧹 — le geste le plus destructeur du panneau", () => {
    expect(GLOCKE_SRC, "les trois portes de correction du 04.09 sont tenues par `quittiert`")
      .toContain("const korrigieren = quittiert ? async (n, art, grund) => {");
    expect(GLOCKE_SRC, "R6 : 🧹 n'est pas offert dans la boîte d'un autre")
      // R33 Etappe 2 : zusätzlich nur für Dispo-Profile mit Schreibrecht „meldungen“
      .toContain("onAufgeraeumt={quittiert && darfAufraeumen(who) ? refresh : null}");
  });

  it("le sélecteur DIT qu'on ne fait que regarder — il ne porte aucun geste d'écriture", () => {
    expect(WAHL_SRC).toMatch(/Nur Ansicht/);
    expect(WAHL_SRC, "un sélecteur ne marque rien comme lu").not.toMatch(/markGelesen|markAlleGelesen/);
    expect(WAHL_SRC, "un sélecteur n'appelle pas le repository").not.toMatch(/notificationsRepository/);
  });

  it("la liste affichée vient de la boîte CHOISIE, et la cloche propre reste la cloche propre", () => {
    expect(GLOCKE_SRC, "la boîte étrangère remplace la liste du panneau…")
      .toContain("list={klareGlocken(pf.liste || list, pf.fremd ? null : who)} laedt={laedt || pf.laedt}");   // 25.12 : les mêmes cloches ; chez le Mitarbeiter, le texte en mots simples
    expect(GLOCKE_SRC, "…et jamais la liste qui fait sonner la cloche (badge, carte d'arrivée)")
      .toContain("const anzahl = zaehleUngelesen(list);");
  });
});

// ============================================================
//  ⑥ LE ROUGE DE LA VÉRIFICATION (24.10) — LES TROIS PORTES QUE LA ⑤
//     N'ÉPROUVAIT PAS, ET LA LEÇON K12.
//
//  LE VERDICT, mot pour mot : « `onAktion={handleAktion}` est passé SANS
//  condition, et `handleAktion` ne garde que `nav` et `antworten`. Trois
//  branches appellent les portes sans vérifier `quittiert` » — `bestaetigen`
//  (l.159), `ablehnen` (l.165), `snooze` → `erinnern` (l.166).
//
//  ET IL AVAIT RAISON SUR LE FOND COMME SUR LA MÉTHODE. La clause ⑤
//  mesurait que `postfach.js` n'a pas de porte d'écriture : c'est vrai, et ce
//  n'était pas le chemin d'écriture. Elle gardait ce qui n'était pas en
//  doute — LEÇON K12. Les clauses ci-dessous ne lisent donc PAS la source
//  pour prouver qu'une écriture n'a pas lieu : elles APPELLENT les vraies
//  fonctions du dépôt (`aktionenFuer` du registre, le `onAktion` que la
//  cloche passe vraiment au panneau, et les portes du backend KV réel), puis
//  elles comparent le magasin.
//
//  POURQUOI LES TROIS PORTES SONT LE PIRE DES CINQ CHEMINS : aucune ne
//  vérifie le destinataire. `erinnern` déplace `deadline` **par id seul**
//  dans le sidecar PARTAGÉ, remet `gelesen_am` à null, FABRIQUE
//  `state:notifstatus[<lecteur>][<id d'autrui>]`, et écrit une ligne de
//  Verlauf `notification_erinnerung` qui NOMME le lecteur — l'inverse exact
//  de « toutes les traces de l'admin sont invisibles ».
// ============================================================
import { aktionenFuer, POSTFACH_OHNE_ZIEL_SCHALTER } from "../modules/notifications/logic.js";
import { _readFromFuerBank } from "../data/backendFlag.js";
import { _kvBackend } from "../modules/notifications/repository.js";

const KRITISCH = { id: "p-samir", an: "ma:samir-khaled", typ: "schicht_aenderung",
  prioritaet: "kritisch", titel: "Schicht geändert", created_at: "2026-10-22T10:00:00.000Z" };

const arten = (liste) => liste.map((a) => a.kind);

describe("SIM5 · Postfach ⑥ — les gestes de mutation ne sont pas OFFERTS", () => {
  it("le cas est réel : sans estampille, les boutons d'écriture SONT peints (contrôle négatif)", () => {
    // Le tableau du verdict, reproduit en appelant la vraie fonction.
    expect(arten(aktionenFuer({ ...POST[0], gelesen_am: null })),
      "logic.js pousse un snooze sur TOUT avis non lu").toContain("snooze");
    const k = arten(aktionenFuer(KRITISCH));
    expect(k, "un kritisch sans accusé reçoit « Zur Kenntnis genommen »").toContain("bestaetigen");
    expect(k).toContain("snooze");
    //  RÉÉCRITURE DÉCLARÉE — 14.11.2026, couloir RAPPELS. Ce cas portait sur une
    //  `schicht_zuweisung` SANS `ziel` et affirmait qu'elle « offre les trois ».
    //  Le code ne l'a jamais fait depuis l'exception du 14.11 (logic.js,
    //  SCHICHT_OHNE_ZIEL) : sans cible de Schicht, ni Bestätigen ni Ablehnen,
    //  seulement le repli « Im Plan öffnen ». Mon décor était faux, pas le code.
    //  Le contrôle négatif n'est pas perdu, il est DOUBLÉ : la Zuweisung qui
    //  porte sa cible offre bien les trois (c'est le Wortlaut du 18.07, registre
    //  logic.test.js l.282), et celle qui n'en a pas est mesurée telle qu'elle est.
    const mitZiel = { id: "z1", an: "ma:samir-khaled", typ: "schicht_zuweisung",
      prioritaet: "wichtig", titel: "Schicht", ziel: { tab: "plan" },
      deadline: "2099-01-01T00:00:00.000Z" };
    const zuweisung = arten(aktionenFuer(mitZiel));
    expect(zuweisung, "une Zuweisung à venir QUI PORTE SA CIBLE offre les trois").toContain("bestaetigen");
    expect(zuweisung).toContain("ablehnen");
    expect(zuweisung).toContain("snooze");
    const { ziel, ...ohneZiel } = mitZiel;
    const sansCible = arten(aktionenFuer(ohneZiel));
    expect(sansCible, "sans cible, on n'offre pas ce qu'on ne sait pas tenir").not.toContain("bestaetigen");
    expect(sansCible).not.toContain("ablehnen");
    expect(sansCible, "mais le repli « Im Plan öffnen » EST peint, et un snooze avec").toEqual(["nav", "snooze"]);
  });

  it("estampillé `nurAnsicht`, plus AUCUN geste d'écriture — et l'ouverture reste", () => {
    //  14.11.2026 : les deux décors de Schicht portent désormais leur `ziel`.
    //  Sans cela, le retrait du repli (décision M4) les rendrait VIDES et le
    //  `every` ci-dessous serait vrai faute de contenu — un garde qui devient
    //  vert par accident ne garde rien. Le cas sans cible est mesuré, lui, par
    //  le cas suivant. La dernière ligne de la boucle l'exige explicitement.
    for (const n of [{ ...POST[0], gelesen_am: null }, { ...KRITISCH, ziel: { tab: "schichten" } },
      { id: "z1", an: "ma:samir-khaled", typ: "schicht_zuweisung", prioritaet: "wichtig",
        titel: "Schicht", ziel: { tab: "plan" }, deadline: "2099-01-01T00:00:00.000Z" }]) {
      const a = arten(aktionenFuer({ ...n, nurAnsicht: true }));
      expect(a, `bestaetigen encore offert sur ${n.id}`).not.toContain("bestaetigen");
      expect(a, `ablehnen encore offert sur ${n.id}`).not.toContain("ablehnen");
      expect(a, `snooze encore offert sur ${n.id}`).not.toContain("snooze");
      expect(a, `antworten encore offert sur ${n.id}`).not.toContain("antworten");
      expect(a.every((k) => k === "nav"), "seule l'ouverture survit").toBe(true);
      if (n.ziel) expect(a, `l'ouverture a disparu sur ${n.id}`).toEqual(["nav"]);
    }
  });

  it("on désarme, on n'enferme pas : un avis qui a une cible garde son « Öffnen » — DANS LES DEUX ÉTATS", () => {
    //  Un avis qui porte SA cible n'est pas concerné par l'interrupteur : son
    //  ouverture survit sous AUS comme sous AN.
    const mitZiel = { ...KRITISCH, ziel: { tab: "schichten" } };
    for (const an of [false, true]) {
      expect(arten(aktionenFuer({ ...mitZiel, nurAnsicht: true }, { an })), `état an=${an}`).toEqual(["nav"]);
      expect(aktionenFuer({ ...mitZiel, nurAnsicht: true }, { an })[0].ziel).toEqual({ tab: "schichten" });
    }
  });

  //  ------------------------------------------------------------
  //  L'INTERRUPTEUR `notifications:postfach_ohne_ziel_kein_plan` (14.11, 18:07Z).
  //  J'avais soutenu qu'aucune clé n'était nécessaire « parce que rien ne monte
  //  cet écran ». FAUX, mesuré par DIAG : App.jsx monte <NotificationBell>
  //  (l.5580, l.19833) → NotificationBell.jsx l.14/60 appelle usePostfach, qui
  //  vit DANS postfach.js (l.300) — le fichier que mon grep avait exclu, d'où mon
  //  erreur → postfach.js:120 estampille nurAnsicht → NotificationCenter.jsx:231
  //  appelle aktionenFuer. C'est donc un comportement d'écran neuf : clé AUS.
  //  AUS = l'écran d'aujourd'hui, octet pour octet. AN = la décision de M4.
  //  ------------------------------------------------------------
  it("AUS (le Standard) : l'écran d'aujourd'hui — le repli « Im Plan öffnen » SURVIT", () => {
    const a = aktionenFuer({ ...KRITISCH, nurAnsicht: true }, { an: false });
    expect(arten(a), "sous AUS, l'ouverture de repli reste").toEqual(["nav"]);
    expect(a[0].key).toBe("plan");
    expect(a[0].ziel).toEqual({ tab: "plan" });
    const z = { id: "z1", an: "ma:samir-khaled", typ: "schicht_zuweisung", prioritaet: "wichtig",
      titel: "Schicht", deadline: "2099-01-01T00:00:00.000Z" };
    expect(arten(aktionenFuer({ ...z, nurAnsicht: true }, { an: false }))).toEqual(["nav"]);
  });

  it("AN : la décision de M4 — sans cible, plus rien, et surtout pas un geste d'écriture", () => {
    expect(aktionenFuer({ ...KRITISCH, nurAnsicht: true }, { an: true })).toEqual([]);
    const z = { id: "z1", an: "ma:samir-khaled", typ: "schicht_zuweisung", prioritaet: "wichtig",
      titel: "Schicht", deadline: "2099-01-01T00:00:00.000Z" };
    expect(arten(aktionenFuer(z)), "dans SA boîte le repli reste, dans les deux états").toContain("nav");
    expect(aktionenFuer({ ...z, nurAnsicht: true }, { an: true }), "dans celle d'un autre, plus rien").toEqual([]);
  });

  it("la VRAIE porte est bien la clé : sans surcharge, c'est `read_from` qui décide", () => {
    //  Pas seulement la surcharge d'essai : on passe par le même chemin que l'app
    //  (schalterAn → read_from), pour qu'un banc vert ne prouve pas qu'une option.
    try {
      _readFromFuerBank(null);
      expect(arten(aktionenFuer({ ...KRITISCH, nurAnsicht: true })), "read_from absent = AUS").toEqual(["nav"]);
      _readFromFuerBank({ [POSTFACH_OHNE_ZIEL_SCHALTER]: "aus" });
      expect(arten(aktionenFuer({ ...KRITISCH, nurAnsicht: true })), "toute autre valeur = AUS").toEqual(["nav"]);
      _readFromFuerBank({ [POSTFACH_OHNE_ZIEL_SCHALTER]: "an" });
      expect(aktionenFuer({ ...KRITISCH, nurAnsicht: true }), "la valeur EIN est « an »").toEqual([]);
    } finally { _readFromFuerBank(null); }
    expect(POSTFACH_OHNE_ZIEL_SCHALTER, "le nom de la clé est déclaré, pas deviné").toBe("notifications:postfach_ohne_ziel_kein_plan");
  });

  it("l'estampille vit sur la COPIE de lecture, jamais dans le magasin", async () => {
    const vorher = JSON.stringify(MEM["state:notifv2"]);
    const union = await postfachUnion();
    const fremd = postfachFilter(union, "ma:enno-sandmark", { fremd: true });
    expect(fremd.length).toBeGreaterThan(0);
    expect(fremd.every((n) => n.nurAnsicht === true), "chaque avis d'une boîte étrangère").toBe(true);
    expect(postfachFilter(union, "ma:enno-sandmark").some((n) => n.nurAnsicht),
      "la boîte PROPRE n'est pas estampillée — tous ses gestes restent armés").toBe(false);
    expect(JSON.stringify(MEM["state:notifv2"]), "l'estampille a fui dans le magasin").toBe(vorher);
    expect((await sGetTest(KV_NOTIF_V2_KEY)).some((n) => n.nurAnsicht)).toBe(false);
  });
});

// ------------------------------------------------------------
//  CONTRÔLE NÉGATIF — la porte elle-même EST dangereuse. C'est la barrière
//  qui protège, pas `erinnern`. Si quelqu'un retire la barrière en croyant la
//  porte prudente, ce cas-ci le détrompe.
//
//  Il tourne AVANT le banc de la barrière, et c'est obligatoire : `spure`
//  importe `lib/verlauf.js` DYNAMIQUEMENT, donc après le `vi.resetModules()`
//  du montage sans DOM la trace partirait dans une autre instance du module
//  et ce cas-ci ne verrait plus rien — il se croirait vert pour une raison
//  d'outillage. Un garde qui peut devenir vert par accident ne garde rien.
// ------------------------------------------------------------
describe("SIM5 · Postfach ⑥ — pourquoi la barrière est le seul rempart", () => {
  it("`erinnern` appelé pour l'avis d'un AUTRE écrit : par id seul, sans destinataire", async () => {
    // semé par la VRAIE porte d'émission, comme le banc SPUR de la maison
    const frist = new Date(Date.now() + 3600000).toISOString();
    await _kvBackend.sende({ id: "ctrl-dorian", an: "ma:enno-sandmark", typ: "schicht_kritisch",
      prioritaet: "kritisch", titel: "Kritische Schicht", deadline: frist });
    const vorher = JSON.stringify(MEM["state:notifv2"]);
    await _kvBackend.erinnern(ADMIN, "ctrl-dorian", 3); // l'avis de Dorian, par l'Administrator
    expect(JSON.stringify(MEM["state:notifv2"]),
      "la porte ne vérifie PAS le destinataire — elle a déplacé la Frist d'autrui").not.toBe(vorher);
    expect(((MEM["state:notifstatus"] || {})["dispo:master"] || {})["ctrl-dorian"],
      "elle a FABRIQUÉ une entrée dans le carnet du lecteur pour l'avis d'un autre").toBeTruthy();
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_erinnerung");
    expect(e, "et elle a tracé").toBeTruthy();
    expect(e.ref).toBe("ctrl-dorian");
    expect(e.details.empfaenger, "une ligne de Verlauf au nom du LECTEUR").toBe("dispo:master");
  });
});

// ------------------------------------------------------------
//  LA BARRIÈRE D'ÉCRITURE, ÉPROUVÉE SUR LE `onAktion` QUE LA CLOCHE PASSE
//  VRAIMENT — pas sur une lecture de sa source.
//
//  Pas de DOM dans cette suite (convention de la maison, cf. lot522) : React
//  est réduit à ses crochets, le panneau est remplacé par une sentinelle qui
//  retient ses props, et `usePostfach` rend une boîte ÉTRANGÈRE. On appelle
//  ensuite `onAktion` avec les trois gestes du verdict et on compare le
//  magasin, octet pour octet.
// ------------------------------------------------------------
describe("SIM5 · Postfach ⑥ — la barrière d'écriture du panneau", () => {
  /** Monte la cloche sans DOM et rend les props reçues par le panneau. */
  async function panelProps({ fremd }) {
    vi.resetModules();
    const gesten = {
      markGelesen: vi.fn(), markAlleGelesen: vi.fn(), bestaetigen: vi.fn(), ablehnen: vi.fn(),
      erinnern: vi.fn(), markUngelesen: vi.fn(), quittungZuruecknehmen: vi.fn(),
      letzteLesemarkierungZuruecknehmen: vi.fn(), ablehnungGrundKorrigieren: vi.fn(),
      refresh: vi.fn(), list: [], laedt: false, bereit: true, fehler: null,
    };
    vi.doMock("react", async (orig) => {
      const vrai = await orig();
      return { ...vrai, useEffect: () => {}, useRef: () => ({ current: null }),
        useState: (i) => [typeof i === "function" ? i() : i, () => {}] };
    });
    vi.doMock("../modules/notifications/hooks.js", () => ({ useNotifications: () => gesten }));
    vi.doMock("../modules/notifications/postfach.js", async (orig) => ({
      ...(await orig()),
      usePostfach: () => ({ box: fremd ? "ma:enno-sandmark" : "dispo:master", setBox: () => {},
        boxen: [{ id: "dispo:master", art: "dispo", eigen: true },
          { id: "ma:enno-sandmark", art: "ma", eigen: false }],
        eigen: "dispo:master", fremd, liste: fremd ? [] : null, laedt: false }),
    }));
    const panel = vi.fn(() => null);
    vi.doMock("../modules/notifications/components/NotificationCenter.jsx", () => ({ default: panel }));
    // le lien profond du push ouvre le panneau au premier rendu (chaîne push)
    globalThis.window = { location: { href: "https://josan.app/?notif=p-dorian" },
      history: { replaceState() {} }, addEventListener() {}, removeEventListener() {} };
    globalThis.document = { addEventListener() {}, removeEventListener() {}, hidden: false };
    const { default: Glocke } = await import("../modules/notifications/components/NotificationBell.jsx");
    const geoeffnet = [];
    const baum = Glocke({ who: ADMIN, userId: "u-1", onOpen: (n) => geoeffnet.push(n), toast: () => {} });
    // Un composant rendu dans l'arbre n'est pas APPELÉ : React le ferait, ce
    // banc n'a pas de DOM. On descend donc l'arbre d'éléments à la main
    // jusqu'à la sentinelle qui remplace le panneau, et on lit ses props —
    // c'est-à-dire ce que la cloche passe VRAIMENT au centre de notifications.
    const suche = (el) => {
      if (!el || typeof el !== "object") return null;
      if (Array.isArray(el)) { for (const k of el) { const t = suche(k); if (t) return t; } return null; }
      if (el.type === panel) return el.props;
      return suche(el.props && el.props.children);
    };
    const props = suche(baum);
    expect(props, "le panneau n'est pas dans l'arbre — le lien profond n'a pas ouvert la cloche")
      .toBeTruthy();
    return { props, gesten, geoeffnet };
  }

  afterEach(() => { vi.resetModules(); vi.doUnmock("react"); });

  it("dans une boîte étrangère, `onAktion` refuse bestaetigen, ablehnen et snooze", async () => {
    const { props, gesten } = await panelProps({ fremd: true });
    expect(typeof props.onAktion, "le panneau doit garder un handler : `nav` reste").toBe("function");
    const n = { id: "p-dorian", an: "ma:enno-sandmark", typ: "schicht_zuweisung",
      prioritaet: "kritisch", titel: "Schicht zugewiesen" };
    await props.onAktion(n, { kind: "bestaetigen" });
    await props.onAktion(n, { kind: "ablehnen" }, { grund: "nein" });
    await props.onAktion(n, { kind: "snooze", stunden: 24 });
    await props.onAktion(n, { kind: "antworten" });
    expect(gesten.bestaetigen, "bestaetigen a été appelé dans la boîte d'un autre").not.toHaveBeenCalled();
    expect(gesten.ablehnen, "ablehnen a été appelé dans la boîte d'un autre").not.toHaveBeenCalled();
    expect(gesten.erinnern, "erinnern a déplacé la Frist d'autrui").not.toHaveBeenCalled();
    expect(gesten.markGelesen, "une quittance de lecture n'appartient qu'à celui qui lit")
      .not.toHaveBeenCalled();
  });

  it("`nav` PASSE encore : ouvrir un écran est une lecture, pas une mutation", async () => {
    const { props, gesten, geoeffnet } = await panelProps({ fremd: true });
    await props.onAktion({ id: "p-dorian", ziel: { tab: "schichten" } },
      { kind: "nav", ziel: { tab: "schichten" } });
    expect(geoeffnet.length, "la cible ne s'est pas ouverte — on a désarmé ET enfermé").toBe(1);
    expect(geoeffnet[0].ziel).toEqual({ tab: "schichten" });
    expect(gesten.markGelesen, "mais ouvrir n'accuse PAS la lecture d'autrui")
      .not.toHaveBeenCalled();
  });

  it("dans SA boîte, les trois gestes passent — le lot ne retire rien à personne", async () => {
    const { props, gesten } = await panelProps({ fremd: false });
    const n = { id: "x1", an: "dispo:master", typ: "freigabe", prioritaet: "kritisch", titel: "X" };
    await props.onAktion(n, { kind: "bestaetigen" });
    await props.onAktion(n, { kind: "snooze", stunden: 3 });
    expect(gesten.bestaetigen).toHaveBeenCalledWith("x1");
    expect(gesten.erinnern).toHaveBeenCalledWith("x1", 3);
  });
});
