// ============================================================
//  S3 · SECOND ÉTAGE (CHAÎNE) — LA CHAÎNE « ERSATZ VORBEREITEN » CONTRE LES
//  VRAIES PORTES DE LA MAISON : le plan, la cloche, l'Ablage, les Aufgaben et
//  le Verlauf, par leur magasin réel (`storage.js` en mode démo).
//  (Concept concret v1, §6 ; entreprise vivante v1, §10 ; Wortlaut 268, 274.)
//
//  POURQUOI UN SECOND ÉTAGE. Le premier mesure des règles pures ; il ne peut
//  pas dire si la chaîne REJOUÉE produit un seul remplacement, parce que
//  l'idempotence ne vit pas dans la règle — elle vit dans la clé déterministe
//  que les portes de la maison dédoublonnent. Ce banc-ci franchit les portes.
//
//  LE MONDE EST INVENTÉ ET LE RESTE : « Karim Muster » absent le 02.10 à
//  « Musterstadt », remplaçant « Adel Muster ». Aucun vrai nom, aucun vrai
//  motif d'absence — le sujet touche des données possiblement médicales.
//
//  CE QU'IL MESURE.
//   ① RIEN SANS UN OUI. Exécuter l'étape 1 sans oui ne change PAS le plan.
//   ② LE OUI EST TRACÉ, avec son auteur, son rôle et son rang, sur sa propre
//      ligne de Verlauf — séparée de l'exécution.
//   ③ LA CHAÎNE REJOUÉE DEUX FOIS : un remplacement, une demande de
//      confirmation, un message, une tâche.
//   ④ UNE ÉTAPE ÉCHOUÉE LAISSE LES AUTRES À LEUR ÉTAT et se reprend SEULE,
//      sans recréer le remplacement.
//   ⑤ L'ÉCRAN DISTINGUE les terminées, les échouées, les bloquées et les
//      encore à approuver.
//   ⑥ LE DOSSIER NE SE FERME PAS parce que les gestes sont posés.
//   ⑦ LA PORTE DE RETOUR du plan remet la cellule où elle était.
//   ⑧ LE GARDE-FOU ① contre le vrai magasin des confirmations.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { todoRepository } from "../../../modules/todo/repository.js";
import { bestaetigungRepository } from "../../../modules/bestaetigung/repository.js";
import { AKTION_LABEL } from "../../../modules/verlauf/aktionen.js";
import { STATE_KEYS } from "../../backup.js";
import { SCHREIB_BEREICHE, setSchreibRechteAktuell } from "../../roles.js";
import {
  kettenRepository as K, KETTEN_KEY, KETTEN_BEREICH, ketteId, lageLesen, definitionVon,
} from "../repository.js";
import { KETTE_ABWESENHEIT } from "../abwesenheit.js";
import { ausfuehrungsSchluessel, SAMMEL_JA_ERLAUBT } from "../kette.js";
import { zelleVon } from "../planErsatz.js";

const ABWESEND = "Karim Muster";
const ERSATZ = "Adel Muster";
const TAG = "KW40-26";
const DATUM = "2026-10-02";
const POS = { block: 0, tag: 4, pi: 0 };

const KONTEXT = {
  ...POS, weekTag: TAG, sid: "sid-musterstadt-1", baustelle: "Musterstadt",
  abwesender: ABWESEND, ersatz: ERSATZ, ersatzMaId: "ma-adel",
  funktion: "150 SA", datum: DATUM,
};

const welt = () => ({
  tag: TAG, monday: "2026-09-28",
  blocks: [{
    titles: ["", "", "", "", "Musterstadt", "", ""],
    days: [{}, {}, {}, {},
      { uhrzeit: "22:00-06:00", kunde: "Musterbahn Beispiel", anr: "A-9001", sid: "sid-musterstadt-1" },
      {}, {}],
    pers: [
      { perDay: [{}, {}, {}, {}, { gemeldet: ABWESEND, maId: "ma-karim", funktion: "150 SA" }, {}, {}] },
      { perDay: [{}, {}, {}, {}, { gemeldet: "Nora Beispiel", maId: "ma-nora", funktion: "100 SiPO" }, {}, {}] },
    ],
  }],
});

