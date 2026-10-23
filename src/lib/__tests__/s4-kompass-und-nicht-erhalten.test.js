// ============================================================
//  S4 · 01.10.2026 — LE KOMPASS PAR RÔLE ET « NICHT ERHALTEN ».
//  (Concept concret v1, §5 — Wortlaut 268 ; concept « entreprise vivante »
//   v1, §9 — Wortlaut 274.)
//
//  CE QUE CE BANC TIENT, et c'est le point que le §5 regarde : UNE TÂCHE
//  N'EST PAS UN CLIC, ET UNE CLÔTURE N'EST PAS UN BADGE QUI S'ÉTEINT. Le
//  manque signalé depuis la voie ouvre UNE tâche chez la Materialverwaltung,
//  avec la Schicht, le lieu, l'équipement, la personne et la propriété ; il
//  se ferme quand la REMISE est enregistrée, et seulement là.
//
//  DEUX ÉTAGES.
//    UNITÉ  — le juge pur du manque, l'identité d'un signalement, la source
//             de la file, les trois phrases de la propriété, le Kompass du
//             §9 (responsable, échéance, action, condition de clôture), le
//             report et le refus, l'en-tête de la Mappe.
//    CHAÎNE — un vrai magasin : la porte du Material, le second clic, le
//             Verlauf, la cloche, la remise qui ferme, le chemin de retour,
//             puis les trois portes du report et du refus.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : l'écran du Kompass, l'en-tête de la
//  Mappe à 375 px et les six langues se mesurent ailleurs. Rien ici ne dit
//  « PASS » pour un écran.
//
//  DONNÉES INVENTÉES : « Musterstadt », « Erika Muster », « Theo Muster »,
//  « Muster-Bau GmbH », « A-MUSTER-42 ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../storage.js";
import { setVerlaufAkteur, verlaufListe } from "../verlauf.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { AKTION_LABEL } from "../../modules/verlauf/aktionen.js";
import { DISPO_ALLOW } from "../roles.js";
import {
  entscheidungen, entscheidungenFuer, ENTSCHEIDUNG_REGELN, uebernahmeAufgabe,
  NICHT_GEMESSEN,
} from "../entscheidungen.js";
import { weltFuerKoordination, unbekannteQuellen } from "../../modules/koordination/sichten.js";
import {
  nichtErhaltenSchluessel, nichtErhaltenFehler, NICHT_ERHALTEN_FEHLER,
  NICHT_ERHALTEN_STAND, materialNichtErhaltenQuelle, offeneMeldungen,
  uebergabeFuer, meldungStand, materialEigentum,
} from "../../modules/material/nichterhalten.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { koordinationRepository } from "../../modules/koordination/repository.js";
import { materialDerSchicht } from "../sakra-mappe.js";
import {
  kompassFuerProfil, mappeKopf, ABSCHLUSS_BEDINGUNG, KOMPASS_HEIMAT,
  KOMPASS_SAKRA_REGELN, KOMPASS_PROFILE_FUER_SAKRA, KOMPASS_SCHWERPUNKT,
  OHNE_VERANTWORTLICHEN, OHNE_FRIST, aufschubFuer, AUFSCHUB_ART, faktAbdruck,
} from "../kompass.js";

const ORT = "Musterstadt Hbf";
const SAKRA = "Erika Muster";
const GERAET = "GSM-R-Gerät";
const ZELLE = { weekTag: "2026-W41", block: "0", tag: "3" };
const TAG = "2026-10-08";

const meldung = () => ({
  ...ZELLE, datum: TAG, beginn: `${TAG}T22:00:00.000Z`, baustelle: ORT,
  artikel: GERAET, artikelId: "inv-gsmr", person: SAKRA,
  eigentum: "josan", firma: null,
  gemeldetAm: `${TAG}T21:35:00.000Z`, gemeldetVon: SAKRA,
  id: "m-1", schluessel: null, zurueckgezogen: false,
});

const mitSchluessel = (m) => ({ ...m, schluessel: nichtErhaltenSchluessel(m) });

