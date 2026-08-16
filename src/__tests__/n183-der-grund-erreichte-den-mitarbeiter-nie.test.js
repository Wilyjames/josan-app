// ============================================================
//  16.08 · TEST 17 · DÉFAUT n°183 — LE MOTIF N'ARRIVAIT JAMAIS AU
//  MITARBEITER.
//
//  En annulant une Schicht, l'app ouvre un dialogue qui DEMANDE le motif et
//  annonce, mot pour mot, où il ira :
//
//      ❓ Grund für diesen Status?
//         P-TEST17-STORNO · Storniert
//         « Der Grund kommt in den Verlauf und in die Benachrichtigung. »
//
//  Joué en production le 16.08, motif saisi « P-TEST17 — Storno-Probe der
//  Kampagne ». Le Verlauf le porte, entier :
//
//      { domaene:"planung", aktion:"schicht_status_geaendert",
//        vorher:"geplant", nachher:"Storniert",
//        grund:"P-TEST17 — Storno-Probe der Kampagne",
//        ref:{ weekTag:"17.08-23.08.26", bi:2, tag:2,
//              baustelle:"P-TEST17-STORNO", datum:"2026-08-19" } }
//
//  La notification du Mitarbeiter, elle, en ENTIER :
//
//      { an:"ma:74mhuf0", typ:"baustelle_storniert",
//        titel:"Baustelle storniert",
//        text:"P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt.",
//        ziel:{ tab:"plan", wi:2, weekTag:"17.08-23.08.26", block:2, tag:2 } }
//
//  Aucun champ ne porte le motif. La moitié de la promesse.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Dans App.jsx le
//  motif est collecté (`grund = a.text.trim()`), passé au Verlauf cinq
//  lignes plus bas (`schichtStatusSpur({…, grund})`) — et l'appel voisin
//  `meldeStorno(bi, d, v)` ne le recevait même pas. La donnée était là, dans
//  la même fonction, à portée de main.
//
//  CE QUE ÇA COÛTAIT : le Mitarbeiter apprend que sa journée saute sans
//  savoir pourquoi, pendant que l'Einsatzleiter croit le lui avoir dit —
//  puisque l'app le lui a promis en lui demandant d'écrire. Même fausse
//  assurance que le n°181, mais celle-ci se paie entre deux humains.
//
//  DECISION — le texte n'est pas passé par une clé i18n : ce fichier
//  compose tous ses messages en allemand par template, et `tt()` traverse
//  une chaîne composée sans jamais la trouver. Ajouter une clé inerte
//  aurait donné l'illusion d'une traduction. Motif écrit ici plutôt que
//  masqué par un faux respect de I6.
// ============================================================
import { describe, it, expect } from "vitest";
import { baustelleStorniertNotif, stornoNotifikationen }
  from "../modules/notifications/ereignisse.js";

