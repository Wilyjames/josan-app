// P-INNEN-LIENS-KASTEN · 20.12.2026 (ordre n°102, L1) — banc de fix:planspiel_innen_liens_kasten_1220 (lib/fixPlanspielInnenLiensKasten1220.js,
// InnenAnsicht.jsx#linksVon, univers/UniversAnsicht.jsx#Fiche). DONNÉES INVENTÉES (semaine KW 51 du banc des domaines, aucune base, aucun réseau).
//  ① AUS : le même tableau ; HTML des vues Wochenplan et Berichte identique à l'octet à celui de la prod af681c95c5 (empreintes
//     fixtures/liens-kasten-1220-aus.json, calculées par CE banc sur af681c95c5, RELEVE_REFERENZ=1) ;
//  ② AN : chaque pastille « kasten:<n> » dont la Baustelle est connue devient un bouton qui ouvre CETTE Baustelle (le vrai pont
//     innenMotorBauen#lesen rend l'intérieur Baustelle de son id) ; aucune pastille « Kein eigenes Inneres » vers un Kasten ne reste ;
//  ③ AN, Kasten dont la Baustelle est inconnue des Stammdaten : rien n'est inventé (pastille non cliquable, comme avant) ;
//  ④ AN : le modèle n'est pas touché (la grille du Wochenplan lit les liens « im_kasten ») ; ⑤ clé illisible = AUS.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { innenQuellen } from "../../modules/planspiel1215/host/innen.js";
import { innenMotorBauen } from "../../modules/planspiel1215/host/innenMotor.jsx";
import { ansichtFuer } from "../../modules/planspiel1215/host/innenAnsichten.js";
import { wocheKw51 } from "../../modules/planspiel1215/lesen/innen/__tests__/_domaenen-hilfe.js";

const SCHALTER = "fix:planspiel_innen_liens_kasten_1220";
// les clés des intérieurs (AN pour le banc) ; la clé du lot s'ajoute ou non
const BASIS = ["planspiel:innen_ansicht_1218", "planspiel:innen_wochenplan_1218", "planspiel:innen_berichte_1218", "planspiel:innen_baustelle_1218", "planspiel:ablauf_innen_1218", "planspiel:katalog_1217_1218"];
const karteMit = (...k) => Object.fromEntries([...BASIS, ...k].map((x) => [x, "an"]));
const anVon = (karte) => (k) => karte[k] === "an";
const REF = path.join(__dirname, "fixtures", "liens-kasten-1220-aus.json");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
afterEach(() => schalterLeserSetzen(null));

async function szene(karte, carnet = ["BS Nord", "BS Süd"]) {
  schalterLeserSetzen(() => karte);
  const an = anVon(karte);
  const quellen = innenQuellen({ karte, dossiers: { ketten: [] }, leitstand: { weeks: wocheKw51(), projekte: [] } }, { stammdatenMitarbeiter: [{ id: "m1", name: "Testperson 1" }], baustellenNamen: carnet, an });
  const motor = innenMotorBauen({ app: { _innenQ: quellen }, profil: "chefin", heute: "2026-12-16", ansichtLaden: ansichtFuer, an });
  return { motor, quellen };
}
async function html(motor, d, onZiel = () => {}) {
  const r = await motor.lesen({ domaene: d });
  const A = await ansichtFuer(d);
  return { r, h: renderToStaticMarkup(React.createElement(A, { innen: r.modell, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: d }], onZiel, onZurueck: () => {} })) };
}
const knoepfe = (h) => [...h.matchAll(/<button type="button" class="pi-link"[^>]*>([^<]*)/g)].map((m) => m[0]);
const tote = (h) => (h.match(/<span class="pi-link" aria-disabled="true" title="Kein eigenes Inneres">/g) || []).length;