// ============================================================
//  ÉTAGE 1 — UNITÉ.
// ============================================================
describe("S4 · unité — le manque signalé, son identité et sa clôture", () => {
  it("deux équipements de la même vacation font DEUX clés, pas une", () => {
    const a = nichtErhaltenSchluessel(meldung());
    const b = nichtErhaltenSchluessel({ ...meldung(), artikel: "Handlampe", artikelId: "inv-lampe" });
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    expect(a).not.toBe(b);
    // …et deux clics sur le MÊME équipement rendent la MÊME clé.
    expect(nichtErhaltenSchluessel(meldung())).toBe(a);
  });

  it("l'Einsatz n'a pas de sid : la cellule porte l'identité, jamais la position seule", () => {
    // MESURE (woche.js, F1) : l'Einsatz ne porte PAS de `sid`. La clé retombe
    // donc sur `weekTag|block|tag`, qui est une identité et non un index.
    const ohneSid = nichtErhaltenSchluessel(meldung());
    expect(ohneSid.startsWith("2026-W41|0|3#")).toBe(true);
    // Avec une sid, c'est elle qui fait foi.
    expect(nichtErhaltenSchluessel({ ...meldung(), sid: "S-42" })).toBe("S-42#inv-gsmr");
  });

  it("la porte refuse sans équipement, sans personne et sans lieu — chacun avec SON motif", () => {
    expect(nichtErhaltenFehler({ ...meldung(), artikel: "", artikelId: "" }))
      .toBe(NICHT_ERHALTEN_FEHLER.OHNE_ARTIKEL);
    expect(nichtErhaltenFehler({ ...meldung(), person: "" }))
      .toBe(NICHT_ERHALTEN_FEHLER.OHNE_PERSON);
    expect(nichtErhaltenFehler({ artikel: GERAET, person: SAKRA }))
      .toBe(NICHT_ERHALTEN_FEHLER.OHNE_SCHICHT);
    expect(nichtErhaltenFehler(meldung())).toBeNull();
  });

  it("`null` n'est pas `[]` : un magasin non lu ne dit PAS « plus rien ne manque »", () => {
    expect(offeneMeldungen(null, [])).toBeNull();
    expect(offeneMeldungen([], null)).toBeNull();
    expect(offeneMeldungen([], [])).toEqual([]);
    expect(materialNichtErhaltenQuelle(null, [])).toBeNull();
    expect(materialNichtErhaltenQuelle([], [])).toEqual([]);
  });

  it("la clôture est la REMISE enregistrée APRÈS le signalement, jamais celle d'avant", () => {
    const m = mitSchluessel(meldung());
    const vorher = { typ: "ausgabe", artikelId: "inv-gsmr", empfaenger: SAKRA,
      baustelle: ORT, menge: 1, ts: `${TAG}T06:00:00.000Z` };
    const nachher = { ...vorher, ts: `${TAG}T21:50:00.000Z` };
    expect(uebergabeFuer(m, [vorher])).toBeNull();
    expect(meldungStand(m, [vorher])).toBe(NICHT_ERHALTEN_STAND.OFFEN);
    expect(uebergabeFuer(m, [nachher])).toBe(nachher);
    expect(meldungStand(m, [nachher])).toBe(NICHT_ERHALTEN_STAND.ERLEDIGT);
    // Une remise à QUELQU'UN D'AUTRE ne ferme rien.
    expect(uebergabeFuer(m, [{ ...nachher, empfaenger: "Theo Muster" }])).toBeNull();
    // Une remise SUR UN AUTRE CHANTIER non plus.
    expect(uebergabeFuer(m, [{ ...nachher, baustelle: "Beispielstadt" }])).toBeNull();
  });

  it("la propriété se lit dans le Zusatz, et « pas lu » n'est pas « unbekannt »", () => {
    expect(materialEigentum(null)).toBeNull();
    expect(materialEigentum({})).toBeNull();
    expect(materialEigentum({ eigentum: { material: "fremd", firma: "Muster-Bau GmbH" } }))
      .toEqual({ wert: "fremd", firma: "Muster-Bau GmbH" });
    // Un mot inconnu ne devient PAS « josan ».
    expect(materialEigentum({ eigentum: { material: "irgendwas" } }).wert).toBe("unbekannt");
  });
});

