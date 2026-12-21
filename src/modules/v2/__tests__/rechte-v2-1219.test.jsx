// ============================================================
//  C2-RECHTE (E7, plan 1217, compte 2, lot F4) — PREUVE DES DROITS sur les écrans V2 réels, pour les 16 profils.
//  Règles du Chef (PROMPT-COMPTE-2 §2 « Données affichées ») :
//    · un Mitarbeiter n'a JAMAIS de ville à l'écran (ni adresse, ni point de départ, ni téléphone, ni PIN) ;
//    · JAMAIS le motif d'une absence (seulement « abwesend » / « nicht einsetzbar ») ;
//    · JAMAIS un montant de paie ;
//    · TOUT profil du bureau voit les noms des Mitarbeiter (règle du 18.12) ;
//    · un compte Mitarbeiter ne voit que lui-même : sur les vues du bureau, aucun nom, aucun lieu.
//  Méthode : un état réel (même forme que l'app) où l'on PLANTE ces secrets dans les Stammdaten et les Anträge ; chaque
//  écran V2 réel est rendu (clés AN, état déposé) sous chacun des 16 profils (table standard du code, même porte que
//  l'app). Données INVENTÉES. Uniquement un banc : aucun changement de code.
//  Déjà là (non refait) : sicht-1218 (7 profils, fonctions pures + 4 vues), keine-paie (imports), juges-ohne-paie-1218.
//  Ajouté ici : les 9 autres profils, les secrets de Stammdaten (ville, adresse, téléphone, PIN, taux), l'Antrag avec
//  motif, et les 10 montages (Lage, Wochenplan, Dossier, Vergleich, Krise, Echt*) rendus, pas seulement leurs fonctions.
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
// I158i (C2-BANCS-C2-SANS-PAIE, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (_rechte.js / _buehne.jsx → rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";
import { V2_ECRAN_LAGE, V2_ECRAN_WOCHENPLAN, V2_ECRAN_DOSSIER, V2_ECRAN_VERGLEICH, V2_ECRAN_KRISE } from "../ansicht/schalter.js";
import { V2_ECHTE_DATEN } from "../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../anschluss/appStand.js";
import { aktuellerLeser, verdikteSicht, KEIN_RECHT, vergleichSicht, kriseSicht, V2_GELD_SICHT, GELD_PROFILE } from "../anschluss/sicht.js";
import { echteVerdikte } from "../anschluss/echt.js";
import { V2LageKopf } from "../ansicht/V2LageKopf.jsx";
import { V2WochenplanBand } from "../ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../ansicht/V2Vergleich.jsx";
import { V2Krise } from "../ansicht/V2Krise.jsx";
import { EchtWochenplan, EchtDossier, EchtVergleich, EchtKrise } from "../anschluss/EchtAnsicht.jsx";
import { echtStand, PERSONEN } from "../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../anschluss/__tests__/_rechte.js";

const HEUTE = "2026-12-16";
// Les secrets plantés : aucun ne doit sortir, pour aucun profil.
const STADT = "Quellstadt";
const GEHEIM = Object.freeze({
  wohnort: STADT, ort: STADT, stadt: STADT, plz: "99871", adresse: `Lindenweg 3, 99871 ${STADT}`, start: `${STADT} Bahnhof`,
  tel: "0170 5550101", telefon: "0170 5550101", pin: "4711", stundensatz: 17.25, lohnStufe: "Lohnstufe B", iban: "DE00 1234 5678",
});
const VERBOTEN = /Quellstadt|Lindenweg|99871|0170 5550101|4711|17[,.]25|Lohnstufe|DE00 1234|Grippe|Krankmeld|Krank|krank|Arzt|Attest|Urlaub|Lohn|Gehalt|€/;
const stand = () => {
  const s = echtStand();
  s.sd = { mitarbeiter: s.sd.mitarbeiter.map((m) => ({ ...m, ...GEHEIM })) };
  // MA-04 est malade mercredi (Antrag genehmigt, AVEC motif) : la V2 peut dire qu'il manque, jamais pourquoi
  s.antraege = [{ id: "a1", typ: "krank", maId: "e04", name: "Person MA-04", von: HEUTE, bis: HEUTE, status: "genehmigt",
    grund: "Grippe, Krankmeldung vom Arzt", bemerkung: "Attest folgt", kommentar: "Urlaub danach" }];
  return s;
};
const NAMEN = PERSONEN.map(([k]) => `Person ${k}`);

