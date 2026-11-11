// ============================================================
//  11.11.2026 · M2 — L'AUDIT EN PARCOURS GUIDÉ (interrupteur
//  `audit:parcours_gefuehrt`).
//
//  Ce que ce banc garde, dans l'ordre de la demande du propriétaire :
//   ① AUS = rien ne change (la carte vide, « aus », illisible : l'écran d'hier) ;
//   ② EIN = les six pas, chacun à sa place ;
//   ③ les preuves déjà là sont reprises, rangées avant / pendant / après ;
//   ④ les manques sont justes, par chantier et par exigence DB ;
//   ⑤ une correction se crée par les portes du registre, une seule fois ;
//   ⑥ « erledigt » sans preuve n'est pas « wirksam » ;
//   ⑦ les indicateurs de `lib/audit/kennzahlen.js` s'affichent (pas 6 et QM).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const karte = vi.hoisted(() => ({ wert: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({
  ...(await orig()),
  readFromKarte: () => { if (karte.wert === "wirft") throw new Error("Karte illisible"); return karte.wert; },
}));

import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { AUDIT_MAPPE_QK, mappeNormalisieren, auditMappeRepository as MAGASIN } from "../../../data/repositories/auditMappe.js";
import { NK_QK, nichtkonformitaetenRepository as REGISTER } from "../../../lib/audit/nichtkonformitaeten.js";
import { luecken } from "../../../lib/audit/auditMappe.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import AuditMappe from "../components/AuditMappe.jsx";
import QmUebersicht from "../components/QmUebersicht.jsx";
import {
  PARCOURS_SCHALTER, auditParcoursAn, PARCOURS_SCHRITTE, kettenFuerMappe, nachweiseNachPhase, lueckenJeAnforderung,
  anforderungenFuerGlied, korrekturZuweisen, korrekturStand, korrekturFuer, lueckeRef, wirksamkeitsNachweis,
  parcoursKennzahlen, titelVorschlag, KORREKTUR_WORT, mappeNkIds,
} from "../parcours.js";

const EIN = { [PARCOURS_SCHALTER]: "ein" };
const HEUTE = "2026-11-11";
const PROJEKTE = [
  { id: "p1", titel: "Musterstadt Hbf", kunde: "InfraGo", anrs: ["A-431"], zeitraum: { von: "2026-09-01", bis: "2026-09-30" } },
  { id: "p2", titel: "Beispieldorf", kunde: "InfraGo", anrs: ["A-118"], zeitraum: { von: "2026-09-05", bis: "2026-09-06" } },
];
const QUELLEN_LEER = { weeks: null, wochenFehlend: 0, lnState: null, durchfuehrung: null, elkontrolle: null, nks: null, qualis: null, dokumente: null };
const MAPPE = mappeNormalisieren({
  id: "AM-20261008-0001", titel: "Audit des Auftraggebers (DB) · 01.09.2026 – 07.10.2026", version: 4,
  versionen: [{ version: 1, am: "2026-10-08T08:00:00.000Z", von: "Theo Muster", geste: "angelegt" }],
  rahmen: { art: "auftraggeber", anforderungen: ["V4", "M6"] },
  auswahl: { zeitraum: { von: "2026-09-01", bis: "2026-10-07" }, kunde: "InfraGo", stichprobe: null, graine: null },
  umfang: { kunde: "InfraGo", graine: null, ausWievielen: 2 },
  baustellen: [{ aNummer: "A-118", name: "Beispieldorf" }, { aNummer: "A-431", name: "Musterstadt Hbf" }],
  hand: { "A-118": { betra: { stand: "vorhanden", von: "Theo Muster", am: "2026-10-08T09:00:00.000Z" } } },
  gleis: { "A-118": {
    sicherungsplan: { erwartet: "V10", vorhanden: "V11" },
    posten: [{ id: "p1", name: "Erwin Beispiel", funktion: "100", fortbildung: "2024-01-01", nachweisArt: "ELBA" }],
  } },
});
const REF_SP = lueckeRef(MAPPE.id, "A-431", "sicherungsplan");
const REF_FB = lueckeRef(MAPPE.id, "A-118", "fortbildung");
const nk = (id, ref, { gemeldet = false, wirksamkeit = null } = {}) => ({
  id, erfasstAm: "2026-10-01T08:00:00.000Z", erfasstVon: "Theo Muster",
  herkunft: { art: "audit", ref }, ziel: { art: "baustelle", id: ref.split(":")[1], bezeichnung: null },
  titel: "Audit-Lücke", bewertung: null, sofortmassnahme: null, ursache: null, abschluss: null,
  massnahmen: [{ id: `${id}-M01`, art: "korrektur", text: "Nachweis beschaffen", verantwortlich: "Gerda Muster", frist: "2026-10-20",
    gemeldetAm: gemeldet ? "2026-10-05T10:00:00.000Z" : null }],
  wirksamkeit,
});
const NKS = [
  nk("NK-20261001-0001", REF_SP, { gemeldet: true }),
  nk("NK-20261001-0002", REF_FB, { gemeldet: true, wirksamkeit: { wirksam: true, nachweis: "Nachkontrolle am 11.10.2026", text: "Plan liegt vor", am: "2026-10-11T09:00:00.000Z", von: "Theo Muster" } }),
];

