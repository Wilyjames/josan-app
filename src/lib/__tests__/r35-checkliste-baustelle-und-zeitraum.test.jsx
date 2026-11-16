// ============================================================
//  R35 · 27.10.2026 — INHABER-ENTSCHEID : « la checklist, c'est par
//  Baustelle. Et on doit pouvoir mettre le temps, le Zeitraum de cette
//  checklist-là. »
//
//  ① jamais « ohne_projekt » : la Checkliste appartient à la Baustelle ; la
//    Projekt-Nr vient de l'Akte puis du plan (casse, points, espaces
//    ignorés) ; un vrai projet s'ajoute et passe devant ;
//  ② le Zeitraum choisi filtre TOUT — Schichten, Personal, SOLL, Material,
//    LN — à l'écran ET au PDF, qui disent la même chose ;
//  ③ une Checkliste par Akte + A-Nummer + Zeitraum : la porte `nachfuehren`
//    ouvre une chaîne neuve pour un Zeitraum neuf ; un recouvrement avertit,
//    il ne bloque pas ; rien n'est supprimé ;
//  ④ une Checkliste ancienne (sans Zeitraum choisi) se lit comme avant : la
//    chaîne standard, les jours travaillés ;
//  ⑤ les coches d'un Zeitraum choisi sont les siennes.
//  Fixtures inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../woche.js";
import {
  ABGLEICH, postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit, checklisteAbgleich,
  abgleichProjektText, pnrNorm, checklistenZeitraeume, zeitraumUeberlappungen, pruefAnr, pruefSchluessel,
  pruefungenDerAnr, CHECKLISTE_VORLAGE,
} from "../checkliste.js";
import { akteKonsolidieren, normAktenRegister } from "../akte.js";
import { zeitraumWaehlen, zeitraumKennung, zeitraumMerkKey, zeitraumMerken, zeitraumGemerkt } from "../dokument/zeitraumKette.js";
import { neuesDokument, normDokument } from "../dokument/objekt.js";
import { dokumentPdfBytes } from "../dokument/pdf.js";
import Checkliste from "../../modules/projekte/components/Checkliste.jsx";

// --- la porte, sur un magasin en mémoire (comme les bancs de la porte) ---
const speicher = new Map();
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async (k, d) => (speicher.has(k) ? JSON.parse(JSON.stringify(speicher.get(k))) : d),
    sSet: async (k, v) => { speicher.set(k, JSON.parse(JSON.stringify(v))); },
    sSeriell: async (_k, fn) => fn(),
  };
});
const { dokumentAblage } = await import("../dokument/ablage.js");

await import("jspdf");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
async function pdfText(bytes) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  const teile = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const p = await doc.getPage(i);
    teile.push((await p.getTextContent()).items.map((x) => String(x.str || "")).join(" "));
    for (const a of await p.getAnnotations()) if (a.fieldValue) teile.push(String(a.fieldValue));
  }
  return teile.join("\n");
}

const NAME = "P-Musterstrecke Süd";
const KUNDE = "P-Muster Infra AG";
const ANR = "A-R35-1";
const EIGENTUM = { massnahme: "josan", material: "josan", personal: "josan" };

/** Une semaine ; `leute` : [nom, fonction] ; `mat` : lignes de plan. */
function woche(tag, monday, tage, leute, mat = []) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: KUNDE, anr: ANR, pnr: "4711.02", z: { eigentum: EIGENTUM } };
  }
  b.pers = leute.map(([name, funktion]) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { gemeldet: name, funktion } : {})) }));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}
// Octobre : Anna (et une ligne de Sh2) ; novembre : Dora seule (et du FA).
const WEEKS = [
  woche("05.10-11.10.26", new Date(2026, 9, 5).toISOString(), [0, 1, 2], [["P-Anna Muster", "150 SA"]],
    [{ tag: 0, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" }]),
  woche("02.11-08.11.26", new Date(2026, 10, 2).toISOString(), [0, 1], [["P-Dora Muster", "200 ARB"]],
    [{ tag: 0, name: "FA Normal", menge: "100", einheit: "m" }]),
];
const OKTOBER = zeitraumWaehlen("2026-10-01", "2026-10-31");
const grappe = () => ({ ...checklisteGrappen({ weeks: WEEKS })[0], nurAnr: ANR });
const register = () => akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), kunde: KUNDE, jahr: "2026" }).register;

