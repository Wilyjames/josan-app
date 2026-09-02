// ============================================================
//  R20 · COORDINATION — LE CALENDRIER, LE JOUR D'UNE ECHEANCE, ET LA
//  REPETITION DES VORSCHLAEGE.
//
//  Ce qui a fait naitre ce banc : TEST 82 du dossier R20 (« le Kalender :
//  ce qu'il montre est vrai, ce qu'il cache existe encore »), A6 (« le meme
//  fait constate deux fois : UNE entree ») et A12 (le temps, fuseau Berlin).
//
//  MESURE 1 — le calendrier ne compte pas les taches assignees.
//  `koordination/logic.js` porte, depuis le Bloc 26, une phrase explicite :
//  « zugewiesen et blockiert sont AUSSI des taches ouvertes ». C'est la
//  definition qu'utilisent `istOffen`, le tri, l'echeance et tous les
//  compteurs. `todo/logic.js#todosKalender` en redefinit une AUTRE dans son
//  coin : `t.status === "offen" || t.status === "in_arbeit"`. Sonde du
//  02.09.2026, deux taches du 15.06.2026, l'une zugewiesen, l'autre
//  blockiert :
//
//      cellule 2026-06-15 -> todos: 2 · offen: 0
//
//  La case affiche deux taches et annonce zero ouverte. Ce que le Kalender
//  montre n'est pas ce que le reste de la maison compte.
//
//  MESURE 2 — deux fois le meme fait, deux fois la meme ligne.
//  `autoTodos` fabrique une `vorschlagKey` STABLE, et `neueVorschlaege`
//  s'en sert pour ne pas re-proposer ce qui est deja repris. Mais il ne
//  compare les drafts qu'aux todos DEJA la, jamais entre eux :
//
//      autoTodos({ lnOffen: [{ baustelle: "Nord" }, { baustelle: "Nord" }] })
//      -> keys ["auto:ln:Nord", "auto:ln:Nord"]
//      neueVorschlaege(drafts, []) -> 2
//
//  Deux lignes identiques dans le radar ; on en reprend une, l'autre
//  disparait sans avoir ete traitee — car elle porte la clef de celle qui
//  vient d'etre reprise.
//
//  MESURE 3 — une anomalie sans identifiant absorbe toutes ses soeurs :
//
//      autoTodos({ belegeFehlen: [{}, {}] }) -> ["auto:beleg:", "auto:beleg:"]
//
//  La clef vide « auto:beleg: » est UNE clef pour tous les belegs sans
//  reference : le premier repris ferme la porte a tous les suivants, pour
//  toujours.
//
//  MESURE 4 (chaine, lue au TEXTE de la source) — deux definitions du jour
//  d'une echeance. Le calendrier lit le jour LOCAL (`isoDay(new Date(...))`,
//  la seule autorite du jour selon `lib/dates.js`, defaut n°252) ; le filtre
//  par Frist de `koordination/logic.js` lit le jour UTC en tranchant la
//  chaine (`String(t.deadline).slice(0, 10)`). Une echeance stockee comme la
//  maison les stocke — `new Date(...).toISOString()` — le 15.06.2026 a
//  00:30 heure de Berlin s'ecrit « 2026-06-14T22:30:00.000Z ». Sonde du
//  02.09.2026, machine a UTC+2 :
//
//      deadlineTag                       -> "2026-06-15"
//      todosFiltern({ fristVon: "2026-06-15" }) -> 0 tache
//
//  Le meme jour, deux reponses. Ce test-ci epingle la REGLE au texte, pour
//  qu'il dise la meme chose sur une machine reglee a UTC.
//
//  Rien n'est suppose : les quatre mesures sortent de la sonde.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  todosKalender, autoTodos, neueVorschlaege, selbstTodo, deadlineTag,
  monatsGitter, monatVerschieben,
} from "../logic.js";
import { istUeberfaellig } from "../../koordination/logic.js";

