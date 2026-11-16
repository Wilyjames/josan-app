// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA LISTE DE CONTRÔLE
//
//  Du SiPla inventé (siplaFixture.js) à la liste de contrôle du Vordruck :
//  ① le catalogue (sections, gravités, sources, codes déjà contrôlés) ;
//  ② le cas d'école, sans case cochée, puis avec ;
//  ③ les cohérences croisées, une par une ;
//  ④ le tableau 3.1 signé contre le tableau calculé ;
//  ⑤ les cases du Prüfer (qui, quand, remarque) et l'écran.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { HINWEIS_ART } from "../dossier.js";
import { ABSCHNITTE, MODUS, PRUEFPUNKTE, SCHWERE, ZUSTAND_PUNKT } from "../prueflisteKatalog.js";
import { PRUEFLISTE_CODE, prueflisteAuswerten, prueflisteSetzen, tabelle31Abgleich, zeitZahl } from "../pruefliste.js";
import { MODUS_WORT, PRUEFLISTE_TEXT, SCHWERE_WORT, ZUSTAND_WORT } from "../hinweisTextPruefliste.js";
import { PrueflisteAbschnitt } from "../components/PrueflisteAbschnitt.jsx";
import { schulfall } from "./siplaFixture.js";

const Z = ZUSTAND_PUNKT;
const WER = { wer: "Prüfer Banc", wann: "2026-03-05T10:15:00.000Z" };
const fall = (mehr) => { const modell = siplaModell(schulfall(mehr)); return { modell, plan: planen(modell) }; };
const punkt = (sicht, id) => sicht.punkte.find((p) => p.id === id);
/** Toutes les cases du Prüfer qui s'appliquent, cochées. */
const allesAbgehakt = (modell, plan) => {
  let pl = null;
  for (const p of prueflisteAuswerten(modell, plan, null).punkte) {
    if (p.blockiert && (p.modus === MODUS.PRUEFER || p.schwere === SCHWERE.ZU_QUITTIEREN)) pl = prueflisteSetzen(pl, p.id, { ok: true, beleg: p.modus === MODUS.PRUEFER ? null : p.beleg }, WER);
  }
  return pl;
};

describe("① le catalogue", () => {
  it("des ids uniques, une section connue, une question allemande, une source, une évaluation", () => {
    const ids = PRUEFPUNKTE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(45);
    const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/projektierung/pruefliste.js"), "utf8");
    for (const p of PRUEFPUNKTE) {
      expect(ABSCHNITTE.some((a) => a.id === p.abschnitt), p.id).toBe(true);
      expect(p.frage, p.id).toMatch(/\?$/);
      expect(p.quelle.length, p.id).toBeGreaterThan(8);
      expect(Object.values(SCHWERE), p.id).toContain(p.schwere);
      expect(Object.values(MODUS), p.id).toContain(p.modus);
      expect(quelle, p.id).toMatch(new RegExp(`\\n  ${p.pruefung}: `));
    }
    for (const a of ABSCHNITTE) expect(PRUEFPUNKTE.some((p) => p.abschnitt === a.id), a.id).toBe(true);
  });

  it("les gravités sont celles du dossier ; les mots d'écran couvrent tout", () => {
    expect(SCHWERE).toEqual({ SPERREND: HINWEIS_ART.SPERREND, ZU_QUITTIEREN: HINWEIS_ART.ZU_QUITTIEREN, INFO: HINWEIS_ART.INFO });
    for (const v of Object.values(Z)) expect(ZUSTAND_WORT[v]).toBeTruthy();
    for (const v of Object.values(SCHWERE)) expect(SCHWERE_WORT[v]).toBeTruthy();
    for (const v of Object.values(MODUS)) expect(MODUS_WORT[v]).toBeTruthy();
    for (const c of Object.values(PRUEFLISTE_CODE)) expect(PRUEFLISTE_TEXT[c], c).toBeTruthy();
  });

  it("un code « déjà contrôlé » existe vraiment dans le module (il n'est pas refait, il est cité)", () => {
    const ordner = path.resolve(process.cwd(), "src/modules/projektierung");
    const alles = fs.readdirSync(ordner).filter((f) => f.endsWith(".js") && !f.startsWith("pruefliste")).map((f) => fs.readFileSync(path.join(ordner, f), "utf8")).join("\n");
    for (const p of PRUEFPUNKTE) for (const c of [...p.bereits, ...p.verweis]) expect(alles, `${p.id}: ${c}`).toContain(`"${c}"`);
  });

  it("la hiérarchie des mesures cite sa source et revient au Prüfer", () => {
    const p = PRUEFPUNKTE.find((x) => x.id === "b_rangfolge");
    expect(p.modus).toBe(MODUS.PRUEFER);
    expect(p.quelle).toMatch(/Ausschlusskriterium/);
    expect(p.quelle).toMatch(/ArbSchG § 4/);
  });
});

