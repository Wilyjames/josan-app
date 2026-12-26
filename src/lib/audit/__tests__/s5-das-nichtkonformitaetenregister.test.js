// ============================================================
//  S5 · 01.10.2026 — LE REGISTRE DES NICHTKONFORMITÄTEN (R13).
//  (Concept DB, réforme R13, phase G, déclaration due le 13.10.2026 ;
//  Wortlaut 268 et 274.)
//
//  CE QUE CE BANC TIENT, et c'est le point que la lettre de la DB regarde :
//  UNE CORRECTION DÉCLARÉE N'EST PAS UNE EFFICACITÉ VÉRIFIÉE. Le concept le
//  dit dans sa liste des risques : « un registre des non-conformités qui
//  reste une liste sans analyse des causes ni efficacité ne vaut rien ». Le
//  banc attaque donc la clôture par tous les côtés : sans mesure, sans
//  correction déclarée, sans vérification, et avec une vérification qui
//  conclut NON.
//
//  DEUX ÉTAGES.
//    UNITÉ  — le statut dérivé (il se lit, il ne se pose pas), les étapes
//             manquantes, la lecture que l'Audit-Probe fait du registre.
//    CHAÎNE — un vrai magasin, les six étapes dans l'ordre, les refus nommés,
//             le Verlauf, les cloches, puis le registre relu par l'Audit-Probe
//             jusqu'à la ligne « Baustellenkontrolle » de l'examen.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : l'écran du registre et ses six langues
//  se mesurent ailleurs.
//
//  DONNÉES INVENTÉES : « A-MUSTER-42 », « Musterstadt », « Theo Muster »,
//  « Gerda Muster ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { STATE_KEYS } from "../../backup.js";
import { SCHREIB_BEREICHE, ALLE_PROFILE, istProfil, DISPO_ALLOW } from "../../roles.js";
import { AKTION_LABEL } from "../../../modules/verlauf/aktionen.js";
import {
  nichtkonformitaetenRepository as REG, NK_KEY, NK_HERKUNFT, NK_REFUS,
  nkStatus, nkFehlendeSchritte, nkFuerProbe, NK_MELDEN_AN, NK_ZIEL_VIEW, nkOffeneSchritte,
} from "../nichtkonformitaeten.js";
import { readFileSync } from "node:fs";
import { ENTSCHEIDUNG_REGELN } from "../../entscheidungen.js";
import { unbekannteQuellen } from "../../../modules/koordination/sichten.js";
import { auditProbe } from "../probe.js";

const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;

const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });

async function erfassen(extra = {}) {
  return REG.erfassen({
    herkunft: "kontrolle", herkunftRef: "KON-1", ziel: ZIEL,
    titel: "GSM-R-Gerät fehlte bei der Kontrolle", beschreibung: "Drei vorgesehen, zwei vorhanden.",
    jetzt: T(1), ...extra,
  });
}

