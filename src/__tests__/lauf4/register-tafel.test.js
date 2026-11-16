// ============================================================
//  LAUF 4 · Wortlaut 541 — LES COLONNES SE LISENT À L'ÉCRAN DU MASTER.
//
//  « le test doit retester le gate sweep et le seitenabdeckung mm a l ecran »
//  (clause 541, 11.10.2026). Les deux registres portent leurs colonnes banc
//  et écran (register-spalten.test.js le prouve sur des exemples) ; ce banc
//  prouve que la Diagnose du master les MONTRE : les colonnes, les filtres
//  (code, banc, écran ; vert, rouge, non joué), porte par porte et fonction
//  par fonction, la preuve de chaque vert, et la règle de la maison : un
//  vert sans preuve se montre rouge, un contrôle jamais joué se montre
//  « nicht gespielt », jamais vert ni zéro.
//
//  L'écran est rendu en balisage statique (react-dom/server, l'usage de la
//  maison), une fois avec les registres committés, une fois avec des
//  registres d'exemple écrits ici, où chaque cas se lit d'un coup d'œil.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import GateSweepTafel, { GateSweep, SeitenAbdeckung } from "../../modules/diagnose/components/GateSweepTafel.jsx";
import {
  codeZustand, gespieltZustand, folgeZustand, torZustand, toreFiltern, funktionenFiltern, zaehleTore,
  zaehleFunktionen, staendeFuer, beweisLang, FOLGEN_REIHE,
} from "../../modules/diagnose/registerSpalten.js";
import GATE from "../../diagnose/gate-sweep.json";
import ABDECKUNG from "../../diagnose/seiten-abdeckung.json";
import { registerLaden } from "../../modules/diagnose/registerLaden.js";
// PERF 03.11.2026 : les registres se lisent à la demande (registerLaden.js) ; le banc les lit d'abord, comme l'écran au montage.
await registerLaden();

const K = ["GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH", "MISSING REASON",
  "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE", "AUDIT", "NOTIFICATION", "RÜCKWEG"];
const OFFEN = { stand: "nicht gespielt" };
const bew = (geste, datei, zeile) => ({ geste, datei, zeile });

/** Trois portes d'exemple : chaque cas de l'écran y est une fois. */
const A = "demoRepository.voll";
const B = "demoRepository.liste";
const C = "demoRepository.nackt";
const G1 = "2026-11-26|mitarbeiter|demo-voll|M01";
const G2 = "2026-11-27|lohn|demo-liste";
const BEISPIEL_GATE = {
  erzeugtAm: "2026-12-16T20:00:00.000Z",
  gruende: { L: "Lecture", G0: "Ne défait rien", R0: "Est un Rückweg", M0: "Sans mois" },
  kontrollen: K,
  summe: { portes: 3, gruen: 11, rot: 1, ohne: 21 },
  quellenLauf4: {
    banc: { dateien: ["BEWEIS-BANC-2026-11-26.jsonl", "BEWEIS-BANC-2026-11-27.jsonl"] },
    ecran: { dateien: ["BEWEIS-2026-11-26.jsonl"] },
  },
  tore: [
    { porte: A, modul: "demo", datei: "src/modules/demo/repository.js", zeile: 20, schreibend: true,
      kontrollen: Object.fromEntries(K.map((k) => [k, {
        stand: "gruen", zeile: 22, beleg: "await logEreignis({",
        banc: k === "GOOD ACTOR" ? { stand: "PASS", beweis: bew(G1, "BEWEIS-BANC-2026-11-26.jsonl", 1), n: 1 }
          // un vert SANS sa preuve : l'écran doit le montrer rouge
          : k === "AUDIT" ? { stand: "PASS" } : OFFEN,
        ecran: k === "GOOD ACTOR"
          ? { stand: "FAIL", beweis: { ...bew(G1, "BEWEIS-2026-11-26.jsonl", 1), statut: "BLOCKED", grund: "session perdue" }, n: 1 }
          : OFFEN,
      }])) },
    { porte: B, modul: "demo", datei: "src/modules/demo/repository.js", zeile: 10, schreibend: false,
      kontrollen: Object.fromEntries(K.map((k, i) => [k, {
        stand: "ohne", grund: "L",
        banc: { stand: "PASS", beweis: bew(G2, "BEWEIS-BANC-2026-11-27.jsonl", 1), n: 1 },
        ecran: { stand: "PASS", beweis: bew(G2, "BEWEIS-2026-11-26.jsonl", 2 + i), n: 1 },
      }])) },
    { porte: C, modul: "nackt", datei: "src/modules/nackt/repository.js", zeile: 5, schreibend: true,
      kontrollen: Object.fromEntries(K.map((k) => [k, k === "AUDIT"
        ? { stand: "rot", grund: "A1", banc: OFFEN, ecran: OFFEN }
        : { stand: "ohne", grund: "G0", banc: OFFEN, ecran: OFFEN }])) },
  ],
};

