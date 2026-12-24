// V2-RACCORD LOT 4d — hotfix:abdeckung_1214 sur le chemin « données réelles » : les 3 états (ja / offen / abgelaufen) et
// nurNichtGeprueft, cas à attendus explicites (rejouables contre lib/hotfixAbdeckung1214.js par la fenêtre B), empreinte de la
// source V1, effet bout en bout clé AN / AUS.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { scheinLage, nurNichtGeprueft, hfAbdeckungAn } from "../abdeckung.js";
import { RICHTER_OHNE_LOHN } from "../index.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { echteVerdikte, _laufLeeren } from "../../echt.js";
import { echtStand } from "../../__tests__/_echtWelt.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";

const R = process.cwd();
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); });
const MA = { name: "Person MA-01" }, ID = "e01";
const TYP = [{ id: "t-sipo", name: "Prüfung SIPO", kategorie: "qualifikation", voraussetzungFuerFunktionen: ["100"] }];
const DOK = (x) => ({ id: "d", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" }, ...x });
const T = "2026-12-16", DT = () => new Date(2026, 11, 16, 12);

// [id, warum, qualis, docs, typen, code, iso, erwartet]
export const SCHEIN_FAELLE = [
  ["S01", "titre valable au registre", [{ maId: ID, name: "SIPO" }], [], TYP, "100", T, "ja"],
  ["S02", "rien au registre, Prüfung valable et contrôlée au dossier", [], [DOK()], TYP, "100", T, "ja"],
  ["S03", "rien au registre, rien au dossier → offen (pas un verdict)", [], [], TYP, "100", T, "offen"],
  ["S04", "titre expiré, aucune Prüfung → abgelaufen", [{ maId: ID, name: "SIPO", ablauf: "2026-12-01" }], [], TYP, "100", T, "abgelaufen"],
  ["S05", "titre expiré, Prüfung valable → ja", [{ maId: ID, name: "SIPO", ablauf: "2026-12-01" }], [DOK()], TYP, "100", T, "ja"],
  ["S06", "Prüfung non contrôlée (après Stichtag) → offen", [], [DOK({ pruefung: null, createdAt: "2026-11-01T10:00:00Z" })], TYP, "100", T, "offen"],
  ["S07", "Prüfung expirée la veille → offen", [], [DOK({ ablaufAm: "2026-12-15" })], TYP, "100", T, "offen"],
  ["S08", "Prüfung expirant le jour même → ja", [], [DOK({ ablaufAm: "2026-12-16" })], TYP, "100", T, "ja"],
  ["S09", "Prüfung supprimée → offen", [], [DOK({ deletedAt: "2026-12-01" })], TYP, "100", T, "offen"],
  ["S10", "Prüfung d'un autre type (150) pour 100 → offen", [], [DOK({ typId: "t-sakra" })], [...TYP, { id: "t-sakra", voraussetzungFuerFunktionen: ["150"] }], "100", T, "offen"],
  ["S11", "type supprimé → offen", [], [DOK()], [{ ...TYP[0], deletedAt: "2026-01-01" }], "100", T, "offen"],
  ["S12", "registre non lu → ungelesen", null, [DOK()], TYP, "100", T, "ungelesen"],
  ["S13", "fonction sans titre exigé → unbekannt", [], [], TYP, "999", T, "unbekannt"],
  ["S14", "dossier non lu (null) → offen", [], null, null, "100", T, "offen"],
  ["S15", "Prüfung Bestand (avant 04.08.2026) sans contrôle → ja", [], [DOK({ pruefung: null, createdAt: "2026-07-01T10:00:00Z" })], TYP, "100", T, "ja"],
  ["S16", "fin stockée avec heure « 2026-12-16T23:00:00Z », jour 16 → ja (10 caractères)", [], [DOK({ ablaufAm: "2026-12-16T23:00:00Z" })], TYP, "100", T, "ja"],
];
export const NICHT_GEPRUEFT_FAELLE = [
  ["N01", "planbar → false", { planbar: true, gruende: [] }, false],
  ["N02", "refus « wird geprüft » seulement → true", { planbar: false, gruende: [{ nichtMoeglich: true }] }, true],
  ["N03", "refus lecture tombée → true", { planbar: false, gruende: [{ lesefehler: true }, { nichtMoeglich: true }] }, true],
  ["N04", "refus mêlé (une pièce expirée) → false", { planbar: false, gruende: [{ nichtMoeglich: true }, { ablaufAm: "2026-01-01" }] }, false],
  ["N05", "refus sans motif → false", { planbar: false, gruende: [] }, false],
  ["N06", "verdict absent → false", null, false],
];

describe("① les 3 états (+ unbekannt / ungelesen)", () => {
  for (const [id, warum, qualis, docs, typen, code, iso, soll] of SCHEIN_FAELLE) it(`${id} · ${warum}`, () => {
    expect(scheinLage(qualis, MA, ID, code, DT(), iso, docs, typen)).toBe(soll);
    expect(RICHTER_OHNE_LOHN.scheinLage(qualis, MA, ID, code, DT(), iso, docs, typen)).toBe(soll);
  });
  for (const [id, warum, u, soll] of NICHT_GEPRUEFT_FAELLE) it(`${id} · ${warum}`, () => expect(nurNichtGeprueft(u)).toBe(soll));
});

describe("② gardes", () => {
  it("empreinte de lib/hotfixAbdeckung1214.js (scheinLage, pruefungDeckt, nurNichtGeprueft, clé) : une modification fait rougir", () => {
    const t = readFileSync(join(R, "src/lib/hotfixAbdeckung1214.js"), "utf8");
    const fn = (n) => { const a = t.indexOf(`export function ${n}(`); return a < 0 ? "FEHLT" : t.slice(a, t.indexOf("\n}", a) + 2); };
    const h = createHash("sha256").update([fn("hfAbdeckungAn"), fn("nurNichtGeprueft"), fn("pruefungDeckt"), fn("scheinLage"),
      (t.match(/export const HF_ABDECKUNG_SCHALTER = [^\n]*/) || ["FEHLT"])[0]].join("\n§\n")).digest("hex").slice(0, 16);
    expect(h).toBe("ea09d16ede2aad49");
  });
  it("sans paie ; n'importe ni hotfixAbdeckung1214 ni planungsAssistent ni verwaltung/logic", () => {
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    const d = reinheit(join(R, "src/modules/v2/anschluss/juges/abdeckung.js")).dateien;
    expect(d.filter((x) => PAIE.test(x))).toEqual([]);
    expect(d.filter((x) => /hotfixAbdeckung1214|planungsAssistent|verwaltung\/logic/.test(x))).toEqual([]);
  });
  it("la clé se lit par la carte read_from : « an » seulement", () => {
    expect(hfAbdeckungAn()).toBe(false);
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "aus" })); expect(hfAbdeckungAn()).toBe(false);
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" })); expect(hfAbdeckungAn()).toBe(true);
  });
});

