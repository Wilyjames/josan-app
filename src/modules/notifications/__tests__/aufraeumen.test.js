// ============================================================
//  §11.1 — LE BALAYAGE GROUPÉ.
//  « La notification disparaît quand le problème est RÉSOLU. »
//  Le retrait unitaire était branché ; ce qui manquait, c'est le
//  rattrapage des cloches restées derrière.
//
//  Ce que ce banc protège avant tout : le balayage ne touche PAS ce qu'il
//  ne sait pas juger. Un nettoyage qui supprime « au cas où » est pire que
//  pas de nettoyage — il efface un rappel qui comptait, sans témoin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";   // R33 Etappe 2 : 🧹 verlangt ein Dispo-Profil mit Schreibrecht „meldungen“
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { zerlege, offeneFakten, aufraeumenAusfuehren } from "../aufraeumen.js";

const WHO = { art: "dispo", drole: "verwaltung" };

afterEach(() => setVerlaufAkteur(null));
beforeEach(() => {
  setVerlaufAkteur({ name: "Test", drole: "master" });   // R33 Etappe 2 : Aufräumen nur mit Dispo-Sitzung
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// 11.11.2026 · P065-G1 — `antragBearbeiten` retire maintenant la cloche « Neuer …-Antrag » à la décision. Ces bancs
// mesurent le BALAYAGE d'une cloche restée après un fait réglé : ils vérifient d'abord que la décision l'a retirée,
// puis la reposent telle qu'un ancien poste (ou un retrait tombé) l'aurait laissée.
async function glockeBleibtLiegen(a, who = { art: "dispo", drole: "verwaltung" }) {
  expect((await notificationsRepository.list(who)).some((n) => n.id === "antrag:" + a.id), "la décision a retiré sa cloche").toBe(false);
  await notificationsRepository.sende({ id: "antrag:" + a.id, an: "dispo:" + who.drole, typ: "antrag_neu", prioritaet: "wichtig",
    titel: "Neuer Schichttausch-Antrag", text: a.name || "", ziel: { view: "antr" } });
  expect((await notificationsRepository.list(who)).some((n) => n.id === "antrag:" + a.id), "la cloche restée est là").toBe(true);
}

describe("§11.1 · lire l'identifiant d'une cloche", () => {
  it("le préfixe dit la famille, le reste dit l'objet", () => {
    expect(zerlege("antrag:a1")).toEqual({ praefix: "antrag", refId: "a1" });
    // la même demande, notifiée deux fois : une seule et même affaire
    expect(zerlege("antrag:a1:lohn")).toEqual({ praefix: "antrag", refId: "a1" });
    expect(zerlege("antrag-lohn:a1")).toEqual({ praefix: "antrag-lohn", refId: "a1" });
  });
  it("une famille inconnue n'est PAS décomposée — donc jamais jugée", () => {
    expect(zerlege("durchfuehrung:03.08-09.08.26:b0:t0:p0")).toBe(null);
    expect(zerlege("stellungnahme:s1:m1")).toBe(null);
    expect(zerlege("sans-deux-points")).toBe(null);
    expect(zerlege("")).toBe(null);
  });
});

describe("§11.1 · ce que le balayage retire, et ce qu'il laisse", () => {
  it("une demande encore en attente garde sa cloche", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "vorschuss", betrag: 300 });
    const { fakten } = await offeneFakten();
    expect(fakten.has(`antrag:${a.id}`)).toBe(true);
    const res = await aufraeumenAusfuehren(await notificationsRepository.list(WHO));
    expect(res.entfernt).toHaveLength(0);
  });

  it("une demande TRANCHÉE perd sa cloche — le fait est réglé", async () => {
    // 06.09.2026 · décision 37 — un Tausch se dépose avec son motif, sa case
    // et son collègue ; la Zusage de celui-ci est la précondition de l'accord,
    // pas le sujet de ce banc (§11.1 : la cloche d'un fait réglé s'en va).
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "tausch", grund: "Arzttermin",
      zielMitarbeiterId: "m2", schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } });
    expect((await notificationsRepository.list(WHO)).some((n) => n.id === "antrag:" + a.id)).toBe(true);
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: a.id, mitarbeiterId: "m2", antwort: "ja" });
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "Verwaltung" });
    await glockeBleibtLiegen(a);   // 11.11.2026 (P065-G1) : la décision retire désormais SA cloche — le balayage garde son sujet : une cloche restée (ancien poste, retrait tombé)
    const res = await aufraeumenAusfuehren(await notificationsRepository.list(WHO));
    expect(res.entfernt.map((x) => x.id)).toContain("antrag:" + a.id);
    expect((await notificationsRepository.list(WHO)).some((n) => n.id === "antrag:" + a.id)).toBe(false);
  });

  it("UNE FAMILLE INCONNUE SURVIT — et le balayage dit combien il en a laissées", async () => {
    await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "irgendwas",
      id: "stellungnahme:s1:m1", titel: "Stellungnahme offen", prioritaet: "wichtig" });
    await notificationsRepository.sende({ an: "dispo:verwaltung", typ: "irgendwas",
      id: "durchfuehrung:03.08-09.08.26:b0:t0:p0", titel: "Nicht durchgeführt" });
    const liste = await notificationsRepository.list(WHO);
    const meine = ["stellungnahme:s1:m1", "durchfuehrung:03.08-09.08.26:b0:t0:p0"];
    const res = await aufraeumenAusfuehren(liste);
    expect(res.entfernt, "rien de jugeable ici").toHaveLength(0);
    // tout ce qui n'est pas jugeable est COMPTÉ — le chiffre honnête qui
    // empêche de croire la liste passée en revue.
    expect(res.uebersprungen).toBe(liste.length);
    const nachher = (await notificationsRepository.list(WHO)).map((n) => n.id);
    for (const id of meine) expect(nachher, id).toContain(id);
  });

  it("le Vorschuss partiellement coupé GARDE sa cloche — il reste de l'argent", async () => {
    const a = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: "m1", name: "Anna", typ: "vorschuss", betrag: 300 });
    const g = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", bearbeitetVon: "GF" });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id: a.id, abgezogenVon: "Lohn",
      monat: g.abzugFaellig.slice(0, 7), betrag: 100, aenderungsGrund: "Teilzahlung" });
    const { fakten } = await offeneFakten();
    expect(fakten.has(`antrag-lohn:${a.id}`), "200 € encore dus").toBe(true);
    const res = await aufraeumenAusfuehren(await notificationsRepository.list({ art: "dispo", drole: "lohn" }));
    expect(res.entfernt.map((x) => x.id)).not.toContain("antrag-lohn:" + a.id);
  });

  it("le balayage annonce les familles qu'il a réellement examinées", async () => {
    const res = await aufraeumenAusfuehren([]);
    expect(res.familien.length).toBeGreaterThan(0);
    expect(res.geprueft).toBe(0);
  });
});
