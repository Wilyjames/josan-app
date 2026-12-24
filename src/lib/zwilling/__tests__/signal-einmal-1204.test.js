// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12 ; clé netz:signal_einmal_1204) — UN FAIT = UN SEUL SIGNAL, UNE SONNERIE PAR PERSONNE.
//  ① une seule source : la table du lot = KANAL_VORSCHLAEGE du registre, chaque cible est un signal du registre ;
//  ② les ids des VRAIS émetteurs (Führerschein, Bedarf, Rückgabe, Bestand, Beleg-Mahnung) se lisent, et chaque préfixe
//     est encore dans le fichier de son émetteur ; ③ l'adresse de fin ; ④ chaque canal → le même id de signal ;
//  ⑤ le repli de la Glocke : rien n'est perdu, la plus urgente à traiter est montrée, rien n'est modifié en place ;
//  ⑥ le même état (frères, état commun) ; ⑦ l'accroche : AUS = la fonction d'hier telle quelle, AN = repli + gestes ;
//  ⑧ le VRAI dépôt sous clé AN (ROUGE sur la base : sans la ligne d'accroche, ⑧ tombe) ;
//  ⑨ hygiène : aucun import, pas de lookbehind, la jumelle SQL cite les mêmes types et préfixes.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  SIGNAL_EINMAL_SCHALTER, EINMAL_SIGNALE, EINMAL_KANAELE, EINMAL_GLOCKE_TYPEN, EINMAL_KANAL_TYPEN, EINMAL_STAENDE, EINMAL_AUSGENOMMEN,
  glockeAusgabe, glockeSignal, rueckgabeObjekt, kanalSignal, glockeStand, gemeinsamerStand,
  einmalFalten, einmalGeschwister, signalEinmalAnbringen,
} from "../signalEinmal.js";
import { KANAL_VORSCHLAEGE, signalVon, signalAusEintrag } from "../signalRegister.js";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import { fuehrerscheinMeldungen } from "../../../modules/fuhrpark/fuehrerscheinWaechter.js";
import { bedarfSchluessel } from "../../../modules/fuhrpark/planBedarf.js";
import { rueckgabeFaelligBasis, materialBestandNiedrigNotif } from "../../../modules/notifications/ereignisse.js";
import { tankbelegMahnungen } from "../../../modules/kraftstoff/logic.js";
import { SCHALTER, AN_KARTE, WER, GLOCKEN } from "./_signal-einmal-daten.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const QUELLE = "src/lib/zwilling/signalEinmal.js";
const MIGRATION = "supabase/migrations/20261204200600_netz_signal_einmal.sql";

describe("① une seule source : la table du lot et le registre", () => {
  it("la clé est celle de la fiche, de la migration et du décor", () => {
    expect(SIGNAL_EINMAL_SCHALTER).toBe("netz:signal_einmal_1204");
    expect(SCHALTER).toBe(SIGNAL_EINMAL_SCHALTER);
    expect(lies(MIGRATION)).toContain("value->>'netz:signal_einmal_1204'");
  });
  it("EINMAL_KANAL_TYPEN = KANAL_VORSCHLAEGE ligne pour ligne, moins les lignes écartées par décision (aucune copie qui dérive)", () => {
    expect(Object.keys(EINMAL_AUSGENOMMEN)).toEqual(["glocke:fahrzeug_tuev"]);   // décision M10 n° 73
    for (const k of Object.keys(EINMAL_AUSGENOMMEN)) expect(KANAL_VORSCHLAEGE, k).toHaveProperty([k]);
    const soll = Object.fromEntries(Object.entries(KANAL_VORSCHLAEGE).filter(([k]) => !(k in EINMAL_AUSGENOMMEN)));
    expect({ ...EINMAL_KANAL_TYPEN }).toEqual(soll);
  });
  it("les neuf signaux du tableau des doublons sont des signaux du registre, tous atteints par un canal", () => {
    expect(EINMAL_SIGNALE).toHaveLength(9);
    for (const s of EINMAL_SIGNALE) expect(signalVon(s), s).not.toBeNull();
    expect([...new Set(Object.values(EINMAL_KANAL_TYPEN))].sort()).toEqual([...EINMAL_SIGNALE].sort());
    expect(EINMAL_KANAELE).toEqual(["glocke", "file", "kompass", "tagesbericht", "todo", "postfach", "radar", "material"]);
    expect(EINMAL_GLOCKE_TYPEN).toHaveLength(9);
    expect(EINMAL_GLOCKE_TYPEN).not.toContain("fahrzeug_tuev");
  });
});

