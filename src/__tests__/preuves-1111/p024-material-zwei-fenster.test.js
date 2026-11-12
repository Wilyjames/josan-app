// BANC (vert sur la prod 145305cc56, la faute est corrigée) : deux fenêtres sur le même article du Lager — la seconde écrase en silence le Gesamtbestand que la première vient d'enregistrer — à verdir par la correction dans src/modules/material/repository.js (inventarSpeichern, l. 805) et src/legacy/App.jsx (l. 15898, le ✎ qui ouvre le formulaire)
// ============================================================
//  PARCOURS 024 · Einsatzleiter · Material › Lager & Bestand (11.11.2026).
//
//  P024-05 — LE FORMULAIRE D'ARTICLE REMET CE QU'IL A VU EN OUVRANT.
//  Deux fenêtres (deux postes, ou le téléphone et le bureau) ouvrent ✎ sur
//  « Erdungsgarnitur » (Bestand 10, Mindest 2). A enregistre Gesamtbestand 12.
//  B, ouvert avant, ne change QUE le Mindestbestand (4) et enregistre :
//  « ✓ Artikel gespeichert ». En base : Bestand 10, Mindest 4. Le 12 de A a
//  disparu, sans un mot, et A voit encore 12 à l'écran.
//
//  Cause : `inventarSpeichern` relit bien l'état frais (`sGet`), puis pose
//  `{ ...alt, ...felder }` où `felder` porte TOUS les champs du formulaire —
//  y compris ceux que B n'a pas touchés, gelés à l'ouverture (App.jsx l. 15898
//  `setInvForm({...a, ...})`). La porte de version (PATCH version=eq.N) ne
//  voit rien : la valeur écrite est bâtie sur la lecture fraîche.
//
//  Attendu : le Bestand reste 12 (B n'écrit que ce qu'il a changé), OU B est
//  refusé en le disant (« inzwischen geändert … bitte neu öffnen »). Jamais 10
//  avec « gespeichert ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { bankStarten, materialStand, materialTab, materialOeffnen, feldNachLabel } from "./welt-bank.js";

let bank, a, b;

async function bearbeiten(page) {
  await materialTab(page, "Lager & Bestand");
  await page.locator("tr", { hasText: "Erdungsgarnitur" }).first().getByText("✎").click();
  await page.waitForTimeout(500);
}

beforeAll(async () => {
  bank = await bankStarten();
  a = await bank.neueSeite();
  await bank.login(a, "einsatzleiter");
  await materialOeffnen(a);
  // Mise en place : Bestand 10, Mindest 2.
  await bearbeiten(a);
  await (await feldNachLabel(a, "Gesamtbestand")).fill("10");
  await (await feldNachLabel(a, "Mindestbestand")).fill("2");
  await a.getByRole("button", { name: "Speichern" }).first().click();
  await a.waitForTimeout(1500);
  b = await bank.neueSeite();
  await bank.login(b, "einsatzleiter");
  await materialOeffnen(b);
}, 300000);

afterAll(async () => { if (bank) await bank.schliessen(); });

describe("P024-05 · deux fenêtres, un article", () => {
  it("le Gesamtbestand enregistré par A survit à l'enregistrement du Mindestbestand par B", async () => {
    await bearbeiten(a);
    await bearbeiten(b);   // B ouvre le formulaire AVANT que A n'enregistre
    await (await feldNachLabel(a, "Gesamtbestand")).fill("12");
    await a.getByRole("button", { name: "Speichern" }).first().click();
    await a.waitForTimeout(1500);
    const nachA = (await materialStand(bank.db)).inventar.find((x) => x.id === "std-erdungsgarnitur");
    expect(Number(nachA.bestand), "A a bien enregistré 12").toBe(12);

    await (await feldNachLabel(b, "Mindestbestand")).fill("4");
    await b.getByRole("button", { name: "Speichern" }).first().click();
    await b.waitForTimeout(2000);
    const toasts = await b.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert]")].map((e) => e.innerText).join(" | "));
    const ende = (await materialStand(bank.db)).inventar.find((x) => x.id === "std-erdungsgarnitur");
    const behalten = Number(ende.bestand) === 12;
    const refusiert = Number(ende.mindest) === 2 && /geändert|neu öffnen|neu laden/i.test(toasts);
    expect(behalten || refusiert, `Bestand ${ende.bestand} / Mindest ${ende.mindest} — Meldung bei B : « ${toasts.slice(0, 200)} »`).toBe(true);
  }, 120000);
});