const FOLGEN_OFFEN = { rueckweg: { banc: OFFEN, ecran: OFFEN }, monatLock: { banc: OFFEN, ecran: OFFEN },
  notification: { banc: OFFEN, ecran: OFFEN }, verlauf: { banc: OFFEN, ecran: OFFEN } };
const BEISPIEL_ABDECKUNG = {
  erzeugtAm: "2026-12-16T20:00:00.000Z",
  regel: "Regel",
  summe: { seiten: 191, funktionen: 2, ausDokument: 2, ausZweiterQuelle: 0, schirmeNachAbbildung: 0, pass: 2, quote: 100, nichtGespielt: 0 },
  quellenLauf4: { banc: { dateien: ["BEWEIS-BANC-2026-11-26.jsonl"] }, ecran: { dateien: ["BEWEIS-2026-11-26.jsonl"] } },
  zeilen: [
    { anker: "mitarbeiter-demo", pdf: 12, profil: "mitarbeiter", funktion: "Demo › Speichern", result: "PASS",
      rueckweg: "erwartet", monatLock: "erwartet", notification: "nicht erwartet", verlauf: "erwartet",
      banc: { stand: "PASS", beweis: bew(G1, "BEWEIS-BANC-2026-11-26.jsonl", 1), n: 1 },
      ecran: { stand: "PASS", beweis: bew(G1, "BEWEIS-2026-11-26.jsonl", 2), n: 1 },
      tore: [A],
      folgen: { ...FOLGEN_OFFEN,
        verlauf: { banc: { stand: "PASS", beweis: { tor: A, kontrolle: "AUDIT", ...bew(G1, "BEWEIS-BANC-2026-11-26.jsonl", 1) } },
          ecran: { stand: "FAIL", beweis: { tor: A, kontrolle: "AUDIT", ...bew(G1, "BEWEIS-2026-11-26.jsonl", 1), statut: "FAIL" } } },
        monatLock: { banc: { stand: "nicht gespielt", fehlt: A }, ecran: { stand: "nicht gespielt", fehlt: A } } } },
    { anker: "lohn-alt", pdf: 80, profil: "lohn", funktion: "Demo › Alt", result: "PASS",
      rueckweg: "nicht genannt", monatLock: "nicht genannt", notification: "nicht erwartet", verlauf: "nicht genannt",
      banc: OFFEN, ecran: OFFEN, tore: [], folgen: FOLGEN_OFFEN },
  ],
};

const html = (el) => renderToStaticMarkup(el);
const zeilenVon = (h) => (h.match(/<tbody>([\s\S]*?)<\/tbody>/) || ["", ""])[1].split("</tr>").filter((x) => x.includes("<tr"));
const kopfVon = (h) => ((h.match(/<thead>([\s\S]*?)<\/thead>/) || ["", ""])[1].match(/<th[ >]/g) || []).length;
const zaehlerZeile = (h, spalte) => (h.match(new RegExp(`<div class="kf-item-z" data-spalte="${spalte}">([\\s\\S]*?)</div>`)) || ["", ""])[1];