describe("② le cas d'école", () => {
  const { modell, plan } = fall();
  const sicht = prueflisteAuswerten(modell, plan, undefined, { haus: {} });

  it("chaque point a un état et les compteurs par section font le total", () => {
    expect(sicht.punkte.length).toBe(PRUEFPUNKTE.length);
    for (const p of sicht.punkte) expect(Object.values(Z), p.id).toContain(p.zustand);
    expect(sicht.abschnitte.map((a) => a.id)).toEqual(ABSCHNITTE.map((a) => a.id));
    expect(sicht.abschnitte.reduce((n, a) => n + a.zaehler.gesamt, 0)).toBe(sicht.zaehler.gesamt);
    expect(sicht.zaehler.erfuellt + sicht.zaehler.offen + sicht.zaehler.abweichung + sicht.zaehler.nicht_zutreffend).toBe(PRUEFPUNKTE.length);
  });

  it("la preuve porte la valeur trouvée", () => {
    expect(punkt(sicht, "kopf_nummer")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "XX9-26-00001" });
    expect(punkt(sicht, "kopf_gueltigkeit")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "09.03.2026 08:00 bis 20.03.2026 17:00" });
    expect(punkt(sicht, "kopf_dauer").zustand).toBe(Z.ERFUELLT);
    expect(punkt(sicht, "a1_km")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "von km 12,400 bis km 13,000" });
    expect(punkt(sicht, "b_v_offen")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "ngl1: 110 km/h" });
    expect(punkt(sicht, "c_31_as")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "ngl1: 25 s, 840 m" });
    expect(punkt(sicht, "c_36")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "entfällt" });
    expect(punkt(sicht, "d_projektierung").zustand).toBe(Z.ERFUELLT);
    expect(punkt(sicht, "d_skizze").zustand).toBe(Z.ERFUELLT);
    expect(punkt(sicht, "c_31_abgleich").zustand).toBe(Z.NICHT_ZUTREFFEND);
  });

  it("sans case cochée la Prüfung est bloquée : signatures, hiérarchie, Betra", () => {
    expect(sicht.abschliessbar).toBe(false);
    const ids = sicht.blockiert.map((b) => b.id);
    expect(ids).toEqual(expect.arrayContaining(["u_bzs", "u_planung", "b_rangfolge", "a1_km_betriebsstelle", "kopf_betra"]));
    expect(punkt(sicht, "b_rangfolge").beleg).toBe("ngl1: Maßnahme 5, auszuschließen 1 bis 4");
    // Un point d'information ne bloque jamais.
    expect(ids).not.toContain("c_33");
    expect(sicht.hinweise.map((h) => h.code)).toEqual(expect.arrayContaining([PRUEFLISTE_CODE.PRUEFER_OFFEN, PRUEFLISTE_CODE.NICHT_GELESEN]));
  });

  it("tout coché par le Prüfer : plus rien ne bloque, et chaque case porte qui et quand", () => {
    const pl = allesAbgehakt(modell, plan);
    const fertig = prueflisteAuswerten(modell, plan, pl);
    expect(fertig.blockiert).toEqual([]);
    expect(fertig.abschliessbar).toBe(true);
    expect(punkt(fertig, "u_bzs")).toMatchObject({ zustand: Z.ERFUELLT, wer: "Prüfer Banc", wann: WER.wann });
    // Un écart acquitté reste un écart : il ne bloque plus, il ne devient pas « erfüllt ».
    expect(punkt(fertig, "kopf_betra")).toMatchObject({ zustand: Z.OFFEN, quittiert: true, blockiert: false });
  });
});