const rendre = ({ props = {}, mappen = [MAPPE], nks = NKS } = {}) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  qc.setQueryData(AUDIT_MAPPE_QK, mappen);
  qc.setQueryData(["projekte"], PROJEKTE);
  qc.setQueryData(["audit", "mappe-quellen"], QUELLEN_LEER);
  if (nks !== undefined) qc.setQueryData(NK_QK, nks);
  return renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(AuditMappe, { drole: "qm", heute: HEUTE, ...props })));
};
const zahl = (html, anker) => { const m = new RegExp(`data-anker="${anker.replace(/\./g, "\\.")}"[^>]*>(\\d+)<`).exec(html); return m ? Number(m[1]) : null; };
const anzahl = (html, anker) => (html.match(new RegExp(`data-anker="${anker.replace(/\./g, "\\.")}"`, "g")) || []).length;

beforeEach(() => { karte.wert = {}; });
afterEach(() => { karte.wert = {}; });

describe("① l'interrupteur, et AUS ne change rien", () => {
  it("se lit sur la carte `read_from` : seul « ein » ouvre, une carte illisible reste AUS", () => {
    expect(PARCOURS_SCHALTER).toBe("audit:parcours_gefuehrt");
    expect(auditParcoursAn({})).toBe(false);
    expect(auditParcoursAn({ [PARCOURS_SCHALTER]: "an" })).toBe(false);
    expect(auditParcoursAn({ [PARCOURS_SCHALTER]: "aus" })).toBe(false);
    expect(auditParcoursAn(EIN)).toBe(true);
    karte.wert = "wirft";
    expect(auditParcoursAn()).toBe(false);
    karte.wert = EIN;
    expect(auditParcoursAn()).toBe(true);
  });

  it("AUS : l'écran d'hier, le même pour une carte vide, « aus » ou illisible, et sans un ancre du parcours", () => {
    const vide = rendre({ mappen: [MAPPE] });
    karte.wert = { [PARCOURS_SCHALTER]: "aus" };
    const aus = rendre({ mappen: [MAPPE] });
    karte.wert = "wirft";
    const kaputt = rendre({ mappen: [MAPPE] });
    expect(aus).toBe(vide);
    expect(kaputt).toBe(vide);
    for (const a of ["auditmappe.anlegen", "auditmappe.umfang", "auditmappe.kette", "auditmappe.luecken", "auditmappe.paket"])
      expect(vide, a).toContain(`data-anker="${a}"`);
    expect(vide).not.toContain("data-parcours");
    expect(vide).not.toContain('data-anker="parcours.');
    // AUS, une Mappe vide s'ouvre toujours sur le champ titre.
    const leer = rendre({ mappen: [] });
    expect(leer).toContain('placeholder="Titel"');
    expect(leer).toContain('data-anker="auditmappe.leer"');
  });

  it("EIN se voit sur la même porte (la coque n'a rien à changer)", () => {
    karte.wert = EIN;
    expect(rendre()).toContain('data-parcours="ein"');
  });

  it("AUS : la QM-Übersicht ne lit rien de plus (montée sans QueryClient, aucune carte d'indicateurs)", () => {
    const html = renderToStaticMarkup(createElement(QmUebersicht, { welt: null, profil: "qm" }));
    expect(html).not.toContain("qm.kennzahlen");
  });

  it("le magasin : une Mappe sans cadre se relit sans champ neuf, et le geste neuf a son libellé", () => {
    const alt = mappeNormalisieren({ id: "AM-1", titel: "x" });
    expect(Object.keys(alt)).not.toContain("rahmen");
    expect(Object.keys(MAPPE)).toContain("rahmen");
    expect(MAPPE.rahmen).toEqual({ art: "auftraggeber", anforderungen: ["M6", "V4"] });
    expect(AKTION_LABEL.auditmappe_rahmen).toBeTruthy();
  });
});