describe("② les ids des vrais émetteurs se lisent", () => {
  it("Führerschein (fuehrerscheinMeldungen) : l'objet est le salarié, quel que soit le palier et l'adresse", () => {
    const now = new Date("2026-12-04T10:00:00Z");
    const l = fuehrerscheinMeldungen({ "ma-t3-1": { gueltigBis: "2026-12-20" } }, {}, now);
    expect(l.length).toBeGreaterThan(0);
    for (const n of l) {
      expect(n.typ).toBe("fz_fuehrerschein");
      expect(glockeSignal(n)).toMatchObject({ signal: "fuehrerschein_laeuft_ab", objekt: "ma-t3-1", id: "fuehrerschein_laeuft_ab:ma-t3-1", kanal: "glocke" });
    }
    expect(new Set(l.map((n) => glockeAusgabe(n.id))).size).toBe(1);   // une émission, plusieurs adresses
  });
  it("Bedarf (bedarfSchluessel) : l'objet est semaine + salarié + période", () => {
    const k = bedarfSchluessel({ montag: "2026-12-07", maId: "ma-t3-1", von: "2026-12-08", bis: "2026-12-10" });
    for (const an of ["dispo:fuhrpark", "dispo:einsatzleiter"]) {
      expect(glockeSignal({ id: `${k}:${an}`, typ: "fz_bedarf" }).id).toBe("fahrzeug_bedarf:2026-12-07:ma-t3-1:2026-12-08_2026-12-10");
    }
  });
  it("Rückgabe (rueckgabeFaelligBasis) : bureau, porteur et Radar disent le même objet", () => {
    const o = { artikelId: "art-t3-7", baustelle: "Baustelle  Nord", seit: "2026-11-20T08:00:00Z" };
    const basis = rueckgabeFaelligBasis(o);
    const soll = "material_rueckgabe_ueberfaellig:art-t3-7:baustelle-nord:2026-11-20";
    expect(glockeSignal({ id: basis + ":dispo", typ: "material_rueckgabe_faellig" }).id).toBe(soll);
    expect(glockeSignal({ id: basis + ":ma:ma-t3-1", typ: "material_rueckgabe_faellig" }).id).toBe(soll);
    expect(kanalSignal("radar", o).id).toBe(soll);
    expect(kanalSignal("material", { typ: "rueckgabe_faellig", artikelId: o.artikelId, baustelle: o.baustelle, key: "rueckgabe_faellig|art-t3-7|baustelle nord|2026-11-20" }).id).toBe(soll);
    expect("material-rg-faellig:" + rueckgabeObjekt(o)).toBe(basis);
    expect("material-rg-faellig:" + rueckgabeObjekt({ artikelId: "a", baustelle: "B" })).toBe(rueckgabeFaelligBasis({ artikelId: "a", baustelle: "B" }));
    expect(rueckgabeObjekt({ baustelle: "B" })).toBeNull();
  });
  it("Bestand (materialBestandNiedrigNotif) : la cloche et le Vorschlag « Nachbestellen » disent le même objet", () => {
    const n = materialBestandNiedrigNotif({ id: "art-t3-7", name: "Signalhorn", bestand: 1, mindest: 4 });
    expect(glockeSignal(n).id).toBe("bestand_niedrig:art-t3-7");
    expect(kanalSignal("material", { typ: "nachbestellen", artikelId: "art-t3-7", key: "nachbestellen|art-t3-7" }).id).toBe("bestand_niedrig:art-t3-7");
  });
  it("Beleg-Mahnung (tankbelegMahnungen) : les trois paliers et « :kf » disent le même objet, pas la même émission", () => {
    const src = lies("src/modules/kraftstoff/logic.js");
    expect(src).toContain("const key = `ks-beleg-mahnung:${belegId}:${stufe.tage}`;");
    expect(typeof tankbelegMahnungen).toBe("function");
    const ids = ["ks-beleg-mahnung:bel-t3-1:3", "ks-beleg-mahnung:bel-t3-1:7", "ks-beleg-mahnung:bel-t3-1:14", "ks-beleg-mahnung:bel-t3-1:7:kf"];
    expect(new Set(ids.map((id) => glockeSignal({ id, typ: "tankbeleg_mahnung" }).id))).toEqual(new Set(["beleg_fehlt:bel-t3-1"]));
    expect(glockeAusgabe(ids[3])).toBe(ids[1]);
    expect(glockeAusgabe(ids[0])).not.toBe(ids[1]);
  });
  it("chaque préfixe est encore écrit dans le fichier de son émetteur (sinon la forme a bougé : le banc le dit)", () => {
    const wo = {
      "fz-tuev:": "src/modules/fuhrpark/components/FuhrparkWaechter.jsx",
      "fz-fs:": "src/modules/fuhrpark/fuehrerscheinWaechter.js",
      "fz-bedarf:": "src/modules/fuhrpark/planBedarf.js",
      "material-rg-faellig:": "src/modules/notifications/ereignisse.js",
      "material-bestand:": "src/modules/notifications/ereignisse.js",
      "mat-nicht-erhalten:": "src/modules/material/repository.js",
      "ks-anfrage:": "src/modules/kraftstoff/repository.js",
      "ks-beleg-mahnung:": "src/modules/kraftstoff/logic.js",
    };
    const eigen = lies(QUELLE);
    for (const [praefix, datei] of Object.entries(wo)) {
      expect(lies(datei), `${praefix} in ${datei}`).toContain(praefix);
      expect(eigen, praefix).toContain(`praefix: "${praefix}"`);
    }
  });
  it("TÜV : le palier et l'adresse ne changent pas l'objet ; fahrzeug_tuev (refus de Tankanfrage) n'est PAS ce signal (décision 73)", () => {
    const a = glockeSignal({ id: "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark", typ: "fz_tuev" });
    const b = glockeSignal({ id: "fz-tuev:fz-t3-1:2027-01-31:abgelaufen:dispo:chefin", typ: "fz_tuev" });
    const c = glockeSignal({ id: "fz-tuev-anfrage:fz-t3-1", typ: "fahrzeug_tuev" });
    expect(a.id).toBe("fahrzeug_tuev_laeuft_ab:fz-t3-1");
    expect(b.id).toBe(a.id);
    expect(c).toBeNull();
    expect(glockeSignal({ id: "fz-tuev:fz-t3-2:2027-01-31:30:dispo:fuhrpark", typ: "fz_tuev" }).id).not.toBe(a.id);
  });
  it("dans le doute, pas d'id commun : type inconnu → null ; forme inconnue, objet vide ou avec blanc, démo → id null", () => {
    expect(glockeSignal({ id: "fz-tuev:fz-t3-1:x", typ: "nachricht" })).toBeNull();
    expect(glockeSignal(null)).toBeNull();
    expect(glockeSignal({ id: "irgendwas", typ: "fz_tuev" })).toMatchObject({ signal: "fahrzeug_tuev_laeuft_ab", id: null });
    expect(glockeSignal({ id: "fz-tuev:", typ: "fz_tuev" }).id).toBeNull();
    expect(glockeSignal({ id: "material-bestand:art mit blank", typ: "material_bestand_niedrig" }).id).toBeNull();
    expect(glockeSignal({ id: "material-bestand:" + "x".repeat(141), typ: "material_bestand_niedrig" }).id).toBeNull();
    expect(glockeSignal({ id: "nx-1", typ: "tankbeleg_fehlt" })).toMatchObject({ signal: "beleg_fehlt", id: null });
    expect(glockeSignal({ id: "mat-nicht-erhalten-zurueck:k1", typ: "material_nicht_erhalten" }).id).toBeNull();
  });
});