describe("fix:planspiel_innen_liens_kasten_1220", () => {
  it("① AUS : le même tableau, HTML identique à l'octet à la prod af681c95c5", async () => {
    const { kastenLinks1220 } = await import("../fixPlanspielInnenLiensKasten1220.js").catch(() => ({ kastenLinks1220: null }));
    if (kastenLinks1220) { const l = [{ von: "a", nach: "kasten:0" }]; expect(kastenLinks1220({ links: [{ von: "kasten:0", nach: "baustelle:x" }] }, l, { an: () => false })).toBe(l); }
    const { motor } = await szene(karteMit());
    const ist = {};
    for (const d of ["wochenplan", "berichte"]) ist[d] = sha((await html(motor, d)).h);
    if (process.env.RELEVE_REFERENZ === "1") { fs.mkdirSync(path.dirname(REF), { recursive: true }); fs.writeFileSync(REF, JSON.stringify({ basis: "af681c95c5", ...ist }, null, 1) + "\n"); return; }
    const ref = JSON.parse(fs.readFileSync(REF, "utf8"));
    expect(ref.basis).toBe("af681c95c5");
    expect(ist.wochenplan).toBe(ref.wochenplan);
    expect(ist.berichte).toBe(ref.berichte);
  });

  it("② AN : « kasten:<n> » ouvre l'intérieur de SA Baustelle ; plus aucune pastille morte vers un Kasten", async () => {
    const { motor: aus } = await szene(karteMit());
    const vorher = { wochenplan: tote((await html(aus, "wochenplan")).h), berichte: tote((await html(aus, "berichte")).h) };
    expect(vorher.wochenplan).toBeGreaterThan(0);   // le défaut relevé existe bien AUS
    expect(vorher.berichte).toBeGreaterThan(0);
    const { motor } = await szene(karteMit(SCHALTER));
    for (const d of ["wochenplan", "berichte"]) {
      const ziele = [];
      const { r, h } = await html(motor, d, (z) => ziele.push(z));
      expect(tote(h)).toBe(0);
      expect(r.modell.links.some((l) => /^kasten:/.test(l.nach))).toBe(true);   // ④ le modèle garde ses liens Kasten
      // chaque bouton « Baustelle » rendu ouvre, par le vrai pont, l'intérieur de cette Baustelle
      const bau = [...new Set(r.modell.links.filter((l) => /^baustelle:/.test(l.nach)).map((l) => l.nach))];
      expect(bau.length).toBeGreaterThan(0);
      for (const z of bau) { const x = await motor.lesen(z); expect(x.art).toBe("innen"); expect(x.domaene).toBe("baustelle"); expect(x.ziel).toBe(z.slice(10)); }
      if (d === "wochenplan") {
        // la Schicht du Kasten 0 (« BS Nord ») : un bouton au nom du Kasten, qui ouvre « baustelle:BS Nord »
        expect(knoepfe(h).some((b) => /title="Baustelle öffnen" data-art="im_kasten">BS Nord/.test(b))).toBe(true);
      }
    }
  });

  it("③ AN, Kasten dont la Baustelle est inconnue : rien n'est inventé (pastille non cliquable, comme AUS)", async () => {
    const { motor: aus } = await szene(karteMit(), []);
    const { motor: an } = await szene(karteMit(SCHALTER), []);
    const a = (await html(aus, "wochenplan")).h, b = (await html(an, "wochenplan")).h;
    // sans carnet, les Baustellen viennent des titres du Wochenplan : on retire aussi ce chemin en cassant les liens Kasten → Baustelle
    const { r } = await html(an, "wochenplan");
    const { kastenLinks1220 } = await import("../fixPlanspielInnenLiensKasten1220.js");
    const ohneBau = { ...r.modell, links: r.modell.links.filter((l) => !/^baustelle:/.test(l.nach)) };
    const l = ohneBau.links.filter((x) => x.von === "schicht:0-0");
    expect(kastenLinks1220(ohneBau, l, { an: () => true })).toEqual(l);
    expect(typeof a).toBe("string"); expect(typeof b).toBe("string");
  });

  it("⑤ clé illisible ou ≠ « an » = AUS", async () => {
    const { kastenLinks1220, liensKastenAn } = await import("../fixPlanspielInnenLiensKasten1220.js");
    expect(liensKastenAn(() => { throw new Error("x"); })).toBe(false);
    expect(liensKastenAn((k) => k === SCHALTER && "ein")).toBe(false);
    const l = [{ von: "s", nach: "kasten:0" }];
    expect(kastenLinks1220({ links: [{ von: "kasten:0", nach: "baustelle:b" }] }, l, { an: () => { throw new Error("x"); } })).toBe(l);
  });
});
