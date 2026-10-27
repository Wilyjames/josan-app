// ============================================================
//  T11 ② — UNE CLOCHE SANS HOMME, UNE CLOCHE SANS ADRESSE.
//
//  LE FAIT, MESURÉ LE 24.10.2026 (docs/RENDUS/divergenzmarken-24-10.md) :
//  cinq cloches orphelines en production, et DEUX maladies distinctes de la
//  même famille — rien dans la maison ne revalide une adresse `an` après
//  qu'elle a été écrite.
//
//   ① ORPHELIN PAR DÉPART. `schicht-zuweisung:rbz4cl6` et
//     `funktionen-bestaetigt:rbz4cl6` portent le même `maId`.
//     `verwaltungRepository.mitarbeiterEntfernt` est la cascade de l'Austritt
//     — Dokumente, Nachweise, Freigaben, Anträge, Fuhrpark, Fahrgemeinschaft,
//     Unterkunft, Material : HUIT branches, et pas une qui touche
//     `notificationsRepository`. Un homme retiré laisse donc TOUTES ses
//     cloches personnelles `an:"ma:<maId>"` derrière lui, pour toujours ;
//     ni `funktionenZuruecknehmen` (qui n'enlève la sienne que lorsque TOUTES
//     les fonctions sont reprises) ni `beantworteteSchichtNotifs` (qui
//     attend une réponse à UNE Schicht) ne passent au départ.
//     Et le balayage générique ne les voit pas non plus : `PRUEFBARE`
//     (aufraeumen.js) ne connaît que `antrag`, `antrag-lohn`, `beleg-fehlt`.
//
//   ② ADRESSE JAMAIS VALIDE. `dispo:ln` n'existe pas — le profil réel est
//     `lnb` (matrice `DISPO_ALLOW`, src/lib/roles.js). `todo/aufgabe.js`
//     construit `an: "dispo:" + t.besitzerRolle` depuis un champ STOCKÉ,
//     sans le revalider à l'émission : un profil renommé ou retiré après coup
//     y reste figé, et `pruefeEmpfaenger` ne fait qu'un `console.warn`. Une
//     telle cloche n'apparaît dans AUCUNE liste de destinataire — donc le
//     balayage qui lit la liste d'un écran ne pouvait pas la voir : il faut la
//     lecture de l'ÉMETTEUR (`meldungenVomTyp`).
//
//  CE QUE CE BANC MESURE — composition nommée, treize clauses :
//   A. le départ  ① la cascade nomme enfin les notifications ;
//                 ② le départ retire les cloches `ma:<maId>` ;
//                 ③ et seulement celles de CET homme ;
//                 ④ le compte rendu porte la neuvième branche ;
//                 ⑤ un départ sans cloche ne tombe pas.
//   B. le balayage ⑥ `PRUEFBARE` connaît les deux familles orphelines ;
//                 ⑦ la cloche d'un homme PRÉSENT reste ;
//                 ⑧ la cloche d'un homme ABSENT de la fiche s'en va ;
//                 ⑨ une fiche VIDE ne fait juger personne.
//   C. l'adresse  ⑩ un rôle stocké INVALIDE ne s'écrit plus en `dispo:` ;
//                 ⑪ un profil réel reste adressé à son Abteilung ;
//                 ⑫ une tâche sans porteur adressable ne sonne plus ;
//                 ⑬ les cloches à adresse morte s'en vont au balayage.
//
//  Données inventées : « T11-… ». Aucune écriture en base.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";   // R33 Etappe 2 : 🧹 verlangt ein Dispo-Profil mit Schreibrecht „meldungen“
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { PRUEFBARE, zerlege, offeneFakten, aufraeumenAusfuehren } from "../aufraeumen.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { aufgabenErinnerungen } from "../../todo/aufgabe.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const VERWALTUNG_SRC = path.join(process.cwd(), "src", "modules", "verwaltung", "repository.js");
const HEUTE = new Date("2026-10-24T09:00:00Z");
const MA = "T11-ma-parti";
const MA_DA = "T11-ma-present";

/** La fiche de la maison — la seule liste qui dit qui est encore là. */
const fiche = (ids) => sSet(STAMMDATEN_KEY, { mitarbeiter: ids.map((id) => ({ id, name: id })) });

const aufgabe = (x = {}) => ({
  id: "T11-A1", titel: "Kabelschacht prüfen", status: "offen",
  besitzerRolle: "material", deadline: "2026-10-20", ...x,
});