// AUD-D15-002 (04.11.2026) : la clôture attend les étapes R13 (Bewertung, Sofortmaßnahme, cinq Warum) —
// les dossiers que ce banc mène à la clôture les portent ; ce qu'il mesure (réouverture, refus) ne change pas.
async function sechsSchritte(id, jetzt) {
  await REG.bewerten({ id, schwere: "gering", wesentlich: false, jetzt });
  await REG.sofortmassnahme({ id, text: "Sofort gesichert", jetzt });
  await REG.ursacheFesthalten({ id, warum: ["W1", "W2", "W3", "W4", "W5"], ergebnis: "Ursache", jetzt });
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  sitzung("Gerda Muster", "chefin");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

const log = async (aktion) => (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion);

// ============================================================
describe("UNITÉ · le statut se lit, il ne se pose pas", () => {
  it("les six étapes donnent six statuts, dans l'ordre de la lettre", () => {
    const base = { id: "NK-1", erfasstAm: T(1), massnahmen: [] };
    expect(nkStatus(base)).toBe("erfasst");
    expect(nkStatus({ ...base, bewertung: { schwere: "hoch" } })).toBe("bewertet");
    expect(nkStatus({ ...base, massnahmen: [{ id: "M1" }] })).toBe("massnahmen");
    expect(nkStatus({ ...base, massnahmen: [{ id: "M1", gemeldetAm: T(2) }] })).toBe("korrektur_gemeldet");
    expect(nkStatus({ ...base, wirksamkeit: { wirksam: true } })).toBe("wirksamkeit_geprueft");
    expect(nkStatus({ ...base, wirksamkeit: { wirksam: false } })).toBe("wirksamkeit_fehlgeschlagen");
    expect(nkStatus({ ...base, wirksamkeit: { wirksam: true }, abschluss: { am: T(3) } })).toBe("geschlossen");
  });

  it("les étapes manquantes sont nommées, et une analyse de moins de cinq « Warum » se déclare incomplète", () => {
    expect(nkFehlendeSchritte({ massnahmen: [] }))
      .toEqual(["bewertung", "sofortmassnahme", "ursache", "massnahmen", "wirksamkeit", "abschluss"]);
    const avecTrois = nkFehlendeSchritte({ massnahmen: [{ id: "M1" }], ursache: { warum: ["a", "b", "c"] } });
    expect(avecTrois).toContain("ursache_unvollstaendig");
    expect(avecTrois).toContain("korrektur");
    const avecCinq = nkFehlendeSchritte({ massnahmen: [{ id: "M1" }], ursache: { warum: ["a", "b", "c", "d", "e"] } });
    expect(avecCinq).not.toContain("ursache_unvollstaendig");
  });

  it("l'Audit-Probe ne lit que trois choses, et elle ne les confond pas", () => {
    const alle = [
      { id: "NK-1", erfasstAm: T(1), ziel: ZIEL, massnahmen: [{ id: "M1", gemeldetAm: T(2) }], wirksamkeit: null },
      { id: "NK-2", erfasstAm: T(1), ziel: ZIEL, massnahmen: [{ id: "M1", gemeldetAm: T(2) }], wirksamkeit: { wirksam: true } },
      { id: "NK-3", erfasstAm: T(1), ziel: ZIEL, massnahmen: [{ id: "M1", gemeldetAm: T(2) }], wirksamkeit: { wirksam: false } },
      { id: "NK-4", erfasstAm: T(1), ziel: { art: "akte", id: "AUTRE" }, massnahmen: [] },
    ];
    const vu = nkFuerProbe(alle, { ziel: ZIEL });
    expect(vu.map((x) => x.id), "l'autre chantier n'entre pas").toEqual(["NK-1", "NK-2", "NK-3"]);
    expect(vu[0]).toMatchObject({ korrekturGemeldet: true, wirksamkeitGeprueft: false });
    expect(vu[1]).toMatchObject({ korrekturGemeldet: true, wirksamkeitGeprueft: true });
    expect(vu[2], "vérifiée NON efficace n'est pas vérifiée efficace")
      .toMatchObject({ korrekturGemeldet: true, wirksamkeitGeprueft: false });
  });

  it("le magasin est dans la sauvegarde ET dans la portée de la sortie d'usine", () => {
    expect(STATE_KEYS).toContain(NK_KEY);
  });

  it("le domaine existe dans la matrice, réglable par la Geschäftsführung", () => {
    expect(SCHREIB_BEREICHE.nichtkonformitaet).toBeTruthy();
    // 01.10.2026 · DECISIONS Q13 ET Q14, deleguees par Proprietaire. L objet du
    // registre se partage en TROIS domaines, parce que trois actes n engagent
    // pas la meme chose : SIGNALER est ouvert a tous les profils, parce que la
    // lettre nomme le signalement d un collaborateur et la reclamation d un
    // client parmi ses sept origines ; EVALUER ET MESURER est au
    // Qualitaetsmanagement, sa matiere ; CLORE reste aux trois decideurs,
    // parce que clore est une DECISION et qu il ne donne pas d ordre.
    expect(SCHREIB_BEREICHE.nichtkonformitaet.standard)
      .toEqual(["master", "chefin", "teamleiter", "qm"]);
    expect(SCHREIB_BEREICHE.nichtkonformitaet_melden.standard, "signaler est a tous")
      .toEqual(ALLE_PROFILE);
    expect(SCHREIB_BEREICHE.nichtkonformitaet_abschluss.standard, "clore est une decision")
      .toEqual(["master", "chefin", "teamleiter"]);
  });

  // 01.10.2026 · QM2 — LA MATRICE ÉTAIT PROUVÉE, LA PORTE NE L'ÉTAIT PAS.
  //
  //  Le point d'au-dessus tient les TROIS listes de la matrice. Il ne disait
  //  rien de la garde du dépôt, et la garde, elle, nommait `nichtkonformitaet`
  //  pour les ONZE portes : deux droits sur trois n'étaient jamais lus. Le
  //  tort allait dans les deux sens — onze profils qui ont le droit de
  //  SIGNALER étaient refusés, et le Qualitätsmanagement, qui ne doit PAS
  //  clore, pouvait clore.
  //
  //  Il était inerte parce qu'aucun écran n'appelait ces portes. Il cesse de
  //  l'être au moment où l'écran du registre les branche. Ces quatre cas le
  //  JOUENT contre le vrai dépôt, au lieu de relire la table.
  it("⑦ la porte de la SAISIE lit le droit de signaler : un profil de plus que l'évaluation", async () => {
    sitzung("Heiner Muster", "kraftstoff");   // signale, n'évalue pas
    const r = await erfassen({ titel: "Tankkarte ohne Beleg" });
    expect(r.refus, r.refus && r.refus.text).toBeFalsy();
    expect(r.nichtkonformitaet.titel).toBe("Tankkarte ohne Beleg");
  });

  it("⑧ le même profil ne peut PAS évaluer : la porte suivante le refuse avec son motif", async () => {
    sitzung("Gerda Muster", "chefin");
    const { nichtkonformitaet: n } = await erfassen();
    sitzung("Heiner Muster", "kraftstoff");
    const r = await REG.bewerten({ id: n.id, schwere: "hoch", wesentlich: true, jetzt: T(2) });
    expect(r.refus, "un profil qui signale ne doit pas évaluer").toBeTruthy();
    expect(r.refus.code, "le refus de droit porte son propre code").toBe("keine_berechtigung");
    expect(r.refus.grund, "le refus doit nommer le domaine refusé")
      .toContain(SCHREIB_BEREICHE.nichtkonformitaet.label);
  });

  it("⑨ LA CHARNIÈRE : le Qualitätsmanagement évalue, et il ne CLÔT pas", async () => {
    sitzung("Gerda Muster", "chefin");
    const { nichtkonformitaet: n } = await erfassen();
    sitzung("Quirin Muster", "qm");
    // il évalue : c'est sa matière
    const b = await REG.bewerten({ id: n.id, schwere: "hoch", wesentlich: true, jetzt: T(2) });
    expect(b.refus, b.refus && b.refus.text).toBeFalsy();
    // il ne clôt pas : clore est une décision, et il ne donne pas d'ordre
    const s = await REG.schliessen({ id: n.id, text: "erledigt", jetzt: T(3) });
    expect(s.refus, "le Qualitätsmanagement ne doit pas pouvoir clore").toBeTruthy();
    expect(s.refus.code).toBe("keine_berechtigung");
    expect(s.refus.grund).toContain(SCHREIB_BEREICHE.nichtkonformitaet_abschluss.label);
    // et il ne rouvre pas non plus, par la même porte
    const w = await REG.wiedereroeffnen({ id: n.id, grund: "nochmal", jetzt: T(4) });
    expect(w.refus, "rouvrir est la même décision que clore").toBeTruthy();
  });

  it("⑩ TÉMOIN POSITIF — le refus de ⑨ vient du DROIT, pas de l'état du dossier", async () => {
    // Le même geste, par un profil qui a le droit de clore, est refusé pour
    // une tout autre raison : l'efficacité n'est pas vérifiée. Sans ce témoin,
    // ⑨ passerait aussi sur une porte cassée pour tout le monde.
    sitzung("Gerda Muster", "chefin");
    const { nichtkonformitaet: n } = await erfassen();
    const s = await REG.schliessen({ id: n.id, text: "erledigt", jetzt: T(3) });
    expect(s.refus.text).toBe(NK_REFUS.wirksamkeit_offen);
  });

  it("les dix gestes ont leur libellé au Verlauf (k1676)", () => {
    for (const k of ["erfasst", "bewertet", "sofortmassnahme", "ursache", "massnahme",
      "korrektur_gemeldet", "wirksam", "nicht_wirksam", "geschlossen", "wiedereroeffnet",
      "massnahme_zurueckgezogen"]) {
      expect(AKTION_LABEL["nichtkonformitaet_" + k], k).toBeTruthy();
    }
    expect(AKTION_LABEL.nichtkonformitaet_korrektur_gemeldet).toBe("Korrektur gemeldet");
    expect(AKTION_LABEL.nichtkonformitaet_wirksam).toBe("Wirksamkeit geprüft und bestätigt");
  });
});

// ============================================================
describe("CHAÎNE · la saisie, d'où qu'elle vienne", () => {
  it("une non-conformité entre avec sa source, son objet et son auteur ; le Verlauf et la cloche suivent", async () => {
    const r = await erfassen();
    expect(r.art).toBe("erfasst");
    expect(r.nichtkonformitaet.id).toMatch(/^NK-20261001-0001$/);
    expect(r.nichtkonformitaet.status).toBe("erfasst");
    expect(r.nichtkonformitaet.herkunft).toEqual({ art: "kontrolle", ref: "KON-1" });
    expect(r.nichtkonformitaet.erfasstVon).toBe("Gerda Muster");

    const eintraege = await log("nichtkonformitaet_erfasst");
    expect(eintraege).toHaveLength(1);
    expect(eintraege[0]).toMatchObject({ akteur: "Gerda Muster", ref: r.nichtkonformitaet.id });
    expect(eintraege[0].nachher, "une phrase, pas un objet").toBe("Baustellenkontrolle · GSM-R-Gerät fehlte bei der Kontrolle");

    const glocken = await notificationsRepository.meldungenVomTyp(["nichtkonformitaet"]);
    // 01.10.2026 · QM2 — le Qualitätsmanagement entre dans la liste, et celle
    // qui a saisi n'est toujours pas prévenue de son propre geste.
    expect(glocken.map((g) => g.an).sort(), "pas chez celle qui a saisi")
      .toEqual(["dispo:einsatzleiter", "dispo:qm", "dispo:teamleiter"]);
  });

  it("les sept origines de la lettre sont acceptées, et une huitième est refusée en nommant son motif", async () => {
    for (const h of Object.keys(NK_HERKUNFT)) {
      const r = await erfassen({ herkunft: h });
      expect(r.art, h).toBe("erfasst");
    }
    const nein = await erfassen({ herkunft: "bauchgefuehl" });
    expect(nein.refus.code).toBe("unbekannte_herkunft");
    expect(nein.refus.text).toBe(NK_REFUS.unbekannte_herkunft);
  });

  it("sans titre ou sans objet, rien n'entre, et le refus dit lequel des deux manque", async () => {
    expect((await erfassen({ titel: "  " })).refus.code).toBe("ohne_titel");
    expect((await erfassen({ ziel: null })).refus.code).toBe("ohne_ziel");
    expect(await sGet(NK_KEY, null), "aucune écriture sur un refus").toBeNull();
  });

  it("LE SECOND APPUI N'OUVRE PAS UN SECOND DOSSIER, et le refus nomme celui qui existe", async () => {
    // Mesuré par le balayage le 01.10 (D1) : entre la relecture du registre et
    // l'écriture, rien ne refusait. Deux dossiers pour un seul manquement
    // fausseraient le compte des non-conformités ouvertes, que la DB lira.
    const a = await erfassen();
    const b = await erfassen();
    expect(b.refus.code).toBe("schon_erfasst");
    expect(b.refus.id, "le refus dit QUEL dossier existe déjà").toBe(a.nichtkonformitaet.id);
    expect((await sGet(NK_KEY, [])).length, "rien n'a été écrit au second appui").toBe(1);
  });

  it("ce qui fait « le même fait » est étroit : l'origine, sa référence, l'objet et le titre", async () => {
    await erfassen();
    expect((await erfassen({ titel: "Ein anderer Mangel" })).art, "autre titre").toBe("erfasst");
    expect((await erfassen({ herkunftRef: "KON-2" })).art, "autre Kontrollbogen").toBe("erfasst");
    expect((await erfassen({ herkunft: "ereignis" })).art, "autre origine").toBe("erfasst");
    expect((await erfassen({ ziel: { art: "akte", id: "AKTE-2026-0099" } })).art, "autre objet").toBe("erfasst");
    expect((await sGet(NK_KEY, [])).length).toBe(5);
  });

  it("UNE RÉCIDIVE APRÈS CLÔTURE EST UN FAIT NEUF : elle s'ouvre", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await sechsSchritte(n.id, T(1));
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" });
    await REG.schliessen({ id: n.id, jetzt: T(5) });
    const encore = await erfassen();
    expect(encore.art, "le dossier clos ne bloque plus : le même manquement revenu est un fait neuf").toBe("erfasst");
    expect((await sGet(NK_KEY, [])).length).toBe(2);
  });

  it("deux saisies dans la même milliseconde ont deux identifiants : le rang tranche, pas l'horloge", async () => {
    const a = await erfassen({ titel: "Erste" });
    const b = await erfassen({ titel: "Zweite" });
    expect(a.nichtkonformitaet.id).not.toBe(b.nichtkonformitaet.id);
    expect(b.nichtkonformitaet.id).toBe("NK-20261001-0002");
  });
});

