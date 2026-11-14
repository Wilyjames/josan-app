// ============================================================
//  500 SCÉNARIOS — FAMILLE 12, « Notifications, Todo et Chat opérationnel »
//  (S276 → S300).
//
//  Contrôles obligatoires, mot pour mot :
//   · pas de notification envoyée À TOUS par défaut ;
//   · pas de ROUTE MORTE après clic ;
//   · une notification ne doit pas rester OUVERTE après résolution réelle ;
//   · les Todo doivent respecter les DÉPENDANCES ;
//   · le Chat ne doit pas conserver des participants devenus NON AUTORISÉS.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel, istOffen,
  aktionenFuer, AKTION_KINDS, gruppiere, zaehleUngelesen, filterePeriode,
  vergleicheZuErledigen, PRIO_RANG } from "../modules/notifications/logic.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { PRUEFBARE, zerlege } from "../modules/notifications/aufraeumen.js";
import { DISPO_ALLOW } from "../lib/roles.js";
import { todoFehler, TODO_STATUS, TODO_PRIO, istUeberfaellig, meineTodos,
  autoTodos, neueVorschlaege, VORSCHLAG_ROLLE, deadlineTag } from "../modules/todo/logic.js";
import { schichtKonvId, schichtTeam, direktKonvId } from "../modules/chat/logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const N = (o = {}) => ({ id: "n1", an: "ma:m1", typ: "schicht_zuweisung",
  prioritaet: "info", titel: "T", text: "x", created_at: "2026-08-07T08:00:00.000Z", ...o });

// ============================================================
describe("S276 · notification simple d'information", () => {
  it("une info ne bloque jamais — elle n'est pas « à traiter »", () => {
    expect(istOffen(N({ prioritaet: "info" }))).toBe(false);
  });
  it("elle atteint SON destinataire, et lui seul", () => {
    expect(passtZuWho(N({ an: "ma:m1" }), { art: "ma", id: "m1" })).toBe(true);
    expect(passtZuWho(N({ an: "ma:m1" }), { art: "ma", id: "m2" }),
      "la cloche d'un autre Mitarbeiter ne sonne pas").toBe(false);
  });
  it("« ma:* » est le SEUL vrai broadcast — il est explicite", () => {
    expect(passtZuWho(N({ an: "ma:*" }), { art: "ma", id: "m2" })).toBe(true);
  });
  it("sans destinataire, rien n'est livré", () => {
    expect(passtZuWho(N(), null)).toBe(false);
    expect(passtZuWho(null, { art: "ma", id: "m1" })).toBe(false);
  });
});

describe("S277 · notification nécessitant Bestätigung · S278 · critique", () => {
  it("une « wichtig » reste ouverte tant qu'elle n'est pas lue", () => {
    expect(istOffen(N({ prioritaet: "wichtig" }))).toBe(true);
    expect(istOffen(N({ prioritaet: "wichtig", gelesen_am: "2026-08-07T09:00:00Z" })))
      .toBe(false);
  });
  it("une « kritisch » reste ouverte tant qu'elle n'est pas ACCUSÉE — lire ne suffit pas", () => {
    expect(istOffen(N({ prioritaet: "kritisch", gelesen_am: "2026-08-07T09:00:00Z" })),
      "§5 : l'accusé de lecture obligatoire").toBe(true);
    expect(istOffen(N({ prioritaet: "kritisch", bestaetigt_am: "2026-08-07T09:00:00Z" })))
      .toBe(false);
  });
  it("une kritisch porte TOUJOURS un accusé, même sans action propre à son type", () => {
    const a = aktionenFuer(N({ typ: "irgendwas", prioritaet: "kritisch" }));
    expect(a[0]).toMatchObject({ kind: "bestaetigen", prim: true });
  });
  it("le badge compte les non-lues ET les kritisch non accusées", () => {
    expect(zaehleUngelesen([
      N({ id: "a", gelesen_am: "x" }),
      N({ id: "b" }),
      N({ id: "c", prioritaet: "kritisch", gelesen_am: "x" }),
    ])).toBe(2);
  });
  it("l'échéance la plus proche passe devant la priorité", () => {
    const liste = [
      N({ id: "spaet", prioritaet: "kritisch", deadline: "2026-08-20T00:00:00Z" }),
      N({ id: "bald", prioritaet: "info", deadline: "2026-08-08T00:00:00Z" }),
    ].sort(vergleicheZuErledigen);
    expect(liste[0].id).toBe("bald");
    expect(PRIO_RANG).toMatchObject({ kritisch: 0, wichtig: 1, info: 2 });
  });
});

