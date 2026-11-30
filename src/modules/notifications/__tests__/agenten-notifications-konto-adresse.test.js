// ============================================================
//  03.09.2026 — PROPRIETAIRE TRANCHE. Trois décisions, un banc.
//
//  Q21 · LA CLOCHE SAIT VISER UN COMPTE. Le banc R06/A12 (preuve ③) l'a
//  chiffré le 03.09 au matin : « les quatre seules formes d'adresse de
//  `an:` sont 'dispo', 'dispo:<drole>', 'ma:*' et 'ma:<id>' […] un compte
//  Dispo n'a pas d'adresse à lui : prévenir l'intéressé par `dispo:lohn`
//  préviendrait TOUS les porteurs du profil `lohn` plus l'Administrator
//  (SIEHT_ALLE_DISPO) ». Proprietaire tranche : une CINQUIÈME forme,
//  `konto:<id>`, et une notification « Recht geändert » qui l'emprunte.
//
//  Q8 · LA TRACE DE L'ACCUSÉ. La garde n158 déclare `_setStatus` et
//  `_setStatusErstmals` dans la dette connue avec cette phrase : « la
//  trace, si elle manque, se pose chez leurs appelants (bestaetigen,
//  ablehnen) ». Vérifié ce matin : elle manquait. Un « Zur Kenntnis
//  genommen » — l'accusé de lecture OBLIGATOIRE d'une notification
//  kritisch (§5) — et un REFUS ne laissaient pas une ligne au Verlauf.
//
//  RENVOI #13 · LA SUPPRESSION QUI NE PRÉVIENT PERSONNE. Les trois gestes
//  de la délégation parlent (assigner, proposer, accepter) ; le quatrième,
//  le seul irréversible, était muet. Le payload est posé ici ;
//  `koordination/` — qui ne m'appartient pas — l'appellera.
//
//  CE QUI EST MESURÉ : les fonctions réelles de logic.js et
//  ereignisse.js, et le backend KV réel (`_kvBackend`, celui qui tourne en
//  production) sur un stockage mémoire vide, relu par le VRAI lecteur du
//  Verlauf (`verlaufListe`). Aucun écran supposé, aucun mock.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { DROLE_ORDER } from "../../../lib/roles.js";
import {
  istKontoZiel, kontoAdresse, KONTO_PRAEFIX, passtZuWho, wirdGeliefert,
  zielErreichbar, sicheresZiel, istOffen, aktionenFuer,
} from "../logic.js";
import { rechtEntzogenNotif, aufgabeGeloeschtNotif } from "../ereignisse.js";
import { _kvBackend, notifKey, KV_NOTIF_V2_KEY, _resetDemo } from "../repository.js";

// Les quatorze profils : les treize de la Disposition + l'Administrator.
const PROFILE = ["master", ...DROLE_ORDER];

const KONTO = "8f2c-lohn-anna";       // l'identifiant du COMPTE (profiles.id)
const ANDERES = "1b7e-lohn-bernd";    // un collègue, MÊME profil `lohn`

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);                     // le chemin KV : celui de la production
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

