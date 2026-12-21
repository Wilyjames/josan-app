// Z1 · Konzept Zeile 7 (13.12.2026) — banc de la matrice écran × douze capacités (verhalten/faehigkeiten.js).
// Chaque ✓ est prouvé : le fichier source existe, la bande rend vraiment ce geste pour cette vue (champs de modulKarte et
// source de la bande), un comportement est `codiert: true` et monté (ses fichiers importent zwillingRegler/), un hôte
// d'aperçu d'impact est prouvé dans App.jsx ; le document engendré est à jour.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { MODUL_KARTE } from "../etape5/modulKarte.js";
import { bandStand } from "../etape5/gesten.js";
import { VERHALTEN, VERHALTEN_JE_VIEW } from "../verhalten/register.js";
import {
  FAEHIGKEITEN, FAEHIGKEIT_IDS, VERHALTEN_FAEHIGKEITEN, ZUSATZ_JE_VIEW, IMPAKT_JE_VIEW, QUELLE,
  faehigkeitenJeAnsicht, faehigkeitenSummen, verhaltenDerAnsicht,
} from "../verhalten/faehigkeiten.js";
import { text as docText, ZIEL } from "../../../../scripts/zwilling/faehigkeiten-liste.mjs";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const gibt = (f) => fs.existsSync(path.join(process.cwd(), f));
const M = faehigkeitenJeAnsicht();

/** Une preuve d'hôte : `enthaelt` dans le fichier (entre `nach` et le premier `bis` qui suit, si donnés). */
function beweisGilt(b) {
  const t = lies(b.datei);
  if (!b.nach) return t.includes(b.enthaelt);
  const a = t.indexOf(b.nach);
  if (a < 0) return false;
  const e = b.bis ? t.indexOf(b.bis, a + b.nach.length) : -1;
  return t.slice(a, e < 0 ? t.length : e).includes(b.enthaelt);
}

