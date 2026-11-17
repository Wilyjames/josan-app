// ============================================================
//  QCM W1K.3 — WER NUR ZUSIEHT, SIEHT AUCH, WER GERADE PLANT.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile W1K.3
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:135): « Lecture seule : voir
//  « qui planifie en ce moment » — a) Rendre l'indication aux profils en
//  lecture seule ». Der Kontrolleur W1 hatte die Anzeige bei den nur
//  lesenden Profilen vermisst; der Inhaber gibt sie zurück.
//
//  WAS GEMESSEN WAR, UND WARUM ES ZWEI RECHTE SIND. Die Pastille „wer plant
//  gerade" hat ZWEI Türen, und sie gehören nicht denselben Leuten:
//   · `praesenzSetzen` — SCHREIBEN. Gehört dem, der planen darf; ein Leser
//     setzt sie nicht (planung.js:1172, `still`). Das bleibt so, der
//     Entscheid ändert daran nichts.
//   · `praesenzLesen`  — LESEN. Steht in derselben Zeile als `nurLesen`:
//     eine Lesung wird nie verweigert.
//  Der Schlag des Plans hängte beide in EINE Kette (App.jsx, vor diesem
//  Los: `await praesenzSetzen(...)` und erst DANN `await praesenzLesen(...)`
//  im selben `try`). Wirft das erste Glied — und `praesenzSetzen` liest
//  selbst, ehe es schreibt (planung.js:1057, `sGet` ohne eigenes try) —,
//  wird das zweite nie erreicht. `planPraesenz` bleibt `null`, und `null`
//  heißt beim Schirm „nichts gemessen": er rendert NICHTS
//  (PlanPraesenz.jsx:34). Ein Recht, das niemand verweigert hat, war damit
//  an das Scheitern eines anderen gebunden.
//
//  WAS DIESE BANK HÄLT:
//   ① die Kette ist getrennt: ein Wurf beim Setzen nimmt die Liste nicht;
//   ② das schweigende Urteil (`{gesetzt:false,still:true}` — genau das, was
//     ein Leser bekommt) nimmt sie auch nicht;
//   ③ scheitert das LESEN, wird nichts behauptet (`liste` bleibt `null`);
//   ④ eine Tür, die keine Liste rendert, gilt als gemessene leere Liste;
//   ⑤ die Reihenfolge bleibt: erst setzen, dann lesen;
//   ⑥ der Schlag wirft nie;
//   ⑦ die Quelle: App.jsx ruft den Schlag und kettet nicht mehr;
//   ⑧ die Quelle: `praesenzLesen` bleibt `nurLesen` — nie verweigert;
//   ⑨ SCHIRM: mit der Liste eines Lesers trägt die Pastille den Namen.
//
//  ERFUNDENE DATEN: „Baustelle Muster", Personen „Muster".
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PlanPraesenz from "../components/PlanPraesenz.jsx";
import { praesenzSchlag, praesenzGemessen } from "../praesenzSchlag.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const PLANUNG = readFileSync("src/data/repositories/planung.js", "utf8");

const TAG = "19.10-25.10.26";
const EINTRAG = {
  sitzung: "s-fremd", name: "Anna Muster", kasten: "Baustelle Muster",
  seit: "2026-10-19T07:00:00Z", bis: Date.now() + 90000,
};

/** Ein Repository, dessen zwei Türen die Bank einzeln brechen kann. */
const repo = ({ setzen, lesen }) => {
  const ruf = [];
  return {
    ruf,
    praesenzSetzen: async (tag, kasten) => { ruf.push(["setzen", tag, kasten]); return setzen(); },
    praesenzLesen: async (tag) => { ruf.push(["lesen", tag]); return lesen(); },
  };
};