describe("S4 · unité — la file unique reçoit le manque sans ouvrir de seizième règle", () => {
  const welt = (quelle) => weltFuerKoordination({
    jetzt: `${TAG}T21:40:00.000Z`, nichtErhaltenGemeldet: quelle });

  const faktenDerRegel = (w) => entscheidungen(w)
    .filter((e) => e.regel === "material_nicht_bereit");

  it("la source est CONNUE de la file : aucune clé que personne ne lit", () => {
    expect(unbekannteQuellen(welt([]))).toEqual([]);
  });

  it("un signalement ouvre UNE entrée qui porte la Schicht, le lieu, l'équipement et la personne", () => {
    const quelle = materialNichtErhaltenQuelle([mitSchluessel(meldung())], []);
    const [e] = faktenDerRegel(welt(quelle));
    expect(e).toBeTruthy();
    expect(e.besitzer).toBe("material");
    expect(e.ziel).toBe("material");
    expect(e.objekte).toEqual([GERAET]);
    expect(e.baustelle).toBe(ORT);
    expect(e.tag).toBe(TAG);
    expect(e.person).toBe(SAKRA);
    expect(e.nichtGemessen).toBe(false);
  });

  it("deux équipements manquants font DEUX entrées, et pas une tâche pour deux manques", () => {
    const quelle = materialNichtErhaltenQuelle([
      mitSchluessel(meldung()),
      mitSchluessel({ ...meldung(), id: "m-2", artikel: "Handlampe", artikelId: "inv-lampe" }),
    ], []);
    const fakten = faktenDerRegel(welt(quelle));
    expect(fakten).toHaveLength(2);
    expect(new Set(fakten.map((e) => e.id)).size).toBe(2);
  });

  it("la Fremdfirma change LA PHRASE, jamais l'identifiant du fait", () => {
    const basis = mitSchluessel(meldung());
    const fremd = mitSchluessel({ ...meldung(), eigentum: "fremd", firma: "Muster-Bau GmbH" });
    const [eJosan] = faktenDerRegel(welt(materialNichtErhaltenQuelle([basis], [])));
    const [eFremd] = faktenDerRegel(welt(materialNichtErhaltenQuelle([fremd], [])));
    expect(eFremd.id).toBe(eJosan.id);
    expect(eJosan.text).toBe("Material nicht bereit");
    expect(eFremd.text).toContain("Fremdfirma");
    expect(eFremd.ursache).toContain("Fremdfirma");
  });

  it("« lu et pas renseigné » et « pas lu » sont deux phrases distinctes", () => {
    const unbekannt = mitSchluessel({ ...meldung(), eigentum: "unbekannt" });
    const ungelesen = mitSchluessel({ ...meldung(), eigentum: null });
    const [a] = faktenDerRegel(welt(materialNichtErhaltenQuelle([unbekannt], [])));
    const [b] = faktenDerRegel(welt(materialNichtErhaltenQuelle([ungelesen], [])));
    expect(a.text).not.toBe(b.text);
    expect(a.stand).toBe("unbekannt");
    expect(b.stand).toBe("eigentum_ungemessen");
  });

  it("source muette : « nicht gemessen », et surtout pas zéro", () => {
    const [e] = faktenDerRegel(weltFuerKoordination({ jetzt: `${TAG}T21:40:00.000Z` }));
    expect(e.nichtGemessen).toBe(true);
    expect(e.text).toContain(NICHT_GEMESSEN);
    expect(e.anzahl).toBeNull();
  });

  it("une entrée, une tâche : deux clics rendent la même clé d'appel", () => {
    const quelle = materialNichtErhaltenQuelle([mitSchluessel(meldung())], []);
    const [e] = faktenDerRegel(welt(quelle));
    const a1 = uebernahmeAufgabe(e, "Theo Muster");
    const a2 = uebernahmeAufgabe(e, "Theo Muster");
    expect(a1.clientRequestId).toBe(e.id);
    expect(a2.clientRequestId).toBe(a1.clientRequestId);
    expect(a1.besitzerRolle).toBe("material");
  });

  it("la remise enregistrée retire le fait de la file — dans les deux compas", () => {
    const m = mitSchluessel(meldung());
    const uebergabe = { typ: "ausgabe", artikelId: "inv-gsmr", empfaenger: SAKRA,
      baustelle: ORT, menge: 1, ts: `${TAG}T21:50:00.000Z` };
    const vorher = materialNichtErhaltenQuelle([m], []);
    const nachher = materialNichtErhaltenQuelle([m], [uebergabe]);
    expect(vorher).toHaveLength(1);
    expect(nachher).toEqual([]);
    // Le compas de la Materialverwaltung ET celui de la Sakra lisent la même
    // file : le fait disparaît des deux en même temps, parce qu'il n'y en a
    // qu'un.
    expect(entscheidungenFuer("material", welt(nachher))
      .filter((e) => e.regel === "material_nicht_bereit" && !e.nichtGemessen)).toEqual([]);
    expect(mappeKopf(welt(nachher), {
      schicht: { baustelle: ORT, tag: TAG }, person: SAKRA,
    }).punkte.filter((p) => p.regel === "material_nicht_bereit")).toEqual([]);
  });
});

