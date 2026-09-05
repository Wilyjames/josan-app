// ============================================================
//  SZENARIO S02 · 05.09.2026 — « DAS TOR DER BESTÄTIGUNG (VOLLMACHT §3.4) »
//  LA PROCURATION QUE LA MAISON EXIGEAIT, PUIS OUBLIAIT.
//
//  CE QUE LE TERRAIN DEMANDE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S02) :
//    06:40 — Piotr Kowal n'a pas de téléphone qui charge. Il appelle Nadine.
//    Nadine ouvre l'`Unbestätigt-Board`, ligne Piotr, et confirme PAR
//    PROCURATION §3.4 : elle doit saisir un motif (« telefonisch bestätigt,
//    Akku leer ») ET SON NOM PART AVEC.
//    09:05 — Anja Weber ouvre la `Personalakte` de Piotr : elle voit la
//    confirmation par procuration MENTIONNÉE COMME FAIT, pas comme faute.
//
//    Cellule d'impact attendue : « mention §3.4 sur les 5 lignes de Piotr »,
//    lue « detail de la Schicht, badge », valeur
//    `bestaetigt durch Nadine Roth · §3.4 · telefonisch bestaetigt, Akku leer`.
//    Signature d'échec nommée par le scénario : « un motif §3.4 accepté à vide ».
//
//  LES DEUX DÉFAUTS MESURÉS DANS LE CODE, ET RÉPARÉS ICI :
//
//  ① LE MAGASIN OUBLIAIT (`rueck.js#wendeRueckAn`). Le seul chemin d'écran de
//     la procuration est celui du Board : erfassen → validieren. Les deux
//     portes REFUSENT sans motif ni canal (`rueckwirkendFehler`, appelé par
//     `erfassen` et par `validieren`) — puis l'entrée posée dans `state:conf2`
//     n'en gardait AUCUN : le motif ne survivait qu'à un REFUS
//     (`antwort === "abgelehnt"`), et ni `stellvertretend` ni `erfasst_von`
//     n'étaient écrits. L'autre porte, `kv.antwort`, les écrit depuis R09/A13 :
//     deux chemins pour un même fait, un seul qui s'en souvenait.
//     Conséquence : la Personalakte (`bestaetigungenAkte.js`, construite le
//     04.09 pour lire exactement ces trois champs) affichait « wer hat
//     bestätigt : Piotr Kowal » — une signature que Piotr n'a jamais donnée.
//
//  ② LE NOM ÉTAIT UN RÔLE (`UnbestaetigtBoard.jsx`). `const wer =
//     DROLE_LABEL[drole] || "Disposition"` — cette valeur part dans
//     `erfasstVon` (saisie) et `entschiedenVon` (validation, refus). Or
//     `akteurPerson` (n°159, « un rôle n'est jamais un auteur ») EFFACE tout
//     libellé de rôle : le Verlauf recevait donc `null` et le dossier aurait
//     lu « 🖊 Einsatzleiter · in Vertretung » là où le §3.4 promet un NOM —
//     « le einsatzplanner peut néanmoins confirmer à sa place », à SA place,
//     sous SON nom (befehle.js : « une procuration anonyme n'est pas une
//     procuration : c'est un automate »).
//
//  ③ L'ÉCRAN N'AVAIT PAS LE BADGE (`SchichtBestaetigung.jsx`). Même une entrée
//     complète (chemin `kv.antwort`, Schichttausch) ne se voyait pas : la carte
//     n'affichait qu'une pastille verte identique à celle d'une confirmation
//     donnée en personne, et `status.grund` n'était montré que pour un refus.
//
//  CE BANC NE TOUCHE PAS AU MOIS CLOS, NE SÈME RIEN, N'ÉCRIT PAS AU MAGASIN
//  RÉEL : logique pure + rendu statique du composant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { wendeRueckAn, neueRueckmeldung } from "../rueck.js";
import { statusFuer, fingerprint, schnappschuss } from "../logic.js";
import { bestaetigungenVon } from "../../verwaltung/bestaetigungenAkte.js";
import { akteurPerson } from "../../../lib/verlauf.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const HIER = dirname(fileURLToPath(import.meta.url));
const lies = (p) => readFileSync(join(HIER, p), "utf8");