describe("③ l'adresse de fin", () => {
  it("retire une adresse, une seule, et rien d'autre", () => {
    expect(glockeAusgabe("a:b:dispo:fuhrpark")).toBe("a:b");
    expect(glockeAusgabe("a:b:dispo")).toBe("a:b");
    expect(glockeAusgabe("a:b:ma:ma-1")).toBe("a:b");
    expect(glockeAusgabe("a:b:konto:00000000-0000-4000-8000-000000000001")).toBe("a:b");
    expect(glockeAusgabe("a:b:7:kf")).toBe("a:b:7");
    expect(glockeAusgabe("a:b")).toBe("a:b");
    expect(glockeAusgabe("")).toBe("");
    expect(glockeAusgabe(null)).toBe("");
  });
});

describe("④ chaque canal → le même id de signal", () => {
  it("file, Kompass, Tagesbericht : l'id de l'entrée EST l'id du signal (même forme que signalAusEintrag)", () => {
    const e = { id: "bestand_niedrig:art-t3-7", regel: "bestand_niedrig", tag: "2026-12-04" };
    for (const k of ["file", "kompass", "tagesbericht"]) {
      expect(kanalSignal(k, e)).toMatchObject({ signal: "bestand_niedrig", objekt: "art-t3-7", id: e.id, kanal: k });
    }
    expect(signalAusEintrag(e).id).toBe(e.id);
    expect(kanalSignal("file", { id: "plan_luecke:x", regel: "plan_luecke" })).toBeNull();   // hors des neuf
    expect(kanalSignal("file", { id: "anders:x", regel: "bestand_niedrig" }).id).toBeNull();
  });
  it("Glocke ⇔ file ⇔ Material : stock bas, un seul id", () => {
    const ids = [
      kanalSignal("glocke", { id: "material-bestand:art-t3-7", typ: "material_bestand_niedrig" }),
      kanalSignal("file", { id: "bestand_niedrig:art-t3-7", regel: "bestand_niedrig" }),
      kanalSignal("material", { typ: "nachbestellen", artikelId: "art-t3-7" }),
    ].map((x) => x.id);
    expect(new Set(ids)).toEqual(new Set(["bestand_niedrig:art-t3-7"]));
  });
  it("TodoEcke : auto:anfrage / auto:beleg / auto:re ; le repli « #n » n'est pas un objet", () => {
    expect(kanalSignal("todo", { vorschlagKey: "auto:anfrage:anf-t3-1" }).id).toBe("kraftstoff_offen:anf-t3-1");
    expect(kanalSignal("glocke", { id: "ks-anfrage:anf-t3-1", typ: "kraftstoff_anfrage" }).id).toBe("kraftstoff_offen:anf-t3-1");
    expect(kanalSignal("todo", { vorschlagKey: "auto:beleg:bel-t3-1" }).id).toBe("beleg_fehlt:bel-t3-1");
    expect(kanalSignal("todo", { quelle: "auto:re:2026-12-01|nord" }).id).toBe("rechnung_fehlt:2026-12-01|nord");
    expect(kanalSignal("todo", { vorschlagKey: "auto:beleg:#3" })).toMatchObject({ signal: "beleg_fehlt", id: null });
    expect(kanalSignal("todo", { vorschlagKey: "auto:ln:x" })).toBeNull();
    expect(kanalSignal("todo", { vorschlagKey: "hand:1" })).toBeNull();
  });
  it("Postfach : tankgeld / beleg ; sans référence, pas d'id", () => {
    expect(kanalSignal("postfach", { art: "tankgeld", anfrageId: "anf-t3-1" }).id).toBe("kraftstoff_offen:anf-t3-1");
    expect(kanalSignal("postfach", { art: "beleg", belegId: "bel-t3-1", anfrageId: "anf-t3-1" }).id).toBe("beleg_fehlt:bel-t3-1");
    expect(kanalSignal("postfach", { art: "beleg" }).id).toBeNull();
    expect(kanalSignal("postfach", { art: "sonstiges" })).toBeNull();
  });
  it("canal inconnu, entrée vide : null (aucun signal inventé)", () => {
    expect(kanalSignal("sms", { id: "x" })).toBeNull();
    expect(kanalSignal("glocke", null)).toBeNull();
    expect(kanalSignal("material", { typ: "umlagern", artikelId: "a" })).toBeNull();
  });
});

