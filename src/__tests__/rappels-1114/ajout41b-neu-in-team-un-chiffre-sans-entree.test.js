// ============================================================
//  AJOUT 41 (suite) · couloir RAPPELS, 14.11.2026 — « 1 ungelesen » AVEC
//  « Noch keine Nachrichten. » : LA CAUSE, MESURÉE, ET ELLE N'EST PAS CELLE
//  QU'ON CROYAIT.
//
//  CE QUE J'AI CHERCHÉ. nav37 (p2) a vu, profil Mitarbeiter simple, la carte
//  « Neu in Team » de Heute : l'en-tête disait « 1 ungelesen » et le corps
//  « Noch keine Nachrichten. ». CTRL a donné ses conditions (Heute 1440 et
//  Team 390 ; modes de prod du 12.11 : chat = kv, kvs:chat = tables,
//  chat:bilanz = server) et a précisé que l'explication de nav37
//  — « bilanz=server compte 1 non lu sans texte » — est une HYPOTHÈSE.
//
//  L'ÉCRAN EST TROUVÉ, ET C'EST BIEN UN SEUL ÉCRAN : les deux phrases sont
//  les deux moitiés de la MÊME carte, src/modules/ma-design/MaHeute.jsx —
//  l'en-tête l. 411 (`ungelesen > 0 ? N + " ungelesen" : "alles gelesen"`) et
//  le corps l. 427 (`gruppen.length ? … : "Noch keine Nachrichten."`).
//
//  LA CAUSE N'EST PAS L'INTERRUPTEUR : elle est STRUCTURELLE. Les deux props
//  de la carte sont fabriquées par DEUX chaînes différentes, dans
//  src/modules/ma-design/neuInTeamDaten.js#useNeuInTeamDaten (et de même dans
//  maHeute/components/NeuInTeamQuellen.jsx) :
//    · `ungelesen` = teamUngelesenSumme({ dispo, schichten, abteilungen }) —
//      une SOMME de comptes, sans aucun filtre ;
//    · `eintraege` = neuInTeamGemischt({ … }) — la même matière, mais passée
//      par SIX filtres de plus (`mein`, `geloescht`, `schonDa`, `vomBuero`,
//      `archiviert`, et le dernier message seulement, puis `max = 3`).
//  Deux filtres différents sur la même matière : le chiffre et la liste ne
//  peuvent pas se répondre. `chat:bilanz = server` n'en est qu'une saveur du
//  chemin ① (le compte arrive avant le contenu).
//
//  CE BANC NE CORRIGE RIEN, ET C'EST VOULU. La carte n'est pas dans mon
//  couloir (ma-design / maHeute). Taire le chiffre ferait disparaître un non-lu
//  RÉEL de l'écran ; écrire « alles gelesen » serait un mensonge dans l'autre
//  sens. Le choix appartient au porteur de l'écran. Ce banc FIGE les cinq
//  chemins mesurés, pour que le correctif se juge sur des faits et que
//  personne n'ait à refaire la mesure.
//  Mesuré le 14.11 sur le code du train 42, fonctions pures, sans écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { neuInTeamGemischt, teamUngelesenSumme } from "../../modules/maHeute/logic.js";

const J = new Date("2026-11-14T10:00:00Z");
const MOI = "p-moi";
/** Ce que la carte montrerait : son en-tête (l.411) et son corps (l.427), des deux chaînes. */
const paar = (gemischt, summe) => {
  const u = teamUngelesenSumme(summe);
  const e = neuInTeamGemischt({ michId: MOI, jetzt: J, ...gemischt }).length;
  return { ungelesen: u, eintraege: e, kopf: u > 0 ? `${u} ungelesen` : "alles gelesen",
    korpus: e ? "(des lignes)" : "Noch keine Nachrichten." };
};

describe("Ajout 41b ① LE TÉMOIN : quand les deux chaînes voient la même chose", () => {
  it("un vrai message non lu d'un fil de Schicht : « 1 ungelesen » ET une ligne", () => {
    const p = paar({ baustellen: [{ konvId: "b1", baustelle: "BS-014",
      messages: [{ id: "m1", vonId: "p-autre", text: "Hallo", ts: "2026-11-14T08:00:00Z" }] }] },
      { schichten: { b1: 1 } });
    expect(p).toEqual({ ungelesen: 1, eintraege: 1, kopf: "1 ungelesen", korpus: "(des lignes)" });
  });

  it("et rien du tout : « alles gelesen » ET aucune ligne — les deux se taisent ensemble", () => {
    const p = paar({}, {});
    expect(p).toEqual({ ungelesen: 0, eintraege: 0, kopf: "alles gelesen", korpus: "Noch keine Nachrichten." });
  });
});