describe("LAUF 4 · l'écran Diagnose montre les colonnes du Gate Sweep (Wortlaut 541)", () => {
  it("① les registres committés : la première ligne de compteurs et les quinze colonnes restent là où la sonde les lit", () => {
    const h = html(createElement(GateSweep));
    const erste = (h.match(/<div class="sec-b"><div class="kf-item-z">([\s\S]*?)<\/div>/) || ["", ""])[1];
    expect((erste.match(/<span>/g) || []).length).toBe(5);
    expect(erste).toContain(`<b>${GATE.summe.portes}</b>`);
    expect(erste).toContain(`<b>${GATE.summe.gruen}</b>`);
    expect(kopfVon(h)).toBe(4 + GATE.kontrollen.length);
    expect(zeilenVon(h).length).toBe(Math.min(120, GATE.tore.length));
  });

  it("② les registres committés : les lignes banc et écran comptent avec la règle de l'écran, et disent la même chose que le banc", () => {
    for (const s of ["banc", "ecran"]) {
      const z = zaehleTore(GATE.tore, GATE.kontrollen, s);
      expect(z.gruen).toBe(GATE.summeSpalten[s].pass);
      expect(z.rot).toBe(GATE.summeSpalten[s].fail);
      expect(z.offen).toBe(GATE.summeSpalten[s].nichtGespielt);
      const h = html(createElement(GateSweep));
      expect(zaehlerZeile(h, s)).toContain(`nicht gespielt: <b>${z.offen}</b>`);
    }
  });

  it("③ quatre filtres, dans l'ordre : module, contrôle, colonne, état ; chacun dit sa valeur", () => {
    // JosanWahl rend en balisage le bouton de la valeur choisie ; la liste s'ouvre au clic.
    const knoepfe = (start) => [...html(createElement(GateSweep, { gate: BEISPIEL_GATE, start }))
      .matchAll(/<span class="jw-wert" title="([^"]*)">/g)].map((m) => m[1]);
    expect(knoepfe({})).toEqual(["Alle Module", "Alle Kontrollen", "Code-Lesung", "Alle Stände"]);
    expect(knoepfe({ modul: "demo", kontrolle: "AUDIT", spalte: "banc", stand: "offen" }))
      .toEqual(["demo", "AUDIT", "Prüfstand", "nicht gespielt"]);
    expect(knoepfe({ spalte: "ecran", stand: "gruen" }).slice(2)).toEqual(["Bildschirm", "grün"]);
    expect(knoepfe({ spalte: "code", stand: "ohne" }).slice(2)).toEqual(["Code-Lesung", "ohne Objekt"]);
  });

  it("④ colonne banc : un vert montre sa preuve, un vert SANS preuve se montre rouge, un non-joué reste « nicht gespielt »", () => {
    const h = html(createElement(GateSweep, { gate: BEISPIEL_GATE, start: { spalte: "banc" } }));
    const a = zeilenVon(h).find((z) => z.includes(A));
    const zellen = a.match(/<td data-stand="[a-z]+" title="[^"]*">[^<]*<\/td>/g);
    // 13.10 — ON COMPARE À LA CHOSE, PAS À UN LITTÉRAL : une cellule par
    // contrôle, et les contrôles sont ceux du registre. Si le cahier en ajoute
    // un douzième, ce banc suit au lieu de rougir pour un chiffre en retard.
    expect(zellen.length).toBe(K.length);
    expect(zellen[0]).toMatch(/data-stand="gruen"/);
    expect(zellen[0]).toContain(`${G1} · BEWEIS-BANC-2026-11-26.jsonl:1`);
    expect(zellen[0]).toContain("🟢");
    expect(zellen[8], "AUDIT : vert sans preuve").toMatch(/data-stand="rot"/);
    expect(zellen[8]).toContain("grün ohne Beweis, als rot gezeigt");
    expect(zellen[8]).toContain("🔴");
    expect(zellen[1]).toMatch(/data-stand="offen"/);
    expect(zellen[1]).toContain("◌");
    expect(zellen[1]).not.toContain("🟢");
  });

  it("⑤ les compteurs banc et écran comptent un vert sans preuve comme rouge, et le non-joué comme non-joué", () => {
    const h = html(createElement(GateSweep, { gate: BEISPIEL_GATE }));
    const banc = zaehlerZeile(h, "banc");
    expect(banc).toContain("grün: <b>12</b>");
    expect(banc).toContain("rot: <b>1</b>");
    expect(banc).toContain("nicht gespielt: <b>20</b>");
    expect(banc).toContain("Beweisdateien: 2");
    const ecran = zaehlerZeile(h, "ecran");
    expect(ecran).toContain("grün: <b>11</b>");
    expect(ecran).toContain("rot: <b>1</b>");
    expect(ecran).toContain("nicht gespielt: <b>21</b>");
  });

  it("⑥ filtrer par colonne et par état, porte par porte", () => {
    const tore = (start) => zeilenVon(html(createElement(GateSweep, { gate: BEISPIEL_GATE, start })))
      .map((z) => [A, B, C].find((p) => z.includes(`<b>${p}</b>`)));
    expect(tore({ spalte: "ecran", stand: "gruen" })).toEqual([B]);
    expect(tore({ spalte: "banc", stand: "rot" })).toEqual([A]);
    expect(tore({ spalte: "banc", stand: "offen" })).toEqual([C]);
    expect(tore({ spalte: "code", stand: "rot" })).toEqual([C]);
    expect(tore({ spalte: "code", stand: "ohne" })).toEqual([B]);
    expect(tore({ spalte: "ecran", stand: "rot", kontrolle: "GOOD ACTOR" })).toEqual([A]);
    expect(tore({ spalte: "banc", stand: "gruen", kontrolle: "AUDIT" }), "un vert sans preuve n'est pas vert au filtre").toEqual([B]);
  });

  it("⑦ un contrôle choisi : ses trois colonnes côte à côte, avec la ligne de source et le fichier de preuve", () => {
    const h = html(createElement(GateSweep, { gate: BEISPIEL_GATE, start: { kontrolle: "GOOD ACTOR" } }));
    expect(kopfVon(h)).toBe(4 + 3);
    expect(h).toMatch(/<th>Code-Lesung<\/th><th>Prüfstand<\/th><th>Bildschirm<\/th>/);
    const a = zeilenVon(h).find((z) => z.includes(A));
    expect(a).toContain("Zeile 22");
    expect(a).toContain("BEWEIS-BANC-2026-11-26.jsonl:1");
    expect(a).toMatch(/data-spalte="ecran" data-stand="rot"[^>]*BLOCKED · session perdue/);
  });

  it("⑧ le détail d'une porte : pour chaque contrôle, le code, le banc et l'écran, et la preuve de chaque vert", () => {
    const h = html(createElement(GateSweep, { gate: BEISPIEL_GATE, start: { detail: A } }));
    const d = (h.match(/<div class="kf-item" data-tor="[^"]+">([\s\S]*?)<div class="tbl-wrap"/) || ["", ""])[1];
    expect((d.match(/data-kontrolle=/g) || []).length).toBe(K.length);
    expect(d).toContain(`${G1} · BEWEIS-BANC-2026-11-26.jsonl:1`);
    expect(d).toContain("BLOCKED · session perdue");
    expect(d).toContain("grün ohne Beweis, als rot gezeigt");
    expect(d).toContain("Zeile 22");
  });
});

describe("LAUF 4 · l'écran Diagnose montre les colonnes de la Seitenabdeckung (Wortlaut 541)", () => {
  it("⑨ les registres committés : la ligne de la campagne reste la première, et le LAUF 4 suit, « nicht gespielt » partout", () => {
    const h = html(createElement(SeitenAbdeckung));
    const sec = h;
    const erste = (sec.match(/<div class="kf-item-z">([\s\S]*?)<\/div>/) || ["", ""])[1];
    expect(erste).toContain(`<b>${ABDECKUNG.summe.funktionen}</b>`);
    expect(erste).toMatch(/PASS: <b>\d+<\/b>/);
    for (const s of ["banc", "ecran"]) {
      const z = zaehleFunktionen(ABDECKUNG.zeilen, s);
      expect(z.gruen).toBe(ABDECKUNG.summeLauf4[s].pass);
      expect(z.offen).toBe(ABDECKUNG.summeLauf4[s].nichtGespielt);
      expect(zaehlerZeile(h, s)).toContain(`nicht gespielt: <b>${z.offen}</b>`);
    }
    // les deux premiers sélecteurs restent profil puis résultat de la campagne : la sonde les pose par rang
    const knoepfe = [...h.matchAll(/<span class="jw-wert" title="([^"]*)">/g)].map((m) => m[1]);
    expect(knoepfe).toEqual(["Alle Profile", "Alle Ergebnisse", "Prüfstand", "Alle Stände"]);
    const k2 = [...html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG, start: { spalte: "ecran", stand: "offen" } }))
      .matchAll(/<span class="jw-wert" title="([^"]*)">/g)].map((m) => m[1]);
    expect(k2.slice(2)).toEqual(["Bildschirm", "nicht gespielt"]);
  });

  it("⑩ chaque fonction montre banc et écran, avec la preuve du vert", () => {
    const h = html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG }));
    expect(h).toMatch(/<th>Kampagne bis 08.10.<\/th><th>Prüfstand<\/th><th>Bildschirm<\/th>/);
    const [demo, alt] = zeilenVon(h);
    expect(demo).toMatch(/data-spalte="banc" data-stand="gruen" title="[^"]*BEWEIS-BANC-2026-11-26.jsonl:1/);
    expect(demo).toMatch(/data-spalte="ecran" data-stand="gruen" title="[^"]*BEWEIS-2026-11-26.jsonl:2/);
    // vert dans la campagne, jamais rejoué au LAUF 4 : non joué, pas vert
    expect(alt).toMatch(/data-spalte="ecran" data-stand="offen"/);
    expect(alt).not.toMatch(/data-spalte="ecran" data-stand="gruen"/);
  });

  it("⑪ les suites se lisent dans la colonne choisie, l'attente de l'Abbildung en infobulle", () => {
    const banc = zeilenVon(html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG, start: { spalte: "banc" } })))[0];
    expect(banc).toMatch(/data-folge="verlauf" data-stand="gruen" title="Prüfstand · grün · Erwartung der Abbildung: erwartet"/);
    expect(banc).toMatch(/data-folge="monatLock" data-stand="offen"/);
    const ecran = zeilenVon(html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG, start: { spalte: "ecran" } })))[0];
    expect(ecran).toMatch(/data-folge="verlauf" data-stand="rot"/);
  });

  it("⑫ filtrer fonction par fonction : colonne et état", () => {
    const anker = (start) => zeilenVon(html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG, start })))
      .map((z) => (z.includes("Demo › Speichern") ? "mitarbeiter-demo" : "lohn-alt"));
    expect(anker({ spalte: "ecran", stand: "gruen" })).toEqual(["mitarbeiter-demo"]);
    expect(anker({ spalte: "ecran", stand: "offen" })).toEqual(["lohn-alt"]);
    expect(anker({ spalte: "banc", stand: "rot" })).toEqual([]);
    expect(anker({ ergebnis: "PASS", spalte: "banc", stand: "offen" })).toEqual(["lohn-alt"]);
  });

  it("⑬ le détail d'une fonction : banc, écran, ses portes, et chaque suite avec sa preuve ou ce qui manque", () => {
    const h = html(createElement(SeitenAbdeckung, { abdeckung: BEISPIEL_ABDECKUNG, start: { detail: "mitarbeiter-demo" } }));
    const d = (h.match(/<div class="kf-item" data-funktion="mitarbeiter-demo">([\s\S]*?)<div class="tbl-wrap"/) || ["", ""])[1];
    expect(d).toContain(`${G1} · BEWEIS-BANC-2026-11-26.jsonl:1`);
    expect(d).toContain(A);
    expect(d).toContain(`${A} · AUDIT · ${G1} · BEWEIS-BANC-2026-11-26.jsonl:1`);
    expect(d).toContain(`fehlt: ${A}`);
    expect((d.match(/data-folge=/g) || []).length).toBe(FOLGEN_REIHE.length);
  });
});

