// ============================================================
//  QCM R1-NACHZUG · 30.10.2026 (K1-R1-NACHZUG) — die Szenen des Drehbuchs
//  folgen den Inhaber-Entscheiden von LOS-R1/R1B.
//   ① B7 b (Inhaber : « la paie voit les jours des congés et peut lire et
//     écrire ») : die Handszene 2026-12-15 (K7, woche3) erwartet, dass der
//     Lohn das Urlaubskonto von M16 SETZT — nicht mehr, dass er abgewiesen
//     wird. Die Tür urlaubSpeichern liegt seit R1B im Bereich „urlaubkonto“.
//   ② jede Handszene (woche3, stoerung, v3) an einer Tür des Bereichs
//     „urlaubkonto“ folgt dem Code : ein Refus unter WRONG ACTOR nur für ein
//     Profil, dem der Bereich zu ist, ein „ok“ nur für eines, dem er offen
//     ist. (Nur dieser Bereich : an anderen Türen gibt es Wachen hinter der
//     Domäne, eigen/Zuständigkeit, die dieser Bank nicht liest.)
//   ③ C5 b / B7 b : das Relevé K10 trägt die zwei neuen Menüs (EL « Alle
//     Aufgaben », Lohn « Urlaub ») mit je einem gespielten Geste.
//   ④ C5 b : im Kontroll-Tag 2026-11-28 sieht die EL die Tür
//     todoPruefungAufheben auf « Alle Aufgaben » (sieht true, vom Generator
//     kontrollen.mjs aus R1B 5225b0183) — kein Profil-Relevé ohne das Menü.
//  ROT auf 5225b0183 (feat/qcm-los-r1b) : ①②③ ; ④ rot auf 0d7446d0e
//  (feat/qcm-los-r1, vor dem Generator-Lauf von R1B). Keine echten Daten.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DREHBUCH_DIR, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { schreibRollen } from "../../lib/roles.js";

const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const GATE = JSON.parse(lies("src/diagnose/gate-sweep.json"));
const TORE = new Map(GATE.tore.map((t) => [t.porte, t]));
const RELEVE = JSON.parse(lies("docs/AUTOPILOT/VT2609/LAUF-4/PROFILE-LAUF-4.json"));
const DROLE = {
  master: "master", gf: "chefin", teamleiter: "teamleiter", einsatzleiter: "einsatzleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fahrgemeinschaft: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", projektmanager: "projektmanager", qm: "qm", mitarbeiter: null,
};
const datei = (re) => readdirSync(DREHBUCH_DIR).filter((n) => re.test(n)).sort();
const gestenAus = (namen) => namen.flatMap((n) => JSON.parse(readFileSync(join(DREHBUCH_DIR, n), "utf8")).gesten);
const HAND = gestenAus(datei(/^\d{4}-\d{2}-\d{2}\.(woche3|stoerung|v3)\.json$/));
const DECKUNG = gestenAus(datei(/^\d{4}-\d{2}-\d{2}\.deckung\.json$/));
const KONTROLLE_1128 = gestenAus(["2026-11-28.kontrolle.json"]);

