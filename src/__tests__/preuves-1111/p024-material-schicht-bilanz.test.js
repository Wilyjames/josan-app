// BANC (vert sur la prod 145305cc56, la faute est corrigée) : « Lage & Verbrauch » d'une Schicht compte faux ce qui est encore dehors (transfert fusionné avec un retour, storno soustrait deux fois) — à verdir par la correction dans src/modules/material/bewegung.js (bewegungLesen l. 335-350, ereignisSchluessel l. 407, schichtBilanz l. 671-680)
// ============================================================
//  PARCOURS 024 · Einsatzleiter · Material › Lage & Verbrauch (11.11.2026).
//
//  Gestes réels, un seul Einsatzleiter, une seule Baustelle, un seul jour :
//   · FA Normal : sortie 10 m à un Mitarbeiter ; ↩ Rückgabe 4 m ;
//     ⇄ Transferieren 4 m vers l'autre Baustelle. Il reste 2 m dehors ici —
//     la fiche article le dit (Karlsruhe 2).
//   · Erdungsgarnitur : sortie 2, « ✕ Ganze Position stornieren », puis
//     nouvelle sortie 1. Il reste 1 pièce dehors — la fiche le dit.
//
//  P024-06 — « Lage & Verbrauch » de cette Schicht écrit « Noch draußen 6 »
//  pour FA Normal : le retour de 4 et la jambe « départ » du transfert de 4
//  (deux mouvements, deux ids, deux gestes) ont la même empreinte (type,
//  article, Schicht, quantité, acteur) et `bewegungenEntdoppeln` les fusionne
//  en « 2 Scans / 1 Ereignis ». Le bilan de Schicht est aussi ce que lisent la
//  Checkliste et le Leistungsnachweis (bewegung.js, en-tête de schichtBilanz).
//  P024-07 — la même table écrit « Noch draußen 0 » pour Erdungsgarnitur : la
//  sortie stornierte est écartée (`storniert`), MAIS son retour de
//  compensation (`quelle: "storno"`, `stornoVon`) est compté en « Zurück » —
//  la sortie annulée est retirée deux fois.
//
//  Attendu : la colonne « Noch draußen » de la Schicht dit 2 et 1, comme la
//  fiche article et la QR-Verfolgung.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { bankStarten, materialTab, materialOeffnen, tippen, feldNachLabel } from "./welt-bank.js";

let bank, page;

async function lagerSetzen(name, n) {
  await materialTab(page, "Lager & Bestand");
  await page.locator("tr", { hasText: name }).first().getByText("✎").click();
  await (await feldNachLabel(page, "Gesamtbestand")).fill(String(n));
  await page.getByRole("button", { name: "Speichern" }).first().click();
  await page.waitForTimeout(1200);
}

async function planen(name, menge) {
  await materialTab(page, "Planung & Ausgabe");
  await page.getByText("+ Material").filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  const mats = page.locator("input[placeholder=Material]");
  const i = (await mats.count()) - 1;
  await mats.nth(i).fill(name); await mats.nth(i).press("Tab");
  const mg = page.locator("input[placeholder='Mg.']").nth(i);
  await tippen(mg, menge); await mg.press("Tab");
  await page.waitForTimeout(1500);
}

async function ausgeben(name, menge) {
  await materialTab(page, "QR-Verfolgung & Verlauf");
  if (!(await page.getByText("— Empfänger (Pflicht) —").filter({ visible: true }).count())
    && !(await page.locator("tr").filter({ has: page.getByRole("button", { name: /Ausgeben/ }) }).filter({ visible: true }).count())) {
    await page.locator("div", { has: page.locator("text=Karlsruhe Gbf") }).getByText("↗ Ausgabe", { exact: true }).filter({ visible: true }).last().click();
    await page.waitForTimeout(800);
  }
  const wahl = page.getByText("— Empfänger (Pflicht) —").filter({ visible: true });
  if (await wahl.count()) { await wahl.first().click(); await page.locator("[role=option]").filter({ hasText: /^✓ / }).first().click(); }
  const z = page.locator("tr", { hasText: name }).filter({ visible: true }).filter({ has: page.getByRole("button", { name: /Ausgeben/ }) }).first();
  await tippen(z.locator("input").first(), menge);
  await z.getByRole("button", { name: /Ausgeben/ }).click();
  await page.waitForTimeout(2500);
}