describe("QCM W1K.3 — die Lesung hängt nicht am Schreiben", () => {
  it("① ein WURF beim Setzen nimmt dem Leser die Liste nicht mehr", async () => {
    const r = repo({
      setzen: () => { throw new Error("Keine Berechtigung: Rolle „Statistik“ darf im Bereich „Plan“ nicht schreiben"); },
      lesen: () => [EINTRAG],
    });
    const s = await praesenzSchlag(r, TAG, "Baustelle Muster");
    expect(s.setzFehler, "der Fehler wird gemeldet, nicht verschluckt").toContain("Keine Berechtigung");
    expect(s.liste, "und die Liste ist trotzdem da").toEqual([EINTRAG]);
    expect(praesenzGemessen(s)).toBe(true);
  });

  it("② das SCHWEIGENDE Urteil des Lesers nimmt sie auch nicht", async () => {
    // Genau die Form, die `mitWache` einem Leser gibt (torwache.js:133).
    const r = repo({ setzen: () => ({ gesetzt: false, still: true }), lesen: () => [EINTRAG] });
    const s = await praesenzSchlag(r, TAG, "Baustelle Muster");
    expect(s.gesetzt).toEqual({ gesetzt: false, still: true });
    expect(s.setzFehler).toBe(null);
    expect(s.liste).toEqual([EINTRAG]);
  });

  it("③ scheitert das LESEN selbst, wird nichts behauptet", async () => {
    const r = repo({ setzen: () => ({ gesetzt: true }), lesen: () => { throw new Error("Netz weg"); } });
    const s = await praesenzSchlag(r, TAG, "Baustelle Muster");
    expect(s.leseFehler).toBe("Netz weg");
    expect(s.liste, "`null` ist nicht `[]`: nichts gemessen heißt nichts gezeigt").toBe(null);
    expect(praesenzGemessen(s)).toBe(false);
    expect(PlanPraesenz({ eintraege: s.liste, kasten: "Baustelle Muster" }),
      "und der Schirm rendert dann nichts").toBe(null);
  });

  it("④ was keine Liste rendert, gilt als gemessene LEERE Liste", async () => {
    const r = repo({ setzen: () => ({ gesetzt: true }), lesen: () => undefined });
    const s = await praesenzSchlag(r, TAG, "");
    expect(s.liste).toEqual([]);
    expect(praesenzGemessen(s), "gemessen — und niemand sonst").toBe(true);
  });

  it("⑤ die Reihenfolge bleibt: erst setzen, dann lesen", async () => {
    const r = repo({ setzen: () => ({ gesetzt: true }), lesen: () => [] });
    await praesenzSchlag(r, TAG, "Baustelle Muster");
    expect(r.ruf).toEqual([["setzen", TAG, "Baustelle Muster"], ["lesen", TAG]]);
  });

  it("⑥ der Schlag wirft nie — auch ohne Repository", async () => {
    await expect(praesenzSchlag(null, TAG, "")).resolves.toMatchObject({ liste: null, leseFehler: "Kein Repository" });
    const beide = repo({ setzen: () => { throw new Error("a"); }, lesen: () => { throw new Error("b"); } });
    const s = await praesenzSchlag(beide, TAG, "");
    expect(s.setzFehler).toBe("a");
    expect(s.leseFehler).toBe("b");
  });

  it("⑦ QUELLE — App.jsx ruft den Schlag und kettet die zwei Türen nicht mehr", () => {
    expect(APP, "der Schlag ist importiert").toContain('from "../modules/einsatzsteuerung/praesenzSchlag.js"');
    const zeile = APP.split("\n").find((l) => l.includes("praesenzSchlag({"));
    expect(zeile, "und gerufen").toBeTruthy();
    // Die zwei Türen werden am SCHIRM genannt, weil das Liens-Register des
    // LAUF 4 den Schirm liest (liens.test ⑧ : ein Geste, den der Schirm
    // nicht mehr nennt, verliert seinen lien). Die REIHENFOLGE und die
    // Trennung liegen im Schlag, nicht hier.
    expect(zeile, "die schreibende Tür").toContain("planungRepository.praesenzSetzen(");
    // Jede Tür behält IHRE Zeile: LIENS-LAUF-4 ankert die zwei liens an
    // App.jsx:7063 und :7064. Die lesende steht also direkt darunter.
    const alle = APP.split("\n");
    const i = alle.findIndex((l) => l.includes("praesenzSchlag({"));
    expect(alle[i + 1], "die lesende Tür, in ihrer eigenen Zeile").toContain("planungRepository.praesenzLesen(");
    expect(alle[i + 1]).toContain("weekTag");
    // RECALAGE MOTIVÉ — T44 · 41 P47 : le geste est posé sous la clé
    // `schale:qcm_p1_schirm`, ÉTEINTE. Sous AUS la chaîne d'avant doit rester
    // INTACTE — c'est la définition même d'un lot livré éteint, et deux gardes
    // du gel (w1k-waechter-gate, s9-presence-sans-boucle) ancrent leur fenêtre
    // sur son texte exact. Il reste donc UNE chaîne, et une seule : celle de
    // la branche AUS. L'assertion n'est pas affaiblie, elle est précisée —
    // elle dit maintenant OÙ cette chaîne a le droit de vivre, et elle
    // tomberait si une seconde apparaissait, ou si celle-ci sortait du `if`.
    const kette = APP.split("\n").filter((l) => /await\s+planungRepository\.praesenzSetzen\(/.test(l));
    expect(kette, "une seule chaîne, et seulement sous AUS").toHaveLength(1);
    expect(kette[0], "elle vit dans la branche éteinte, jamais ailleurs")
      .toMatch(/if\(!qcmP1SchirmAn\(\)\)await planungRepository\.praesenzSetzen\(weekTag,offenerKasten\);else\{/);
  });

  it("⑧ QUELLE — `praesenzLesen` bleibt `nurLesen`: eine Lesung wird nie verweigert", () => {
    const zeile = PLANUNG.split("\n").find((l) => l.includes("nurLesen:") && l.includes("praesenzLesen"));
    expect(zeile, "die Tür steht unter nurLesen").toBeTruthy();
    expect(zeile, "und das Setzen bleibt schweigend verweigert").toContain("praesenzSetzen");
    expect(zeile).toMatch(/still:\s*\[/);
  });

  it("⑨ SCHIRM — mit der Liste eines Lesers trägt die Pastille den Namen", async () => {
    const r = repo({ setzen: () => ({ gesetzt: false, still: true }), lesen: () => [EINTRAG] });
    const s = await praesenzSchlag(r, TAG, "Baustelle Muster");
    const html = renderToStaticMarkup(
      createElement(PlanPraesenz, { eintraege: s.liste, kasten: "Baustelle Muster" }));
    expect(html, "die Pastille ist da").toContain('data-anker="plan-praesenz"');
    expect(html, "mit dem Namen").toContain("Anna Muster");
    expect(html, "und sagt, dass dieser Kasten bearbeitet wird").toContain("bearbeitet diesen Kasten");
  });
});