// ============================================================
describe("CHAÎNE · les six étapes, et la clôture qui se refuse", () => {
  it("l'évaluation exige la gravité ET l'avis « wesentlich » au sens de l'Auftraggeber", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    expect((await REG.bewerten({ id: n.id, schwere: "sehr_hoch", wesentlich: true })).refus.code).toBe("schwere_unbekannt");
    expect((await REG.bewerten({ id: n.id, schwere: "hoch" })).refus.code).toBe("ohne_wesentlich");
    const r = await REG.bewerten({ id: n.id, schwere: "hoch", wesentlich: true, begruendung: "Sicherungsrelevant", jetzt: T(2) });
    expect(r.art).toBe("bewertet");
    expect(r.nichtkonformitaet.status).toBe("bewertet");
    expect(r.nichtkonformitaet.bewertung).toMatchObject({ schwere: "hoch", wesentlich: true, von: "Gerda Muster" });
    expect((await log("nichtkonformitaet_bewertet"))[0].nachher).toBe("hoch · wesentlich");
  });

  it("une analyse des causes vide est refusée ; trois « Warum » entrent mais se déclarent incomplets", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    expect((await REG.ursacheFesthalten({ id: n.id, warum: ["  ", ""] })).refus.code).toBe("ohne_warum");
    const r = await REG.ursacheFesthalten({ id: n.id, warum: ["Gerät nicht geprüft", "Kein Prüfplan", "Niemand zuständig"], jetzt: T(2) });
    expect(r.nichtkonformitaet.ursache.vollstaendig).toBe(false);
    expect(r.nichtkonformitaet.fehlendeSchritte).toContain("ursache_unvollstaendig");
    expect((await log("nichtkonformitaet_ursache"))[0].nachher).toBe("3 Warum (unvollständig)");
  });

  it("une mesure sans responsable ou sans délai n'entre pas : elle ne se suivrait pas", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    expect((await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", frist: "2026-10-10" })).refus.code)
      .toBe("ohne_verantwortlich");
    expect((await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster" })).refus.code)
      .toBe("ohne_frist");
    expect((await REG.massnahmeHinzufuegen({ id: n.id, art: "wunsch", text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" })).refus.code)
      .toBe("unbekannte_art");
  });

  it("LA CLÔTURE SE REFUSE QUATRE FOIS, et chaque refus dit pourquoi", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await sechsSchritte(n.id, T(1));
    // ① sans aucune mesure
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("wirksamkeit_offen");
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).refus.code).toBe("ohne_massnahme");
    // ② une mesure, mais rien n'est déclaré fait
    const m = await REG.massnahmeHinzufuegen({
      id: n.id, art: "korrektur", text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2),
    });
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).refus.code)
      .toBe("keine_korrektur_gemeldet");
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("wirksamkeit_offen");
    // ③ correction déclarée : cela ne ferme toujours RIEN
    const gemeldet = await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, text: "Neues Gerät geliefert", jetzt: T(3) });
    expect(gemeldet.nichtkonformitaet.status).toBe("korrektur_gemeldet");
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("wirksamkeit_offen");
    expect((await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id })).refus.code).toBe("schon_gemeldet");
    // ④ efficacité vérifiée NON efficace : le dossier reste ouvert
    const nein = await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Zweite Kontrolle", text: "Gerät erneut nicht vor Ort", jetzt: T(4) });
    expect(nein.art).toBe("nicht_wirksam");
    expect(nein.nichtkonformitaet.status).toBe("wirksamkeit_fehlgeschlagen");
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("wirksamkeit_fehlgeschlagen");
    // ⑤ enfin vérifiée efficace : la clôture passe
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Dritte Kontrolle, Gerät vorhanden", jetzt: T(5) });
    const zu = await REG.schliessen({ id: n.id, text: "Erledigt", jetzt: T(6) });
    expect(zu.art).toBe("geschlossen");
    expect(zu.nichtkonformitaet.status).toBe("geschlossen");
    expect((await REG.schliessen({ id: n.id })).refus.code).toBe("schon_geschlossen");
  });

  it("une vérification sans preuve est refusée : une efficacité affirmée n'est pas une efficacité prouvée", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "  " })).refus.code).toBe("ohne_nachweis");
  });

  it("QUATRE YEUX : vérifier sa propre correction est SIGNALÉ, pas interdit", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    const selbst = await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    expect(selbst.art, "l'app ne bloque pas : l'humain décide").toBe("wirksam");
    expect(selbst.nichtkonformitaet.wirksamkeit.selbstgeprueft, "mais elle le dit").toBe(true);
    const glocke = (await notificationsRepository.meldungenVomTyp(["nichtkonformitaet"]))
      .find((g) => g.titel === "Wirksamkeit bestätigt");
    expect(glocke.text).toMatch(/von derselben Person geprüft/);
  });

  it("une autre personne vérifie : rien n'est signalé", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    sitzung("Theo Muster", "teamleiter");
    const r = await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    expect(r.nichtkonformitaet.wirksamkeit.selbstgeprueft).toBe(false);
  });

  it("UNE MESURE SE RETIRE, avec son motif, sans rien effacer (balayage, R1)", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({
      id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10", jetzt: T(2),
    });
    expect((await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: m.massnahme.id, grund: " " })).refus.code)
      .toBe("ohne_ruecknahmegrund");
    const r = await REG.massnahmeZurueckziehen({
      id: n.id, massnahmeId: m.massnahme.id, grund: "Falsche Maßnahme erfasst", jetzt: T(3),
    });
    expect(r.art).toBe("massnahme_zurueckgezogen");
    // RIEN N'EST EFFACÉ : la mesure reste, avec sa date, son auteur, son
    // responsable, et sa marque de retrait.
    const garde = r.nichtkonformitaet.massnahmen[0];
    expect(garde).toMatchObject({
      text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10",
      zurueckgezogenGrund: "Falsche Maßnahme erfasst", zurueckgezogenVon: "Gerda Muster",
    });
    expect(garde.zurueckgezogenAm).toBe(T(3));
    // ET LE DOSSIER RETOMBE : la seule mesure retirée, il n'y a plus de mesure.
    expect(r.nichtkonformitaet.status).toBe("erfasst");
    expect(r.nichtkonformitaet.fehlendeSchritte).toContain("massnahmen");
    expect((await log("nichtkonformitaet_massnahme_zurueckgezogen"))[0].grund).toBe("Falsche Maßnahme erfasst");
    expect((await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: m.massnahme.id, grund: "nochmal" })).refus.code)
      .toBe("schon_zurueckgezogen");
  });

  it("une mesure retirée ne compte plus comme correction déclarée, et la clôture redevient impossible", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    const r = await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: m.massnahme.id, grund: "Doppelt erfasst", jetzt: T(5) });
    // L'EFFICACITÉ DÉJÀ VÉRIFIÉE RESTE UN FAIT DATÉ : elle ne part pas avec la mesure.
    expect(r.nichtkonformitaet.wirksamkeit).toMatchObject({ wirksam: true, am: T(4) });
    // Mais plus aucune correction n'est déclarée, et l'Audit-Probe le voit.
    expect(nkFuerProbe([r.nichtkonformitaet], { ziel: ZIEL })[0].korrekturGemeldet).toBe(false);
    expect((await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id })).refus.code).toBe("schon_zurueckgezogen");
    expect((await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" })).refus.code).toBe("ohne_massnahme");
  });

  it("une mesure qui n'existe pas ne se retire pas", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    expect((await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: "NK-rien-M01", grund: "x" })).refus.code)
      .toBe("massnahme_unbekannt");
  });

  it("un dossier fermé se rouvre, avec son motif, et jamais sans", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await sechsSchritte(n.id, T(1));
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto" });
    await REG.schliessen({ id: n.id, jetzt: T(5) });
    expect((await REG.wiedereroeffnen({ id: n.id, grund: " " })).refus.code).toBe("ohne_grund");
    const auf = await REG.wiedereroeffnen({ id: n.id, grund: "Derselbe Mangel ist wieder aufgetreten", jetzt: T(6) });
    // JOSAN-V2-R09 (BUGS-947) — CE BANC MESURAIT LE DEFAUT. Il attendait
    //  « wirksamkeit_geprueft » apres la reouverture, c est-a-dire un dossier
    //  rouvert qui porte encore l efficacite verifiee de sa cloture : il se
    //  refermait aussitot sans aucun controle neuf, restait hors de la file de
    //  decision (`nkOffeneSchritte` saute `wirksam === true`) et l Audit-Probe le
    //  declarait verifie. Rouvrir annule desormais TOUT ce que la cloture
    //  supposait pose, pas seulement le champ `abschluss` : le dossier retombe a
    //  « korrektur_gemeldet » et attend une nouvelle verification.
    expect(auf.nichtkonformitaet.status).toBe("korrektur_gemeldet");
    expect(auf.nichtkonformitaet.wirksamkeit, "l efficacite d avant ne tient plus le dossier").toBeNull();
    expect(auf.nichtkonformitaet.fehlendeSchritte, "et elle est reclamee").toContain("wirksamkeit");
    // Le controle d avant n est pas efface de l histoire : il est dans la trace.
    expect((await log("nichtkonformitaet_wirksam")).length, "la trace du controle reste").toBe(1);
    expect((await log("nichtkonformitaet_wiedereroeffnet"))[0].grund).toBe("Derselbe Mangel ist wieder aufgetreten");
  });

  it("une non-conformité inconnue est refusée, et le refus le dit", async () => {
    expect((await REG.bewerten({ id: "NK-rien", schwere: "hoch", wesentlich: false })).refus.code).toBe("unbekannt");
  });

  // 01.10.2026 · QM2 — CE POINT TENAIT UN ÉTAT, IL TIENT MAINTENANT SA RÈGLE.
  //
  //  Il disait « pas un profil que la matrice ignore », et il le prouvait en
  //  nommant l'absent du jour : `qm`. La raison était juste — une cloche
  //  adressée à un profil que `DISPO_ALLOW` ne connaît pas n'atterrit chez
  //  personne, sans un mot. Mais le profil EXISTE depuis QM1, et l'écran du
  //  registre lui donne un endroit où atterrir : l'absent est devenu
  //  destinataire, et le point devait suivre ou mentir.
  //
  //  Ce qu'il tient désormais est la RÈGLE et non l'état : chaque
  //  destinataire est un profil que la matrice connaît. Le jour où quelqu'un
  //  ajoutera un mot qui n'est pas un profil, ce point rougira — ce que la
  //  version d'avant ne faisait que pour un seul mot, choisi d'avance.
  it("chaque destinataire de la cloche est un profil que la matrice connaît", () => {
    // 07.10.2026 · lot Q4 — L EINSATZLEITUNG ENTRE, et c est l ordre de
    // Proprietaire du jour : « Les abweichungen doivent etre egalement envoyer au
    // Einsatzlleiter...il les recoit et les bearbeiten sous le controle du
    // Qualitätsmanager. » Elle est desormais celle qui TRAITE, par le domaine
    // nichtkonformitaet_massnahme : une cloche qui ne l atteindrait pas lui
    // demanderait de deviner qu un ecart l attend. Le mecanisme ne change pas
    // d un mot, un destinataire de plus dans la meme liste.
    expect(NK_MELDEN_AN).toEqual(["teamleiter", "chefin", "qm", "einsatzleiter"]);
    for (const an of NK_MELDEN_AN) {
      expect(istProfil(an), `« ${an} » n'est pas un profil de la matrice`).toBe(true);
      expect(Object.keys(DISPO_ALLOW), `« ${an} » n'a aucune vue`).toContain(an);
    }
  });

  it("la cloche atterrit sur un écran qui MONTRE le fait, pas sur un voisin", () => {
    // Elles visaient `postfach`, qui ne montre pas le registre : le lecteur
    // arrivait sur un écran où le fait n'est pas. Elles visent maintenant le
    // registre lui-même, avec l'ancre du dossier dont on lui parle.
    expect(NK_ZIEL_VIEW).toBe("abweichungen");
    expect(NK_ZIEL_VIEW, "la cible ne doit plus être le Postfach").not.toBe("postfach");
  });
});

