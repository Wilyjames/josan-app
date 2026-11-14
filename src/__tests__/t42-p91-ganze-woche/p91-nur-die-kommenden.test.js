// ============================================================
//  LAUF 4 · P3 P91 (train 42) — « GANZE WOCHE BESTÄTIGEN » D'UN GESTE,
//  ET QUI NE TOUCHE QUE LES SCHICHTEN À VENIR.
//
//  LES DEUX ORDRES QUE CET ITEM PORTE :
//    (a) coord/kanal:ANTWORTEN.md:217-219 + :234 (06.11, propriétaire,
//        HOTFIX Schicht D) — « bestätigen toute la SEMAINE d'un geste dans le
//        plan du MA ». L'audit (ORDRES-LOT-14) l'a relevé « PAS EN PROD » en
//        lisant `MaPlan.jsx:452 : GanzeWocheLeiste sammeln={false}`.
//    (b) coord/uebergabe:CHEFS-1111/DECISIONS-1111.md:19 — D12 (11.11,
//        coordinateur) : « Ganze Woche abgelehnt/bestätigt ne touche que les
//        Schichten à venir (heures passées protégées) ». Relevé « jamais écrit ».
//
//  CE BANC MESURE LES DEUX, IL NE LES SUPPOSE PAS.
//
//  CE QUE LA MESURE DOIT TRANCHER POUR (a). `sammeln={false}` ne veut pas dire
//  que le geste n'existe pas : la décision DESIGN PLAN du 03.11 (« Doppel »,
//  MaPlan.jsx:738) dit que « Wochenplan bestätigen » doit figurer UNE fois, en
//  haut, dans « Deine Woche ». Le bandeau a donc été coupé pour ne pas offrir
//  le même geste deux fois — pas pour le retirer. Si le geste part bien de
//  « Deine Woche », l'ordre (a) est tenu et `sammeln={false}` en est la
//  conséquence voulue, pas la panne.
//
//  CE QUE LA MESURE DOIT TRANCHER POUR (b) — ET C'EST LE CŒUR. Une semaine
//  RÉELLE est mélangée : des Schichten déjà finies et d'autres à venir, toutes
//  « offen ». D12 veut qu'un seul geste confirme les secondes SANS toucher aux
//  premières. Deux juges existent (`faelligeVon` dans l'écran,
//  `rueckwirkendeFaellige` à la porte) et chacun a son banc — mais AUCUN banc
//  ne mesure le cas mélangé de bout en bout. C'est ce qui est fait ici, par la
//  chaîne complète : liste → porte → magasin → état relu.
//
//  POURQUOI LE PASSÉ DOIT ÊTRE PROTÉGÉ. Une Schicht finie que le Mitarbeiter
//  signerait lui-même, c'est une heure de travail arrêtée sans contrôle : le
//  §3.4 veut que seule l'Einsatzleitung inscrive après coup, par le chemin
//  stellvertretend, avec motif et source. Un « Ganze Woche » qui ratisserait
//  le passé ouvrirait exactement la porte que ce chemin ferme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../lib/woche.js";
import { bestaetigungRepository, CONF2_KEY } from "../../modules/bestaetigung/repository.js";
import { wocheBestaetigen as wocheBefehl } from "../../modules/bestaetigung/befehle.js";
import { wochenplanListe } from "../../modules/bestaetigung/wochenplanBestaetigen.js";
import { sKey, schnappschuss, wochenStatus, nichtBestaetigbareTage } from "../../modules/bestaetigung/logic.js";
import { rueckwirkendFehler } from "../../modules/bestaetigung/versionierung.js";

const MA = "Bertil Bornemann";
const MAPLAN = readFileSync(new URL("../../modules/ma/MaPlan.jsx", import.meta.url), "utf8");

//  Semaine du lundi 03.08.26. Deux Schichten « offen » pour le même MA :
//    mardi 04.08  07:00-15:00  — DÉJÀ FINIE au moment du clic
//    jeudi 06.08  07:00-15:00  — ENCORE À VENIR
function KW32() {
  const b = emptyBlock();
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  for (const d of [1, 3]) {
    b.titles[d] = "Kaiserslautern Hbf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", tp: "Gleis 1" };
    row.perDay[d] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  }
  b.pers.push(row);
  return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
}
//  Mercredi 9 h : mardi est fini, jeudi ne l'est pas. Le clic a lieu ICI.
const JETZT = new Date(2026, 7, 5, 9, 0);
const am = (e) => e.tag;   // 1 = mardi (passé), 3 = jeudi (à venir)

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
});