describe("③ bout en bout sur le chemin « données réelles » (echt.js)", () => {
  // MA-05 (SIPO, West jeudi) sans titre au registre : AUS → « fehlt » ; AN → « offen » (à confirmer) ou « ja » par la Prüfung.
  // LOT 4g (ordre de la Chefin) : un titre absent / périmé n'EXCLUT plus, que la clé soit AN ou AUS — seul « gesperrt » de l'app exclut.
  const ohneTitel = () => { const s = echtStand(); s.qualis = s.qualis.filter((q) => q.maId !== "e05" && q.maId !== "e01" && q.maId !== "e04"); return s; };
  const west = (s) => echteVerdikte(s, { heute: "2026-12-15" }).find((x) => x.baustelle === "West");
  it("AUS : aucun SIPO titré, l'app ne bloque pas → West « zu bestätigen » (4g : jamais « nicht möglich » pour un titre absent)", () => {
    const w = west(ohneTitel());
    expect(w.zustand).toBe("zu_bestaetigen");
    expect(w.gruende.join(" ")).not.toMatch(/nicht mehr zulässig/);
  });
  it("AN : sans titre ni Prüfung → « offen » → West « zu bestätigen », jamais « nicht möglich » ni « bereit »", () => {
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" }));
    expect(west(ohneTitel()).zustand).toBe("zu_bestaetigen");
  });
  it("AN : Prüfung valable et contrôlée au dossier → vaut le titre", () => {
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" }));
    const s = { ...ohneTitel(), dokumentTypen: TYP, maDokumente: [{ id: "d5", mitarbeiterId: "e05", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: { status: "geprueft" } }] };
    const g = west(s).gruende.join(" ");
    expect(g).not.toMatch(/MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/);
  });
  it("AN : titre expiré, l'app ne bloque pas (nur_abgelaufen, aucune pièce au dossier) → MA-05 tenu, sans confirmation (ordre du Chef du 23.12.)", () => {
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" }));
    const s = echtStand(); s.qualis = s.qualis.map((q) => (["e01", "e04", "e05"].includes(q.maId) ? { ...q, ablauf: "2026-12-01" } : q));
    const w = west(s);
    expect(w.gruende.join(" ")).not.toMatch(/MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/);
    expect(w.zustand).toBe("zu_bestaetigen");
  });
  it("titre expiré ET pièce périmée au dossier (l'app dit gesperrt) → MA-05 exclu, clé AN comme AUS", () => {
    const s = echtStand(); s.qualis = s.qualis.map((q) => (["e01", "e04", "e05"].includes(q.maId) ? { ...q, ablauf: "2026-12-01" } : q));
    s.dokumentTypen = TYP; s.maDokumente = [{ id: "d5", mitarbeiterId: "e05", typId: "t-sipo", ablaufAm: "2026-12-01", pruefung: { status: "geprueft" } }];
    expect(west(s).gruende.join(" ")).toMatch(/MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/);
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" }));
    expect(west(s).gruende.join(" ")).toMatch(/MA-05 steht im Plan auf 100, ist aber nicht mehr zulässig/);
  });
  it("la bascule de la clé recalcule (clé dans la clé du cache)", () => {
    const s = { ...ohneTitel(), dokumentTypen: TYP, maDokumente: [{ id: "d5", mitarbeiterId: "e05", typId: "t-sipo", ablaufAm: "2027-06-30", pruefung: null, createdAt: "2026-09-01T10:00:00Z" }] };
    const aus = west(s).gruende.join(" ");
    schalterLeserSetzen(() => ({ "hotfix:abdeckung_1214": "an" }));
    expect(west(s).gruende.join(" ")).not.toBe(aus);
  });
});