// ============================================================
describe("CHAÎNE · entre la correction et la vérification, quelqu un est prévenu", () => {
  // LE TROU QUE LA FENÊTRE 5 A TROUVÉ LE 01.10 en passant la déclaration au
  // crible : le registre prévenait à la SAISIE et à l EFFICACITÉ VÉRIFIÉE, et
  // rien entre les deux. La porte était juste et le processus n existait pas.
  // Un auditeur ne lit pas le code : il demande qui vous prévient.

  it("une correction déclarée SONNE, chez ceux que la matrice désigne", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    const glocken = (await notificationsRepository.meldungenVomTyp(["nichtkonformitaet"]))
      .filter((g) => g.titel === "Wirksamkeit prüfen");
    // 01.10.2026 · QM2 — le Qualitätsmanagement entre dans la liste : ce qui
    // attend une vérification d'efficacité est sa matière même. Celle qui a
    // déclaré la correction n'est toujours pas prévenue de son propre geste.
    expect([...glocken.map((g) => g.an)].sort(), "pas chez celle qui a déclaré")
      .toEqual(["dispo:einsatzleiter", "dispo:qm", "dispo:teamleiter"]);
    expect(glocken[0].text).toMatch(/Wirksamkeit noch nicht geprüft/);
  });

  it("LA CLOCHE DIT LE FAIT UNE FOIS : la même correction ne sonne pas deux fois", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    const encore = await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(4) });
    expect(encore.refus.code, "le second appui est refusé plus haut").toBe("schon_gemeldet");
    const glocken = (await notificationsRepository.meldungenVomTyp(["nichtkonformitaet"]))
      .filter((g) => g.titel === "Wirksamkeit prüfen");
    // UNE CLOCHE PAR DESTINATAIRE, ET PAS DEUX POUR LE MÊME. Ce point tenait
    // « une seule cloche » parce qu'il n'y avait qu'un destinataire à prévenir
    // ce jour-là : le compte était une conséquence, pas la règle. La règle est
    // qu'un destinataire ne reçoit pas deux fois le même fait, et elle se dit
    // par les identifiants, qui sont déterministes.
    const an = glocken.map((g) => g.an).sort();
    expect(an, "un destinataire prévenu deux fois").toEqual([...new Set(an)]);
    expect(an, "la liste des destinataires n'est plus celle de la matrice")
      .toEqual(["dispo:einsatzleiter", "dispo:qm", "dispo:teamleiter"]);
    expect(glocken.map((g) => g.id).sort(), "deux cloches partagent un identifiant")
      .toEqual([...new Set(glocken.map((g) => g.id))].sort());
  });

  it("LA FILE PORTE L ÉTAT tant qu il dure, et elle ne se dédouble pas pour le même écart", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m1 = await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    const m2 = await REG.massnahmeHinzufuegen({ id: n.id, art: "vorbeugung", text: "Prüfplan", verantwortlich: "Theo Muster", frist: "2026-10-12" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m1.massnahme.id, jetzt: T(3) });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m2.massnahme.id, jetzt: T(3) });
    const offen = nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" });
    expect(offen.wirksamkeitOffen, "deux corrections, UN seul écart, UNE seule entrée")
      .toEqual([{ id: n.id, titel: "GSM-R-Gerät fehlte bei der Kontrolle", ziel: ZIEL }]);
  });

  it("une efficacité CONFIRMÉE sort de la file ; une efficacité vérifiée NON EFFICACE n y attend plus de vérification", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: false, nachweis: "Zweite Kontrolle", jetzt: T(4) });
    expect(nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" }).wirksamkeitOffen,
      "vérifiée non efficace : le dossier attend une mesure qui agit, pas une vérification").toEqual([]);
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Dritte Kontrolle", jetzt: T(5) });
    expect(nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" }).wirksamkeitOffen).toEqual([]);
  });

  it("UNE ÉCHÉANCE DÉPASSÉE se signale, avec son responsable et sa date", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-03", jetzt: T(2) });
    const avant = nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-02T08:00:00.000Z" });
    expect(avant.fristUeberschritten, "la veille, rien n est en retard").toEqual([]);
    const apres = nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" });
    expect(apres.fristUeberschritten).toHaveLength(1);
    expect(apres.fristUeberschritten[0]).toMatchObject({
      id: n.id, verantwortlich: "Theo Muster", frist: "2026-10-03",
    });
  });

  it("une mesure DÉCLARÉE FAITE ou RETIRÉE n est plus en retard, et une mesure sans date ne l est jamais", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const a = await REG.massnahmeHinzufuegen({ id: n.id, text: "A", verantwortlich: "Theo Muster", frist: "2026-10-03" });
    const b = await REG.massnahmeHinzufuegen({ id: n.id, text: "B", verantwortlich: "Theo Muster", frist: "2026-10-03" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: a.massnahme.id, jetzt: T(3) });
    await REG.massnahmeZurueckziehen({ id: n.id, massnahmeId: b.massnahme.id, grund: "Doppelt", jetzt: T(3) });
    expect(nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" }).fristUeberschritten).toEqual([]);
  });

  it("un dossier CLOS ne demande plus rien", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "x", verantwortlich: "Theo Muster", frist: "2026-10-03" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });
    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Foto", jetzt: T(4) });
    await REG.schliessen({ id: n.id, jetzt: T(5) });
    expect(nkOffeneSchritte(await REG.liste(), { jetzt: "2026-10-05T08:00:00.000Z" }))
      .toMatchObject({ wirksamkeitOffen: [], fristUeberschritten: [] });
  });

  it("LE REGISTRE NON LU rend null, jamais deux listes vides", () => {
    expect(nkOffeneSchritte(null, { jetzt: "2026-10-05T08:00:00.000Z" })).toBeNull();
    expect(nkOffeneSchritte([], { jetzt: "2026-10-05T08:00:00.000Z" }))
      .toMatchObject({ wirksamkeitOffen: [], fristUeberschritten: [] });
  });

  it("UNE RÈGLE SANS LECTEUR SERAIT LE MÊME DÉFAUT, UNE MARCHE PLUS HAUT", () => {
    // Mesuré, pas supposé : les deux écrans qui bâtissent le monde de la file
    // nomment les deux sources. Sans cela, les règles diraient « nicht
    // gemessen » pour toujours — une règle juste que rien n appelle, ce que ce
    // travail vient précisément de fermer un étage plus bas.
    const ecrans = [
      "src/modules/koordination/components/GfCockpit.jsx",
      "src/modules/koordination/components/TeamleiterBereich.jsx",
    ];
    for (const f of ecrans) {
      const src = readFileSync(f, "utf8");
      expect(src, `${f} bâtit le monde`).toMatch(/weltFuerKoordination\(/);
      expect(src, `${f} nomme nkWirksamkeitOffen`).toMatch(/nkWirksamkeitOffen:/);
      expect(src, `${f} nomme nkFristUeberschritten`).toMatch(/nkFristUeberschritten:/);
      // ET IL LIT VRAIMENT LE REGISTRE : une clé posée à `undefined` sans
      // lecture rendrait « nicht gemessen » en silence.
      expect(src, `${f} lit le registre`).toMatch(/nkListeGelesen\(\)/);   // K7 26.12 : die Lesung, die ihren Ausfall sagt
      expect(src, `${f} passe par la lecture pure`).toMatch(/nkOffeneSchritte\(/);
    }
    // Et les deux noms sont ceux que les règles lisent : une source mal nommée
    // se lirait comme une absence, sans que rien ne le dise.
    expect(unbekannteQuellen({ nkWirksamkeitOffen: [], nkFristUeberschritten: [] })).toEqual([]);
  });

  it("les deux règles de la file existent, et chacune nomme SA question", () => {
    const r1 = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "nk_wirksamkeit_offen");
    const r2 = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "nk_frist_ueberschritten");
    expect(r1).toBeTruthy();
    expect(r2).toBeTruthy();
    expect(r1.quellen).toEqual(["nkWirksamkeitOffen"]);
    expect(r2.quellen).toEqual(["nkFristUeberschritten"]);
    // Deux questions, donc deux gravités et deux phrases : les fondre aurait
    // mis deux actions sous une seule.
    expect(r1.schwere).toBe("rot");
    expect(r2.schwere).toBe("orange");
    expect(r1.text).not.toBe(r2.text);
    // 01.10.2026 · QM3, Wortlaut 287 — LE PROPRIETAIRE EST LE
    //  QUALITAETSMANAGEMENT. La clause le demande en toutes lettres (« Les
    //  regles neuves portent besitzer: "qm" … Sa file s ouvre par defaut sur
    //  Meine ») et le concept le dit par un autre chemin : l Aufgabe 5 est
    //  « Massnahmenverfolgung und Wirksamkeitspruefung ». Verifier qu une
    //  correction a AGI est son travail, pas celui de qui l a declaree.
    //  CE QUE LE TEAMLEITER NE PERD PAS, et ce banc le tient : les deux faits
    //  restent dans ses vues, donc dans sa file et son Kompass, et la cloche
    //  continue de lui parvenir. Seul « Meine » change de main.
    expect(r1.besitzer).toBe("qm");
    expect(r2.besitzer).toBe("qm");
    expect(DISPO_ALLOW.teamleiter, "le Teamleiter voit toujours ces faits")
      .toContain(r1.ziel);
    expect(NK_MELDEN_AN, "et la cloche continue de lui parvenir").toContain("teamleiter");
  });

  // 01.10.2026 · QM2 — LA FILE MÈNE LÀ OÙ LE DOSSIER SE TRAITE.
  //
  //  Les deux règles visaient le Postfach : c'était le moins mauvais endroit
  //  tant que le registre n'avait pas d'écran. Deux choses l'ont changé.
  //  D'abord l'écran existe. Ensuite, mesuré par la mission MENU-305 : la
  //  pastille de ces deux règles, posée sur l'entrée « Postfach »,
  //  REMPLAÇAIT le badge des documents ouverts — deux populations sous un
  //  seul nombre, c'est-à-dire un compte qui ment.
  it("les deux règles visent l'écran du registre, et plus le Postfach", () => {
    const r1 = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "nk_wirksamkeit_offen");
    const r2 = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "nk_frist_ueberschritten");
    for (const r of [r1, r2]) {
      expect(r.ziel, `« ${r.regel} » ne vise pas le registre`).toBe(NK_ZIEL_VIEW);
      expect(r.ziel, "deux comptes sur une seule entrée mentiraient").not.toBe("postfach");
      // Et la cible est atteignable par celui à qui la règle est adressée :
      // une file qui mène à une vue fermée est un clic qui ne mène nulle part.
      expect(DISPO_ALLOW[r.besitzer], `${r.besitzer} n'atteint pas « ${r.ziel} »`)
        .toContain(r.ziel);
    }
    // Les trois cloches du registre visent le même écran : la file et la
    // cloche disent deux choses différentes, mais elles mènent au même endroit.
    expect(NK_ZIEL_VIEW).toBe("abweichungen");
  });
});

