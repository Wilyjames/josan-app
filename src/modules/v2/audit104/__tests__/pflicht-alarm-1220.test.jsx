// ============================================================
//  fix:v2_mz_pflicht_alarm_1220 (compte 3, 20.12.2026) — concept §10.4 l.789 : « Une alerte obligatoire urgente conserve sa
//  priorité indépendamment de cette limite d'affichage » (au plus trois actions dans « Heute zuerst »).
//  ① AUS (clé absente = la référence, calculée ICI dans le même processus ; « aus », « AN », true, "", « ein », carte illisible) :
//     mitPflichtAlarm rend l'objet reçu (identité, toBe) ; le rendu (bloc d'hier ET bloc SUITE, par l'enveloppe mitAudit104)
//     identique à l'octet, même quand les alertes portent pflicht + frist ; enveloppe éteinte → l'élément d'hier (toBe).
//  ② AN : une alerte obligatoire dont l'échéance est passée ou aujourd'hui passe dans la tête, même devant 3 éléments et plus ;
//     elle ne disparaît jamais à cause de la limite ; une obligatoire non urgente reste comptée (« Weitere »).
//  ③ AN, données absentes : la forme réelle de la lecture serveur (typ, funktion_id, funktion : ni pflicht ni frist) →
//     « Pflicht-Alarme: nicht gelesen (Pflicht) », aucune alerte devinée ; obligatoire sans frist → « nicht gelesen (Frist) ».
//  ④ Écran : aucun code technique (typ), dates TT.MM.JJJJ, aucune lecture appelée au rendu (aucune écriture possible : module pur).
//  Données INVENTÉES pour le banc (aucune n'est posée dans src). Seul, --maxWorkers=1, TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { V2_AUDIT_104 } from "../schalter.js";
import { V2_MZ_PFLICHT_ALARM, v2MzPflichtAlarmAn, mitPflichtAlarm, pflichtAlarme, pflichtEinordnen } from "../pflichtAlarm.js";
import { V2_AUDIT_104_SUITE } from "../suite.js";
import { V2_ECRAN_MZ } from "../../ansicht/mz/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../../ansicht/mz/modell.js";
import { ersterSchirm, PRIO_MAX } from "../erster.js";
import { HeuteZuerstBlock, mitAudit104 } from "../HeuteZuerst.jsx";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });
const HEUTE = "2026-12-14";
const MZ = mzModell({ profile: ["einsatzleiter"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: HEUTE });
// 5 étapes en retard (toutes « dringend ») + 2 ordres : plus de 3 éléments « importants » avant toute alerte
const VIELE = {
  heute: HEUTE,
  schritte: Array.from({ length: 5 }, (_, i) => ({ aufgabe_id: `s${i}`, titel: `Schritt ${i}`, funktion: "Einsatzleitung", frist: "2026-12-10" })),
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-12" }, { id: "a2", titel: "Liste", funktion: "Einsatzleitung", frist: "2026-12-20" }],
};
const SIG_ECHT = [{ typ: "tank_leer_x", funktion_id: "f-tank", funktion: "Tank" }];   // forme réelle de la lecture : ni pflicht ni frist
const SIG_VOLL = [
  { typ: "pflicht_heute_x", funktion_id: "f-tank", funktion: "Tank", pflicht: true, frist: "2026-12-14" },
  { typ: "pflicht_spaet_x", funktion_id: "f-tank", funktion: "Tank", pflicht: true, frist: "2026-12-30" },
  { typ: "kann_x", funktion_id: "f-tank", funktion: "Tank", pflicht: false, frist: "2026-12-01" },
];
const mit = (sig) => ({ ...VIELE, signale: sig });
const Schirm = (p) => h("p", { id: "alt", "data-ich": p.ich ? p.ich.drole : "" }, "hier");
const GEMEINSAM = { liste: () => Array.from({ length: 7 }, (_, i) => ({ id: i })) };
const rendu = (start, lesen = null) => {
  akteurLeserSetzen(() => null);
  const useVerdikte = (fn) => ({ daten: fn(), echt: false, grund: null });
  return r(h(mitAudit104(Schirm, { gemeinsamQuelle: GEMEINSAM, useVerdikte, ...(lesen ? { lesen } : {}) }), { ich: { drole: "einsatzleiter" }, start }));
};
const sichtbar = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");
const an = (d) => { karte({ [V2_MZ_PFLICHT_ALARM]: "an" }); return mitPflichtAlarm(ersterSchirm({ mz: MZ, daten: d, heute: HEUTE, gemeinsam: 7 }), d, HEUTE); };
const AUS_WERTE = [undefined, "aus", "AN", true, "", "ein", "WURF"];
const BASIS = { [V2_ECRAN_MZ]: "an", [V2_AUDIT_104]: "an" };
const setzen = (w, extra = {}) => {
  if (w === "WURF") { schalterLeserSetzen(() => { throw new Error("carte illisible"); }); return; }
  karte({ ...BASIS, ...extra, ...(w === undefined ? {} : { [V2_MZ_PFLICHT_ALARM]: w }) });
};

describe("① clé AUS = l'écran d'hier, à l'octet (référence = clé absente, même processus)", () => {
  it("la clé lit « an » seulement", () => {
    for (const w of AUS_WERTE) { setzen(w); expect(v2MzPflichtAlarmAn(), String(w)).toBe(false); }
    karte({ [V2_MZ_PFLICHT_ALARM]: "an" }); expect(v2MzPflichtAlarmAn()).toBe(true);
  });
  it("mitPflichtAlarm AUS : l'objet reçu lui-même (toBe), les alertes ne sont pas lues", () => {
    for (const w of AUS_WERTE) {
      setzen(w);
      for (const d of [VIELE, mit(SIG_ECHT), mit(SIG_VOLL), { fehler: "nicht gelesen" }, null]) {
        const ref = ersterSchirm({ mz: MZ, daten: d, heute: HEUTE, gemeinsam: 7 });
        const json = JSON.stringify(ref);
        expect(mitPflichtAlarm(ref, d, HEUTE), String(w)).toBe(ref);
        expect(JSON.stringify(ref)).toBe(json);   // rien n'est modifié en place
      }
    }
  });
  it("rendu par l'enveloppe (bloc d'hier ET bloc SUITE) : chaque valeur AUS = clé absente, à l'octet", () => {
    for (const suite of [false, true]) {
      for (const d of [VIELE, mit(SIG_ECHT), mit(SIG_VOLL), { fehler: "nicht gelesen" }]) {
        setzen(undefined, suite ? { [V2_AUDIT_104_SUITE]: "an" } : {});
        const ref = rendu(d);
        expect(ref).toContain('data-v2hz="prio"');
        expect(ref).not.toContain("Pflicht");
        for (const w of AUS_WERTE.slice(1)) {
          if (w === "WURF") continue;   // carte illisible : toute la carte AUS (traité ci-dessous)
          setzen(w, suite ? { [V2_AUDIT_104_SUITE]: "an" } : {});
          expect(rendu(d), JSON.stringify([suite, w])).toBe(ref);
        }
      }
    }
  });
  it("HeuteZuerstBlock seul, schirm calculé AUS : à l'octet", () => {
    setzen(undefined);
    const z = { text: "Kein Tagesziel für dich gesetzt", ziele: [] };
    const ref = r(h(HeuteZuerstBlock, { rolle: ["Einsatzleitung"], vertretung: [], ziel: z, schirm: ersterSchirm({ mz: MZ, daten: VIELE, heute: HEUTE, gemeinsam: 7 }) }));
    const aus = r(h(HeuteZuerstBlock, { rolle: ["Einsatzleitung"], vertretung: [], ziel: z, schirm: mitPflichtAlarm(ersterSchirm({ mz: MZ, daten: mit(SIG_VOLL), heute: HEUTE, gemeinsam: 7 }), mit(SIG_VOLL), HEUTE) }));
    expect(aus).toBe(ref);
  });
  it("enveloppe éteinte (carte illisible, ou concept 10.4 AUS avec la clé AN) → l'élément d'hier, même type (identité)", () => {
    const W = mitAudit104(Schirm, {});
    const props = { ich: { drole: "einsatzleiter" }, start: mit(SIG_VOLL) };
    setzen("WURF");
    expect(W(props).type).toBe(Schirm);
    expect(W(props).props).toEqual(props);
    karte({ [V2_ECRAN_MZ]: "an", [V2_MZ_PFLICHT_ALARM]: "an" });
    expect(W(props).type).toBe(Schirm);
    expect(r(h(W, props))).toBe(r(h(Schirm, props)));
  });
});

describe("② clé AN : l'alerte obligatoire urgente garde sa priorité malgré la limite de 3", () => {
  it("devant 7 éléments (5 étapes en retard) : l'alerte du jour est en tête, jamais coupée", () => {
    const s = an(mit(SIG_VOLL));
    expect(PRIO_MAX).toBe(3);
    const ohne = an(VIELE);
    expect(ohne.prioritaer.filter((a) => a.dringend).length).toBeGreaterThan(PRIO_MAX);   // déjà plus de 3 « importants »
    expect(s.prioritaer[0].key).toBe("alarm:pflicht_heute_x");
    expect(s.prioritaer[0]).toMatchObject({ art: "alarm", pflicht: true, pflichtDringend: true, dringend: true, fristText: "Frist 14.12.2026" });
    expect(s.prioritaer.length).toBe(ohne.prioritaer.length + 1);
    // l'obligatoire non urgente (30.12.) n'est PAS forcée en tête, mais reste comptée : rien ne disparaît
    expect(s.prioritaer.some((a) => a.key === "alarm:pflicht_spaet_x")).toBe(false);
    expect(s.eigene).toBe(ohne.eigene + 2);
    expect(s.prioritaer.length + s.weitere).toBe(s.eigene);
    // l'alerte non obligatoire n'entre pas dans la liste (elle reste dans « Meine Signale »)
    expect(s.prioritaer.concat().some((a) => a.key === "alarm:kann_x")).toBe(false);
    expect(s.pflichtText).toBe("Pflicht-Alarme: 2");
    expect(s.pflichtGelesen).toBe(true);
  });
  it("tête courte (2 éléments non urgents) : une obligatoire non urgente plus tôt entre dans les 3 ; invariants", () => {
    const d = { heute: HEUTE, schritte: [{ aufgabe_id: "s1", titel: "A", funktion: "X", frist: "2026-12-20" }], auftraege: [], signale: [{ typ: "p", funktion: "Tank", pflicht: true, frist: "2026-12-16" }] };
    const s = pflichtEinordnen(ersterSchirm({ mz: null, daten: d, heute: HEUTE, gemeinsam: 0 }), pflichtAlarme(d, HEUTE));
    expect(s.prioritaer.map((a) => a.key)).toEqual(["alarm:p", "schritt:s1"]);
    expect(s.weitere).toBe(0);
    expect(s.eigene).toBe(2);
    expect(s.satz).toBe("2 eigene Schritte heute offen");
    expect(s.gebraucht).toBe("mein-zwilling.signale");
  });
  it("aucune tâche, une obligatoire urgente : la phrase et le bouton suivent la règle de erster.js", () => {
    const d = { heute: HEUTE, schritte: [], auftraege: [], signale: [{ typ: "p", funktion: "Tank", pflicht: true, frist: "2026-12-14" }] };
    const s = pflichtEinordnen(ersterSchirm({ mz: null, daten: d, heute: HEUTE, gemeinsam: 0 }), pflichtAlarme(d, HEUTE));
    expect(s).toMatchObject({ eigene: 1, weitere: 0, satz: "1 eigener Schritt heute offen", aktion: "Meine Aufgaben öffnen", gebraucht: "mein-zwilling.signale" });
  });
  it("échéance passée : « überfällig », en tête ; échéance demain : pas urgente", () => {
    const s = an(mit([{ typ: "p1", funktion: "Tank", pflicht: true, frist: "2026-12-11" }, { typ: "p2", funktion: "Tank", pflicht: true, frist: "2026-12-15" }]));
    expect(s.prioritaer[0]).toMatchObject({ key: "alarm:p1", ueberfaellig: true, pflichtDringend: true });
    expect(s.prioritaer.some((a) => a.key === "alarm:p2")).toBe(false);
  });
  it("les deux blocs (d'hier et SUITE) : l'alerte est rendue en 1er point, « dringend · Pflicht-Alarm »", () => {
    for (const suite of [false, true]) {
      karte({ ...BASIS, [V2_MZ_PFLICHT_ALARM]: "an", ...(suite ? { [V2_AUDIT_104_SUITE]: "an" } : {}) });
      const html = rendu(mit(SIG_VOLL));
      expect(html).toContain('data-art="alarm"');
      const t = sichtbar(html);
      expect(t).toMatch(/dringend ·\s+Pflicht-Alarm/);
      expect(t).toContain("Frist 14.12.2026");
      expect(t).toContain("Pflicht-Alarme: 2");
      const erstes = html.slice(html.indexOf('data-v2hz="prio"'));
      expect(erstes.indexOf('data-art="alarm"')).toBeLessThan(erstes.indexOf("<li", erstes.indexOf("<li") + 1));   // 1er point de la liste
    }
  });
});

describe("③ clé AN, données absentes : « nicht gelesen », rien de deviné", () => {
  it("forme réelle de la lecture serveur (ni pflicht ni frist) → nicht gelesen (Pflicht), aucune alerte dans la liste", () => {
    const s = an(mit(SIG_ECHT));
    expect(s.pflichtText).toBe("Pflicht-Alarme: nicht gelesen (Pflicht)");
    expect(s.pflichtGelesen).toBe(false);
    expect(s.prioritaer.some((a) => a.art === "alarm")).toBe(false);
    const ohne = an(VIELE);
    expect(s.prioritaer).toEqual(ohne.prioritaer);   // la tête est celle d'hier : rien n'est inventé
  });
  it("obligatoire sans frist → nicht gelesen (Frist) ; elle est listée, pas urgente, « Frist: nicht gelesen »", () => {
    const p = pflichtAlarme({ signale: [{ typ: "p", funktion: "Tank", pflicht: true }] }, HEUTE);
    expect(p.text).toBe("Pflicht-Alarme: nicht gelesen (Frist)");
    expect(p.alarme[0]).toMatchObject({ dringend: false, pflichtDringend: false, fristText: "Frist: nicht gelesen" });
  });
  it("signale absents, lecture tombée, réponse nulle → nicht gelesen ; liste lue et vide → keine", () => {
    for (const d of [VIELE, { fehler: "x" }, null, { signale: "nein" }]) expect(pflichtAlarme(d, HEUTE).text).toBe("Pflicht-Alarme: nicht gelesen");
    expect(pflichtAlarme({ signale: [] }, HEUTE).text).toBe("Pflicht-Alarme: keine");
    expect(pflichtAlarme({ signale: [{ typ: "k", pflicht: false }] }, HEUTE).text).toBe("Pflicht-Alarme: keine");
  });
  it("rendu : la ligne « nicht gelesen » est écrite à l'écran", () => {
    karte({ ...BASIS, [V2_MZ_PFLICHT_ALARM]: "an" });
    expect(sichtbar(rendu(mit(SIG_ECHT)))).toContain("Pflicht-Alarme: nicht gelesen (Pflicht)");
    expect(sichtbar(rendu(VIELE))).toContain("Pflicht-Alarme: nicht gelesen");
  });
});

describe("④ écran et pureté", () => {
  it("aucun code technique (typ, funktion_id) à l'écran ; aucune date sans année pour l'alerte", () => {
    karte({ ...BASIS, [V2_MZ_PFLICHT_ALARM]: "an" });
    const t = sichtbar(rendu(mit(SIG_VOLL)));
    for (const code of ["pflicht_heute_x", "pflicht_spaet_x", "kann_x", "f-tank", "alarm:"]) expect(t).not.toContain(code);
    expect(t).not.toMatch(/Frist 14\.12\.(?!2026)/);
  });
  it("le rendu n'appelle aucune lecture (start donné) — aucune écriture n'existe dans ces modules", () => {
    karte({ ...BASIS, [V2_MZ_PFLICHT_ALARM]: "an" });
    let rufe = 0;
    rendu(mit(SIG_VOLL), () => { rufe += 1; return null; });
    expect(rufe).toBe(0);
  });
});
