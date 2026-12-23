// P7-LOHN (23.12.2026) — lohn:austritt_abwesenheit_1223 : le dernier mois d'un sorti, fiche retirée ou non.
// Monde inventé. Référence = la même personne, fiche encore là. Clés de la maison : P7_CLES=<tsv> P7_MESURE=<fichier> pour la mesure.
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { berechneLohnMonat } from "../logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkKategorienJeMaBauer } from "../azkAuszahlungMonat.js";

const mesure = (was, x) => { if (process.env.P7_MESURE) appendFileSync(process.env.P7_MESURE, `${was} ${JSON.stringify(x)}\n`); };
const KEY = "lohn:austritt_abwesenheit_1223";
const tsv = process.env.P7_CLES;
const maison = tsv && existsSync(tsv) ? Object.fromEntries(readFileSync(tsv, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k))) : {};
const schalte = (an) => _readFromFuerBank({ ...maison, ...(an ? { [KEY]: "an" } : {}) });
beforeEach(() => schalte(false));
afterAll(() => _readFromFuerBank({}));

const NAME = "Emil Probemann";
const ma = { id: "m1", name: NAME, vertrag: "vollzeit_168", eintritt: "2024-01-01" };
const stamm = (extra = {}) => normSd({ mitarbeiter: [{ ...ma, ...extra }, { id: "m2", name: "Ada Bleibt", vertrag: "vollzeit_168" }], loehne: { m1: { std: 16 }, m2: { std: 16 } }, funktionsZusaetze: {} });
const einsatz = (iso, bis = "16:00") => {
  const d = new Date(iso + "T00:00:00"), wd = (d.getDay() + 6) % 7, mo = new Date(d); mo.setDate(d.getDate() - wd);
  return { id: "e" + iso, name: NAME, funktion: "100 SI", von: "08:00", bis, net: netMinutes("08:00", bis, d), date: d,
    monday: new Date(Date.UTC(mo.getFullYear(), mo.getMonth(), mo.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "B" };
};
const werktage = (monat) => { const out = []; for (let i = 1; i <= 31; i++) { const iso = `${monat}-${String(i).padStart(2, "0")}`, d = new Date(iso + "T00:00:00"); if (iso === `${monat}-${String(d.getDate()).padStart(2, "0")}` && d.getDay() % 6) out.push(iso); } return out; };
const rechne = ({ sd, einsaetze, antraege = [], monat }) => {
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege, sd, einsaetze });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer });
  const r = berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat, kategorienJeMaFuer, azkAuszahlungFuer }));
  const z = r.rows.find((x) => x.name === NAME);
  return z ? Math.round(z.brutto * 100) / 100 : null;
};
const weg = (sd, tag) => mitarbeiterEntfernen(sd, sd.mitarbeiter.findIndex((m) => m.id === "m1"), tag);

it("RECETTE Feiertag et Wartezeit", () => {
  const e = werktage("2026-12").filter((t) => t <= "2026-12-30" && t !== "2026-12-25").map((t) => einsatz(t));
  const f = (sd) => rechne({ sd, einsaetze: e, monat: "2026-12" });
  const a = [f(stamm({ austritt: "2026-12-30" })), f(weg(stamm(), "2026-12-30"))]; schalte(true); a.push(f(weg(stamm(), "2026-12-30"))); mesure("FEIERTAG frei [mit, aus, an]", a); schalte(false);
  // entré le 05.12., malade du 14. au 18., sorti le 24.
  const e2 = ["2026-12-07", "2026-12-08", "2026-12-09"].map((t) => einsatz(t)), k = [{ id: "k", typ: "krank", status: "genehmigt", name: NAME, maId: "m1", von: "2026-12-14", bis: "2026-12-18" }];
  const g = (sd, antraege = k) => rechne({ sd, einsaetze: e2, antraege, monat: "2026-12" });
  const b = [g(stamm({ eintritt: "2026-12-05", austritt: "2026-12-24" })), g(weg(stamm({ eintritt: "2026-12-05" }), "2026-12-24"))]; schalte(true); b.push(g(weg(stamm({ eintritt: "2026-12-05" }), "2026-12-24"))); mesure("WARTEZEIT [mit, aus, an]", b); schalte(false);
  // fiche gardée, sortie le 10.12., Urlaub approuvé jusqu'au 18. : payé après la sortie ?
  const u = (bis) => [{ id: "u", typ: "urlaub", status: "genehmigt", name: NAME, maId: "m1", von: "2026-12-10", bis }]; mesure("APRES LA SORTIE, fiche gardee [urlaub jusqu'au 10, jusqu'au 18]", [g(stamm({ austritt: "2026-12-10" }), u("2026-12-10")), g(stamm({ austritt: "2026-12-10" }), u("2026-12-18"))]);
});
