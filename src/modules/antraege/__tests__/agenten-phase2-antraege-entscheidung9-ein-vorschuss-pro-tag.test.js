// ============================================================
//  05.09.2026 · DÉCISION 9 DE LE PROPRIÉTAIRE — « UN VORSCHUSS PAR JOUR ».
//
//  docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md, ligne 9 :
//      « Fenêtre anti-doublon des Vorschüsse (S10) : UN PAR JOUR
//        (VORSCHUSS_WIEDERHOLUNG_MS → 24 h). (reco) »
//
//  D'OÙ VIENT LA QUESTION. Scénario S10 (« Vorschuss doppelt ») : Hasan
//  demande 300,00 € « Miete » à 19:40, l'écran tourne, il reclique à 19:41 —
//  DEUX Vorschüsse arrivent chez la gestion. La réparation du matin a posé une
//  fenêtre de DIX MINUTES : elle couvrait le double clic et le retry réseau,
//  rien de plus. Le correcteur l'a rendue à le propriétaire comme ce qu'elle était —
//  une règle d'ARGENT qu'il n'avait pas écrite (10.fix.json, offen ②). Il a
//  tranché : la journée.
//
//  POURQUOI CE BANC EXISTE, ALORS QUE S10 EN A DÉJÀ UN. Le banc S10
//  (agenten-szenario-s10-vorschuss-doppelt.test.js) mesure la fenêtre AVEC LA
//  CONSTANTE : « juste avant `VORSCHUSS_WIEDERHOLUNG_MS` ça rapproche, juste
//  après ça passe ». Cette clause reste vraie si quelqu'un remet 10 minutes —
//  et la décision de le propriétaire disparaîtrait sans qu'un seul banc rougisse.
//  Celui-ci épingle le CHIFFRE, et il le nomme.
//
//  CE QU'IL NE TOUCHE PAS : les trois autres bornes de la règle (statut,
//  montant/motif, `id` explicite) sont à S10, elles n'ont pas bougé, elles ne
//  sont pas rejouées ici. On mesure la borne DU TEMPS, et elle seule.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { wiederholterVorschuss, VORSCHUSS_WIEDERHOLUNG_MS } from "../timeline.js";

const ENTSCHEIDUNGEN = readFileSync(
  new URL("../../../../docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md", import.meta.url), "utf8");

const STUNDE = 60 * 60 * 1000;
// Le geste du terrain : Hasan, 300,00 €, « Miete », un mercredi soir.
const T0 = "2026-09-09T19:40:00.000Z";
const vorschuss = (o = {}) => ({
  id: "a-s10-1", typ: "vorschuss", mitarbeiterId: "ma-hasan", betrag: 300,
  grund: "Miete", status: "beantragt", createdAt: T0, ...o });
const spaeter = (ms) => new Date(Date.parse(T0) + ms).toISOString();
/** Le second dépôt, tel que l'écran du Mitarbeiter le pose : SANS `id` —
 *  c'est le seul cas où la ressemblance a le droit de trancher. */
const nochmal = (t) => wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined }), t);

