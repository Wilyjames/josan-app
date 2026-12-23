// Ordre du Chef (23.12.2026) : « Sans la Sperre il ne doit y avoir aucun blocage. » Zwilling, Smart et Josan ne disent plus qu'un papier échu interdit
// de travailler. Exception : un Führerschein échu interdit toujours de conduire.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { WORTE } from "../../modules/zwillingNeu/kern/worte.js";
import { mitarbeiterListe } from "../../modules/zwillingNeu/kern/listeMitarbeiter.js";
import { bedingungenMessen } from "../../modules/zwillingRegler/stundenKette.js";
import { unterweisungBefund } from "../../modules/zwillingRegler/verhalten/personalZwilling.js";

const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? dateien(join(d, e.name)) : /\.jsx?$/.test(e.name) ? [join(d, e.name)] : []));
const VERBOT = /(nachweis|unterweisung|schulung)[^."'`]{0,60}(darf(st du)? [^."'`]{0,20}nicht (arbeiten|beginnen|eingeplant)|keine Schicht:|die Person fällt aus)|(Ab dann|Danach|Ohne ihn) darf(st)? [^."'`]{0,20}nicht (arbeiten|beginnen)/i;

describe("ohne Sperre kein Blockieren : les mots du Zwilling, de Smart et de Josan", () => {
  it("aucun texte n'interdit de travailler pour un papier, sans nommer la Sperre", () => {
    const l = ["src/modules/zwillingNeu", "src/modules/zwillingRegler", "src/modules/zwillingZustand", "src/modules/smart", "src/modules/planenSmart", "src/modules/assistent", "src/lib/assistent", "src/lib/smart"].flatMap(dateien)
      .filter((f) => !/handbuchIndex/.test(f)).flatMap((f) => readFileSync(f, "utf8").split("\n").filter((z) => !/^\s*(\/\/|\*)/.test(z) && VERBOT.test(z) && !/Sperre/.test(z)).map((z) => `${f}: ${z.trim().slice(0, 120)}`));
    expect(l).toEqual([]);
  });
  it("la liste du bureau : échu = à renouveler ; seule la Sperre bloque ; le permis échu bloque toujours", () => {
    for (const k of ["pflicht_vor_einsatz", "nachweis_laeuft_ab", "nachweis_ablauf"]) expect(WORTE[k].folge).toMatch(/nur, wenn die Sperre dafür eingeschaltet ist/);
    expect(WORTE.ma_nicht_planbar.folge).toMatch(/^Die Sperre dafür ist eingeschaltet/); expect(WORTE.fuehrerschein_laeuft_ab.folge).toBe("Diese Person darf nicht fahren.");
  });
  it("la liste du Mitarbeiter : le papier, puis le permis", () => {
    const n = (label) => ({ stueck: { id: label, label, gueltigBis: "2026-12-01", stand: "abgelaufen" } });
    const l = mitarbeiterListe({ personId: "p1", heute: "2026-12-23", vorneVon: (x) => x, ma: { schichten: [], horizonte: [{ kompass: { gelesen: true, punkte: [] }, nachweise: { gelesen: true, liste: [n("SiPo-Schein"), n("Führerschein")] } }] } }).eintraege;
    const f = Object.fromEntries(l.map((e) => [e.was.split(":")[0], e.folge]));
    expect(f["SiPo-Schein"]).toMatch(/kann dich das Büro .* sperren/); expect(f["Führerschein"]).toBe("Ohne gültigen Führerschein darfst du nicht fahren.");
  });
  it("les heures bloquées : un papier que sa source dit sans Sperre ne compte pas ; sans réponse, comme hier", () => {
    const fall = (mehr) => ({ regel: "nachweis_laeuft_ab", person: "Jo Probe", ...mehr }), faelle = (l) => bedingungenMessen(l, []).find((b) => b.key === "person_regel").faelle;
    expect(faelle([fall({ sperre: false })])).toBe(0); expect(faelle([fall({ sperre: true })])).toBe(1); expect(faelle([fall({})])).toBe(1);
  });
  it("une Unterweisung échue est à renouveler : orange, jamais rouge", () => {
    const b = unterweisungBefund({ heute: "2026-12-23", mitarbeiter: [{ id: "m1", name: "Jo Probe" }], schulungen: [{ mitarbeiterId: "m1", thema: "Arbeitsschutz", ablaufAm: "2026-12-20" }], schichten: [{ maId: "m1", mitarbeiterId: "m1", datum: "2026-12-24", funktion: "SI" }] });
    expect(b.zeilen.map((z) => z.art)).toEqual(["ablauf"]); expect(JSON.stringify(b)).not.toMatch(/"rot"/);
  });
});
