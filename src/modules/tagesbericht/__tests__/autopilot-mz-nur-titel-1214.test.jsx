// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « Mein digitaler Zwilling » : les étapes paie/geld en TITRE SEUL (client).
//   ① réponse d'hier (pas de `schritte_nur_titel`, ou liste vide) : le rendu d'hier À L'OCTET, dans chaque habit de l'écran
//   ② réponse sous zwilling:autopilot_1214 : la carte « Schritte, die eine Person entscheidet » — titre, Ablauf, n° ;
//      aucun bouton, aucune Frist, aucun id ; Lohn / Geld nommés
//   ③ la carte seule : charte (pas de px sauf 1px, pas de #000, pas de <select>, pas d'input date/time)
//  Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinZwilling from "../components/MeinZwilling.jsx";
import AutopilotNurTitel, { NUR_TITEL_TEXT } from "../components/AutopilotNurTitel.jsx";

const DATEN = {
  heute: "2026-12-09",
  funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }],
  schritte: [{ kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
    name: "Fuhrpark-Check", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-11",
    naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung" } }],
  schritte_gelesen: true,
  auftraege: [],
  signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }, { typ: "banc_qm_signal", funktion_id: "qq", funktion: "Qualität", profil: "qm", aus_schlange: true }],
  vertretung: { ich_vertrete: [], mich_vertreten: [] },
};

afterEach(() => { schalterLeserSetzen(null); });
const BASIS = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an" };
const HABITS = [["d'hier", {}], ["premium", { "ui:mein_zwilling_premium_1205": "an" }],
  ["premium + profil", { "ui:mein_zwilling_premium_1205": "an", "zwilling:mein_profil_schritte_1208": "an" }],
  ["fokus", { "zwilling:mein_fokus_1208": "an" }], ["premium partout", { "zwilling:premium_ueberall_1213": "an" }]];
const TITEL = [
  { schluessel: "0123456789abcdef", name: "Lohnlauf", nr: 1, anzahl: 1, titel: "Lohn prüfen", klasse: "paie" },
  { schluessel: "fedcba9876543210", name: "Fuhrpark-Check", nr: 2, anzahl: 3, titel: "Kosten freigeben", klasse: "geld" },
];
const html = (k, start) => { schalterLeserSetzen(() => ({ ...BASIS, ...k })); return renderToStaticMarkup(<MeinZwilling start={start} heute="2026-12-09" ich={{ kontoId: "k", name: "", drole: "fuhrpark" }} />); };

describe("AUTO-1214 · Mein Zwilling, étapes paie/geld en titre seul", () => {
  for (const [n, k] of HABITS) {
    it(`① ${n} : sans schritte_nur_titel (ou vide) = le rendu d'hier`, () => {
      const hier = html(k, DATEN);
      expect(html(k, { ...DATEN, schritte_nur_titel: [] })).toBe(hier);
      expect(hier).not.toContain(NUR_TITEL_TEXT.titel);
    });
    it(`② ${n} : la carte en titre seul, sans geste`, () => {
      const h = html(k, { ...DATEN, schritte_nur_titel: TITEL, autopilot: true });
      expect(h).toContain(NUR_TITEL_TEXT.titel);
      const karte = h.slice(h.indexOf('data-anker="mein-zwilling.nur-titel"'));
      const ende = karte.indexOf("</section>");
      const k1 = karte.slice(0, ende);
      expect(k1).toContain("Lohn prüfen");
      expect(k1).toContain("Kosten freigeben");
      expect(k1).toContain("Lohnlauf · Schritt 1 von 1");
      expect(k1).not.toMatch(/<button|0123456789abcdef|Frist/);
      expect(k1).toMatch(/data-klasse="lohn"/);
      expect(k1).toMatch(/data-klasse="geld"/);
    });
  }
  it("③ la carte : charte de la maison", () => {
    const h = renderToStaticMarkup(<AutopilotNurTitel schritte={TITEL} />);
    expect(renderToStaticMarkup(<AutopilotNurTitel schritte={[]} />)).toBe("");
    expect(h).not.toMatch(/<select|type="date"|type="time"/);
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/AutopilotNurTitel.jsx"), "utf8");
    expect(src).not.toMatch(/#000\b|[02-9]px|\d{2,}px/);
  });
});