describe("DÉCISION 9 — la fenêtre anti-doublon d'un Vorschuss est LA JOURNÉE", () => {
  it("la décision est bien celle-là, et elle est écrite", () => {
    expect(ENTSCHEIDUNGEN, "la ligne 9 du tableau A, mot pour mot")
      .toMatch(/Fenêtre anti-doublon des Vorschüsse \(S10\)[^|]*\|\s*\*\*Un par jour\*\*/);
    expect(ENTSCHEIDUNGEN).toContain("VORSCHUSS_WIEDERHOLUNG_MS → 24 h");
  });

  it("la constante VAUT vingt-quatre heures — pas dix minutes", () => {
    expect(VORSCHUSS_WIEDERHOLUNG_MS,
      "décision 9 : la fenêtre est la journée. Si ce chiffre baisse, c'est une règle d'argent qui change.")
      .toBe(24 * STUNDE);
  });

  it("le double clic de 19:41 est toujours reconnu — la réparation de S10 tient", () => {
    const encore = nochmal(spaeter(60 * 1000));
    expect(encore, "une minute plus tard, c'est le MÊME besoin").not.toBeNull();
    expect(encore.id, "et c'est la demande DÉJÀ déposée qu'on rend").toBe("a-s10-1");
  });

  it("… et ce que dix minutes laissaient passer ne passe plus", () => {
    // Le cœur de la décision : entre l'ancienne borne et la neuve, la maison
    // a changé d'avis. Onze minutes, une heure, dix-huit heures — même jour,
    // même besoin.
    for (const ms of [11 * 60 * 1000, STUNDE, 6 * STUNDE, 18 * STUNDE, 23 * STUNDE]) {
      expect(nochmal(spaeter(ms)), `${ms / STUNDE} h plus tard, le même jour`).not.toBeNull();
    }
  });

  it("LE LENDEMAIN, un besoin identique passe — « un par jour », pas « un par mois »", () => {
    expect(nochmal(spaeter(24 * STUNDE + 1000)),
      "passé la journée, une seconde demande est un second besoin").toBeNull();
    expect(nochmal(spaeter(48 * STUNDE)), "et le surlendemain a fortiori").toBeNull();
  });

  it("la borne est FERMÉE à 24 h pile : une seconde avant rapproche, une seconde après passe", () => {
    expect(nochmal(spaeter(24 * STUNDE - 1000))).not.toBeNull();
    expect(nochmal(spaeter(24 * STUNDE))).not.toBeNull();
    expect(nochmal(spaeter(24 * STUNDE + 1000))).toBeNull();
  });

  it("la fenêtre ne regarde jamais EN ARRIÈRE — une demande plus jeune n'en rapproche pas une plus vieille", () => {
    // `t - alt >= 0` : sans cette borne basse, une horloge qui recule (fuseau,
    // resynchronisation) ferait refuser un dépôt par une demande future.
    expect(nochmal(spaeter(-STUNDE)), "le doute ne refuse jamais (n°245)").toBeNull();
  });

  it("la journée n'efface pas les trois autres bornes — une décision rend le geste possible aussitôt", () => {
    // Contre-épreuve : si l'élargissement à 24 h avait été posé SANS elles, un
    // homme dont l'avance vient d'être refusée à 10 h ne pourrait plus rien
    // redemander avant le lendemain. Ce n'est pas la décision de le propriétaire.
    for (const status of ["genehmigt", "abgelehnt", "abgezogen", "rueckfrage"]) {
      expect(wiederholterVorschuss([vorschuss({ status })], vorschuss({ id: undefined }),
        spaeter(2 * STUNDE)), `statut ${status}, deux heures plus tard`).toBeNull();
    }
    expect(wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined, betrag: 250 }),
      spaeter(2 * STUNDE)), "un autre montant est un autre besoin").toBeNull();
    expect(wiederholterVorschuss([vorschuss()], vorschuss({ id: undefined, grund: "Reifen" }),
      spaeter(2 * STUNDE)), "un autre motif aussi").toBeNull();
  });

  it("le commentaire de la maison dit la décision, il ne dit plus l'ancienne borne", () => {
    // Le texte de `timeline.js` est ce que lira le prochain agent : s'il dit
    // encore « dix minutes », il enseignera une règle morte.
    const src = readFileSync(new URL("../timeline.js", import.meta.url), "utf8");
    const bloc = src.slice(src.indexOf("VORSCHUSS_WIEDERHOLUNG_MS") - 1800,
      src.indexOf("export const VORSCHUSS_WIEDERHOLUNG_MS"));
    expect(bloc, "la décision est citée là où le chiffre vit").toMatch(/DÉCISION 9|décision 9/);
  });

  // ------------------------------------------------------------
  //  LA PORTÉE — ELLE ÉTAIT NULLE, ELLE EST DEVENUE LA RÈGLE.
  //
  //  CE QUE CE BANC DISAIT AU MATIN DU 05.09, et qui était vrai : la fenêtre
  //  élargie n'était consultée que pour un appelant SANS `id`, la doctrine
  //  S10 posant que « deux id différents sont deux dépôts ». Or l'écran du
  //  Mitarbeiter porte l'id de son brouillon et en forge un NEUF après chaque
  //  envoi réussi (`entwurfRef.current = uid()`). La décision de le propriétaire ne
  //  retenait donc PERSONNE : le bilan des 100 l'a écrit noir sur blanc
  //  (SZENARIEN-100-BILANZ-FINAL, § 5, point 6 — « un second Vorschuss
  //  identique déposé deux heures plus tard passe encore »).
  //
  //  CE QUI A ÉTÉ TRANCHÉ DEPUIS : « un par jour » veut dire un par HOMME et
  //  par JOUR CIVIL DE BERLIN, quel que soit l'appelant. La garde est passée
  //  du brouillon à la PORTE (`antragStellen` → `offenerVorschussAmTag`), et
  //  elle vient AU-DESSUS de l'`id` sans le remplacer : le rejeu d'un même
  //  brouillon rend toujours la demande déjà déposée, un identifiant NEUF ne
  //  dispense plus de la règle du jour.
  //
  //  Ce banc-ci mesure donc désormais la PORTE, pas seulement la constante.
  // ------------------------------------------------------------
  it("la garde du jour est à la PORTE — elle ne dépend plus de l'absence d'`id`", () => {
    const repo = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    // La garde de ressemblance de S10 garde SA place et SA condition : elle
    // rend la demande déjà déposée sans lever de refus (le retry d'un vieil
    // appelant n'est pas une faute).
    expect(repo, "la garde de ressemblance reste sous condition d'absence d'id")
      .toMatch(/if \(!\(a && a\.id\)\) \{\s*\r?\n\s*const schonVor = wiederholterVorschuss/);
    // …et la règle du JOUR, elle, est appelée sans aucune condition d'id.
    expect(repo, "la règle du jour juge tous les appelants")
      .toMatch(/const heuteSchon = offenerVorschussAmTag\(S\.antraege, a, jetzt\(\)\);\s*\r?\n\s*if \(heuteSchon\) throw new Error/);
    const ecran = readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
    expect(ecran, "et l'écran nomme toujours son brouillon…").toContain("id: entwurfRef.current");
    expect(ecran, "…puis en forge un neuf après l'envoi").toContain("entwurfRef.current = uid()");
  });
});

