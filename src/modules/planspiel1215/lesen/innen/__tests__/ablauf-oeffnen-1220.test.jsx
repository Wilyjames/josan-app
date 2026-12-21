// P-INNEN-ABLAUF-OEFFNEN · 20.12.2026 (ordre n°107) — banc de fix:planspiel_innen_ablauf_oeffnen_1220 (lib/fixPlanspielInnenAblaufOeffnen1220.js,
// lesen/innen/mitarbeiter.js). DONNÉES INVENTÉES (Mitarbeiter « Testperson », dossiers factices ; aucune base, aucun réseau).
//  ① AUS : le modèle Mitarbeiter et le HTML de sa vue identiques à l'octet à la prod 90dcb61c36 (empreintes
//     fixtures/ablauf-oeffnen-1220-aus.json, calculées par CE banc sur 90dcb61c36, ABLAUF_REFERENZ=1) ; clé « ein »/« AN » = AUS ;
//  ② AN : la ligne d'un Ablauf du catalogue porte « Ablauf öffnen », qui ouvre PAR LE VRAI PONT (innenMotorBauen#lesen) l'intérieur
//     de CET Ablauf ; « laufend » = 1 si un pas est ouvert, 0 sinon ; le dessin (univers) montre la maison de l'Ablauf ;
//  ③ PIÈGE : un Ablauf de paie et un Ablauf d'absence → AUCUN bouton, AUCUN id de modèle (ni « krank », ni « lohn ») dans le modèle ni le HTML ;
//  ④ Zwilling : BESOIN prouvé — aucune des maisons du relevé (fiche.gen.json) ne se rattache à un Ablauf du catalogue.
import { describe, it, expect, afterEach, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { innenQuellen } from "../../../host/innen.js";
import { innenMotorBauen } from "../../../host/innenMotor.jsx";
import { ansichtFuer } from "../../../host/innenAnsichten.js";
import { ablaufZiel, ablaufInnenId } from "../ablauf.js";
import { universModell } from "../ansicht/univers/universModell.js";
import F from "../../fiche.gen.json";

const SCHALTER = "fix:planspiel_innen_ablauf_oeffnen_1220";
const REF = path.join(__dirname, "fixtures", "ablauf-oeffnen-1220-aus.json");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const BASIS = ["planspiel:innen_ansicht_1218", "planspiel:innen_mitarbeiter_1218", "planspiel:ablauf_innen_1218", "planspiel:katalog_1217_1218"];
afterEach(() => schalterLeserSetzen(null));

const kette = (id, mid, name, lage) => ({ kette: { id, kontext: { ma: "m1", folge: { modell: { id: mid, name }, schritte: [] } } }, lage });
const DOSSIERS = { ketten: [
  kette("k1", "d1_app_woche_anlegen", "Woche anlegen", [{ nr: 1, titel: "Woche anlegen", stand: "offen", aufgabe: { deadline: "2026-12-17" } }]),
  kette("k2", "d1_app_krankmeldung", "Krankmeldung-FALLE", [{ nr: 1, titel: "Krank-FALLE melden", stand: "offen", aufgabe: { deadline: "2026-12-16" } }]),
  kette("k3", "d4_zeitbefund_lohn_abrechnung", "Lohn-FALLE abrechnen", [{ nr: 1, titel: "Lohn-FALLE prüfen", stand: "offen", aufgabe: { deadline: "2026-12-16" } }]),
  kette("k4", "d1_app_woche_kopieren", "Woche kopieren", [{ nr: 1, titel: "Kopieren", stand: "erledigt", aufgabe: { deadline: "2026-12-15" } }]),
] };

async function szene(extra = {}) {
  const karte = Object.fromEntries([...BASIS].map((k) => [k, "an"])); Object.assign(karte, extra);
  schalterLeserSetzen(() => karte);
  const an = (k) => karte[k] === "an";
  const quellen = innenQuellen({ karte, dossiers: DOSSIERS, leitstand: { weeks: [], projekte: [] } }, { stammdatenMitarbeiter: [{ id: "m1", name: "Testperson 1" }], baustellenNamen: [], an });
  const motor = innenMotorBauen({ app: { _innenQ: quellen }, profil: "chefin", heute: "2026-12-16", ansichtLaden: ansichtFuer, an });
  const r = await motor.lesen({ domaene: "mitarbeiter", ziel: "m1" });
  const A = (await import("../ansicht/mitarbeiter.jsx")).default;   // la vue Liste (l'univers l'enveloppe ; banc séparé ②)
  const ziele = [];
  const html = renderToStaticMarkup(React.createElement(A, { innen: r.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: "Mitarbeiter" }], onZiel: (z) => ziele.push(z), onZurueck: () => {}, ablaufZiel }));
  return { motor, r, html, ziele };
}

