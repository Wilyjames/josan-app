// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la carte d'une Unterkunft affiche ses paiements en ISO (« 2026-11: 1.250,50 € (2026-11-11) », colonne Monat « 2026-11 ») — à verdir par la correction dans src/modules/unterkunft/components/UnterkunftHaeuser.jsx:622 et :633
//
//  Parcours 039 (Disposition · profil Unterkunft, téléphone 390×844) : Unterkunft ›
//  🏠 Unterkünfte › « Pension Probe » › 💶 Zahlung erfassen › Monat 2026-11, Betrag
//  1250,50 › Erfassen. La carte montre ensuite le tableau « MONAT · SOLL · BEZAHLT ·
//  STAND » avec « 2026-11 » et la puce « 2026-11: 1.250,50 € (2026-11-11) ».
//  Attendu (règle de la maison AUD-D12-012, TT.MM.JJJJ) : « 11.2026 » et
//  « 11.2026: 1.250,50 € (11.11.2026) ». (P079-05 a nommé les dates ISO des
//  Zuordnungen et des Verträge ; celles des paiements de la maison restent.)
//  Banc de COMPORTEMENT : la vraie carte, rendue. DONNÉES ERFUNDEN.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import UnterkunftHaeuser from "../../modules/unterkunft/components/UnterkunftHaeuser.jsx";

const HAUS = { id: "u-p039", name: "Pension Probe", adresse: "Probeweg 1, 76137 Karlsruhe", plaetze: 4, status: "Aktiv",
  kostenMonat: 1250.5, vertragsBeginn: "2026-11-01", vertragsEnde: "", belegungen: [],
  zahlungen: [{ id: "z1", monat: "2026-11", betrag: 1250.5, bezahltAm: "2026-11-11" }] };
const html = () => renderToStaticMarkup(<UnterkunftHaeuser unterkuenfte={[HAUS]} vertraege={[]} drole="unterkunft" akteur="banc" toast={() => {}} />)
  .replace(/<!-- -->/g, "").replace(/&nbsp;|\u00a0/g, " ");

describe("parcours 039 · Unterkunft : les paiements de la maison se lisent en dates allemandes", () => {
  it("témoin : le paiement est bien rendu", () => {
    expect(html()).toMatch(/1\.250,50 €/);
  });
  it("aucune date ISO (AAAA-MM ou AAAA-MM-JJ) dans le texte visible des paiements", () => {
    const sichtbar = html().replace(/<[^>]+>/g, " ");
    expect(sichtbar).not.toMatch(/\b2026-11(-11)?\b/);
    expect(sichtbar).toMatch(/11\.2026/);
    expect(sichtbar).toMatch(/11\.11\.2026/);
  });
});
