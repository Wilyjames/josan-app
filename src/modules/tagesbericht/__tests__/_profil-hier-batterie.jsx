// ============================================================
//  PROFIL-DEV (06.12) — LOT 1 : LA BATTERIE « HIER » DU CLIENT (clé netz:profil_empfang_1206 AUS).
//  N'utilise QUE l'API qui existait à la prod 8de12a0ec2 (ablauf.js, MeineAblaufSchritte, AblaufVerwaltung) : la même
//  batterie, jouée sur l'arbre de la prod et sur cette branche, doit rendre le MÊME md5 (profil-empfang-1206.test.jsx).
//  Données inventées (ids « u-… », aucun nom de personne réelle, aucune donnée de paie).
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import crypto from "node:crypto";
import {
  ablaufKopie, ablaufNutzlast, schritteAusFormular, ablaufPruefen, folgeAufgabeEntwurf, folgeAufgabeId,
  meineFolgeAufgaben, weitergabePruefen, folgeLage,
} from "../ablauf.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";

export const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "personal_lohn", name: "Personal & Lohn" }];
export const MODELL_P = { id: "urlaub_banc", name: "Urlaub (Banc)", version: 3, archiviert: false,
  schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Antrag prüfen", frist_werktage: 1, profil: "teamleiter" },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Mit dem Wochenplan abgleichen", frist_werktage: 2 },
    { nr: 3, funktion_id: "personal_lohn", titel: "Für die Lohnabrechnung vermerken", frist_werktage: 3, profil: "lohn" }] };
export const KETTE = { id: "funktion_folge:urlaub_banc:kw_50", kette: "funktion_folge", abgebrochen: null,
  kontext: { folge: ablaufKopie(MODELL_P, F), anlass: "KW 50" },
  schritte: [{ code: "folge_1", stand: "offen" }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] };
export const T_PERSON = { id: folgeAufgabeId(KETTE.id, 2), status: "zugewiesen", refTabelle: "ketten", refId: KETTE.id, besitzerId: "u-el", deadline: "2026-12-09" };
export const T_PROFIL = { id: folgeAufgabeId(KETTE.id, 1), status: "zugewiesen", refTabelle: "ketten", refId: KETTE.id, besitzerId: null, besitzerRolle: "teamleiter", deadline: "2026-12-08" };
export const T_PROFIL_FERTIG = { ...T_PROFIL, id: folgeAufgabeId(KETTE.id, 3), status: "erledigt", besitzerRolle: "lohn", erledigtAm: "2026-12-07T09:00:00.000Z" };

export const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex");

const sicher = (f) => { try { return f(); } catch (e) { return `throw ${e && e.message}`; } };

/** La batterie pure + les deux rendus d'ouverture. Rien n'est lu au réseau. */
export function hierBatterie() {
  const todos = [T_PERSON, T_PROFIL, T_PROFIL_FERTIG];
  const r = {
    kopie: KETTE.kontext.folge,
    nutzlast: ablaufNutzlast(MODELL_P),
    formular: schritteAusFormular(MODELL_P.schritte),
    pruefen: ablaufPruefen(MODELL_P, { funktionen: F }),
    pruefen_ohne: ablaufPruefen({ ...MODELL_P, schritte: MODELL_P.schritte.map((s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== "profil"))) }, { funktionen: F }),
    entwurf: sicher(() => folgeAufgabeEntwurf({ kette: KETTE, nr: 2, empfaengerId: "u-el", von: "Person A", drole: "teamleiter", heute: "2026-12-07", vorgaengerId: T_PROFIL.id })),
    meine_el: meineFolgeAufgaben(todos, "u-el", ["einsatzleiter"]),
    meine_tl: meineFolgeAufgaben(todos, "u-tl", ["teamleiter"]),
    pruefen_tl: weitergabePruefen({ kette: KETTE, aufgabe: T_PROFIL, kontoId: "u-tl", rollen: ["teamleiter"] }),
    pruefen_el: weitergabePruefen({ kette: KETTE, aufgabe: T_PERSON, kontoId: "u-el", rollen: ["einsatzleiter"] }),
    lage: folgeLage(KETTE, todos),
  };
  const start = [{ aufgabe: T_PERSON, nr: 2, anzahl: 3, name: KETTE.kontext.folge.modell.name, schritt: KETTE.kontext.folge.schritte[1], naechster: KETTE.kontext.folge.schritte[2] },
    { aufgabe: T_PROFIL, nr: 1, anzahl: 3, name: KETTE.kontext.folge.modell.name, schritt: KETTE.kontext.folge.schritte[0], naechster: KETTE.kontext.folge.schritte[1] }];
  r.meine_html = renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-tl", name: "Person A", drole: "teamleiter" },
    gesten: { meine: async () => ({ schritte: [] }) }, start }));
  r.verwaltung_html = renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-12-07", ich: { kontoId: "u-gf", name: "Person GF", drole: "chefin" },
    repo: {}, gesten: {}, stamm: {}, netz: false, leitstand: false, qe: false }));
  return r;
}