/** Der Bereich einer Schreibtür, im Quelltext an ihrer torWache gelesen (Text, nicht Zeilennummer). */
const QUELLEN = {};
function bereichVon(porte) {
  const t = TORE.get(porte);
  if (!t || !t.schreibend) return null;
  const wa = t.kontrollen["WRONG ACTOR"] || {};
  if (!wa.beleg || !/torWache\(/.test(wa.beleg)) return null;
  const methode = porte.split(".").slice(1).join(".");
  const txt = (QUELLEN[t.datei] ??= lies(t.datei));
  const toutes = [...txt.matchAll(/torWache\(/g)].map((m) => m.index);
  const depart = txt.split("\n").slice(0, Math.max(0, wa.zeile - 1)).join("\n").length;
  const i = toutes.reduce((a, b) => (Math.abs(b - depart) < Math.abs(a - depart) ? b : a));
  let d = 0, j = i + 8;
  for (; j < txt.length; j++) { if (txt[j] === "(") d++; else if (txt[j] === ")" && --d === 0) break; }
  const call = txt.slice(i, j + 1);
  const ohne = (call.match(/ohneWache:\s*\[([^\]]*)\]/) || [null, ""])[1];
  if ([...ohne.matchAll(/"([A-Za-z0-9_]+)"/g)].some((x) => x[1] === methode)) return null;
  const je = Object.fromEntries([...((call.match(/je:\s*\{([^}]*)\}/) || [null, ""])[1]).matchAll(/"?([A-Za-z0-9_]+)"?\s*:\s*"([a-z_]+)"/g)].map((x) => [x[1], x[2]]));
  return je[methode] || (call.match(/torWache\(\s*"([a-z_]+)"/) || [])[1] || null;
}

const SZENE = "2026-12-15|lohn|urlaubskonto-refus|M16#woche3";

describe("QCM R1-NACHZUG · Szenen und Relevé folgen LOS-R1/R1B", () => {
  it("① B7 b : in der Handszene vom 15.12 setzt der Lohn das Urlaubskonto von M16", () => {
    const g = HAND.find((x) => x.id === SZENE);
    expect(g, "die Szene bleibt (ihre id trägt die Preuves des Banc)").toBeTruthy();
    expect(g.tor).toBe("verwaltungRepository.urlaubSpeichern");
    expect(bereichVon(g.tor)).toBe("urlaubkonto");
    expect(schreibRollen("urlaubkonto")).toContain("lohn");
    expect(g.erwartet.ergebnis).toBe("ok");
    expect(g.erwartet.motif).toBeUndefined();
    expect(g.kontrollen).toEqual(["GOOD ACTOR"]);
    expect(g.deckt).not.toContain("kontrolle:verwaltungRepository.urlaubSpeichern|WRONG ACTOR");
    expect(g.deckt).toContain("kontrolle:verwaltungRepository.urlaubSpeichern|GOOD ACTOR");
    expect(g.lesen.map((l) => l.zustand).join(" · ")).not.toMatch(/Refus/);
  });

  it("② die Handszenen an den Türen des Bereichs « urlaubkonto » folgen dem Code (Refus nur, wo er zu ist)", () => {
    const faux = [];
    let n = 0;
    for (const g of HAND) {
      if (!g.tor || !g.erwartet || bereichVon(g.tor) !== "urlaubkonto") continue;
      const drole = DROLE[g.akteur && g.akteur.profil];
      if (!drole) continue;
      n++;
      const offen = schreibRollen("urlaubkonto").includes(drole);
      if (g.erwartet.ergebnis === "refus" && (g.kontrollen || []).includes("WRONG ACTOR") && offen)
        faux.push(`${g.id} : Refus erwartet, aber ${g.tor} (urlaubkonto) ist ${drole} offen`);
      if (g.erwartet.ergebnis === "ok" && !offen) faux.push(`${g.id} : ok erwartet, aber ${g.tor} (urlaubkonto) ist ${drole} zu`);
    }
    expect(n, "die Bank misst etwas").toBeGreaterThan(0);
    expect(faux).toEqual([]);
  });

  it("③ C5 b / B7 b : EL « Alle Aufgaben » und Lohn « Urlaub » stehen im Relevé, je mit einem Geste", () => {
    for (const [p, view] of [["einsatzleiter", "todosall"], ["lohn", "urlaubverw"]]) {
      const e = RELEVE.profile[p].menue.find((x) => x.view === view);
      expect(e, `${p} › ${view}`).toBeTruthy();
      const g = DECKUNG.filter((x) => x.akteur.profil === p && x.erwartet.ergebnis === "ok" && (x.deckt || []).includes(`ansicht:${view}`));
      expect(g.map((x) => x.id), `${p} › ${view}`).toEqual(e.deckung);
    }
  });

  it("④ C5 b : die EL sieht « Prüfung aufheben » auf « Alle Aufgaben » (Kontroll-Tag 28.11)", () => {
    const tor = "koordinationRepository.todoPruefungAufheben";
    const g = KONTROLLE_1128.filter((x) => x.tor === tor && x.akteur && x.akteur.profil === "einsatzleiter");
    expect(g.length, "die Kontrolle der EL an dieser Tür steht im Drehbuch").toBeGreaterThan(0);
    for (const x of g) {
      expect(x.lesen.map((l) => l.schirm), x.id).toContain("todosall");
      for (const p of x.pruefungen.filter((y) => y.porte === tor)) expect(p.sieht, `${x.id} · ${p.kontrolle}`).toBe(true);
    }
    expect(RELEVE.profile.einsatzleiter.menue.some((x) => x.view === "todosall"), "das Relevé trägt das Menü").toBe(true);
  });
});