describe("③ les cohérences croisées", () => {
  it("vitesse absente sur une voie ouverte : bloquant, et l'alerte existante est citée, pas doublée", () => {
    const { modell, plan } = fall({ tabellen: { v: { agl1: 0, ngl2: 0 } } });
    const sicht = prueflisteAuswerten(modell, plan, null);
    const p = punkt(sicht, "b_v_offen");
    expect(p.zustand).toBe(Z.ABWEICHUNG);
    expect(p.alarmCodes).toContain("geschwindigkeit_2_9_fehlt");
    expect(p.blockiert).toBe(true);
    expect(sicht.hinweise.some((h) => h.name === "b_v_offen")).toBe(false);
  });

  it("validité : fin avant début → écart bloquant ; travaux hors validité → à confirmer", () => {
    const { modell, plan } = fall();
    const kopf = { ...modell.kopf, ausserKraft: { datum: "01.03.2026", uhrzeit: "17:00" } };
    const sicht = prueflisteAuswerten({ ...modell, kopf }, plan, null);
    expect(punkt(sicht, "kopf_gueltigkeit")).toMatchObject({ zustand: Z.ABWEICHUNG, blockiert: true });
    expect(punkt(sicht, "kopf_dauer").zustand).toBe(Z.ABWEICHUNG);
    expect(sicht.hinweise.find((h) => h.name === "kopf_gueltigkeit").code).toBe(PRUEFLISTE_CODE.ABWEICHUNG_SPERREND);
    expect(zeitZahl("09.03.2026", "08:00")).toBe(202603090800);
    expect(zeitZahl("9.3.26")).toBe(null);
  });

  it("km : von > bis est un écart à confirmer ; une voie de travail qui ne couvre pas le chantier aussi", () => {
    const { modell, plan } = fall({ abschnitt1: { kmVon: "13,000", kmBis: "12,400" } });
    expect(punkt(prueflisteAuswerten(modell, plan, null), "a1_km")).toMatchObject({ zustand: Z.ABWEICHUNG, schwere: SCHWERE.ZU_QUITTIEREN });
    const b = fall({ agl: { km: "von km 12,500 bis km 12,900" } });
    expect(punkt(prueflisteAuswerten(b.modell, b.plan, null), "a1_km_gleise").beleg).toMatch(/nicht gedeckt: agl1$/);
  });

  it("voie fermée : pas de circulation annoncée en 2.9, et la voie voisine porte une mesure", () => {
    const ok = fall();
    expect(punkt(prueflisteAuswerten(ok.modell, ok.plan, null), "b_gesperrt_nachbar").zustand).toBe(Z.ERFUELLT);
    expect(punkt(prueflisteAuswerten(ok.modell, ok.plan, null), "b_gesperrt_fahrten").zustand).toBe(Z.ERFUELLT);
    const f = fall({ tabellen: { fahrten: { agl1: "Ja, aus beiden", ngl1: "Ja, aus beiden", ngl2: "Nein" } } });
    expect(punkt(prueflisteAuswerten(f.modell, f.plan, null), "b_gesperrt_fahrten").zustand).toBe(Z.ABWEICHUNG);
    const n = fall({ ngl1: { massnahme: [4, 5] } });
    const s = prueflisteAuswerten(n.modell, n.plan, null);
    expect(punkt(s, "b_gesperrt_nachbar")).toMatchObject({ zustand: Z.OFFEN, blockiert: true });
    expect(punkt(s, "b_massnahme").alarmCodes).toContain("mehrere_massnahmen_angekreuzt");
  });

  it("Warnsystem ↔ 3.6 : 2.12 éteint des chaînes et 3.6 reste vide → ouvert, bloquant ; l'Anlage 3 revient au Prüfer", () => {
    const { modell, plan } = fall({ texte: { t212: "Kette 2 wird von 22:00 bis 06:00 Uhr ausgeschaltet." } });
    const sicht = prueflisteAuswerten(modell, plan, null);
    expect(plan.abschnitt3.anlage3).toBe(true);
    expect(punkt(sicht, "c_36").blockiert).toBe(true);
    expect(punkt(sicht, "d_anlage3")).toMatchObject({ zustand: Z.OFFEN, modus: MODUS.PRUEFER, blockiert: true });
    const ohne = fall();
    expect(punkt(prueflisteAuswerten(ohne.modell, ohne.plan, null), "d_anlage3").zustand).toBe(Z.NICHT_ZUTREFFEND);
  });

  it("mesure cochée ↔ annexe : sans feuille calculée, le point reste ouvert", () => {
    const { modell, plan } = fall();
    const sicht = prueflisteAuswerten(modell, { ...plan, blaetter: [] }, null);
    expect(punkt(sicht, "d_projektierung")).toMatchObject({ zustand: Z.OFFEN, blockiert: true });
    expect(punkt(prueflisteAuswerten(modell, null, null), "c_31_rechenbar").zustand).toBe(Z.OFFEN);
  });

  it("rien n'est supposé sur un modèle vide : aucun point « erfüllt » par défaut, aucune erreur", () => {
    const sicht = prueflisteAuswerten({}, null, null);
    expect(sicht.punkte.filter((p) => p.zustand === Z.ERFUELLT)).toEqual([]);
    expect(prueflisteAuswerten(undefined, undefined, undefined).abschliessbar).toBe(false);
  });
});