beforeAll(async () => {
  bank = await bankStarten();
  page = await bank.neueSeite({ width: 1366, height: 768 });
  await bank.login(page, "einsatzleiter");
  await materialOeffnen(page);
  await lagerSetzen("FA Normal", 100);
  await lagerSetzen("Erdungsgarnitur", 10);
  await planen("FA Normal", "10");
  await planen("Erdungsgarnitur", "2");
  // FA Normal : 10 dehors, 4 rendus, 4 transférés → 2 dehors à Karlsruhe.
  await ausgeben("FA Normal", "10");
  await materialTab(page, "QR-Verfolgung & Verlauf");
  await page.getByRole("button", { name: "↩ Rückgabe" }).filter({ visible: true }).first().click();
  await page.waitForTimeout(1000);
  const rz = page.locator("tr", { hasText: "FA Normal" }).filter({ visible: true }).filter({ has: page.getByRole("button", { name: /Zurück/ }) }).first();
  await tippen(rz.locator("input[aria-label^='ok']"), "4");
  await rz.getByRole("button", { name: /Zurück/ }).click();
  await page.waitForTimeout(2500);
  await materialTab(page, "QR-Verfolgung & Verlauf");
  await page.getByText("⇄ Transferieren").filter({ visible: true }).first().click();
  await page.waitForTimeout(800);
  await page.locator("label", { hasText: "Ziel-Baustelle" }).filter({ visible: true }).first().locator("input").fill("BÜ Wiesloch");
  await tippen(page.locator("label", { hasText: /^Menge/ }).filter({ visible: true }).filter({ has: page.locator("input.w-menge") }).first().locator("input"), "4");
  // 13.12 (rouge-t4, PORTE-2) : audit-fix d630e07714 a remplacé le <select> « Empfänger » par <JosanWahl> (aucun <select> à l'écran) ;
  // même geste qu'avant (« la 1re personne proposée ») et que ausgeben() plus haut : ouvrir la liste maison, choisir la 1re option active non vide.
  await page.getByText("— Empfänger (Pflicht) —").filter({ visible: true }).last().click();
  await page.locator("[role=option]:not([disabled])").filter({ hasNotText: "—" }).first().click();
  await page.locator("label", { hasText: "Grund (Pflicht)" }).filter({ visible: true }).first().locator("input, textarea").first().fill("Bedarf auf der anderen Baustelle");
  await page.getByRole("button", { name: "Transferieren", exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(2500);
  // Erdungsgarnitur : sortie 2, storno de la position, sortie 1 → 1 dehors.
  await ausgeben("Erdungsgarnitur", "2");
  await materialTab(page, "QR-Verfolgung & Verlauf");
  const pos = page.locator("div", { has: page.getByText("✕ Ganze Position stornieren") }).filter({ hasText: "Erdungsgarnitur" }).last();
  await pos.getByText("✕ Ganze Position stornieren").first().click();
  await page.waitForTimeout(800);
  const m = page.locator(".modal-bg").last();
  await m.locator("input, textarea").nth(0).fill("Baustelle verschoben");
  await m.locator("input, textarea").nth(1).fill("STORNIEREN");
  await m.getByRole("button", { name: "Stornieren", exact: true }).click();
  await page.waitForTimeout(2000);
  await ausgeben("Erdungsgarnitur", "1");
}, 400000);

afterAll(async () => { if (bank) await bank.schliessen(); });

/** « Noch draußen » d'un article dans la table de la Schicht d'aujourd'hui (Karlsruhe, 11.11.26). */
async function nochDraussen(artikelId) {
  await materialTab(page, "Lage & Verbrauch");
  await page.getByText(/— Schicht —|Karlsruhe Gbf · |BÜ Wiesloch · /).filter({ visible: true }).first().click();
  await page.locator("[role=option]").filter({ hasText: /Karlsruhe Gbf · .*11\.11\.26/ }).first().click();
  await page.waitForTimeout(1200);
  const zellen = await page.locator(`[data-anker="mlv-zeile-a:${artikelId}"] td`).allInnerTexts();
  return { zellen, offen: Number(String(zellen[7] || "").split("\n")[0].replace(/[^\d,]/g, "").replace(",", ".")) };
}

describe("P024 · Lage & Verbrauch : ce qui est encore dehors sur la Schicht", () => {
  it("P024-06 · FA Normal : 10 sortis − 4 rendus − 4 transférés = 2 dehors (le transfert n'est pas un double scan du retour)", async () => {
    const r = await nochDraussen("std-fa-normal");
    expect(r.offen, "Noch draußen (Zellen : " + r.zellen.join(" | ").replace(/\n/g, " ") + ")").toBe(2);
  }, 120000);

  it("P024-07 · Erdungsgarnitur : 2 sortis puis stornés, 1 sorti = 1 dehors (le storno n'est pas retiré deux fois)", async () => {
    const r = await nochDraussen("std-erdungsgarnitur");
    expect(r.offen, "Noch draußen (Zellen : " + r.zellen.join(" | ").replace(/\n/g, " ") + ")").toBe(1);
  }, 120000);
});