const G = (id, typ, mehr = {}) => ({ id, typ, an: "dispo:fuhrpark", prioritaet: "wichtig", titel: "T " + id, text: "x " + id, created_at: "2026-12-04T09:00:00.000Z", ...mehr });

describe("⑤ le repli de la Glocke d'une personne", () => {
  it("rien à replier : la MÊME liste (même objet), entrées intactes", () => {
    const l = [G("fz-tuev:a:d:30:dispo:fuhrpark", "fz_tuev"), G("fz-tuev:b:d:30:dispo:fuhrpark", "fz_tuev"), G("n1", "nachricht"), G("kaputt", "fz_tuev"), G("kaputt2", "fz_tuev")];
    expect(einmalFalten(l)).toBe(l);
    const leer = [];
    expect(einmalFalten(leer)).toBe(leer);
    expect(einmalFalten(null)).toEqual([]);
  });
  it("deux paliers du même fait + la même émission par deux adresses → UNE ligne ; le refus de Tankanfrage reste à part ; aucun id perdu", () => {
    const l = [
      G("n0", "nachricht"),
      G("fz-tuev:a:d:30:dispo:fuhrpark", "fz_tuev", { created_at: "2026-12-04T09:01:00.000Z", titel: "TÜV-Termin planen" }),
      G("fz-tuev:a:d:30:dispo", "fz_tuev", { an: "dispo", created_at: "2026-12-04T09:02:00.000Z", titel: "TÜV-Termin planen" }),
      G("fz-tuev:a:d:abgelaufen:dispo:fuhrpark", "fz_tuev", { prioritaet: "kritisch", created_at: "2026-12-04T09:00:30.000Z", titel: "TÜV abgelaufen" }),
      G("fz-tuev:b:d:30:dispo:fuhrpark", "fz_tuev"),
      G("fz-tuev-anfrage:a", "fahrzeug_tuev", { prioritaet: "kritisch", titel: "Anfrage abgelehnt: TÜV" }),
    ];
    const vorher = JSON.stringify(l);
    const f = einmalFalten(l);
    expect(JSON.stringify(l)).toBe(vorher);                       // rien modifié en place
    expect(f.map((n) => n.id)).toEqual(["n0", "fz-tuev:a:d:abgelaufen:dispo:fuhrpark", "fz-tuev:b:d:30:dispo:fuhrpark", "fz-tuev-anfrage:a"]);   // la plus urgente, à la place de la première du groupe
    expect(f[0]).toBe(l[0]);
    expect(f[2]).toBe(l[4]);
    expect(f[3]).toBe(l[5]);                                       // décision 73 : le refus sonne à part, intact
    const kopf = f[1];
    expect(kopf).not.toBe(l[3]);
    expect(kopf.signalEinmal).toEqual({ id: "fahrzeug_tuev_laeuft_ab:a", signal: "fahrzeug_tuev_laeuft_ab",
      ids: ["fz-tuev:a:d:30:dispo:fuhrpark", "fz-tuev:a:d:30:dispo", "fz-tuev:a:d:abgelaufen:dispo:fuhrpark"], weitere: 2,
      schluessel: ["fz-tuev:a:d:30:dispo:fuhrpark|2026-12-04T09:01:00.000Z", "fz-tuev:a:d:30:dispo|2026-12-04T09:02:00.000Z", "fz-tuev:a:d:abgelaufen:dispo:fuhrpark|2026-12-04T09:00:30.000Z"] });
    expect(kopf.text).toBe("x fz-tuev:a:d:abgelaufen:dispo:fuhrpark · Auch gemeldet: TÜV-Termin planen");
    expect(kopf.titel).toBe("TÜV abgelaufen");
    // aucun id perdu : repliés + restés = tous
    const alle = f.flatMap((n) => (n.signalEinmal ? n.signalEinmal.ids : [n.id]));
    expect([...alle].sort()).toEqual(l.map((n) => n.id).sort());
  });
  it("laquelle montrer : à traiter avant lue ; puis la plus urgente ; puis la plus récente", () => {
    const alt = G("ks-beleg-mahnung:b1:3", "tankbeleg_mahnung", { created_at: "2026-12-01T09:00:00.000Z", prioritaet: "info" });
    const neu = G("ks-beleg-mahnung:b1:7", "tankbeleg_mahnung", { created_at: "2026-12-05T09:00:00.000Z", prioritaet: "info" });
    expect(einmalFalten([alt, neu])[0].id).toBe(neu.id);                                            // Anforderung 39 : la nouvelle remplace l'ancienne
    expect(einmalFalten([{ ...alt, prioritaet: "kritisch" }, neu])[0].id).toBe(alt.id);            // jamais au prix de la plus urgente
    expect(einmalFalten([alt, { ...neu, gelesen_am: "2026-12-05T10:00:00.000Z" }])[0].id).toBe(alt.id);   // la lue cède la place à celle qui reste à traiter
    const kritGelesen = { ...neu, prioritaet: "kritisch", gelesen_am: "2026-12-05T10:00:00.000Z" };
    expect(einmalFalten([alt, kritGelesen])[0].id).toBe(kritGelesen.id);   // kritisch lue mais pas accusée : reste à traiter, et plus urgente
  });
  it("mêmes titres : pas de « Auch gemeldet » ; plus de trois titres : trois + le compte", () => {
    const a = G("fz-fs:m:d:30:dispo:fuhrpark", "fz_fuehrerschein", { titel: "Führerschein läuft ab", text: "T" });
    const b = G("fz-fs:m:d:7:dispo:fuhrpark", "fz_fuehrerschein", { titel: "Führerschein läuft ab", text: "T" });
    expect(einmalFalten([a, b])[0].text).toBe("T");
    const viele = [a, ...["A", "B", "C", "D"].map((t, i) => G(`fz-fs:m:d:${i}:dispo:fuhrpark`, "fz_fuehrerschein", { titel: t, created_at: "2026-12-01T00:00:00.000Z" }))];
    expect(einmalFalten(viele)[0].text).toBe("T · Auch gemeldet: A · B · C (+1)");
  });
});