describe("S4 · unité — le Kompass du §9", () => {
  const welt = () => weltFuerKoordination({
    jetzt: `${TAG}T21:40:00.000Z`,
    nichtErhaltenGemeldet: materialNichtErhaltenQuelle([mitSchluessel(meldung())], []),
  });

  it("chaque règle de la maison déclare sa condition de clôture", () => {
    const ohne = ENTSCHEIDUNG_REGELN.map((r) => r.regel)
      .filter((code) => !ABSCHLUSS_BEDINGUNG[code]);
    expect(ohne).toEqual([]);
  });

  it("la table des conditions ne nomme aucune règle qui n'existe pas", () => {
    const bekannt = new Set(ENTSCHEIDUNG_REGELN.map((r) => r.regel));
    expect(Object.keys(ABSCHLUSS_BEDINGUNG).filter((k) => !bekannt.has(k))).toEqual([]);
  });

  it("le point d'appui de chaque profil est un écran qu'il peut VRAIMENT ouvrir", () => {
    for (const [profil, view] of Object.entries(KOMPASS_HEIMAT)) {
      expect(Array.isArray(DISPO_ALLOW[profil]), profil).toBe(true);
      expect(DISPO_ALLOW[profil].includes(view), `${profil} → ${view}`).toBe(true);
    }
  });

  it("aucun ordre de priorité ne nomme une règle inconnue", () => {
    const bekannt = new Set(ENTSCHEIDUNG_REGELN.map((r) => r.regel));
    for (const [profil, liste] of Object.entries(KOMPASS_SCHWERPUNKT)) {
      expect(liste.filter((r) => !bekannt.has(r)), profil).toEqual([]);
    }
  });

  it("file non lue : `{gelesen:false}`, et pas une liste vide", () => {
    const k = kompassFuerProfil("material", null);
    expect(k.gelesen).toBe(false);
    expect(k.aufgaben).toEqual([]);
  });

  it("chaque tâche porte ses quatre champs, et son action mène à un écran réel", () => {
    const k = kompassFuerProfil("material", welt(), { jetzt: `${TAG}T21:40:00.000Z` });
    const a = k.aufgaben.find((x) => x.regel === "material_nicht_bereit");
    expect(a).toBeTruthy();
    expect(a.verantwortlich).toBe("material");
    expect(a.verantwortlichFehlt).toBe(false);
    expect(a.frist).toBeTruthy();
    expect(a.aktion.view).toBe("material");
    expect(a.aktion.anker).toBe("material-engpass-avant-einsatz");
    expect(a.abschluss).toBe(ABSCHLUSS_BEDINGUNG.material_nicht_bereit);
    expect(a.abschlussFehlt).toBe(false);
  });

  it("une absence d'échéance se COMPTE et se NOMME, elle ne laisse pas un vide", () => {
    // Une source qui ne rend qu'un compte ne nomme ni Schicht ni date : la
    // tâche n'a donc pas d'échéance, et le §9 veut que cela se voie.
    const w = weltFuerKoordination({ jetzt: `${TAG}T21:40:00.000Z`, materialNichtBereit: 3 });
    const k = kompassFuerProfil("material", w, { jetzt: `${TAG}T21:40:00.000Z` });
    const a = k.aufgaben.find((x) => x.regel === "material_nicht_bereit");
    expect(a.fristFehlt).toBe(true);
    expect(k.ohneFrist).toBeGreaterThan(0);
    expect(OHNE_FRIST).toBeTruthy();
    expect(OHNE_VERANTWORTLICHEN).toBeTruthy();
  });

  it("les reports non lus se disent : `aufschuebeGelesen` est faux, jamais une liste à jour", () => {
    const k = kompassFuerProfil("material", welt(), { jetzt: `${TAG}T21:40:00.000Z` });
    expect(k.aufschuebeGelesen).toBe(false);
    expect(aufschubFuer({ id: "x" }, null, "")).toBeNull();
  });
});

