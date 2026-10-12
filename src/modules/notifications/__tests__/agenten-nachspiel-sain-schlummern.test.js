// ============================================================
//  03.09.2026 — NACHSPIEL DES « SAINS » (R17 · schlummern-und-quittung).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09, deux témoins de
//  `agenten-r17-schlummern-und-quittung.test.js` ont été rendus SAINS. Le
//  premier (« après Erinnerung, `lu` peut de nouveau se poser ») est une
//  garde neuve ; le second (« `wendeStatusAn` avale le `g: null` du snooze »)
//  a été écarté SUR LECTURE du code : « la garde amont `aktionenFuer` retire
//  le bouton à toute notification qui porte déjà son `gelesen_am` ».
//  Wilfrid n'accepte plus un verdict rendu en LISANT. Ce banc-ci rejoue les
//  deux cas par les PORTES RÉELLES du module — `_kvBackend.sende`,
//  `markGelesen`, `erinnern`, `bestaetigen`, `list`, puis `aktionenFuer` et
//  `gruppiere`, exactement la chaîne de NotificationBell — sur le magasin en
//  mémoire de la maison (MEM). Aucune assertion ne lit du texte de source.
//
//  CE QU'ON A TENTÉ DE PRODUIRE, et par où :
//   (a) « une notification qu'on peut repousser et qui ne réémerge jamais » :
//       on la fait naître par `sende()` (la seule porte d'émission du backend
//       KV), on la lit par `list()`, on demande ses gestes à `aktionenFuer`,
//       on clique `erinnern()`, on relit. Les QUATRE combinaisons de priorité
//       (info / wichtig / kritisch) × (lue portée / non lue) sont parcourues.
//   (b) « le snooze ne réveille pas » : lecture posée par `markGelesen`
//       (le geste de la cloche), puis `erinnern`, puis relecture.
//   (c) le bord que la refutation nommait comme seul survivant :
//       kritisch + `gelesen_am` porté + pas d'accusé — le seul cas où le
//       bouton survit à une lecture. On le joue, ET on joue la suite que la
//       refutation n'avait pas jouée : l'accusé qui vient APRÈS le snooze.
//
//  VERDICT MESURÉ : SAIN, par la garde amont — mais la garde n'est PAS celle
//  qu'on croyait seule. Deux faits, mesurés ici :
//   1. aucune porte de PRODUCTION ne pose `gelesen_am` SUR la notification —
//      `sende()` l'accepte, mais dans src/modules aucun appelant hors
//      notifications ne le passe (seul le seed de démo le fait). Sans
//      `gelesen_am` porté, `s.g || n.gelesen_am` rend `null || undefined` :
//      le snooze rend bel et bien la notification non lue.
//   2. le seul cas où le bouton survit à une lecture (kritisch non accusée)
//      reste dans « Zu erledigen » par son `bestaetigt_am` manquant — mesuré
//      ici par `gruppiere()`, pas déduit.
//  Le banc reste comme garde-fou : si un jour `aktionenFuer` s'assouplit, ou
//  si un producteur se met à poser `gelesen_am`, c'est ICI que ça rougit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _kvBackend, _resetDemo } from "../repository.js";
import { aktionenFuer, gruppiere, istOffen } from "../logic.js";

const WHO = { art: "ma", id: "dorian-hellmann" };
const AN = "ma:dorian-hellmann";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV — celui qui tourne en production
  _resetDemo && _resetDemo();
});

const holen = async (id) => (await _kvBackend.list(WHO)).find((n) => n && n.id === id) || null;
const hatSnooze = (n) => aktionenFuer(n).some((a) => a.kind === "snooze");

