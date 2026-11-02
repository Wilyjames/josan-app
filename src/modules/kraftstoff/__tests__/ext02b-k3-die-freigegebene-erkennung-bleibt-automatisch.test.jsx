// ============================================================
//  EXT-02b · K3 · 28.10.2026 — LA RECONNAISSANCE AUTOMATIQUE, UNE FOIS
//  LIBÉRÉE, SE DISAIT « MANUELL ZUGEORDNET » (test d'écran 3.4).
//
//  R3.4 K3 avait couvert la proposition PAS ENCORE libérée (→ Vorschlag) et
//  le dépôt qui reprend les Baustellen de la demande (`modus: "automatisch"`).
//  Restait le chemin de `belegAutoZuordnen` : la machine propose
//  (`automatisch: true, status: "vorschlag"`), le LN-Management LIBÈRE
//  (`status: "freigegeben"`, `automatisch` reste vrai). La ligne compte —
//  mais `tankbelegeLeitstand` ne regardait que `z.modus`, que cette pièce n'a
//  jamais : elle tombait sur l'étiquette « manuell zugeordnet ». La source est
//  la machine ; l'étiquette doit le dire. Rien ne change au calcul.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { tankbelegeLeitstand } from "../logic.js";
import LeitstandZuordnung from "../components/LeitstandZuordnung.jsx";

const A = { id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 30,
  schichtId: "02.11-08.11.26_0_1_0", schichtInfo: { baustelle: "ECRAN-TEST", datum: "03.11.26" },
  createdAt: "2026-10-27T15:10:00.000Z", beleg: { id: "b1", createdAt: "2026-10-27T15:20:00.000Z" } };
const K = [{ key: "02.11-08.11.26|0", title: "ECRAN-TEST" }];
const FREIGEGEBEN = { b1: { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", automatisch: true,
  status: "freigegeben", von: "Kraftstoff", note: "Vorschlag aus der Prüfung — bitte freigeben" } };

describe("EXT-02b · K3 — la reconnaissance libérée reste « automatisch zugeordnet »", () => {
  it("elle compte (statut rangé) et se dit automatique", () => {
    const [t] = tankbelegeLeitstand({ anfragen: [A], zuordnung: FREIGEGEBEN, kaesten: K });
    expect(t.status).toBe("manuell");      // compte, comme avant (le groupe « ZUGEORDNET »)
    expect(t.baustelle).toBe("ECRAN-TEST");
    expect(t.automatisch).toBe(true);      // et la source se lit
  });

  it("à l'écran : « automatisch zugeordnet », pas « manuell zugeordnet »", () => {
    const html = renderToStaticMarkup(<LeitstandZuordnung lt={{ anfragen: [A] }} kaesten={K} zuordnung={FREIGEGEBEN}
      onZuordnen={() => {}} onAufheben={() => {}} toast={() => {}} />);
    expect(html).toContain("automatisch zugeordnet");
    expect(html).not.toContain("manuell zugeordnet");
  });

  it("le geste humain reste « manuell » (garde de l'existant)", () => {
    const z = { b1: { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", von: "LN-Management", modus: "manuell" } };
    const [t] = tankbelegeLeitstand({ anfragen: [A], zuordnung: z, kaesten: K });
    expect(t.automatisch).toBe(false);
  });
});
