// PREUVE (banc du parcours 037, sans « .rouge ») — était : un compte Disposition SANS profil (drole « kein_profil ») voit dans la barre du haut le bouton « Dispo-Team · 1 ungelesen » ; le tap mène à un refus « Team — Diese Ansicht ist für dein Profil nicht freigegeben (kein_profil) » — à verdir par la correction dans src/modules/dispoteam/components/DispoTeamKopf.jsx (l.14 et l.73)
//
// Parcours 037 (Disposition · Team/Chat/Mitteilungen/cloche), 11.11.2026, monde de banc local.
// Joué : compte role=disposition, drole vide → seul « Mein Konto » au menu (refus propre), MAIS la barre
// du haut garde le bouton Dispo-Team avec la pastille des non-lus du groupe « Ganzes Team » ; un tap
// appelle go("showroom") (DispoTeamKopf.jsx:80), refusé par App.jsx:4689-4713 (toast + ligne
// « zugriff_verweigert » au Verlauf à chaque tap). Règle du propriétaire (27.10) : « kein sichtbarer
// Menüpunkt ohne Recht ». Attendu : le bouton n'est pas rendu quand le menu vivant n'a pas « showroom ».
// Témoin : un profil qui a Team (einsatzleiter) garde son bouton.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import DispoTeamKopf from "../../modules/dispoteam/components/DispoTeamKopf.jsx";
import { KEIN_PROFIL, ansichtenVon } from "../../lib/roles.js";

const mal = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: queryClient }, el));
const account = { id: "00000000-0000-4000-8000-00000000d371", email: "p037-dispo-ohne@bank.test" };
const dispoProfiles = {
  "p037-dispo-ohne@bank.test": { email: "p037-dispo-ohne@bank.test" },
  "p037-kollegin@bank.test": { email: "p037-kollegin@bank.test", name: "Kollegin Probe", drole: "einsatzleiter" },
};
// un DM non lu d'une collègue vers le compte sans profil : la pastille compterait 1
const dispoMsgs = [{ id: "dm-037-1", from: "p037-kollegin@bank.test", fromName: "Kollegin Probe", to: ["p037-dispo-ohne@bank.test"],
  text: "Hallo", ts: "2026-11-11T08:00:00Z", readBy: ["p037-kollegin@bank.test"] }];

describe("parcours 037 · Dispo-Team dans la barre du haut, compte Disposition sans profil", () => {
  it("le menu du compte sans profil ne contient pas Team (constat du parcours)", () => {
    expect(ansichtenVon(KEIN_PROFIL)).not.toContain("showroom");
  });
  it("ROUGE : sans droit sur Team, aucun bouton Dispo-Team (ni pastille de non-lus)", () => {
    const html = mal(h(DispoTeamKopf, { account, drole: KEIN_PROFIL, dispoProfiles, dispoMsgs, go: () => {} }));
    expect(html).not.toContain('data-anker="dispoteam.kopf"');
  });
  it("témoin : l'Einsatzleitung (Team au menu) garde son bouton", () => {
    const html = mal(h(DispoTeamKopf, { account, drole: "einsatzleiter", dispoProfiles, dispoMsgs, go: () => {} }));
    expect(html).toContain('data-anker="dispoteam.kopf"');
  });
});