describe("② EIN : les six pas", () => {
  beforeEach(() => { karte.wert = EIN; });

  it("une Mappe vide ouvre l'assistant au pas 1, au lieu du champ titre ; le titre se propose", () => {
    const html = rendre({ mappen: [] });
    expect(html).toContain('data-anker="parcours.umfang"');
    expect(html).not.toContain('placeholder="Titel"');
    expect(anzahl(html, "parcours.schritt")).toBe(6);
    const vorschlag = titelVorschlag({ artWort: "Audit des Auftraggebers (DB)" });
    expect(html).toContain(`value="${vorschlag}"`);
    // Les pas 2 à 6 attendent leur Mappe.
    for (const s of PARCOURS_SCHRITTE.slice(1)) {
      const i = html.indexOf(`data-schritt="${s.code}"`);
      const tag = html.slice(html.lastIndexOf("<button", i), html.indexOf(">", i));
      expect(tag, s.code).toContain("disabled");
    }
    expect(titelVorschlag({ artWort: "Internes Audit", von: "2026-10-01", bis: "2026-10-31", kunde: "InfraGo" }))
      .toBe("Internes Audit · InfraGo · 01.10.2026 – 31.10.2026");
  });

  it("chaque pas a sa section, et une Mappe avec périmètre s'ouvre sur les preuves", () => {
    const anker = ["parcours.umfang", "parcours.baustellen", "parcours.nachweise", "parcours.luecken", "parcours.korrekturen", "parcours.pruefmappe"];
    PARCOURS_SCHRITTE.forEach((s, i) => {
      const html = rendre({ props: { anfangsSchritt: s.n } });
      expect(html, s.code).toContain(`data-anker="${anker[i]}"`);
      for (const andere of anker.filter((_, j) => j !== i)) expect(html, `${s.code} ≠ ${andere}`).not.toContain(`data-anker="${andere}"`);
      expect(html).toMatch(new RegExp(`aria-current="step"[^>]*data-schritt="${s.code}"|data-schritt="${s.code}"[^>]*aria-current="step"`));
    });
    expect(rendre()).toContain('data-anker="parcours.nachweise"');
  });

  it("pas 2 : les chantiers de la période, choisis, avec le geste de la porte classique", () => {
    const html = rendre({ props: { anfangsSchritt: 2 } });
    expect(anzahl(html, "parcours.baustelle")).toBe(2);
    expect(html.match(/aria-pressed="true"[^>]*data-anker="parcours\.baustelle"/g)).toHaveLength(2);
    expect(html).toContain('data-anker="parcours.baustellen.festlegen"');
  });

  it("un profil sans le droit de la Mappe lit les six pas et ne reçoit aucun geste", () => {
    const html = rendre({ props: { drole: "statistiker", anfangsSchritt: 5 } });
    expect(html).toContain('data-anker="auditmappe.nurlesen"');
    expect(html).not.toContain('data-anker="parcours.korrektur.zuweisen"');
    expect(html).not.toContain('data-anker="parcours.neu"');
    const drei = rendre({ props: { drole: "statistiker", anfangsSchritt: 3 } });
    expect(drei).not.toContain('data-anker="parcours.glied.setzen"');
    expect(rendre({ props: { drole: "statistiker" }, mappen: [] })).toContain('data-anker="auditmappe.leer"');
  });
});