describe("R20 · le Kalender et les Vorschlaege", () => {
  it.fails("le Kalender compte comme ouvertes les memes taches que le reste de la maison", () => {
    const tage = [
      { id: "a", status: "zugewiesen", deadline: "2026-06-15T10:00:00.000Z" },
      { id: "b", status: "blockiert", deadline: "2026-06-15T10:00:00.000Z" },
    ];
    const k = todosKalender(tage, { jahr: 2026, monat: 5, now: new Date("2026-06-15T08:00:00.000Z") });
    const zelle = k.wochen.flat().find((c) => c.iso === "2026-06-15");
    expect(zelle.todos).toHaveLength(2);
    expect(zelle.offen).toBe(2);
  });

  it.fails("deux fois le meme fait ne font qu'UNE proposition dans le radar", () => {
    const drafts = autoTodos({ lnOffen: [{ baustelle: "Nord" }, { baustelle: "Nord" }] });
    expect(neueVorschlaege(drafts, [])).toHaveLength(1);
  });

  it.fails("deux anomalies distinctes sans identifiant ne doivent pas partager une seule clef", () => {
    const drafts = autoTodos({ belegeFehlen: [{}, {}] });
    const keys = new Set(drafts.map((d) => d.vorschlagKey));
    expect(keys.size).toBe(2);
  });

  it.fails("KETTE — le jour d'une echeance se lit avec l'autorite du jour local, jamais en tranchant l'ISO", () => {
    const src = readFileSync(
      path.join(process.cwd(), "src/modules/koordination/logic.js"), "utf8");
    // Le filtre par Frist doit passer par isoDay (ou equivalent local),
    // pas par String(deadline).slice(0, 10) qui rend le jour UTC.
    expect(src).not.toMatch(/String\(t\.deadline\)\.slice\(0,\s*10\)/);
  });

  it.fails("une echeance saisie a la main et invalide ne doit pas jeter une RangeError nue", () => {
    // `<input type=date` retombe en champ TEXTE sur les navigateurs qui ne
    // le portent pas, et selbstTodo est une porte publique du module.
    expect(() => selbstTodo({ titel: "Aufgabe", deadline: "31.02.2026" }, { rolle: "lohn" }))
      .not.toThrow();
  });

  // ---------- Ce qui est SAIN et que ce banc protege ----------
  it("la grille de mars 2026 traverse le changement d'heure de Berlin sans perdre ni doubler un jour", () => {
    // Le 29.03.2026, l'Allemagne passe a l'heure d'ete.
    const g = monatsGitter(2026, 2);
    const iso = g.flat().map((c) => c.iso);
    expect(iso).toHaveLength(42);
    expect(new Set(iso).size).toBe(42);
    expect(iso).toContain("2026-03-29");
    expect(g[0][0].datum.getDay()).toBe(1); // lundi
    for (let i = 1; i < iso.length; i++) {
      const a = new Date(iso[i - 1] + "T12:00:00Z").getTime();
      const b = new Date(iso[i] + "T12:00:00Z").getTime();
      expect(b - a).toBe(86400000);
    }
  });

  it("la navigation de mois passe l'annee dans les deux sens", () => {
    expect(monatVerschieben(2026, 11, 1)).toEqual({ jahr: 2027, monat: 0 });
    expect(monatVerschieben(2026, 0, -1)).toEqual({ jahr: 2025, monat: 11 });
    expect(monatVerschieben(2026, 0, -13)).toEqual({ jahr: 2024, monat: 11 });
  });

  it("une tache sans echeance ne tombe dans aucune case et reste visible hors grille", () => {
    const k = todosKalender([{ id: "a", status: "offen" }], { jahr: 2026, monat: 5 });
    expect(k.wochen.flat().every((c) => c.todos.length === 0)).toBe(true);
    expect(k.ohneTermin).toHaveLength(1);
    expect(deadlineTag({ id: "a" })).toBeNull();
  });

  it("a la seconde exacte de l'echeance la tache n'est pas encore en retard ; une seconde apres, elle l'est", () => {
    const t = { status: "offen", deadline: "2026-06-15T10:00:00.000Z" };
    expect(istUeberfaellig(t, new Date("2026-06-15T10:00:00.000Z"))).toBe(false);
    expect(istUeberfaellig(t, new Date("2026-06-15T10:00:01.000Z"))).toBe(true);
  });

  it("une echeance illisible ne rend pas une tache en retard et ne la place nulle part", () => {
    const t = { status: "offen", deadline: "pas-une-date" };
    expect(istUeberfaellig(t, new Date("2026-06-15T10:00:00.000Z"))).toBe(false);
    expect(deadlineTag(t)).toBeNull();
    expect(todosKalender([t], { jahr: 2026, monat: 5 }).ohneTermin).toHaveLength(1);
  });
});
