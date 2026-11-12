// 09.11.2026 · FIX-TEAM P0 (le propriétaire, prod : « tu envoies un message… rien ne fonctionne ») — le chemin ENTIER de TeamMaB1, backend KV
//  (prod : read_from.chat = kv, A 00:11Z) : ouvrir depuis la LIGNE (schichtZumOeffnen → schichtKonvId) → envoyer comme TeamFil
//  (useKonversation.senden : { vonId, vonName, text, baustelle, sendeSchluessel }) → relire le fil de la ligne.
//  ① Baustelle : le message est dans LE fil de la ligne (celui de l'aperçu), pas dans « bau:… » ;
//  ② Abteilung : le message est dans le fil, la ligne de l'Abteilung le montre (meineAbteilungsFaeden), et il ARRIVE côté
//     Dispo (abteilungPosteingang de l'Abteilung) ;
//  (Mode tables : nachrichten/senden replient sur KV quand konvUuid ne résout pas — repository.js:692 et :723 — donc même magasin.)
//  MUTANT : l'ancien ordre `{ id: konvId, ...ligne }` dans schichtZumOeffnen → ① ROUGE (le message part dans bau:…).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { chatRepository } from "../../chat/repository.js";
import { abteilungKonvId, sortNachrichten } from "../../chat/logic.js";
import { chatsZeilen } from "../chatsZeilen.js";
import { schichtZumOeffnen } from "../schichtOeffnen.js";
import { neuEmpfaenger } from "../neuEmpfaenger.js";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de novembre 2026 ;
//  sans horloge tenue il rougit dès le 25.11 / 01.12.2026 / 01.01.2027 (rejeu daté). Tenue dès le chargement
//  (le monde du banc peut se calculer à la collecte), rendue à la fin. Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });

const MA = { id: "dorian-hellmann", name: "Dorian Hellmann" };
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const sendeWieTeamFil = (konvId, text, baustelle) => chatRepository.senden(konvId, { vonId: MA.id, vonName: MA.name, text, baustelle, sendeSchluessel: "p0-" + text });

describe("Team MA · P0 envoyer un message", () => {
  it("① Baustelle : le message arrive dans le fil de la ligne", async () => {
    const zeilen = chatsZeilen({ baustellen: [{ id: "b_09-11-15-11-26_b0", baustelle: "Kaiserslautern Hbf" }] });
    const z = zeilen.find((r) => r.art === "bau");
    const o = schichtZumOeffnen(z, zeilen);
    const konvId = await chatRepository.schichtKonvId(o.schicht);
    const r = await sendeWieTeamFil(konvId, "Bin in 10 Min da", o.titel);
    expect(r && !r.leer && !r.verboten).toBe(true);
    const fil = sortNachrichten({ messages: await chatRepository.nachrichten("b_09-11-15-11-26_b0") });
    expect(fil.map((m) => m.text)).toContain("Bin in 10 Min da");
    expect(fil.at(-1)).toMatchObject({ vonId: MA.id, vonName: MA.name });
  });
  it("② Abteilung : dans le fil, sur la ligne, et chez la Dispo de l'Abteilung", async () => {
    const konvId = abteilungKonvId("kraftstoff", MA.name);
    await sendeWieTeamFil(konvId, "Tankkarte 2 geht nicht", "Kraftstoff");
    expect((await chatRepository.nachrichten(konvId)).map((m) => m.text)).toContain("Tankkarte 2 geht nicht");
    const f = (await chatRepository.meineAbteilungsFaeden({ name: MA.name, michId: MA.id })).find((x) => x.abteilungId === "kraftstoff");
    expect(f).toMatchObject({ konvId, letzterText: "Tankkarte 2 geht nicht" });
    const post = await chatRepository.abteilungPosteingang({ drole: "kraftstoff" });
    expect(JSON.stringify(post)).toContain(konvId);
  });
  it("③ « + » : feuille Neue Nachricht → Einsatzleitung (aucun fil encore) → envoi → dans le fil et chez la Dispo Einsatzleitung", async () => {
    const abtFaeden = await chatRepository.meineAbteilungsFaeden({ name: MA.name, michId: MA.id });
    const zeilen = chatsZeilen({ abtFaeden, dispo: { maId: MA.id, msgs: [] } });
    const ziel = neuEmpfaenger(zeilen).find((s) => s.titel === "Abteilungen").zeilen.find((r) => r.schluessel === "einsatzleitung");
    expect(ziel && ziel.leer).toBe(true);   // la liste la tait, la feuille la propose
    await sendeWieTeamFil(ziel.konvId, "Frage zur Schicht am Mittwoch", "Einsatzleitung");
    expect((await chatRepository.nachrichten(ziel.konvId)).map((m) => m.text)).toEqual(["Frage zur Schicht am Mittwoch"]);
    expect(JSON.stringify(await chatRepository.abteilungPosteingang({ drole: "einsatzleiter" }))).toContain(ziel.konvId);
  });
});