describe("S4 · unité — le report revient, le refus n'efface rien", () => {
  const w = () => weltFuerKoordination({
    jetzt: `${TAG}T21:40:00.000Z`,
    nichtErhaltenGemeldet: materialNichtErhaltenQuelle([mitSchluessel(meldung())], []),
  });
  const idDesFakts = () => kompassFuerProfil("material", w(), { jetzt: `${TAG}T21:40:00.000Z` })
    .aufgaben.find((x) => x.regel === "material_nicht_bereit").id;

  it("un report range la tâche à part jusqu'à SA date, et elle revient à la date convenue", () => {
    const id = idDesFakts();
    const auf = [{ id, art: AUFSCHUB_ART.VERTAGT, bis: "2026-10-09", grund: "Lager öffnet erst morgen",
      wer: "Theo Muster", zeit: `${TAG}T21:36:00.000Z` }];
    const vor = kompassFuerProfil("material", w(), { jetzt: "2026-10-08T22:00:00.000Z", aufschuebe: auf });
    expect(vor.aufgaben.some((a) => a.id === id)).toBe(false);
    expect(vor.vertagt.some((a) => a.id === id)).toBe(true);
    const nach = kompassFuerProfil("material", w(), { jetzt: "2026-10-09T06:00:00.000Z", aufschuebe: auf });
    expect(nach.aufgaben.some((a) => a.id === id)).toBe(true);
  });

  it("un report tombe AVANT sa date quand un fait pertinent a changé", () => {
    const kompass = kompassFuerProfil("material", w(), { jetzt: `${TAG}T21:40:00.000Z` });
    const fakt = kompass.aufgaben.find((x) => x.regel === "material_nicht_bereit");
    const id = fakt.id;
    const auf = [{ id, art: AUFSCHUB_ART.VERTAGT, bis: "2026-10-20", grund: "Lager öffnet erst morgen",
      wer: "Theo Muster", zeit: `${TAG}T21:36:00.000Z`, abdruck: faktAbdruck(fakt) }];
    // Tant que rien ne bouge, la tâche reste rangée.
    expect(kompassFuerProfil("material", w(), { jetzt: "2026-10-09T06:00:00.000Z", aufschuebe: auf })
      .vertagt.some((a) => a.id === id)).toBe(true);
    // La propriété de l'équipement change : ce n'est plus la même situation.
    const welt2 = weltFuerKoordination({
      jetzt: `${TAG}T21:40:00.000Z`,
      nichtErhaltenGemeldet: materialNichtErhaltenQuelle(
        [mitSchluessel({ ...meldung(), eigentum: "fremd", firma: "Muster-Bau GmbH" })], []),
    });
    expect(kompassFuerProfil("material", welt2, { jetzt: "2026-10-09T06:00:00.000Z", aufschuebe: auf })
      .aufgaben.some((a) => a.id === id)).toBe(true);
  });

  it("un refus répété n'efface pas l'obligation : la tâche reste, et les refus se comptent", () => {
    const id = idDesFakts();
    const auf = [
      { id, art: AUFSCHUB_ART.ABGELEHNT, grund: "Nicht unsere Bereitstellung", wer: "Theo Muster", zeit: "2026-10-08T21:36:00.000Z" },
      { id, art: AUFSCHUB_ART.ABGELEHNT, grund: "Weiterhin nicht unsere Bereitstellung", wer: "Theo Muster", zeit: "2026-10-09T07:00:00.000Z" },
    ];
    const k = kompassFuerProfil("material", w(), { jetzt: "2026-10-09T08:00:00.000Z", aufschuebe: auf });
    const a = k.aufgaben.find((x) => x.id === id);
    expect(a).toBeTruthy();
    expect(a.aufschub.ablehnungen).toHaveLength(2);
    expect(a.aufschub.abgelehnt.grund).toContain("Weiterhin");
  });

  it("un report sans motif ou sans date n'est pas un report", () => {
    const id = "material_nicht_bereit:x";
    expect(aufschubFuer({ id }, [{ id, art: "vertagt", bis: "2026-10-09" }], "").vertagt).toBeNull();
    expect(aufschubFuer({ id }, [{ id, art: "vertagt", grund: "später" }], "").vertagt).toBeNull();
    // …et une ligne retirée ne compte plus.
    expect(aufschubFuer({ id }, [{ id, art: "vertagt", bis: "2026-10-09", grund: "später",
      zurueckgezogen: true }], "").vertagt).toBeNull();
  });
});

