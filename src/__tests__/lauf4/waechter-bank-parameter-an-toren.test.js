// ============================================================
//  LE WÄCHTER DES PARAMÈTRES DE PORTE (K3-FEHLER-55, #36 6536968364,
//  mesuré par K3-PRÜFER-W)
// ============================================================
//  LE DÉFAUT, ET POURQUOI IL EST SILENCIEUX. Quand une porte reçoit un
//  paramètre qui n'est NI un champ de session (`SITZUNGSFELDER`) NI un champ
//  qu'un geste du Drehbuch porte, `argumenteNachSignatur` ne peut plus remplir
//  la signature. Elle rend `null`, et le rejeu de M4 retombe alors sur
//  `modus: "objet"` : la porte reçoit UN SEUL OBJET FUSIONNÉ au lieu de ses
//  arguments. Elle refuse — et son refus parle d'un DROIT, pas de la cause.
//  C'est le piège que `ecran/beweis.mjs` décrit déjà pour l'adaptateur
//  (« 449 "objet" sur un seul jour ») : la bank accuse un droit là où un
//  paramètre manquait.
//
//  CE BANC GARDE LA SIGNATURE, PAS L'ARITÉ. La différence n'est pas de style :
//  `Function.length` NE COMPTE QUE jusqu'au premier paramètre à valeur par
//  défaut, donc `(akteur, rolle, speicherWache = {})` rend 2 comme
//  `(akteur, rolle)`. Une garde écrite sur `length` est donc AVEUGLE à
//  l'ajout qu'elle croit surveiller. Le second essai ci-dessous épingle ce
//  piège sur une fonction témoin, pour que personne ne refasse ce choix.
//
//  LA POPULATION EST MESURÉE, PAS CHOISIE. On ne garde pas « toutes les
//  portes » : beaucoup sont appelées par un adaptateur (`AUFRUFER`) ou par
//  objet, et là le remplissage par signature n'a rien à prouver. On garde
//  celles que le RELEVÉ du banc montre appelées en `modus: "signature"` —
//  c'est exactement là que le repli silencieux coûte quelque chose. Le relevé
//  est un fait du dépôt, pas une liste écrite à la main : une porte qui entre
//  en signature demain entre dans ce banc le même jour, sans que personne
//  touche ce fichier. AUCUN DROIT, AUCUNE EXEMPTION N'EST ÉCRITE ICI.
//
//  Mesuré sur le socle avant d'être posé : 105 portes gardées, 0 faute.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { balayen } from "../../../scripts/v10/gardes/gate-sweep.mjs";
import {
  argumenteNachSignatur, namenAusDeklaration, parameterNamen,
  AUFRUFER, SITZUNGSFELDER,
} from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const RELEVE_DIR = join("docs", "AUTOPILOT", "VT2609", "LAUF-4");

/** Les portes que le relevé du banc montre appelées EN SIGNATURE. */
function signaturTore() {
  const out = new Set();
  for (const nom of readdirSync(RELEVE_DIR).filter((n) => /^BEWEIS.*\.jsonl$/.test(n))) {
    for (const ligne of readFileSync(join(RELEVE_DIR, nom), "utf8").split("\n")) {
      if (!ligne.trim()) continue;
      let o;
      try { o = JSON.parse(ligne); } catch { continue; }
      if (o.tor && o.aufruf && o.aufruf.modus === "signature") out.add(o.tor);
    }
  }
  return out;
}

/** Tout ce qu'un geste du Drehbuch sait porter pour une porte, réuni. */
function eingabeProTor() {
  const { gesten } = liesDrehbuch(DREHBUCH_DIR);
  const par = new Map();
  for (const g of gesten) {
    if (!g.tor) continue;
    par.set(g.tor, Object.assign(par.get(g.tor) || {}, g.eingabe || {}));
  }
  return par;
}

describe("Wächter · les paramètres d'une porte se remplissent, ou un AUFRUFER le dit", () => {
  it("① aucune porte appelée en signature ne retombe en silence sur modus:objet", () => {
    const tore = new Map(balayen().map((t) => [t.porte, t]));
    const felder = eingabeProTor();
    const fautes = [];
    let gardees = 0;

    for (const porte of [...signaturTore()].sort()) {
      const t = tore.get(porte);
      if (!t) continue;
      const methode = String(porte).split(".").pop();
      const namen = namenAusDeklaration(t.datei, methode);
      // Une signature d'UN seul nom se remplit par l'objet : rien à garder.
      if (!namen || namen.length < 2) continue;
      gardees++;
      // Un adaptateur dédié est l'autre moitié de la règle : il a le droit de
      // construire l'appel lui-même, et c'est alors lui qui porte la preuve.
      if (AUFRUFER[porte]) continue;

      const eingabe = felder.get(porte) || {};
      const ctx = {
        akteur: { name: "Wächter", drole: "master" },
        geste: { id: `waechter:${porte}` },
        tor: { datei: t.datei, methode },
      };
      let args;
      try { args = argumenteNachSignatur(null, eingabe, ctx); } catch { args = null; }
      if (args !== null) continue;

      // LE NOM DU PARAMÈTRE, parce qu'un « ça ne se remplit pas » n'aide
      // personne : la faute se corrige en posant CE champ sur le geste, ou en
      // écrivant un AUFRUFER pour cette porte.
      const coupables = namen.filter(
        (n) => !SITZUNGSFELDER.includes(n) && !Object.prototype.hasOwnProperty.call(eingabe, n),
      );
      fautes.push(
        `${porte} (${t.datei}:${t.zeile}) signature (${namen.join(", ")}) : `
        + `${coupables.length ? `« ${coupables.join(" », « ")} » n'est ni un champ de session ni un champ qu'un geste porte`
          : "la signature ne se remplit pas entièrement"}`
        + " — le rejeu de M4 retomberait sur modus:objet, et la porte parlerait d'un droit au lieu de la cause."
        + " À écrire : poser le champ sur le geste du Drehbuch, ou un AUFRUFER pour cette porte.",
      );
    }

    expect(gardees, "le relevé ne montre plus aucune porte en signature : le banc ne garderait plus rien").toBeGreaterThan(50);
    expect(fautes, `${fautes.length} porte(s) sur ${gardees} gardée(s) :\n${fautes.join("\n")}`).toEqual([]);
  }, 90000);   // un balayage entier de l'app : 38 s mesurées dans la série (4 bancs à la fois) ; le délai, pas la mesure

  it("② la garde lit la LISTE des paramètres, jamais Function.length", () => {
    // Le témoin porte exactement la forme du piège : un troisième paramètre
    // AVEC valeur par défaut, ajouté à une porte qui en avait deux.
    function temoin(akteur, rolle, speicherWache = {}) { return [akteur, rolle, speicherWache]; }

    // CE QUE `length` VOIT — deux. C'est la raison d'être de cet essai : une
    // garde écrite « expect(porte.length).toBe(2) » reste VERTE après l'ajout.
    expect(temoin.length).toBe(2);

    // CE QUE LA LISTE VOIT — les trois, le défaut compris.
    expect(parameterNamen(temoin)).toEqual(["akteur", "rolle", "speicherWache"]);

    // Et le troisième n'est ni un champ de session, ni rien qu'un geste porte :
    // c'est par là que le ① ci-dessus l'attrape.
    expect(SITZUNGSFELDER).not.toContain("speicherWache");
  });
});
