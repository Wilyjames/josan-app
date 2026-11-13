// M2.audit-verwaltung · AV-22 (ancien audit TEST-FINAL/04-SAKRA-VERWALTUNG TF-183 ③④, ENCORE PRÉSENTE sur 32i)
// — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:~1276-1318 (dokumentPruefen) : la seule cloche part
// quand status !== "geprueft", vers le Mitarbeiter. Quand une pièce Pflicht renouvelée est contrôlée et que
// l'homme redevient planifiable, ni l'Einsatzleitung ni le Lohn ne reçoivent d'avis.
// ATTENDU APRÈS CORRECTION : dispo:einsatzleiter et dispo:lohn reçoivent un avis de déblocage.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository as V } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-22 .rouge — déblocage d'un homme non annoncé", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Verwalterin Erfunden", drole: "verwaltung" }); });
  afterEach(() => setVerlaufAkteur(null));
  it("après contrôle de la pièce, Einsatzleitung et Lohn sont informés", async () => {
    const t = await V.dokumentTypSpeichern({ name: "Erfundener Pflichtschein", kategorie: "schein", pflicht: true });
    const neu = await V.dokumentSpeichern({ mitarbeiterId: "m-erf", typId: t.id, ablaufAm: "2027-06-30" });
    let u = await V.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, ["100 SI"], new Date(), null, { lokal: true }).planbar).toBe(false);
    const vorEL = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })).length;
    const vorLohn = (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).length;
    await V.dokumentPruefen({ id: neu.id, status: "geprueft", akteur: "Verwalterin Erfunden" });
    u = await V.uebersicht();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, ["100 SI"], new Date(), null, { lokal: true }).planbar).toBe(true);   // témoin : libéré
    const nachEL = (await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" })).length;
    const nachLohn = (await notificationsRepository.list({ art: "dispo", drole: "lohn" })).length;
    expect({ el: nachEL > vorEL, lohn: nachLohn > vorLohn }).toEqual({ el: true, lohn: true });   // ROUGE aujourd'hui
  });
});
