// ============================================================
//  TRAIN 9 · lot rueckzug-sagt-sich-dem-ma — LE RETOUR SE DIT AU MITARBEITER.
//
//  LA PLAINTE (un Mitarbeiter, relayée par Wilfrid le 24.10.2026), mot pour mot :
//
//    « Quand je confirme le Schicht sa prend Apres sa remet Non confirmer »
//
//  LE DÉFAUT CERTAIN, objet de ce banc. Quand sa confirmation est DÉFAITE —
//  la ré-conciliation d'absence (`abwesenheitAbgleichen`, repository.js)
//  réécrit l'entrée conf2 de la Schicht en `{ st:"pendeln", grund:"Abwesenheit
//  (…) am … — Zuweisung erneut prüfen" }` — l'alerte part chez l'Einsatzleiter
//  (absenz.js, `abwesenheitNotif`), et le Mitarbeiter, LUI, n'en sait rien.
//
//  LA MESURE AVANT CORRECTIF. `statusFuer` (logic.js) rend l'entrée TELLE
//  QUELLE pour un pendeln (« pendeln / abgelehnt (avec grund éventuel) ») :
//  `{ st:"pendeln", ts, quelle:"app", grund:"Abwesenheit …" }` — le motif EST
//  dans le statut. Mais `SchichtBestaetigung` n'affiche le `grund` que pour un
//  refus ou une procuration : pour ce pendeln, la carte montrait la seule
//  pastille « ⏳ unsicher » — comme si l'homme avait lui-même dit « je ne
//  sais pas » — sans motif, sans consigne. Le bouton « ✓ Bestätigen » y est
//  actif (il n'est caché que pour `bestaetigt`, inerte que pendant `busy`).
//
//  CE QUE LE LOT CHANGE : AFFICHAGE ET TEXTES SEULEMENT. Un bandeau, sur le
//  modèle exact du bandeau « Geändert — bitte neu bestätigen » : son CADRE est
//  traduit (cinq langues), le `grund` — une phrase allemande dynamique écrite
//  par la ré-conciliation — passe TEL QUEL, comme les valeurs du bandeau
//  « Geändert ». Aucune logique de ré-conciliation, de file ou de statut.
//
//  ① pendeln + grund : le bandeau porte le cadre et le grund, le bouton reste
//    actif ; en français, le cadre est traduit et le grund reste brut.
//  ② sans grund, st ≠ pendeln, ou une procuration : pas de bandeau neuf.
//  ③ le bandeau « Geändert » existant est intact.
//  ④ les cinq blocs i18n portent le cadre et la consigne.
//  ⑤ la logique pure `rueckzugGrund` (rueckzug.js), jugée directement.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import auto from "../../../i18n.auto.js";
import { setActiveLang, ttFor, uebersetzungenEinmischen } from "../../../i18n.js";
import { statusFuer } from "../logic.js";
import { abwesenheitPendelnGrund } from "../absenz.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

uebersetzungenEinmischen(auto);
afterEach(() => setActiveLang("de"));

const RAHMEN = "Deine Bestätigung wurde zurückgestellt:";
const BITTE = "Wenn die Schicht für dich weiter gilt, bestätige sie bitte erneut.";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

const MONTAG = "2026-10-26";
const e = { id: "t9-1", name: "Testmann", block: 0, tag: 1, wirk: { zaehlt: true } };

/** L'entrée conf2 EXACTEMENT telle que `abwesenheitAbgleichen` l'écrit
 *  (repository.js : `{ st:"pendeln", ts, quelle:"app", grund }`). */
const GRUND = abwesenheitPendelnGrund({ grund: "Krankmeldung", tagIso: "2026-10-27" });
const eintragRueckzug = { st: "pendeln", ts: "2026-10-24T08:00:00.000Z", quelle: "app", grund: GRUND };

const rendre = (status) => renderToStaticMarkup(
  createElement(SchichtBestaetigung, { e, status, onAntwort: () => {}, busy: false }));
const okKnopf = (html) => (html.match(/<button[^>]*class="bst-ok"[^>]*>/) || [""])[0];