function schirm(gruppe, extra = {}) {
  return renderToStaticMarkup(createElement(Checkliste, {
    weeks: WEEKS, gruppe, aktenRegister: register(), projekte: [], dokumente: [], darfSchreiben: true, ...extra,
  }));
}

describe("R35 ① — la Checkliste appartient à la Baustelle, jamais à un projet", () => {
  it("sans aucun projet (la production n'en a pas) : OK, aucune trace de « ohne_projekt »", () => {
    const a = checklisteAbgleich(register(), grappe(), []);
    expect(a.stand).toBe(ABGLEICH.OK);
    expect(Object.values(ABGLEICH)).not.toContain("ohne_projekt");
    const html = schirm(grappe());
    expect(html).not.toMatch(/Kein Projekt|kein Projekt gefunden|ohne_projekt/);
  });

  it("la Projekt-Nr vient de la Baustelle — l'Akte d'abord, puis le plan — sans doublon de graphie", () => {
    const reg = akteKonsolidieren(normAktenRegister(null), { gruppe: { ...grappe(), pnrs: ["4711 02"] }, jahr: "2026" }).register;
    const a = checklisteAbgleich(reg, grappe(), []);
    expect(a.pnrs, "« 4711 02 » (Akte) et « 4711.02 » (plan) sont la même").toEqual(["4711 02"]);
    expect(pnrNorm("4711.02")).toBe(pnrNorm(" 4711 02 "));
    expect(schirm(grappe())).toContain("4711.02");
  });

  it("un vrai projet, s'il existe, passe devant à l'affichage — sans être exigé", () => {
    const a = checklisteAbgleich(register(), grappe(), [{ pnr: "4711-02", titel: "P-Autre" }, { pnr: "4711 02", titel: "P-Projekt Süd" }]);
    expect(a.stand).toBe(ABGLEICH.OK);
    expect(a.projekt.titel).toBe("P-Projekt Süd");
    expect(abgleichProjektText(a)).toBe("4711 02 · P-Projekt Süd");
  });
});

describe("R35 ② — le Zeitraum choisi filtre tout, à l'écran et au PDF", () => {
  it("par défaut : les jours travaillés, octobre ET novembre", () => {
    const b = postfachDerGruppe(WEEKS, grappe());
    const e = checklisteEntwurf(b, { akte: "AKTE-2026-0001" });
    expect(e.felder.zeitraum.wert).toBe("05.10.2026 - 03.11.2026");
    expect(e.tabellen.personal.map((p) => p.mitarbeiter)).toEqual(expect.arrayContaining(["P-Anna Muster", "P-Dora Muster"]));
    expect(e.zeitraum.art, "la chaîne standard ne porte pas de Zeitraum choisi").toBeUndefined();
  });

  it("octobre choisi : Dora, son FA et ses jours sortent ; le Zeitraum est celui choisi", () => {
    const b = postfachDerGruppe(WEEKS, { ...grappe(), zeitraum: OKTOBER });
    const e = checklisteEntwurf(b, { akte: "AKTE-2026-0001" });
    expect(e.felder.zeitraum.wert).toBe("01.10.2026 - 31.10.2026");
    expect(e.zeitraum).toEqual({ von: "2026-10-01", bis: "2026-10-31", art: "gewaehlt" });
    expect(e.tabellen.personal.map((p) => p.mitarbeiter)).toEqual(["P-Anna Muster"]);
    expect(b.einsaetze.every((x) => x.datum.getMonth() === 9)).toBe(true);
    expect(b.material.map((m) => m.name)).toEqual(["SH2 Scheibe"]);
    expect(b.ln.tage.every((t) => t.dd.getMonth() === 9)).toBe(true);
    expect(JSON.stringify(e.tabellen)).not.toMatch(/Dora|FA Normal/);
  });

  it("l'écran et le PDF disent la même chose : Anna et le Sh2, ni Dora ni le FA", async () => {
    const gruppe = { ...grappe(), zeitraum: OKTOBER };
    const html = schirm(gruppe);
    const e = checklisteEntwurf(postfachDerGruppe(WEEKS, gruppe), { akte: "AKTE-2026-0001" });
    const dok = normDokument(neuesDokument({ id: "dok-r35-ckl", ...e, jetzt: "2026-10-27T09:00:00.000Z", erstelltVon: "P-Dispo" }));
    const pdf = await pdfText(await dokumentPdfBytes(checklisteGabarit(e.jahr), dok));
    for (const [wo, text] of [["écran", html], ["PDF", pdf]]) {
      expect(text, wo).toContain("P-Anna Muster");
      expect(text, wo).toContain("01.10.2026");
      expect(text, wo).not.toContain("P-Dora Muster");
      expect(text, wo).not.toContain("FA Normal");
    }
  }, 60000);
});

