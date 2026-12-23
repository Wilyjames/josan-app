// A5 (23.12.2026) — preuve demandée par COORD4 : le lot 11 (455be54904) ne touche aucun calcul ni montant de paie.
// ① ses lignes, mot pour mot (fixtures/a5-lot11-1223.diff.txt) ; ② des fichiers de logique, trois seulement, et aucun moteur ;
// ③ ④ les deux fichiers modifiés, d'avant et d'après, calculent pareil sur des cas inventés. hint-err-warn-paie-chromium lit ① avant de nommer ce commit.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { berechneLohnMonat } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { lot11Zeilen, LOT11 } from "./_a5Lot11.js";

const git = (...a) => { try { return execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }); } catch { return null; } };
const da = git("cat-file", "-e", `${LOT11}^{commit}`) !== null;
const NAME = "Mia Muster", DIR = path.join(process.cwd(), "src/modules/lohn");
const SD = (vertrag) => normSd({ mitarbeiter: [{ id: "m1", name: NAME, ...(vertrag ? { vertrag } : {}) }], loehne: { m1: { std: 18 } }, zuschlaege: { regeln: [{ id: "n", name: "Nacht", proz: 25, typ: "tag", von: "22:00", bis: "06:00", tage: [0, 1, 2, 3, 4, 5, 6], aktiv: true, lohnart: 8101 }], feiertage: [] } });
const e = (tag, von, bis, net) => ({ id: tag, name: NAME, monday: "2026-11-16T00:00:00.000Z", tag: tag % 7, funktion: "100 SI", baustelle: "BS", von, bis, net, wirk: statusWirkung(""), uhrzeit: `${von}-${bis}`, date: new Date(Date.UTC(2026, 10, 16 + tag)) });
const E = [e(0, "07:00", "14:30", 420), e(1, "22:00", "06:00", 450), e(2, "06:00", "16:00", 570), e(8, "07:00", "15:30", 480)];
const AUG = E.map((x) => ({ ...x, monday: "2026-08-10T00:00:00.000Z", date: new Date(+x.date - 98 * 864e5) }));   // l'AZK d’août écrit son motif au journal
const AZK = new Map([[NAME, { art: "folgemonat", abbauStunden: 4, abbauEuro: 72, aufbauStunden: 0, aufbauEuro: 0, vormonatStunden: 0, vormonatEuro: 0 }]]);
async function beide(datei, tun) {   // la version d'avant et celle du lot, posées un instant à côté du fichier : leurs imports restent ceux de l'app
  const p = ["alt", "neu"].map((x) => path.join(DIR, `.banc-a5-${x}-${process.pid}-${datei}`));
  try { fs.writeFileSync(p[0], git("show", `${LOT11}^:src/modules/lohn/${datei}`)); fs.writeFileSync(p[1], git("show", `${LOT11}:src/modules/lohn/${datei}`)); return await tun(await import(/* @vite-ignore */ p[0]), await import(/* @vite-ignore */ p[1])); }
  finally { for (const x of p) fs.rmSync(x, { force: true }); }
}

describe("A5 lot 11 : la paie ne bouge pas", () => {
  it("① ses lignes sont celles de la fiche, mot pour mot", (ctx) => { if (!da) return ctx.skip("commit absent"); expect(lot11Zeilen(git)).toBe(true); });
  it("② logique touchée : trois fichiers, aucun moteur (logic.js, lib/lohn.js, zuschlagSaetze.js, AZK)", (ctx) => {
    if (!da) return ctx.skip("commit absent");
    const js = git("show", "--format=", "--name-only", LOT11, "--", "src/lib", "src/modules/lohn", "src/data", "supabase").trim().split("\n").filter((f) => !/__tests__|\.jsx$|\.css$/.test(f));
    expect(js).toEqual(["src/modules/lohn/einheit.js", "src/modules/lohn/grundlageTeile.js", "src/modules/lohn/nachweis.js"]);
    expect(git("show", `${LOT11}:src/modules/lohn/grundlageTeile.js`).replace(/^\s*\/\/.*$/gm, "")).not.toMatch(/\.brutto\s*=|\bsSet\b|fetch\(/);
  });
  it("③ einheit.js : la même carte du mois, plus deux montants déjà comptés dans le Brutto", async (ctx) => {
    if (!da) return ctx.skip("commit absent");
    await beide("einheit.js", (alt, neu) => { let mitGeld = 0;
      for (const vertrag of [null, "vollzeit_168", "geringfuegig_40"]) for (const plus of [{}, { azkAuszahlungJeMa: AZK }]) {
        const sd = SD(vertrag), res = berechneLohnMonat({ einsaetze: E, sd, konfig: { nurBestaetigt: false }, monat: "2026-11", sonderfaelle: null, ...plus }), a = alt.lohnMonatKarte(res, sd), n = alt === neu ? null : neu.lohnMonatKarte(res, sd);
        expect(Object.values(a)[0].brutto).toBeGreaterThan(500); expect(neu.lohnMonatSumme(res)).toEqual(alt.lohnMonatSumme(res));
        for (const [k, v] of Object.entries(n)) { const { azkAuszahlung = 0, ausgleich = 0, ...rest } = v; if (azkAuszahlung) { mitGeld++; expect(azkAuszahlung).toBe(72); } expect(ausgleich).toBe(0); expect(rest).toEqual(a[k]); }
      } expect(mitGeld).toBe(3); });
  });
  it("④ nachweis.js : mêmes heures, mêmes euros ; seul le mot « (Standard-Referenz) » remplace « (Vertrag) »", async (ctx) => {
    if (!da) return ctx.skip("commit absent");
    await beide("nachweis.js", (alt, neu) => { let woerter = 0;
      for (const vertrag of [null, "vollzeit_168", "geringfuegig_40"]) { const p = { name: NAME, sd: SD(vertrag), einsaetze: E, maId: "m1", kategorienVon: () => [], merk: {} };
        expect(JSON.stringify(neu.nachweisMonat({ ...p, monat: "2026-11" }))).toBe(JSON.stringify(alt.nachweisMonat({ ...p, monat: "2026-11" })));
        const j = [alt, neu].map((m) => JSON.stringify(m.azkJournalFuer({ ...p, einsaetze: AUG, bisMonat: "2026-08" }))); if (j[1].includes("(Standard-Referenz)")) woerter++;
        expect(j[1].replaceAll("(Standard-Referenz)", "(Vertrag)")).toBe(j[0]); expect(j[0].length).toBeGreaterThan(2);
      } expect(woerter).toBe(1); });
  });
});