describe("S4 · unité — l'en-tête de la Sakra-Mappe (§5)", () => {
  const punkte = (extra = {}) => weltFuerKoordination({
    jetzt: `${TAG}T21:40:00.000Z`,
    nichtErhaltenGemeldet: materialNichtErhaltenQuelle([mitSchluessel(meldung())], []),
    einweisungFehlt: [{ name: ORT, baustelle: ORT, tag: TAG, person: SAKRA }],
    ...extra,
  });

  it("file non lue : « nicht gemessen », jamais « aucun point »", () => {
    const k = mappeKopf(null, { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA });
    expect(k.gelesen).toBe(false);
    expect(k.punkte).toEqual([]);
  });

  it("deux points restent ouverts avant la vacation, et ce sont les siens", () => {
    const k = mappeKopf(punkte(), { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA });
    expect(k.gelesen).toBe(true);
    expect(k.anzahl).toBe(2);
    expect(k.punkte.map((p) => p.regel).sort())
      .toEqual(["einweisung_fehlt", "material_nicht_bereit"]);
    // Chaque point porte sa condition de clôture : l'homme sur la voie sait à
    // quoi il reconnaîtra que c'est fini.
    for (const p of k.punkte) expect(p.abschluss).toBeTruthy();
  });

  it("un fait d'un COLLÈGUE n'entre pas dans sa Mappe", () => {
    const k = mappeKopf(punkte({
      einweisungFehlt: [{ name: ORT, baustelle: ORT, tag: TAG, person: "Theo Muster" }],
    }), { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA });
    expect(k.punkte.map((p) => p.regel)).toEqual(["material_nicht_bereit"]);
  });

  it("un fait d'un AUTRE CHANTIER n'entre pas non plus", () => {
    const k = mappeKopf(punkte(), { schicht: { baustelle: "Beispielstadt", tag: TAG }, person: SAKRA });
    expect(k.punkte).toEqual([]);
  });

  it("une règle de SA famille dont la source s'est tue se DIT", () => {
    const k = mappeKopf(weltFuerKoordination({ jetzt: `${TAG}T21:40:00.000Z` }),
      { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA });
    expect(k.gelesen).toBe(true);
    expect(k.punkte).toEqual([]);
    expect(k.stumm.length).toBe(KOMPASS_SAKRA_REGELN.length);
    for (const s of k.stumm) expect(s.text).toContain(NICHT_GEMESSEN);
  });

  it("les six règles de la liste fermée sont couvertes par les trois profils nommés", () => {
    const vus = new Set();
    const w = weltFuerKoordination({ jetzt: `${TAG}T21:40:00.000Z` });
    for (const p of KOMPASS_PROFILE_FUER_SAKRA)
      for (const e of entscheidungenFuer(p, w)) vus.add(e.regel);
    expect(KOMPASS_SAKRA_REGELN.filter((r) => !vus.has(r))).toEqual([]);
  });
});

describe("S4 · unité — le matériel attendu se lit par Kasten, pas par jour", () => {
  it("deux Schichten du même jour ne reçoivent pas la même liste", () => {
    const a = materialDerSchicht(["Handlampe"], [], null);
    const b = materialDerSchicht(["GSM-R-Gerät"], [], null);
    expect(a.posten.map((p) => p.name)).toEqual(["Handlampe"]);
    expect(b.posten.map((p) => p.name)).toEqual(["GSM-R-Gerät"]);
  });

  it("chaque poste est une ligne, chaîne ou objet, sous la MÊME forme", () => {
    const m = materialDerSchicht(["Handlampe",
      { name: "GSM-R-Gerät", artikelId: "inv-gsmr", menge: 1, einheit: "Stück" }], [], null);
    expect(m.posten).toHaveLength(2);
    expect(m.posten[0]).toEqual({ name: "Handlampe", artikelId: null, menge: null, einheit: null });
    expect(m.posten[1].artikelId).toBe("inv-gsmr");
  });

  it("rien de lu : la section se tait, elle ne dit pas « aucun matériel »", () => {
    expect(materialDerSchicht(null, null, null)).toEqual({ gemessen: false });
    const m = materialDerSchicht(null, [], null);
    expect(m.gemessen).toBe(true);
    expect(m.erwartet).toBeNull();
    expect(m.posten).toBeNull();
  });

  it("la propriété non lue reste `null` et ne devient pas « Josan »", () => {
    expect(materialDerSchicht([], [], null).eigentum).toBeNull();
    expect(materialDerSchicht([], [], { wert: "fremd", firma: "Muster-Bau GmbH" }).eigentum.label)
      .toBeTruthy();
  });
});

