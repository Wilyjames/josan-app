// P079 (corrigée par rev-unterkunft ; était ROUGE VOULU) : P079-04 et P079-05 — Unterkunft › Baustellen & Adressen (et Verträge & Zahlungen), profil QM.
//  P079-04 : le formulaire « + Neue Zuordnung » et son bouton « Anlegen » sont offerts au QM (lecture seule) ; on remplit,
//            on clique, puis seulement le refus « Rolle „Qualitätsmanagement“ darf im Bereich „Unterkunft“ nicht
//            schreiben » — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:325
//            et :353 (la carte entière derrière `darfIchSchreiben`, comme les ⏹/⟲ de la même table).
//  P079-05 : les dates de Zuordnung et de bail s'affichent en ISO (« 2026-11-02 », « 2026-10-12 – 2027-04-10 ») au lieu
//            de TT.MM.JJJJ (AUD-D12-012) — à verdir par UnterkunftZuordnungen.jsx:247, :307, :308 et
//            UnterkunftVertraege.jsx:266 (`datumDe(...)`, déjà exporté par ../logic.js).
// Mesuré au navigateur (parcours 079, compte p-rolle-qm@bank.test, bureau 1366×768 et téléphone 390×844).
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../lib/storage.js";
import UnterkunftZuordnungen from "../../modules/unterkunft/components/UnterkunftZuordnungen.jsx";
import UnterkunftVertraege from "../../modules/unterkunft/components/UnterkunftVertraege.jsx";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

const HAUS = { id: "uk-bank", name: "Haus Bank", status: "Aktiv", plaetze: 3, belegungen: [], kostenMonat: 700,
  vertragsBeginn: "2026-10-12", vertragsEnde: "2027-04-10", eigentuemer: "Bank Eigentümer" };
const ZUORD = { id: "uz-bank", unterkunftId: "uk-bank", baustelle: "BÜ Bank", von: "2026-11-02", bis: "2026-11-22",
  geplant: 2, tatsaechlich: 0 };
const zuord = (drole) => renderToStaticMarkup(createElement(UnterkunftZuordnungen, {
  unterkuenfte: [HAUS], zuordnungen: [ZUORD], baustellen: ["BÜ Bank"], toast: () => {}, akteur: "banc", drole }));
const sichtbar = (html) => html.replace(/<[^>]+>/g, " ");

describe("P079-04 · Neue Zuordnung : pas de formulaire d'écriture pour un profil en lecture seule", () => {
  it("QM : ni « Neue Zuordnung » ni « Anlegen »", () => {
    const html = zuord("qm");
    expect(html).not.toContain('data-anker="unterkunft-zuordnung-anlegen"');
    expect(sichtbar(html)).not.toContain("Neue Zuordnung");
  });
  it("témoin (vert avant et après) : le profil Unterkunft garde son formulaire", () => {
    expect(zuord("unterkunft")).toContain('data-anker="unterkunft-zuordnung-anlegen"');
  });
});

describe("P079-05 · les dates se lisent TT.MM.JJJJ", () => {
  it("Zuordnung : 02.11.2026 / 22.11.2026, jamais l'ISO", () => {
    const t = sichtbar(zuord("qm"));
    expect(t).not.toMatch(/2026-11-02|2026-11-22/);
    expect(t).toContain("02.11.2026");
  });
  it("Verträge (bail déduit des Hausdaten) : 12.10.2026 – 10.04.2027, jamais l'ISO", () => {
    const t = sichtbar(renderToStaticMarkup(createElement(UnterkunftVertraege, {
      unterkuenfte: [HAUS], vertraege: [], zahlungen: [], regeln: {}, toast: () => {}, akteur: "banc", drole: "qm" })));
    expect(t).toContain("aus Hausdaten");
    expect(t).not.toMatch(/2026-10-12|2027-04-10/);
    expect(t).toContain("12.10.2026");
  });
});