describe("③ les preuves déjà là sont reprises", () => {
  const ketten = kettenFuerMappe({ mappe: MAPPE, baustellen: [{ aNummer: "A-118", name: "Beispieldorf" }, { aNummer: "A-431", name: "Musterstadt Hbf" }], quellen: QUELLEN_LEER, heute: HEUTE });

  it("ce que les sources mesurent est repris, la main reste la main, le reste est ouvert", () => {
    const n = nachweiseNachPhase(ketten);
    // Auftrag ×2 (projets lus), Befähigung ElBa (A-118) ; Betra à la main (A-118).
    expect(n.summe).toEqual({ gemessen: 3, hand: 1, offen: 22 });
    for (const b of n.baustellen) {
      expect(b.phasen.map((p) => p.code)).toEqual(["plan", "befund", "beleg"]);
      expect(b.phasen.map((p) => p.glieder.length)).toEqual([8, 3, 2]);
    }
  });

  it("à l'écran : les mêmes nombres, les trois phases, treize maillons par chantier", () => {
    karte.wert = EIN;
    const html = rendre({ props: { anfangsSchritt: 3 } });
    expect(zahl(html, "parcours.nachweise.gemessen")).toBe(3);
    expect(zahl(html, "parcours.nachweise.hand")).toBe(1);
    expect(zahl(html, "parcours.nachweise.offen")).toBe(22);
    expect(anzahl(html, "parcours.phase")).toBe(6);
    expect(anzahl(html, "parcours.glied")).toBe(26);
    const i = html.indexOf('data-glied="sicherungsplan"');
    expect(html.slice(i, html.indexOf("</li>", i))).toContain('data-stand="fehlt"');
  });
});

describe("④ les manques sont justes", () => {
  const ketten = kettenFuerMappe({ mappe: MAPPE, baustellen: [{ aNummer: "A-118" }, { aNummer: "A-431" }], quellen: QUELLEN_LEER, heute: HEUTE });
  const liste = luecken(ketten);

  it("par chantier : 22 manques, dont deux mesurés « fehlt »", () => {
    expect(liste).toHaveLength(22);
    expect(liste.filter((l) => l.stand === "fehlt").map((l) => `${l.aNummer}:${l.glied}`).sort()).toEqual(["A-118:fortbildung", "A-118:sicherungsplan"]);
  });

  it("par exigence : un maillon sert une exigence par ses SOURCES ; sans source, il se montre à part", () => {
    expect(anforderungenFuerGlied("abweichungen")).toEqual(expect.arrayContaining(["M6", "M7", "M12"]));
    expect(anforderungenFuerGlied("sicherungsplan")).toEqual([]);
    const ja = lueckenJeAnforderung(liste, ["V4", "M6"]);
    expect(ja.je.map((a) => a.code)).toEqual(["V4", "M6"]);
    const v4 = ja.je.find((a) => a.code === "V4").luecken.map((l) => `${l.aNummer}:${l.glied}`).sort();
    expect(v4).toEqual(["A-118:fortbildung", "A-118:unterweisung", "A-431:fortbildung", "A-431:qualifikation", "A-431:unterweisung"]);
    expect(ja.je.find((a) => a.code === "M6").luecken).toHaveLength(4);   // Kontrolle et Abweichungen, deux chantiers
    expect(ja.ohneZuordnung.map((l) => `${l.aNummer}:${l.glied}`).sort())
      .toEqual(["A-118:material", "A-118:psa", "A-118:sicherungsplan", "A-431:betra", "A-431:material", "A-431:psa", "A-431:sicherungsplan"]);
    expect(lueckenJeAnforderung(liste, []).je).toHaveLength(17);
  });

  it("à l'écran (pas 4) : 22 lignes, deux « fehlt », vingt « nicht gemessen »", () => {
    karte.wert = EIN;
    const html = rendre({ props: { anfangsSchritt: 4 } });
    expect(anzahl(html, "parcours.luecke")).toBe(22);
    expect(zahl(html, "parcours.luecken.fehlt")).toBe(2);
    expect(zahl(html, "parcours.luecken.ungemessen")).toBe(20);
  });
});

