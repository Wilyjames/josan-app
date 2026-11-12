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
//     02.09.2026 — décision de le propriétaire, les 245 : ① N'EST PAS RÉPARÉ, et ce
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
//     03.09.2026 — ② EST RÉPARÉ (repository.js l.383-420). Le patch de
//     `bestaetigen` / `ablehnen` ne passe plus par `_setStatus` (qui écrase
//     toujours) mais par `_setStatusErstmals`, qui ne pose une clef que là où
//     RIEN n'est écrit ; et `_schonGelesen(id)` regarde en plus la date de
//     lecture PORTÉE PAR LA NOTIFICATION dans le sidecar v2 (le seed en est
//     plein) : quand elle existe, l'accusé n'écrit plus de `g` du tout, car
//     `wendeStatusAn` fait gagner `s.g` sur `n.gelesen_am` et un `g` posé ici
//     reculerait la vraie heure. Le KV rejoint ainsi la démo (`n.gelesen_am ||
//     jetzt`) et les tables (`.is("bestaetigt_am", null)`).
//     `markGelesen` (l.369) était resté le dernier écraseur du trio, et le banc
//     l'a mesuré ce soir : deux appels à 13 ms d'écart posaient DEUX dates de
//     lecture (…043Z puis …056Z), alors que la démo (`!n.gelesen_am`) et les
//     tables (`.is("gelesen_am", null)`) gardent la première depuis toujours.
//     Le double-clic sur la cloche part avant que `refresh()` ait reposé
//     `gelesen_am` : la garde de l'écran (NotificationBell l.54/67) ne suffit
//     pas. Même helper, donc, pour ce geste aussi.
//     `erinnern` reste seul à pouvoir REMETTRE `g` à null : il écrit le journal
//     en direct, hors des deux helpers — et « première fois » se mesurant sur
//     une VALEUR posée (`!neu[k]`) et non sur la présence de la clef, la
//     relecture qui suit un snooze se date bien de nouveau.
//     Les quatre témoins d'A13/A6 ci-dessous sont RÉPARÉS et fixent désormais
//     la règle : une date posée appartient au geste qui l'a posée.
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

