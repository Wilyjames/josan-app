// S5-LAGE · 23.12.2026 — chez qui ne voit pas l'Abweichung dans son registre : le nombre oui, le titre non. Données inventées.
import { afterEach, describe, expect, it } from "vitest";
import { nkSichtbarFuer } from "../../../lib/audit/nichtkonformitaeten.js";
import { ansichtenVon, DROLE_LABEL } from "../../../lib/roles.js";
import { faelleDesProfils } from "../../planspiel1215/host/plan1222/stunde/anschluss.js";
import { listenJeProfil } from "../../planspielFassung/direkt/profile/publikum.js";
import { gemeinsamOffen } from "../../zwillingRegler/conceptReste/EinZustand.jsx";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { renderToStaticMarkup } from "react-dom/server";
import { ZnGrosseKarte, ZnGruppen, ZnListe } from "../../zwillingNeu/kern/Karten.jsx";
import { siehtAbweichungen } from "../abweichungTitel.js";
import { zustandLesen } from "../laden.js";
import { zustandMischen, zustandSetzen, zustandStand } from "../zustand.js";

const daten = { text: "Absperrung unvollständig", ursache: "Zaun fehlt bei Piet Entwurf", baustelle: "Baustelle Geheim", person: "Piet Entwurf", objekte: ["Zaun"], ziel: "abweichungen" };
const FAKTEN = [
  { id: "kompass:nk_bewertung_offen:n1", quelle: "kompass", regel: "nk_bewertung_offen", schwere: "orange", titel: "Neue Abweichung: Absperrung unvollständig", daten },
  { id: "kompass:nk_wirksamkeit_offen:n2", quelle: "kompass", regel: "nk_wirksamkeit_offen", schwere: "orange", titel: "Absperrung unvollständig", daten },
  { id: "vorwarnung:9", quelle: "ereignis", regel: "frist_droht", schwere: "orange", titel: "Frist morgen: Absperrung unvollständig", daten: { ...daten, quelle_fakt: "kompass:nk_frist_ueberschritten:n3", quelle_regel: "nk_frist_ueberschritten" } },
  { id: "kompass:ln_fehlt:1", quelle: "kompass", regel: "ln_fehlt", schwere: "orange", titel: "Leistungsnachweis fehlt", daten: { text: "Leistungsnachweis fehlt", baustelle: "Baustelle Offen" } },
];
const VERRAT = /Absperrung|Zaun|Piet|Geheim/, stand = (p) => ({ fakten: FAKTEN, ich: [p], gelesenAm: "2030-01-09T07:00:00Z" });
const ALLE = Object.keys(DROLE_LABEL).filter((p) => p !== "mitarbeiter"), OHNE = ALLE.filter((p) => !siehtAbweichungen(p)), MIT = ALLE.filter(siehtAbweichungen);
afterEach(() => zustandSetzen(null));