describe("① die zwölf Fähigkeiten und alle Schirme", () => {
  it("zwölf Fähigkeiten, deutsch benannt, in der Reihenfolge des Konzepts", () => {
    expect(FAEHIGKEITEN.map((f) => f.name)).toEqual(["Sehen", "Verstehen", "Ablauf prüfen", "Vorhersagen", "Auffälliges erkennen", "Empfehlen", "Simulieren", "Optimieren", "Handeln", "Nachvollziehen", "Lernen", "Antworten & Üben"]);
    expect(FAEHIGKEITEN.map((f) => f.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
  it("jede Ansicht von MODUL_KARTE ist da, mit allen zwölf Fähigkeiten — und keine andere", () => {
    expect(Object.keys(M).sort()).toEqual(Object.keys(MODUL_KARTE).sort());
    for (const [v, z] of Object.entries(M)) expect(Object.keys(z).sort(), v).toEqual([...FAEHIGKEIT_IDS].sort());
  });
  it("jedes Feld hat die verlangte Form", () => {
    for (const [v, z] of Object.entries(M)) for (const f of FAEHIGKEIT_IDS) {
      const e = z[f];
      if (e.da) {
        expect(e.da, `${v}/${f}`).toBe(true);
        expect(typeof e.quelle).toBe("string");
        expect(e.wie.length, `${v}/${f}`).toBeGreaterThan(5);
        expect(e.belege.length).toBeGreaterThan(0);
        expect(e.quelle).toBe(e.belege[0].quelle);
      } else {
        expect(e.da).toBe(false);
        if (e.halb) { expect(f, `${v}/${f} : seul « antworten » peut être à moitié (Z1 13.12)`).toBe("antworten"); expect(e.grund).toBe("halb"); continue; }
        expect(e.grund, `${v}/${f}`).toMatch(/^(geplant$|nicht anwendbar: )/);
      }
    }
  });
});

describe("② jedes ✓ ist belegt", () => {
  it("die Quelle jedes Belegs existiert", () => {
    for (const [v, z] of Object.entries(M)) for (const f of FAEHIGKEIT_IDS) {
      if (!z[f].da) continue;
      for (const b of z[f].belege) expect(gibt(b.quelle), `${v}/${f} → ${b.quelle}`).toBe(true);
    }
  });
  it("Verhalten-Belege: codiert:true, für diese Ansicht gemeldet, montiert mit Import aus zwillingRegler/, und so etikettiert", () => {
    let n = 0;
    for (const [v, z] of Object.entries(M)) for (const f of FAEHIGKEIT_IDS) {
      if (!z[f].da) continue;
      for (const b of z[f].belege.filter((x) => x.art === "verhalten")) {
        n++;
        const vh = VERHALTEN[b.id];
        expect(vh && vh.codiert, `${v}/${f} → ${b.id}`).toBe(true);
        expect(b.quelle).toBe(vh.datei);
        const gemeldet = (VERHALTEN_JE_VIEW[v] || []).includes(b.id) || ((ZUSATZ_JE_VIEW[v] && ZUSATZ_JE_VIEW[v].ids) || []).includes(b.id);
        expect(gemeldet, `${v} → ${b.id}`).toBe(true);
        expect(vh.montiert.length).toBeGreaterThan(0);
        for (const datei of vh.montiert) expect(lies(datei), `${b.id} → ${datei}`).toContain("zwillingRegler/");
        expect(VERHALTEN_FAEHIGKEITEN[b.id].f).toContain(f);
      }
    }
    expect(n).toBeGreaterThan(40);
  });
  it("jedes Verhalten einer Ansicht ist etikettiert und begründet; kein Etikett ohne gültige Fähigkeit", () => {
    for (const v of Object.keys(MODUL_KARTE)) for (const id of verhaltenDerAnsicht(v)) {
      const t = VERHALTEN_FAEHIGKEITEN[id];
      expect(t, `${v} → ${id} ohne Etikett`).toBeTruthy();
      expect(t.warum.length).toBeGreaterThan(10);
    }
    for (const [id, t] of Object.entries(VERHALTEN_FAEHIGKEITEN)) {
      expect(VERHALTEN[id] && VERHALTEN[id].codiert, id).toBe(true);
      for (const f of t.f) expect(FAEHIGKEIT_IDS, `${id} → ${f}`).toContain(f);
    }
  });
  it("Verhalten mit codiert:false zählen nie", () => {
    for (const v of Object.keys(MODUL_KARTE)) for (const id of verhaltenDerAnsicht(v)) expect(VERHALTEN[id].codiert).toBe(true);
    for (const z of Object.values(M)) for (const f of FAEHIGKEIT_IDS) if (z[f].da) for (const b of z[f].belege) expect(["plan_wirkung_vor_speichern", "speicher_rueckgaengig", "dokumentation_leitfaeden"]).not.toContain(b.id);
  });
  it("ZUSATZ: das Verhalten ist im genannten Board montiert und das Board steht auf dieser Ansicht (Beweis im Host)", () => {
    for (const [v, z] of Object.entries(ZUSATZ_JE_VIEW)) {
      expect(MODUL_KARTE[v], v).toBeTruthy();
      for (const b of z.beweis) expect(beweisGilt(b), `${v} : ${b.enthaelt}`).toBe(true);
      for (const id of z.ids) expect(VERHALTEN[id].montiert, id).toContain("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx");
    }
  });
});

describe("③ die Bande: nur was sie für diese Ansicht wirklich rendert", () => {
  const band = lies(QUELLE.band);
  it("die Bande rendert Stand, „Zuerst“, „Warum?“, „Was wäre wenn?“ und „Verbunden“ (nie auf Lohnschirmen)", () => {
    expect(band).toContain('data-geste="beste-aktion"');
    expect(band).toContain('data-geste="was-waere-wenn"');
    expect(band).toContain('data-geste="warum"');
    expect(band).toContain("const objekt = lohn ? null : fadenObjekt(e, s.faden);");
    expect(band).toContain("<VerbundenKnopf objekt={objekt}");
    expect(lies(QUELLE.gesten)).toContain("export function warumKette(");
  });
  it("Sehen, Verstehen, Empfehlen genau auf den Schirmen mit Bande; bandStand liefert für jede einen Stand", () => {
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      const s = bandStand({ profil: "gf", view: v, faelle: [], ansichten: m.simulator ? [m.simulator.view] : [], verhaltenAn: true });
      expect(!!s, v).toBe(!m.ohneBand);
      for (const f of ["sehen", "verstehen", "empfehlen"]) expect(M[v][f].da, `${v}/${f}`).toBe(!m.ohneBand);
    }
  });
  it("Simulieren aus der Bande nur mit simulator — und bandStand gibt ihn heraus", () => {
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      const e = M[v].simulieren;
      const sim = e.da ? e.belege.filter((b) => b.art === "simulator") : [];
      expect(sim.length, v).toBe(!m.ohneBand && m.simulator ? 1 : 0);
      if (sim.length && m.simulator.view !== v) {
        const s = bandStand({ profil: "gf", view: v, faelle: [], ansichten: [m.simulator.view] });
        expect(s.simulator, v).toEqual(m.simulator);
      }
    }
  });
  it("Nachvollziehen aus der Bande nur mit faden und nie auf Lohnschirmen", () => {
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      const e = M[v].nachvollziehen;
      const fd = e.da ? e.belege.filter((b) => b.art === "faden") : [];
      expect(fd.length, v).toBe(!m.ohneBand && m.schutz !== "lohn" && (m.faden || []).length ? 1 : 0);
    }
  });
  it("Lohnschirme: nur Bande (Sehen, Verstehen, Empfehlen), kein Faden, kein Simulator, kein Verhalten außer band", () => {
    const lohn = Object.keys(MODUL_KARTE).filter((v) => MODUL_KARTE[v].schutz === "lohn");
    expect(lohn.length).toBe(4);
    for (const v of lohn) {
      expect(FAEHIGKEIT_IDS.filter((f) => M[v][f].da).sort(), v).toEqual(["empfehlen", "sehen", "verstehen"]);
      expect(M[v].sehen.wie).toContain("nur der Fortschritt");
    }
  });
  it("Schirme ohne Bande: keine Fähigkeit beansprucht", () => {
    const ohne = Object.keys(MODUL_KARTE).filter((v) => MODUL_KARTE[v].ohneBand);
    expect(ohne.length).toBeGreaterThan(0);
    for (const v of ohne) for (const f of FAEHIGKEIT_IDS) {
      expect(M[v][f].da, `${v}/${f}`).toBe(false);
      expect(M[v][f].grund).toMatch(/^nicht anwendbar: /);
    }
  });
});

describe("④ Wirkungsvorschau, Lernen, Handeln, Antworten", () => {
  it("die Wirkungsvorschau steht auf genau den genannten Ansichten (Beweis im Host)", () => {
    for (const [v, i] of Object.entries(IMPAKT_JE_VIEW)) {
      expect(MODUL_KARTE[v] && !MODUL_KARTE[v].ohneBand, v).toBe(true);
      for (const b of i.beweis) expect(beweisGilt(b), `${v} : ${b.enthaelt}`).toBe(true);
      expect(lies(i.datei)).toContain(`<ImpaktVorschau geste="${i.geste}"`);
      expect(M[v].simulieren.belege.some((b) => b.art === "impakt" && b.quelle === i.datei), v).toBe(true);
    }
    const impaktSchirme = Object.keys(M).filter((v) => M[v].simulieren.da && M[v].simulieren.belege.some((b) => b.art === "impakt"));
    expect(impaktSchirme.sort()).toEqual(Object.keys(IMPAKT_JE_VIEW).sort());
  });
  it("Lernen nur dort, wo die Wirkungsvorschau die Lektion der Erfahrung zeigt", () => {
    const iv = lies(QUELLE.impakt);
    expect(iv).toContain("useErfahrungLageQuellen");
    expect(iv).toContain('tt("Aus der Erfahrung")');
    for (const [v, z] of Object.entries(M)) expect(z.lernen.da, v).toBe(!!IMPAKT_JE_VIEW[v]);
  });
  // Tour 3 (13.12, accord Z1) : une action de bande reliée (ln_unterschrift_fehlt, prouvée par band-handeln-1213 ⑧) → Handeln
  // n'est plus « nirgends » : exactement l'écran ln. Partout ailleurs, geplant comme hier.
  it("Handeln: nur ln (die eine verbundene Aktion); Antworten & Üben nirgends voll — sonst geplant, mit Hinweis", () => {
    for (const [v, z] of Object.entries(M)) {
      expect(z.handeln.da, v).toBe(v === "ln");
      expect(z.antworten.da, v).toBe(false);
      if (v === "ln") expect(z.handeln.belege.some((x) => x.art === "handeln" && /Unterschrift/.test(x.wie))).toBe(true);
      if (!MODUL_KARTE[v].ohneBand && v !== "ln") { expect(z.handeln.grund).toBe("geplant"); expect(z.handeln.hinweis).toContain("Autonomiestufe"); }
      if (!MODUL_KARTE[v].ohneBand) expect(z.antworten.hinweis).toContain("Frage an Josan");
    }
  });
  it("Ablauf, Vorhersagen, Auffälliges, Optimieren nur aus Verhalten", () => {
    for (const z of Object.values(M)) for (const f of ["ablauf", "vorhersagen", "auffaellig", "optimieren"]) if (z[f].da) for (const b of z[f].belege) expect(b.art).toBe("verhalten");
  });
});

describe("⑤ Summen und Dokument", () => {
  it("die Summen stimmen mit der Matrix", () => {
    const s = faehigkeitenSummen(M);
    expect(s.ansichten).toBe(Object.values(MODUL_KARTE).filter((m) => !m.ohneBand).length);
    for (const f of FAEHIGKEIT_IDS) expect(s.jeFaehigkeit[f]).toBe(Object.values(M).filter((z) => z[f].da).length);
    expect(s.gesamt).toBe(Object.values(s.jeAnsicht).reduce((a, b) => a + b, 0));
  });
  it(`${"docs/zwilling/FAEHIGKEITEN-1213.md"} ist aktuell (node scripts/zwilling/faehigkeiten-liste.mjs)`, () => {
    expect(lies(ZIEL)).toBe(docText());
  });
});

describe("⑧ 12 Antworten & Üben : à moitié (décision Z1 13.12), jamais ✓", () => {
  const matrix = faehigkeitenJeAnsicht();
  it("chaque écran à bande porte ½ (halb), aucun ✓ ; les vues sans bande ne portent rien", () => {
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      const a = matrix[v].antworten;
      expect(a.da, v).toBe(false);
      expect(!!a.halb, v).toBe(!m.ohneBand);
    }
  });
  it("la preuve de « répondre » : AssistentFrage dans le JosanTiroir de la coque, pour les profils avec Assistent ; « Üben » dit geplant", () => {
    const a = matrix.plan.antworten;
    expect(a.quelle).toBe("src/modules/smart/components/JosanTiroir.jsx");
    expect(fs.existsSync(path.join(process.cwd(), a.quelle))).toBe(true);
    expect(lies(a.quelle)).toContain('data-anker="josan-tiroir-frage"');
    const app = lies("src/legacy/App.jsx");
    const i = app.indexOf("<JosanTiroir offen={josanTiroir}");
    expect(i).toBeGreaterThan(0);
    expect(app.slice(Math.max(0, i - 1200), i)).toContain('allow.includes("assistent")');
    expect(app.slice(i, i + 2000)).toContain("<AssistentFrage ");
    expect(a.wie).toMatch(/Üben auf einer Kopie: geplant/);
    expect(faehigkeitenSummen().jeFaehigkeit.antworten).toBe(0);
  });
});