/** La lage que l'appelant est seul à pouvoir lire : la porte de planification
 *  est interrogée par un prédicat (jamais recopiée ici), et la règle client du
 *  §6 est un jugement HUMAIN qui n'existe pas encore dans la maison. */
const LAGE = { darfEingeplant: () => true, kundenregelGeprueft: true };

const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });
const log = async (aktion) => (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion);
/** LES CLOCHES DE LA CHAÎNE, et elles seules. La démo de la cloche sème ses
 *  propres avis chez le Mitarbeiter ; les compter ferait un banc qui mesure le
 *  semis au lieu de la chaîne. On lit donc la boîte RÉELLE du remplaçant, puis
 *  on ne garde que le type que la chaîne émet. */
const cloches = async () => (await notificationsRepository.list({ art: "ma", id: "ma-adel" }))
  .filter((n) => n && n.typ === "schicht_bestaetigung");

/** La semaine LUE par cette page : la porte du plan exige cette lecture pour
 *  avoir sa base de fusion (n°428). On la relit entre deux gestes, comme
 *  l'écran le fait. */
async function wocheLesen() { return planungRepository.readWeek(TAG); }

async function oeffnen(extra = {}) {
  return K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ...extra } });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  // LA SEMAINE PASSE PAR SA PORTE, jamais par `sSet` : `readWeek` DÉPLIE
  // (`unpackWeek`) ce que `writeWeek` a PLIÉ, et une semaine posée à la main
  // sous forme dépliée se relit entièrement vide. Mesuré ici le 01.10 — c'est
  // le genre de banc vert qui ne mesure rien, parce que le monde qu'il croit
  // avoir bâti n'existe pas.
  await planungRepository.writeWeek(TAG, welt());
  await sSet("state:antraege", [
    // Une absence POSÉE pour l'homme et le jour du monde inventé : la
    // précondition `abwesenheit_belegt` se lit sur le vrai magasin, par sa
    // propre porte. Pas de motif : un motif d'absence peut être médical.
    { id: "antrag-muster-1", typ: "Urlaub", name: ABWESEND, von: DATUM, bis: DATUM, status: "genehmigt" },
  ]);
  sitzung("Gerda Muster", "einsatzleiter");
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

// ============================================================
describe("S3-K ⓿ la place du magasin et du domaine est déclarée", () => {
  it("`state:ketten` est dans les deux portées de STATE_KEYS", () => {
    expect(STATE_KEYS).toContain(KETTEN_KEY);
  });
  it("le domaine `kette` existe dans la matrice, avec son libellé", () => {
    expect(KETTEN_BEREICH).toBe("kette");
    expect(SCHREIB_BEREICHE.kette).toBeTruthy();
    expect(SCHREIB_BEREICHE.kette.standard).toContain("einsatzleiter");
  });
  it("les huit gestes de la chaîne ont leur libellé (K-1676)", () => {
    for (const a of ["kette_eroeffnet", "kette_kontext_geaendert", "kette_schritt_freigegeben",
      "kette_schritt_blockiert", "kette_schritt_erledigt", "kette_schritt_fehlgeschlagen",
      "kette_schritt_zurueckgezogen", "kette_abgebrochen"]) {
      expect(AKTION_LABEL[a], a).toBeTruthy();
    }
  });
});

