// ROUGE VOULU : la Lohnbuchhaltung (sans droit « bestaetigung ») voit le lien « WhatsApp » de relance sur chaque ligne du board Bestätigungen ; le clic ouvre WhatsApp puis la porte refuse l'écriture (deux toasts « Keine Berechtigung ») — à verdir par la correction dans src/modules/bestaetigung/components/UnbestaetigtBoard.jsx (l.679)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung · zone Plan/Einsätze/Einsatzsteuerung.
// Mesuré à l'écran (build local, monde de banc, 390×844) : Kommunikation › Bestätigungen,
// ligne d'un MA dont le plan est envoyé et qui a un téléphone → un lien « WhatsApp »
// cliquable. Le clic ouvre wa.me (le message part), `rueckRepository.erinnern` est
// refusé par la garde `bestaetigung` (toast rouge deux fois), state:erinner reste vide :
// la relance existe chez le MA mais pas dans l'escalade. La relance GROUPÉE, elle, est
// déjà gardée par `darf` (l.580) ; le bouton « Rückmeldung erfassen » est désactivé
// avec son motif (l.691). Seul le lien de ligne échappait à la règle.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setActiveLang } from "../../i18n.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import UnbestaetigtBoard from "../../modules/bestaetigung/components/UnbestaetigtBoard.jsx";

const NAME = "P051 Testperson";
const TAG = "09.11-15.11.26";
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[4] = { uhrzeit: "07:00-15:00", kunde: "Bank-Kunde", anr: "A-0051", status: "" };
  const titles = Array(7).fill(""); titles[4] = "BS-P051";
  return { tag: TAG, monday: "2026-11-09T00:00:00.000Z", blocks: [{ titles, days,
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 4
      ? { gemeldet: NAME, abgerechnet: "", funktion: "100 SI" } : { gemeldet: "", abgerechnet: "", funktion: "" })) }] }] };
};
const rendre = (drole) => renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
  createElement(UnbestaetigtBoard, {
    week: woche(), drole, toast: () => {}, antraege: [],
    data: { stammdaten: { mitarbeiter: [{ id: "p051", name: NAME, tel: "+49 170 0000051" }] } },
    waState: { [wKey(TAG, NAME)]: true },
  })));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de");
  // A1 23.12 : réponses LUES et vides — tant qu'elles se lisent, le board ne nomme personne (et le second essai ne prouverait rien).
  queryClient.setQueryData(["bestaetigung", TAG], { conf: {}, conf2: {} }); queryClient.setQueryData(["unbestaetigt", TAG], { rueck: [], faelle: [], erinnerungen: {} }); });

describe("PARCOURS 051 · Bestätigungen — la relance WhatsApp suit le droit d'écriture", () => {
  it("témoin : l'Einsatzleitung (droit `bestaetigung`) voit le lien de relance", () => {
    const h = rendre("einsatzleiter");
    expect(h).toContain(NAME);
    expect(h).toMatch(/class="btn-wa sm"[^>]*href=/);
  });
  it("la Lohnbuchhaltung (sans droit `bestaetigung`) ne reçoit AUCUN lien de relance actif", () => {
    const h = rendre("lohn");
    expect(h).toContain(NAME);                               // elle voit la ligne…
    expect(h).toContain("diesem Profil fehlt das Schreibrecht"); // …et le refus est dit…
    expect(h).not.toMatch(/<a[^>]*class="btn-wa sm"[^>]*href=/); // …mais aucun lien wa.me cliquable
  });
});
