// ============================================================
//  R17 — LA BATTERIE JOUEE EN MACHINE, 03.09.2026.
//  A2 (UN CHIFFRE SUIVI DE BOUT EN BOUT) · A3 (LE CYCLE DE VIE) ·
//  A6 (LA REPETITION) · A13 (LA TRACE).
//
//  Tout passe par les portes reelles : `_kvBackend` (le chemin de
//  production), `logic.js` (ce que la cloche et le panneau calculent) et
//  `lib/verlauf.js#verlaufListe` (le journal, garde n158).
//
//  A2 : « le fait nait, la notification part au bon role, le badge monte,
//  la lecture le descend, l accuse date ; le meme compte au panneau et au
//  badge ». A3 : « nait d un fait, se groupe, se lit, s accuse, se
//  nettoie ; ce que le nettoyage laisse (l historique du fait, jamais
//  efface) ». A6 : « le meme fait ne notifie qu UNE fois ; F5 et le badge
//  tient ». A13 : « l accuse porte son lecteur et sa date ; le nettoyage
//  porte sa main ; le fait source reste lie ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  zaehleUngelesen, gruppiere, istOffen, filterePeriode, ergaenzeOffene,
} from "../logic.js";
import { _kvBackend, _resetDemo, meldungUnveraendert } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const WHO = { art: "dispo", drole: "lohn" };
const NOW = new Date("2026-09-03T10:00:00.000Z");

/** Ce que le panneau REND vraiment (NotificationCenter l.133) : fenetre de
 *  periode, rehabilitation des ouvertes, puis regroupement. */
const panelZeigt = (list, periode = "woche") => {
  const { zuErledigen, infos } = gruppiere(ergaenzeOffene(filterePeriode(list, periode, NOW), list));
  return zuErledigen.length + infos.length;
};

const notifsDuJournal = async () =>
  (await verlaufListe("notifications")) || [];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo && _resetDemo();
});

// ------------------------------------------------------------
//  A2 — UN CHIFFRE SUIVI DE BOUT EN BOUT
// ------------------------------------------------------------
describe("R17 · A2 — le badge suivi du fait a l'accuse", () => {
  it("A2 — le fait nait, le badge monte, la lecture le descend, l'accuse date, et le panneau dit le meme chiffre", async () => {
    // ① rien : badge 0, panneau 0
    expect(zaehleUngelesen(await _kvBackend.list(WHO))).toBe(0);

    // ② le fait nait et part au bon role
    await _kvBackend.sende({ id: "a2-antrag:7", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss beantragt — Anna Braun", prioritaet: "kritisch",
      ziel: { view: "loehne" }, created_at: NOW.toISOString() });
    let liste = await _kvBackend.list(WHO);
    expect(liste, "la cloche du bon role la porte").toHaveLength(1);
    expect(zaehleUngelesen(liste), "le badge monte a 1").toBe(1);
    expect(panelZeigt(liste), "le panneau dit le MEME chiffre").toBe(1);
    expect(gruppiere(liste).zuErledigen, "kritisch non accusee : « Zu erledigen »").toHaveLength(1);

    // ③ la lecture descend le badge — mais pas l'obligation d'accuser (§5)
    await _kvBackend.markGelesen(WHO, "a2-antrag:7");
    liste = await _kvBackend.list(WHO);
    expect(liste[0].gelesen_am, "la lecture est datee").toBeTruthy();
    // §5 — MESURE : le badge d'une `kritisch` ne descend PAS a la lecture, il
    // descend a l'ACCUSE (`zaehleUngelesen` l.389 : `!gelesen_am ||
    // (kritisch && !bestaetigt_am)`). Le badge suit donc le DEVOIR, pas l'oeil.
    expect(zaehleUngelesen(liste), "lue mais pas accusee : le badge tient").toBe(1);
    expect(istOffen(liste[0]),
      "une kritisch reste a traiter tant que l'accuse manque (§5)").toBe(true);
    expect(panelZeigt(liste), "le panneau la montre toujours").toBe(1);

    // ④ l'accuse date, et il ne recule PAS la lecture deja posee
    const lu = liste[0].gelesen_am;
    await _kvBackend.bestaetigen(WHO, "a2-antrag:7");
    liste = await _kvBackend.list(WHO);
    expect(liste[0].bestaetigt_am, "l'accuse est date").toBeTruthy();
    expect(zaehleUngelesen(liste), "…et LA le badge descend a 0").toBe(0);
    expect(liste[0].gelesen_am, "la date de lecture appartient a la lecture").toBe(lu);
    expect(istOffen(liste[0]), "accusee : elle quitte « Zu erledigen »").toBe(false);
    expect(gruppiere(liste).infos, "…et rejoint « Infos »").toHaveLength(1);
    expect(panelZeigt(liste), "le panneau et le badge ne se contredisent jamais").toBe(1);
    expect(zaehleUngelesen(liste)).toBe(0);
  });

  it("A2 — cent notifications : badge et panneau restent egaux a chaque etape", async () => {
    await _kvBackend.sendeAlle(Array.from({ length: 100 }, (_, i) => ({
      id: "a2-m" + i, an: "dispo:lohn", typ: "antrag", titel: "Antrag " + i,
      prioritaet: "wichtig", created_at: NOW.toISOString(),
    })));
    let liste = await _kvBackend.list(WHO);
    expect(zaehleUngelesen(liste)).toBe(100);
    expect(panelZeigt(liste)).toBe(100);
    for (let i = 0; i < 40; i++) await _kvBackend.markGelesen(WHO, "a2-m" + i);
    liste = await _kvBackend.list(WHO);
    expect(zaehleUngelesen(liste), "quarante lues").toBe(60);
    expect(panelZeigt(liste), "le panneau montre toujours les cent").toBe(100);
  });
});