// ============================================================
describe("S3-K ① ouvrir le dossier ne produit AUCUN effet", () => {
  it("le plan, la cloche et les tâches sont intacts après l'ouverture", async () => {
    const r = await oeffnen();
    expect(r.neu).toBe(true);
    expect(r.kette.stand).toBe("vorbereitet");
    // Aucune étape n'a de oui.
    expect(r.kette.schritte.every((s) => s.freigabe === null)).toBe(true);
    const w = await wocheLesen();
    expect(zelleVon(w, POS).gemeldet, "le plan n'a pas bougé").toBe(ABWESEND);
    expect((await cloches()).length).toBe(0);
    const u = await todoRepository.uebersicht();
    // La démo de la coordination sème ses propres tâches : on ne compte QUE
    // celles qui portent la référence de la chaîne.
    expect(u.todos.filter((t) => t.refTabelle === "ketten").length).toBe(0);
  });

  it("rejouer l'ouverture ne fabrique pas un second dossier", async () => {
    await oeffnen();
    const zweit = await oeffnen();
    expect(zweit.neu).toBe(false);
    expect((await K.liste()).length).toBe(1);
    expect((await log("kette_eroeffnet")).length).toBe(1);
  });

  it("un contexte sans Schicht ou sans absent est refusé, avec son motif", async () => {
    const a = await K.vorbereiten({ kontext: { ...KONTEXT, abwesender: "" } });
    expect(a.refus.code).toBe("ohne_kontext");
    const b = await K.vorbereiten({ kontext: { ...KONTEXT, ersatz: "" } });
    expect(b.refus.code).toBe("ohne_ersatz");
    const c = await K.vorbereiten({ kette: "nichts", kontext: KONTEXT });
    expect(c.refus.code).toBe("unbekannte_kette");
    expect(definitionVon("nichts")).toBeNull();
  });
});

// ============================================================
describe("S3-K ② sans oui, aucun effet — et le oui est tracé à part", () => {
  it("exécuter l'étape 1 sans oui laisse le plan EXACTEMENT comme il était", async () => {
    await oeffnen();
    const w = await wocheLesen();
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(r.refus.code).toBe("ohne_freigabe");
    const nach = await wocheLesen();
    expect(zelleVon(nach, POS).gemeldet).toBe(ABWESEND);
    // Et l'étape est MONTRÉE comme bloquée, avec son motif : un refus muet
    // laisserait l'Einsatzleiter devant un écran qui ne dit rien.
    expect(r.kette.zaehler.blockiert.codes).toEqual(["plan_ersetzen"]);
    expect((await log("kette_schritt_blockiert")).length).toBe(1);
    expect((await log("kette_schritt_erledigt")).length).toBe(0);
  });

  it("le bouton unique n'exécute rien : il inscrit le oui, et seulement sur le noyau", async () => {
    await oeffnen();
    const r = await K.starten({ ketteId: ID });
    expect(SAMMEL_JA_ERLAUBT).toBe(false);
    expect(r.gegeben).toEqual(["plan_ersetzen"]);
    expect(r.label).toBe("kette.start.label");
    const w = await wocheLesen();
    expect(zelleVon(w, POS).gemeldet, "le oui n'écrit pas le plan").toBe(ABWESEND);
    // Les cinq autres attendent leur propre oui.
    expect(r.kette.zaehler.zu_genehmigen.codes).toEqual(["plan_ersetzen"]);
    expect(r.kette.zaehler.offen.anzahl).toBe(5);
  });

  it("le oui porte son auteur, son rôle et son RANG, sur sa propre ligne", async () => {
    await oeffnen();
    await K.starten({ ketteId: ID });
    const l = await log("kette_schritt_freigegeben");
    expect(l.length).toBe(1);
    expect(l[0].akteur).toBe("Gerda Muster");
    expect(l[0].details.schritt).toBe("plan_ersetzen");
    expect(l[0].details.rang, "l'ordre se lit sur le rang").toBe(1);
    const k = await K.holen(ID);
    const s = k.schritte.find((x) => x.code === "plan_ersetzen");
    expect(s.freigabe.von).toBe("Gerda Muster");
    expect(s.freigabe.rolle).toBe("einsatzleiter");
    expect(s.freigabe.rang).toBe(1);
    expect(s.freigabe.am, "l'heure est conservée pour l'affichage").toBeTruthy();
  });

  it("un profil sans droit sur le domaine de l'étape voit son oui REFUSÉ, nommément", async () => {
    await oeffnen();
    // `kette` et `plan` portent AUJOURD'HUI exactement les mêmes profils (c'est
    // voulu : le domaine de la chaîne ne donne aucun droit neuf). Pour mesurer
    // le refus, on retire `plan` à l'Einsatzleiter par la surcharge de la
    // matrice — le mécanisme même que le tableau des Schreibrechte emploie.
    setSchreibRechteAktuell({ plan: ["master"] });
    const r = await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    expect(r.gegeben).toEqual([]);
    expect(r.verweigert[0]).toMatchObject({ code: "plan_ersetzen", grund: "falsche_rolle", bereich: "plan" });
    // Et l'étape ne part pas davantage : la garde est la même des deux côtés.
    const a = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen",
      woche: await wocheLesen(), ...LAGE });
    expect(a.refus.code).toBe("ohne_freigabe");
  });
});