describe("S4 · unité — les cinq codes du journal et leurs langues", () => {
  const CODES = ["material_nicht_erhalten_gemeldet", "material_nicht_erhalten_zurueckgezogen",
    "entscheidung_vertagt", "entscheidung_abgelehnt", "entscheidung_aufschub_zurueckgenommen"];

  it("chaque code neuf a son libellé allemand lisible (K-1676)", () => {
    for (const c of CODES) expect(AKTION_LABEL[c], c).toBeTruthy();
  });

  it("chaque libellé neuf a ses cinq autres langues", () => {
    const roh = readFileSync(new URL("../../i18n.auto.js", import.meta.url), "utf8");
    const saetze = [
      ...CODES.map((c) => AKTION_LABEL[c]),
      "Material nicht erhalten", "Nicht erhalten",
      "Noch offen vor der Schicht", "Vor dieser Schicht ist nichts mehr offen.",
      "Material der Maßnahme", "Kompass", "Verantwortlich", "Abgeschlossen, wenn",
      "Vertagen", "Mit Grund ablehnen", "Vertagt", "Vertagt bis",
      "Abgelehnt — die Pflicht bleibt bestehen",
      "Entscheidungs-Warteschlange", "Vertagungen und Ablehnungen",
      "Die Warteschlange wurde gelesen: für diese Rolle steht nichts offen.",
      ABSCHLUSS_BEDINGUNG.material_nicht_bereit,
    ];
    // Le fichier des langues porte les chaînes ÉCHAPPÉES (`ü`) ou
    // littérales selon leur âge : on cherche les deux formes, et on nomme
    // celles qui manquent au lieu de rendre un simple faux.
    const echappe = (s) => s.replace(/[^\x20-\x7E]/g, (c) =>
      "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
    const fehlen = saetze.filter((s) => {
      const a = roh.split(JSON.stringify(s)).length - 1;
      const b = roh.split(`"${echappe(s)}"`).length - 1;
      return (a + b) < 5;
    });
    expect(fehlen).toEqual([]);
  });
});

// ============================================================
//  ÉTAGE 2 — CHAÎNE : les vraies portes, le vrai magasin.
// ============================================================
describe("S4 · chaîne — la porte du Material et celles du report", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    setVerlaufAkteur({ name: SAKRA, drole: "mitarbeiter" });
  });

  const melden = (extra = {}) => materialRepository.nichtErhaltenMelden({
    ...ZELLE, datum: TAG, beginn: `${TAG}T22:00:00.000Z`, baustelle: ORT,
    artikel: GERAET, artikelId: "inv-gsmr", menge: 1, person: SAKRA,
    eigentum: "josan", firma: null, wer: SAKRA, ...extra,
  });

  it("le geste écrit un manque, pas un mouvement — rien n'est sorti du Lager", async () => {
    const m = await melden();
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.nichtErhalten).toHaveLength(1);
    expect(S.bewegungen || []).toHaveLength(0);
    expect(m.person).toBe(SAKRA);
    expect(m.baustelle).toBe(ORT);
    expect(m.artikel).toBe(GERAET);
  });

  it("le second clic trouve la tâche déjà posée : une seule, jamais deux (D1)", async () => {
    const a = await melden();
    const b = await melden();
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.nichtErhalten).toHaveLength(1);
    expect(b.wiederholt).toBe(true);
    expect(b.schluessel).toBe(a.schluessel);
  });

  it("deux équipements du même soir font DEUX manques", async () => {
    await melden();
    await melden({ artikel: "Handlampe", artikelId: "inv-lampe" });
    const S = await sGet(MATERIAL_KEY, null);
    expect(S.nichtErhalten).toHaveLength(2);
  });

  it("le geste laisse sa ligne au Verlauf et sonne chez la Materialverwaltung", async () => {
    await melden();
    const liste = await verlaufListe("material");
    expect(liste.some((x) => x && x.aktion === "material_nicht_erhalten_gemeldet")).toBe(true);
    // LA CLOCHE PART SANS QU'ON L'ATTENDE (« un refus ne doit pas se faire
    // attendre pour être refusé ») : on laisse passer un tour de boucle avant
    // de la lire, plutôt que de rendre la porte bloquante pour un banc.
    await new Promise((r) => setTimeout(r, 0));
    const alle = await notificationsRepository.list({ art: "dispo", drole: "material" });
    expect(alle.some((x) => x && x.typ === "material_nicht_erhalten")).toBe(true);
  });

  it("la file produit le fait, puis la remise enregistrée le ferme — sans un clic", async () => {
    await melden();
    let S = await sGet(MATERIAL_KEY, null);
    let quelle = materialNichtErhaltenQuelle(S.nichtErhalten, S.bewegungen);
    expect(quelle).toHaveLength(1);
    let w = weltFuerKoordination({ jetzt: `${TAG}T21:45:00.000Z`, nichtErhaltenGemeldet: quelle });
    expect(entscheidungenFuer("material", w)
      .filter((e) => e.regel === "material_nicht_bereit" && !e.nichtGemessen)).toHaveLength(1);

    // LA REMISE. Elle passe par la porte du module, comme n'importe quelle
    // sortie : le manque ne se ferme pas par un bouton « erledigt ».
    setVerlaufAkteur({ name: "Theo Muster", drole: "material" });
    await materialRepository.inventarSpeichern({ rolle: "material", id: "inv-gsmr", name: GERAET,
      kategorie: "signalmittel", einheit: "Stück", bestand: 4, mindest: 1, preis: 100 });
    await materialRepository.bewegungBuchen({ artikelId: "inv-gsmr", typ: "ausgabe",
      menge: 1, baustelle: ORT, wer: "Theo Muster", empfaenger: SAKRA });

    S = await sGet(MATERIAL_KEY, null);
    quelle = materialNichtErhaltenQuelle(S.nichtErhalten, S.bewegungen);
    expect(quelle).toEqual([]);
    w = weltFuerKoordination({ jetzt: `${TAG}T22:30:00.000Z`, nichtErhaltenGemeldet: quelle });
    expect(entscheidungenFuer("material", w)
      .filter((e) => e.regel === "material_nicht_bereit" && !e.nichtGemessen)).toEqual([]);
    // …et la Sakra voit la mise à jour dans sa Mappe, par la MÊME file.
    expect(mappeKopf(w, { schicht: { baustelle: ORT, tag: TAG }, person: SAKRA })
      .punkte.filter((p) => p.regel === "material_nicht_bereit")).toEqual([]);
  });

  it("le chemin de retour exige son motif, et un second retrait n'écrit rien", async () => {
    const m = await melden();
    await expect(materialRepository.nichtErhaltenZuruecknehmen(m.id, "   ", SAKRA))
      .rejects.toThrow(NICHT_ERHALTEN_FEHLER.OHNE_GRUND);
    const a = await materialRepository.nichtErhaltenZuruecknehmen(m.id, "Gerät war im Fahrzeug", SAKRA);
    expect(a.zurueckgezogen).toBe(true);
    const b = await materialRepository.nichtErhaltenZuruecknehmen(m.id, "nochmal", SAKRA);
    expect(b.zurueckGrund).toBe("Gerät war im Fahrzeug");
    const S = await sGet(MATERIAL_KEY, null);
    expect(materialNichtErhaltenQuelle(S.nichtErhalten, S.bewegungen)).toEqual([]);
  });

  it("le report et le refus s'écrivent, se relisent, et le refus NE FERME RIEN", async () => {
    setVerlaufAkteur({ name: "Theo Muster", drole: "material" });
    const id = "material_nicht_bereit:2026-W41|0|3#inv-gsmr";
    await expect(koordinationRepository.entscheidungVertagen({ id, bis: "", grund: "x" }))
      .rejects.toThrow();
    await expect(koordinationRepository.entscheidungVertagen({ id, bis: "2026-10-09", grund: "" }))
      .rejects.toThrow();
    await koordinationRepository.entscheidungVertagen({ id, bis: "2026-10-09",
      grund: "Lager öffnet erst morgen", besitzer: "material", regel: "material_nicht_bereit" });
    await koordinationRepository.entscheidungAblehnen({ id, grund: "Nicht unsere Bereitstellung",
      besitzer: "material", regel: "material_nicht_bereit" });
    const ueb = await koordinationRepository.uebersicht({ drole: "material" });
    expect(ueb.entscheidungAufschuebe).toHaveLength(2);
    // AUCUN des deux n'entre au registre des décisions qui FERMENT.
    expect(ueb.entscheidungen).toEqual([]);
  });

  it("le retrait d'un report exige son motif et laisse la ligne lisible", async () => {
    setVerlaufAkteur({ name: "Theo Muster", drole: "material" });
    const id = "material_nicht_bereit:x";
    const v = await koordinationRepository.entscheidungVertagen({ id, bis: "2026-10-09",
      grund: "Lager öffnet erst morgen", besitzer: "material" });
    await expect(koordinationRepository.entscheidungAufschubZuruecknehmen({ lfd: v.lfd, grund: "" }))
      .rejects.toThrow();
    const zurueck = await koordinationRepository.entscheidungAufschubZuruecknehmen({
      lfd: v.lfd, grund: "falscher Vorgang" });
    expect(zurueck.zurueckgezogen).toBe(true);
    expect(zurueck.grund).toBe("Lager öffnet erst morgen");
    const ueb = await koordinationRepository.uebersicht({ drole: "material" });
    expect(ueb.entscheidungAufschuebe).toHaveLength(1);
    // La ligne retirée n'a plus d'effet sur le Kompass.
    expect(aufschubFuer({ id }, ueb.entscheidungAufschuebe, "2026-10-08").vertagt).toBeNull();
  });
});
