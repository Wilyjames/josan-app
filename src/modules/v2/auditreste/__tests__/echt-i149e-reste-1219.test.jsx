// ============================================================
//  V2 · I149e (C1 du bilan BILAN-GETESTET, 19.12.2026) — concept 5.3 et 6.5 joués sur les VRAIES données.
//  Clé concept:v2_echte_daten_1217 = « an » (lecteur pur lib/schalterKarte.js) avec la clé de l'exigence AN
//  (concept:v2_audit_reste_1219 ; 6.5 aussi concept:v2_liste_karte_1219).
//  Entrée réelle : anschluss/appStand.js `appStandMelden` (weeks, sd, verf, qualis… du relais), lue par anschluss/echt.js
//  via anschluss/schalter.js `datenWahl` (AN → lecteur réel). Le moteur 6.5 (reste.js fristStandDatiert) reçoit sa source
//  (l'échéance) du verdict réel lu.
//  Pour chaque exigence : ① réel ; ② source manquante (« nicht gelesen », 0 [data-v2-kopie]) ; ③ contre-épreuve Kopie.
//  Données INVENTÉES (_echtWelt.js) ; Baustelle « Hafenbecken 7 » (site) ; aucun motif d'absence, aucune paie.
// ============================================================
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_ECHTE_DATEN, datenWahl } from "../../anschluss/schalter.js";
import { appStandMelden, appStand, _appStandLeeren } from "../../anschluss/appStand.js";
import { echteVerdikte } from "../../anschluss/echt.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { referenzVerdikte } from "../../ansicht/tranche172.js";
import { einsatzListe, entscheidung } from "../../ansicht/lage/modell.js";
import { useListeKarte } from "../../ansicht/karte/ListeKarte.jsx";
import { V2_LISTE_KARTE } from "../../ansicht/karte/schalter.js";
import { V2_AUDIT_RESTE, v2AuditResteAn } from "../schalter.js";
import { fristStandDatiert } from "../reste.js";

const geladen = () => { const m = globalThis.__vitest_worker__?.evaluatedModules?.fileToModulesMap; return m && typeof m.keys === "function" ? [...m.keys()].map(String) : []; };
afterAll(() => { const l = geladen(); expect(l.length).toBeGreaterThan(3); expect(l.filter((f) => /lohn|backendFlag|lib\/woche\.js/i.test(f))).toEqual([]); });

const ORT = "Hafenbecken 7";
const HEUTE = "2026-12-16";
/** Le stand « réel » : KW 51 ; Ost renommée ; le Prüfungsschein SIPO de MA-04 valable jusqu'au 15.12. seulement. */
const echt = ({ qualis = true } = {}) => {
  const s = echtStand();
  s.weeks[0].blocks[2].titles = s.weeks[0].blocks[2].titles.map((t) => (t ? ORT : t));
  s.qualis = qualis ? s.qualis.map((q) => (q.maId === "e04" ? { ...q, ablauf: "2026-12-15" } : q)) : null;
  return s;
};
const karte = (k) => schalterLeserSetzen(() => k);
const melden = (s) => { _appStandLeeren(); appStandMelden(s, { an: () => true }); };
/** Le lecteur de l'écran : clé AN → les verdicts réels du relais ; AUS → la copie fictive. */
const lesen = () => datenWahl({ fiktiv: referenzVerdikte, echt: () => echteVerdikte(appStand(), { heute: HEUTE }) });
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const KOPIE = (s) => (s.match(/data-v2-kopie/g) || []).length;
const ABGELAUFEN = "MA-04 (100: Nachweis für 100 abgelaufen";

// ------------------------------------------------------------
describe("concept 5.3 · Relations et durée de validité — la validité lue du registre réel (concept:v2_echte_daten_1217 + concept:v2_audit_reste_1219)", () => {
  const K = { [V2_ECHTE_DATEN]: "an", [V2_AUDIT_RESTE]: "an" };
  it("clés AN", () => { karte(K); expect(v2AuditResteAn()).toBe(true); expect(lesen().echt).toBe(true); });
  it("réel : la validité échue (15.12.) d'un titre lu rend la relation MA-04 ↔ Hafenbecken 7 « zu bestätigen » et le dit", () => {
    karte(K); melden(echt());
    const w = lesen();
    expect(w.echt).toBe(true);
    const v = w.daten.find((x) => x.baustelle === ORT);
    expect(v.zustand).toBe("zu_bestaetigen");
    expect(v.quellen.Qualifikationen).toBe("gelesen");
    expect(v.gruende.join(" ")).toContain(ABGELAUFEN);
    // la même personne, titre encore valable ailleurs : rien d'échu sur les autres Baustellen
    expect(w.daten.filter((x) => x.baustelle !== ORT).some((x) => x.gruende.join(" ").includes("abgelaufen"))).toBe(false);
  });
  it("source manquante : registre des titres non relayé → « Qualifikationen: nicht gelesen », rien d'inventé (ni échu ni valable)", () => {
    karte(K); melden(echt({ qualis: false }));
    const w = lesen();
    expect(w.echt).toBe(true);
    for (const x of w.daten) { expect(x.quellen.Qualifikationen).toBe("nicht gelesen"); expect(x.gruende.join(" ")).not.toContain("abgelaufen"); }
    // rien déposé du tout : aucun verdict, et pas la copie
    _appStandLeeren();
    const leer = lesen();
    expect(leer.echt).toBe(true);
    expect(leer.daten).toEqual([]);
  });
  it("contre-épreuve : Kopie forcée → la copie fictive, sans Hafenbecken 7 ni titre échu ; sortie ≠ réelle", () => {
    karte(K); melden(echt());
    const real = lesen().daten;
    karte({ ...K, [V2_ECHTE_DATEN]: "aus" });
    const w = lesen();
    expect(w.echt).toBe(false);
    expect(w.daten).not.toEqual(real);
    const s = JSON.stringify(w.daten);
    expect(s).not.toContain(ORT);
    expect(s).not.toContain(ABGELAUFEN);
  });
});