describe("⑥ le même état", () => {
  it("einmalGeschwister : tous les ids du même fait, l'id demandé en tête ; hors liste ou illisible : lui seul", () => {
    const l = [G("fz-tuev:a:d:30:dispo:fuhrpark", "fz_tuev"), G("fz-tuev:a:d:7:dispo", "fz_tuev"), G("fz-tuev:b:d:30:dispo", "fz_tuev"), G("n1", "nachricht"), G("kaputt", "fz_tuev"), G("fz-tuev-anfrage:a", "fahrzeug_tuev")];
    expect(einmalGeschwister(l, "fz-tuev:a:d:7:dispo")).toEqual(["fz-tuev:a:d:7:dispo", "fz-tuev:a:d:30:dispo:fuhrpark"]);
    expect(einmalGeschwister(l, "fz-tuev-anfrage:a")).toEqual(["fz-tuev-anfrage:a"]);   // décision 73
    expect(einmalGeschwister(l, "fz-tuev:b:d:30:dispo")).toEqual(["fz-tuev:b:d:30:dispo"]);
    expect(einmalGeschwister(l, "n1")).toEqual(["n1"]);
    expect(einmalGeschwister(l, "kaputt")).toEqual(["kaputt"]);
    expect(einmalGeschwister(l, "fehlt")).toEqual(["fehlt"]);
    expect(einmalGeschwister(null, "x")).toEqual(["x"]);
    expect(einmalGeschwister(l, null)).toEqual([]);
  });
  it("glockeStand : refusée, accusée, lue, neuve", () => {
    expect(glockeStand({})).toBe("neu");
    expect(glockeStand({ gelesen_am: "x" })).toBe("gesehen");
    expect(glockeStand({ gelesen_am: "x", bestaetigt_am: "y" })).toBe("erledigt");
    expect(glockeStand({ abgelehnt_am: "z", bestaetigt_am: "y" })).toBe("verworfen");
    expect(glockeStand(null)).toBeNull();
  });
  it("gemeinsamerStand : le plus avancé des canaux LUS ; un canal non lu interdit de conclure", () => {
    expect(EINMAL_STAENDE).toEqual(["neu", "gesehen", "in_arbeit", "erledigt", "verworfen"]);
    expect(gemeinsamerStand([{ kanal: "glocke", stand: "gesehen" }, { kanal: "file", stand: "in_arbeit" }])).toEqual({ stand: "in_arbeit", nichtGelesen: [], kanaele: ["glocke", "file"] });
    expect(gemeinsamerStand([{ kanal: "glocke", stand: "erledigt" }, { kanal: "todo", stand: "neu" }]).stand).toBe("erledigt");
    expect(gemeinsamerStand([{ kanal: "glocke", stand: "erledigt" }, { kanal: "todo", stand: null }])).toEqual({ stand: "in_arbeit", nichtGelesen: ["todo"], kanaele: ["glocke"] });
    expect(gemeinsamerStand([{ kanal: "glocke", stand: "verworfen" }, { kanal: "file", stand: "gesehen" }, { kanal: "todo" }])).toEqual({ stand: "gesehen", nichtGelesen: ["todo"], kanaele: ["glocke", "file"] });
    expect(gemeinsamerStand([{ kanal: "glocke", stand: null }])).toEqual({ stand: null, nichtGelesen: ["glocke"], kanaele: [] });
    expect(gemeinsamerStand(null)).toEqual({ stand: null, nichtGelesen: [], kanaele: [] });
  });
});