describe("S279 · 10 Tankbelege manquants · S280 · 5 LN sur la même Baustelle", () => {
  it("un id DÉTERMINISTE remplace la cloche au lieu d'en empiler dix", async () => {
    for (let i = 0; i < 10; i++)
      await notificationsRepository.sende({ an: "dispo:kraftstoff", typ: "tankbeleg_fehlt",
        id: "ks-beleg:m1", titel: `Beleg fehlt (${i})`, text: "x", prioritaet: "wichtig" });
    const l = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    const meins = l.filter((n) => n.id === "ks-beleg:m1");
    expect(meins, "dix rappels du MÊME fait ne font pas dix cloches").toHaveLength(1);
    expect(meins[0].titel, "et c'est le dernier état qui reste").toBe("Beleg fehlt (9)");
  });
  it("deux faits DIFFÉRENTS gardent deux cloches", async () => {
    await notificationsRepository.sende({ an: "dispo:kraftstoff", typ: "tankbeleg_fehlt",
      id: "ks-beleg:m1", titel: "Anna", text: "x" });
    await notificationsRepository.sende({ an: "dispo:kraftstoff", typ: "tankbeleg_fehlt",
      id: "ks-beleg:m2", titel: "Bertil", text: "x" });
    const l = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    expect(l.filter((n) => String(n.id).startsWith("ks-beleg:"))).toHaveLength(2);
  });
  it("les familles nettoyables portent leur préfixe — l'id se relit", () => {
    // T11 (24.10.2026) — la liste a GRANDI de deux, et c'est voulu : les
    // cloches d'un salarié parti (`funktionen-bestaetigt:<maId>`,
    // `schicht-zuweisung:<maId>:…`) ont désormais une condition de clôture
    // LISIBLE — la fiche de la maison dit qui est encore là. Ce banc reste ce
    // qu'il était : la liste est close, et elle ne grandit que par décision.
    expect(PRUEFBARE.map((p) => p.praefix))
      .toEqual(["antrag", "antrag-lohn", "beleg-fehlt",
        "schicht-zuweisung", "funktionen-bestaetigt"]);
    expect(zerlege("beleg-fehlt:b1"), "un id doit se décomposer pour être vérifié")
      .toEqual({ praefix: "beleg-fehlt", refId: "b1" });
  });
  it("une famille NON prévue n'est jamais nettoyée automatiquement", () => {
    expect(zerlege("ks-beleg:m1"), "ce qu'on ne sait pas vérifier, on n'y touche pas")
      .toBeNull();
    expect(zerlege("antrag"), "sans objet, rien à vérifier").toBeNull();
  });
});

describe("S281/S282/S283 · notification destinée à UN SEUL profil", () => {
  it("un ciblage explicite n'atteint que ce profil", () => {
    const n = N({ an: "dispo:kraftstoff", typ: "kraftstoff_freigabe" });
    expect(wirdGeliefert(n, { art: "dispo", drole: "kraftstoff" })).toBe(true);
    for (const d of ["lnb", "lohn", "material", "verwaltung"])
      expect(wirdGeliefert(n, { art: "dispo", drole: d }), d).toBe(false);
  });
  it("un ciblage explicite est TOUJOURS livré, même hors de l'écran naturel", () => {
    const n = N({ an: "dispo:statistiker", ziel: { view: "fuel" } });
    expect(wirdGeliefert(n, { art: "dispo", drole: "statistiker" }),
      "cibler quelqu'un, c'est le vouloir — pas le filtrer ensuite").toBe(true);
  });
  it("le TRONC COMMUN n'atteint que ceux qui peuvent ouvrir sa cible", () => {
    const n = N({ an: "dispo", ziel: { view: "finanzen" } });
    const atteints = Object.keys(DISPO_ALLOW)
      .filter((d) => wirdGeliefert(n, { art: "dispo", drole: d }));
    expect(atteints.length, "« à tous par défaut » n'existe pas").toBeGreaterThan(0);
    expect(atteints.length).toBeLessThan(Object.keys(DISPO_ALLOW).length);
    for (const d of atteints) expect(DISPO_ALLOW[d]).toContain("finanzen");
  });
  it("un tronc commun SANS cible reste livré — il n'y a pas de clic mort possible", () => {
    expect(wirdGeliefert(N({ an: "dispo", ziel: null }), { art: "dispo", drole: "lohn" }))
      .toBe(true);
  });
});

