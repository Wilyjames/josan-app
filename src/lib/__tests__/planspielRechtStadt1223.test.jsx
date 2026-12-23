// RECHTE-1223 dans le Planspiel : gestes, catalogue des réglages, Steuerpult, lecteurs purs. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setRechteProfil } from "../rechte.js";
import { akteurLeserSetzen } from "../akteurKarte.js";
import { lesenDarf, NUR_ANSEHEN, PLANSPIEL_RECHTE_SCHALTER } from "../planspielRecht1223.js";
import { rechteInKarte, satzAus, tiefProfil } from "../planspielRechtRein1223.js";
import { GESTEN } from "../../modules/planspiel1215/gesten/index.js";
import { darfRegeln, pultFehler, PULT_FEHLER } from "../../modules/planspiel1215/host/pupitre/regeln.js";
import { regelnDarf } from "../../modules/planspiel1215/host/vues/filter.js";
import { grundNurLesen } from "../../modules/planspiel1215/host/einstellen/steuerung.js";
import { rechteAus } from "../../modules/planspiel1215/host/quellen.js";
import { reglerLesen } from "../../modules/planspiel1215/host/plan1222/regler/lesen.js";
import { reglerKatalog } from "../../modules/planspiel1215/host/plan1222/regler/katalog.js";
import { probeQuellen } from "../../modules/planspiel1215/host/plan1222/regler/_probe.js";
import { lesenWasWaere } from "../../modules/planspiel1215/lesen/wasWaere.js";
import { quellenFuer } from "../../modules/planspiel1215/host/quellenLeser.js";
import { lesenRegelkreis } from "../../modules/planspiel1215/lesen/regelkreis.js";

const AN = { [PLANSPIEL_RECHTE_SCHALTER]: "an" };
const als = (profil, karte = AN) => { _readFromFuerBank(karte); akteurLeserSetzen(() => null); setRechteProfil(profil); };
const ALLE = ["master", "chefin", "einsatzleiter", "teamleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"];
// ce que le serveur rend à chaque profil, clé AN (banc planspiel-rechte-bank.mjs)
const TIEF = ["master"], EINST = ["master", "chefin", "einsatzleiter"];
const server = (p) => ({ sollRegeln: TIEF.includes(p), selbstDarf: TIEF.includes(p), autonomieDarf: TIEF.includes(p), netzLeitung: TIEF.includes(p), reglerRegeln: EINST.includes(p) });
beforeEach(() => als(null, {}));

describe("les gestes du Planspiel", () => {
  it("clé AN : chaque geste suit la marque du serveur, pour les 15 profils ; un refus dit la phrase commune", async () => {
    for (const p of ALLE) { als(p);
      for (const g of GESTEN) {
        const soll = g.id === "fristen" || g.id === "vertretung" ? EINST.includes(p) : TIEF.includes(p);
        expect(g.darf(p, server(p)), `${p} · ${g.id}`).toBe(soll);
        expect(grundNurLesen(g, p, server(p))).toBe(soll ? "" : NUR_ANSEHEN);
        if (!soll) expect(await g.ja({}, { profil: p, rechte: server(p) })).toMatchObject({ fehler: true, code: "42501", lokal: true, text: NUR_ANSEHEN });
      } }
  });
  it("clé AUS : la règle et les phrases d'hier", async () => {
    const voll = { sollRegeln: true, selbstDarf: true, autonomieDarf: true, netzLeitung: true, reglerRegeln: true };
    for (const p of ALLE) for (const g of GESTEN) expect(g.darf(p, voll), `${p} · ${g.id}`).toBe(g.rechte.profile.includes(p));
    for (const g of GESTEN) expect((await g.ja({}, { profil: "qm", rechte: voll })).text).not.toBe(NUR_ANSEHEN);
  });
  it("le moteur du Netz : clé AN l'Administrator, clé AUS la Leitung", () => {
    als("chefin"); expect(rechteAus({}, "chefin").netzLeitung).toBe(false); als("master"); expect(rechteAus({}, "master").netzLeitung).toBe(true);
    als("chefin", {}); expect(rechteAus({}, "chefin").netzLeitung).toBe(true);
  });
});

