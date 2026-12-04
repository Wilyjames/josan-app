// ============================================================
//  M10-C4 (grand chantier 04.12.2026, équipe C « Offenbach », lot tracker-lose) — LES DÉFAUTS TROUVÉS, un banc ROUGE par
//  défaut (titre « DÉFAUT Dn — … »). Ces bancs sont ROUGES VOULUS sur la prod ecb654f141 : ils disent le besoin, la
//  correction appartient à C5 (ou au poste nommé dans /home/user/rapports/C/DEFAUTS.md). Un banc qui passe au vert = le
//  défaut est corrigé ; s'il passe au vert par une autre porte que celle imaginée ici, adapter le banc, pas l'exigence.
//  + des CONSTATS (verts) : ce qui marche dans le même scénario, pour que le rouge ne soit pas un faux rouge.
//  Harnais : celui de offenbach-tracker-1204-ecrans.test.jsx (vrai backendFlag, les deux clés AN comme en prod le 04.12,
//  faux temps 15.03.2027). Le défaut D5 (dépôt) est dans offenbach-tracker-1204-defauts-kreis.test.js.
//  Sources : docs/NACHTRAG-TRACKER-SPEC.md, bus travail/M3/NACHTRAG-MODELL-1203.md §7 (D3, D4, D10), travail/M3/
//  OFFENBACH-LN-MAIL-1203.md (LN libéré, numéro <Lettre>-<AAAA>-<NNNN>). DONNÉES INVENTÉES. Aucun code applicatif touché.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import LvLosePanel from "../components/LvLosePanel.jsx";
import { NACHTRAG_MODELL_SCHALTER, modellStand, ntAntragZuNachtrag } from "../nachtragModell.js";
import { lvCockpitStand } from "../lvCockpit.js";
import { lvAlarmeTracker } from "../alarmZentrale.js";
import { lnFeldPatch } from "../trackerDaten.js";
import { lnMengenAusEingabe } from "../eingabe.js";
import { ntAntrag, ntAntragEingang } from "../ntAntrag.js";
import { ntAntragDokument } from "../export.js";
import { bueroProjekt, bueroProjektMitLn, LN, LOS_ID, HEUTE, leereDaten } from "./fixtures/offenbach-tracker-1204.js";

const PROD = { [NACHTRAG_MODELL_SCHALTER]: "an", "projekte:nachtrag_tracker": "an" };
const rendre = (projekt, props = {}, d = leereDaten()) => {
  queryClient.setQueryData(["projekte", "lv-rechnungen"], d);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag {...props} /></QueryClientProvider>);
};
const modell = (extra = {}) => bueroProjektMitLn({ nachtragModell: true, ...extra });
const glocken = (projekte) => lvAlarmeTracker(projekte, { ...leereDaten(), trackerAn: true, heute: HEUTE }).meldungen.map((m) => m.id);
const summe = (html) => (/data-testid="lv-projekt-summe">(.*?)<\/div>/.exec(html) || [])[1]?.replace(/<[^>]+>/g, "");