describe("LAUF 4 · la règle de l'affichage, en un seul endroit (registerSpalten.js)", () => {
  it("⑭ un vert sans preuve est rouge ; un état inconnu ou absent est « nicht gespielt », jamais vert", () => {
    expect(gespieltZustand({ stand: "PASS", beweis: bew("g", "BEWEIS-2026-11-26.jsonl", 3) }).z).toBe("gruen");
    expect(gespieltZustand({ stand: "PASS", beweis: bew("g", "BEWEIS-2026-11-26.jsonl", 0) })).toEqual({ z: "rot", ohneBeleg: true });
    expect(gespieltZustand({ stand: "PASS" })).toEqual({ z: "rot", ohneBeleg: true });
    expect(gespieltZustand({ stand: "FAIL" }).z).toBe("rot");
    expect(gespieltZustand(undefined).z).toBe("offen");
    expect(gespieltZustand({ stand: "grün" })).toEqual({ z: "offen", unbekannt: true });
    expect(codeZustand({ stand: "gruen", beleg: "x" }, "AUDIT")).toEqual({ z: "rot", ohneBeleg: true });
    expect(codeZustand({ stand: "gruen", beleg: "Symmetrisches Tor: y" }, "RÜCKWEG").z).toBe("gruen");
    expect(codeZustand(undefined, "AUDIT").z).toBe("offen");
    expect(folgeZustand({ folgen: { verlauf: { banc: { stand: "PASS", beweis: bew("g", "f", 1) } } } }, "verlauf", "banc"))
      .toEqual({ z: "rot", ohneBeleg: true });
  });

  it("⑮ une porte : un rouge suffit, un vert demande ses onze contrôles", () => {
    const [a, b, c] = BEISPIEL_GATE.tore;
    expect(torZustand(a, "banc", K)).toBe("rot");
    expect(torZustand(b, "banc", K)).toBe("gruen");
    expect(torZustand(c, "banc", K)).toBe("offen");
    expect(torZustand(c, "code", K)).toBe("rot");
    expect(staendeFuer("code")).toEqual(["gruen", "rot", "ohne"]);
    // Le filtre des colonnes jouées offre le quatrième état : sans lui, le
    // master ne pourrait pas demander « montre-moi ce que le monde a bloqué ».
    // 14.10.2026 (K12) : et le CINQUIÈME, « ohne Objekt », que la cellule rend
    // depuis le 13.10 et que le filtre ne savait pas demander (garde ㉑).
    expect(staendeFuer("ecran")).toEqual(["gruen", "rot", "blockiert", "ohne", "offen"]);
    expect(toreFiltern(BEISPIEL_GATE.tore, K, { modul: "nackt" }).map((t) => t.porte)).toEqual([C]);
    expect(funktionenFiltern(BEISPIEL_ABDECKUNG.zeilen, { profil: "lohn" }).length).toBe(1);
    expect(beweisLang({ tor: A, kontrolle: "AUDIT", geste: G1, datei: "f", zeile: 2 })).toBe(`${A} · AUDIT · ${G1} · f:2`);
  });
});