describe("⑦ l'accroche (dépôt factice)", () => {
  const bauen = (karte) => {
    const rufe = [];
    const liste = [G("fz-tuev:a:d:30:dispo:fuhrpark", "fz_tuev"), G("fz-tuev:a:d:30:dispo", "fz_tuev"), G("n1", "nachricht")];
    const repo = {
      async list(who) { rufe.push(["list", who]); return liste; },
      async markGelesen(who, id) { rufe.push(["markGelesen", who, id]); return "g:" + id; },
      async bestaetigen(who, id) { rufe.push(["bestaetigen", who, id]); if (id === "fz-tuev:a:d:30:dispo") throw new Error("nein"); return "b:" + id; },
      async ablehnen(who, id, grund) { rufe.push(["ablehnen", who, id, grund]); return "a:" + id; },
      async markAlleGelesen(who) { rufe.push(["alle", who]); return 3; },
    };
    const alle = repo.markAlleGelesen;
    const r = signalEinmalAnbringen(repo, (k) => karte[k] === "an");
    return { repo, rufe, liste, alle, r };
  };
  it("AUS : la fonction d'hier, appelée une fois, sa réponse rendue telle quelle (même objet)", async () => {
    const { repo, rufe, liste, alle, r } = bauen({});
    expect(r).toBe(repo);
    expect(await repo.list("W")).toBe(liste);
    expect(await repo.markGelesen("W", "fz-tuev:a:d:30:dispo")).toBe("g:fz-tuev:a:d:30:dispo");
    expect(await repo.ablehnen("W", "fz-tuev:a:d:30:dispo", "G")).toBe("a:fz-tuev:a:d:30:dispo");
    expect(rufe).toEqual([["list", "W"], ["markGelesen", "W", "fz-tuev:a:d:30:dispo"], ["ablehnen", "W", "fz-tuev:a:d:30:dispo", "G"]]);
    expect(repo.markAlleGelesen).toBe(alle);
    expect(Object.keys(repo)).toEqual(["list", "markGelesen", "bestaetigen", "ablehnen", "markAlleGelesen"]);   // rien d'énumérable en plus
    for (const k of ["list", "markGelesen", "bestaetigen", "ablehnen"]) expect(Object.prototype.toString.call(repo[k])).toBe("[object AsyncFunction]");   // mitWache les reconnaît comme hier
  });
  it("AN : liste repliée ; le geste vaut pour chaque cloche du même fait ; la réponse est celle de la cloche demandée", async () => {
    const { repo, rufe } = bauen(AN_KARTE);
    const l = await repo.list("W");
    expect(l.map((n) => n.id)).toEqual(["fz-tuev:a:d:30:dispo:fuhrpark", "n1"]);
    expect(l[0].signalEinmal.ids).toEqual(["fz-tuev:a:d:30:dispo:fuhrpark", "fz-tuev:a:d:30:dispo"]);
    rufe.length = 0;
    expect(await repo.markGelesen("W", "fz-tuev:a:d:30:dispo:fuhrpark")).toBe("g:fz-tuev:a:d:30:dispo:fuhrpark");
    expect(rufe).toEqual([["list", "W"], ["markGelesen", "W", "fz-tuev:a:d:30:dispo:fuhrpark"], ["markGelesen", "W", "fz-tuev:a:d:30:dispo"]]);
    rufe.length = 0;
    expect(await repo.ablehnen("W", "n1", "G")).toBe("a:n1");
    expect(rufe).toEqual([["list", "W"], ["ablehnen", "W", "n1", "G"]]);
  });
  it("AN : une sœur qui refuse le geste ne défait pas celui de la cloche demandée ; le refus de la cloche demandée remonte", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { repo } = bauen(AN_KARTE);
    expect(await repo.bestaetigen("W", "fz-tuev:a:d:30:dispo:fuhrpark")).toBe("b:fz-tuev:a:d:30:dispo:fuhrpark");
    expect(warn).toHaveBeenCalledTimes(1);
    await expect(repo.bestaetigen("W", "fz-tuev:a:d:30:dispo")).rejects.toThrow("nein");
    warn.mockRestore();
  });
  it("la clé est relue à CHAQUE geste ; une accroche posée deux fois ne s'empile pas ; un lecteur qui casse = AUS", async () => {
    const karte = {};
    const { repo, liste } = (() => { const b = bauen(karte); return b; })();
    const einmal = repo.list;
    signalEinmalAnbringen(repo, () => true);
    expect(repo.list).toBe(einmal);
    expect(await repo.list("W")).toBe(liste);
    karte[SCHALTER] = "an";
    expect((await repo.list("W")).length).toBe(2);
    delete karte[SCHALTER];
    expect(await repo.list("W")).toBe(liste);
    const kaputt = { async list() { return liste; } };
    signalEinmalAnbringen(kaputt, () => { throw new Error("Karte"); });
    expect(await kaputt.list("W")).toBe(liste);
    expect(signalEinmalAnbringen(null, () => true)).toBeNull();
  });
});