describe("S284 · clic notification vers ROUTE INTERDITE", () => {
  it("une cible non autorisée est REPLIÉE sur un écran ouvrable, jamais laissée morte", () => {
    const n = N({ an: "dispo:kraftstoff", ziel: { view: "lohn" } });
    const z = sicheresZiel(n, { art: "dispo", drole: "kraftstoff" });
    expect(z, "jamais null tant que le profil a une vue").toBeTruthy();
    expect(DISPO_ALLOW.kraftstoff).toContain(z.view);
    expect(z.view).not.toBe("lohn");
  });
  it("une cible autorisée reste EXACTEMENT celle-là", () => {
    const z = sicheresZiel(N({ ziel: { view: "fuel" } }), { art: "dispo", drole: "kraftstoff" });
    expect(z.view).toBe("fuel");
  });
  it("côté Mitarbeiter, tous les onglets sont ouvrables — la cible ne bouge pas", () => {
    const ziel = { tab: "antr", bereich: "kraftstoff" };
    expect(sicheresZiel(N({ ziel }), { art: "ma", id: "m1" })).toEqual(ziel);
    expect(zielErreichbar(N({ ziel }), { art: "ma", id: "m1" })).toBe(true);
  });
  it("chaque profil Dispo possède au moins une vue — le repli a toujours une cible", () => {
    for (const [d, allow] of Object.entries(DISPO_ALLOW))
      expect(allow.length, d).toBeGreaterThan(0);
  });
  it("toute notification avec une cible porte au moins UNE action", () => {
    const a = aktionenFuer(N({ typ: "unbekannt", ziel: { view: "plan" } }));
    expect(a.length).toBeGreaterThan(0);
    expect(a[0]).toMatchObject({ kind: "nav", label: "Öffnen" });
  });
});

describe("S285 · confirmer · S286 · refuser · S287 · snooze puis réapparition", () => {
  it("une affectation de Schicht se confirme ou se refuse DEPUIS la cloche", () => {
    //  RÉÉCRITURE DÉCLARÉE — 14.11.2026, couloir RAPPELS, GO de CTRL 17:54Z. Le décor
    //  n'avait pas de `ziel`. Depuis l'exception du 14.11 (logic.js, SCHICHT_OHNE_ZIEL),
    //  une Schicht SANS cible de Schicht n'offre plus « Bestätigen / Ablehnen » : sans
    //  `ziel.block`/`ziel.tag`, l'hôte ne trouve aucune Schicht et la Bestätigung
    //  n'était JAMAIS écrite (K11.7, mesure du staging du 30.10) — on n'offre plus ce
    //  qu'on ne sait pas tenir. Le Wortlaut que ce cas défend est inchangé : une
    //  affectation se confirme DEPUIS la cloche. Son décor porte donc sa cible, comme
    //  les 20 cloches de l'app. Le cas sans cible est mesuré juste en dessous, pour
    //  qu'aucun contrôle ne soit perdu.
    const a = aktionenFuer(N({ typ: "schicht_zuweisung", ziel: { tab: "plan" } }));
    expect(a.map((x) => x.kind)).toEqual(expect.arrayContaining(["bestaetigen", "ablehnen"]));
    expect(a.every((x) => AKTION_KINDS.includes(x.kind))).toBe(true);
  });
  it("sans cible de Schicht, la cloche n'offre que d'ouvrir le plan — et jamais une Bestätigung qu'elle ne sait pas écrire", () => {
    const a = aktionenFuer(N({ typ: "schicht_zuweisung" })).map((x) => x.kind);
    expect(a).not.toContain("bestaetigen");
    expect(a).not.toContain("ablehnen");
    expect(a, "l'ouverture du plan reste, et un rappel avec").toEqual(["nav", "snooze"]);
  });
  it("le snooze est proposé tant qu'il reste quelque chose à faire", () => {
    expect(aktionenFuer(N({ prioritaet: "wichtig" })).map((x) => x.kind))
      .toContain("snooze");
  });
  it("l'accusé se pose vraiment, et la notification quitte « à traiter »", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "x1", typ: "baustelle_storniert",
      prioritaet: "kritisch", titel: "Storniert", text: "x" });
    await notificationsRepository.bestaetigen({ art: "ma", id: "m1" }, "x1");
    const l = await notificationsRepository.list({ art: "ma", id: "m1" });
    const n = l.find((x) => x.id === "x1");
    expect(n.bestaetigt_am, "l'accusé est daté, pas implicite").toBeTruthy();
    expect(istOffen(n)).toBe(false);
  });
  it("le snooze REPOUSSE l'échéance — il n'efface pas la notification", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "x1", typ: "beleg_fehlt",
      prioritaet: "wichtig", titel: "Beleg", text: "x", deadline: "2020-01-01T00:00:00Z" });
    const vor = Date.now();
    await notificationsRepository.erinnern({ art: "ma", id: "m1" }, "x1", 5);
    const l = await notificationsRepository.list({ art: "ma", id: "m1" });
    const n = l.find((x) => x.id === "x1");
    expect(n, "elle est toujours là — elle reviendra").toBeTruthy();
    const neu = new Date(n.deadline).getTime();
    expect(neu, "l'échéance repart de MAINTENANT + 5 h").toBeGreaterThanOrEqual(
      vor + 5 * 3600000 - 5000);
    expect(neu).toBeLessThan(vor + 6 * 3600000);
  });
});