// ============================================================
describe("S3-K ③ la chaîne rejouée deux fois produit UN de chaque", () => {
  /** Les quatre étapes que l'Einsatzleiter peut exécuter dans ce monde. */
  async function vierSchritte() {
    await K.freigeben({ ketteId: ID,
      schritte: ["plan_ersetzen", "bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt"] });
    let w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    w = r1.woche || w;
    for (const code of ["bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt"]) {
      await K.schrittAusfuehren({ ketteId: ID, schritt: code, woche: w, ...LAGE });
    }
    return r1;
  }

  it("A1 24.12 : « Muss der Kunde informiert werden? » — sans réponse l'étape reste bloquée ; « Nein » la tranche, sans tâche ; elle se retire", async () => {
    await oeffnen(); await vierSchritte(); await K.freigeben({ ketteId: ID, schritte: ["kundeninformation"] });
    const { kundenregelGeprueft, ...ohne } = LAGE; void kundenregelGeprueft;
    const w = await wocheLesen(), los = (x) => K.schrittAusfuehren({ ketteId: ID, schritt: "kundeninformation", woche: w, ...ohne, ...x });
    expect((await los({})).refus.code).toBe("vorbedingung_offen");
    const { todoRepository } = await import("../../../modules/todo/repository.js");
    const vorher = (await todoRepository.uebersicht()).todos.length, r = await los({ kundenregelGeprueft: true, kundeNein: true });
    expect(r.art).toBe("erledigt"); expect(r.ergebnis.entscheidung).toBe("nicht_noetig"); expect((await todoRepository.uebersicht()).todos.length).toBe(vorher);
    const d = await K.dossierStand({ ketteId: ID }); expect(d.beobachtet.kunde_entschieden).toBe(true); expect(d.abschluss.offen).not.toContain("kundeninformation");
    expect((await K.schrittZurueckziehen({ ketteId: ID, schritt: "kundeninformation", grund: "doch informieren" })).refus).toBeUndefined();
    expect((await K.dossierStand({ ketteId: ID })).abschluss.offen).toContain("kundeninformation");
  });

  it("un remplacement, une demande de confirmation, un message, une tâche", async () => {
    await oeffnen();
    const r1 = await vierSchritte();
    expect(r1.art).toBe("erledigt");
    // LE REJEU COMPLET. Les étapes terminées refusent « schon_erledigt », et
    // rien ne se produit une seconde fois.
    await oeffnen();
    await vierSchritte();

    const w = await wocheLesen();
    // Wortlaut 376 et 378 (07.10.2026) : le remplaçant s écrit en « abgerechnet
    // als », l homme qui va au chantier ; « gemeldet als » garde le nom annoncé.
    expect(zelleVon(w, POS).gemeldet).toBe(ABWESEND);
    expect(zelleVon(w, POS).abgerechnet).toBe(ERSATZ);
    expect(zelleVon(w, POS).abMaId).toBe("ma-adel");
    // UN remplacement : la Schicht ne porte pas deux fois le remplaçant, et
    // le voisin n'a pas bougé.
    expect(zelleVon(w, { ...POS, pi: 1 }).gemeldet).toBe("Nora Beispiel");

    // UNE demande de confirmation — la clé est déterministe.
    const fuerAdel = await cloches();
    expect(fuerAdel.length).toBe(1);
    expect(fuerAdel[0].id).toBe(ausfuehrungsSchluessel(ID, "bestaetigung_anfordern"));

    // UN message par destinataire, et pas deux.
    // UN message PAR DESTINATAIRE, et pas deux : trois rôles nommés, trois
    // cloches, et leurs identifiants sont les trois clés déterministes.
    const info = await notificationsRepository.meldungenVomTyp(["ersatz_information"]);
    expect(info.length).toBe(3);
    const basis = ausfuehrungsSchluessel(ID, "informationen");
    expect(info.map((n) => n.id).sort())
      .toEqual([`${basis}:fahrgemeinschaft`, `${basis}:lnb`, `${basis}:material`]);

    // 02.10.2026 · SMART v1 §5 et §6 — DEUX tâches, une par responsable : le
    // lit chez l Unterkunft, la place en voiture chez la Fahrgemeinschaft.
    // Rejouée deux fois, la chaîne en garde DEUX, pas quatre.
    const u = await todoRepository.uebersicht();
    const t = u.todos.filter((x) => x.refTabelle === "ketten")
      .sort((a, b) => a.id.localeCompare(b.id));
    expect(t.length).toBe(2);
    const basisU = ausfuehrungsSchluessel(ID, "unterkunft_fahrt");
    expect(t.map((x) => x.id)).toEqual([basisU, basisU + ":fahrgemeinschaft"]);
    expect(t.map((x) => x.besitzerRolle)).toEqual(["unterkunft", "fahrgemeinschaft"]);
    for (const x of t) expect(x.sid).toBe("sid-musterstadt-1");

    // Et UNE ligne d'exécution par étape au Verlauf.
    expect((await log("kette_schritt_erledigt")).length).toBe(5);
  });

  it("une étape déjà terminée refuse le second passage, sans toucher à rien", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(r1.art).toBe("erledigt");
    const w2 = r1.woche;
    const r2 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w2, ...LAGE });
    expect(r2.refus.code).toBe("schon_erledigt");
    expect(zelleVon(await wocheLesen(), POS).abgerechnet).toBe(ERSATZ);
  });
});