describe("R35 ③④ — une Checkliste par Zeitraum ; l'ancienne reste la chaîne standard", () => {
  beforeEach(() => speicher.clear());
  const auftrag = (zeitraum) => {
    const e = checklisteEntwurf(postfachDerGruppe(WEEKS, { ...grappe(), zeitraum }), { akte: "AKTE-2026-0001" });
    return { ...e, baustellen: [e.baustelle], von: "P-Dispo", grund: "R35" };
  };

  it("un Zeitraum neuf ouvre SA chaîne ; l'ancienne n'est ni touchée ni supprimée", async () => {
    const alt = await dokumentAblage.nachfuehren(auftrag(null));
    expect(alt.art).toBe("angelegt");
    const okt = await dokumentAblage.nachfuehren(auftrag(OKTOBER));
    expect(okt.art, "pas une version de l'ancienne").toBe("angelegt");
    expect(okt.dokument.id).not.toBe(alt.dokument.id);
    expect(okt.dokument.zeitraum).toEqual(OKTOBER);
    const liste = await dokumentAblage.liste();
    expect(liste.map((d) => d.id).sort()).toEqual([alt.dokument.id, okt.dokument.id].sort());
    // rejoué : rien de neuf ; et la chaîne standard suit le plan sans voir celle d'octobre
    expect((await dokumentAblage.nachfuehren(auftrag(OKTOBER))).art).toBe("unveraendert");
    expect((await dokumentAblage.nachfuehren(auftrag(null))).art).toBe("unveraendert");
  });

  it("un document ancien, sans Zeitraum choisi, se lit comme la chaîne standard (jours travaillés)", () => {
    const e = checklisteEntwurf(postfachDerGruppe(WEEKS, grappe()), { akte: "AKTE-2026-0001" });
    const alt = { ...normDokument(neuesDokument({ id: "dok-alt", ...e, jetzt: "2026-10-10T08:00:00.000Z" })), vorlage: CHECKLISTE_VORLAGE };
    expect(zeitraumKennung(alt.zeitraum)).toBe("");
    const k = checklistenZeitraeume([alt], { nummer: "AKTE-2026-0001", kaesten: [], anr: ANR });
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ kennung: "", gewaehlt: false, tage: { von: "2026-10-05", bis: "2026-11-03" } });
  });

  it("un recouvrement avertit (écran) et ne bloque pas (la porte ouvre quand même)", async () => {
    await dokumentAblage.nachfuehren(auftrag(null));
    const okt = await dokumentAblage.nachfuehren(auftrag(OKTOBER));
    expect(okt.art).toBe("angelegt");
    const ketten = checklistenZeitraeume(await dokumentAblage.liste(), { nummer: "AKTE-2026-0001", anr: ANR });
    expect(ketten.map((k) => k.kennung), "triées par leur premier jour").toEqual(["2026-10-01|2026-10-31", ""]);
    const ueber = zeitraumUeberlappungen(ketten, OKTOBER, { von: "2026-10-01", bis: "2026-10-31" });
    expect(ueber.map((k) => k.kennung), "la chaîne standard couvre octobre").toEqual([""]);
    expect(zeitraumUeberlappungen(ketten, zeitraumWaehlen("2026-12-01", "2026-12-31"), { von: "2026-12-01", bis: "2026-12-31" })).toEqual([]);
    const html = schirm({ ...grappe(), zeitraum: OKTOBER }, { ketten, darfZeitraum: true, onZeitraum: () => {} });
    expect(html).toContain('data-anker="checkliste.zeitraum-ueberlappung"');
    expect(html).toContain('data-anker="checkliste.zeitraum-uebernehmen"');
  });

  it("qui n'écrit pas voit le Zeitraum, sans les champs pour le changer", () => {
    const html = schirm({ ...grappe(), zeitraum: OKTOBER }, { darfSchreiben: false, darfZeitraum: false, onZeitraum: () => {} });
    expect(html).toContain('data-anker="checkliste.zeitraum"');
    expect(html).not.toContain('data-anker="checkliste.zeitraum-setzen"');
  });
});