describe("S288 · problème résolu DEPUIS UN AUTRE MODULE", () => {
  it("le fait réglé retire sa cloche — elle n'attend pas qu'on la lise", async () => {
    await notificationsRepository.sende({ an: "dispo:lohn", id: "antrag-lohn:v1",
      typ: "vorschuss_genehmigt", prioritaet: "wichtig", titel: "Abziehen", text: "x" });
    expect((await notificationsRepository.list({ art: "dispo", drole: "lohn" }))
      .some((n) => n.id === "antrag-lohn:v1")).toBe(true);
    await notificationsRepository.zurueckziehen("antrag-lohn:v1");
    expect((await notificationsRepository.list({ art: "dispo", drole: "lohn" }))
      .some((n) => n.id === "antrag-lohn:v1"),
    "c'est le contrôle mot pour mot de la famille").toBe(false);
  });
  it("retirer une cloche INEXISTANTE ne casse rien", async () => {
    await expect(notificationsRepository.zurueckziehen("gibtsnicht")).resolves.toBeDefined();
  });
  it("le regroupement sépare ce qui attend de ce qui informe", () => {
    const g = gruppiere([
      N({ id: "a", prioritaet: "kritisch" }),
      N({ id: "b", prioritaet: "info", gelesen_am: "x" }),
    ]);
    expect(g.zuErledigen.map((n) => n.id)).toEqual(["a"]);
    expect(g.infos.map((n) => n.id)).toEqual(["b"]);
  });
});

describe("S289 · Todo créé depuis notification · S290 · depuis le Chat", () => {
  it("un Todo sans titre n'existe pas", () => {
    expect(todoFehler({ besitzerRolle: "lohn" })).toBe("Titel ist Pflicht");
  });
  // 04.09.2026 (20 h 00), PROPRIETAIRE : « ça doit être pareil quand une Aufgabe est
  // donnée : le même cycle de suivi ». La liste reste FERMÉE — c'est ce que ce
  // test garde — et elle compte un état de plus : `unzureichend`, la tâche
  // rendue à son porteur avec ce qui reste à faire, entre la Rückmeldung
  // (`erledigt`) et la clôture (`geprueft`).
  it("les neuf états d'une tâche sont nommés, la liste est fermée", () => {
    expect(TODO_STATUS).toEqual(["offen", "zugewiesen", "in_arbeit", "blockiert",
      "erledigt", "unzureichend", "geprueft", "storniert", "verworfen"]);
    expect(TODO_PRIO).toEqual(["info", "wichtig", "kritisch"]);
  });
  it("une priorité inventée est refusée", () => {
    expect(todoFehler({ titel: "T", besitzerRolle: "lohn", prioritaet: "extrem" }))
      .toBe("Unbekannte Priorität");
  });
  it("un rôle inventé est refusé", () => {
    expect(todoFehler({ titel: "T", besitzerRolle: "zauberer" })).toBe("Unbekannte Rolle");
  });
});