describe("P91 (b) · D12 — une semaine mélangée : le geste prend l'avenir et laisse le passé", () => {
  it("① la liste du geste ne retient QUE la Schicht à venir", () => {
    const w = KW32();
    const st = wochenStatus(w, {}, {});
    const { faellige } = wochenplanListe(w, MA, st, { now: JETZT });
    expect(faellige.map(am), "jeudi seul — mardi est fini").toEqual([3]);
  });

  it("② et le jour écarté est NOMMÉ, avec son motif (il ne disparaît pas en silence)", () => {
    const w = KW32();
    const st = wochenStatus(w, {}, {});
    const tage = nichtBestaetigbareTage(w, MA, st, JETZT);
    const mardi = (tage || []).filter((t) => t && t.tag === 1);
    expect(mardi.length, "mardi est nommé").toBe(1);
    expect(mardi[0].grund, "et la raison est « vorbei », pas un silence").toBe("vorbei");
  });

  it("③ LA PORTE refuse une liste où une Schicht finie se serait glissée", async () => {
    const w = KW32();
    const tous = weekEinsaetze(w).filter((e) => e.name === MA);
    const avecLePasse = tous.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday), maId: null }));
    //  La fenêtre que la porte existe pour fermer : liste calculée à 14:59,
    //  postée à 15:01 — ici, simplement, une liste qui porte le mardi.
    await expect(wocheBefehl({ week: w, name: MA, faellige: avecLePasse }))
      .rejects.toThrow();
  });

  it("④ LA CHAÎNE : un seul geste, jeudi confirmé, mardi INTACT dans l'état relu", async () => {
    const w = KW32();
    const st = wochenStatus(w, {}, {});
    const { faellige } = wochenplanListe(w, MA, st, { now: JETZT });
    const n = await bestaetigungRepository.wocheBestaetigen({
      tag: w.tag, name: MA, monday: w.monday, maId: null,
      faellige: faellige.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday), maId: null })),
      alleSchichten: weekEinsaetze(w).filter((e) => e.name === MA).map((e) => sKey(e)),
    });
    expect(n, "le magasin a écrit").toBeTruthy();
    const apres = wochenStatus(w, {}, MEM[CONF2_KEY]);
    const stVon = (d) => {
      const e = weekEinsaetze(w).filter((x) => x.name === MA).find((x) => x.tag === d);
      return (apres.get(e.id) || { st: "offen" }).st;
    };
    expect(stVon(3), "jeudi (à venir) est confirmé").toBe("bestaetigt");
    expect(stVon(1), "mardi (fini) n'a pas bougé — l'heure passée est protégée").toBe("offen");
  });
});

describe("P91 (a) · le geste existe bien, et il n'existe QU'UNE fois", () => {
  it("⑤ « Deine Woche » porte le geste de la semaine (c'est lui, l'ordre du 06.11)", () => {
    expect(MAPLAN, "l'action de la tuile Deine Woche appelle wocheOk")
      .toMatch(/onAktion=\{akt\.art==="bestaetigen"\?wocheOk/);
    expect(MAPLAN, "et wocheOk confirme bien la semaine entière")
      .toMatch(/const wocheOk=async\(\)=>\{[\s\S]{0,600}?best\.wocheBestaetigen\(\)/);
  });

  it("⑥ le bandeau est coupé EXPRÈS (décision Doppel du 03.11), pas perdu", () => {
    expect(MAPLAN, "sammeln={false} sur le bandeau").toContain("<GanzeWocheLeiste sammeln={false} ");
    expect(MAPLAN, "et le motif est écrit juste à côté du second emplacement")
      .toMatch(/Doppel[\s\S]{0,200}?EINMAL/);
  });
});

describe("P91 (b bis) · D12 — le volet « abgelehnt »", () => {
  //  D12 dit « Ganze Woche abgelehnt/bestätigt ». Mesuré : il n'existe AUCUN
  //  refus à la semaine dans cette maison — ni commande, ni geste d'écran. Le
  //  seul refus est unitaire, carte par carte (`schichtBestaetigen`, status
  //  « abgelehnt »). Le volet « abgelehnt » de D12 n'a donc pas de geste
  //  groupé à contraindre ; ce qu'il faut vérifier, c'est que le refus qui
  //  existe protège déjà les heures passées. Il le fait, et par le même
  //  principe : après la fin de la Schicht, seule l'Einsatzleitung inscrit,
  //  avec motif et source.
  it("⑦ aucun refus à la SEMAINE n'existe dans le module", () => {
    const BEF = readFileSync(new URL("../../modules/bestaetigung/befehle.js", import.meta.url), "utf8");
    expect(BEF, "pas de commande « wocheAblehnen »").not.toMatch(/wocheAblehnen|ganzeWocheAblehnen/);
    expect(MAPLAN, "ni geste d'écran côté MA").not.toMatch(/wocheAblehnen|alleAblehnen/);
  });

  it("⑧ le refus UNITAIRE protège déjà le passé : après la fin, le MA ne signe plus", () => {
    expect(rueckwirkendFehler({ istEinsatzleiter: false }), "le Mitarbeiter est renvoyé")
      .toBe("nach Schichtende kann nur der Einsatzleiter nachtragen");
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "", quelle: "app" }), "et l'Einsatzleitung doit motiver")
      .toMatch(/Grund ist Pflicht/);
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "Anruf", quelle: "" }), "et nommer le canal")
      .toMatch(/Quelle fehlt/);
    expect(rueckwirkendFehler({ istEinsatzleiter: true, grund: "Anruf", quelle: "telefon" }), "motivé et sourcé : la porte s'ouvre")
      .toBe(null);
  });
});