const WHO = { art: "ma", id: "dorian-hellmann" };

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

  // 02.09.2026 — décision de le propriétaire, les 245 : les deux témoins qui suivent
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
      id: "beleg-fehlt:t1", an: "ma:dorian-hellmann", typ: "beleg_fehlt",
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
    await _kvBackend.sende({ id: "k1", an: "ma:dorian-hellmann", typ: "t",
      prioritaet: "kritisch", titel: "Schicht geändert" });
    await _kvBackend.bestaetigen(WHO, "k1");
    const n = (await _kvBackend.list(WHO)).find((x) => x.id === "k1");
    expect(n.bestaetigt_am).toBeTruthy();
    expect(n.gelesen_am).toBeTruthy();
    expect(istOffen(n), "accusée, elle quitte « Zu erledigen »").toBe(false);
  });

  it("RÉPARÉ — accuser réception ne recule pas la date de lecture déjà posée", async () => {
    await _kvBackend.sende({ id: "k2", an: "ma:dorian-hellmann", typ: "t",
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

  it("RÉPARÉ — rejouer l'accusé (double-clic, F5) ne redate plus l'accusé",
    async () => {
      await _kvBackend.sende({ id: "k3", an: "ma:dorian-hellmann", typ: "t",
        prioritaet: "kritisch", titel: "Schicht geändert" });
      await _kvBackend.bestaetigen(WHO, "k3");
      const erste = MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k3.b;

      await new Promise((r) => setTimeout(r, 5));
      await _kvBackend.bestaetigen(WHO, "k3"); // le même geste, une seconde fois

      const zweite = MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k3.b;
      expect(zweite,
        "A6 : deux appels identiques laissent le même état — la démo et la table le font")
        .toBe(erste);
    });

  // 03.09.2026 — la branche que les deux témoins ci-dessus ne touchent jamais :
  // la date de lecture n'est pas dans le JOURNAL, elle est PORTÉE PAR LA
  // NOTIFICATION (le seed `seedeDemoNotifications` en pose sur dn09, dn10,
  // mn05). `wendeStatusAn` fait gagner `s.g` sur `n.gelesen_am` : il ne suffit
  // pas de ne pas écraser le journal, il faut n'y RIEN écrire. C'est ce que
  // `_schonGelesen` (repository.js l.389-393) va vérifier dans le sidecar v2.
  it("RÉPARÉ — l'accusé ne recule pas la lecture PORTÉE par la notification", async () => {
    const gelesenAm = "2026-09-01T08:00:00.000Z";
    await _kvBackend.sende({ id: "k4", an: "ma:dorian-hellmann", typ: "t",
      prioritaet: "kritisch", titel: "Schicht geändert", gelesen_am: gelesenAm });

    await _kvBackend.bestaetigen(WHO, "k4");

    const nach = (await _kvBackend.list(WHO)).find((x) => x.id === "k4");
    expect(nach.bestaetigt_am, "l'accusé, lui, est bien daté").toBeTruthy();
    expect(nach.gelesen_am,
      "la lecture d'hier reste celle d'hier — l'accusé ne la ramène pas à maintenant")
      .toBe(gelesenAm);
    // Et la cause : rien du tout n'est posé dans le journal, puisque `s.g`
    // gagnerait sur `n.gelesen_am`.
    expect(MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k4.g,
      "aucun `g` dans le journal : il reculerait la vraie heure").toBeUndefined();
  });

  it("RÉPARÉ — rejouer « lu » (double-clic avant le refresh) ne redate pas la lecture", async () => {
    await _kvBackend.sende({ id: "k5", an: "ma:dorian-hellmann", typ: "t",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt" });
    await _kvBackend.markGelesen(WHO, "k5");
    const erste = MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k5.g;
    expect(erste, "la lecture a bien été datée").toBeTruthy();

    await new Promise((r) => setTimeout(r, 5)); // le second clic part avant le refresh
    await _kvBackend.markGelesen(WHO, "k5");

    expect(MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k5.g,
      "A6 : deux appels identiques laissent le même état — la démo (`!n.gelesen_am`) "
      + "et les tables (`.is(\"gelesen_am\", null)`) le font depuis toujours")
      .toBe(erste);
  });

  it("SAIN — après « Erinnerung », « lu » peut de nouveau se poser (le snooze remet `g` à null)", async () => {
    await _kvBackend.sende({ id: "k6", an: "ma:dorian-hellmann", typ: "t",
      prioritaet: "wichtig", titel: "Tankbeleg fehlt" });
    await _kvBackend.markGelesen(WHO, "k6");
    await _kvBackend.erinnern(WHO, "k6", 3);
    expect(MEM[KV_STATUS_KEY]["ma:dorian-hellmann"].k6.g,
      "le snooze est le seul geste qui RETIRE la lecture").toBe(null);

    await _kvBackend.markGelesen(WHO, "k6");
    const n = (await _kvBackend.list(WHO)).find((x) => x.id === "k6");
    expect(n.gelesen_am,
      "« première fois » se mesure sur une valeur POSÉE, pas sur la présence de la clef")
      .toBeTruthy();
    expect(istOffen(n), "relue, elle quitte de nouveau « Zu erledigen »").toBe(false);
  });

  it("SAIN — les notifications émises vivent bien dans le sidecar v2, jamais dans les clés v1", async () => {
    await _kvBackend.sende({ id: "s1", an: "ma:dorian-hellmann", typ: "t", titel: "X" });
    expect(Array.isArray(MEM[KV_NOTIF_V2_KEY])).toBe(true);
    expect(MEM["state:hinweise"], "state:hinweise n'est jamais écrit ici").toBeUndefined();
  });
});