describe("⑤ ⑥ la correction se crée, et « erledigt » n'est pas « wirksam »", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    setVerlaufAkteur({ name: "Theo Muster", drole: "qm" });
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });
  const LUECKE = { aNummer: "A-431", baustelle: "Musterstadt Hbf", glied: "sicherungsplan", wort: "Sicherungsplan in der geforderten Form", stand: "fehlt" };

  it("une NK d'origine « Audit » et sa mesure, avec responsable et échéance — une seule fois", async () => {
    const r = await korrekturZuweisen({ register: REGISTER, mappe: MAPPE, luecke: LUECKE, nks: [],
      text: "Sicherungsplan V10 nachreichen", verantwortlich: "Gerda Muster", frist: "2026-11-30", ruf: "r-bank-1" });
    expect(r.refus).toBeUndefined();
    const liste = await REGISTER.liste();
    expect(liste).toHaveLength(1);
    const n = liste[0];
    expect(n.herkunft).toEqual({ art: "audit", ref: REF_SP });
    expect(n.ziel).toMatchObject({ art: "baustelle", id: "A-431" });
    expect(n.massnahmen).toHaveLength(1);
    expect(n.massnahmen[0]).toMatchObject({ art: "korrektur", text: "Sicherungsplan V10 nachreichen", verantwortlich: "Gerda Muster", frist: "2026-11-30" });
    expect(korrekturFuer(liste, REF_SP).id).toBe(n.id);
    expect(korrekturStand(n)).toMatchObject({ code: "offen" });
    // Le second départ du même geste, ou un second clic : rien de plus.
    await korrekturZuweisen({ register: REGISTER, mappe: MAPPE, luecke: LUECKE, nks: [], verantwortlich: "Gerda Muster", frist: "2026-11-30", ruf: "r-bank-1" });
    await korrekturZuweisen({ register: REGISTER, mappe: MAPPE, luecke: LUECKE, nks: await REGISTER.liste(), verantwortlich: "Gerda Muster", frist: "2026-11-30", ruf: "r-bank-2" });
    const nachher = await REGISTER.liste();
    expect(nachher).toHaveLength(1);
    expect(nachher[0].massnahmen).toHaveLength(1);
  });

  it("le registre garde sa règle : sans responsable, pas de mesure (et le manque le dit)", async () => {
    const r = await korrekturZuweisen({ register: REGISTER, mappe: MAPPE, luecke: LUECKE, nks: [], verantwortlich: "", frist: "2026-11-30", ruf: "r-bank-3" });
    expect(r.refus.code).toBe("ohne_verantwortlich");
    const n = korrekturFuer(await REGISTER.liste(), REF_SP);
    expect(korrekturStand(n).code).toBe("ohne_massnahme");
  });

  it("« erledigt » sans preuve s'affiche « erledigt, Wirksamkeit offen » ; « wirksam » demande texte + pièce ou contrôle daté", async () => {
    await korrekturZuweisen({ register: REGISTER, mappe: MAPPE, luecke: LUECKE, nks: [], verantwortlich: "Gerda Muster", frist: "2026-11-30", ruf: "r-bank-4" });
    let n = korrekturFuer(await REGISTER.liste(), REF_SP);
    await REGISTER.korrekturMelden({ id: n.id, massnahmeId: n.massnahmen[0].id });
    n = korrekturFuer(await REGISTER.liste(), REF_SP);
    expect(korrekturStand(n)).toEqual({ code: "erledigt", wort: "erledigt, Wirksamkeit offen", status: "korrektur_gemeldet" });
    expect(korrekturStand(n).code).not.toBe("wirksam");

    expect(wirksamkeitsNachweis({ art: "beleg", beleg: "Foto 12" }).refus).toBeTruthy();                    // pas de texte
    expect(wirksamkeitsNachweis({ text: "Plan geprüft" }).refus).toBeTruthy();                               // ni pièce ni contrôle
    expect(wirksamkeitsNachweis({ text: "Plan geprüft", art: "beleg" }).refus).toBeTruthy();                 // pièce vide
    expect(wirksamkeitsNachweis({ text: "Plan geprüft", art: "nachkontrolle", datum: "" }).refus).toBeTruthy();
    expect(wirksamkeitsNachweis({ text: "Plan geprüft", art: "nachkontrolle", datum: "2026-11-12", heute: HEUTE }).refus).toMatch(/Zukunft/);
    const ok = wirksamkeitsNachweis({ text: "Plan vor Ort geprüft", art: "nachkontrolle", datum: "2026-11-05", heute: HEUTE });
    expect(ok).toEqual({ nachweis: "Nachkontrolle am 05.11.2026", text: "Plan vor Ort geprüft" });
    expect(wirksamkeitsNachweis({ text: "x", art: "beleg", beleg: "DC-0042" }).nachweis).toBe("Beleg: DC-0042");

    await REGISTER.wirksamkeitPruefen({ id: n.id, wirksam: true, nachweis: ok.nachweis, text: ok.text });
    n = korrekturFuer(await REGISTER.liste(), REF_SP);
    expect(korrekturStand(n).code).toBe("wirksam");
    expect(n.wirksamkeit).toMatchObject({ wirksam: true, nachweis: "Nachkontrolle am 05.11.2026", text: "Plan vor Ort geprüft" });
    expect(n.wirksamkeit.am).toBeTruthy();
  });

  it("à l'écran (pas 5) : la correction déclarée attend sa preuve, celle prouvée se dit « wirksam » avec sa preuve", () => {
    setDemo(false);
    karte.wert = EIN;
    const html = rendre({ props: { anfangsSchritt: 5 } });
    const zeile = (ref) => { const i = html.indexOf(`data-ref="${ref}"`); return html.slice(i, html.indexOf("</li>", html.indexOf("data-anker=\"parcours.korrektur.stand\"", i))); };
    expect(html).toContain(`data-ref="${REF_SP}" data-korrektur="erledigt"`);
    expect(zeile(REF_SP)).toContain(KORREKTUR_WORT.erledigt);
    expect(html).toContain('data-anker="parcours.korrektur.wirksamkeit"');
    expect(html).toContain(`data-ref="${REF_FB}" data-korrektur="wirksam"`);
    expect(html).toContain("Nachkontrolle am 11.10.2026");
    // Les vingt autres manques reçoivent le formulaire d'attribution.
    expect(anzahl(html, "parcours.korrektur.zuweisen")).toBe(20);
  });
});