describe("R17 · rejeu FONCTIONNEL — le snooze réveille-t-il vraiment ?", () => {
  // Cas SAIN n°1 de la liste : « après Erinnerung, `lu` peut de nouveau se
  // poser ». Rejoué de bout en bout par les portes, jamais par la lecture du
  // journal : c'est `list()` qui répond, comme pour l'écran.
  it("SAIN — lue par la cloche, repoussée, elle redevient NON LUE et se relaisse lire", async () => {
    await _kvBackend.sende({ id: "r17n-1", an: AN, typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt", text: "…" });

    const neuf = await holen("r17n-1");
    expect(neuf.gelesen_am, "à l'émission, rien n'est lu").toBeFalsy();
    expect(hatSnooze(neuf), "non lue : le bouton « Erinnerung » est là").toBe(true);

    await _kvBackend.markGelesen(WHO, "r17n-1");
    const lue = await holen("r17n-1");
    expect(lue.gelesen_am, "la cloche a posé la date").toBeTruthy();
    expect(istOffen(lue), "lue, elle quitte « Zu erledigen »").toBe(false);

    await _kvBackend.erinnern(WHO, "r17n-1", 3);
    const nach = await holen("r17n-1");
    expect(nach.gelesen_am, "le snooze la rend NON LUE — c'est tout son sens").toBeFalsy();
    expect(istOffen(nach), "et elle revient dans « Zu erledigen »").toBe(true);
    expect(hatSnooze(nach), "le geste reste offert").toBe(true);

    // …et la lecture suivante se repose : `_setStatusErstmals` teste `!neu[k]`,
    // donc le `null` du snooze (falsy) est bien réécrit. Un futur passage à
    // `!(k in neu)` tuerait le snooze en silence : ce témoin l'attrape.
    await _kvBackend.markGelesen(WHO, "r17n-1");
    const relue = await holen("r17n-1");
    // ============================================================
    //  12.10.2026 · n°488 — CE TÉMOIN COURAIT APRÈS UNE MILLISECONDE.
    //
    //  La ligne d'ici était `expect(relue.gelesen_am).not.toBe(lue.gelesen_am)`
    //  et elle a rougi, seule et sans charge : les deux `markGelesen` tombent
    //  dans la MÊME milliseconde sur une machine rapide, donc le même
    //  horodatage ISO (mesuré : « expected '…903Z' not to be '…903Z' »). Un
    //  témoin qui dépend de la vitesse de la machine ne garde rien : il rougit
    //  un jour sur deux et apprend à être ignoré.
    //
    //  ET IL NE GARDAIT RIEN DE PLUS QUE LA LIGNE AU-DESSUS. La régression que
    //  son commentaire nomme (`!neu[k]` devenant `!(k in neu)`) laisserait le
    //  `null` du snooze EN PLACE : `relue.gelesen_am` serait nul, et c'est
    //  `toBeTruthy()` qui l'attrape, pas une comparaison de dates. Le seul cas
    //  qu'une date différente attraperait en plus serait l'ancienne date
    //  RESSUSCITÉE — or le snooze vient de la mettre à `null` et la ligne
    //  `nach.gelesen_am … toBeFalsy()` l'a prouvé trois lignes plus haut.
    //
    //  On garde donc l'intention, en la disant : la date est reposée, elle
    //  n'est pas le `null` du snooze, et elle n'est pas ANTÉRIEURE à la
    //  première lecture. Trois faits vrais quelle que soit l'horloge.
    // ============================================================
    expect(relue.gelesen_am, "la relecture se date de nouveau").toBeTruthy();
    expect(relue.gelesen_am, "et ce n'est pas le `null` que le snooze avait posé").not.toBe(nach.gelesen_am);
    expect(relue.gelesen_am >= lue.gelesen_am,
      "une relecture ne peut pas être datée d'avant la première").toBe(true);
  });

  it("SAIN — la Frist est réellement repoussée par le même geste", async () => {
    await _kvBackend.sende({ id: "r17n-2", an: AN, typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt",
      deadline: "2026-09-03T09:00:00.000Z" });
    await _kvBackend.erinnern(WHO, "r17n-2", 3);
    const nach = await holen("r17n-2");
    expect(nach.deadline > "2026-09-03T09:00:00.000Z",
      "repousser, c'est repousser la Frist ET la lecture").toBe(true);
  });
});

describe("R17 · rejeu FONCTIONNEL — l'avalement du `g: null` a-t-il une porte ?", () => {
  // LE CŒUR DU REJEU. Le verdict SAIN du 02.09 reposait sur une seule phrase
  // lue dans le code. On la met à l'épreuve en parcourant TOUTES les formes
  // qu'une notification peut prendre à la sortie de `sende()` — la seule porte
  // d'émission du backend KV — et en demandant, pour chacune, les deux
  // questions qui décident : le bouton est-il offert ? et si oui, le snooze
  // fait-il son travail ?
  const formen = [
    { id: "f-info-frisch", prioritaet: "info", gelesen_am: null },
    { id: "f-info-gelesen", prioritaet: "info", gelesen_am: "2026-09-01T08:00:00.000Z" },
    { id: "f-wichtig-frisch", prioritaet: "wichtig", gelesen_am: null },
    { id: "f-wichtig-gelesen", prioritaet: "wichtig", gelesen_am: "2026-09-01T08:00:00.000Z" },
    { id: "f-kritisch-frisch", prioritaet: "kritisch", gelesen_am: null },
    { id: "f-kritisch-gelesen", prioritaet: "kritisch", gelesen_am: "2026-09-01T08:00:00.000Z" },
  ];

  it("SAIN — aucune des six formes ne donne « repousse-moi puis oublie-moi »", async () => {
    for (const f of formen) {
      await _kvBackend.sende({ an: AN, typ: "beleg_fehlt", titel: "T", ...f });
    }
    const vus = [];
    for (const f of formen) {
      const n = await holen(f.id);
      expect(n, `${f.id} est bien arrivée par la porte d'émission`).toBeTruthy();
      const bouton = hatSnooze(n);
      if (!bouton) { vus.push([f.id, "pas de bouton"]); continue; }
      // Le bouton existe : on CLIQUE, par la porte, et on relit.
      await _kvBackend.erinnern(WHO, f.id, 3);
      const nach = await holen(f.id);
      const { zuErledigen } = gruppiere(await _kvBackend.list(WHO));
      const visible = zuErledigen.some((x) => x.id === f.id);
      // La promesse du module (repository.js, en-tête d'`erinnern`) : « remet
      // la notif en NON-LUE (sinon elle resterait dans Infos et ne
      // réémergerait jamais) ». Elle est tenue si l'un des deux est vrai :
      // ou bien la lecture est effacée, ou bien elle est restée à traiter.
      expect(!nach.gelesen_am || visible,
        `${f.id} : repoussée, elle doit réémerger — soit non lue, soit encore « Zu erledigen »`)
        .toBe(true);
      vus.push([f.id, nach.gelesen_am ? "reste Zu erledigen" : "redevenue non lue"]);
    }
    // Les six formes ont bien été parcourues — pas un `continue` silencieux.
    expect(vus).toHaveLength(6);
  });

  // Le seul bord que la refutation nommait comme survivant, joué pour de vrai,
  // et POUSSÉ D'UN CRAN : l'accusé qui vient APRÈS le snooze. C'est le geste
  // que l'écran propose en premier sur une kritisch (« Zur Kenntnis genommen »),
  // donc le plus probable — et c'est lui qui la fait basculer dans « Infos ».
  it("SAIN — kritisch lue mais non accusée : elle reste à traiter, et l'accusé la range en connaissance de cause", async () => {
    await _kvBackend.sende({ id: "r17n-krit", an: AN, typ: "baustelle_storniert",
      prioritaet: "kritisch", titel: "Baustelle storniert",
      gelesen_am: "2026-09-01T08:00:00.000Z" });

    const n0 = await holen("r17n-krit");
    expect(hatSnooze(n0), "kritisch non accusée : le bouton survit à la lecture").toBe(true);

    await _kvBackend.erinnern(WHO, "r17n-krit", 3);
    const n1 = await holen("r17n-krit");
    // L'avalement EST réel — on le mesure, on ne le nie pas.
    expect(n1.gelesen_am, "le `g: null` du journal n'efface pas la date PORTÉE")
      .toBe("2026-09-01T08:00:00.000Z");
    // …et voici pourquoi il ne blesse personne : la garde n'est pas la lecture,
    // c'est l'accusé manquant. Mesuré par le groupeur de la cloche.
    const g1 = gruppiere(await _kvBackend.list(WHO));
    expect(g1.zuErledigen.some((x) => x.id === "r17n-krit"),
      "elle NE tombe PAS dans « Infos » : §5 la retient tant que l'accusé manque").toBe(true);
    expect(g1.infos.some((x) => x.id === "r17n-krit")).toBe(false);

    // La suite que personne n'avait jouée : l'accusé. Il la range — mais
    // c'est un geste EXPLICITE de la personne, pas un oubli du snooze.
    await _kvBackend.bestaetigen(WHO, "r17n-krit");
    const g2 = gruppiere(await _kvBackend.list(WHO));
    expect(g2.infos.some((x) => x.id === "r17n-krit"),
      "accusée : elle rejoint « Infos » — c'est ce que l'accusé veut dire").toBe(true);
  });

  // 03.09.2026 — LE FAIT QUI FERME LE DOSSIER, mesuré et non lu : la forme
  // dangereuse (notification PORTANT son `gelesen_am`) n'a pas de producteur
  // dans l'app. `sende()` l'accepte — le seed de démo s'en sert — mais aucun
  // appelant de production ne le passe. On le mesure ici par un VRAI émetteur
  // d'un AUTRE module : le constat « nicht durchgeführt » de la Durchführung,
  // qui envoie sa cloche au Mitarbeiter (repository.js, `melde` local).
  it("SAIN — une cloche née d'un VRAI module arrive non lue : le snooze a prise sur elle", async () => {
    const { durchfuehrungRepository } = await import("../../durchfuehrung/repository.js");
    await durchfuehrungRepository.setzen({
      tag: "03.08-09.08.26", name: "Dorian", maId: "dorian-hellmann",
      schichtKey: "b0:t0:p0", status: "nicht_durchgefuehrt",
      grundId: "nicht_erschienen", akteur: "Einsatzleitung" });

    const liste = await _kvBackend.list(WHO);
    const n = liste.find((x) => x && x.typ === "schicht_nicht_durchgefuehrt");
    expect(n, "la cloche est bien née par la porte d'un vrai module").toBeTruthy();
    expect(n.gelesen_am, "née non lue : le `g: null` du snooze aura donc prise sur elle")
      .toBeFalsy();

    await _kvBackend.markGelesen(WHO, n.id);
    expect((await holen(n.id)).gelesen_am).toBeTruthy();
    await _kvBackend.erinnern(WHO, n.id, 3);
    expect((await holen(n.id)).gelesen_am,
      "et le snooze la réveille pour de bon").toBeFalsy();
  });
});