const GRUND = "P-TEST17 — Storno-Probe der Kampagne";
const ZIEL = { weekTag: "17.08-23.08.26", block: 2, tag: 2 };

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le payload porte-t-il ce qu'on lui confie ?
// ------------------------------------------------------------
describe("n°183 · UNIT — le motif fait partie du message", () => {
  it("① le défaut d'origine, REJOUÉ : sans motif, le texte est celui mesuré", () => {
    const n = baustelleStorniertNotif("74mhuf0", "P-TEST17-STORNO", "Storniert", ZIEL);
    expect(n.text).toBe("P-TEST17-STORNO — Storniert. Dieser Einsatz findet nicht statt.");
    expect(JSON.stringify(n), "aucun champ ne portait le motif").not.toContain("Grund");
  });

  it("② ⭐ avec un motif, il est DIT au Mitarbeiter", () => {
    const n = baustelleStorniertNotif("74mhuf0", "P-TEST17-STORNO", "Storniert", ZIEL, GRUND);
    expect(n.text).toContain(GRUND);
    expect(n.text, "le message d'origine reste entier devant")
      .toContain("Dieser Einsatz findet nicht statt.");
    expect(n.text.indexOf("Dieser Einsatz"), "le fait d'abord, la raison ensuite")
      .toBeLessThan(n.text.indexOf(GRUND));
  });

  it("③ un motif vide ne fabrique pas une phrase vide", () => {
    for (const g of ["", "   ", null, undefined]) {
      const n = baustelleStorniertNotif("m1", "B", "Storniert", ZIEL, g);
      expect(n.text, `motif : ${JSON.stringify(g)}`).not.toContain("Grund:");
      expect(n.text.endsWith("statt.")).toBe(true);
    }
  });

  it("④ rien d'autre du payload ne bouge — ciblage, priorité, destinataire", () => {
    const ohne = baustelleStorniertNotif("74mhuf0", "B", "Storniert", ZIEL);
    const mit = baustelleStorniertNotif("74mhuf0", "B", "Storniert", ZIEL, GRUND);
    for (const k of ["an", "typ", "prioritaet", "titel"]) expect(mit[k]).toBe(ohne[k]);
    expect(mit.ziel).toEqual(ohne.ziel);
  });

  it("⑤ les Ausfall aussi portent leur motif — même geste, même promesse", () => {
    const n = baustelleStorniertNotif("m1", "B", "Ausfallschicht unbezahlt", ZIEL, GRUND);
    expect(n.text).toContain(GRUND);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la chaîne réelle de l'annulation.
//  Sens 1 (écran -> payload) : ce que l'Einsatzleiter écrit doit traverser
//    `stornoNotifikationen` jusqu'au message.
//  Sens 2 (payload -> destinataires) : chaque personne concernée le reçoit,
//    et celles qui avaient déjà refusé restent exclues.
// ------------------------------------------------------------
describe("n°183 · KETTE — de la saisie jusqu'à la cloche de chacun", () => {
  const EINS = [
    { id: "e1", name: "T4-MA-STORNO", baustelle: "P-TEST17-STORNO", block: 2, tag: 2 },
    { id: "e2", name: "Zweiter Mann", baustelle: "P-TEST17-STORNO", block: 2, tag: 2 },
  ];
  const maIdVon = (name) => (name === "T4-MA-STORNO" ? "74mhuf0" : "m2");
  const lauf = (grund, statusMap = null) =>
    stornoNotifikationen(EINS, "Storniert", maIdVon, statusMap, ZIEL, grund);

  it("⑥ ⭐ le motif traverse toute la chaîne, pour CHAQUE destinataire", () => {
    const out = lauf(GRUND);
    expect(out).toHaveLength(2);
    for (const n of out) expect(n.text, `destinataire ${n.an}`).toContain(GRUND);
    expect(out.map((n) => n.an).sort()).toEqual(["ma:74mhuf0", "ma:m2"]);
  });

  it("⑦ sans motif saisi, la chaîne reste exactement comme avant", () => {
    for (const n of lauf(undefined)) expect(n.text).not.toContain("Grund:");
  });

  it("⑧ ⭐ celui qui avait déjà refusé n'est toujours pas notifié", () => {
    // l'invariant du S-077 : rien à annuler pour qui a déjà dit non.
    const map = new Map([["e2", { st: "abgelehnt" }]]);
    const out = lauf(GRUND, map);
    expect(out.map((n) => n.an)).toEqual(["ma:74mhuf0"]);
    expect(out[0].text).toContain(GRUND);
  });

  it("⑨ l'id reste déterministe — ré-annuler REMPLACE, n'empile pas", () => {
    // S-077 : « trois bascules du même Schicht ont donné trois messages ».
    const a = lauf("premier motif");
    const b = lauf("motif corrigé");
    expect(b[0].id, "même Schicht, même id").toBe(a[0].id);
    expect(b[0].text, "et c'est le dernier motif qui parle").toContain("motif corrigé");
  });

  it("⑩ un statut qui n'est PAS une annulation n'émet toujours rien", () => {
    expect(stornoNotifikationen(EINS, "Problem", maIdVon, null, ZIEL, GRUND)).toEqual([]);
    expect(stornoNotifikationen(EINS, "", maIdVon, null, ZIEL, GRUND)).toEqual([]);
  });
});