// ============================================================
describe("S3-K ④ une étape échouée laisse les autres, et se reprend seule", () => {
  it("l'étape 2 sans identifiant du remplaçant échoue — le plan reste écrit", async () => {
    // Le remplaçant est nommé mais son identifiant manque : la cloche ne peut
    // pas être adressée. C'est un ÉCHEC d'exécution, pas un refus de garde.
    await oeffnen({ ersatzMaId: "" });
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen", "bestaetigung_anfordern", "informationen"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(r1.art).toBe("erledigt");
    const r2 = await K.schrittAusfuehren({ ketteId: ID, schritt: "bestaetigung_anfordern", woche: r1.woche, ...LAGE });
    expect(r2.art).toBe("fehlgeschlagen");
    expect(r2.fehler.code).toBe("ersatz_ohne_kennung");
    // LES AUTRES SONT À LEUR ÉTAT : le plan est écrit, le message est encore
    // à faire, et le dossier le DIT en morceaux (jamais en une phrase).
    expect(r2.kette.zaehler.erledigt.codes).toEqual(["plan_ersetzen"]);
    expect(r2.kette.zaehler.fehlgeschlagen.codes).toEqual(["bestaetigung_anfordern"]);
    expect(r2.kette.stand).toBe("teilweise");
    expect(zelleVon(await wocheLesen(), POS).abgerechnet).toBe(ERSATZ);

    // LA REPRISE, SANS RECRÉER LE REMPLACEMENT (§6). Le contexte se corrige —
    // aucune étape terminée ne le refuse ici, parce que c'est l'identifiant du
    // remplaçant DÉJÀ au plan qu'on complète, non un autre homme.
    const liste = await sGet(KETTEN_KEY, []);
    await sSet(KETTEN_KEY, liste.map((k) => (k.id === ID
      ? { ...k, kontext: { ...k.kontext, ersatzMaId: "ma-adel" } } : k)));
    const r3 = await K.schrittWiederholen({ ketteId: ID, schritt: "bestaetigung_anfordern", woche: r1.woche, ...LAGE });
    expect(r3.art).toBe("wiederholt");
    expect((await cloches()).length).toBe(1);
    // Le remplacement n'a PAS été refait : une seule ligne d'étape 1.
    const l = await log("kette_schritt_erledigt");
    expect(l.filter((e) => e.details.schritt === "plan_ersetzen").length).toBe(1);
    // Et la reprise a compté ses essais.
    const k = await K.holen(ID);
    expect(k.schritte.find((s) => s.code === "bestaetigung_anfordern").versuche).toBe(2);
  });

  it("une étape terminée ne se « reprend » pas", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    const r = await K.schrittWiederholen({ ketteId: ID, schritt: "plan_ersetzen", woche: r1.woche, ...LAGE });
    expect(r.refus.code).toBe("schon_erledigt");
  });
});

