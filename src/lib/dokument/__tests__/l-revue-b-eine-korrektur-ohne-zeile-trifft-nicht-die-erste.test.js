// ============================================================
//  l-revue-b (11.11.2026) · n°48 — UNE CORRECTION QUI NE NOMME PAS SA LIGNE
//  NE CORRIGE PAS LA PREMIÈRE.
//
//  `korrekturPruefenAlle` promet, dans sa propre docstring : « LA LISTE DES
//  MODIFICATIONS, TRIÉE ET JUGÉE, avant la moindre écriture ». Elle lisait la
//  ligne par `Number(a.zeile)` — et `Number("")`, `Number(null)`,
//  `Number(false)`, `Number([])` valent **0**. Un ordre qui ne nomme PAS sa
//  ligne corrigeait donc la PREMIÈRE ligne de la feuille, sans un mot.
//
//  ET C'EST UNE FORME QUE LE MODULE INVITE LUI-MÊME : `art` est déduit de la
//  présence de `tabelle` (`const art = txt(a.art) || (txt(a.tabelle) ? ZELLE :
//  FELD)`), donc `{ tabelle, feld, wert }` est un ordre complet à ses yeux —
//  et il tombe sur la ligne 0.
//
//  CE QUI A ÉTÉ MESURÉ (sonde pure, vrai FWD de `lnwEntwurf` : ligne 0 = ANNA
//  BEISPIEL, ligne 1 = BERT BEISPIEL, ligne 2 = la ligne vide du vordruck) —
//  l'ordre « von = 07:30 » sur `blatt1` :
//
//    zeile        avant                               après
//    0 / 1 / "1"  écrit la bonne ligne                inchangé
//    « »          **ÉCRIT la ligne 0 — ANNA**         refus `unbekannte_zeile`
//    null         **ÉCRIT la ligne 0 — ANNA**         refus `unbekannte_zeile`
//    false        **ÉCRIT la ligne 0 — ANNA**         refus `unbekannte_zeile`
//    []           **ÉCRIT la ligne 0 — ANNA**         refus `unbekannte_zeile`
//    undefined    `NaN` → `zelleSetzen` refusait      refus ici, plus tôt
//    1.5 / "2abc" `zelleSetzen` refusait              refus ici, plus tôt
//    99           `zelleSetzen` refuse (hors borne)   INCHANGÉ : c'est SA règle
//
//  C'est la famille de BUGS-947/S069-5, que la maison a déjà nommée ailleurs :
//  « `Number("")` n'est plus lundi ». Ici, ce n'était pas un jour : c'était les
//  heures d'un salarié sur une feuille qui part chez le donneur d'ordre.
//
//  LA BORNE DE LA TABLE RESTE À `zelleSetzen` — une règle, un seul propriétaire.
//  Ce banc le vérifie (cas ④) : `99` passe ici et se heurte là-bas, sous le
//  MÊME code de refus.
// ============================================================
import { describe, it, expect } from "vitest";
import { korrekturPruefenAlle } from "../korrektur.js";
import { normDokument, zelleSetzen, dokumentZelle, zeilenIndex, Z_ZURUECK } from "../objekt.js";
import { lnwEntwurf, lnwPerioden } from "../../lnw.js";
import { normKunde, LNW_FWD } from "../../kunden.js";

const einsatz = (name) => ({ id: name, datum: "2099-01-05", name, funktion: "150 SA",
  zweitfunktion: "", von: "06:00", bis: "14:00", status: "", sid: null });

/** Un vrai FWD : deux salariés, puis la ligne vide du vordruck. */
function fwd() {
  const r = lnwEntwurf({
    kunde: normKunde({ name: "Beispiel Bahnbau", lnwTyp: LNW_FWD }),
    periode: lnwPerioden({ von: "2099-01-05", bis: "2099-01-06" })[0],
    einsaetze: [einsatz("Anna Beispiel"), einsatz("Bert Beispiel")],
    kopf: { baustelle: "Ost" }, baustelleKey: "2099-01|0",
  });
  expect(r.refus, JSON.stringify(r.refus)).toBeUndefined();
  return { gabarit: r.gabarit, dokument: normDokument({ ...r.entwurf, id: "d1", zustand: Z_ZURUECK }) };
}
const STEMPEL = { am: "2026-11-11T10:00:00.000Z", von: "LN-Manager" };
const ordre = (zeile) => {
  const o = { art: "zelle", tabelle: "blatt1", feld: "von", wert: "07:30" };
  if (zeile !== undefined) o.zeile = zeile;
  return o;
};