describe("le Steuerpult et les vues", () => {
  it("la marque du serveur décide, clé AN ; clé AUS la Geschäftsführung", () => {
    expect([darfRegeln({ darf: true }, "chefin"), darfRegeln({ darf: true }, "master")]).toEqual([true, false]); expect(pultFehler("42501")).toBe(PULT_FEHLER["42501"]);
    als("master"); expect([darfRegeln({ darf: true }, "master"), darfRegeln({ darf: false }, "chefin"), darfRegeln(null, "master")]).toEqual([true, false, false]);
    expect(pultFehler("42501")).toBe(NUR_ANSEHEN); expect(pultFehler("22023")).toBe(PULT_FEHLER["22023"]);
    expect(regelnDarf("einsatzleiter", true)).toEqual({ darf: true, grund: null }); expect(regelnDarf("chefin", false)).toEqual({ darf: false, grund: NUR_ANSEHEN });
  });
});

describe("le catalogue des réglages", () => {
  it("clé AN : tout le bureau lit les mêmes sources ; clé AUS : la Leitung seule", async () => {
    const leser = { katalog: undefined }; const gelesen = async () => { const q = await reglerLesen({ profil: "qm", nur: ["traeger"], leser }); return q.traeger; };
    expect(await gelesen()).toBe(null);
    for (const p of ALLE) { als(p); expect(lesenDarf(false), p).toBe(true); }
    als("mitarbeiter"); expect(lesenDarf(true)).toBe(false); als("qm", {}); expect(lesenDarf(false)).toBe(false); expect(lesenDarf(true)).toBe(true);
  });
  it("clé AN : les réglages fermés disent tous la même phrase, ou leur propre raison", () => {
    const kat = (p) => reglerKatalog({ quellen: probeQuellen(), profil: p, rechte: { ...Object.fromEntries(["profilzielRegeln", "stufe5Darf", "ablaufDarf"].map((k) => [k, TIEF.includes(p)])), ...Object.fromEntries(["traegerRegeln", "verteilungRegeln"].map((k) => [k, EINST.includes(p)])), ...server(p) } }).regler;
    als("qm"); const zu = kat("qm").filter((r) => !r.fest); expect(zu.length).toBeGreaterThan(5); expect(new Set(zu.map((r) => r.darf.warum))).toEqual(new Set([NUR_ANSEHEN]));
    als("einsatzleiter"); const el = kat("einsatzleiter").filter((r) => !r.fest && r.darf.ja); expect(el.length).toBeGreaterThan(0); expect(el.every((r) => ["frist", "vertretung", "traeger", "verteilung"].includes(r.art))).toBe(true);
    als("master"); expect(kat("master").some((r) => r.art === "selbst" && r.darf.ja)).toBe(true);
  });
});

describe("les lecteurs purs", () => {
  it("la clé vient de la carte donnée", () => {
    expect([rechteInKarte(null), rechteInKarte({}), rechteInKarte(AN)]).toEqual([false, false, true]);
    expect([tiefProfil({}, "chefin"), tiefProfil(AN, "chefin"), tiefProfil(AN, "master")]).toEqual([true, false, true]); expect([satzAus({}, "x"), satzAus(AN, "x")]).toEqual(["x", NUR_ANSEHEN]);
  });
  it("Regelkreis : la Selbstständigkeit d'un autre profil porte la phrase commune", () => {
    const text = (profil, schalter) => lesenRegelkreis({ schalter, selbst: { global: 3, darf: profil === "master", bereiche: [] } }, { profil }).eintraege.find((e) => e.id === "selbst.global");
    expect(text("qm", {}).text).toContain("Nur die Geschäftsführung stellt das ein."); expect(text("qm", AN).text).toContain(NUR_ANSEHEN); expect(text("master", AN)).toMatchObject({ darfEinstellen: true }); expect(text("master", AN).text).not.toContain(NUR_ANSEHEN);
  });
  it("Was wäre wenn : qui le règle", () => {
    const CODE = quellenFuer({}, { heute: "2026-12-23", karte: {} }).wasWaere.code;
    const e = (profil, schalter) => lesenWasWaere({ schalter, regler: { matrix: [] }, code: CODE, versuche: [{ art: "vertretung", eingabe: { profil: "qm", vertretung: "lnb" } }] }, { profil }).eintraege.find((x) => x.art === "vertretung");
    expect(e("einsatzleiter", {}).darfEinstellen).toBe(false); expect(e("einsatzleiter", AN)).toMatchObject({ darfEinstellen: true, stellt: EINST });
  });
});
