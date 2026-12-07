// ============================================================
//  M3-P2 (07.12) — LOT 2 : LA BATTERIE « AVANT » DU CLIENT (clé netz:profil_teile_1206 AUS).
//  N'utilise QUE l'API qui existait à la base bdf5f78bde (prod ea13d86761 + lot 1) : ablauf.js, MeineAblaufSchritte,
//  AblaufVerwaltung. Les ENTRÉES portent des parties (`teile`, tâches « …:teil_<k> », champs `teil` / `wartetAufTeile`) :
//  la même batterie, jouée sur l'arbre de la base et sur cette branche, doit rendre le MÊME md5 (profil-teile-1207.test.jsx).
//  Données inventées (ids « u-… »), aucun nom de personne réelle, aucune donnée de paie.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import crypto from "node:crypto";
import {
  ablaufKopie, ablaufNutzlast, schritteAusFormular, ablaufPruefen, folgeAufgabeEntwurf, folgeAufgabeId,
  meineFolgeAufgaben, weitergabePruefen, folgeLage, folgeNrVonAufgabe, imProfilErledigt,
} from "../ablauf.js";
import MeineAblaufSchritte from "../components/MeineAblaufSchritte.jsx";
import AblaufVerwaltung from "../components/AblaufVerwaltung.jsx";

export const F = [{ id: "verwaltung", name: "Verwaltung" }, { id: "einsatzleitung", name: "Einsatzleitung" }, { id: "rechnungswesen", name: "Rechnungswesen" }];
export const TEILE = Object.freeze([{ profil: "verwaltung", titel: "Antrag prüfen", frist_werktage: 1 }, { profil: "teamleiter", titel: "Team informieren", frist_werktage: 2 }]);
export const MODELL_T = { id: "urlaub_teile", name: "Urlaub (Teile)", version: 2, archiviert: false,
  schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Antrag bearbeiten", frist_werktage: 1, teile: TEILE },
    { nr: 2, funktion_id: "einsatzleitung", titel: "Mit dem Wochenplan abgleichen", frist_werktage: 2 },
    { nr: 3, funktion_id: "rechnungswesen", titel: "Rechnung schreiben", frist_werktage: 3,
      teile: [{ profil: "lnb", titel: "LN", frist_werktage: 1 }, { profil: "projektmanager", titel: "PM", frist_werktage: 1 }] }] };
/** Un dossier né sous la clé AN (sa copie figée garde les parties), relu clé AUS. */
const kopie = (m) => ({ modell: { id: m.id, version: m.version, name: m.name },
  schritte: m.schritte.map((s) => ({ ...s, funktion_name: (F.find((f) => f.id === s.funktion_id) || {}).name || s.funktion_id })) });
export const KETTE_T = { id: "funktion_folge:urlaub_teile:kw_50", kette: "funktion_folge", abgebrochen: null,
  kontext: { folge: kopie(MODELL_T), anlass: "KW 50" },
  schritte: [{ code: "folge_1", stand: "erledigt" }, { code: "folge_2", stand: "offen" }, { code: "folge_3", stand: "offen" }] };
const id = (n, k) => `${folgeAufgabeId(KETTE_T.id, n)}${k ? `:teil_${k}` : ""}`;
export const T_TEIL1 = { id: id(1, 1), status: "erledigt", refTabelle: "ketten", refId: KETTE_T.id, besitzerId: null, besitzerRolle: "verwaltung", erledigtAm: "2026-12-07T09:00:00.000Z", deadline: "2026-12-08" };
export const T_TEIL2 = { id: id(1, 2), status: "zugewiesen", refTabelle: "ketten", refId: KETTE_T.id, besitzerId: null, besitzerRolle: "teamleiter", deadline: "2026-12-09" };
export const T_ZWEI = { id: id(2), status: "zugewiesen", refTabelle: "ketten", refId: KETTE_T.id, besitzerId: "u-el", abhaengigVon: id(1, 2), deadline: "2026-12-10" };

export const md5 = (x) => crypto.createHash("md5").update(typeof x === "string" ? x : JSON.stringify(x)).digest("hex");
const sicher = (f) => { try { return f(); } catch (e) { return `throw ${e && e.message}`; } };

/** La batterie pure + trois rendus. Rien n'est lu au réseau. */
export function vorherBatterie() {
  const todos = [T_TEIL1, T_TEIL2, T_ZWEI];
  const r = {
    kopie: ablaufKopie(MODELL_T, F),
    nutzlast: ablaufNutzlast(MODELL_T),
    formular: schritteAusFormular(MODELL_T.schritte),
    pruefen: ablaufPruefen(MODELL_T, { funktionen: F }),
    entwurf: sicher(() => folgeAufgabeEntwurf({ kette: KETTE_T, nr: 1, empfaengerId: "u-vw", heute: "2026-12-07", teil: 2, rolle: null })),
    entwurf3: sicher(() => folgeAufgabeEntwurf({ kette: KETTE_T, nr: 3, empfaengerId: "u-ln", heute: "2026-12-07", vorgaengerId: T_ZWEI.id })),
    nr: todos.map((t) => folgeNrVonAufgabe(t)),
    meine_tl: meineFolgeAufgaben(todos, "u-tl", ["teamleiter"]),
    meine_el: meineFolgeAufgaben(todos, "u-el", ["einsatzleiter"]),
    erledigt_vw: imProfilErledigt(todos, ["verwaltung"], "2026-12-01"),
    pruefen_teil: weitergabePruefen({ kette: KETTE_T, aufgabe: T_TEIL2, kontoId: "u-tl", rollen: ["teamleiter"] }),
    pruefen_el: weitergabePruefen({ kette: KETTE_T, aufgabe: T_ZWEI, kontoId: "u-el", rollen: ["einsatzleiter"] }),
    lage: folgeLage(KETTE_T, todos),
  };
  const schritte = KETTE_T.kontext.folge.schritte;
  const start = [{ aufgabe: T_TEIL2, nr: 1, anzahl: 3, name: MODELL_T.name, schritt: schritte[0], naechster: null,
    teil: { k: 2, anzahl: 2, profil: "teamleiter", titel: "Team informieren" }, wartetAufTeile: [1] },
  { aufgabe: T_ZWEI, nr: 2, anzahl: 3, name: MODELL_T.name, schritt: schritte[1], naechster: schritte[2] }];
  r.meine_html = renderToStaticMarkup(createElement(MeineAblaufSchritte, { heute: "2026-12-07", ich: { kontoId: "u-tl", name: "Person A", drole: "teamleiter" },
    gesten: { meine: async () => ({ schritte: [] }) }, start }));
  r.verwaltung_html = renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-12-07", ich: { kontoId: "u-gf", name: "Person GF", drole: "chefin" },
    repo: {}, gesten: {}, stamm: {}, netz: false, leitstand: false, qe: false }));
  r.form_html = renderToStaticMarkup(createElement(AblaufVerwaltung, { heute: "2026-12-07", ich: { kontoId: "u-gf", name: "Person GF", drole: "chefin" },
    repo: {}, gesten: {}, stamm: {}, netz: false, leitstand: false, qe: false, start: { form: { ...MODELL_T, neu: false } } }));
  return r;
}