describe("T9 · rueckzug-sagt-sich-dem-ma — le retour se dit au Mitarbeiter", () => {
  it("① pendeln + grund : bandeau « zurückgestellt » avec le grund, bouton actif", () => {
    const status = statusFuer(e, MONTAG, null, eintragRueckzug, true);
    // la mesure : statusFuer rend l'entrée telle quelle, grund compris
    expect(status.st).toBe("pendeln");
    expect(status.grund).toBe(GRUND);
    const html = rendre(status);
    expect(html).toContain("bst-rueckzug");
    expect(html).toContain(RAHMEN);
    expect(html).toContain(GRUND);
    expect(html).toContain(BITTE);
    // l'invitation à re-confirmer : le bouton existant, présent et actif
    const knopf = okKnopf(html);
    expect(knopf, "le bouton ✓ doit être rendu dans l'état pendeln").not.toBe("");
    expect(knopf).not.toMatch(/disabled/);
  });

  it("① bis — en français, le CADRE est traduit, le grund passe tel quel", () => {
    setActiveLang("fr");
    const html = rendre(statusFuer(e, MONTAG, null, eintragRueckzug, true));
    expect(html).toContain(ttFor("fr", RAHMEN));
    expect(html).not.toContain(RAHMEN);
    expect(html).toContain(GRUND);
  });

  it("② sans grund, st ≠ pendeln, ou procuration : pas de bandeau neuf", () => {
    const faelle = [
      { st: "pendeln", ts: "x", quelle: "app" },                         // « Noch unsicher » du MA lui-même
      { st: "pendeln", ts: "x", quelle: "app", grund: "   " },           // grund vide
      { st: "abgelehnt", ts: "x", grund: "Arzttermin" },                  // refus : son grund a déjà sa place
      { st: "bestaetigt", ts: "x" },
      { st: "offen", ts: null },
      { st: "pendeln", ts: "x", grund: "telefonisch, weiß noch nicht",   // procuration §3.4 : déjà nommée
        stellvertretend: true, erfasst_von: "Nadine" },
    ];
    for (const s of faelle) {
      const html = rendre(s);
      expect(html, JSON.stringify(s)).not.toContain("bst-rueckzug");
      expect(html, JSON.stringify(s)).not.toContain(RAHMEN);
    }
    expect(rendre(null)).not.toContain("bst-rueckzug");
  });

  it("③ le bandeau « Geändert » existant est intact", () => {
    const status = { st: "geaendert", ts: "x",
      aenderungen: [{ feld: "Uhrzeit", alt: "06:00", neu: "07:00" }] };
    const html = rendre(status);
    expect(html).toContain('<div class="bst-band"><b>⚠ Geändert — bitte neu bestätigen</b>');
    expect(html).toContain("Uhrzeit: <s>06:00</s> → <b>07:00</b>");
    expect(html).toContain("✓ Neu bestätigen");
    expect(html).not.toContain("bst-rueckzug");
  });

  it("④ les cinq blocs i18n portent le cadre et la consigne", () => {
    for (const k of [RAHMEN, BITTE])
      for (const l of SPRACHEN) {
        const v = auto[l] && auto[l][k];
        expect(String(v || "").trim(), `« ${k} » / ${l} : absent du bloc`).not.toBe("");
        expect(v, `« ${k} » / ${l} : l'allemand recopié`).not.toBe(k);
      }
  });

  it("⑤ rueckzugGrund — la logique pure, jugée directement", async () => {
    // import dynamique : avant le correctif le fichier n'existe pas, et ce
    // banc doit rougir CLAUSE PAR CLAUSE, pas tomber en bloc à l'import.
    const { rueckzugGrund } = await import("../rueckzug.js").catch(() => ({}));
    expect(typeof rueckzugGrund).toBe("function");
    expect(rueckzugGrund(eintragRueckzug)).toBe(GRUND);
    expect(rueckzugGrund({ st: "pendeln", grund: "  Abwesenheit  " })).toBe("Abwesenheit");
    expect(rueckzugGrund({ st: "pendeln" })).toBe(null);
    expect(rueckzugGrund({ st: "pendeln", grund: "" })).toBe(null);
    expect(rueckzugGrund({ st: "pendeln", grund: 42 })).toBe(null);
    expect(rueckzugGrund({ st: "abgelehnt", grund: "x" })).toBe(null);
    expect(rueckzugGrund({ st: "geaendert", grund: "x" })).toBe(null);
    expect(rueckzugGrund({ st: "pendeln", grund: "x", stellvertretend: true })).toBe(null);
    expect(rueckzugGrund(null)).toBe(null);
    expect(rueckzugGrund(undefined)).toBe(null);
  });
});
