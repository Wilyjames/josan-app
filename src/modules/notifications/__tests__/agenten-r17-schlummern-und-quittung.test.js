// ============================================================
//  R17 · A3 / A6 / A13 — LE SNOOZE QUI NE RÉVEILLE PAS, ET L'ACCUSÉ
//  QUI DÉPLACE SA DATE.
//
//  CE QUI L'A FAIT NAÎTRE. Deux promesses écrites en toutes lettres dans
//  le module, et un seul mécanisme incapable de les tenir.
//
//  ① `repository.js` l.377-378 (backend KV, `erinnern`) :
//        « snooze : repousse la Frist ET remet la notif en NON-LUE
//          (sinon elle resterait dans « Infos » et ne réémergerait jamais) »
//     Le geste : `eigen[id] = { ...(eigen[id] || {}), g: null };` (l.393).
//     Le relecteur : `wendeStatusAn` (logic.js l.391) —
//        `gelesen_am: s.g || n.gelesen_am`
//     Un `null` ne remplace RIEN : `null || n.gelesen_am` rend
//     `n.gelesen_am`. Le journal de statut sait POSER un accusé, il ne
//     sait pas le RETIRER. Toute notification qui porte son `gelesen_am`
//     SUR ELLE — et le sidecar `state:notifv2` en est plein : le seed
//     réécrit par `seedeDemoNotifications` (dn09, dn10, mn05 portent
//     `gelesen_am: vor(48)`) — reste dans « Infos » après un snooze.
//     Le backend démo, lui, écrit `gelesen_am: null` directement sur la
//     notification (l.169) : les deux mondes ne se comportent pas pareil.
//
//     02.09.2026 — décision de Wilfrid, les 245 : ① N'EST PAS RÉPARÉ, et ce
//     n'est pas un oubli. L'avalement est réel, mais AUCUN geste ne peut
//     l'atteindre : `aktionenFuer` (logic.js l.293) ne propose « Erinnerung »
//     qu'à une notification `istOffen(n)` ou NON LUE. Celle qui porte déjà son
//     propre `gelesen_am` — dn09, dn10, mn05 du seed — n'a pas de bouton à
//     cliquer ; et la seule qui garde le bouton en étant lue (`kritisch` sans
//     accusé) reste « offen » par son `bestaetigt_am`, donc ne tombe pas dans
//     « Infos ». Le code de `wendeStatusAn` reste tel quel ; les deux témoins
//     d'A3 ci-dessous sont devenus SAINS et fixent CE comportement — le
//     journal POSE un accusé, il n'en retire pas, et la garde amont rend la
//     chose inoffensive — au lieu d'attendre une panne qui n'arrive jamais.
//
//  ② `repository.js` l.368-369 (backend KV, `bestaetigen`) :
//        `const jetzt = …; await this._setStatus(who, id, { b: jetzt, g: jetzt });`
//     `g` est écrasé SANS condition. Les deux autres backends protègent
//     la première fois : démo l.152 `gelesen_am: n.gelesen_am || jetzt`,
//     tables l.362 `.is("bestaetigt_am", null)`. A13 demande que « l'accusé
//     de lecture porte son lecteur et SA DATE » : ici la date de lecture
//     recule sur la date d'accusé, et un second clic sur « Zur Kenntnis
//     genommen » (A6 : F5, double-clic, rejeu) redate encore l'accusé.
//
//  CE QUI EST MESURÉ : la fonction pure `wendeStatusAn` sur le journal que
//  `erinnern` écrit réellement, puis le backend KV réel (`_kvBackend`,
//  exporté « pour le banc : c'est CE chemin qui tourne en production »)
//  sur un stockage mémoire vide. Aucune supposition sur l'écran.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { wendeStatusAn, istOffen, gruppiere, aktionenFuer } from "../logic.js";
import { _kvBackend, KV_STATUS_KEY, KV_NOTIF_V2_KEY, _resetDemo } from "../repository.js";

const WHO = { art: "ma", id: "daniel-hebinger" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  _resetDemo && _resetDemo();
});