describe("⑦ les indicateurs de kennzahlen.js s'affichent", () => {
  it("le moteur reçoit le registre : efficacité mesurée, les autres sources « nicht gemessen »", () => {
    const b = parcoursKennzahlen({ nks: NKS, zeitraum: { von: "2026-09-01", bis: "2026-10-31" }, jetzt: "2026-11-11T10:00:00.000Z" });
    expect(b.art).toBe("josan-audit-kennzahlen");
    expect(b.messungen).toHaveLength(7);
    const w = b.messungen.find((m) => m.schluessel === "wirksamkeit");
    expect(w.population).toEqual({ gemessen: 1, gesamt: 2, ohneDatum: 0 });
    expect(w.mittel).toBe(10);
    const r = b.messungen.find((m) => m.schluessel === "rueckstaende");
    expect(r.population.gesamt).toBe(2);
    expect(b.messungen.find((m) => m.schluessel === "ln_annahme").nichtGemessen).toBe(true);
    // La population d'une Mappe : ses chantiers dans la période, et TOUTES ses propres corrections,
    // même saisies après la période (la préparation vient après le contrôlé).
    const tard = { ...nk("NK-20261111-0003", lueckeRef(MAPPE.id, "A-431", "betra")), erfasstAm: "2026-11-11T08:00:00.000Z" };
    const fremd = { ...nk("NK-20261111-0004", "AM-ANDERE:A-431:betra"), erfasstAm: "2026-11-11T08:00:00.000Z" };
    const ids = mappeNkIds([...NKS, tard, fremd], MAPPE);
    expect(ids).toContain("NK-20261111-0003");
    expect(ids).not.toContain("NK-20261111-0004");
    // Registre non lu : rien n'est compté comme zéro.
    expect(parcoursKennzahlen({ nks: null }).messungen.every((m) => m.nichtGemessen)).toBe(true);
  });

  it("pas 6 : les sept mesures, la valeur mesurée, et ce qu'elles ne prouvent pas", () => {
    karte.wert = EIN;
    const html = rendre({ props: { anfangsSchritt: 6 } });
    expect(anzahl(html, "audit.kennzahl")).toBe(7);
    expect(html).toContain('data-kennzahl="wirksamkeit" data-gemessen="ja"');
    expect(html).toContain('data-kennzahl="ln_annahme" data-gemessen="nein"');
    expect(html).toContain("Mittel 10 Tage");
    expect(html).toContain('data-anker="audit.kennzahlen.aussage"');
    expect(html).toContain('data-anker="parcours.pruefmappe.nachweise"');
    expect(anzahl(html, "parcours.pruefmappe.korrektur")).toBe(22);
  });

  it("QM-Übersicht EIN : la carte des indicateurs, sur le registre", () => {
    karte.wert = EIN;
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(NK_QK, NKS);
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(QmUebersicht, { welt: null, profil: "qm" })));
    expect(html).toContain('data-anker="qm.kennzahlen"');
    expect(anzahl(html, "audit.kennzahl")).toBe(7);
  });
});

