// ============================================================
//  S10 · « DER VORSCHUSS, DER IM SEPTEMBER GESCHNITTEN WIRD »
//        — LE DOUBLE CLIC QUI FAISAIT DEUX DEMANDES.
//
//  MESURÉ À L'ÉCRAN le 05.09.2026 (sonde s10-vorschuss-flux.schirm.mjs) :
//
//    · portail Mitarbeiter (turc), 19:40 — Hasan dépose un Vorschuss de
//      300,00 €, motif « Miete ». L'écran tourne. 19:41 — il reclique.
//    · sa vue à lui : UNE ligne, 300,00 €.
//    · `Lohn (automatisch) > Abzüge > VORSCHÜSSE` : DEUX lignes identiques
//      `300,00 · 05:10 · P-KETTE-S10 Miete`, toutes deux
//      WARTET AUF ENTSCHEIDUNG.
//
//  Le tableau d'impact du scénario dit « 1 Vorschuss, pas deux », et sa
//  signature d'échec dit « deux Anträge ». L'argent en jeu est double :
//  deux accords possibles, deux coupes possibles — 600,00 € retenus sur un
//  seul loyer de 300,00 €.
//
//  LA CAUSE : la maison avait tranché ce cas le 02.09 (R18/A6, « la double
//  soumission : UNE demande ») mais sa garde ne reconnaissait le rejeu que
//  par l'`id` FOURNI par l'appelant — et l'écran du Mitarbeiter n'en
//  fournissait aucun. La règle existait sans jamais s'appliquer :
//  `id: a.id || uid()` fabriquait une seconde identité à chaque clic.
//
//  Ce banc épingle les deux serrures posées le 05.09 :
//   ① la règle PURE `wiederholterVorschuss` et ses trois bornes ;
//   ② la porte `antragStellen` : un second dépôt identique rend la MÊME
//      demande, ne crée pas de seconde ligne, et ne sonne pas deux fois.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { wiederholterVorschuss, VORSCHUSS_WIEDERHOLUNG_MS } from "../timeline.js";

const gesendet = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { gesendet.push(n); return n; }, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); gesendet.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k]; });

const T0 = "2026-09-07T19:40:00.000Z";
const vorschuss = (p = {}) => ({ typ: "vorschuss", mitarbeiterId: "ma-hasan",
  name: "P-KETTE-S10 Hasan", betrag: 300, grund: "Miete", status: "beantragt",
  createdAt: T0, id: "v1", ...p });

// ------------------------------------------------------------
//  ① LA RÈGLE PURE — et chacune de ses trois bornes.
// ------------------------------------------------------------
describe("S10 ① la règle pure : un besoin cliqué deux fois", () => {
  it("le même homme, le même montant, le même motif, une minute plus tard : c'est LE MÊME", () => {
    const liste = [vorschuss()];
    const wieder = wiederholterVorschuss(liste, vorschuss({ id: undefined }),
      "2026-09-07T19:41:00.000Z");
    expect(wieder, "le rejeu doit désigner la demande déjà déposée").not.toBeNull();
    expect(wieder.id).toBe("v1");
  });

  it("la liste vide ne rapproche rien — le premier dépôt passe toujours", () => {
    expect(wiederholterVorschuss([], vorschuss({ id: undefined }), T0)).toBeNull();
  });

  it("borne A — dès que la première est DÉCIDÉE, un second besoin passe", () => {
    for (const status of ["genehmigt", "abgelehnt", "abgezogen", "pruefung", "rueckfrage"]) {
      expect(wiederholterVorschuss([vorschuss({ status })], vorschuss({ id: undefined }),
        "2026-09-07T19:41:00.000Z"), `statut ${status}`).toBeNull();
    }
  });

  it("borne B — un autre montant ou un autre motif est une autre demande", () => {
    const liste = [vorschuss()];
    const t = "2026-09-07T19:41:00.000Z";
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined, betrag: 250 }), t)).toBeNull();
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined, grund: "Reifen" }), t)).toBeNull();
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined, mitarbeiterId: "ma-ali" }), t)).toBeNull();
    // …mais la casse et les espaces du motif ne font pas deux besoins.
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined, grund: "  MIETE " }), t)).not.toBeNull();
  });

  it("borne C — passé la fenêtre, un vrai second besoin passe", () => {
    const liste = [vorschuss()];
    const juste = new Date(Date.parse(T0) + VORSCHUSS_WIEDERHOLUNG_MS - 1000).toISOString();
    const spaeter = new Date(Date.parse(T0) + VORSCHUSS_WIEDERHOLUNG_MS + 1000).toISOString();
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined }), juste)).not.toBeNull();
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined }), spaeter)).toBeNull();
  });

  it("un Tausch n'entre pas dans cette règle — il a la sienne (une Schicht, un échange)", () => {
    const liste = [vorschuss({ typ: "tausch", betrag: null })];
    expect(wiederholterVorschuss(liste, vorschuss({ id: undefined, typ: "tausch", betrag: null }),
      "2026-09-07T19:41:00.000Z")).toBeNull();
  });

  it("le doute ne refuse jamais : sans homme nommé, ou sans date lisible, la demande passe", () => {
    const t = "2026-09-07T19:41:00.000Z";
    expect(wiederholterVorschuss([vorschuss({ mitarbeiterId: null })],
      vorschuss({ id: undefined, mitarbeiterId: null }), t)).toBeNull();
    expect(wiederholterVorschuss([vorschuss({ createdAt: "irgendwann" })],
      vorschuss({ id: undefined }), t)).toBeNull();
  });

  it("une demande à la corbeille ne bloque plus rien", () => {
    expect(wiederholterVorschuss([vorschuss({ geloescht: true })],
      vorschuss({ id: undefined }), "2026-09-07T19:41:00.000Z")).toBeNull();
  });
});