describe("LAUF 4 · ce que la relecture du 11.10 a corrigé, vu de l'écran", () => {
  /** Un registre d'exemple dont on change une cellule, une suite ou la source. */
  const mit = (aender) => {
    const g = JSON.parse(JSON.stringify(BEISPIEL_GATE));
    aender(g);
    return g;
  };

  it("⑯ les lignes illisibles et les contrôles sans porte se comptent à côté des verts", () => {
    const g = mit((x) => { x.quellenLauf4.banc = { dateien: ["BEWEIS-BANC-2026-11-26.jsonl"], unlesbar: 2, nichtZuordenbar: 3 }; });
    const h = html(createElement(GateSweep, { gate: g }));
    const banc = zaehlerZeile(h, "banc");
    expect(banc).toContain("Beweisdateien: 1");
    expect(banc).toMatch(/data-fehler="unlesbar"[^>]*>[^<]*unlesbare Zeilen: <b>2<\/b>/);
    expect(banc).toMatch(/data-fehler="nichtZuordenbar"[^>]*>[^<]*nicht zuordenbar: <b>3<\/b>/);
    // zéro ne s'affiche pas : une ligne de compteurs ne crie pas pour rien
    expect(zaehlerZeile(h, "ecran")).not.toContain("unlesbare Zeilen");
  });

  it("⑰ un registre qui ne dit pas d'où viennent ses colonnes montre « unbekannt », jamais un zéro", () => {
    const g = mit((x) => { delete x.quellenLauf4; });
    const banc = zaehlerZeile(html(createElement(GateSweep, { gate: g })), "banc");
    expect(banc).toContain("Beweisdateien: unbekannt");
    expect(banc).not.toContain("Beweisdateien: 0");
    const a = JSON.parse(JSON.stringify(BEISPIEL_ABDECKUNG));
    delete a.quellenLauf4;
    expect(zaehlerZeile(html(createElement(SeitenAbdeckung, { abdeckung: a })), "ecran")).toContain("Beweisdateien: unbekannt");
  });

  
  it("⑲ une fonction qui ne fait que lire a ses suites « ohne Objekt », jamais vertes ni rouges", () => {
    const a = JSON.parse(JSON.stringify(BEISPIEL_ABDECKUNG));
    const z = a.zeilen[0];
    z.tore = ["demoRepository.liste"];
    for (const f of ["rueckweg", "monatLock", "notification", "verlauf"])
      z.folgen[f] = { banc: { stand: "ohne Objekt", grund: "L" }, ecran: { stand: "ohne Objekt", grund: "L" } };
    expect(folgeZustand(z, "verlauf", "banc")).toEqual({ z: "ohne" });
    const zeile = zeilenVon(html(createElement(SeitenAbdeckung, { abdeckung: a, start: { spalte: "banc" } })))[0];
    expect(zeile).toMatch(/data-folge="verlauf" data-stand="ohne"[^>]*nur lesende Tore/);
    expect(zeile).toContain("ohne Objekt");
  });

  it("㉑ le CINQUIÈME état se compte et se demande AUSSI aux colonnes banc et écran", () => {
    // 14.10.2026, K12 — DEUX DÉFAUTS MESURÉS DE L'ÉCRAN DE MES REGISTRES,
    // nés du cinquième état posé le 13.10 (« ohne Objekt », la case d'une
    // porte ou d'une fonction de LECTURE touchée : rien ne lui est demandé).
    // La cellule le rend déjà (`registerSpalten.js` l. 71 et 110) et l'écran
    // le peint ⚪, mais :
    //   ① `zaehleFunktionen` ne POSAIT PAS la clef `ohne` dans son compteur :
    //      `s["ohne"]++` sur `undefined` rendait NaN, et la fonction
    //      disparaissait de TOUS les comptes de l'écran — mesuré :
    //      { gruen: 0, rot: 0, offen: 0, blockiert: 0, ohne: NaN }. Une ligne
    //      qui existe et qui n'est comptée nulle part est exactement le
    //      défaut que ces registres existent pour empêcher.
    //   ② `staendeFuer` ne l'offrait pas au FILTRE des colonnes banc et
    //      écran : les 175 cellules « ohne Objekt » de la colonne banc du
    //      Gate Sweep se voyaient, mais ne se demandaient pas, et les états
    //      du filtre ne sommaient plus la surface.
    const zeilen = [{
      anker: "temoin-lecture", banc: { stand: "ohne Objekt" }, ecran: { stand: "nicht gespielt" }, folgen: {},
    }];
    const s = zaehleFunktionen(zeilen, "banc");
    expect(Number.isFinite(s.ohne), "le compteur du cinquième état rend NaN").toBe(true);
    expect(s.ohne).toBe(1);
    // et la somme des états rend bien la surface : aucune ligne ne s'évapore.
    expect(Object.values(s).reduce((a, b) => a + b, 0), "une ligne n'est comptée dans aucun état").toBe(zeilen.length);

    // Le filtre peut demander chacun des états que la colonne peut rendre.
    for (const spalte of ["banc", "ecran"])
      expect(staendeFuer(spalte), `${spalte} : un état qui se voit mais ne se demande pas`).toContain("ohne");
  });

  it("⑳ un contrôle de code absent empêche le vert de la porte entière : un inconnu n'est jamais vert", () => {
    const t = { porte: "x.y", modul: "x", kontrollen: Object.fromEntries(K.map((k) => [k,
      k === "AUDIT" ? undefined : { stand: "gruen", zeile: 3, beleg: "x", banc: OFFEN, ecran: OFFEN }])) };
    expect(torZustand(t, "code", K)).toBe("offen");
  });
});

