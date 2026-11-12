// ROUGE VOULU : Lohn › Abzüge — la retenue confirmée (ou refusée, ou reprise) est signée du MOT « Lohnbuchhaltung »,
// jamais du nom de la personne connectée : la ligne affiche « ✓ Lohnbuchhaltung · 01:58 », `bestaetigtVon` /
// `storniertVon` et le Verlauf (`wer`) portent « Lohnbuchhaltung », alors que la proposition du même objet est signée
// du NOM (« vorgeschlagen von P-Rolle-Kraftstoff », KraftstoffBereich reçoit `wer` = nom du profil Dispo, App.jsx
// l. 15018) — à verdir par la correction dans src/modules/lohn/components/LohnBereich.jsx (l. 489 et l. 2799 :
// `bearbeiter={tt("Lohnbuchhaltung")}` → le nom du compte, avec ce mot en repli seulement).
//
// PARCOURS 053, 11.11.2026, au navigateur (compte p-rolle-lohn, nom de profil « P-Rolle-Lohn », monde de banc local) :
// confirmation de 42,30 € → state:fuelreq.lohnabzuege[0].bestaetigtVon = "Lohnbuchhaltung" ; reprise → storniertVon
// = "Lohnbuchhaltung". Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ». Quand trois
// comptes ont le droit (master, chefin, lohn), on ne sait plus QUI a coupé un salaire en lisant la ligne.
//
// Le banc monte le vrai LohnBereich (onglet par défaut) avec le hook useLohnabzuege espionné, pour un compte dont le
// profil porte un nom : le `bearbeiter` reçu par le hook doit être ce nom.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";

const gesehen = [];
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => {
  const echt = await orig();
  return { ...echt, useLohnabzuege: (args) => { gesehen.push(args && args.bearbeiter); return echt.useLohnabzuege(args); } };
});

describe("PARCOURS 053 · la retenue confirmée porte le NOM de qui l'a confirmée", () => {
  it("LohnBereich passe au hook des retenues le nom du compte, pas le mot « Lohnbuchhaltung »", async () => {
    const { default: LohnBereich } = await import("../../modules/lohn/components/LohnBereich.jsx");
    const { LOHN_KONFIG_Q } = await import("../../modules/lohn/hooks.js");
    queryClient.setQueryData(LOHN_KONFIG_Q.queryKey, {});   // l'écran attend sa config (kf.laedt) : on la lui donne
    const data = { stammdaten: { mitarbeiter: [], baustellen: [], funktionen: [] }, weeks: [], dispoProfiles: {} };
    const props = { data, drole: "lohn", toast: () => {}, setStammdaten: () => {}, goto: () => {},
      wer: "P-Rolle-Lohn", account: { email: "p-rolle-lohn@bank.test" }, me: { name: "P-Rolle-Lohn" } };
    let fehler = null;
    try { renderToStaticMarkup(<QueryClientProvider client={queryClient}><LohnBereich {...props} /></QueryClientProvider>); }
    catch (e) { fehler = e; }
    expect(fehler, "l'écran se monte").toBeNull();
    expect(gesehen.length, "le hook des retenues est appelé à l'ouverture").toBeGreaterThan(0);
    expect(gesehen.every((b) => b === "P-Rolle-Lohn"), `bearbeiter reçus : ${JSON.stringify(gesehen)}`).toBe(true);
  });
});