// ------------------------------------------------------------
describe("concept 6.5 · L'échéance change le sens de la couleur — sur l'échéance réelle (concept:v2_echte_daten_1217 + concept:v2_audit_reste_1219, concept:v2_liste_karte_1219)", () => {
  const K = { [V2_ECHTE_DATEN]: "an", [V2_AUDIT_RESTE]: "an", [V2_LISTE_KARTE]: "an" };
  const Karte = ({ liste }) => { const lk = useListeKarte(); return lk.an ? lk.ansicht(liste) : null; };
  const hafen = () => lesen().daten.find((x) => x.baustelle === ORT);

  it("réel : avant l'échéance lue (16.12. 06:00) pas de rouge ; après, rouge daté avec responsable ; sans responsable jamais rouge", () => {
    karte(K); melden(echt());
    const v = hafen();
    const von = v.segment.von;
    const vor = fristStandDatiert({ faelligAm: von, verantwortlich: "Disposition" }, von - 60);
    expect(vor.ton).not.toBe("gefahr");
    const nach = fristStandDatiert({ faelligAm: von, verantwortlich: "Disposition" }, von + 60);
    expect(nach).toMatchObject({ stand: "ueberfaellig", ton: "gefahr", faellig: "16.12. 06:00", text: "überfällig seit 16.12. 06:00 · zuständig: Disposition" });
    expect(fristStandDatiert({ faelligAm: von }, von + 60).ton).toBe("warnung");
    expect(entscheidung(v, { jetzt: von - 60 }).frist).toBe("noch 1 Std. bis Schichtbeginn");
    const html = r(h(Karte, { liste: einsatzListe(lesen().daten, { jetzt: von - 60 }) }));
    expect(html).toContain(`data-v2k-ort="${ORT}"`);
    expect(html).toContain(`data-verdikt="${v.id}"`);
    expect(KOPIE(html)).toBe(0);
  });
  it("source manquante : sans début de Schicht lu → « nicht gelesen » ; sans échéance → jamais rouge ; carte vide sans copie", () => {
    karte(K); melden(echt());
    const { segment, ...ohne } = hafen();
    void segment;
    expect(entscheidung(ohne, { jetzt: 29956000 }).frist).toBe("nicht gelesen");
    const f = fristStandDatiert({ verantwortlich: "Disposition" }, 29956000);
    expect(f.ton).not.toBe("gefahr");
    expect(f.text).toBe("zu prüfen: keine Frist bekannt");   // CONSTAT : le moteur 6.5 dit « keine Frist bekannt », pas « nicht gelesen »
    _appStandLeeren();
    const html = r(h(Karte, { liste: einsatzListe(lesen().daten, { jetzt: 29956000 }) }));
    expect(html).not.toContain("data-v2k-ort=");
    expect(KOPIE(html)).toBe(0);
  });
  it("contre-épreuve : Kopie forcée → autre échéance, autre texte, la Baustelle réelle absente de la carte", () => {
    karte(K); melden(echt());
    const v = hafen();
    const real = fristStandDatiert({ faelligAm: v.segment.von, verantwortlich: "Disposition" }, v.segment.von + 60).text;
    const realHtml = r(h(Karte, { liste: einsatzListe(lesen().daten, { jetzt: v.segment.von - 60 }) }));
    karte({ ...K, [V2_ECHTE_DATEN]: "aus" });
    const kopie = lesen().daten;
    expect(kopie.find((x) => x.baustelle === ORT)).toBeUndefined();
    // la copie fictive ne porte aucun début de Schicht : son échéance est la seule qu'elle a (aucune), jamais celle lue
    expect(kopie.some((x) => x.segment && x.segment.von === v.segment.von)).toBe(false);
    const k0 = kopie.find((x) => x.segment && Number.isFinite(x.segment.von)) || {};
    const kVon = k0.segment ? k0.segment.von : undefined;
    const kText = fristStandDatiert({ faelligAm: kVon, verantwortlich: "Disposition" }, v.segment.von + 60).text;
    expect(kText).not.toBe(real);
    expect(kText).not.toContain("16.12. 06:00");
    const kHtml = r(h(Karte, { liste: einsatzListe(kopie, { jetzt: v.segment.von - 60 }) }));
    expect(kHtml).not.toBe(realHtml);
    expect(kHtml).not.toContain(ORT);
  });
});
