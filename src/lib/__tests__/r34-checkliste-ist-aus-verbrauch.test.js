// ============================================================
//  R34 · 27.10.2026 — DIE SPALTE IST DER CHECKLISTE WIRD GEFÜLLT.
//  Vorher übergab kein Schirm den bestätigten Verbrauch an checklisteEntwurf:
//  IST blieb auf Schirm und PDF IMMER leer, auch wenn der Verbrauch im
//  Material-Modul bestätigt war. `verbrauchIndexFuer` baut den Index mit den
//  Funktionen des Moduls (planBedarf → schichtBilanz → istJeArtikel).
//  Fixture: die Wochen des Bancs u3 (erfundene Daten).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../woche.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, verbrauchIndexFuer, istQuelle, checklisteNachfuehrBereit } from "../checkliste.js";
import { nachfuehrEntscheid, vorbereitungInhalt, NACHFUEHRUNG } from "../dokument/nachfuehrung.js";
import { nachfuehrenUnveraendert } from "../dokument/ablage.js";
import { normDokument } from "../dokument/objekt.js";

const NAME = "Musterstrecke Nord";
const KUNDE = "Muster Infra AG";
const ANR = "A-MUSTER-1";
const FREMDFIRMA = "Fremdbau Muster GmbH";
const LEUTE = [
  { name: "Anna Muster", funktion: "150 SA", zweit: "" },
  { name: "Bodo Muster", funktion: "200 ARB", zweit: "250 BAE" },
  { name: "Cem Muster", funktion: "200 ARB", zweit: "" },
];
const EIGENTUM = { massnahme: "fremd", material: "fremd", personal: "josan", firma: FREMDFIRMA };

function person(p, tage) {
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) perDay[d] = { gemeldet: p.name, funktion: p.funktion, zweitfunktion: p.zweit };
  return { perDay };
}
function woche(tag, monday, tage, mat = []) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000", z: { eigentum: EIGENTUM, sipla: "SIPLA-MUSTER-7" } };
  }
  b.pers = LEUTE.map((p) => person(p, tage));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}
const WEEKS = [
  woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [0, 1, 2], [
    { tag: 0, name: "FA Fremdbau 600", menge: "600", einheit: "m" },
    { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
  ]),
  woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [0, 1, 2, 3, 4]),
  woche("24.08-30.08.26", new Date(2026, 7, 24).toISOString(), [0, 1]),
];


const INVENTAR = [{ id: "std-sh2-scheibe", name: "SH2 Scheibe", einheit: "Stk" }];
const verbrauchAm = (tag, menge, baustelle = NAME, extra = {}) => ({ id: "v-" + tag + menge, artikelId: "std-sh2-scheibe",
  name: "SH2 Scheibe", menge, einheit: "Stk", schicht: { sid: null, baustelle, tag }, storniert: false,
  ts: tag + "T15:00:00.000Z", ...extra });
const bund = () => postfachDerGruppe(WEEKS, checklisteGrappen({ weeks: WEEKS })[0]);
const istZeile = (e) => [...(e.tabellen.a4 || []), ...(e.tabellen.b4 || [])].find((z) => /SH2/i.test(z.material || ""));

describe("R34 · IST aus dem bestätigten Verbrauch", () => {
  it("ohne Verbrauch bleibt IST leer und steht unter „zu ergänzen“", () => {
    const b = bund();
    const e = checklisteEntwurf(b, { verbrauchIndex: verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR }) });
    expect(istZeile(e).ist).toBeNull();
    expect(e.zuErgaenzen.some((o) => o.feld === "ist")).toBe(true);
  });
  it("bestätigter Verbrauch am Plantag der Baustelle → IST „6 Stk“", () => {
    const b = bund();
    const idx = verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR, verbrauch: [verbrauchAm("2026-08-04", 6)] });
    expect(istZeile(checklisteEntwurf(b, { verbrauchIndex: idx })).ist).toBe("6 Stk");
  });
  it("Verbrauch an zwei Tagen der Grappe wird addiert; fremde Baustelle und stornierter Eintrag zählen nicht", () => {
    const b = bund();
    const idx = verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR, verbrauch: [
      verbrauchAm("2026-08-04", 4), verbrauchAm("2026-08-03", 2),
      verbrauchAm("2026-08-04", 9, "Andere Baustelle Süd"),
      verbrauchAm("2026-08-04", 7, NAME, { id: "v-storno", storniert: true }),
    ] });
    expect(istZeile(checklisteEntwurf(b, { verbrauchIndex: idx })).ist).toBe("6 Stk");
  });
  it("die Schirme übergeben den Index (PhaseC und Checkliste)", () => {
    const phasec = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect((phasec.match(/verbrauchIndex: matQuelle \? verbrauchIndexFuer\(bund, weeks, matQuelle\)/g) || []).length).toBe(2);
    expect(phasec).toContain("material={matQuelle}");
    const ckl = readFileSync("src/modules/projekte/components/Checkliste.jsx", "utf8");
    expect(ckl).toContain("verbrauchIndex: material ? verbrauchIndexFuer(bund, weeks, material) : null");
  });
});