describe("LAUF 4 · les règles de la maison sur cet écran", () => {
  const QUELLE = readFileSync(join(process.cwd(), "src", "modules", "diagnose", "components", "GateSweepTafel.jsx"), "utf8");
  const LOGIK = readFileSync(join(process.cwd(), "src", "modules", "diagnose", "registerSpalten.js"), "utf8");

  
  it("㉒ aucune couleur écrite en dur : les classes de la maison portent les couleurs", () => {
    for (const src of [QUELLE, LOGIK]) {
      expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b(?![^\n]*\/\/)/);
      expect(src).not.toMatch(/\brgba?\(/);
      expect(src).not.toMatch(/\bcolor\s*:/);
      expect(src).not.toMatch(/\bbackground(-color)?\s*:/);
    }
  });

  it("㉓ la section reste dans la Diagnose du master : rien n'est retiré", () => {
    const dv = readFileSync(join(process.cwd(), "src", "modules", "diagnose", "components", "DiagnoseView.jsx"), "utf8");
    expect(dv).toContain("<GateSweepTafel />");
    const h = html(createElement(GateSweepTafel));
    expect(h).toContain("GATE SWEEP · REPOSITORY-TORE");
    expect(h).toContain("SEITEN-ABDECKUNG · ZWEI QUELLEN");
  });
});