afterEach(() => setVerlaufAkteur(null));
beforeEach(() => {
  setVerlaufAkteur({ name: "Test", drole: "master" });   // R33 Etappe 2 : Aufräumen nur mit Dispo-Sitzung
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// ------------------------------------------------------------
describe("T11 ② A · le départ emporte les cloches du partant", () => {
  it("① la cascade de l'Austritt nomme enfin les notifications", () => {
    const s = fs.readFileSync(VERWALTUNG_SRC, "utf8");
    const i = s.indexOf("async mitarbeiterEntfernt(mitarbeiterId, akteur");
    expect(i, "la cascade de l'Austritt").toBeGreaterThan(-1);
    const corps = s.slice(i, s.indexOf("async dokumentPruefen", i));
    expect(corps, "la neuvième branche appelle la porte des notifications")
      .toMatch(/notificationsRepository/);
    expect(corps, "et elle est best-effort comme ses huit voisines")
      .toMatch(/\[verwaltung\] Notifications/);
  });

  it("② le départ retire les cloches personnelles du partant", async () => {
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA}`, an: `ma:${MA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "150 SA" });
    await notificationsRepository.sende({ id: `schicht-zuweisung:${MA}:40:b0:2026-10-26`, an: `ma:${MA}`,
      typ: "schicht_zuweisung", titel: "Schicht", text: "Bitte bestätigen" });
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "T11", "Parti", "Austritt");
    expect(r.glocken, "les deux cloches sont parties").toBe(2);
    const reste = await notificationsRepository.meldungenVomTyp();
    expect(reste.filter((n) => n.an === `ma:${MA}`), "plus rien à son adresse").toHaveLength(0);
  });

  it("③ et seulement celles de CET homme — le voisin garde les siennes", async () => {
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA}`, an: `ma:${MA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA_DA}`, an: `ma:${MA_DA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    await notificationsRepository.sende({ id: "T11-dispo", an: "dispo:verwaltung",
      typ: "antrag_offen", titel: "Antrag", text: "x" });
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "T11", "Parti", "Austritt");
    expect(r.glocken).toBe(1);
    // Le décor de démonstration porte ses propres cloches (« dn… », « mn… ») :
    // on ne juge QUE les nôtres, sinon ce banc mesurerait le seed.
    const reste = await notificationsRepository.meldungenVomTyp();
    expect(reste.map((n) => n.id).filter((i) => String(i).startsWith("T11-")
      || String(i).startsWith("funktionen-bestaetigt:")).sort(),
    "le voisin et la Disposition sont intacts")
      .toEqual(["T11-dispo", `funktionen-bestaetigt:${MA_DA}`]);
  });

  it("④ le compte rendu porte la neuvième branche, même à vide", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "T11", "Parti", "Austritt");
    expect(r, "la branche se nomme dans le rendu, sinon il mentirait par omission")
      .toHaveProperty("glocken");
    expect(r.glocken).toBe(0);
  });

  it("⑤ un retrait sans identifiant rend le compte rendu complet, sans rien écrire", async () => {
    const r = await verwaltungRepository.mitarbeiterEntfernt(null, "T11", null, "Austritt");
    expect(r.glocken, "le « rien à faire » nomme aussi la neuvième branche").toBe(0);
  });
});