// La Schicht de Piotr du lundi 07.09.2026, telle que S01 la pose. Le snapshot
// est pris par la MÊME autorité que l'app (`schnappschuss`) : un snapshot écrit
// à la main ferait dire « geändert » à la règle verte pour un champ oublié.
const MONTAG = "2026-09-07";
const EINSATZ = { id: "e-piotr-mo", name: "Piotr Kowal", tag: 0, uhrzeit: "06:00-16:00",
  baustelle: "BS-KETTE-NORD", tp: "Gleis 4", funktion: "100 SI", wirk: { zaehlt: true } };
const SNAP = schnappschuss(EINSATZ, MONTAG);
const MOTIV = "telefonisch bestätigt, Akku leer";

/** Le retour que Nadine transcrit au Board, ligne Piotr : canal `telefon`,
 *  motif obligatoire, son nom dans `erfasst_von`. */
const retourDeNadine = () => neueRueckmeldung({
  tag: "2026-W37", name: "Piotr Kowal", umfang: "woche", antwort: "bestaetigt",
  grund: MOTIV, quelle: "telefon", erfasstVon: "Nadine Roth",
  empfangenAm: "2026-09-07T06:40:00.000Z",
});

describe("S02 ① le magasin — une confirmation par procuration garde son motif, son canal et son nom", () => {
  it("wendeRueckAn pose stellvertretend + erfasst_von + grund sur un « bestätigt » (pas seulement sur un refus)", () => {
    const { schichten, angewendet } = wendeRueckAn({}, retourDeNadine(),
      [{ schichtKey: "b0:t0:p3", snap: SNAP }]);
    expect(angewendet).toEqual(["b0:t0:p3"]);
    const e = schichten["b0:t0:p3"];
    expect(e).toMatchObject({
      st: "bestaetigt", quelle: "telefon",
      stellvertretend: true, erfasst_von: "Nadine Roth", grund: MOTIV,
    });
    // La règle verte n'a pas bougé : l'empreinte de la version confirmée reste.
    expect(e.v).toBe(fingerprint(SNAP));
  });

  it("les CINQ Schichten de Piotr portent la mention — la procuration ne s'applique pas qu'à la première", () => {
    const jours = [0, 1, 2, 3, 4].map((d) => ({ schichtKey: `b0:t${d}:p3`, snap: { ...SNAP } }));
    const { schichten } = wendeRueckAn({}, retourDeNadine(), jours);
    const mentions = Object.values(schichten)
      .filter((e) => e.stellvertretend && e.erfasst_von === "Nadine Roth" && e.grund === MOTIV);
    expect(mentions).toHaveLength(5);
  });

  it("la Personalakte de Piotr lit la procuration comme un FAIT : qui a signé, par quel canal, pourquoi", () => {
    const { schichten } = wendeRueckAn({}, retourDeNadine(),
      [{ schichtKey: "b0:t0:p3", snap: SNAP }]);
    // Forme exacte de `state:conf2` : `${tag}_${namensSchluessel(name)}`.
    const conf2 = { "2026-W37_piotr kowal": { ts: "2026-09-07T06:40:00.000Z", schichten } };
    const [zeile] = bestaetigungenVon(conf2, "Piotr Kowal");
    expect(zeile).toMatchObject({
      st: "bestaetigt", quelle: "telefon",
      stellvertretend: true, erfasstVon: "Nadine Roth", grund: MOTIV,
      baustelle: "BS-KETTE-NORD",
    });
    // Ce que l'écran compte au-dessus du tableau (`bestaetigungen-vertreten`).
    expect(bestaetigungenVon(conf2, "Piotr Kowal").filter((z) => z.stellvertretend)).toHaveLength(1);
  });

  it("une réponse donnée par l'homme lui-même ne devient pas une procuration", () => {
    // Le chemin `kv.antwort` sans `stellvertretend` : rien ne doit s'inventer.
    const eigen = { st: "bestaetigt", ts: "2026-09-07T05:11:00.000Z", quelle: "app",
      v: fingerprint(SNAP), snap: SNAP };
    const st = statusFuer(EINSATZ, MONTAG, null, eigen, true);
    expect(st.st).toBe("bestaetigt");
    expect(st.stellvertretend).toBeFalsy();
  });

  it("statusFuer porte la mention jusqu'à la carte de la Schicht (elle ne s'arrête pas au magasin)", () => {
    const { schichten } = wendeRueckAn({}, retourDeNadine(),
      [{ schichtKey: "b0:t0:p3", snap: SNAP }]);
    const st = statusFuer(EINSATZ, MONTAG, null, schichten["b0:t0:p3"], true);
    expect(st).toMatchObject({ st: "bestaetigt", stellvertretend: true, erfasst_von: "Nadine Roth" });
  });
});