// Koordinator 27.10 : IST darf eine neue Version anlegen — aber nur bei
// echter Änderung des Verbrauchs, nie beim bloßen Öffnen (keine Schleife).
describe("R34 · IST ohne Versions-Schleife", () => {
  const entwurfMit = (verbrauch) => {
    const b = bund();
    return checklisteEntwurf(b, { verbrauchIndex: verbrauchIndexFuer(b, WEEKS, { inventar: INVENTAR, verbrauch }) });
  };
  const gespeichert = (e) => ({ ...e, id: "ckl-1", version: 1, erstelltAm: "2026-08-20T10:00:00.000Z" });

  it("Erneutes Öffnen mit demselben Verbrauch (andere Reihenfolge) → keine neue Version", () => {
    const v = [verbrauchAm("2026-08-04", 4), verbrauchAm("2026-08-03", 2)];
    const letzte = gespeichert(entwurfMit(v));
    const wieder = entwurfMit([...v].reverse());
    expect(vorbereitungInhalt(wieder)).toBe(vorbereitungInhalt(letzte));
    expect(nachfuehrEntscheid({ letzte, entwurf: wieder, planStaende: [] }).art).toBe(NACHFUEHRUNG.KEINE);
  });
  it("Echtzeit-Abgleich: echte Änderung des Verbrauchs → genau eine neue Version, danach Ruhe", () => {
    const letzte = gespeichert(entwurfMit([verbrauchAm("2026-08-04", 4)]));
    const neu = entwurfMit([verbrauchAm("2026-08-04", 4), verbrauchAm("2026-08-03", 3)]);
    const u = nachfuehrEntscheid({ letzte, entwurf: neu, planStaende: [] });
    expect(u.art).toBe(NACHFUEHRUNG.NACHZIEHEN);
    expect(istZeile({ tabellen: u.inhalt.tabellen }).ist).toBe("7 Stk");
    const v2 = { ...letzte, ...u.inhalt, id: "ckl-2", version: 2 };
    expect(nachfuehrEntscheid({ letzte: v2, entwurf: neu, planStaende: [] }).art).toBe(NACHFUEHRUNG.KEINE);
  });
  it("„Neue Version“ (nachfuehren): gleicher Verbrauch → unverändert; echter Mehrverbrauch → genau eine neue, danach unverändert", () => {
    const e1 = entwurfMit([verbrauchAm("2026-08-04", 4)]);
    const v1 = normDokument(gespeichert(e1));
    const auftrag = (e) => ({ ...e, baustellen: [e.baustelle].filter(Boolean) });
    expect(nachfuehrenUnveraendert([v1], auftrag(entwurfMit([verbrauchAm("2026-08-04", 4)])))).toMatchObject({ art: "unveraendert" });
    const e2 = entwurfMit([verbrauchAm("2026-08-04", 4), verbrauchAm("2026-08-03", 3)]);
    expect(nachfuehrenUnveraendert([v1], auftrag(e2))).toBeNull();
    const v2 = normDokument({ ...gespeichert(e2), id: "ckl-2", version: 2 });
    expect(nachfuehrenUnveraendert([v1, v2], auftrag(entwurfMit([verbrauchAm("2026-08-03", 3), verbrauchAm("2026-08-04", 4)])))).toMatchObject({ art: "unveraendert" });
  });
  it("Material noch nicht gelesen (lädt, Lesefehler) → keine IST-Quelle, der Schirm führt nicht nach", () => {
    expect(istQuelle({ laedt: true, verbrauch: [], bewegungen: [], inventar: [], nichtErhalten: null })).toBeNull();
    expect(istQuelle({ laedt: false, verbrauch: [], bewegungen: [], inventar: [], nichtErhalten: null })).toBeNull();
    expect(istQuelle(null)).toBeNull();
    expect(istQuelle({ laedt: false, verbrauch: [], bewegungen: [], inventar: INVENTAR, nichtErhalten: [] }))
      .toEqual({ verbrauch: [], bewegungen: [], inventar: INVENTAR });
    const phasec = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect(phasec).toContain("const matQuelle = useMemo(() => istQuelle(mat)");
    // R35 : la garde est passee dans `checklisteNachfuehrBereit` (meme exigence sur matQuelle, plus le registre)
    expect(phasec).toContain("if (!checklisteNachfuehrBereit({ darf: kannEntwurfLegen, live: checklisteLive, kette: checklistenKette, matQuelle, aktenRegister })) return;");
  });
  it("ohne Guard: ein Entwurf ohne Verbrauch gegen eine Version mit IST wäre eine neue Version (darum warten)", () => {
    const letzte = gespeichert(entwurfMit([verbrauchAm("2026-08-04", 6)]));
    const ohne = checklisteEntwurf(bund(), { verbrauchIndex: null });
    expect(vorbereitungInhalt(ohne)).not.toBe(vorbereitungInhalt(letzte));
  });
});