// ------------------------------------------------------------
//  A3 — LE CYCLE DE VIE
// ------------------------------------------------------------
describe("R17 · A3 — nait, se groupe, se lit, s'accuse, se nettoie", () => {
  it("A3 — les cinq etapes, et le nettoyage ne touche PAS l'historique du fait", async () => {
    await _kvBackend.sende({ id: "a3-beleg-fehlt:42", an: "dispo:kraftstoff",
      typ: "beleg_fehlt", titel: "Tankbeleg fehlt", prioritaet: "wichtig",
      created_at: NOW.toISOString() });
    const who = { art: "dispo", drole: "kraftstoff" };

    // nait + se groupe
    let liste = await _kvBackend.list(who);
    expect(gruppiere(liste).zuErledigen).toHaveLength(1);
    // se lit
    await _kvBackend.markGelesen(who, "a3-beleg-fehlt:42");
    liste = await _kvBackend.list(who);
    expect(gruppiere(liste).infos, "lue : elle descend dans « Infos »").toHaveLength(1);
    // se nettoie (le fait est regle)
    await _kvBackend.zurueckziehen("a3-beleg-fehlt:42");
    liste = await _kvBackend.list(who);
    expect(liste, "la cloche du fait regle disparait (§11.1)").toHaveLength(0);

    // …et l'HISTORIQUE du fait reste : le journal porte l'emission ET le retrait
    const j = await notifsDuJournal();
    const aktionen = j.map((e) => e.aktion);
    expect(aktionen, "l'emission est ecrite").toContain("notification_gesendet");
    expect(aktionen, "le retrait est ecrit").toContain("notification_zurueckgezogen");
    const retrait = j.find((e) => e.aktion === "notification_zurueckgezogen");
    expect(String(retrait.ref), "le fait source reste lie par son id")
      .toBe("a3-beleg-fehlt:42");
  });

  it("A3 — le snooze repousse la Frist et refait de la place a une relecture", async () => {
    await _kvBackend.sende({ id: "a3-snooze", an: "ma:dorian-hellmann",
      typ: "schicht_zuweisung", titel: "Schicht Speyer", prioritaet: "wichtig",
      deadline: "2026-09-03T12:00:00.000Z", created_at: NOW.toISOString() });
    const ma = { art: "ma", id: "dorian-hellmann" };
    await _kvBackend.markGelesen(ma, "a3-snooze");
    let [n] = await _kvBackend.list(ma);
    const fristAvant = n.deadline;
    expect(istOffen(n), "lue : elle a quitte « Zu erledigen »").toBe(false);

    await _kvBackend.erinnern(ma, "a3-snooze", 3);
    [n] = await _kvBackend.list(ma);
    expect(n.deadline, "la Frist est repoussee").not.toBe(fristAvant);
    expect(n.gelesen_am, "le snooze a bien RETIRE le « lu »").toBeFalsy();
    expect(istOffen(n), "…et elle reemerge dans « Zu erledigen »").toBe(true);
  });
});