describe("S296 · Todo SANS responsable", () => {
  it("une tâche sans destinataire est refusée — sinon personne ne la fait", () => {
    expect(todoFehler({ titel: "LN nachfassen" }), "c'est le contrôle de la famille")
      .toBe("Empfänger (Rolle) wählen");
  });
  it("un destinataire NOMMÉ suffit, même sans rôle", () => {
    expect(todoFehler({ titel: "T", besitzerId: "u-anna" })).toBeNull();
  });
  it("chacun ne voit que ce qui est à son rôle OU à son compte", () => {
    const todos = [
      { id: "a", besitzerRolle: "lohn" },
      { id: "b", besitzerId: "u-anna" },
      { id: "c", besitzerRolle: "kraftstoff" },
    ];
    expect(meineTodos(todos, { rolle: "lohn", id: "u-anna" }).map((t) => t.id))
      .toEqual(["a", "b"]);
    expect(meineTodos(todos, { rolle: "material" }), "rien n'est à moi par défaut")
      .toEqual([]);
  });
});

describe("S297 · Todo avec responsable surchargé · S298 · Todo bloqué par dépendance", () => {
  it("« blockiert » est un état à part entière, pas un oubli", () => {
    expect(TODO_STATUS).toContain("blockiert");
  });
  it("une tâche fermée n'est jamais « en retard »", () => {
    const t = { deadline: "2020-01-01T00:00:00Z", status: "erledigt" };
    expect(istUeberfaellig(t, new Date("2026-08-07")),
      "on ne poursuit pas quelqu'un pour une tâche faite").toBe(false);
  });
  it("une tâche ouverte dont le terme est passé l'est", () => {
    expect(istUeberfaellig({ deadline: "2020-01-01T00:00:00Z", status: "offen" },
      new Date("2026-08-07"))).toBe(true);
  });
  it("sans terme, pas de retard — et pas de case au calendrier", () => {
    expect(istUeberfaellig({ status: "offen" }, new Date("2026-08-07"))).toBe(false);
    expect(deadlineTag({ status: "offen" })).toBeNull();
  });
  it("les tâches AUTO portent une clé stable — reprendre deux fois ne double pas", () => {
    const drafts = autoTodos({ lnOffen: [{ id: "ln1", baustelle: "KL" }],
      belegeFehlen: [{ id: "b1", mitarbeiter: "Anna" }] });
    expect(drafts.map((d) => d.vorschlagKey)).toEqual(["auto:ln:ln1", "auto:beleg:b1"]);
    const dejaLa = [{ vorschlagKey: "auto:ln:ln1" }];
    expect(neueVorschlaege(drafts, dejaLa).map((d) => d.vorschlagKey),
      "ce qui est déjà repris ne se re-propose pas").toEqual(["auto:beleg:b1"]);
  });
  it("chaque tâche auto va au métier concerné, jamais « à tous »", () => {
    const drafts = autoTodos({ lnOffen: [{ id: "ln1", baustelle: "KL" }],
      belegeFehlen: [{ id: "b1" }], schichtUnbestaetigt: [{ id: "s1" }] });
    for (const d of drafts) expect(d.besitzerRolle, d.vorschlagKey).toBeTruthy();
    expect(drafts.find((d) => d.vorschlagKey === "auto:ln:ln1").besitzerRolle)
      .toBe(VORSCHLAG_ROLLE.ln);
  });
  it("sans anomalie, aucune tâche n'est inventée", () => {
    expect(autoTodos({})).toEqual([]);
  });
});