// ============================================================
describe("S3-K ⑤ l'écran distingue les quatre états, en même temps", () => {
  it("terminée, échouée, bloquée et à approuver coexistent et se comptent", async () => {
    await oeffnen({ ersatzMaId: "" });
    await K.freigeben({ ketteId: ID,
      schritte: ["plan_ersetzen", "bestaetigung_anfordern", "kundeninformation"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    await K.schrittAusfuehren({ ketteId: ID, schritt: "bestaetigung_anfordern", woche: r1.woche, ...LAGE });
    // LA RÈGLE CLIENT DU §6 N'EXISTE PAS ENCORE DANS LA MAISON (décision
    // ouverte de Proprietaire) : sans jugement humain, l'étape 6 se BLOQUE et dit
    // ce qui n'a pas été lu. Elle n'envoie rien, et elle ne se tait pas.
    const r3 = await K.schrittAusfuehren({ ketteId: ID, schritt: "kundeninformation",
      woche: r1.woche, darfEingeplant: () => true });
    expect(r3.refus.code).toBe("vorbedingung_offen");
    expect(r3.refus.ungelesen).toEqual(["kundenregel_geprueft"]);
    const z = (await K.holen(ID)).zaehler;
    expect(z.erledigt.codes).toEqual(["plan_ersetzen"]);
    expect(z.fehlgeschlagen.codes).toEqual(["bestaetigung_anfordern"]);
    expect(z.blockiert.codes).toEqual(["kundeninformation"]);
    expect(z.offen.anzahl, "les deux que personne n'a encore approuvées").toBe(3);
    expect(z.stand).toBe("teilweise");
  });
});

// ============================================================
describe("S3-K ⑥ le dossier ne se ferme pas parce que les gestes sont posés", () => {
  it("tout exécuté, la confirmation non reçue garde le dossier ouvert", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID,
      schritte: ["plan_ersetzen", "bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"] });
    let w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    w = r1.woche;
    for (const code of ["bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"]) {
      const r = await K.schrittAusfuehren({ ketteId: ID, schritt: code, woche: w, ...LAGE });
      expect(r.art, code).toBe("erledigt");
    }
    const d = await K.dossierStand({ ketteId: ID });
    expect(d.kette.stand).toBe("erledigt");
    // LES SIX GESTES SONT POSÉS, ET LE DOSSIER RESTE OUVERT : trois conditions
    // annoncées sont des FAITS d'autres personnes.
    expect(d.abschluss.fertig).toBe(false);
    expect(d.beobachtet["bestaetigung_erhalten"]).toBe(false);
    expect(d.abschluss.offen).toContain("bestaetigung_anfordern");
    // ④ Le remplaçant est au plan et non confirmé : l'écran le voit ainsi, et
    // il sait d'où il le sait.
    expect(d.sichtbarkeit).toEqual({ code: "im_plan_unbestaetigt", quelle: "bestaetigung" });
  });

  it("TÉMOIN POSITIF — les trois faits survenus ferment le dossier", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID,
      schritte: ["plan_ersetzen", "bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"] });
    let w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    w = r1.woche;
    for (const code of ["bestaetigung_anfordern", "informationen", "dokumente_pruefen", "unterkunft_fahrt", "kundeninformation"]) {
      await K.schrittAusfuehren({ ketteId: ID, schritt: code, woche: w, ...LAGE });
    }
    // L'HOMME CONFIRME, par SA porte — jamais par une écriture d'ici.
    const alle = [{ block: 0, tag: 4, pi: 0, schichtKey: "b0:t4:p0" }];
    await bestaetigungRepository.antwort({
      tag: TAG, name: ERSATZ, schichtKey: "b0:t4:p0", status: "bestaetigt",
      snap: { b: "Musterstadt" }, quelle: "app", alleSchichten: alle,
    });
    // LES DEUX RESPONSABLES RÉPONDENT, par LEUR porte et SOUS LEUR RÔLE : la
    // maison refuse qu'une autre abteilung rende compte à leur place
    // (« Nur die zuständige Abteilung kann diese Aufgabe melden »), et c'est
    // exactement ce qu'il faut — la chaîne ne décide pas pour eux.
    // 02.10.2026 · SMART v1 §6 : TROIS responsables désormais, la
    // Fahrgemeinschaft répond pour la place en voiture, sous son rôle.
    for (const [id, rolle] of [[ausfuehrungsSchluessel(ID, "unterkunft_fahrt"), "unterkunft"],
      [ausfuehrungsSchluessel(ID, "unterkunft_fahrt") + ":fahrgemeinschaft", "fahrgemeinschaft"],
      [ausfuehrungsSchluessel(ID, "kundeninformation"), "teamleiter"]]) {
      sitzung("Pia Beispiel", rolle);
      await todoRepository.todoStatus({ id, status: "erledigt", rolle });
    }
    sitzung("Gerda Muster", "einsatzleiter");
    const d = await K.dossierStand({ ketteId: ID });
    expect(d.beobachtet["bestaetigung_erhalten"]).toBe(true);
    expect(d.beobachtet["unterkunft_geprueft"]).toBe(true);
    expect(d.beobachtet["kunde_entschieden"]).toBe(true);
    expect(d.abschluss.fertig).toBe(true);
    expect(d.sichtbarkeit.code).toBe("bestaetigt");
  });

  it("⑧ la confirmation de l'ABSENT ne passe pas au remplaçant, contre le vrai magasin", async () => {
    // L'absent avait confirmé SA Schicht, dans le vrai magasin.
    const alle = [{ block: 0, tag: 4, pi: 0, schichtKey: "b0:t4:p0" }];
    await bestaetigungRepository.antwort({
      tag: TAG, name: ABWESEND, schichtKey: "b0:t4:p0", status: "bestaetigt",
      snap: { b: "Musterstadt" }, quelle: "app", alleSchichten: alle,
    });
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen", "bestaetigung_anfordern"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    await K.schrittAusfuehren({ ketteId: ID, schritt: "bestaetigung_anfordern", woche: r1.woche, ...LAGE });
    const d = await K.dossierStand({ ketteId: ID });
    expect(d.beobachtet["bestaetigung_erhalten"], "rien n'est hérité").toBe(false);
    expect(d.sichtbarkeit.code).toBe("im_plan_unbestaetigt");
  });
});