describe("R35 ⑤ — les coches d'un Zeitraum choisi sont les siennes", () => {
  it("chaîne standard : la clé d'avant ; Zeitraum choisi : la sienne, sans reprendre les coches anciennes", () => {
    expect(pruefAnr(ANR, null)).toBe(ANR);
    expect(pruefAnr(ANR, { von: "2026-10-05T00:00:00.000Z", bis: "2026-11-03T00:00:00.000Z" })).toBe(ANR);
    const k = pruefAnr(ANR, OKTOBER);
    const p = { [pruefSchluessel(ANR, "A.1.1")]: { geprueft: true }, [pruefSchluessel(k, "A.1.2")]: { geprueft: true } };
    expect(Object.keys(pruefungenDerAnr(p, ANR))).toEqual(["A.1.1"]);
    expect(Object.keys(pruefungenDerAnr(p, k))).toEqual(["A.1.2"]);
  });
});

// ============================================================
//  R35 · 28.10.2026 — C1 (Staging, Écran-Tester) : la Checkliste ECRAN-TEST
//  portait 16 versions « zu ergänzen », une par ouverture. La règle, la même
//  que le planFolger de Perf (64a8f131) : OUVRIR n'écrit rien ; seul un
//  changement RÉEL du plan relie UNE version neuve — dans chaque chaîne
//  (standard et Zeitraum choisi), et chaque chaîne pour elle seule.
// ============================================================
describe("R35 C1 — ouvrir n'écrit pas de version ; un vrai changement en écrit une", () => {
  beforeEach(() => speicher.clear());
  const auftragAus = (weeks, zeitraum) => {
    const e = checklisteEntwurf(postfachDerGruppe(weeks, { ...grappe(), zeitraum }), { akte: "AKTE-2026-0001" });
    return { ...e, baustellen: [e.baustelle], von: "P-Dispo", grund: "R35 C1" };
  };
  const versionen = async () => (await dokumentAblage.liste()).length;

  for (const [titel, zeitraum] of [["chaîne standard", null], ["Zeitraum choisi", OKTOBER]]) {
    it(`${titel} : cinq ouvertures → une seule fiche ; un vrai changement → une version ; trois ouvertures → rien`, async () => {
      expect((await dokumentAblage.nachfuehren(auftragAus(WEEKS, zeitraum))).art).toBe("angelegt");
      // chaque ouverture recompose la préparation à neuf, sur le même plan
      for (let i = 0; i < 5; i++) expect((await dokumentAblage.nachfuehren(auftragAus(WEEKS, zeitraum))).art, `ouverture ${i + 1}`).toBe("unveraendert");
      expect(await versionen()).toBe(1);
      // un VRAI changement : une personne de plus en octobre
      const geaendert = WEEKS.map((w, i) => (i ? w : woche(w.tag, w.monday, [0, 1, 2], [["P-Anna Muster", "150 SA"], ["P-Bert Muster", "100 SI"]],
        [{ tag: 0, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" }])));
      const r = await dokumentAblage.nachfuehren(auftragAus(geaendert, zeitraum));
      expect(r.art).toBe("neue_version");
      expect(r.dokument.version).toBe(2);
      for (let i = 0; i < 3; i++) expect((await dokumentAblage.nachfuehren(auftragAus(geaendert, zeitraum))).art).toBe("unveraendert");
      expect(await versionen()).toBe(2);
    });
  }
});

// ============================================================
//  R35 · 28.10.2026 (Koordinator, décision 2) — APRÈS UN RECHARGEMENT, LA
//  DERNIÈRE CHAÎNE DE CETTE PERSONNE POUR CETTE AKTE SE ROUVRE, ses coches
//  avec ; une chaîne disparue ou un magasin absent rend la chaîne standard.
// ============================================================
describe("R35 — le Zeitraum choisi survit au rechargement", () => {
  const magasin = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
  const KETTEN = [{ kennung: "", gewaehlt: false, tage: { von: "2026-10-05", bis: "2026-11-03" } },
    { kennung: "2026-10-01|2026-10-31", gewaehlt: true, tage: { von: "2026-10-01", bis: "2026-10-31" } }];
  const KEY = zeitraumMerkKey({ nutzer: "P-Elke Muster", akte: "AKTE-2026-0001", anr: ANR });

  it("choisi → rechargé → le même Zeitraum, et SES coches se lisent tout de suite", () => {
    const s = magasin();
    zeitraumMerken(KEY, OKTOBER, s);
    const z = zeitraumGemerkt(KEY, KETTEN, s);   // le « rechargement » : une lecture à neuf
    expect(z).toEqual(OKTOBER);
    const k = pruefAnr(ANR, z);
    const p = { [pruefSchluessel(k, "A.1.1")]: { geprueft: true }, [pruefSchluessel(ANR, "A.1.2")]: { geprueft: true } };
    expect(Object.keys(pruefungenDerAnr(p, k))).toEqual(["A.1.1"]);
  });

  it("par personne et par Akte ; la chaîne standard choisie oublie la préférence", () => {
    const s = magasin();
    zeitraumMerken(KEY, OKTOBER, s);
    expect(zeitraumGemerkt(zeitraumMerkKey({ nutzer: "P-Andere Muster", akte: "AKTE-2026-0001", anr: ANR }), KETTEN, s)).toBe(null);
    expect(zeitraumGemerkt(zeitraumMerkKey({ nutzer: "P-Elke Muster", akte: "AKTE-2026-0002", anr: ANR }), KETTEN, s)).toBe(null);
    zeitraumMerken(KEY, null, s);
    expect(zeitraumGemerkt(KEY, KETTEN, s)).toBe(null);
    expect(s.m.size).toBe(0);
  });

  it("une chaîne disparue, un magasin qui lève, pas de personne : la chaîne standard, sans erreur", () => {
    const s = magasin();
    zeitraumMerken(KEY, OKTOBER, s);
    expect(zeitraumGemerkt(KEY, KETTEN.slice(0, 1), s)).toBe(null);
    const kaputt = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("Quota"); }, removeItem() { throw new Error("x"); } };
    expect(() => zeitraumMerken(KEY, OKTOBER, kaputt)).not.toThrow();
    expect(zeitraumGemerkt(KEY, KETTEN, kaputt)).toBe(null);
    expect(zeitraumMerkKey({ nutzer: "", akte: "A", anr: ANR })).toBe("");
  });

  it("le choix liste toutes les chaînes : « Standard · 05.10.–03.11. », « 01.10.–31.10. »", () => {
    const html = schirm({ ...grappe(), zeitraum: OKTOBER }, { ketten: KETTEN, darfZeitraum: false, onZeitraum: () => {} });
    expect(html).toContain("Standard · 05.10.–03.11.");
    expect(html).toContain("01.10.–31.10.");
  });

  it("l'hôte rouvre la chaîne retenue et retient chaque choix", () => {
    const src = fs.readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    // 28.10.2026 (Zug 3.5, Lint set-state-in-effect) : lu au rendu, dans checklistenGruppe — plus d'effet qui pose l'état
    expect(src).toMatch(/: zeitraumGemerkt\(zrMerkKey, gemerkteKettenAus\(alleDok, \{ vorlage: CHECKLISTE_VORLAGE, anr: gewaehlteAnr \}\)\)/);
    expect(src).not.toMatch(/setZrWahl\(\{ fuer: zielKennung \+ "\|" \+ gewaehlteAnr, zeitraum: z \}\); \}, \[zrMerkKey/);
    expect(src).toMatch(/zeitraumMerken\(zrMerkKey, z\);/);
    expect(src).toMatch(/zeitraumMerkKey\(\{ nutzer: akteur, akte:/);
  });
});