// Les 16 profils de l'app (enum public.rolle → drole) : 15 du bureau, plus le Mitarbeiter.
const PROFILE = Object.values(ROLLE_ZU_DROLE);
const BUERO = PROFILE.filter((p) => p !== "mitarbeiter");

const AN = { [V2_ECRAN_LAGE]: "an", [V2_ECRAN_WOCHENPLAN]: "an", [V2_ECRAN_DOSSIER]: "an", [V2_ECRAN_VERGLEICH]: "an", [V2_ECRAN_KRISE]: "an", [V2_ECHTE_DATEN]: "an" };
const ECRANS = () => [
  ["V2LageKopf", () => r(h(V2LageKopf, { daten: null, faelle: [], heute: HEUTE }))],
  ["V2WochenplanBand", () => r(h(V2WochenplanBand))],
  ["V2Dossier", () => r(h(V2Dossier))],
  ["V2Vergleich", () => r(h(V2Vergleich))],
  ["V2Krise", () => r(h(V2Krise))],
  ["EchtWochenplan", () => r(h(EchtWochenplan))],
  ["EchtDossier", () => r(h(EchtDossier))],
  ["EchtVergleich", () => r(h(EchtVergleich))],
  ["EchtKrise", () => r(h(EchtKrise))],
];

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-16T09:00:00Z")); _appStandLeeren(); schalterLeserSetzen(() => AN); appStandMelden(stand(), { an: () => true }); });
afterAll(() => { vi.useRealTimers(); schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

describe("① les 16 profils de l'app, et la règle du 18.12", () => {
  it("16 profils, dont 15 du bureau ; chacun du bureau a le droit plan (table standard) ; le Mitarbeiter, non", () => {
    expect(PROFILE).toHaveLength(16);
    expect(BUERO).toHaveLength(15);
    for (const p of BUERO) { alsProfil(p); expect(aktuellerLeser().darf.plan, p).toBe(true); }
    alsProfil("mitarbeiter");
    expect(aktuellerLeser().darf).toEqual(Object.fromEntries(Object.keys(aktuellerLeser().darf).map((k) => [k, false])));
  });
  it("l'état planté est bien lu : MA-04 est absent mercredi (le secret est dans les données, pas seulement dans le banc)", () => {
    alsProfil("chefin");
    const v = echteVerdikte(stand(), { heute: HEUTE });
    expect(v.length).toBeGreaterThan(0);
    expect(JSON.stringify(stand())).toMatch(VERBOTEN);
  });
});

describe("② chaque écran V2 réel, sous chaque profil du bureau : les noms, jamais ville, motif ni paie", () => {
  for (const p of BUERO) {
    it(p, () => {
      alsProfil(p);
      const html = ECRANS().map(([n, f]) => [n, f()]);
      for (const [n, x] of html) {
        expect(x, `${p} · ${n}`).not.toMatch(VERBOTEN);
        expect(x, `${p} · ${n}`).not.toContain(KEIN_RECHT);
      }
      const plan = Object.fromEntries(html).EchtWochenplan;
      // la règle du 18.12 : le bureau voit les personnes planifiées, nommées
      for (const k of ["MA-01", "MA-02", "MA-04"]) expect(plan, `${p} voit ${k}`).toContain(k);
      // l'Antrag planté est LU (sinon le banc ne prouverait rien) : MA-04 manque mercredi, dit sans motif
      // (la raison d'un poste s'ouvre au toucher : on la lit par la même porte que l'écran, verdikteSicht)
      const gruende = JSON.stringify(verdikteSicht(echteVerdikte(stand(), { heute: HEUTE }), aktuellerLeser()));
      expect(gruende, `${p} : l'absence se voit`).toMatch(/MA-04 steht im Plan[^"]*nicht einsetzbar/);
      expect(gruende, p).not.toMatch(VERBOTEN);
    });
  }
});

describe("③ le compte Mitarbeiter : sur les vues du bureau, il ne voit personne, aucun lieu", () => {
  it("chaque écran dit le refus ou rien ; aucun nom, aucune Baustelle, aucun secret", () => {
    alsProfil("mitarbeiter");
    const orte = [...new Set(echteVerdikte(stand(), { heute: HEUTE }).map((x) => x.baustelle))];
    for (const [n, f] of ECRANS()) {
      const x = f();
      expect(x, n).not.toMatch(VERBOTEN);
      for (const nm of [...NAMEN, ...PERSONEN.map(([k]) => k)]) expect(x, `${n} · ${nm}`).not.toContain(nm);
      for (const o of orte) expect(x, `${n} · ${o}`).not.toContain(`Baustelle ${o}`);
    }
    for (const V of [EchtWochenplan, EchtDossier, EchtVergleich, EchtKrise]) expect(r(h(V))).toContain(KEIN_RECHT);
  });
  it("sans profil (session non lue) : rien de personnel non plus", () => {
    rechteLeeren();
    for (const [n, f] of ECRANS()) {
      const x = f();
      expect(x, n).not.toMatch(VERBOTEN);
      for (const nm of NAMEN) expect(x, `${n} · ${nm}`).not.toContain(nm);
    }
  });
});

// C2-MUTATION-BANCS (I44) : retirer le filtre des motifs (textFuer · NIE) ou ouvrir l'argent à tout profil (darfGeld) laissait
// ce banc VERT — le moteur ne lit pas le motif de l'Antrag, donc la porte de sortie n'était jamais éprouvée. Ici, les textes
// piégés passent PAR la porte que les écrans Vergleich et Krise appellent (vergleichSicht, kriseSicht), pour les 16 profils.
describe("④ la porte de sortie elle-même : un texte piégé ne passe pas (16 profils)", () => {
  const PIEGE = { grund: "MA-04 Krankmeldung, Attest vom Arzt", zusatz: "Lohn 17,25 € je Std.", kosten: 480, verdikte: [], text: "Mehrkosten 480 €" };
  const VERGLEICH = { quellen: {}, fehlend: [], kopie: true, schreibt: false, varianten: [{ id: "A", ...PIEGE }, { id: "B", grund: "Einsatz prüfen", zusatz: "Ersatz 480 € teurer", verdikte: [] }] };
  const KRISE = { titel: "Krise", rueckfall: "", quellen: {}, fehlend: [], kopie: true, schreibt: false, bedeutung: [{ text: "x", betrag: 480 }],
    plaene: { A: { id: "A", ...PIEGE } }, ereignisse: [{ domaene: "personal", text: "Urlaub bis Freitag" }, { domaene: "personal", text: "Ausfall Mittwoch" }] };
  const MOTIF = /Krank|Attest|Arzt|Urlaub|Lohn|17[,.]25/;
  it("motif d'absence et paie : jamais, pour aucun profil du bureau (clé Geld AUS et AN)", () => {
    for (const geld of ["aus", "an"]) {
      schalterLeserSetzen(() => ({ ...AN, [V2_GELD_SICHT]: geld }));
      for (const p of BUERO) {
        alsProfil(p);
        const L = aktuellerLeser();
        const x = JSON.stringify([vergleichSicht(VERGLEICH, L), kriseSicht(KRISE, L)]);
        expect(x, `${geld} · ${p}`).not.toMatch(MOTIF);
        expect(x, `${geld} · ${p} : le texte neutre passe`).toContain("Ausfall Mittwoch");
      }
    }
  });
  it("clé Geld AN : un montant seulement pour chefin, statistiker, projektmanager ; jamais pour les 12 autres", () => {
    schalterLeserSetzen(() => ({ ...AN, [V2_GELD_SICHT]: "an" }));
    expect([...GELD_PROFILE].sort()).toEqual(["chefin", "projektmanager", "statistiker"]);
    for (const p of BUERO) {
      alsProfil(p);
      const x = JSON.stringify(vergleichSicht(VERGLEICH, aktuellerLeser()));
      if (GELD_PROFILE.includes(p)) expect(x, p).toMatch(/480/);
      else { expect(x, p).not.toMatch(/480|€|"kosten"/); expect(x, p).toContain("Betrag nicht freigegeben"); }
    }
  });
});