// ============================================================
//  ⑯ LE QUATRIÈME ÉTAT SE VOIT, ET IL DIT POURQUOI (13.10.2026).
//
//  Mesuré ce jour sur le rejeu de K2 : 45,8 % des cibles de contrôle ne sont
//  pas une réponse de l'app (geste non jouable au banc, monde non semé, banc
//  qui a levé). Les montrer en rouge accusait l'app, les ranger parmi les non
//  joués faisait croire la campagne en retard. L'écran les montre donc pour
//  ce qu'elles sont, avec le motif que le joueur a écrit.
// ============================================================
describe("LAUF 4 · l'écran montre le quatrième état des colonnes (Wortlaut 541)", () => {
  const BLOQUE = { stand: "BLOCKED", beweis: { geste: G1, datei: "BEWEIS-BANC-2026-11-26.jsonl", zeile: 7, statut: "MONDE", grund: "la semaine 07.12-13.12.26 n'existe pas au plan" }, n: 1 };

  it("⑯ un bloqué se montre bloqué, et sans son motif il se montre rouge", () => {
    expect(gespieltZustand(BLOQUE)).toEqual({ z: "blockiert", grund: BLOQUE.beweis.grund });
    // Un bloqué muet ne se peint pas en gris : sans motif, rien ne le
    // distingue d'un silence, donc il reste rouge.
    expect(gespieltZustand({ stand: "BLOCKED", beweis: {} })).toEqual({ z: "rot", ohneBeleg: true });
    expect(gespieltZustand({ stand: "BLOCKED" })).toEqual({ z: "rot", ohneBeleg: true });
    // Les trois autres états ne bougent pas.
    expect(gespieltZustand({ stand: "FAIL" }).z).toBe("rot");
    expect(gespieltZustand(OFFEN).z).toBe("offen");
  });

  it("⑯ une porte : un bloqué n'est ni un vert, ni un rouge, ni un « pas encore joué »", () => {
    const tor = (sonder) => ({ kontrollen: Object.fromEntries(K.map((k) => [k,
      { banc: k === "AUDIT" ? sonder : { stand: "PASS", beweis: bew(G1, "BEWEIS-BANC-2026-11-26.jsonl", 1) } }])) });
    // Dix verts et un bloqué : la porte n'est pas verte, et elle dit pourquoi.
    expect(torZustand(tor(BLOQUE), "banc", K)).toBe("blockiert");
    // Un rouge l'emporte sur tout, un contrôle encore à jouer laisse la porte ouverte.
    expect(torZustand(tor({ stand: "FAIL" }), "banc", K)).toBe("rot");
    expect(torZustand(tor(OFFEN), "banc", K)).toBe("offen");
    // Les onze verts font le vert, comme avant.
    expect(torZustand(tor({ stand: "PASS", beweis: bew(G1, "BEWEIS-BANC-2026-11-26.jsonl", 1) }), "banc", K)).toBe("gruen");
    // Et le compte sépare les quatre états.
    const z = zaehleTore([tor(BLOQUE)], K, "banc");
    expect(z).toMatchObject({ gruen: 10, rot: 0, blockiert: 1, offen: 0 });
  });

  it("⑯ l'écran compte les bloqués à part et montre le motif du joueur", () => {
    const gate = JSON.parse(JSON.stringify(BEISPIEL_GATE));
    gate.tore[0].kontrollen["CLOSED MONTH"].banc = BLOQUE;
    const h = html(createElement(GateSweep, { gate, start: { detail: A } }));
    // Le compteur de la colonne banc porte sa propre ligne de bloqués.
    expect(zaehlerZeile(h, "banc")).toContain("<b>1</b>");
    expect(h).toContain("nie gemessen (BLOCKED)");
    // Le motif du joueur passe INTACT, et il est bien celui du bloqué.
    expect(h).toContain("la semaine 07.12-13.12.26 n&#x27;existe pas au plan");
    // Un bloqué n'est jamais compté vert.
    const z = zaehleTore(gate.tore, gate.kontrollen, "banc");
    expect(z.blockiert).toBe(1);
    expect(zaehlerZeile(h, "banc")).toContain(`grün: <b>${z.gruen}</b>`);
  });

  });

