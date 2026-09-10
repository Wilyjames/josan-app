// ============================================================
//  VT10F · G6 · MODULE 21 — NOTIFICATIONS (Empfänger, Sprache du
//  destinataire, Priorität, Idempotenz)
//
//  Cadre : CONTRAT.md §3 (module 21), §5. Grep de
//  `src/modules/notifications/repository.js` : `sende`/`sendeAlle` (émission,
//  idempotence via `meldungUnveraendert` — « réémettre à l'identique n'est
//  pas émettre »), `list(who)` (livraison filtrée par adresse,
//  `wirdGeliefert`/`passtZuWho` de logic.js), `meldungenVomTyp`,
//  `zurueckziehen`. La LANGUE du destinataire n'est pas stockée sur la
//  notification (elle n'a pas de langue propre) : c'est `tt()`/`ttFor()`
//  (src/i18n.js) qui traduit le TITRE au moment de l'affichage, selon la
//  langue de CELUI QUI REGARDE — ce banc vérifie donc que le même titre
//  rendu chez chacun des six profils T01-DE…T06-RO donne bien six phrases
//  distinctes (et jamais l'allemand brut) via `ttFor`, indépendamment de
//  tout état global.
//
//  À BLANC : `weltBauen()` idempotent, horloge pilotée.
//
//  NOTE D'ADAPTATION (10.09, étape 1) : welt.js n'existait pas encore à la
//  rédaction — imports au contrat VT-LNS, à corriger à l'étape 2 si besoin.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { ttFor } from "../../../i18n.js";
import { weltBauen, DATENSATZ } from "../welt/welt.js";

const maParCode = (code) => (DATENSATZ.mitarbeiter || [])
  .find((m) => new RegExp(code, "i").test(m.id)) || { id: code.toLowerCase(), name: code, sprache: "de" };

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① EMPFÄNGER — l'adresse décide qui reçoit, et QUE ce destinataire.
// ============================================================
describe("① Notifications · Empfänger — seule l'adresse nommée reçoit", () => {
  it("une notification `ma:<id>` n'arrive QUE chez ce Mitarbeiter, pas chez un autre", async () => {
    const dest = maParCode("t01");
    const autre = maParCode("t02");
    await notificationsRepository.sende({ id: "vt10f-g6-empf-1", an: "ma:" + dest.id,
      typ: "vt10f_g6_test", titel: "VT10F-G6 avis personnel", text: "" });
    const chezLui = await notificationsRepository.list({ art: "ma", id: dest.id });
    const chezLautre = await notificationsRepository.list({ art: "ma", id: autre.id });
    expect(chezLui.some((n) => n.id === "vt10f-g6-empf-1")).toBe(true);
    expect(chezLautre.some((n) => n.id === "vt10f-g6-empf-1")).toBe(false);
  });

  it("une notification `dispo:<drole>` n'arrive QUE chez ce profil de Disposition", async () => {
    await notificationsRepository.sende({ id: "vt10f-g6-empf-2", an: "dispo:teamleiter",
      typ: "vt10f_g6_test", titel: "VT10F-G6 avis Teamleiter", text: "" });
    const chezTL = await notificationsRepository.list({ art: "dispo", drole: "teamleiter" });
    const chezLohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(chezTL.some((n) => n.id === "vt10f-g6-empf-2")).toBe(true);
    expect(chezLohn.some((n) => n.id === "vt10f-g6-empf-2")).toBe(false);
  });
});

// ============================================================
//  ② IDEMPOTENZ — jamais deux cloches pour un même fait.
// ============================================================
describe("② Notifications · Idempotenz — jamais deux cloches pour un même fait", () => {
  it("réémettre EXACTEMENT le même avis (même id, mêmes champs) ne pose pas une seconde ligne", async () => {
    const payload = { id: "vt10f-g6-idem-1", an: "dispo:einsatzleiter", typ: "vt10f_g6_test",
      titel: "VT10F-G6 fait unique", text: "premier envoi", prioritaet: "wichtig" };
    const premier = await notificationsRepository.sende(payload);
    const second = await notificationsRepository.sende(payload);
    expect(second.created_at).toBe(premier.created_at); // même naissance, pas une nouvelle
    const liste = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.id === "vt10f-g6-idem-1");
    expect(liste).toHaveLength(1);
  });

  it("réémettre avec un CHAMP qui change (le texte) écrit bien la nouvelle version — ce n'est plus le même fait", async () => {
    const r = await notificationsRepository.sende({ id: "vt10f-g6-idem-1", an: "dispo:einsatzleiter",
      typ: "vt10f_g6_test", titel: "VT10F-G6 fait unique", text: "texte mis à jour", prioritaet: "wichtig" });
    expect(r.text).toBe("texte mis à jour");
    const liste = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.id === "vt10f-g6-idem-1");
    expect(liste).toHaveLength(1); // remplace, ne double pas
  });

  it("le retrait (§11.1) rend la cloche muette — le fait réglé cesse de sonner", async () => {
    const r = await notificationsRepository.zurueckziehen("vt10f-g6-idem-1");
    expect(r.entfernt).toBe(1);
    const liste = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.id === "vt10f-g6-idem-1");
    expect(liste).toHaveLength(0);
  });
});

// ============================================================
//  ③ PRIORITÄT — le défaut, et la valeur nommée.
// ============================================================
describe("③ Notifications · Priorität — défaut « info », et la valeur nommée tient", () => {
  it("sans `prioritaet` nommée, le défaut est « info »", async () => {
    const r = await notificationsRepository.sende({ id: "vt10f-g6-prio-1", an: "dispo:verwaltung",
      typ: "vt10f_g6_test", titel: "VT10F-G6 sans priorité", text: "" });
    expect(r.prioritaet).toBe("info");
  });

  it("une priorité nommée (« kritisch ») voyage jusqu'à la liste du destinataire", async () => {
    await notificationsRepository.sende({ id: "vt10f-g6-prio-2", an: "dispo:verwaltung",
      typ: "vt10f_g6_test", titel: "VT10F-G6 avec priorité", text: "", prioritaet: "kritisch" });
    const liste = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    const n = liste.find((x) => x.id === "vt10f-g6-prio-2");
    expect(n.prioritaet).toBe("kritisch");
  });
});

// ============================================================
//  ④ SPRACHE DU DESTINATAIRE — le même titre se lit dans SA langue.
// ============================================================
describe("④ Notifications · Sprache du destinataire — six profils, six langues distinctes", () => {
  const TITEL = "Fällt aus"; // clé DE déjà traduite dans les six langues (i18n.js)
  const TABLE = [
    ["t01", "de", "Fällt aus"],
    ["t02", "fr", "Annulé"],
    ["t03", "en", "Cancelled"],
    ["t04", "tr", "İptal"],
    ["t05", "pl", "Odwołane"],
    ["t06", "ro", "Anulat"],
  ];

  it.each(TABLE)("%s (%s) lit le titre traduit dans SA langue, pas l'allemand d'un autre", (code, lang, attendu) => {
    const ma = maParCode(code);
    const spracheDuMonde = ma.sprache || lang;
    expect(ttFor(spracheDuMonde, TITEL)).toBe(attendu);
  });

  it("les six traductions sont bien SIX phrases distinctes — aucune ne retombe sur l'allemand", () => {
    const rendus = TABLE.map(([, lang]) => ttFor(lang, TITEL));
    expect(new Set(rendus).size).toBe(6);
    expect(rendus).not.toContain(undefined);
  });
});