describe("④ le tableau 3.1 signé contre le tableau calculé", () => {
  const { modell, plan } = fall();
  const gelesen = {
    agl1: { sperrung: "Ja", raeumzeit: "entfällt", frist: "entfällt", annaeherungsstrecke: "entfällt", signal: "Nein" },
    ngl1: { sperrung: "Nein", festeAbsperrung: "Nein", zuschlag: "25", frist: "25", annaeherungsstrecke: "840", signal: "Ja" },
  };

  it("mêmes valeurs (texte au plan, nombre au calcul) : aucun écart ; une case vide n'est pas comparée", () => {
    expect(tabelle31Abgleich(gelesen, plan.tabelle31)).toEqual({ verglichen: 11, abweichungen: [] });
    expect(punkt(prueflisteAuswerten({ ...modell, tabelle31: gelesen }, plan, null), "c_31_abgleich")).toMatchObject({ zustand: Z.ERFUELLT, beleg: "11 Werte verglichen, keine Abweichung" });
  });

  it("une Annäherungsstrecke signée qui diffère : écart bloquant, les deux valeurs dans la preuve", () => {
    const anders = { ...gelesen, ngl1: { ...gelesen.ngl1, annaeherungsstrecke: "700" } };
    const p = punkt(prueflisteAuswerten({ ...modell, tabelle31: anders }, plan, null), "c_31_abgleich");
    expect(p).toMatchObject({ zustand: Z.ABWEICHUNG, blockiert: true, beleg: "ngl1 annaeherungsstrecke: Plan 700, Modul 840" });
    // Bloquant par nature : une case du Prüfer ne le lève pas.
    const pl = prueflisteSetzen(null, "c_31_abgleich", { ok: true, beleg: p.beleg }, WER);
    expect(punkt(prueflisteAuswerten({ ...modell, tabelle31: anders }, plan, pl), "c_31_abgleich").blockiert).toBe(true);
  });
});