// ------------------------------------------------------------
//  A6 — LA REPETITION
// ------------------------------------------------------------
describe("R17 · A6 — le meme fait ne notifie qu'UNE fois", () => {
  it("A6 ① — reemettre a l'identique n'empile rien, ne rajeunit rien, n'ecrit rien au journal", async () => {
    const avis = { id: "a6-antrag:9", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss beantragt", prioritaet: "wichtig", ziel: { view: "loehne" },
      created_at: "2026-09-01T08:00:00.000Z" };
    const un = await _kvBackend.sende(avis);
    const lignesApres1 = (await notifsDuJournal()).length;
    for (let i = 0; i < 5; i++) await _kvBackend.sende({ ...avis });

    const liste = await _kvBackend.list(WHO);
    expect(liste, "cinq reemissions : UNE seule cloche").toHaveLength(1);
    expect(liste[0].created_at, "elle garde son age reel").toBe(un.created_at);
    expect((await notifsDuJournal()).length,
      "et le journal ne se remplit pas de bruit").toBe(lignesApres1);
    expect(meldungUnveraendert(un, { ...avis }), "la porte du module le dit elle-meme").toBe(true);
  });

  it("A6 ② — un F5 ne bouge pas le badge : relire n'est pas relancer", async () => {
    const avis = { id: "a6-f5", an: "dispo:lohn", typ: "antrag", titel: "Antrag",
      prioritaet: "wichtig", created_at: "2026-09-01T08:00:00.000Z" };
    await _kvBackend.sende(avis);
    await _kvBackend.markGelesen(WHO, "a6-f5");
    const avant = zaehleUngelesen(await _kvBackend.list(WHO));
    // « F5 » : la sentinelle reemet a l'ouverture de la page
    await _kvBackend.sende({ ...avis });
    await _kvBackend.sende({ ...avis });
    expect(zaehleUngelesen(await _kvBackend.list(WHO)),
      "le badge tient : 0 avant, 0 apres").toBe(avant);
    expect(avant).toBe(0);
  });

  it("A6 ③ — mais un CONTENU qui change rouvre le devoir (S-085)", async () => {
    const base = { id: "a6-ln:3", an: "dispo:lohn", typ: "ln", prioritaet: "wichtig",
      created_at: "2026-09-01T08:00:00.000Z" };
    await _kvBackend.sende({ ...base, titel: "Leistungsnachweis eingereicht" });
    await _kvBackend.markGelesen(WHO, "a6-ln:3");
    expect(zaehleUngelesen(await _kvBackend.list(WHO))).toBe(0);

    await _kvBackend.sende({ ...base, titel: "korrigiert — 2. Prüfung" });
    const liste = await _kvBackend.list(WHO);
    expect(liste, "toujours UNE cloche : elle a ete remplacee, pas empilee").toHaveLength(1);
    expect(liste[0].titel).toBe("korrigiert — 2. Prüfung");
    expect(zaehleUngelesen(liste),
      "un message REMPLACE n'est pas un message deja lu").toBe(1);
  });

  it("A6 ④ — deux accuses rapproches (double-clic, F5) ne redatent pas l'accuse", async () => {
    await _kvBackend.sende({ id: "a6-dbl", an: "dispo:lohn", typ: "antrag",
      titel: "X", prioritaet: "kritisch", created_at: NOW.toISOString() });
    await _kvBackend.bestaetigen(WHO, "a6-dbl");
    const [un] = await _kvBackend.list(WHO);
    await _kvBackend.bestaetigen(WHO, "a6-dbl");
    const [deux] = await _kvBackend.list(WHO);
    expect(deux.bestaetigt_am, "la date appartient au geste qui l'a posee")
      .toBe(un.bestaetigt_am);
    expect(deux.gelesen_am).toBe(un.gelesen_am);
    // …et le journal ne porte qu'UNE ligne pour ce geste unique (n158 ③)
    const accuses = (await notifsDuJournal()).filter((e) => e.aktion === "notification_bestaetigt");
    expect(accuses, "une action n'est pas ecrite DEUX fois").toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A13 — LA TRACE
// ------------------------------------------------------------
describe("R17 · A13 — la trace de chaque decision de la cloche", () => {
  it("A13 ① — l'accuse porte son auteur, sa date et le fait source", async () => {
    await _kvBackend.sende({ id: "a13-k", an: "dispo:lohn", typ: "antrag",
      titel: "Vorschuss — Anna", prioritaet: "kritisch", created_at: NOW.toISOString() });
    await _kvBackend.bestaetigen(WHO, "a13-k");
    const e = (await notifsDuJournal()).find((x) => x.aktion === "notification_bestaetigt");
    expect(e, "l'accuse laisse une ligne").toBeTruthy();
    expect(String(e.ref), "le fait source reste lie").toBe("a13-k");
    expect(e.akteur || e.rolle, "elle porte une main").toBeTruthy();
    expect(e.ts, "…et une date").toBeTruthy();
    expect(e.domaene).toBe("notifications");
  });

  it("A13 ② — le refus porte SON MOTIF", async () => {
    await _kvBackend.sende({ id: "a13-r", an: "ma:dorian-hellmann",
      typ: "schicht_zuweisung", titel: "Schicht Mainz", prioritaet: "kritisch",
      created_at: NOW.toISOString() });
    await _kvBackend.ablehnen({ art: "ma", id: "dorian-hellmann" }, "a13-r", "Arzttermin");
    const e = (await notifsDuJournal()).find((x) => x.aktion === "notification_abgelehnt");
    expect(e, "le refus laisse une ligne").toBeTruthy();
    expect(e.grund, "le motif est ecrit dans SA colonne, pas devine").toBe("Arzttermin");
    expect(JSON.stringify(e.details || {}),
      "…et la ligne nomme le destinataire").toContain("dorian-hellmann");
  });

  it("A13 ③ — le nettoyage porte sa main, et le lot ne noie pas le journal", async () => {
    await _kvBackend.sendeAlle([1, 2, 3].map((i) => ({ id: "a13-l" + i, an: "dispo:lohn",
      typ: "antrag", titel: "A" + i, prioritaet: "info", created_at: NOW.toISOString() })));
    const avant = (await notifsDuJournal()).length;
    await _kvBackend.zurueckziehenAlle(["a13-l1", "a13-l2", "a13-l3"]);
    const j = await notifsDuJournal();
    const lot = j.filter((e) => String(e.aktion).startsWith("notification"));
    expect(j.length - avant, "UNE seule ligne pour le lot de trois").toBe(1);
    expect(lot.some((e) => /zurueckgezogen/.test(e.aktion))).toBe(true);
    expect(await _kvBackend.list(WHO), "…et les trois cloches sont bien parties").toHaveLength(0);
  });

  it("A13 ④ — « alles gelesen » est un geste qu'on relit ; « lu » unitaire ne l'est pas (Q8)", async () => {
    await _kvBackend.sendeAlle([1, 2].map((i) => ({ id: "a13-g" + i, an: "dispo:lohn",
      typ: "antrag", titel: "A" + i, prioritaet: "wichtig", created_at: NOW.toISOString() })));
    await _kvBackend.markGelesen(WHO, "a13-g1");
    const apresUnitaire = (await notifsDuJournal()).map((e) => e.aktion);
    expect(apresUnitaire.filter((a) => a === "notification_gelesen"),
      "Q8 : la lecture unitaire ne fait pas une ligne par cloche").toHaveLength(0);

    await _kvBackend.markAlleGelesen(WHO);
    const lot = (await notifsDuJournal()).filter((e) => e.aktion === "notifications_alle_gelesen");
    expect(lot, "…mais vider la cloche en un clic, oui — UNE ligne pour le lot").toHaveLength(1);
  });
});
