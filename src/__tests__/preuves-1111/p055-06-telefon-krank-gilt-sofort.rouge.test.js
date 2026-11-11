// ROUGE VOULU : la section « ☎ Abwesenheit erfassen » annonce à la Lohnbuchhaltung « Krankmeldungen gelten sofort », puis sa Krankmeldung reste « offen » (« Erfasst — wartet auf Entscheidung (Einsatzleitung oder Geschäftsführung) ») — à verdir par la correction dans src/legacy/App.jsx:13505 (le `sub` suit `darfEntscheiden`)
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · /antr › « TELEFONISCH GEMELDET —
//  ABSENZ ERFASSEN » (téléphone 390×844 et bureau).
//  JOUÉ À L'ÉCRAN : Fabian …, Krankmeldung, 12.–13.11, « AU folgt » →
//  la demande est posée « eingereicht », carte « ⏳ Entscheidung:
//  Einsatzleitung · Geschäftsführung · Administrator ». Le texte juste
//  au-dessus du formulaire dit pourtant « Krankmeldungen gelten sofort
//  (auch Einsatzleitung) ». La règle réelle est `darfEntscheiden(teTyp)`
//  (App.jsx:13300) : vrai pour l'Urlaub de la paie, faux pour la Krank.
//  CORRECTION PROPOSÉE (App.jsx:13505, une ligne pour une) :
//    sub={tt(darfEntscheiden("krank")
//      ? "Jemand ruft an (krank, verhindert)? … Krankmeldungen gelten sofort; Urlaub gilt sofort bei Geschäftsführung, Verwaltung oder Lohnbuchhaltung — sonst wartet er als offener Antrag. …"
//      : "Jemand ruft an (krank, verhindert)? … Eine Krankmeldung wartet auf die Einsatzleitung oder Geschäftsführung; Urlaub gilt sofort bei … . …")}
//  Ce banc ÉVALUE l'attribut `sub` tel qu'il est livré, pour la paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { quelle, ausschnitt, auswerten } from "./p055-_quelle.js";

const APP = quelle("legacy/App.jsx");
const sec = ausschnitt(APP, '<Sec anker="verwaltung-abwesenheit-telefonisch"', ")}>");
const code = sec.slice(sec.indexOf("sub={") + 5, -2);

const text = (drole, darf) => auswerten(code, { tt: (s) => s, drole, darfEntscheiden: (t) => !!darf[t] });

describe("parcours 055 · F6 — le texte de la saisie téléphonique dit ce qui arrivera", () => {
  it("témoin : pour qui décide la Krank, « gelten sofort » est vrai", () => {
    expect(text("einsatzleiter", { krank: true })).toMatch(/Krankmeldungen gelten sofort/);
  });

  it("Lohnbuchhaltung (Urlaub oui, Krank non) : le texte ne promet pas une Krank immédiate", () => {
    const s = text("lohn", { urlaub: true, krank: false });
    expect(s).toMatch(/Urlaub/);
    expect(s).not.toMatch(/Krankmeldungen gelten sofort/);   // ROUGE
  });
});
