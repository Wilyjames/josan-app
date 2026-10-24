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
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { DISPO_ALLOW, DROLE_LABEL } from "../lib/roles.js";
import { KV_NOTIF_V2_KEY, KV_STATUS_KEY, _resetDemo } from "../modules/notifications/repository.js";
import {
  ALLGEMEIN, imPostfach, istAllesSeher, istFremdesPostfach, postfachFilter, postfachId,
  postfachLabel, postfachUnion, postfaecherFuer,
} from "../modules/notifications/postfach.js";

const ADMIN = { art: "dispo", drole: "master" };
const LOHN = { art: "dispo", drole: "lohn" };
const MA = { art: "ma", id: "dorian-hellmann" };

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
  { id: "p-dorian", an: "ma:dorian-hellmann", typ: "schicht_zuweisung", prioritaet: "kritisch",
    titel: "Schicht zugewiesen", created_at: "2026-10-22T09:00:00.000Z" },
  { id: "p-samir", an: "ma:samir-khaled", typ: "schicht_aenderung", prioritaet: "kritisch",
    titel: "Schicht geändert", created_at: "2026-10-22T10:00:00.000Z" },
  { id: "p-konto", an: "konto:k-7731", typ: "recht_geaendert", prioritaet: "wichtig",
    titel: "Recht geändert", created_at: "2026-10-23T08:00:00.000Z" },
];

/** L'état lu de CHACUN, rangé sous son propre carnet (n°54 : la lecture est
 *  personnelle). Dorian a lu sa Schicht ; personne d'autre n'a rien lu. */
const STATUS = { "ma:dorian-hellmann": { "p-dorian": { g: "2026-10-22T11:00:00.000Z" } } };

async function postKleben() {
  await sSet(KV_NOTIF_V2_KEY, POST);
  await sSet(KV_STATUS_KEY, STATUS);
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Administrator" });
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
    expect(ids, "« même les Mitarbeiter doivent avoir leur Postfach »").toContain("ma:dorian-hellmann");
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
    const dorian = postfachFilter(union, "ma:dorian-hellmann").find((n) => n.id === "p-dorian");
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
    expect(boxen.map((b) => b.id)).toEqual(["ma:dorian-hellmann"]);
    expect(boxen[0].eigen, "sa boîte est la SIENNE : tous les gestes y restent armés").toBe(true);
    expect(postfachId(MA)).toBe("ma:dorian-hellmann");
    expect(istAllesSeher(MA)).toBe(false);
  });

  it("sa boîte porte ce qui lui est adressé ET la diffusion `ma:*` — rien du voisin", async () => {
    const union = await postfachUnion();
    expect(postfachFilter(union, "ma:dorian-hellmann").map((n) => n.id).sort())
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
    expect(ids).not.toContain("ma:dorian-hellmann");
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
    expect(postfachLabel({ id: "ma:dorian-hellmann", art: "ma" })).toContain("dorian-hellmann");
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
    postfachFilter(union, "ma:dorian-hellmann");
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
    expect(istFremdesPostfach(ADMIN, "ma:dorian-hellmann")).toBe(true);
    expect(istFremdesPostfach(ADMIN, "dispo:lohn")).toBe(true);
    expect(istFremdesPostfach(MA, "ma:dorian-hellmann")).toBe(false);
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
      .toContain("onAufgeraeumt={pf.fremd ? null : refresh}");
  });

  it("le sélecteur DIT qu'on ne fait que regarder — il ne porte aucun geste d'écriture", () => {
    expect(WAHL_SRC).toMatch(/Nur Ansicht/);
    expect(WAHL_SRC, "un sélecteur ne marque rien comme lu").not.toMatch(/markGelesen|markAlleGelesen/);
    expect(WAHL_SRC, "un sélecteur n'appelle pas le repository").not.toMatch(/notificationsRepository/);
  });

  it("la liste affichée vient de la boîte CHOISIE, et la cloche propre reste la cloche propre", () => {
    expect(GLOCKE_SRC, "la boîte étrangère remplace la liste du panneau…")
      .toContain("list={pf.liste || list} laedt={laedt || pf.laedt}");
    expect(GLOCKE_SRC, "…et jamais la liste qui fait sonner la cloche (badge, carte d'arrivée)")
      .toContain("const anzahl = zaehleUngelesen(list);");
  });
});