describe("⑧ le VRAI dépôt de la Glocke, clé AN (rouge sur la base : sans l'accroche, rien ne se replie)", () => {
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(false);
    setVerlaufAkteur({ name: "Leitung T3", rolle: "Administrator" });
    _resetDemo();
    schalterLeserSetzen(null);
    for (const g of GLOCKEN) await notificationsRepository.sende({ ...g });
  });
  afterEach(() => { schalterLeserSetzen(null); });
  const ids = async (who) => (await notificationsRepository.list(who)).map((n) => n.id).sort();

  it("AUS : chaque cloche est une ligne ; AN : un fait = une ligne, chez chaque lecteur ; rien n'est perdu", async () => {
    const roh = {};
    for (const [n, who] of Object.entries(WER)) roh[n] = await ids(who);
    expect(roh.fuhrpark.filter((id) => id.startsWith("fz-tuev")).length).toBe(4);
    schalterLeserSetzen(() => AN_KARTE);
    for (const [n, who] of Object.entries(WER)) {
      const l = await notificationsRepository.list(who);
      const alle = l.flatMap((x) => (x.signalEinmal ? x.signalEinmal.ids : [x.id])).sort();
      expect(alle, n).toEqual(roh[n]);                                         // rien n'est perdu
      const sig = l.map((x) => kanalSignal("glocke", x)).filter((s) => s && s.id).map((s) => s.id);
      expect(new Set(sig).size, n).toBe(sig.length);                           // un fait = une ligne
    }
    const f = await notificationsRepository.list(WER.fuhrpark);
    const tuev = f.filter((x) => x.typ === "fz_tuev" || x.typ === "fahrzeug_tuev");
    expect(tuev.map((x) => x.id)).toEqual(expect.arrayContaining(["fz-tuev-anfrage:fz-t3-1", "fz-tuev:fz-t3-2:2027-02-28:60:dispo:fuhrpark"]));
    expect(tuev).toHaveLength(3);                                             // décision 73 : le refus de Tankanfrage reste une ligne à part
    expect(tuev.find((x) => x.id === "fz-tuev-anfrage:fz-t3-1").signalEinmal).toBeUndefined();
    expect(tuev.find((x) => x.signalEinmal).signalEinmal.weitere).toBe(1);
    expect(f.filter((x) => x.typ === "fz_fuehrerschein")).toHaveLength(1);
    expect(f.find((x) => x.typ === "fz_fuehrerschein").prioritaet).toBe("kritisch");
    expect(f.filter((x) => x.typ === "nachricht")).toHaveLength(1);
  });

  it("AN : lire la ligne montrée, c'est lire toutes les cloches du même fait (vu ensuite sous AUS)", async () => {
    schalterLeserSetzen(() => AN_KARTE);
    const kopf = (await notificationsRepository.list(WER.fuhrpark)).find((x) => x.signalEinmal && x.signalEinmal.signal === "fahrzeug_tuev_laeuft_ab");
    await notificationsRepository.markGelesen(WER.fuhrpark, kopf.id);
    schalterLeserSetzen(null);
    const l = await notificationsRepository.list(WER.fuhrpark);
    const fakt = l.filter((x) => kopf.signalEinmal.ids.includes(x.id));
    expect(fakt).toHaveLength(2);
    for (const x of fakt) expect(x.gelesen_am, x.id).toBeTruthy();
    const andere = l.find((x) => x.id === "fz-tuev:fz-t3-2:2027-02-28:60:dispo:fuhrpark");
    expect(andere.gelesen_am).toBeFalsy();                                     // un autre véhicule : intact
    expect(l.find((x) => x.id === "t3-nachricht-1").gelesen_am).toBeFalsy();
  });

  it("sous AUS le même geste ne touche que SA cloche (contre-épreuve)", async () => {
    await notificationsRepository.markGelesen(WER.fuhrpark, "fz-tuev-anfrage:fz-t3-1");
    const l = await notificationsRepository.list(WER.fuhrpark);
    expect(l.find((x) => x.id === "fz-tuev-anfrage:fz-t3-1").gelesen_am).toBeTruthy();
    expect(l.find((x) => x.id === "fz-tuev:fz-t3-1:2027-01-31:30:dispo:fuhrpark").gelesen_am).toBeFalsy();
  });
});