// ============================================================
describe("S3-K ⑦ la porte de retour, et ce qui ne revient pas", () => {
  it("le plan se remet où il était, et l'étape repasse « à approuver »", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    expect(zelleVon(await wocheLesen(), POS).abgerechnet).toBe(ERSATZ);
    const zu = await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen",
      grund: "Die Abwesenheit wurde zurückgezogen", woche: r1.woche });
    expect(zu.art).toBe("zurueckgezogen");
    expect(zelleVon(await wocheLesen(), POS).gemeldet).toBe(ABWESEND);
    expect(zelleVon(await wocheLesen(), POS).maId).toBe("ma-karim");
    // Wortlaut 378 : le remplaçant vivait en « abgerechnet als » ; le retour l y efface.
    expect(zelleVon(await wocheLesen(), POS).abgerechnet || "").toBe("");
    const k = await K.holen(ID);
    expect(k.schritte.find((s) => s.code === "plan_ersetzen").stand).toBe("zu_genehmigen");
    const l = await log("kette_schritt_zurueckgezogen");
    expect(l[0].grund).toBe("Die Abwesenheit wurde zurückgezogen");
  });

  it("sans motif, rien ne se retire", async () => {
    await oeffnen();
    const r = await K.schrittZurueckziehen({ ketteId: ID, schritt: "plan_ersetzen", grund: "" });
    expect(r.refus.code).toBe("ohne_grund");
  });

  it("un message envoyé ne se retire pas, et le motif est rendu", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen", "informationen"] });
    const w = await wocheLesen();
    const r1 = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    await K.schrittAusfuehren({ ketteId: ID, schritt: "informationen", woche: r1.woche, ...LAGE });
    const r = await K.schrittZurueckziehen({ ketteId: ID, schritt: "informationen", grund: "Irrtum" });
    expect(r.refus.code).toBe("nicht_umkehrbar");
    expect(r.refus.grund).toBe("kette.unumkehrbar.nachricht");
    // Et la cloche est TOUJOURS là : « un message déjà envoyé n'est pas effacé ».
    const alle = await notificationsRepository.meldungenVomTyp(["ersatz_information"]);
    expect(alle.length).toBe(3);
  });

  it("interrompre la chaîne n'efface pas ce qui est fait", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const w = await wocheLesen();
    await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: w, ...LAGE });
    const r = await K.abbrechen({ ketteId: ID, grund: "Die Baustelle wurde abgesagt", drole: "einsatzleiter" });
    expect(r.kette.stand).toBe("abgebrochen");
    expect(r.kette.zaehler.erledigt.codes).toEqual(["plan_ersetzen"]);
    expect(zelleVon(await wocheLesen(), POS).abgerechnet, "le plan garde ce qui a été écrit").toBe(ERSATZ);
    // Et plus rien ne part d'une chaîne interrompue.
    const s = await K.schrittAusfuehren({ ketteId: ID, schritt: "informationen", woche: w, ...LAGE });
    expect(s.refus.code).toBe("kette_abgebrochen");
    expect((await K.abbrechen({ ketteId: ID, grund: "encore", drole: "einsatzleiter" })).refus.code).toBe("schon_abgebrochen");
  });
});

