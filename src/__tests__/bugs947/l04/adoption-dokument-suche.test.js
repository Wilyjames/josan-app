// ============================================================
//  BUGS-947 · lot L04 — `src/lib/dokument/suche.js`, PERIMETRE ETENDU
//  (le propriétaire, 16.10.2026 : « adopte berlinInstant dans les trois modules, je
//  t'etends le perimetre »). Ce fichier portait DEUX defauts de familles
//  differentes, et le second n'etait pas dans la commande — il a ete trouve
//  en appliquant le quatrieme piege que le lot L05 avait transmis.
//
//  ① L'EMPRUNT DE MIDI ET L'ANNEE CALENDAIRE (l.137). La recherche par KW
//     construisait `new Date(jour + "T12:00:00")` — midi, pour que l'ecart de
//     fuseau du poste ne fasse pas franchir la frontiere du jour a `isoWeek`.
//     Depuis `9e3ac31a3`, `isoWeek` nomme Europe/Berlin et le contournement
//     n'a plus d'objet. Mais la ligne comparait aussi `dt.getFullYear()` —
//     l'annee CALENDAIRE du jour, pas son annee ISO. Chercher « KW1-2026 » ne
//     trouvait donc PAS une prestation du 30.12.2025, qui est pourtant dans
//     la KW 1 de 2026 : la recherche perdait les jours de la semaine a cheval,
//     chaque 31 decembre. `isoJahr` (nouvel export de dates.js) rend l'annee
//     du JEUDI, par la meme autorite que le numero.
//
//  ② LE PIEGE DE L'ALTERNANCE, VIVANT, DEUX FOIS (l.203 et l.160).
//     `^(R|RE|NR|BELEG|LN)-?` s'arrete au premier membre qui accroche. Comme
//     `-?` peut matcher le VIDE, rien ne force le moteur a revenir en arriere
//     essayer le membre long. Mesure sur le code d'avant :
//         "RE-0112" -> "R-E-0112"      "RE0112" -> "R-E0112"
//     et au repli `endsWith`, le prefixe retire de « RE0112 » etait « R »,
//     laissant chercher « E0112 » au lieu de « 0112 ». RE est le prefixe de
//     facture le plus courant de la maison. Aucune erreur, aucun banc rouge :
//     le code faisait juste autre chose. LA REGLE : le plus LONG passe devant.
//
//  Les deux bancs ci-dessous sont ROUGES sur le code d'avant, sous
//  TZ=Europe/Berlin — ce sont des defauts de logique, pas de fuseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { dokumenteSuchen, sucheVerstehen, SUCH_ART } from "../../../lib/dokument/suche.js";

// Une prestation du mardi 30.12.2025 : KW 1 de 2026, annee CALENDAIRE 2025.
const AN_CHEVAL = {
  id: "e1", anzeige: { belegNr: "RE-0112" },
  leistung: { von: "2025-12-30", bis: "2025-12-30", tage: ["2025-12-30"], sids: [] },
  zeiger: [], dateien: [],
};
// Et une piece rangee sous le numero NU, sans prefixe.
const NUMERO_NU = {
  id: "e2", anzeige: { belegNr: "0112" },
  leistung: { von: "2026-05-11", bis: "2026-05-11", tage: ["2026-05-11"], sids: [] },
  zeiger: [], dateien: [],
};

const ids = (r) => (r.treffer || r || []).map((t) => t.eintrag.id);