// ============================================================
//  R35 · 27.10.2026 — « Lohr Am Main » : quatre versions le même jour,
//  alternant « zu ergänzen » et « Entwurf ». Le premier rendu calcule le
//  brouillon SANS Akte (registre pas encore lu) : il diffère de la dernière
//  version (qui porte l'Akte) → une version ; le registre arrive → une autre.
//  Le suivi attend désormais le registre comme il attend le Verbrauch.
// ============================================================
describe("R35 — le suivi de la Checkliste attend le registre des Akten", () => {
  const KETTE = [{ id: "d1" }];
  const MAT = { verbrauch: [], bewegungen: [], inventar: [] };
  const LIVE = { felder: {} };
  const gespeichert = (e) => ({ ...e, id: "ckl-1", version: 1, erstelltAm: "2026-08-20T10:00:00.000Z" });
  it("témoin : un brouillon sans Akte diffère d'une version avec Akte (c'est ce qui créait la version)", () => {
    const mitAkte = gespeichert(checklisteEntwurf(bund(), { akte: "AK-2026-0042", verbrauchIndex: null }));
    const ohneAkte = checklisteEntwurf(bund(), { akte: null, verbrauchIndex: null });
    expect(vorbereitungInhalt(ohneAkte)).not.toBe(vorbereitungInhalt(mitAkte));
    expect(nachfuehrEntscheid({ letzte: mitAkte, entwurf: ohneAkte, planStaende: [] }).art).toBe(NACHFUEHRUNG.NACHZIEHEN);
  });
  it("registre pas encore lu (null/undefined) : pas de suivi", () => {
    expect(checklisteNachfuehrBereit({ darf: true, live: LIVE, kette: KETTE, matQuelle: MAT, aktenRegister: null })).toBe(false);
    expect(checklisteNachfuehrBereit({ darf: true, live: LIVE, kette: KETTE, matQuelle: MAT })).toBe(false);
  });
  it("registre lu (même vide) et Verbrauch lu : suivi", () => {
    expect(checklisteNachfuehrBereit({ darf: true, live: LIVE, kette: KETTE, matQuelle: MAT, aktenRegister: { eintraege: [] } })).toBe(true);
  });
  it("les autres gardes restent : droit, brouillon, chaîne, Verbrauch", () => {
    const ok = { darf: true, live: LIVE, kette: KETTE, matQuelle: MAT, aktenRegister: {} };
    expect(checklisteNachfuehrBereit({ ...ok, darf: false })).toBe(false);
    expect(checklisteNachfuehrBereit({ ...ok, live: null })).toBe(false);
    expect(checklisteNachfuehrBereit({ ...ok, kette: [] })).toBe(false);
    expect(checklisteNachfuehrBereit({ ...ok, matQuelle: null })).toBe(false);
  });
});