describe("n°48 · une correction sans ligne ne corrige pas la première", () => {
  it("① l'ordre que le module invite — `{ tabelle, feld, wert }`, sans ligne — est REFUSÉ", () => {
    const { gabarit, dokument } = fwd();
    expect(dokument.tabellen.blatt1.map((z) => z && (z.name || (z.leer ? "(leer)" : "?"))))
      .toEqual(["ANNA BEISPIEL", "BERT BEISPIEL", "(leer)"]);
    const g = korrekturPruefenAlle(gabarit, dokument, [{ tabelle: "blatt1", feld: "von", wert: "07:30" }]);
    expect(g.aenderungen, "rien ne doit passer").toBeUndefined();
    expect(g.refus && g.refus.code).toBe("unbekannte_zeile");
  });

  it("② les quatre formes qui valaient ZÉRO sont refusées, et la ligne d'Anna ne bouge pas", () => {
    const { gabarit, dokument } = fwd();
    for (const zeile of ["", null, false, []]) {
      const g = korrekturPruefenAlle(gabarit, dokument, [ordre(zeile)]);
      expect(g.refus && g.refus.code, JSON.stringify(zeile)).toBe("unbekannte_zeile");
    }
    // Et rien n'a été écrit : la ligne 0 porte toujours l'heure du plan.
    expect(dokumentZelle(dokument, "blatt1", 0, "von").wert).toBe("06:00");
  });

  it("③ une vraie ligne se corrige toujours — nombre ou chiffre en texte", () => {
    const { gabarit, dokument } = fwd();
    for (const [zeile, nom] of [[0, "ANNA BEISPIEL"], [1, "BERT BEISPIEL"], ["1", "BERT BEISPIEL"]]) {
      const g = korrekturPruefenAlle(gabarit, dokument, [ordre(zeile)]);
      expect(g.refus, `${JSON.stringify(zeile)} : ${JSON.stringify(g.refus)}`).toBeUndefined();
      const a = g.aenderungen[0];
      expect(a.zeile, "la ligne voyage en NOMBRE").toBe(Number(zeile));
      const w = zelleSetzen(dokument, a.tabelle, a.zeile, a.feld, a.wert, "befund", "ln-manager", STEMPEL);
      expect(w.refus, JSON.stringify(w.refus)).toBeUndefined();
      expect(dokument.tabellen.blatt1[a.zeile].name).toBe(nom);
      expect(dokumentZelle(w.dokument, "blatt1", a.zeile, "von").wert).toBe("07:30");
    }
  });

  it("④ la borne de la table reste la règle de `zelleSetzen` — une règle, un propriétaire", () => {
    const { gabarit, dokument } = fwd();
    // Hors borne : accepté ici (c'est un indice), refusé là-bas, sous le même code.
    const g = korrekturPruefenAlle(gabarit, dokument, [ordre(99)]);
    expect(g.refus, JSON.stringify(g.refus)).toBeUndefined();
    const w = zelleSetzen(dokument, "blatt1", g.aenderungen[0].zeile, "von", "07:30", "befund", "ln-manager", STEMPEL);
    expect(w.refus && w.refus.code).toBe("unbekannte_zeile");
    // Ce qui n'est PAS un indice est refusé ici, plus tôt qu'avant.
    for (const zeile of [1.5, "2abc", -1, "  "]) {
      expect(korrekturPruefenAlle(gabarit, dokument, [ordre(zeile)]).refus?.code, JSON.stringify(zeile))
        .toBe("unbekannte_zeile");
    }
  });

  it("⑤ la ligne VIDE du vordruck garde son refus à elle, et un champ se corrige comme avant", () => {
    const { gabarit, dokument } = fwd();
    expect(korrekturPruefenAlle(gabarit, dokument, [ordre(2)]).refus?.code).toBe("leerzeile_bleibt_leer");
    const g = korrekturPruefenAlle(gabarit, dokument, [{ feld: "b1_sap", wert: "SAP-4711" }]);
    expect(g.refus, JSON.stringify(g.refus)).toBeUndefined();
    expect(g.aenderungen).toEqual([{ art: "feld", feld: "b1_sap", wert: "SAP-4711" }]);
  });

  it("⑥ le juge est UN SEUL corps — `zeilenIndex` — et les deux lectures s'y tiennent", () => {
    // La forme, et rien que la forme : la borne appartient à l'appelant.
    expect([0, 1, 7, "0", "1", " 2 "].map(zeilenIndex)).toEqual([0, 1, 7, 0, 1, 2]);
    expect([undefined, null, "", "  ", false, true, [], [1], {}, 1.5, -1, "-1", "2abc", NaN, Infinity]
      .map(zeilenIndex)).toEqual(Array(15).fill(null));
    expect(zeilenIndex(999), "hors borne reste une FORME valable").toBe(999);

    const { dokument } = fwd();
    // `zelleSetzen` faisait aussi `Number(zeile)` : « » écrivait la ligne 0.
    for (const zeile of ["", null, false, []]) {
      const w = zelleSetzen(dokument, "blatt1", zeile, "von", "07:30", "befund", "ln-manager", STEMPEL);
      expect(w.refus && w.refus.code, JSON.stringify(zeile)).toBe("unbekannte_zeile");
    }
    expect(dokumentZelle(dokument, "blatt1", 0, "von").wert).toBe("06:00");
    // Et `dokumentZelle` ne répond plus la ligne 0 à qui ne demande aucune ligne.
    for (const zeile of ["", null, false, []]) {
      expect(dokumentZelle(dokument, "blatt1", zeile, "von").bekannt, JSON.stringify(zeile)).toBe(false);
    }
  });
});
