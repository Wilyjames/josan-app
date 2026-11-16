// ROUGE VOULU : Kraftstoff-Leitstand schreibt „1 Anfragen“ (Bericht) und „1 nicht zuordenbare Tankbelege“ (Zuordnung) — à verdir par la correction dans src/modules/kraftstoff/components/LeitstandBericht.jsx:96-98 et LeitstandZuordnung.jsx:193
// ============================================================
//  PARCOURS 093 · Administrator · Kraftstoff — F4 (libellés allemands).
//
//  RELEVÉ (local, monde de banc, une seule Anfrage « Materialabholung »
//  freigegeben, 42,10 €) :
//   · Verbrauch & Bericht → Σ Bericht : « ⭐ BESONDERHEITEN — 1 ANFRAGEN · VORSCHLAG … »
//     (LeitstandBericht.jsx:96 et :98 : `${n} ${tt("Anfragen")}` sans singulier) ;
//   · Belege & Geld → Zuordnung : « 1 nicht zuordenbare Tankbelege — verteilt auf
//     50 Baustellenkästen » (LeitstandZuordnung.jsx:193 ; le même texte accorde
//     déjà « Baustellenkasten/-kästen », pas les Tankbelege).
//  ATTENDU : « 1 Anfrage », « 1 nicht zuordenbarer Tankbeleg » ; le pluriel dès 2.
//  Banc de rendu : les vrais composants (rendu serveur), un `lt` inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import LeitstandBericht from "../../modules/kraftstoff/components/LeitstandBericht.jsx";
import LeitstandZuordnung from "../../modules/kraftstoff/components/LeitstandZuordnung.jsx";

const jetzt = new Date().toISOString();
const anfrage = (i) => ({ id: "a" + i, nummer: "KA-" + i, maId: "bank-ma-" + i, name: "Bank Person 00" + i,
  status: "angenommen", besonderheit: true, besonderheitGrund: "Materialabholung", motiv: "materialabholung",
  betragVorschlag: null, betragFreigegeben: 42.1, createdAt: jetzt, updatedAt: jetzt,
  transaktion: { id: "t" + i, betrag: 42.1, gesendetAm: jetzt }, beleg: { id: "b" + i, transaktionId: "t" + i, status: "fehlt" } });
const lt = (n) => ({ anfragen: Array.from({ length: n }, (_, i) => anfrage(i + 1)), bewegungen: [], konten: {}, schreibRechte: null });
const text = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: queryClient }, el)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const kaesten = Array.from({ length: 50 }, (_, i) => ({ key: "k" + i, baustelle: "BS-" + i, weekTag: "09.11-15.11.26", bi: i }));

describe("PARCOURS 093 · F4 — singulier / pluriel au Leitstand Kraftstoff", () => {
  it("Bericht : une Anfrage → « 1 Anfrage », jamais « 1 Anfragen »", () => {
    const t = text(h(LeitstandBericht, { lt: lt(1) }));
    expect(t).toMatch(/1 Anfrage\b/);
    expect(t).not.toMatch(/\b1 Anfragen\b/);
  });
  it("Bericht (contrôle) : deux Anfragen → « 2 Anfragen »", () => {
    expect(text(h(LeitstandBericht, { lt: lt(2) }))).toMatch(/\b2 Anfragen\b/);
  });
  it("Zuordnung : un seul pauschal → « 1 nicht zuordenbarer Tankbeleg »", () => {
    const t = text(h(LeitstandZuordnung, { lt: lt(1), kaesten, zuordnung: {}, onZuordnen: () => {}, onAufheben: () => {}, toast: () => {} }));
    expect(t).toMatch(/verteilt auf/);   // le paragraphe est bien rendu
    expect(t).not.toMatch(/\b1 nicht zuordenbare Tankbelege\b/);
    expect(t).toMatch(/\b1 nicht zuordenbarer Tankbeleg\b/);
  });
});
