// BANC (vert sur la prod 145305cc56, la faute est corrigée) : le Baustellen-Postfach (dépôt LN / Rechnung / Tankbeleg / Foto) s'ouvre sur le PLUS VIEUX Kasten (KW 29, juillet) et préremplit son Einsatzzeitraum — à verdir par la correction dans src/modules/dateien/postfachOrdnung.js (nouvelle `postfachStartKey`) et src/modules/dateien/components/BaustellenPostfach.jsx l.710
// ============================================================
//  PARCOURS 016 (11.11.2026) · Teamleiter · Dokumente (dépôt) — F3.
//
//  JOUÉ DANS L'APP (build local, monde de banc, 25 semaines, 1366×768) :
//  Disposition › Baustellen-Postfach. L'écran s'ouvre sur « Karlsruhe Gbf ·
//  KW 29 · 13.07.26 » ; « Dokument hinzufügen » préremplit Baustelle,
//  A-Nummer ET l'Einsatzzeitraum de CE Kasten de juillet. Un LN de cette
//  semaine déposé sans tout vérifier part sur juillet. En prod (un an de
//  semaines) le Kasten d'ouverture a un an.
//
//  CAUSE. BaustellenPostfach.jsx l.710 :
//    useState(props.baustelleKey || (baustellen[0] && baustellen[0].key) || "")
//  et `postfachBaustellen` (dateien/logic.js l.218) trie du PLUS ANCIEN au
//  plus récent. Le formulaire prend ses défauts du Kasten choisi (l.290-293).
//  « Diese KW » existe (l.1214) mais demande un geste que rien n'annonce.
//
//  CORRECTION PROPOSÉE. postfachOrdnung.js, après postfachNachbarn :
//    export function postfachStartKey(baustellen = [], jetzt = new Date()) {
//      const alle = postfachGeordnet(baustellen); if (!alle.length) return "";
//      const heute = kwVon(jetzt);
//      const hier = heute && alle.find((b) => b.kw && kwGleich(b.kw, heute));
//      if (hier) return hier.key;
//      const t = zeit(jetzt);
//      const vorbei = alle.filter((b) => zeit(b.von) <= t).sort((a, b) => zeit(b.von) - zeit(a.von));
//      return (vorbei[0] || [...alle].sort((a, b) => zeit(a.von) - zeit(b.von))[0]).key;
//    }
//  BaustellenPostfach.jsx l.710 :
//    useState(props.baustelleKey || postfachStartKey(baustellen, new Date()) || "")
//  (+ l'import à côté de postfachGeordnet). Une ligne remplacée, aucune insérée.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import * as ordnung from "../../modules/dateien/postfachOrdnung.js";
import { postfachBaustellen } from "../../modules/dateien/logic.js";
import { demoData } from "../../lib/demoData.js";

//  20.11 (bombe de date) : demoData() bâtit ses trois semaines autour de l'horloge RÉELLE
//  (semaine en cours, précédente, suivante). Depuis le 16.11 elles étaient 09.11/16.11/23.11
//  et ③ (10.12) tombait sur 23.11-29.11. L'horloge est figée au 11.11.2026, jour du parcours,
//  le temps de bâtir le monde : les trois semaines restent 02.11, 09.11, 16.11.2026.
vi.useFakeTimers({ now: new Date("2026-11-11T09:00:00Z"), toFake: ["Date"] });
const D = demoData();   // trois semaines inventées : 02.11, 09.11, 16.11.2026
vi.useRealTimers();
const ALT = JSON.parse(JSON.stringify(D.weeks[0]));   // + une semaine de juillet, la plus ancienne
ALT.tag = "13.07-19.07.26"; ALT.monday = "2026-07-12T22:00:00.000Z";
const WEEKS = [ALT, ...D.weeks];
const B = postfachBaustellen(WEEKS);
const startKey = (jetzt) => (typeof ordnung.postfachStartKey === "function" ? ordnung.postfachStartKey(B, jetzt) : (B[0] && B[0].key));   // aujourd'hui : B[0]
const kwVon = (key) => key.split("|")[0];

describe("Parcours 016 · F3 — le Postfach s'ouvre sur la semaine en cours", () => {
  it("① garde (vert) : la liste commence bien par juillet", () => {
    expect(kwVon(B[0].key)).toBe("13.07-19.07.26");
  });
  it("② le 11.11.2026, le Kasten d'ouverture est de la KW 46 (09.11-15.11), pas de juillet", () => {
    expect(kwVon(startKey(new Date("2026-11-11T09:00:00Z"))), "le dépôt part sur un Kasten de juillet").toBe("09.11-15.11.26");
  });
  it("③ sans Kasten dans la semaine en cours : le plus récent passé, jamais le plus vieux", () => {
    expect(kwVon(startKey(new Date("2026-12-10T09:00:00Z")))).toBe("16.11-22.11.26");
  });
});