describe("Abweichung: das Register entscheidet, wer den Titel liest", () => {
  it("dieselbe Regel wie das Register, für jedes Profil", () => {
    for (const p of ALLE) expect([p, siehtAbweichungen(p)]).toEqual([p, nkSichtbarFuer([{ id: "n1", erfasstVon: "Ida Fantasius" }], { drole: p }).length === 1]);
    expect(OHNE).toEqual(expect.arrayContaining(["lohn", "statistiker", "fahrgemeinschaft", "unterkunft"])); expect(MIT).toEqual(expect.arrayContaining(["qm", "chefin", "teamleiter", "einsatzleiter"]));
  });
  it("Lage und Planspiel: gleich viele Fälle, kein Titel, kein Ort, keine Person ; andere Fälle unverändert", () => {
    for (const p of OHNE) {
      const f = faelleDesProfils(p, stand(p), { speicher: null }).faelle, l = wasLiegtBei({ profil: p, jetzt: Date.parse("2030-01-09T08:00:00+01:00"), teile: { FILES: { [p]: { faelle: f } } } });
      expect([p, f.length, l.zahlen.offen]).toEqual([p, 4, 4]); expect(JSON.stringify([f, l])).not.toMatch(VERRAT); expect(JSON.stringify(f)).toContain("Baustelle Offen");
      expect(JSON.stringify(zustandMischen(p, [], new Set(ansichtenVon(p)), stand(p)))).not.toMatch(VERRAT);
    }
    for (const p of MIT) expect(JSON.stringify(faelleDesProfils(p, stand(p), { speicher: null }).faelle)).toMatch(VERRAT);
  });
  it("„Mein digitaler Zwilling“ liest die Datei selbst: schon beim Lesen ohne Titel", async () => {
    const lesen = (ich) => zustandLesen({ an: () => true, rpc: async () => ({ fakten: FAKTEN, ich, gelesen_am: null }) });
    for (const p of OHNE) { const s = await lesen([p]); expect(s.fakten.map((f) => f.id)).toEqual(FAKTEN.map((f) => f.id)); expect(JSON.stringify([s, zustandStand(), gemeinsamOffen(zustandStand())])).not.toMatch(VERRAT); }
    expect(JSON.stringify(await lesen(["qm"]))).toMatch(VERRAT); expect((await lesen(["qm"])).fakten).toBe(FAKTEN);
    // ein Konto mit zwei Profilen: als QM lesen, als Statistiker nicht
    const s = await lesen(["qm", "statistiker"]); expect(JSON.stringify(faelleDesProfils("statistiker", s, { speicher: null }).faelle)).not.toMatch(VERRAT);
  });
  it("ohne Register: kein Knopf ins Leere, die Zeile sagt, wer entscheidet ; mit Register: der Knopf wie bisher", () => {
    for (const p of ALLE) {
      const l = wasLiegtBei({ profil: p, jetzt: Date.parse("2030-01-09T08:00:00+01:00"), teile: { FILES: { [p]: { faelle: faelleDesProfils(p, stand(p), { speicher: null }).faelle } } } });
      const nk = l.eintraege.filter((e) => /nk_/.test(`${e.regel}${e.vor || ""}`)), html = renderToStaticMarkup(<><ZnListe eintraege={nk} oeffnen={() => {}} />{nk.map((e) => <ZnGrosseKarte key={e.id} eintrag={e} tun={() => {}} />)}<ZnGruppen gruppen={l.gruppen.filter((g) => /^nk_/.test(g.regel))} oeffnen={() => {}} /></>);
      expect([p, nk.length]).toEqual([p, 3]);
      if (OHNE.includes(p)) { expect(nk.map((e) => e.entscheidet)).toEqual(nk.map(() => DROLE_LABEL.qm)); expect(html).toContain(`Das entscheidet: ${DROLE_LABEL.qm}`); expect(html).not.toMatch(/Bewerten|Abweichung öffnen|Zur Lage/); expect(nk.every((e) => e.ziel.view === "lage")).toBe(true); }
      else { expect(nk.every((e) => !e.entscheidet)).toBe(true); expect(html).not.toContain("Das entscheidet:"); }
      expect(l.eintraege.filter((e) => e.regel === "ln_fehlt").every((e) => !e.entscheidet)).toBe(true);
    }
  });
  it("Seite: auch die Geschäftsführung sieht die Liste eines anderen Profils so wie dieses Profil", () => {
    const { je } = listenJeProfil({ profile: ["lohn", "qm"], ich: ["chefin", "master"], eigen: FAKTEN, buero: [], katalog: {}, inhaberVon: () => ["lohn", "qm"], geschuetzt: [] });
    const t = (p) => JSON.stringify(faelleDesProfils(p, { fakten: je[p], ich: [p], gelesenAm: null }, { speicher: null }).faelle); expect(t("lohn")).not.toMatch(VERRAT); expect(t("qm")).toMatch(VERRAT);
  });
});