// ------------------------------------------------------------
//  Q21 ① — la forme d'adresse elle-même.
// ------------------------------------------------------------
describe("Q21 · UNIT — `konto:<id>`, la cinquième forme d'adresse", () => {
  it("elle se reconnaît, et un préfixe NU n'est pas une adresse", () => {
    expect(KONTO_PRAEFIX).toBe("konto:");
    expect(kontoAdresse(KONTO)).toBe("konto:" + KONTO);
    expect(istKontoZiel(kontoAdresse(KONTO))).toBe(true);
    // « une notification adressée à personne ne prétend pas être livrée »
    expect(istKontoZiel("konto:"), "un identifiant vide ne vise personne").toBe(false);
    expect(istKontoZiel(""), "").toBe(false);
    expect(istKontoZiel(null)).toBe(false);
    // elle ne se confond avec aucune des quatre autres
    expect(istKontoZiel("dispo")).toBe(false);
    expect(istKontoZiel("dispo:lohn")).toBe(false);
    expect(istKontoZiel("ma:*")).toBe(false);
    expect(istKontoZiel("ma:enno-sandmark")).toBe(false);
  });

  it("elle n'atteint QUE le compte nommé — ni ses collègues de profil, ni l'Administrator", () => {
    const n = { an: kontoAdresse(KONTO), typ: "recht_geaendert", ziel: { view: "konto" } };
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: KONTO }),
      "l'intéressée la reçoit").toBe(true);
    expect(passtZuWho(n, { art: "dispo", drole: "lohn", kontoId: ANDERES }),
      "son collègue du MÊME profil `lohn` ne la reçoit pas — c'est tout l'objet de Q21").toBe(false);
    // Le n°59 (« l'Administrator voit tout ») porte sur les adresses de la
    // DISPOSITION. Une adresse personnelle reste personnelle, comme `ma:<id>`.
    expect(passtZuWho(n, { art: "dispo", drole: "master" }),
      "l'Administrator ne reçoit pas le courrier personnel des autres").toBe(false);
    expect(passtZuWho(n, { art: "dispo", drole: "master", kontoId: ANDERES })).toBe(false);
    // …et aucun des quatorze profils, sans son `kontoId`, ne l'attrape au passage.
    for (const drole of PROFILE)
      expect(passtZuWho(n, { art: "dispo", drole }), drole).toBe(false);
    // Elle marche aussi pour un compte de Mitarbeiter — l'adresse vise le
    // COMPTE, pas le côté de la maison où il travaille.
    expect(passtZuWho(n, { art: "ma", id: "enno-sandmark", kontoId: KONTO })).toBe(true);
    expect(passtZuWho(n, { art: "ma", id: "enno-sandmark" })).toBe(false);
  });

  it("aucune cloche d'aujourd'hui ne bouge : les quatre formes existantes répondent comme hier", () => {
    const who = { art: "dispo", drole: "lohn", kontoId: KONTO };
    expect(passtZuWho({ an: "dispo" }, who)).toBe(true);
    expect(passtZuWho({ an: "dispo:lohn" }, who)).toBe(true);
    expect(passtZuWho({ an: "dispo:material" }, who)).toBe(false);
    expect(passtZuWho({ an: "ma:*" }, { art: "ma", id: "x", kontoId: KONTO })).toBe(true);
    expect(passtZuWho({ an: "ma:x" }, { art: "ma", id: "x", kontoId: KONTO })).toBe(true);
    expect(passtZuWho({ an: "ma:y" }, { art: "ma", id: "x", kontoId: KONTO })).toBe(false);
  });
});

// ------------------------------------------------------------
//  Q21 ② — la livraison stricte, et le clic qui n'est jamais mort.
// ------------------------------------------------------------
describe("Q21 · UNIT — la livraison stricte reconnaît le ciblage par compte", () => {
  const n = () => ({ an: kontoAdresse(KONTO), typ: "recht_geaendert",
    prioritaet: "kritisch", titel: "Recht geändert", ziel: { view: "konto" } });

  it("ciblage explicite = livraison garantie, comme `dispo:<drole>`", () => {
    expect(wirdGeliefert(n(), { art: "dispo", drole: "lohn", kontoId: KONTO })).toBe(true);
    expect(wirdGeliefert(n(), { art: "dispo", drole: "lohn", kontoId: ANDERES })).toBe(false);
  });

  it("un compte dont le profil est INCONNU de la matrice garde l'accès à sa propre page", () => {
    // Q06/Q41 : un drole que `DISPO_ALLOW` ignore n'hérite plus d'aucun droit
    // (allow = []). Sans la clause Q21, la page de son propre compte lui serait
    // déclarée inatteignable — l'app lui cacherait l'écran même où le
    // changement se lit.
    const fremd = { art: "dispo", drole: "GibtEsNicht", kontoId: KONTO };
    expect(zielErreichbar(n(), fremd), "sa page reste ouvrable").toBe(true);
    expect(wirdGeliefert(n(), fremd), "et l'avis lui est livré").toBe(true);
    expect(sicheresZiel(n(), fremd), "le clic ne se replie pas ailleurs")
      .toEqual({ view: "konto" });
  });

  it("la borne tient : une adresse personnelle n'ouvre pas les écrans qu'on n'a pas", () => {
    const versteckt = { ...n(), ziel: { view: "loehne" } };
    expect(zielErreichbar(versteckt, { art: "dispo", drole: "material", kontoId: KONTO }),
      "`konto:<id>` ne donne pas la vue `loehne` au Materialwirtschaft").toBe(false);
    const z = sicheresZiel(versteckt, { art: "dispo", drole: "material", kontoId: KONTO });
    expect(z.view, "…le clic est routé vers un écran autorisé, jamais un no-op")
      .not.toBe("loehne");
  });

  it("les quatorze profils gardent leur cible `konto` — la clause n'a rien élargi", () => {
    for (const drole of PROFILE)
      expect(sicheresZiel(n(), { art: "dispo", drole, kontoId: KONTO }), drole)
        .toEqual({ view: "konto" });
  });
});

