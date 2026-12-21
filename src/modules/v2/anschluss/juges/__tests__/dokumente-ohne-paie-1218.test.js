// V2-RACCORD LOT 4c — maPlanbar sans paie : cas d'équivalence (attendus explicites), empreinte de la source, pureté, branchement.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { maPlanbarOhneLohn } from "../dokumente.js";
import { RICHTER_OHNE_LOHN } from "../index.js";
import { DOKUMENT_FAELLE } from "./_dokumente-faelle.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";
import { echteVerdikte } from "../../echt.js";
import { echtStand } from "../../__tests__/_echtWelt.js";
import { zusatzLesen } from "../../zusatz.js";

const R = process.cwd();
const TZ = process.env.TZ || "UTC";
const tag = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d, 12); };

describe("① cas d'équivalence (≥ 30)", () => {
  it("au moins 30 cas", () => expect(DOKUMENT_FAELLE.length).toBeGreaterThanOrEqual(30));
  for (const f of DOKUMENT_FAELLE) it(`${f.id} · ${f.warum}`, () => {
    const r = maPlanbarOhneLohn(f.docs, f.typen, f.fn, tag(f.tag), f.einst || null, { maId: "e01" });
    const soll = typeof f.erwartet === "object" ? f.erwartet[TZ] : f.erwartet;
    expect(r.planbar).toBe(soll);
    if (f.gesperrt) expect(r.gesperrteFunktionen).toEqual(f.gesperrt);
    expect(RICHTER_OHNE_LOHN.maPlanbar(f.docs, f.typen, f.fn, tag(f.tag), f.einst || null, { maId: "e01" }).planbar).toBe(soll);
  });
});

describe("② gardes", () => {
  it("empreinte des fonctions sources de la maison (verwaltung/logic.js, plansperreFunktion.js) : une modification fait rougir → revoir dokumente.js", () => {
    const L = readFileSync(join(R, "src/modules/verwaltung/logic.js"), "utf8"), P = readFileSync(join(R, "src/modules/verwaltung/plansperreFunktion.js"), "utf8");
    const fn = (t, name) => { const a = t.indexOf(`export function ${name}(`); if (a < 0) return `FEHLT:${name}`; return t.slice(a, t.indexOf("\n}", a) + 2); };
    const roh = (() => { const a = L.indexOf("function maPlanbarRoh("); const b = L.indexOf("const hinweise", a); return a < 0 || b < 0 ? "FEHLT:maPlanbarRoh" : L.slice(L.indexOf("\n", a), b); })();
    const teile = [fn(L, "tageBis"), fn(L, "dokumentPruefung"), fn(L, "funktionsSchluessel"), fn(L, "voraussetzungsFunktionen"), fn(L, "istVoraussetzung"), fn(L, "betroffeneFunktionen"), fn(L, "dokumentRegel"), roh,
      fn(P, "strengFuer"), (L.match(/export const PRUEF_STICHTAG = [^\n]*/) || ["FEHLT"])[0], (L.match(/export const PRUEF_STATUS = [^\n]*/) || ["FEHLT"])[0]];
    expect(createHash("sha256").update(teile.join("\n§\n")).digest("hex").slice(0, 16)).toBe("1c38a94f8b3b9f2d");
  });
  it("sans paie, même transitivement ; ni verwaltung/logic.js ni medizinUrteil.js dans le graphe", () => {
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    const d = reinheit(join(R, "src/modules/v2/anschluss/juges/dokumente.js")).dateien;
    expect(d.filter((x) => PAIE.test(x))).toEqual([]);
    expect(d.filter((x) => /verwaltung\/(logic|medizinUrteil|leseFehlerUrteil|plansperreFunktion)\.js$/.test(x))).toEqual([]);
  });
});

describe("③ branché : dossier lu → « bereit » devient possible ; masque médical → dossier non passé", () => {
  const DOKS = (s) => {
    const typen = [{ id: "t-sipo", name: "Prüfungsschein SIPO", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100"] },
      { id: "t-sakra", name: "Prüfungsschein SAKRA", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["150"] }];
    const maDokumente = s.qualis.map((q, i) => ({ id: `d${i}`, mitarbeiterId: q.maId, typId: q.name.includes("SIPO") ? "t-sipo" : "t-sakra", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" } }));
    return { ...s, dokumentTypen: typen, maDokumente, schulungen: [] };
  };
  it("toutes les sources personal lues : la Schicht sans conflit (Nord, mardi) est « bereit »", () => {
    const v = echteVerdikte(DOKS(echtStand()));
    const nordDi = v.find((x) => x.baustelle === "Nord" && /^Di /.test(x.tag));
    expect(nordDi.quellen).toMatchObject({ "Mitarbeiter-Dokumente": "gelesen", Schulungen: "gelesen" });
    expect(nordDi.zustand).toBe("bereit");
    expect(v.filter((x) => x.zustand === "bereit").length).toBeGreaterThan(0);
    // MA-01 deux fois lundi soir : la solution commune réaffecte ; le motif reste dit
    expect(v.find((x) => x.baustelle === "Süd").gruende.join(" ")).toMatch(/MA-01 ist im Plan zur selben Zeit zweimal eingeteilt/);
  });
  it("pièce SIPO expirée → MA-05 n'est plus admissible sur 100 ; la solution commune prend une autre personne titrée", () => {
    const s = DOKS(echtStand());
    s.maDokumente = s.maDokumente.map((d) => (d.mitarbeiterId === "e05" ? { ...d, ablaufAm: "2026-12-01" } : d));
    expect(echteVerdikte(s).find((x) => x.baustelle === "West").gruende.join(" ")).toMatch(/MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/);
  });
  it("relais : state:verwaltung lu ; dossier seulement si les pièces médicales sont visibles", async () => {
    const vw = { dokumentTypen: [{ id: "t" }], maDokumente: [{ id: "d" }], schulungen: [] };
    const lesen = async (k) => (k === "state:verwaltung" ? vw : null);
    expect(await zusatzLesen({ lesen, dossierSichtbar: () => true })).toMatchObject({ dokumentTypen: vw.dokumentTypen, maDokumente: vw.maDokumente, schulungen: [] });
    expect((await zusatzLesen({ lesen, dossierSichtbar: () => false })).maDokumente).toBe(null);
    expect((await zusatzLesen({ lesen })).maDokumente).toBe(null);   // défaut prudent : non passé
  });
});
