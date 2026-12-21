// ============================================================
//  DÉFAUT n°279 — LE TROISIÈME ÉCRAN MONTRAIT UN NUMÉRO SANS ARGENT
//
//  MESURE EN PRODUCTION (19.08.2026, chunk index-BQF7cRSz.js, profil
//  Geschäftsführung, KW 34 · 17.08-23.08.26, chantier P-TEST17-STORNO) :
//  250,00 € saisis par la porte « 2 · Manuell — Betrag für Einsatzzeitraum
//  eintragen » de la carte Kosten & Erlöse.
//
//    ① Kosten & Erlöse ▸ carte : ⬇ 250,00 € · ⬆ 88,00 € · GEWINN 162,00 €
//       (le sol était 0 MIT ERLÖS · 0,00 € · VERLUST -88,00 €) ;
//    ② Baustellen-Postfach ▸ RECHNUNG : « P-N279-M · MANUELL ERFASST ·
//       250,00 € · BEZAHLT · ma-4@example.invalid » (OHNE RE 2 → 1) ;
//    ③ LN ▸ Rechnungen : ZUGEORDNET 0/5 → 1/5, la ligne apparaît bien —
//       « P-TEST17-STORNO · NR. P-N279-M · nicht im Register · manuell ·
//       ma-4@example.invalid · RE ✓ » — mais SANS UN SEUL EURO. Le nombre
//       250 n'existait nulle part sur cet écran (6 occurrences, toutes dans
//       la liste déroulante du Rechnungsausgang).
//
//  FAMILLE (ii) — une valeur que personne ne relit. Le montant existe, il a
//  déjà une autorité unique (`lib/geld.js#manuelleRechnungenFuer`, posée au
//  n°278), deux écrans la lisent ; `rechnungAbgleich` ne lisait `betrag` que
//  dans `regByNr` (le Rechnungsausgang importé), et `RechnungAbgleich.jsx`
//  ne rendait `eur(e.betrag)` que si `imRegister`.
//
//  DÉCISION, avec son motif (Wortlaut 155 : « une seule autorité, lue par
//  les TROIS écrans » · « tout écart doit être VISIBLE, jamais résolu en
//  silence ») : les DEUX à la fois — l'euro s'affiche ET « manuell erfasst /
//  nicht im Register » reste écrit. La 3ᵉ option (ignorer légitimement la
//  recette manuelle) est refusée : l'écran qui GÈRE les Rechnungen serait le
//  seul à taire l'argent que les deux autres montrent.
//
//  LES VALEURS ATTENDUES viennent du Wortlaut et de la MESURE en production
//  (250,00 € · 88,00 € · le jeudi 20.08.2026), jamais du code corrigé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { buildGeld, manuelleRechnungenFuer } from "../../../lib/geld.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { rechnungAbgleich, zugeordnetListe, offenListe } from "../rechnung.js";
import { euroOderStrich } from "../../../lib/format.js";

const TAG = "17.08-23.08.26";
const BAUSTELLE = "P-TEST17-STORNO";
const NACHBAR = "P-TEST48-ZUSCHLAG";
const NR = "P-N279-M";
const AKTEUR = "ma-4@example.invalid";
const TAG_ISO = "2026-08-20";          // le jeudi d'Einsatz — ce que la carte pré-remplit

/** La semaine mesurée : deux chantiers, un jour d'Einsatz chacun. */
function woche({ rechnr = "", rechnrNachbar = "" } = {}) {
  const b = emptyBlock();
  b.titles[3] = BAUSTELLE;
  b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "DB Infra Go" };
  b.rechnr = rechnr;
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[3] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };

  const c = emptyBlock();
  c.titles[6] = NACHBAR;
  c.days[6] = { ...c.days[6], uhrzeit: "07:00-14:30", kunde: "DB Infra Go" };
  c.rechnr = rechnrNachbar;
  c.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  c.pers[0].perDay[6] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };

  return { tag: TAG, monday: new Date(2026, 7, 17).toISOString(), blocks: [b, c] };
}
const daten = (o) => ({
  stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
  weeks: [woche(o)],
});

/** La facture saisie À LA MAIN, telle que la porte « 2 · Manuell » l'écrit. */
const manuelleZeile = (over = {}) => ({
  id: "man-279", nr: NR, anr: "", baustelle: BAUSTELLE,
  betrag: 250, datum: "2026-08-19", von: TAG_ISO, bis: TAG_ISO, bezahlt: true, ...over });