// ------------------------------------------------------------
describe("T11 ② B · le balayage voit enfin les deux familles", () => {
  it("⑥ `PRUEFBARE` connaît les deux familles orphelines, et leur id se relit", () => {
    const praefixe = PRUEFBARE.map((p) => p.praefix);
    expect(praefixe).toContain("schicht-zuweisung");
    expect(praefixe).toContain("funktionen-bestaetigt");
    expect(zerlege(`funktionen-bestaetigt:${MA}`)).toEqual({ praefix: "funktionen-bestaetigt", refId: MA });
    // l'id d'une Schicht porte quatre morceaux de plus : l'homme est le PREMIER
    expect(zerlege(`schicht-zuweisung:${MA}:40:b0:2026-10-26`))
      .toEqual({ praefix: "schicht-zuweisung", refId: MA });
  });

  it("⑦ la cloche d'un homme ENCORE LÀ reste — son fait n'est pas réglé", async () => {
    await fiche([MA_DA]);
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA_DA}`, an: `ma:${MA_DA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    const { fakten, gelesen } = await offeneFakten();
    expect(gelesen, "la fiche a été lue").toContain("funktionen-bestaetigt");
    expect(fakten.has(`funktionen-bestaetigt:${MA_DA}`)).toBe(true);
    const r = await aufraeumenAusfuehren(await notificationsRepository.meldungenVomTyp());
    expect(r.entfernt, "on ne retire pas la cloche d'un homme présent").toHaveLength(0);
  });

  it("⑧ la cloche d'un homme ABSENT de la fiche s'en va", async () => {
    await fiche([MA_DA]);
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA}`, an: `ma:${MA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    await notificationsRepository.sende({ id: `schicht-zuweisung:${MA}:40:b0:2026-10-26`, an: `ma:${MA}`,
      typ: "schicht_zuweisung", titel: "Schicht", text: "x" });
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA_DA}`, an: `ma:${MA_DA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    const r = await aufraeumenAusfuehren(await notificationsRepository.meldungenVomTyp());
    expect(r.entfernt.map((x) => x.id).sort(), "les deux orphelines, et elles seules")
      .toEqual([`funktionen-bestaetigt:${MA}`, `schicht-zuweisung:${MA}:40:b0:2026-10-26`]);
  });

  it("⑨ une fiche VIDE ne fait juger personne — un magasin vide n'est pas une maison vide", async () => {
    await notificationsRepository.sende({ id: `funktionen-bestaetigt:${MA}`, an: `ma:${MA}`,
      typ: "funktionen_bestaetigt", titel: "Funktionen", text: "x" });
    const { gelesen } = await offeneFakten();
    expect(gelesen, "sans fiche lisible, la famille n'est pas jugée")
      .not.toContain("funktionen-bestaetigt");
    const r = await aufraeumenAusfuehren(await notificationsRepository.meldungenVomTyp());
    expect(r.entfernt, "rien n'est retiré sur une lecture qu'on n'a pas eue").toHaveLength(0);
    expect(r.uebersprungen, "et le chiffre honnête le dit").toBeGreaterThan(0);
  });
});

// ------------------------------------------------------------
describe("T11 ② C · l'adresse se valide à l'émission", () => {
  it("⑩ un rôle stocké INVALIDE ne s'écrit plus en `dispo:` — le rappel va au compte", () => {
    // « ln » n'est pas un profil : le vrai est « lnb ». La cloche mesurée en
    // production portait `dispo:ln` et n'atteignait personne.
    const [r] = aufgabenErinnerungen([aufgabe({ besitzerRolle: "ln", besitzerId: "T11-u7" })], HEUTE);
    expect(r.an, "le porteur reste le porteur : son compte, jamais une Abteilung devinée")
      .toBe("konto:T11-u7");
  });

  it("⑪ un profil réel reste adressé à son Abteilung", () => {
    const [a] = aufgabenErinnerungen([aufgabe({ besitzerRolle: "lnb", besitzerId: "T11-u7" })], HEUTE);
    expect(a.an).toBe("dispo:lnb");
    const [b] = aufgabenErinnerungen([aufgabe({ besitzerRolle: "material" })], HEUTE);
    expect(b.an).toBe("dispo:material");
  });

  it("⑫ une tâche dont personne n'est adressable ne sonne plus du tout", () => {
    expect(aufgabenErinnerungen([aufgabe({ besitzerRolle: "hausmeister", besitzerId: null })], HEUTE),
      "une cloche qui n'atteint personne est pire qu'une cloche absente").toEqual([]);
  });

  it("⑬ les cloches à adresse MORTE s'en vont au balayage, et sont comptées", async () => {
    await fiche([MA_DA]);
    await notificationsRepository.sende({ id: "aufgabe:T11-A1:erinnerung", an: "dispo:ln",
      typ: "aufgabe_erinnerung", titel: "Aufgabe", text: "x" });
    await notificationsRepository.sende({ id: "aufgabe:T11-A2:erinnerung", an: "dispo:lnb",
      typ: "aufgabe_erinnerung", titel: "Aufgabe", text: "x" });
    const r = await aufraeumenAusfuehren(await notificationsRepository.meldungenVomTyp());
    expect(r.unerreichbar, "le balayage dit combien d'adresses ne désignaient personne").toBe(1);
    expect(r.entfernt.map((x) => x.id), "et la cloche perdue part avec les autres")
      .toEqual(["aufgabe:T11-A1:erinnerung"]);
    const reste = await notificationsRepository.meldungenVomTyp();
    expect(reste.map((n) => n.id).filter((i) => String(i).startsWith("aufgabe:")),
      "le profil VALIDE garde la sienne")
      .toEqual(["aufgabe:T11-A2:erinnerung"]);
  });
});