describe("⑤ les cases du Prüfer et l'écran", () => {
  const { modell, plan } = fall();

  it("cocher exige un nom ; décocher garde la remarque ; un id inconnu est refusé", () => {
    expect(prueflisteSetzen(null, "u_bzs", { ok: true }, {})).toBe(null);
    expect(prueflisteSetzen(null, "gibt_es_nicht", { ok: true }, WER)).toBe(null);
    let pl = prueflisteSetzen(null, "u_bzs", { ok: true }, WER);
    pl = prueflisteSetzen(pl, "u_bzs", { bemerkung: "  Unterschrift vom 04.03.  " }, WER);
    expect(pl.punkte.u_bzs).toEqual({ ok: true, wer: "Prüfer Banc", wann: WER.wann, bemerkung: "Unterschrift vom 04.03." });
    pl = prueflisteSetzen(pl, "u_bzs", { ok: false }, WER);
    expect(pl.punkte.u_bzs).toEqual({ bemerkung: "Unterschrift vom 04.03." });
    expect(prueflisteSetzen(pl, "u_bzs", { bemerkung: "" }, WER)).toEqual({ punkte: {} });
  });

  it("un acquittement vaut pour la preuve vue : si la valeur change, il tombe", () => {
    const vorher = punkt(prueflisteAuswerten(modell, plan, null), "kopf_betra");
    const pl = prueflisteSetzen(null, "kopf_betra", { ok: true, beleg: "eine andere Angabe" }, WER);
    expect(punkt(prueflisteAuswerten(modell, plan, pl), "kopf_betra").quittiert).toBe(false);
    const gut = prueflisteSetzen(null, "kopf_betra", { ok: true, beleg: vorher.beleg }, WER);
    expect(punkt(prueflisteAuswerten(modell, plan, gut), "kopf_betra")).toMatchObject({ quittiert: true, blockiert: false });
  });

  it("l'écran : tuiles, sections, cases ; verrouillé, les cases sont inactives ; sans modèle, rien", () => {
    const html = renderToStaticMarkup(createElement(PrueflisteAbschnitt, { modell, plan, optionen: {}, setzen: () => true }));
    expect(html).toContain('data-anker="projektierung-pruefliste"');
    expect(html).toContain('data-anker="projektierung-pruefliste-kacheln"');
    for (const a of ABSCHNITTE) expect(html).toContain(`data-anker="projektierung-pruefliste-${a.id}"`);
    expect(html).toContain('data-anker="projektierung-pruefpunkt-kasten-u_bzs"');
    expect(html).toContain("Prüfung blockiert");
    const zu = renderToStaticMarkup(createElement(PrueflisteAbschnitt, { modell, plan, optionen: { pruefliste: allesAbgehakt(modell, plan) }, nurLesen: true }));
    expect(zu).toContain("Prüfliste vollständig");
    expect(zu).not.toContain("Prüfung blockiert");
    expect(renderToStaticMarkup(createElement(PrueflisteAbschnitt, {}))).toBe("");
  });

  it("l'écran n'emploie que des classes de la maison", () => {
    const jsx = fs.readFileSync(path.resolve(process.cwd(), "src/modules/projektierung/components/PrueflisteAbschnitt.jsx"), "utf8");
    const styles = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
    const klassen = new Set([...jsx.matchAll(/"((?:kf-chip|sec|kpi|tbl|table-scroll|hint|fns|tnum|no-print|btn-ghost|linkbtn|chk)[a-z -]*)"/g)].flatMap((m) => m[1].split(" ")));
    for (const k of klassen) expect(styles, k).toContain(`.${k}`);
    expect(jsx).not.toMatch(/style=\{/);
  });
});