describe("LAUF 4 · l'écran dit POURQUOI une case n'est pas jouée (07.11.2026, K12)", () => {
  // Le registre porte `warum` sur chaque « nicht gespielt » (register-spalten.mjs,
  // warumOffen). L'écran le montre en infobulle et dans le détail ; il ne change
  // ni la couleur ni le mot de l'état.
  const WARTET = { stand: "nicht gespielt", warum: { art: "wartet", phase: "F", tage: ["2026-12-05"] } };
  const SPIELBAR = { stand: "nicht gespielt", warum: { art: "nicht spielbar", grund: "non jouable à l'écran : porte x",
    beweis: { geste: G1, datei: "BEWEIS-2026-11-26.jsonl", zeile: 7, statut: "SKIP" } } };
  const OHNE_ZEILE = { stand: "nicht gespielt", warum: { art: "ohne Zeile", gesten: 4, beispiele: [G2], tage: ["2026-11-27"] } };
  const KEIN = { stand: "nicht gespielt", warum: { art: "kein Geste" } };
  const VERALTET = { stand: "nicht gespielt", warum: { art: "veraltet", beweis: { geste: G1, datei: "BEWEIS-2026-11-26.jsonl", zeile: 9 } } };
  const abdeckung = () => {
    const a = JSON.parse(JSON.stringify(BEISPIEL_ABDECKUNG));
    a.zeilen[1].banc = OHNE_ZEILE;
    a.zeilen[1].ecran = WARTET;
    return a;
  };

  it("㉔ une fonction non jouée montre son motif, dans l'infobulle ET dans le détail, sans changer d'état", () => {
    const h = html(createElement(SeitenAbdeckung, { abdeckung: abdeckung(), start: { detail: "lohn-alt" } }));
    const alt = zeilenVon(h).find((z) => z.includes("Demo › Alt"));
    expect(alt).toMatch(/data-spalte="ecran" data-stand="offen" title="[^"]*wartet auf Phase F[^"]*2026-12-05/);
    expect(alt).toMatch(/data-spalte="banc" data-stand="offen" title="[^"]*4 Gesten ohne Beweiszeile[^"]*/);
    const d = (h.match(/<div class="kf-item" data-funktion="lohn-alt">([\s\S]*?)<div class="tbl-wrap"/) || ["", ""])[1];
    expect(d).toContain("wartet auf Phase F");
    expect(d).toContain(G2);
  });

  it("㉕ les cinq motifs ont chacun leur phrase, et la phrase de la recette passe intacte", () => {
    const gate = JSON.parse(JSON.stringify(BEISPIEL_GATE));
    const c = gate.tore[2].kontrollen;
    c["GOOD ACTOR"].ecran = SPIELBAR;
    c["WRONG ACTOR"].ecran = KEIN;
    c["CLOSED MONTH"].ecran = VERALTET;
    c["MISSING REASON"].ecran = WARTET;
    c["DOUBLE CLICK"].ecran = OHNE_ZEILE;
    const h = html(createElement(GateSweep, { gate, start: { detail: C } }));
    expect(h).toContain("nicht spielbar: non jouable à l&#x27;écran : porte x");
    expect(h).toContain("BEWEIS-2026-11-26.jsonl:7");
    expect(h).toContain("keine Geste des Drehbuchs");
    expect(h).toContain("Beweis veraltet");
    expect(h).toContain("wartet auf Phase F");
    expect(h).toContain("4 Gesten ohne Beweiszeile");
    // l'état ne bouge pas : toujours « nicht gespielt »
    const z = zaehleTore(gate.tore, gate.kontrollen, "ecran");
    expect(z.gruen + z.rot + z.blockiert).toBe(zaehleTore(BEISPIEL_GATE.tore, BEISPIEL_GATE.kontrollen, "ecran").gruen
      + zaehleTore(BEISPIEL_GATE.tore, BEISPIEL_GATE.kontrollen, "ecran").rot
      + zaehleTore(BEISPIEL_GATE.tore, BEISPIEL_GATE.kontrollen, "ecran").blockiert);
  });
});