/** Une ligne du Rechnungsausgang importé — l'AUTRE canal, celui qui marchait. */
const registerZeile = (over = {}) => ({
  nr: "RK-2026-9", anr: "", netto: 300, brutto: 357, eingB: 357, eingNetto: 300,
  offen: 0, status: "bez.", kunde: "DB Infra Go", baustelle: BAUSTELLE,
  datum: "2026-08-19", jahr: 2026, ...over });

const LEER_REG = { stand: "19.08.26", rows: [] };
/** Le sidecar d'audit tel que la porte manuelle l'écrit (`bestätigt` + `von`). */
const zuordnungSidecar = { [`${TAG}|0`]: { bestaetigt: true, manuell: true, von: AKTEUR, nr: NR, betrag: 250 } };

const eintragVon = (erg, titel) => erg.eintraege.find((e) => e.title === titel);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ============================================================
//  UNIT — la règle du module par sa surface exportée
//  (`modules/ln/rechnung.js#rechnungAbgleich`).
// ============================================================
describe("n°279 · UNIT — le rapprochement sait lire les deux canaux", () => {
  it("① une recette SAISIE À LA MAIN porte son montant jusqu'au rapprochement", () => {
    const d = daten({ rechnr: NR });
    const erg = rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, { rechnungen: [manuelleZeile()] });
    const e = eintragVon(erg, BAUSTELLE);
    expect(e.klasse, "le chantier est rapproché, comme à l'écran").toBe("zugeordnet");
    expect(e.betrag, "les 250,00 € mesurés en production").toBe(250);
    expect(e.imRegister, "elle n'est PAS au Rechnungsausgang, et le dire reste juste").toBe(false);
    expect(e.manuellErfasst, "l'écart est nommé, pas résolu en silence").toBe(true);
  });

  it("② la voie du REGISTRE ne change pas d'un centime", () => {
    const d = daten({ rechnr: "RK-2026-9" });
    const reg = { stand: "19.08.26", rows: [registerZeile()] };
    const e = eintragVon(rechnungAbgleich(d.weeks[0], reg, {}, d, { rechnungen: [manuelleZeile()] }), BAUSTELLE);
    expect(e.betrag, "le netto encaissé du registre").toBe(300);
    expect(e.imRegister).toBe(true);
    expect(e.manuellErfasst, "une facture du registre n'est pas « manuell erfasst »").toBeFalsy();
  });

  it("③ un numéro qu'AUCUN des deux canaux ne porte ne reçoit pas de montant inventé", () => {
    const d = daten({ rechnr: "99999" });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, {}, d, { rechnungen: [manuelleZeile()] }), BAUSTELLE);
    expect(e.klasse).toBe("zugeordnet");
    expect(e.betrag, "rien à lire → rien à écrire").toBe(null);
    expect(e.manuellErfasst).toBeFalsy();
  });

  it("④ la recette manuelle du VOISIN ne déborde pas sur ce chantier", () => {
    const d = daten({ rechnr: NR, rechnrNachbar: NR });
    const erg = rechnungAbgleich(d.weeks[0], LEER_REG, {}, d, { rechnungen: [manuelleZeile()] });
    expect(eintragVon(erg, BAUSTELLE).betrag).toBe(250);
    const v = eintragVon(erg, NACHBAR);
    expect(v.betrag, "le même numéro posé ailleurs ne s'y paie pas tout seul").toBe(null);
    expect(v.manuellErfasst).toBeFalsy();
  });

  it("⑤ deux saisies du MÊME numéro sur le MÊME chantier s'additionnent", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile(), manuelleZeile({ id: "man-279b", betrag: 50 })] };
    expect(eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, {}, d, fin), BAUSTELLE).betrag).toBe(300);
  });

  it("⑥ sans `fin` du tout (appel à 4 arguments), le module tient debout", () => {
    const d = daten({ rechnr: NR });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, {}, d), BAUSTELLE);
    expect(e.klasse).toBe("zugeordnet");
    expect(e.betrag).toBe(null);
    expect(e.manuellErfasst).toBeFalsy();
  });
});