describe("fix:planspiel_innen_ablauf_oeffnen_1220", () => {
  // Chargement des modules (vue, intérieur Ablauf du catalogue) une fois, hors du temps des cas : sous charge
  // (suite entière) le premier import dépasse les 20 s d'un cas. Aucune attente n'est changée.
  beforeAll(async () => { const { motor } = await szene({}); await motor.lesen(ablaufZiel("d1_app_woche_anlegen")); schalterLeserSetzen(null); }, 120000);
  it("① AUS (et « ein », « AN ») : modèle et HTML identiques à l'octet à la prod 90dcb61c36", async () => {
    const a = await szene();
    const ist = { modell: sha(JSON.stringify(a.r.modell)), html: sha(a.html) };
    if (process.env.ABLAUF_REFERENZ === "1") { fs.mkdirSync(path.dirname(REF), { recursive: true }); fs.writeFileSync(REF, JSON.stringify({ basis: "90dcb61c36", ...ist }, null, 1) + "\n"); return; }
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(ref.basis).toBe("90dcb61c36");
    expect(ist).toEqual({ modell: ref.modell, html: ref.html });
    for (const v of ["ein", "AN", "true"]) { const b = await szene({ [SCHALTER]: v }); expect({ modell: sha(JSON.stringify(b.r.modell)), html: sha(b.html) }, v).toEqual({ modell: ref.modell, html: ref.html }); }
    expect(a.html).not.toContain("Ablauf öffnen");   // le défaut relevé existe bien AUS
  });

  it("② AN : « Ablauf öffnen » ouvre, par le vrai pont, l'intérieur de CET Ablauf ; le dessin montre sa maison", async () => {
    const { motor, r, html } = await szene({ [SCHALTER]: "an" });
    const ab = r.modell.ablaeufe;
    const woche = ab.find((x) => x.ablaufId === "d1_app_woche_anlegen");
    expect(woche).toMatchObject({ ablaufId: "d1_app_woche_anlegen", laufend: 1 });
    expect(ab.find((x) => x.ablaufId === "d1_app_woche_kopieren")).toMatchObject({ laufend: 0 });
    const knoepfe = [...html.matchAll(/aria-label="Ablauf öffnen: ([^"]*)"/g)].map((m) => m[1]);
    expect(knoepfe).toContain("Woche anlegen");
    const ziel = ablaufZiel("d1_app_woche_anlegen");
    expect(ziel).toMatch(/^ablauf:/);
    const x = await motor.lesen(ziel);
    expect(x.art).toBe("innen"); expect(x.domaene).toBe("ablauf");
    expect(x.ziel).toBe(ablaufInnenId("d1_app_woche_anlegen"));
    // l'univers (nur Bild, prod) : la maison de l'Ablauf qui tourne, et son id → le même « Ablauf öffnen »
    const u = universModell(r.modell, { domaene: "mitarbeiter", alle: true });
    const haus = (u && (u.ablaeufeAlle || u.ablaeufe) || []).find((h) => h.id === "d1_app_woche_anlegen");
    expect(haus).toBeTruthy();
    expect(ablaufZiel(haus.id)).toBe(ziel);
  });

  it("③ PIÈGE : paie et absence → aucun bouton, aucun id de modèle, aucun motif", async () => {
    const { r, html } = await szene({ [SCHALTER]: "an" });
    const json = JSON.stringify(r.modell);
    for (const f of ["d1_app_krankmeldung", "d4_zeitbefund_lohn_abrechnung", "Krank-FALLE", "Krankmeldung-FALLE"]) { expect(json, f).not.toContain(f); expect(html, f).not.toContain(f); }
    const knoepfe = [...html.matchAll(/aria-label="Ablauf öffnen: ([^"]*)"/g)].map((m) => m[1]);
    expect(knoepfe.some((k) => /Abwesenheit|Lohn|Krank/i.test(k))).toBe(false);
    expect(r.modell.ablaeufe.filter((a) => a.ablaufId).map((a) => a.ablaufId).sort()).toEqual(["d1_app_woche_anlegen", "d1_app_woche_kopieren"]);
  });

  it("④ Zwilling : BESOIN — aucune maison du relevé ne se rattache à un Ablauf du catalogue (rien d'inventé)", () => {
    const ids = Object.keys(F.elemente);
    expect(ids.length).toBeGreaterThan(1000);
    const treffer = ids.filter((i) => ablaufInnenId(i) || ablaufInnenId(i.replace(/^(abl|kette)\./, "")) || ablaufInnenId(i.replace(/^(abl|kette)\./, "").replace(/\./g, "_")));
    expect(treffer).toEqual([]);
  });
});