// ------------------------------------------------------------
//  ② LA PORTE — le terrain de 19:40 / 19:41, rejoué.
// ------------------------------------------------------------
describe("S10 ② la porte : 19:40, l'écran tourne, 19:41", () => {
  const depot = () => repo.antragStellen({ typ: "vorschuss", mitarbeiterId: "ma-hasan",
    name: "P-KETTE-S10 Hasan", betrag: 300, grund: "Miete" });

  it("le double clic SANS id ne fait qu'UNE demande — la mesure de la sonde", async () => {
    const a = await depot();
    const b = await depot();
    expect(b.id, "le rejeu rend la demande déjà déposée").toBe(a.id);
    const { antraege } = await repo.uebersicht();
    const vs = antraege.filter((x) => x.typ === "vorschuss");
    expect(vs.length, "la gestion ne doit voir QU'UNE ligne — la sonde en a lu deux").toBe(1);
    expect(vs[0].betrag).toBe(300);
    expect(vs[0].status).toBe("beantragt");
  });

  it("…et le décideur n'est sonné qu'une fois (pas deux cloches pour un loyer)", async () => {
    await depot(); await depot();
    const bei = (an) => gesendet.filter((n) => n.an === an && n.typ === "antrag_neu");
    expect(bei("dispo:verwaltung").length, "Verwaltung/GF").toBe(1);
    expect(bei("dispo:lohn").length, "le Lohn — n°114").toBe(1);
  });

  it("deux clics SIMULTANÉS ne passent pas non plus (la file d'écriture est sérialisée)", async () => {
    const [a, b] = await Promise.all([depot(), depot()]);
    expect(b.id).toBe(a.id);
    const { antraege } = await repo.uebersicht();
    expect(antraege.filter((x) => x.typ === "vorschuss").length).toBe(1);
  });

  it("le brouillon qui porte son id rejoue sans jamais doubler (retry réseau, file hors-ligne)", async () => {
    const eins = { id: "entwurf-1", typ: "vorschuss", mitarbeiterId: "ma-hasan",
      name: "P-KETTE-S10 Hasan", betrag: 300, grund: "Miete" };
    const a = await repo.antragStellen(eins);
    const b = await repo.antragStellen(eins);
    expect(b.id).toBe(a.id);
    const { antraege } = await repo.uebersicht();
    expect(antraege.length).toBe(1);
  });

  // ------------------------------------------------------------
  //  05.09.2026 — CES DEUX CLAUSES SE RESSERRENT, ELLES NE TOMBENT PAS.
  //
  //  Au matin du 05.09, la porte laissait passer un second Vorschuss dès que
  //  le montant, le motif ou l'`id` différait : la ressemblance seule jugeait,
  //  et l'`id` l'emportait toujours sur elle. Le bilan des 100 l'a mesuré
  //  (SZENARIEN-100-BILANZ-FINAL, § 5, point 6) — « la fenêtre de 24 h ne
  //  juge que les appelants sans `id`, et l'écran du Mitarbeiter en porte
  //  un » : la décision 9 de le propriétaire (« un Vorschuss par jour ») vivait dans
  //  une constante que la seule porte réelle ne consultait jamais.
  //
  //  Elle est désormais jugée À LA PORTE, par HOMME et par JOUR CIVIL DE
  //  BERLIN, quel que soit l'appelant et quel que soit le montant. Les deux
  //  clauses ci-dessous mesuraient l'ancienne portée ; elles mesurent
  //  maintenant la neuve, et le refus qu'elle doit prononcer : un motif qui
  //  NOMME le premier Vorschuss et propose de le modifier. Ce que S10 exigeait
  //  — « 1 Vorschuss, pas deux » — n'est pas affaibli d'un cran : il est tenu
  //  plus largement qu'il ne l'était.
  // ------------------------------------------------------------
  it("un SECOND Vorschuss le même jour est REFUSÉ, même d'un autre montant ou d'un autre motif", async () => {
    const a = await depot();
    const zweiter = { typ: "vorschuss", mitarbeiterId: "ma-hasan",
      name: "P-KETTE-S10 Hasan", betrag: 150, grund: "Miete" };
    await expect(repo.antragStellen(zweiter), "décision 9 : un par jour, par homme")
      .rejects.toThrow(/Heute läuft schon ein Vorschuss-Antrag/);
    await expect(repo.antragStellen({ ...zweiter, betrag: 300, grund: "Reifen" }),
      "un autre motif non plus — c'est le JOUR qui est plein").rejects.toThrow();
    const { antraege } = await repo.uebersicht();
    expect(antraege.length, "un seul survit — l'argent d'un seul loyer").toBe(1);
    expect(antraege[0].id).toBe(a.id);
    expect(antraege[0].betrag).toBe(300);
  });

  it("le refus NOMME le premier — son montant, son heure — et dit quoi faire à la place", async () => {
    await depot();
    const message = await repo.antragStellen({ typ: "vorschuss", mitarbeiterId: "ma-hasan",
      name: "P-KETTE-S10 Hasan", betrag: 150, grund: "Miete" }).then(() => "", (e) => e.message);
    expect(message, "le montant déjà demandé").toContain("300,00");
    expect(message, "et l'heure de Berlin, celle de sa montre").toMatch(/um \d{2}:\d{2} Uhr/);
    expect(message, "et la sortie VRAIE (11.11.2026, P005-07) : attendre ou écrire, pas redéposer").toContain("warte auf die Entscheidung oder schreib der Lohnbuchhaltung"); expect(message, "plus de geste promis qui n'existe pas").not.toContain("ändern");
  });

  it("un `id` EXPLICITE et distinct ne dispense plus de la règle du jour", async () => {
    const eins = { typ: "vorschuss", mitarbeiterId: "ma-hasan", name: "P-KETTE-S10 Hasan",
      betrag: 300, grund: "Miete" };
    await repo.antragStellen({ ...eins, id: "zaehler-1" });
    await expect(repo.antragStellen({ ...eins, id: "zaehler-2" }),
      "l'identifiant du brouillon protège du double clic, il n'ouvre pas un second besoin")
      .rejects.toThrow(/Heute läuft schon ein Vorschuss-Antrag/);
    const { antraege } = await repo.uebersicht();
    expect(antraege.length).toBe(1);
    expect(antraege[0].id).toBe("zaehler-1");
  });

  it("un AUTRE homme n'est jamais confondu avec Hasan", async () => {
    await depot();
    await repo.antragStellen({ typ: "vorschuss", mitarbeiterId: "ma-marek",
      name: "P-KETTE-S10 Marek", betrag: 300, grund: "Miete" });
    const { antraege } = await repo.uebersicht();
    expect(antraege.length).toBe(2);
    expect([...new Set(antraege.map((x) => x.mitarbeiterId))].sort())
      .toEqual(["ma-hasan", "ma-marek"]);
  });

  it("après l'accord de la chefin, un nouveau Vorschuss identique passe — et l'ancien reste seul accordé", async () => {
    const a = await depot();
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      bearbeitetVon: "Frau Josan", darfEntscheiden: true });
    const neu = await depot();
    expect(neu.id).not.toBe(a.id);
    const { antraege } = await repo.uebersicht();
    expect(antraege.length).toBe(2);
    expect(antraege.filter((x) => x.status === "genehmigt").length).toBe(1);
  });
});
