// ROUGE VOULU : hors ligne, « Speichern » d'une location tourne 15 s puis affiche « journal KV fermé à ce compte (S1) » (français, interne), alors que la location part au retour du réseau — à verdir par la correction dans
// src/lib/verlauf.js (kvLauf l. 437-443 et verlaufGemerkt l. 1284-1294).
// ============================================================
//  PARCOURS 084 (11.11.2026) · P084-05 — LE JOURNAL QUI FAIT ÉCHOUER LE GESTE.
//  Mesuré au navigateur (profil Material / Lager, 1366 × 768) : réseau coupé,
//  « + Mietmaterial erfassen », champs valides, « Speichern ». Le bouton reste
//  « Wird gespeichert … » ~15 s, puis toast « journal KV fermé à ce compte
//  (S1) » ; la feuille reste ouverte. Réseau rendu : la location ARRIVE au
//  serveur (la file l'envoie), mais l'écran ne la montre pas (feuille ouverte,
//  0 carte, aucun message, 8 s après). L'écriture du magasin a réussi (file) ;
//  c'est `logEreignis`, attendu par la porte (repository.js mieteSpeichern),
//  qui rejette : le KV du journal est fermé à ce compte (S1), le repli vers la
//  table échoue faute de réseau, et `kvLauf` relance l'erreur S1 d'origine
//  (verlauf.js l. 440 `catch { throw err; }`). La ligne du journal est
//  pourtant déjà déposée sur le disque (verlaufVormerken) pour être rejouée.
//  Attendu : aucun message interne ; une trace mise en file hors ligne ne fait
//  pas échouer le geste (la feuille se ferme, la carte est là).
//  Témoin (vert aujourd'hui) : re-cliquer « Speichern » ne crée pas un double.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { starten, materialWelt, warten, CHROME } from "./harnisch.mjs";
import { MIETE_FEHLER } from "../../modules/material/miete.js";
import { berlinTagPlus } from "../../lib/dates.js";
// 21.11.2026 · DATE DU BANC, PAS DE L'APP. Ce banc saisissait « Rückgabe geplant » = 2026-11-20 en dur. Le
// formulaire ouvre « Beginn der Nutzung » sur aujourd'hui, jour de Berlin (leererEntwurf(mieteHeute())) : depuis
// le 21.11 00:00 Berlin la date en dur est AVANT le Beginn, l'app refuse à juste titre (geplantVorBeginn),
// « Speichern » reste désactivé et le banc rougit pour sa propre date, chaque jour à venir. Le retour prévu se
// calcule donc à partir du Beginn que le formulaire montre (+ 3 jours) ; le refus d'un retour antérieur au Beginn
// est gardé, avec une date vraiment antérieure (Beginn − 1 jour).

let h = null;
beforeAll(async () => { h = await starten(); }, 600000);
afterAll(async () => { if (h) await h.schliessen(); }, 60000);

describe("PARCOURS 084 · Material / Lager · Mietmaterial hors ligne (1366 × 768)", () => {
  it.skipIf(!CHROME)("P084-05 · hors ligne : pas de message interne, la location saisie reste à l'écran", async () => {
    await h.saeen(materialWelt({ miete: [] }));
    const page = await h.seite();
    await page.getByText("Mietmaterial").filter({ hasText: /^Mietmaterial/ }).first().click();
    await page.waitForSelector("[data-anker=material-miete]", { timeout: 30000 });
    await page.click("[data-anker=material-miete-neu]");
    const feld = (lbl) => page.locator("[data-anker=material-miete-formular] label", { hasText: lbl }).locator("input").first();
    await feld("Bezeichnung").fill("Lichtmast"); await feld("Vermieter").fill("Verleih Erfunden"); await feld("Baustelle").fill("Baustelle Nord");
    await feld(/Preis je Stück/).fill("30");
    const beginn = await feld("Beginn der Nutzung").inputValue();
    expect(beginn, "le formulaire s'ouvre avec un Beginn (aujourd'hui, jour de Berlin)").toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const knopfSpeichern = page.locator("[data-anker=material-miete-speichern]");
    // refus gardé : un retour prévu la veille du Beginn laisse « Speichern » désactivé, avec le motif allemand
    await feld(/Rückgabe geplant/).fill(berlinTagPlus(beginn, -1));
    await expect.poll(() => knopfSpeichern.getAttribute("title")).toBe(MIETE_FEHLER.geplantVorBeginn);
    expect(await knopfSpeichern.isDisabled()).toBe(true);
    await feld(/Rückgabe geplant/).fill(berlinTagPlus(beginn, 3));
    await expect.poll(() => knopfSpeichern.isDisabled()).toBe(false);
    let aus = true;
    await h.ctx.route(/bank\.supabase\.co/, (r) => (aus ? r.abort("internetdisconnected") : r.fallback()));
    await page.evaluate(() => window.dispatchEvent(new Event("offline")));
    await page.click("[data-anker=material-miete-speichern]");
    const gesehen = [];
    for (let i = 0; i < 20; i++) { await warten(1000); gesehen.push(await h.toasts(page)); }
    aus = false; await page.evaluate(() => window.dispatchEvent(new Event("online")));
    await warten(8000);
    const karten = await page.locator("[data-anker=material-miete-karte]").count();
    // témoin : un second « Speichern » (même clef de saisie) ne double pas la location
    const knopf = page.locator("[data-anker=material-miete-speichern]");
    if (await knopf.count()) { await knopf.click(); await warten(3000); }
    const server = (await h.magazin()).miete || [];
    expect(server.filter((m) => m.bezeichnung === "Lichtmast").length).toBe(1);
    expect(gesehen.join(" ")).not.toMatch(/journal KV|fermé|\(S1\)/);
    expect(karten).toBe(1);
  }, 300000);
});