describe("⑨ hygiène du fichier", () => {
  const src = lies(QUELLE);
  it("aucun import (la Glocke est dans le paquet de base), pas de lookbehind, ni horloge ni hasard", () => {
    expect(src).not.toMatch(/^\s*import\s/m);
    expect(src).not.toMatch(/\(\?<[=!]/);
    expect(src).not.toMatch(/Date\.now|new Date|Math\.random|localStorage|fetch\(/);
  });
  it("la jumelle SQL cite chaque type vivant et son préfixe ; la ligne d'accroche est UNE ligne, marquée du lot", () => {
    const sql = lies(MIGRATION);
    for (const t of EINMAL_GLOCKE_TYPEN) expect(sql, t).toContain(`'${t}'`);
    expect(sql).not.toContain("'fahrzeug_tuev'");                            // décision 73, au serveur aussi
    for (const m of src.matchAll(/praefix: "([^"]+)"/g)) expect(sql, m[1]).toContain(`'${m[1]}'`);
    const repo = lies("src/modules/notifications/repository.js").split("\n").filter((z) => /signalEinmal/.test(z));
    expect(repo).toHaveLength(1);
    expect(repo[0]).toContain("lot T3");
    expect(repo[0]).toContain("signalEinmalAnbringen(_notificationsRepositoryRoh, schalterKarteAn, gesteHalten, glockeSicht)");
  });
});
