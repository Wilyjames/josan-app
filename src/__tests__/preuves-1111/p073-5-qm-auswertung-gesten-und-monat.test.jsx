// P073-5 — VERT au 12.11 (M2.fautes-app) : F5 et F7 corrigés en prod (lot-c-app), F6 aussi (HOTFIX-FLOTTE, droit d adresse) ; banc réécrit (harnais + témoin F6, déclarés). Historique — ROUGE VOULU : Auswertung (Wochen-Tabelle) du Kraftstoff, profil QM — à verdir par la correction dans src/legacy/App.jsx (KraftstoffView)
//  F5 · « berechnen » (Verlauf & Bericht) actif pour le QM ; le clic finit sur « Kraftstoff-Woche: nur mit Schreibrecht Kraftstoff ».
//       Cause : App.jsx:15291 `disabled={!!busyW}` — la garde n'est que dans `calc` (l.15135).
//  F6 · 📍 Adressen : l'adresse d'une Baustelle est saisissable pour le QM ; au blur, refus nommé « … Stundensätze nur lesen ».
//       Cause : App.jsx:15327, input sans `disabled={!canParam}` (`canParam` calculé l.15249).
//  F7 · Monats-Bericht an die Chefin : le 11.11.2026, le mois proposé est le DERNIER mois du plan chargé (« Januar 2027 »),
//       pas le mois courant. Cause : App.jsx:15127 `useState(months[months.length-1]||monthKey(new Date()))`.
// Le harnais (_kraftstoffView.harness.jsx) exécute le texte réel de la fonction d'App.jsx (non exportée).
import { describe, it, expect } from "vitest";
import { kraftstoffViewRendern } from "./p073-_kraftstoffView.harness.jsx";

// Monde inventé : trois semaines, la dernière déborde sur janvier 2027 ; une Baustelle.
const woche = (tag, monday) => ({ tag, monday, blocks: [] });
const data = {
  weeks: [woche("09.11-15.11.26", "2026-11-09T00:00:00.000Z"), woche("21.12-27.12.26", "2026-12-21T00:00:00.000Z"),
    woche("28.12-03.01.27", "2026-12-28T00:00:00.000Z")],
  stammdaten: { baustellenAdr: {}, schreibrechte: null },
  __einsaetze: [{ baustelle: "BÜ Bankdorf" }],
};
const knoepfe = (h) => h.match(/<button[^>]*data-anker="kraftstoff-auswertung-berechnen"[^>]*>/g) || [];
const adresse = (h) => (h.match(/<input[^>]*placeholder="z\. B\. Bahnhofstr\. 1, 67655 Kaiserslautern"[^>]*>/) || [""])[0];

describe("parcours 073 · QM · Auswertung du Kraftstoff", () => {
  it("F5 témoin : « berechnen » actif pour le Kraftstoff-Manager", async () => {
    const k = knoepfe(await kraftstoffViewRendern({ drole: "kraftstoff", seg: "verlauf", data }));
    expect(k.length).toBe(3);
    expect(k.every((b) => !/disabled=""/.test(b))).toBe(true);
  });
  it("F5 : « berechnen » inerte pour le QM", async () => {
    const k = knoepfe(await kraftstoffViewRendern({ drole: "qm", seg: "verlauf", data }));
    expect(k.length).toBe(3);
    expect(k.every((b) => /disabled=""/.test(b))).toBe(true);
  });
  // RÉÉCRITURE DÉCLARÉE (M2.fautes-app, 12.11) : le témoin visait le Kraftstoff-Manager. Or l'adresse d'une Baustelle
  // s'écrit par le droit `baustellen.adresse_bearbeiten` (HOTFIX-FLOTTE 11.11, baustellenAdressen.js:23), dont le
  // standard est master, chefin, einsatzleiter, teamleiter, verwaltung, unterkunft (rechteKatalog.js:136) — pas
  // kraftstoff — et le serveur le vérifie (20261031146100). Le témoin prend donc un profil qui a les DEUX portes
  // (canParam ET le droit) : la Geschäftsführung. Mêmes 2 expect. (Le Kraftstoff-Manager : question au propriétaire,
  // le droit se donne dans Stammdaten › Alle Rechte, sans code.)
  it("F6 témoin : l'adresse de la Baustelle se saisit pour la Geschäftsführung (canParam + droit d'adresse)", async () => {
    const i = adresse(await kraftstoffViewRendern({ drole: "chefin", seg: "adressen", data }));
    expect(i).toMatch(/<input/);
    expect(i).not.toMatch(/disabled=""/);
  });
  it("F6 : l'adresse de la Baustelle est verrouillée pour le QM", async () => {
    expect(adresse(await kraftstoffViewRendern({ drole: "qm", seg: "adressen", data }))).toMatch(/disabled=""/);
  });
  it("F7 : le 11.11.2026, le Monats-Bericht propose novembre 2026", async () => {
    const h = await kraftstoffViewRendern({ drole: "qm", seg: "verlauf", data, jetzt: "2026-11-11T09:00:00+01:00" });
    expect(h).toMatch(/<select data-wert="2026-11"/);
  });
});
