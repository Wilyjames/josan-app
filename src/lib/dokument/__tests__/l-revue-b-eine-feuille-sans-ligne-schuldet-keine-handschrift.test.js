// ============================================================
//  l-revue-b (11.11.2026) · n°44 — UNE FEUILLE SANS LIGNE NE DOIT AUCUNE
//  SIGNATURE À LA MAIN.
//
//  LA RÈGLE, écrite dans `papierPflichten` : « Wortlaut 510 : une ligne signée
//  dans l'app n'est plus une obligation manuscrite. Quand toutes le sont,
//  l'obligation est servie. » Elle se gardait derrière `roh.length &&` — donc
//  une table LUE et VIDE passait par le trou :
//
//    `[{ leer: true }]`  (une ligne vide)  → obligation SERVIE, dossier complet
//    `[]`                (aucune ligne)    → obligation OUVERTE, pour toujours
//
//  Le même fait — « aucune ligne que quiconque puisse signer » — recevait deux
//  réponses opposées.
//
//  CE QUI L'ATTEINT, mesuré par le vrai constructeur. `lnwBlaetter` répond à
//  un plan sans ligne par UNE feuille vide (`leer()`, lnwVordruck.js:420) :
//  `lnwEntwurf` d'un FWD sans Einsatz rend donc `tabellen.blatt1 = []` avec la
//  section `blatt1` au gabarit, et `papierPflichten` y voit
//  `blatt1.unterschrift · zeilen: 0`. Conséquence : l'écran annonce « Von Hand
//  noch offen : Meine Angaben sind vollständig und richtig · Unterschrift
//  Mitarbeiter » pour une feuille qui ne porte AUCUN salarié, le retour au
//  LN-Manager (§3.6 : « le retour déclare les obligations papier encore
//  ouvertes ») la déclare aussi, et le manager part chercher une ligne qui
//  n'existe pas. `dossierVollstaendig` ne peut plus jamais devenir vrai.
//
//  CE QUI NE CHANGE PAS : une table JAMAIS LUE (absente) garde son obligation,
//  `zeilen: null`. « On n'a pas lu la table » n'est pas « la table est vide » —
//  c'est la règle `null` ≠ `[]` de la maison, et elle tient ici aussi.
// ============================================================
import { describe, it, expect } from "vitest";
import { papierPflichten, unterschriftenStand, zonenVon } from "../unterschrift.js";
import { normDokument, Z_ZURUECK } from "../objekt.js";
import { lnwEntwurf, lnwPerioden } from "../../lnw.js";
import { normKunde, LNW_FWD } from "../../kunden.js";

const GAB = {
  id: "banc-gab",
  unterschriften: [{ id: "chef", label: "Vorgesetzter", art: "zone", recht: { art: "profil", drolen: ["einsatzleiter"] } }],
  abschnitte: [{ art: "tabelle", tabelle: "personal", spalten: [
    { feld: "name", label: "Name" },
    { feld: "sig", label: "Unterschrift Mitarbeiter", papierpflicht: "mitarbeiter" },
  ] }],
};
/** Le document du banc. `t === undefined` : la table n'a jamais été lue. */
const dok = (t, unterschriften = []) => normDokument({
  id: "d1", vorlage: "lnw-x", version: 1, zustand: Z_ZURUECK,
  ...(t === undefined ? {} : { tabellen: { personal: t } }),
  unterschriften,
});
const ids = (p) => (p === null ? null : p.map((x) => x.id));
const pflicht = (p, id) => (p || []).find((x) => x.id === id) || null;

/** Un FWD de la période, par le vrai constructeur. */
function fwd(einsaetze) {
  const r = lnwEntwurf({
    kunde: normKunde({ name: "Beispiel Bahnbau", lnwTyp: LNW_FWD }),
    periode: lnwPerioden({ von: "2099-01-05", bis: "2099-01-06" })[0],
    einsaetze, kopf: { baustelle: "Beispielstrecke Ost" }, baustelleKey: "2099-01|0",
  });
  expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
  return { gabarit: r.gabarit, dokument: normDokument({ ...r.entwurf, id: "lnw1", zustand: Z_ZURUECK }) };
}
const EINSATZ = { id: "e1", datum: "2099-01-05", name: "Anna Beispiel", funktion: "150 SA",
  zweitfunktion: "", von: "06:00", bis: "14:00", status: "", sid: null };

describe("n°44 · une feuille sans ligne ne doit rien à la main", () => {
  it("① le vrai FWD sans Einsatz : la feuille vide n'annonce plus une signature de salarié", () => {
    const { gabarit, dokument } = fwd([]);
    expect(dokument.tabellen.blatt1, "lnwBlaetter répond par une feuille vide").toEqual([]);
    const p = papierPflichten(gabarit, dokument);
    expect(pflicht(p, "blatt1.unterschrift"), JSON.stringify(ids(p))).toBeNull();
    // Et ce qui EST une obligation reste une obligation : la case du bloc des
    // signatures que le Bauüberwacher écrit de sa main.
    expect(pflicht(p, "papier-1")).not.toBeNull();
    const st = unterschriftenStand(dokument, zonenVon(gabarit, dokument), { papier: p });
    expect(st.papierOffen.map((x) => x.label).join(" · ")).not.toContain("Unterschrift Mitarbeiter");
  });

  it("② le FWD avec un Einsatz garde son obligation, et elle compte SA ligne", () => {
    const { gabarit, dokument } = fwd([EINSATZ]);
    const p = papierPflichten(gabarit, dokument);
    const u = pflicht(p, "blatt1.unterschrift");
    expect(u, JSON.stringify(ids(p))).not.toBeNull();
    expect(u.zeilen, "une ligne vraie, plus la ligne vide de fin qui ne se signe pas").toBe(1);
  });

  it("③ le même fait, la même réponse : table vide et table d'une seule ligne vide", () => {
    expect(ids(papierPflichten(GAB, dok([])))).toEqual([]);
    expect(ids(papierPflichten(GAB, dok([{ leer: true }])))).toEqual([]);
  });

  it("④ une table JAMAIS LUE garde son obligation : `null` n'est pas `[]`", () => {
    const p = papierPflichten(GAB, dok(undefined));
    expect(ids(p)).toEqual(["personal.sig"]);
    expect(pflicht(p, "personal.sig").zeilen, "inconnu, et pas zéro").toBeNull();
  });

  it("⑤ la règle de Wortlaut 510 ne bouge pas : une ligne signée dans l'app sort de l'obligation", () => {
    const ohne = papierPflichten(GAB, dok([{ name: "Anna Muster" }]));
    expect(pflicht(ohne, "personal.sig").zeilen).toBe(1);
    const mit = papierPflichten(GAB, dok([{ name: "Anna Muster" }], [
      { zone: "zeile:personal:0", name: "Anna Muster", zeit: "2026-11-11T10:00:00.000Z", bild: "data:image/png;base64,AA" },
    ]));
    expect(ids(mit), "servie").toEqual([]);
  });

  it("⑥ sans gabarit lisible, toujours `null` — « on n'a pas lu le modèle »", () => {
    expect(papierPflichten(null, dok([]))).toBeNull();
    expect(papierPflichten({}, dok([]))).toBeNull();
  });
});