// ============================================================
//  KETTE — les VRAIS modules voisins, dans les DEUX directions.
//    amont   : lib/geld.js (l'autorité que la carte du Kasten écrit et lit)
//              → modules/ln/rechnung.js
//    aval    : modules/ln/rechnung.js → les listes que l'écran rend
//              (`zugeordnetListe` / `offenListe` / `bilanz`)
// ============================================================
describe("n°279 · KETTE — l'euro de la carte est l'euro du LN", () => {
  it("⑦ AMONT — `manuelleRechnungenFuer` (carte + Postfach) et le LN disent le MÊME montant", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile()] };
    // Ce que lisent la carte Kosten & Erlöse et le Baustellen-Postfach :
    const fuerDieKarte = manuelleRechnungenFuer(fin, { title: BAUSTELLE, anrs: [] });
    expect(fuerDieKarte.map((r) => r.nr)).toEqual([NR]);
    // Ce que lit le module LN — SINGLE_SOURCE : un seul euro, trois fenêtres.
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, fin), BAUSTELLE);
    expect(e.betrag).toBe(fuerDieKarte[0].betrag);
  });

  it("⑧ AMONT — l'argent de la carte (buildGeld) et l'argent du LN sont le même euro", () => {
    const d = daten({ rechnr: NR });
    const fin = { rechnungen: [manuelleZeile()] };
    const G = buildGeld(d, fin, { rechnreg: LEER_REG });
    const erloesGesamt = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesGesamt, "les 250,00 € que la carte affiche en ⬇ EINNAHMEN").toBe(250);
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, fin), BAUSTELLE);
    expect(e.betrag, "MONEY : aucun euro perdu, inventé ni compté deux fois").toBe(erloesGesamt);
  });

  it("⑨ AVAL — le chantier QUITTE « OHNE RECHNUNG » et ENTRE dans « ZUGEORDNET », avec son montant", () => {
    const d0 = daten();                       // sol : aucun numéro posé
    const sol = rechnungAbgleich(d0.weeks[0], LEER_REG, {}, d0, { rechnungen: [] });
    expect(offenListe(sol.eintraege).map((e) => e.title)).toContain(BAUSTELLE);
    expect(zugeordnetListe(sol.eintraege).length, "ZUGEORDNET (0), comme mesuré").toBe(0);

    const d1 = daten({ rechnr: NR });          // après la saisie manuelle
    const apres = rechnungAbgleich(d1.weeks[0], LEER_REG, zuordnungSidecar, d1, { rechnungen: [manuelleZeile()] });
    const zug = zugeordnetListe(apres.eintraege);
    expect(zug.map((e) => e.title), "ZUGEORDNET (1), comme mesuré").toEqual([BAUSTELLE]);
    expect(zug[0].betrag, "et l'écran a enfin de quoi écrire l'euro").toBe(250);
    expect(offenListe(apres.eintraege).map((e) => e.title))
      .not.toContain(BAUSTELLE);
  });

  it("⑩ AVAL — les compteurs de l'écran bougent d'exactement un cran", () => {
    const d0 = daten();
    const sol = rechnungAbgleich(d0.weeks[0], LEER_REG, {}, d0, { rechnungen: [] });
    const d1 = daten({ rechnr: NR });
    const apres = rechnungAbgleich(d1.weeks[0], LEER_REG, zuordnungSidecar, d1, { rechnungen: [manuelleZeile()] });
    expect(sol.bilanz.gesamt).toBe(apres.bilanz.gesamt);
    expect((apres.bilanz.zugeordnet || 0) - (sol.bilanz.zugeordnet || 0)).toBe(1);
    expect((sol.bilanz.offen || 0) - (apres.bilanz.offen || 0)).toBe(1);
  });

  it("⑪ AVAL — ce que l'écran écrira : le montant, PUIS l'écart, PUIS l'auteur", () => {
    // Reproduit la composition de RechnungAbgleich.jsx sans React : le rendu
    // doit porter les TROIS faits — sinon l'écart redevient muet.
    //
    // ⚠ 20.08 · n°286 — CETTE LIGNE PORTAIT LE DÉFAUT COMME ATTENDU. Ce miroir
    // recopiait le `Math.round` du composant et attendait « 250 € » ; sur les
    // 250,00 € mesurés au n°279 l'arrondi ne se voyait pas, et le banc a donc
    // BÉNI le format faux. Il lit désormais la MÊME autorité que l'écran.
    const d = daten({ rechnr: NR });
    const e = eintragVon(rechnungAbgleich(d.weeks[0], LEER_REG, zuordnungSidecar, d, { rechnungen: [manuelleZeile()] }), BAUSTELLE);
    const zeile = [
      euroOderStrich(e.betrag) !== "—" ? euroOderStrich(e.betrag) : null,
      e.imRegister ? "im Register" : (e.manuellErfasst ? "manuell erfasst · nicht im Register" : "nicht im Register"),
      e.bestaetigt && e.zrec ? e.zrec.von : null,
    ].filter(Boolean).join(" · ");
    expect(zeile).toBe("250,00 € · manuell erfasst · nicht im Register · " + AKTEUR);
  });
});