describe("S02 ② le nom, pas le rôle — « une procuration anonyme est un automate »", () => {
  it("la garde n°159 efface tout libellé de rôle : « Einsatzleiter » n'a jamais pu atteindre le dossier", () => {
    // C'est la preuve du défaut : l'ancienne valeur de `wer`.
    expect(akteurPerson(DROLE_LABEL.einsatzleiter)).toBeNull();
    expect(akteurPerson(DROLE_LABEL.teamleiter)).toBeNull();
    // Un nom, lui, passe.
    expect(akteurPerson({ name: "Nadine Roth" })).toBe("Nadine Roth");
  });

  it("le Board ne donne plus un libellé de rôle à signer : il lit l'acteur de session", () => {
    const src = lies("../components/UnbestaetigtBoard.jsx");
    expect(src, "le rôle n'est plus la première source de `wer`")
      .not.toMatch(/const wer = DROLE_LABEL\[drole\] \|\| "Disposition";/);
    expect(src, "l'acteur de session commande, le rôle n'est que le dernier recours")
      .toContain('const wer = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition";');
  });
});

describe("S02 ③ l'écran — la signature qui n'est pas la sienne se voit sur la Schicht", () => {
  const rendu = (status) => renderToStaticMarkup(
    <SchichtBestaetigung e={EINSATZ} status={status} onAntwort={() => {}} busy={false} />);

  it("affiche « bestätigt durch Nadine Roth · §3.4 » ET le motif", () => {
    const html = rendu({ st: "bestaetigt", stellvertretend: true,
      erfasst_von: "Nadine Roth", grund: MOTIV, quelle: "telefon" });
    expect(html).toContain("Nadine Roth");
    expect(html).toContain("§3.4");
    expect(html).toContain(MOTIV);
  });

  it("sans nom transcrit, la carte replie sur « Einsatzplanung » — jamais sur le nom du Mitarbeiter", () => {
    const html = rendu({ st: "bestaetigt", stellvertretend: true, erfasst_von: "", grund: MOTIV });
    expect(html).toContain("§3.4");
    expect(html).not.toContain("Piotr Kowal");
  });

  it("une confirmation donnée en personne n'affiche AUCUNE mention de procuration", () => {
    const html = rendu({ st: "bestaetigt", quelle: "app" });
    expect(html).not.toContain("§3.4");
  });

  it("le refus garde son motif, comme avant (le badge ne l'a pas confisqué)", () => {
    const html = rendu({ st: "abgelehnt", grund: "Familie" });
    expect(html).toContain("Familie");
    expect(html).not.toContain("§3.4");
  });
});