// ============================================================
//  LA PORTE, JOUÉE — les quatre gestes du terrain.
//
//  Les clauses ci-dessus mesurent la RÈGLE ; celles-ci mesurent la MAISON.
//  C'est par `antragStellen` que l'argent entre, et c'est là que la décision
//  9 devait descendre. L'horloge est POSÉE (n°170 ⑧) : un banc qui juge des
//  jours civils ne peut pas dépendre du jour où on le lance.
// ============================================================
const MELDUNGEN = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { MELDUNGEN.push(n); return n; }, zurueckziehen: async () => {} } };
});
const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

// Berlin est en CEST (UTC+2) le 9 septembre : 17:40 Z = 19:40 au mur, le
// geste exact du terrain S10.
const BERLIN_1940 = "2026-09-09T17:40:00.000Z";
const HASAN = { typ: "vorschuss", mitarbeiterId: "ma-hasan",
  name: "P-E9 Hasan", betrag: 300, grund: "Miete" };
const um = (iso) => vi.setSystemTime(new Date(iso));

describe("DÉCISION 9 À LA PORTE — un Vorschuss par homme et par jour de Berlin", () => {
  beforeAll(() => { vi.useFakeTimers(); });
  afterAll(() => { vi.useRealTimers(); });
  beforeEach(() => { setDemo(true); MELDUNGEN.length = 0;
    for (const k of Object.keys(MEM)) delete MEM[k]; um(BERLIN_1940); });

  it("deux dépôts à deux heures d'écart le même jour : UN SEUL survit, et le refus NOMME le premier", async () => {
    const erste = await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    um("2026-09-09T19:40:00.000Z");                 // 21:40 au mur, même jour
    // L'écran forge un brouillon NEUF après chaque envoi réussi : c'est
    // exactement ce que le bilan des 100 avait mesuré comme passant encore.
    const message = await repo.antragStellen({ ...HASAN, id: "entwurf-2" })
      .then(() => "", (e) => e.message);
    expect(message, "le second dépôt du jour est refusé").not.toBe("");
    expect(message, "et il nomme le montant déjà demandé").toContain("300,00");
    expect(message, "et l'heure de Berlin, celle que Hasan a vue").toContain("19:40");
    expect(message, "et la sortie VRAIE (11.11.2026, P005-07 : le Mitarbeiter ne peut pas modifier son Vorschuss) : attendre la décision ou écrire à la Lohnbuchhaltung").toContain("warte auf die Entscheidung oder schreib der Lohnbuchhaltung"); expect(message, "plus de geste promis qui n'existe pas").not.toContain("ändern");
    const { antraege } = await repo.uebersicht();
    expect(antraege, "une seule ligne chez la gestion").toHaveLength(1);
    expect(antraege[0].id).toBe(erste.id);
    // Et le décideur n'est sonné qu'une fois : un refus n'est pas un dépôt.
    expect(MELDUNGEN.filter((n) => n.typ === "antrag_neu" && n.an === "dispo:lohn"))
      .toHaveLength(1);
  });

  it("un autre MONTANT, un autre MOTIF : c'est le JOUR qui est plein, pas la ressemblance", async () => {
    await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    um("2026-09-09T19:40:00.000Z");
    await expect(repo.antragStellen({ ...HASAN, id: "e-2", betrag: 150 })).rejects.toThrow();
    await expect(repo.antragStellen({ ...HASAN, id: "e-3", grund: "Reifen" })).rejects.toThrow();
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
  });

  it("LE LENDEMAIN, le besoin passe — et le jour qui compte est celui de BERLIN", async () => {
    await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    // 22:30 Z le 9 septembre, c'est 00:30 le 10 au mur de Berlin : moins de
    // cinq heures après le premier dépôt, et pourtant un AUTRE jour. Si la
    // garde comptait en heures glissantes, ou sur le jour de Greenwich, elle
    // refuserait ici — et « un par jour » deviendrait « un par 24 heures ».
    um("2026-09-09T22:30:00.000Z");
    const zweite = await repo.antragStellen({ ...HASAN, id: "entwurf-2" });
    expect(zweite.id).toBe("entwurf-2");
    expect((await repo.uebersicht()).antraege).toHaveLength(2);
  });

  it("APRÈS UNE DÉCISION, le geste redevient possible le jour même", async () => {
    for (const status of ["genehmigt", "abgelehnt"]) {
      setDemo(true);
      for (const k of Object.keys(MEM)) delete MEM[k];
      um(BERLIN_1940);
      const a = await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
      await repo.antragBearbeiten({ id: a.id, status, notiz: "kein Budget",
        bearbeitetVon: "Frau Josan", darfEntscheiden: true });
      um("2026-09-09T19:40:00.000Z");
      const neu = await repo.antragStellen({ ...HASAN, id: "entwurf-2" });
      expect(neu.id, `après ${status}, le besoin peut renaître`).toBe("entwurf-2");
      expect((await repo.uebersicht()).antraege).toHaveLength(2);
    }
  });

  it("LE DOUBLE CLIC ne produit jamais un refus — il rend la demande déjà déposée", async () => {
    // Avec le brouillon, la serrure de S10 : deux envois du MÊME id.
    const a = await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    const b = await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    expect(b.id, "l'homme garde son « ✓ Antrag gesendet »").toBe(a.id);
    // Et sans brouillon — l'appelant d'avant S10 — la ressemblance tient le
    // même rôle : elle rend, elle ne refuse pas.
    for (const k of Object.keys(MEM)) delete MEM[k];
    const c = await repo.antragStellen({ ...HASAN });
    const d = await repo.antragStellen({ ...HASAN });
    expect(d.id).toBe(c.id);
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
  });

  it("un AUTRE homme n'est jamais retenu par le Vorschuss de Hasan", async () => {
    await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    um("2026-09-09T19:40:00.000Z");
    const marek = await repo.antragStellen({ ...HASAN, id: "entwurf-2",
      mitarbeiterId: "ma-marek", name: "P-E9 Marek" });
    expect(marek.mitarbeiterId).toBe("ma-marek");
    expect((await repo.uebersicht()).antraege).toHaveLength(2);
  });

  it("un Tausch n'entre pas dans cette règle — il a la sienne", async () => {
    await repo.antragStellen({ ...HASAN, id: "entwurf-1" });
    um("2026-09-09T19:40:00.000Z");
    // 06.09.2026 · décision 37 — le Tausch nomme sa case et son collègue ; ce
    // qui se mesure ici reste que la règle du Vorschuss ne le concerne pas.
    const t = await repo.antragStellen({ typ: "tausch", mitarbeiterId: "ma-hasan",
      name: "P-E9 Hasan", grund: "Arzttermin", zielMitarbeiterId: "ma-marek",
      schichtRef: { weekTag: "P-E9-WOCHE", block: 0, tag: 3 } });
    expect(t.typ).toBe("tausch");
    expect((await repo.uebersicht()).antraege).toHaveLength(2);
  });
});