// ============================================================
describe("CHAÎNE · le registre relu par l Audit-Probe", () => {
  it("un Mangel corrigé mais non vérifié rend la ligne « Baustellenkontrolle » OUVERTE", async () => {
    const { nichtkonformitaet: n } = await erfassen();
    const m = await REG.massnahmeHinzufuegen({ id: n.id, text: "Gerät ersetzen", verantwortlich: "Theo Muster", frist: "2026-10-10" });
    await REG.korrekturMelden({ id: n.id, massnahmeId: m.massnahme.id, jetzt: T(3) });

    const alle = await REG.liste();
    const probe = auditProbe({
      ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" }, jetzt: T(4),
      quellen: { nichtkonformitaeten: nkFuerProbe(alle, { ziel: ZIEL }), kontrollen: [{ id: "KON-1" }] },
    });
    const zeile = probe.zeilen.find((z) => z.punkt === "kontrolle");
    expect(zeile.gedeckt).toBe(false);
    expect(zeile.ergebnis).toMatch(/Korrektur gemeldet, Wirksamkeit noch nicht geprüft/);
    expect(zeile.gesten[0]).toMatchObject({ art: "nichtkonformitaet", id: n.id });

    await REG.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: "Dritte Kontrolle", jetzt: T(5) });
    const nachher = auditProbe({
      ziel: ZIEL, zeitraum: { von: "2026-10-01", bis: "2026-10-31" }, jetzt: T(6),
      quellen: { nichtkonformitaeten: nkFuerProbe(await REG.liste(), { ziel: ZIEL }), kontrollen: [{ id: "KON-1" }] },
    });
    expect(nachher.zeilen.find((z) => z.punkt === "kontrolle").gedeckt).toBe(true);
  });

  it("le registre NON LU reste « non évalué » : il ne devient pas un registre vide", async () => {
    const probe = auditProbe({ ziel: ZIEL, jetzt: T(4), quellen: { kontrollen: [{ id: "KON-1" }] } });
    const zeile = probe.zeilen.find((z) => z.punkt === "kontrolle");
    expect(zeile.gedeckt).toBeNull();
    expect(zeile.fehlendeQuelle).toBe("nichtkonformitaeten");
  });
});