// ============================================================
describe("S3-K ⑧ la lage se RELIT, et une source muette ne devient pas un fait", () => {
  it("l'absence est lue sur le vrai magasin, par sa porte", async () => {
    await oeffnen();
    const k = await K.holen(ID);
    const l = await lageLesen(k, { woche: await wocheLesen(), darfEingeplant: () => true });
    expect(l.abwesenheit_belegt).toBe(true);
    expect(l.plan_basis_frisch).toBe(true);
    expect(l.plan_geschrieben).toBe(false);
    // La règle client n'a pas été jugée : elle vaut NON LU, jamais `false`.
    expect(l.kundenregel_geprueft).toBeNull();
  });

  it("une absence qui ne couvre pas le jour rend `false`, et bloque l'étape 1", async () => {
    await sSet("state:antraege", [
      { id: "antrag-muster-2", typ: "Urlaub", name: ABWESEND, von: "2026-10-10", bis: "2026-10-12", status: "genehmigt" },
    ]);
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen",
      woche: await wocheLesen(), ...LAGE });
    expect(r.refus.code).toBe("vorbedingung_offen");
    expect(r.refus.offen).toContain("abwesenheit_belegt");
    expect(zelleVon(await wocheLesen(), POS).gemeldet).toBe(ABWESEND);
  });

  it("sans prédicat de planifiabilité, l'étape 1 BLOQUE : on ne déclare pas planifiable qui on n'a pas su demander", async () => {
    await oeffnen();
    await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"] });
    const r = await K.schrittAusfuehren({ ketteId: ID, schritt: "plan_ersetzen", woche: await wocheLesen() });
    expect(r.refus.code).toBe("vorbedingung_offen");
    expect(r.refus.ungelesen).toContain("ersatz_planbar");
  });

  it("la prévisualisation est une lecture : elle ne touche rien", async () => {
    const v = await K.vorschau({ kette: KETTE_ABWESENHEIT, drole: "einsatzleiter" });
    expect(v.vorschau.schritte.length).toBe(6);
    expect(v.sammelJaErlaubt).toBe(false);
    expect((await K.liste()).length, "aucun dossier n'a été ouvert").toBe(0);
  });
});