describe("S291/S292/S293 · le Chat signale panne, absence, changement d'horaire", () => {
  const week = { tag: "KW33", monday: "2026-08-10", blocks: [{
    titles: ["Kaiserslautern Hbf"],
    days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
    pers: [
      { perDay: [{ funktion: "SAKRA", gemeldet: "Anna" }, {}, {}, {}, {}, {}, {}] },
      { perDay: [{ funktion: "SIPO", gemeldet: "Bertil" }, {}, {}, {}, {}, {}, {}] },
    ] }] };

  it("le fil d'une Schicht a un id STABLE — pas un id par message", () => {
    expect(schichtKonvId("KW33", 0, 0)).toBe(schichtKonvId("KW33", 0, 0));
    expect(schichtKonvId("KW33", 0, 0)).not.toBe(schichtKonvId("KW33", 0, 1));
  });
  it("l'équipe du fil, c'est l'équipe RÉELLEMENT planifiée ce jour-là", () => {
    const t = schichtTeam(week, 0, 0);
    expect(t.map((m) => m.name)).toEqual(["Anna", "Bertil"]);
    // la fonction voyage NORMALISÉE (code du catalogue) — pas telle qu'on l'a tapée
    expect(t[0].funktion).toBe("150 SA");
  });
  it("un jour sans personne n'a pas de fil peuplé", () => {
    expect(schichtTeam(week, 0, 3)).toEqual([]);
  });
  it("un fil direct est le MÊME quel que soit l'ordre des deux noms", () => {
    expect(direktKonvId("s1", "Anna", "Bertil"))
      .toBe(direktKonvId("s1", "Bertil", "Anna"));
  });
});

describe("S300 · ancien participant après changement d'équipe", () => {
  const woche = (gemeldet) => ({ tag: "KW33", monday: "2026-08-10", blocks: [{
    titles: ["Kaiserslautern Hbf"],
    days: [{ uhrzeit: "07:00-16:00", kunde: "DB" }, {}, {}, {}, {}, {}, {}],
    pers: gemeldet.map((n) => ({ perDay: [{ funktion: "SAKRA", gemeldet: n },
      {}, {}, {}, {}, {}, {}] })) }] });

  it("retiré du planning, il SORT du fil — l'équipe se relit, elle ne se stocke pas", () => {
    expect(schichtTeam(woche(["Anna", "Bertil"]), 0, 0).map((m) => m.name))
      .toEqual(["Anna", "Bertil"]);
    expect(schichtTeam(woche(["Anna"]), 0, 0).map((m) => m.name),
      "c'est le contrôle mot pour mot : plus de participant non autorisé")
      .toEqual(["Anna"]);
  });
  it("le remplaçant entre dans le fil sans qu'on l'y ajoute à la main", () => {
    expect(schichtTeam(woche(["Anna", "Carlos"]), 0, 0).map((m) => m.name))
      .toEqual(["Anna", "Carlos"]);
  });
  it("l'id du fil ne change pas quand l'équipe change — l'histoire reste lisible", () => {
    expect(schichtKonvId("KW33", 0, 0)).toBe(schichtKonvId("KW33", 0, 0));
  });
});

describe("S299 · notification DUPLIQUÉE après reload", () => {
  it("relire deux fois ne fabrique pas deux entrées", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "dup1", typ: "beleg_fehlt",
      titel: "T", text: "x" });
    const a = await notificationsRepository.list({ art: "ma", id: "m1" });
    const b = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(b.filter((n) => n.id === "dup1")).toHaveLength(1);
    expect(a.length).toBe(b.length);
  });
  it("marquer tout comme lu est idempotent", async () => {
    await notificationsRepository.sende({ an: "ma:m1", id: "dup1", typ: "beleg_fehlt",
      titel: "T", text: "x", prioritaet: "wichtig" });
    await notificationsRepository.markAlleGelesen({ art: "ma", id: "m1" });
    await notificationsRepository.markAlleGelesen({ art: "ma", id: "m1" });
    const l = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(l.every((n) => n.gelesen_am), "tout est lu, une fois pour toutes").toBe(true);
    expect(zaehleUngelesen(l.filter((n) => n.prioritaet !== "kritisch"))).toBe(0);
  });
  it("le filtre de période ne masque jamais ce qui n'a pas de date", () => {
    expect(filterePeriode([N({ id: "a", created_at: null })], "tag",
      new Date("2026-08-07")).map((n) => n.id)).toEqual(["a"]);
  });
});