describe("R17 · A3 — « Erinnerung » : repousser, c'est faire réémerger", () => {
  it("SAIN — le journal sait POSER un accusé de lecture sur une notification neuve", () => {
    const [n] = wendeStatusAn(
      [{ id: "x", prioritaet: "wichtig", gelesen_am: null }],
      { x: { g: "2026-09-02T09:00:00.000Z" } },
    );
    expect(n.gelesen_am).toBe("2026-09-02T09:00:00.000Z");
    expect(istOffen(n), "lue, elle quitte « Zu erledigen »").toBe(false);
  });

  // 02.09.2026 — décision de Wilfrid, les 245 : les deux témoins qui suivent
  // étaient des `it.fails` accusant `wendeStatusAn` d'avaler le `g: null` du
  // snooze. Le fait mesuré est exact, le scénario ne l'est pas : la garde de
  // `aktionenFuer` (logic.js l.293) retire le bouton « Erinnerung » à toute
  // notification qui porte déjà son `gelesen_am`. Rien à réparer dans le code —
  // ces deux témoins fixent désormais le comportement JUSTE, garde comprise,
  // pour qu'un futur assouplissement de la garde les fasse rougir.
  it("SAIN — un `g: null` du journal n'efface pas le `gelesen_am` porté par la notification", () => {
    // Ce que `erinnern` écrit, mot pour mot (repository.js l.393).
    const journal = { dn09: { g: null } };
    // Ce que le sidecar state:notifv2 contient réellement après
    // `seedeDemoNotifications` : la notification porte son `gelesen_am`.
    const posee = [{
      id: "dn09", prioritaet: "wichtig", titel: "Einsatzplan importiert",
      created_at: "2026-08-31T08:00:00.000Z", gelesen_am: "2026-08-31T10:00:00.000Z",
    }];
    const [nach] = wendeStatusAn(posee, journal);
    expect(nach.gelesen_am,
      "le journal de statut POSE un accusé de lecture — il n'en RETIRE pas")
      .toBe("2026-08-31T10:00:00.000Z");
    // Et voici pourquoi cela ne blesse personne : le geste n'existe pas.
    expect(aktionenFuer(nach).some((a) => a.kind === "snooze"),
      "déjà lue : « Erinnerung » ne lui est jamais proposée (logic.js l.293)")
      .toBe(false);
  });

  it("SAIN — une notification déjà lue ne se voit pas offrir « Erinnerung »", async () => {
    await _kvBackend.sende({
      id: "beleg-fehlt:t1", an: "ma:daniel-hebinger", typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt",
      gelesen_am: "2026-09-01T08:00:00.000Z", // lue hier, portée par la notification
    });

    const vorher = (await _kvBackend.list(WHO)).find((n) => n.id === "beleg-fehlt:t1");
    expect(vorher, "la notification est bien arrivée dans le sidecar v2").toBeTruthy();
    expect(aktionenFuer(vorher).some((a) => a.kind === "snooze"),
      "la garde amont : lue, elle n'a pas de bouton « Erinnerung » à cliquer")
      .toBe(false);

    // Le geste, forcé à la main, reste inoffensif : il repousse la Frist et
    // laisse la notification là où sa lecture l'a mise.
    await _kvBackend.erinnern(WHO, "beleg-fehlt:t1", 3);

    const liste = await _kvBackend.list(WHO);
    const mine = liste.find((n) => n.id === "beleg-fehlt:t1");
    expect(mine, "la notification est toujours là").toBeTruthy();
    expect(mine.deadline, "« Erinnerung » repousse bien la Frist").toBeTruthy();

    const { zuErledigen, infos } = gruppiere(liste);
    expect(infos.map((n) => n.id),
      "lue, elle appartient à « Infos » — et personne n'a pu la snoozer")
      .toContain("beleg-fehlt:t1");
    expect(zuErledigen.map((n) => n.id)).not.toContain("beleg-fehlt:t1");
  });
});

describe("R17 · A13 — la trace d'un accusé : son lecteur et SA date", () => {
  it("SAIN — l'accusé pose bien les deux dates quand rien n'existait", async () => {
    await _kvBackend.sende({ id: "k1", an: "ma:daniel-hebinger", typ: "t",
      prioritaet: "kritisch", titel: "Schicht geändert" });
    await _kvBackend.bestaetigen(WHO, "k1");
    const n = (await _kvBackend.list(WHO)).find((x) => x.id === "k1");
    expect(n.bestaetigt_am).toBeTruthy();
    expect(n.gelesen_am).toBeTruthy();
    expect(istOffen(n), "accusée, elle quitte « Zu erledigen »").toBe(false);
  });

  it("DÉFAUT — accuser réception RECULE la date de lecture déjà posée", async () => {
    await _kvBackend.sende({ id: "k2", an: "ma:daniel-hebinger", typ: "t",
      prioritaet: "kritisch", titel: "Schicht geändert" });
    await _kvBackend.markGelesen(WHO, "k2");
    const gelesenAm = (await _kvBackend.list(WHO)).find((x) => x.id === "k2").gelesen_am;
    expect(gelesenAm, "la lecture a bien été datée").toBeTruthy();

    await new Promise((r) => setTimeout(r, 5)); // le temps passe, la trace ne doit pas bouger
    await _kvBackend.bestaetigen(WHO, "k2");

    const nach = (await _kvBackend.list(WHO)).find((x) => x.id === "k2").gelesen_am;
    expect(nach,
      "A13 : la date de lecture appartient à la lecture — l'accusé ne la réécrit pas")
      .toBe(gelesenAm);
  });

  it("DÉFAUT — rejouer l'accusé (double-clic, F5) redate l'accusé au lieu de ne rien faire",
    async () => {
      await _kvBackend.sende({ id: "k3", an: "ma:daniel-hebinger", typ: "t",
        prioritaet: "kritisch", titel: "Schicht geändert" });
      await _kvBackend.bestaetigen(WHO, "k3");
      const erste = MEM[KV_STATUS_KEY]["ma:daniel-hebinger"].k3.b;

      await new Promise((r) => setTimeout(r, 5));
      await _kvBackend.bestaetigen(WHO, "k3"); // le même geste, une seconde fois

      const zweite = MEM[KV_STATUS_KEY]["ma:daniel-hebinger"].k3.b;
      expect(zweite,
        "A6 : deux appels identiques laissent le même état — la démo et la table le font")
        .toBe(erste);
    });

  it("SAIN — les notifications émises vivent bien dans le sidecar v2, jamais dans les clés v1", async () => {
    await _kvBackend.sende({ id: "s1", an: "ma:daniel-hebinger", typ: "t", titel: "X" });
    expect(Array.isArray(MEM[KV_NOTIF_V2_KEY])).toBe(true);
    expect(MEM["state:hinweise"], "state:hinweise n'est jamais écrit ici").toBeUndefined();
  });
});