describe("suche.js · la semaine a cheval, et le prefixe le plus long", () => {
  it("① « KW1-2026 » trouve le 30.12.2025 : l'annee d'une KW est celle de son jeudi", () => {
    const r = dokumenteSuchen([AN_CHEVAL], "KW1-2026");
    expect(ids(r), "le 30.12.2025 est dans la KW 1 de 2026").toEqual(["e1"]);
  });

  it("① et « KW1-2025 » ne le trouve PAS : l'annee ISO n'est pas l'annee du jour", () => {
    // C'est la contre-mesure : le code d'avant repondait l'inverse des deux.
    expect(ids(dokumenteSuchen([AN_CHEVAL], "KW1-2025"))).toEqual([]);
  });

  it("① la KW sans annee reste la KW nue, et le numero se lit a Berlin", () => {
    expect(ids(dokumenteSuchen([AN_CHEVAL], "KW1"))).toEqual(["e1"]);
    expect(ids(dokumenteSuchen([AN_CHEVAL], "KW53"))).toEqual([]);
  });

  it("② « RE-0112 » se normalise en « RE-0112 », pas en « R-E-0112 »", () => {
    const t = sucheVerstehen("RE-0112").find((x) => x.art === SUCH_ART.BELEGNR);
    expect(t, "le mot doit etre reconnu comme un numero de piece").toBeTruthy();
    expect(t.wert).toBe("RE-0112");
    // Et la forme sans tiret se normalise a la MEME valeur.
    expect(sucheVerstehen("RE0112").find((x) => x.art === SUCH_ART.BELEGNR).wert).toBe("RE-0112");
  });

  it("② les prefixes qui ne collisionnent pas n'ont pas bouge", () => {
    const w = (q) => sucheVerstehen(q).find((x) => x.art === SUCH_ART.BELEGNR).wert;
    expect(w("NR-77")).toBe("NR-77");
    // `RE.belegNr` exige au moins deux chiffres : « BELEG-5 » n'est pas un
    // numero de piece pour la maison, et ce banc ne le lui fait pas dire.
    expect(w("BELEG-5512")).toBe("BELEG-5512");
    expect(w("LN-9912")).toBe("LN-9912");
    expect(w("R-0112"), "« R » seul reste « R »").toBe("R-0112");
    expect(w("R0112")).toBe("R-0112");
  });

  it("② chercher « RE-0112 » trouve la piece rangee sous le numero NU « 0112 »", () => {
    // Le repli `endsWith` retirait « R » et cherchait « E0112 » : introuvable.
    expect(ids(dokumenteSuchen([NUMERO_NU], "RE-0112"))).toEqual(["e2"]);
    // Et la piece au prefixe complet n'est PAS trouvee par ce numero nu-la :
    // « 0112 » ne se termine pas par « 9999 ». La correction n'elargit rien.
    expect(ids(dokumenteSuchen([NUMERO_NU], "RE-9999"))).toEqual([]);
  });

  it("② et la piece dont le numero porte VRAIMENT le prefixe se trouve encore", () => {
    expect(ids(dokumenteSuchen([AN_CHEVAL], "RE-0112"))).toEqual(["e1"]);
    expect(ids(dokumenteSuchen([AN_CHEVAL], "RE0112"))).toEqual(["e1"]);
  });
  it("S056-7 reprise de L05 — une piece ETRANGERE ne sort pas, et le numero NU sort toujours", () => {
    // Ce banc mesure les DEUX moities ensemble, parce que c'est la seule
    // facon de voir que les deux correctifs ne sont pas en concurrence.
    // ① La garde de L05 : le numero nu ne vaut que s'il a au moins quatre
    //    chiffres ET qu'il est un morceau entier. Sans elle, mon `endsWith`
    //    large faisait sortir une piece etrangere.
    const etrangere = {
      wurzel: "wX", id: "eX", anzeige: { belegNr: "RE20260112" },
      leistung: { von: "2026-01-12", bis: "2026-01-12", tage: ["2026-01-12"], sids: [] },
      zeiger: [], dateien: [],
    };
    expect(dokumenteSuchen([etrangere], "R-12").treffer.length).toBe(0);
    // ... et elle reste trouvable par sa propre recherche.
    expect(dokumenteSuchen([etrangere], "RE-20260112").treffer.length).toBe(1);
    // ② Et le defaut que j'avais trouve reste repare : une piece rangee sous
    //    le numero NU se trouve par la recherche prefixee. La version de L05
    //    le faisait DEJA, donc la reprendre ne coute rien.
    const nue = {
      wurzel: "wY", id: "eY", anzeige: { belegNr: "0112" },
      leistung: { von: "2026-05-11", bis: "2026-05-11", tage: ["2026-05-11"], sids: [] },
      zeiger: [], dateien: [],
    };
    expect(dokumenteSuchen([nue], "RE-0112").treffer.length).toBe(1);
  });
});