describe("Ajout 41b ② LES CINQ CHEMINS vers « 1 ungelesen » + « Noch keine Nachrichten. »", () => {
  // Chacun est une mesure, pas une supposition : la paire (chiffre, lignes).
  const EST_LE_DEFAUT = { ungelesen: 1, eintraege: 0, kopf: "1 ungelesen", korpus: "Noch keine Nachrichten." };

  it("① le cache du fil n'est pas encore lu — le compte arrive avant le contenu", () => {
    // `messages: (qs[i] && qs[i].data) || []` (neuInTeamDaten.js) : tant que la
    // requête du fil n'a pas répondu, la liste est vide et la somme est déjà là.
    // C'EST ICI que « chat:bilanz = server » entre, et nulle part ailleurs : le
    // compte vient du serveur, le texte du magasin. L'hypothèse de nav37 est donc
    // UN cas de ce chemin, pas la cause.
    expect(paar({ baustellen: [{ konvId: "b1", baustelle: "BS-014", messages: [] }] },
      { schichten: { b1: 1 } })).toEqual(EST_LE_DEFAUT);
  });

  it("② un fil d'Abteilung ARCHIVÉ : son compte entre dans la somme, pas dans la liste", () => {
    const f = { konvId: "abt:lohn", letzteTs: "2026-11-14T08:00:00Z", letzterText: "x",
      archiviert: true, vomBuero: true, ungelesen: 1 };
    expect(paar({ abteilungen: [f] }, { abteilungen: [f] })).toEqual(EST_LE_DEFAUT);
  });

  it("③ un fil d'Abteilung dont le DERNIER message n'est pas du bureau", () => {
    // `vomBuero` écarte la ligne ; `f.ungelesen` reste dans la somme.
    const f = { konvId: "abt:lohn", letzteTs: "2026-11-14T08:00:00Z", letzterText: "x",
      archiviert: false, vomBuero: false, ungelesen: 1 };
    expect(paar({ abteilungen: [f] }, { abteilungen: [f] })).toEqual(EST_LE_DEFAUT);
  });

  it("④ un message du fil daté du FUTUR — `schonDa` l'écarte, le compte le garde", () => {
    expect(paar({ baustellen: [{ konvId: "b1", baustelle: "BS-014",
      messages: [{ id: "m1", vonId: "p-autre", text: "a", ts: "2026-11-20T08:00:00Z" }] }] },
      { schichten: { b1: 1 } })).toEqual(EST_LE_DEFAUT);
  });

  it("⑤ le compte de la Disposition sans le message qui va avec", () => {
    // `dispo` est passé tel quel à la somme (`q.teamUngelesen`), tandis que la
    // liste exige `m.maId === maId && m.from === "dispo"` dans `q.msgs`.
    expect(paar({ dispoMsgs: [], maId: "ma-13" }, { dispo: 1 })).toEqual(EST_LE_DEFAUT);
  });

  it("et un sixième, l'inverse, qui ment dans l'AUTRE sens : des lignes sans chiffre", () => {
    // Un message non lu que la somme ne connaît pas : « alles gelesen » AVEC
    // des lignes. Taire le chiffre n'est donc pas une option : il manque déjà.
    const p = paar({ baustellen: [{ konvId: "b1", baustelle: "BS-014",
      messages: [{ id: "m1", vonId: "p-autre", text: "a", ts: "2026-11-14T08:00:00Z" }] }] }, {});
    expect(p).toEqual({ ungelesen: 0, eintraege: 1, kopf: "alles gelesen", korpus: "(des lignes)" });
  });
});

describe("Ajout 41b ③ la cause est DANS LE DÉPÔT, à ces lignes-là", () => {
  it("les deux props de la carte sortent de deux chaînes différentes", () => {
    const D = readFileSync(new URL("../../modules/ma-design/neuInTeamDaten.js", import.meta.url), "utf8");
    expect(D).toMatch(/eintraege = neuInTeamGemischt\(/);
    expect(D).toMatch(/ungelesen: teamUngelesenSumme\(/);
    // et le contenu du fil vient du cache, qui peut n'avoir rien répondu
    expect(D).toMatch(/messages: \(qs\[i\] && qs\[i\]\.data\) \|\| \[\]/);
  });

  it("l'en-tête et le corps de la carte sont bien les deux phrases de nav37", () => {
    const H = readFileSync(new URL("../../modules/ma-design/MaHeute.jsx", import.meta.url), "utf8");
    expect(H).toMatch(/ungelesen > 0 \? `\$\{ungelesen\} \$\{tt\("ungelesen"\)\}` : tt\("alles gelesen"\)/);
    expect(H).toMatch(/tt\("Noch keine Nachrichten\."\)/);
  });

  it("la somme n'a AUCUN filtre, et c'est là que les deux se séparent", () => {
    const L = readFileSync(new URL("../../modules/maHeute/logic.js", import.meta.url), "utf8");
    const somme = L.slice(L.indexOf("export function teamUngelesenSumme"));
    const corps = somme.slice(0, somme.indexOf("}\n"));
    for (const filtre of ["mein", "geloescht", "schonDa", "vomBuero", "archiviert"])
      expect(corps, filtre).not.toMatch(new RegExp(filtre));
  });
});