beforeEach(() => { queryClient.clear(); _readFromFuerBank(PROD); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("D1 — un LN libéré n'arrive pas dans le Los", () => {
  // Le LN freigegeben d'un projet Büro, tel que le module LN le garde (state:dokumente) : rattaché au projet par
  // rec.lnProjekt (OF-1/OF-2), numéroté X-2027-0004, ses lignes en heures par Tätigkeit. AUCUN code hors
  // src/modules/projekte n'écrit los.abrufe (grep) : seule la saisie « Leistungsnachweis erfassen » ou l'import Excel
  // le font. La forme du pont (automatique à la Freigabe ou geste du bureau, table Tätigkeit → OZ) est à décider
  // (C5 / M11 / M13 / propriétaire) : ce banc dit le BESOIN et suivra la porte choisie.
  const lnFreigegeben = { id: "dok-erfunden-1", art: "lnw", status: "freigegeben", lnProjekt: "erfunden-e990000010", lnNummer: "X-2027-0004",
    datum: "2027-03-08", zeilen: [{ taetigkeit: "C", stunden: 8 }, { taetigkeit: "A", stunden: 8 }, { taetigkeit: "A", stunden: 8 }] };
  it("DÉFAUT D1 — le LN X-2027-0004 libéré du projet n'apparaît pas dans la saisie LN du Los (pas de pont LN → LV & Lose)", () => {
    const s = modellStand(modell(), { ...leereDaten(), dokumente: [lnFreigegeben] }, { heute: HEUTE });
    expect(JSON.stringify(s.lose[0].ln)).toContain("X-2027-0004");
  });
  it("constat : les LN SAISIS À LA MAIN dans le Los arrivent bien (4 lignes, les 3 avec facture comptées)", () => {
    const s = modellStand(modell(), leereDaten(), { heute: HEUTE });
    for (const nr of ["X-2026-0001", "X-2027-0001", "X-2027-0002", "X-2027-0003"]) expect(JSON.stringify(s.lose[0].ln)).toContain(nr);
  });
});

describe("D2 — la tuile « LV & Nachträge » du Cockpit GF ne suit pas le Tracker / le modèle", () => {
  it("DÉFAUT D2 — lvCockpitStand compte 0 position en alarme et 100 % de reste là où le modèle en montre 4 et 49,8 %", () => {
    const c = lvCockpitStand({ projekte: [modell()], ...leereDaten() });
    expect(c.alarmPositionen).toBe(4);
    expect(c.knappster.restQuote).toBeCloseTo(0.498, 3);
  });
  it("constat : le modèle, sur les mêmes données, voit 4 positions en alarme", () => {
    expect(modellStand(modell(), leereDaten(), { heute: HEUTE }).lose[0].kpi.posAlarm).toBe(4);
  });
});

describe("D2b — l'en-tête « Alle Lose » de l'écran d'hier contredit son propre Cockpit", () => {
  it("DÉFAUT D2b — case AUS, Tracker AN : « Alle Lose » dit 0,00 € payés et Rest 108.983,50 € au lieu de Rest 54.270,60 €", () => {
    const html = rendre(bueroProjektMitLn(), { reiterStart: "cockpit" });
    expect(summe(html)).toContain("Rest 54.270,60 €");
  });
  it("constat : le Cockpit du même écran dit bien Rest 54.270,60 €", () => {
    const html = rendre(bueroProjektMitLn(), { reiterStart: "cockpit" });
    expect(html).toContain("54.270,60 €");
  });
});

describe("D3 — les cloches LV (LvWaechter → lvAlarmeTracker, calcul T51) ne suivent pas le modèle", () => {
  // Un LN payé qui consomme la moitié de 01.01.0010 (500 h × 31 € = 15 500,00 €) : aucune position en alarme.
  const halb = { ln: "X-2027-0010", datum: "2027-02-01", rechnungNr: "RE-E-010", rechnungBrutto: 18445, bezahltAm: "2027-02-20", mengen: { "01.01.0010": 500 } };
  it("DÉFAUT D3a — budget commandé bas (16.000 €, une information sous le modèle, D3) : la cloche sonne « Alarm — Nachtrag beantragen · Budget-Rest 3,1 % »", () => {
    const ohne = bueroProjekt("010", { nachtragModell: true }); ohne.lose[0].abrufe = [halb];
    const p = bueroProjekt("010", { nachtragModell: true }); p.lose[0].abrufe = [halb]; p.lose[0].budgetNetto = 16000;
    const k = modellStand(p, leereDaten(), { heute: HEUTE }).lose[0].kpi;
    expect([k.posAlarm, k.status]).toEqual([0, "OK"]);                 // le modèle : rien en alarme, budget OK (85,8 %)
    expect(glocken([ohne]).every((id) => id.includes(":prognose:"))).toBe(true);   // sans budget saisi : « Prognose » seulement
    expect(glocken([p])).toEqual(glocken([ohne]));                     // l'information « Budget DB » ne doit rien changer aux cloches
  });
  it("DÉFAUT D3b — LN-Nr. saisi deux fois : le modèle compte la 1re ligne (01.01.0050 épuisée), la cloche se tait", () => {
    const zwei = LN.zwei(); const doppel = { ...LN.zwei(), rechnungNr: "RE-E-099", rechnungBrutto: 1, bezahltAm: undefined };
    const p = bueroProjekt("010", { nachtragModell: true }); p.lose[0].abrufe = [zwei, doppel];
    expect(modellStand(p, leereDaten(), { heute: HEUTE }).lose[0].kpi.posAlarm).toBeGreaterThan(0);   // le modèle : alarme
    expect(glocken([p]).some((id) => id.includes(":jetzt"))).toBe(true);
  });
  it("constat : dans le scénario de base, les cloches sonnent « jetzt-erschoepft » pour la GF et le PM", () => {
    const id = `lv-alarm:erfunden-e990000010:${LOS_ID}:jetzt-erschoepft`;
    expect(glocken([modell()])).toEqual([`${id}:projektmanager`, `${id}:chefin`]);
  });
});

describe("D4 — le PDF du NT-Antrag ne porte pas le numéro NT-<Los>-NNN du modèle", () => {
  it("DÉFAUT D4 — le PDF imprime « Nachtrag-Nr. N-001 » (numéro de l'app) au lieu de « NT-010-001 » (écran et registre, D10)", () => {
    const p = modell(); const los = p.lose[0]; const s = modellStand(p, leereDaten(), { heute: HEUTE });
    const eingaben = { "03.01.0030": "80" };
    const a0 = ntAntrag({ projekt: p, los, ...ntAntragEingang(los, s.lose[0], s.param), eingaben, heute: HEUTE });
    const neu = ntAntragZuNachtrag({ projektId: p.id, los, rang: 0, antrag: a0, nachtraege: [] });
    expect(neu.ntNr).toBe("NT-010-001");
    const gespeichert = { ...neu, id: "nt-e-1", nr: "N-001", status: "eingereicht" };   // ce que nachtragErfassen rend (n° de l'app)
    const a = ntAntrag({ projekt: p, los, ...ntAntragEingang(los, s.lose[0], s.param), eingaben, nachtrag: gespeichert, heute: HEUTE });
    const doc = ntAntragDokument({ projekt: p, antrag: a });
    const meta = Object.fromEntries((doc.meta || []).map(([k, v]) => [k, v]));
    expect(meta["Nachtrag-Nr."]).toBe("NT-010-001");
  });
});

describe("D6 — la saisie LN du Los", () => {
  it("DÉFAUT D6a — une ligne LN enregistrée ne se corrige pas : lnFeldPatch refuse les Mengen (« Unbekanntes LN-Feld: mengen »)", () => {
    expect(() => lnFeldPatch(LOS_ID, 0, "mengen", { "01.01.0010": 190 })).not.toThrow();
  });
  it("DÉFAUT D6b — une quantité négative passe à la saisie (« -180 ») ; la spec exige décimal ≥ 0", () => {
    expect(lnMengenAusEingabe({ "01.01.0010": "-180" }).ungueltig).toEqual(["01.01.0010"]);
  });
  it("constat : un texte est bien refusé et nommé", () => {
    expect(lnMengenAusEingabe({ "01.01.0010": "abc" }).ungueltig).toEqual(["01.01.0010"]);
  });
});