describe("le magasin du cadre", () => {
  beforeEach(() => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    setVerlaufAkteur({ name: "Theo Muster", drole: "qm" });
  });
  afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

  it("le cadre naît avec la Mappe, se corrige par une version, et le même cadre reposé n'en fait pas", async () => {
    const a = await MAGASIN.anlegen({ titel: "Internes Audit · 01.10.2026 – 31.10.2026", rahmen: { art: "intern", anforderungen: ["M7", "M6", "M6"] } });
    expect(a.mappe.rahmen).toEqual({ art: "intern", anforderungen: ["M6", "M7"] });
    expect((await MAGASIN.anlegen({ titel: "y", rahmen: { art: "erfunden" } })).refus.code).toBe("unbekannte_art");
    const r = await MAGASIN.rahmenSetzen({ id: a.mappe.id, basis: 1, art: "auftraggeber", anforderungen: ["V4"] });
    expect(r.mappe.version).toBe(2);
    expect(r.mappe.rahmen).toEqual({ art: "auftraggeber", anforderungen: ["V4"] });
    const gleich = await MAGASIN.rahmenSetzen({ id: a.mappe.id, basis: 2, art: "auftraggeber", anforderungen: ["V4"] });
    expect(gleich.unveraendert).toBe(true);
    expect((await MAGASIN.rahmenSetzen({ id: a.mappe.id, basis: 1, art: "intern" })).refus.code).toBe("veraltet");
    const ohne = await MAGASIN.anlegen({ titel: "Ohne Rahmen" });
    expect(Object.keys(ohne.mappe)).not.toContain("rahmen");
  });
});