// ------------------------------------------------------------
//  Q21 ③ — le payload « Recht geändert ».
// ------------------------------------------------------------
describe("Q21 · UNIT — `rechtEntzogenNotif`, l'avis qui va à l'intéressé", () => {
  it("adresse, type, cible et rang : la personne ne peut pas ne pas le voir", () => {
    const n = rechtEntzogenNotif({ kontoId: KONTO, name: "Anna Weber",
      drole: "lohn", bereich: "abschluss", wer: "Proprietaire" });
    expect(n.an).toBe("konto:" + KONTO);
    expect(n.typ).toBe("recht_geaendert");
    expect(n.titel).toBe("Recht geändert");
    expect(n.ziel).toEqual({ view: "konto" });
    // `kritisch` : elle reste dans « Zu erledigen » jusqu'à un accusé
    // EXPLICITE (§5). Une `wichtig` en sortirait dès la première ouverture
    // de la cloche — le changement se perdrait dans un défilement.
    expect(n.prioritaet).toBe("kritisch");
    expect(istOffen(n), "ouverte tant que rien n'est accusé").toBe(true);
    expect(aktionenFuer(n).some((a) => a.kind === "bestaetigen"),
      "l'accusé §5 est garanti").toBe(true);
    expect(istOffen({ ...n, gelesen_am: "2026-09-03T09:00:00.000Z" }),
      "lue ne suffit pas : il faut avoir dit « Zur Kenntnis »").toBe(true);
  });

  it("le texte nomme ce qui a bougé, l'auteur, et renvoie à la page du compte", () => {
    const n = rechtEntzogenNotif({ kontoId: KONTO, name: "Anna Weber",
      drole: "lohn", bereich: "abschluss", wer: "Proprietaire" });
    expect(n.text).toContain("Anna Weber");
    expect(n.text).toContain("lohn");
    expect(n.text).toContain("abschluss");
    expect(n.text).toContain("Proprietaire");
    expect(n.text).toContain("Mein Konto");
  });

  it("on n'invente rien : ce que l'appelant ne nomme pas n'apparaît pas", () => {
    const n = rechtEntzogenNotif({ kontoId: KONTO });
    expect(n.an).toBe("konto:" + KONTO);
    expect(n.text).not.toContain("Profil:");
    expect(n.text).not.toContain("Bereich:");
    expect(n.text).not.toContain("von "); // aucun auteur inventé
  });

  it("sans compte, PAS de cloche — plutôt rien qu'un avis adressé à personne", () => {
    expect(rechtEntzogenNotif({ kontoId: "" })).toBeNull();
    expect(rechtEntzogenNotif({})).toBeNull();
    expect(rechtEntzogenNotif()).toBeNull();
  });

  it("deux changements successifs = deux faits : le second n'efface pas le premier", () => {
    const a = rechtEntzogenNotif({ kontoId: KONTO, drole: "lohn" });
    const b = rechtEntzogenNotif({ kontoId: KONTO, drole: "material" });
    // Pas d'`id` déterministe : `repository.sende` remplace par id, et
    // `statusVergessen` jetterait l'accusé déjà donné.
    expect(a.id).toBeUndefined();
    expect(b.id).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  Q21 ④ — KETTE : du payload à la cloche du destinataire, backend réel.
// ------------------------------------------------------------
describe("Q21 · KETTE — le sidecar KV livre l'avis au seul compte visé", () => {
  it("l'intéressée l'a dans sa cloche ; son collègue de profil ne l'a pas", async () => {
    await _kvBackend.sende(rechtEntzogenNotif({ kontoId: KONTO, name: "Anna Weber",
      drole: "lohn", bereich: "abschluss", wer: "Proprietaire" }));
    expect((MEM[KV_NOTIF_V2_KEY] || []).length, "l'avis est bien posé").toBe(1);

    const anna = await _kvBackend.list({ art: "dispo", drole: "lohn", kontoId: KONTO });
    expect(anna.map((n) => n.typ)).toContain("recht_geaendert");

    const bernd = await _kvBackend.list({ art: "dispo", drole: "lohn", kontoId: ANDERES });
    expect(bernd.map((n) => n.typ),
      "le même profil `lohn`, un autre compte : rien").not.toContain("recht_geaendert");

    const admin = await _kvBackend.list({ art: "dispo", drole: "master" });
    expect(admin.map((n) => n.typ),
      "l'Administrator ne lit pas le courrier personnel").not.toContain("recht_geaendert");
  });

  it("la clé de cache sépare deux comptes du même profil — sinon l'un lirait la liste de l'autre", () => {
    expect(notifKey({ art: "dispo", drole: "lohn", kontoId: KONTO }))
      .not.toBe(notifKey({ art: "dispo", drole: "lohn", kontoId: ANDERES }));
    // …et les clés d'aujourd'hui ne changent pas d'un caractère.
    expect(notifKey({ art: "dispo", drole: "master" })).toBe("dispo:master");
    expect(notifKey({ art: "ma", id: "enno-sandmark" })).toBe("ma:enno-sandmark");
  });
});

// ------------------------------------------------------------
//  Q8 — l'accusé et le refus laissent leur ligne au Verlauf.
// ------------------------------------------------------------
describe("Q8 · KETTE — la trace vit chez `bestaetigen` et `ablehnen`", () => {
  const WHO = { art: "ma", id: "enno-sandmark" };

  it("« Zur Kenntnis genommen » s'écrit au Verlauf, avec son auteur et son rôle", async () => {
    await _kvBackend.bestaetigen(WHO, "nx-probe-1");
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_bestaetigt");
    expect(e, "l'accusé §5 ne laissait aucune trace").toBeTruthy();
    expect(e.domaene).toBe("notifications");
    expect(e.ref).toBe("nx-probe-1");
    expect(e.akteur).toBe("Proprietaire");
    expect(e.rolle).toBe("Administrator");
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.nachher, "la date de l'accusé").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.details.empfaenger, "le cahier §1 veut savoir QUI a répondu")
      .toBe("ma:enno-sandmark");
  });

  it("un refus s'écrit aussi, et il emporte son motif", async () => {
    await _kvBackend.ablehnen(WHO, "nx-probe-2", "Ich bin an dem Tag im Urlaub");
    const log = await verlaufListe("notifications");
    const e = log.find((x) => x.aktion === "notification_abgelehnt");
    expect(e, "un refus ne laissait aucune trace").toBeTruthy();
    expect(e.ref).toBe("nx-probe-2");
    expect(e.grund, "« motif lorsqu'il est obligatoire » (cahier §1)")
      .toBe("Ich bin an dem Tag im Urlaub");
  });

  it("un rejeu n'écrit PAS une seconde ligne (clause ③ de la garde n158)", async () => {
    await _kvBackend.bestaetigen(WHO, "nx-probe-3");
    await _kvBackend.bestaetigen(WHO, "nx-probe-3"); // double-clic, F5, rejeu
    const log = await verlaufListe("notifications");
    expect(log.filter((x) => x.aktion === "notification_bestaetigt"
      && x.ref === "nx-probe-3").length).toBe(1);
  });

  it("LIRE n'est pas DÉCIDER : `markGelesen` ne trace toujours pas", async () => {
    await _kvBackend.markGelesen(WHO, "nx-probe-4");
    const log = await verlaufListe("notifications");
    expect(log.length, "tracer chaque ouverture de cloche noierait le journal").toBe(0);
  });
});

// ------------------------------------------------------------
//  Renvoi #13 — la suppression d'une Aufgabe déléguée.
// ------------------------------------------------------------
describe("Renvoi #13 · UNIT — la suppression prévient enfin le `zugewiesenVon`", () => {
  it("l'avis part à CELUI QUI A DÉLÉGUÉ, sur son écran de suivi", () => {
    const n = aufgabeGeloeschtNotif("teamleiter", { titel: "Kegel nachbestellen",
      besitzerRolle: "material", wer: "Anna Weber", deadline: "2026-09-10" });
    expect(n.an).toBe("dispo:teamleiter");
    expect(n.typ).toBe("aufgabe_geloescht");
    expect(n.titel).toBe("Aufgabe gelöscht");
    expect(n.ziel).toEqual({ view: "ueberwachung" });
    // `wichtig` : elle reste ouverte tant qu'elle n'est pas LUE. Pas
    // `kritisch` — la suppression est un fait accompli, demander un accusé à
    // celui qui la subit ne lui rend rien.
    expect(n.prioritaet).toBe("wichtig");
    expect(istOffen(n)).toBe(true);
    expect(istOffen({ ...n, gelesen_am: "2026-09-03T09:00:00.000Z" })).toBe(false);
  });

  it("le texte dit LE TITRE, l'Abteilung, l'auteur et la Frist perdue", () => {
    const n = aufgabeGeloeschtNotif("teamleiter", { titel: "Kegel nachbestellen",
      besitzerRolle: "material", wer: "Anna Weber", deadline: "2026-09-10" });
    expect(n.text).toContain("Kegel nachbestellen");
    expect(n.text).toContain("material");
    expect(n.text).toContain("Anna Weber");
    expect(n.text).toContain("10.09.2026");   // AUDIT A3 (30.11) : la Frist à l'allemande
  });

  it("on n'invente ni auteur ni Frist quand l'appelant n'en donne pas", () => {
    const n = aufgabeGeloeschtNotif("chefin", { titel: "Bericht" });
    expect(n.an).toBe("dispo:chefin");
    expect(n.text).toContain("Bericht");
    expect(n.text).not.toContain("von ");
    expect(n.text).not.toContain("Frist war");
  });

  it("elle est livrée au délégant, et à lui seul — pas au porteur", () => {
    const n = aufgabeGeloeschtNotif("teamleiter", { titel: "X", besitzerRolle: "material" });
    expect(wirdGeliefert(n, { art: "dispo", drole: "teamleiter" })).toBe(true);
    expect(wirdGeliefert(n, { art: "dispo", drole: "material" }),
      "le porteur vient de la supprimer : on ne la lui annonce pas").toBe(false);
    expect(wirdGeliefert(n, { art: "ma", id: "enno-sandmark" })).toBe(false);
    // `ueberwachung` est bien SA vue : le clic n'est pas mort.
    expect(zielErreichbar(n, { art: "dispo", drole: "teamleiter" })).toBe(true);
    expect(sicheresZiel(n, { art: "dispo", drole: "teamleiter" }))
      .toEqual({ view: "ueberwachung" });
  });
});
