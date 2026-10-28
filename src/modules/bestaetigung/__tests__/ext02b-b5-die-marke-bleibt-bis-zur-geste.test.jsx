// ============================================================
//  EXT-02b · B5 · 28.10.2026 — « UHRZEIT GEÄNDERT » MANQUAIT SUR LA CARTE
//  DU MA À LA CONNEXION FRAÎCHE (test d'écran 3.4 ; la cloche, elle, arrivait).
//
//  CE QUI SE PASSAIT. `SchichtBestaetigung` posait « déjà vu » dans un
//  `useEffect` DÈS LE MONTAGE. Or `MaPlan` monte TOUTES les cartes de la
//  semaine d'un coup — à la connexion, avant que l'homme ait regardé ce jour.
//  Le premier rendu consommait la marque ; il suivait ensuite la cloche, la
//  carte se remontait, et la marque était partie. C'était en plus une
//  écriture à l'ouverture (règle du lot : rien ne s'écrit sans geste), et la
//  mémoire ne disait pas QUI avait vu : sur un appareil partagé (la vue
//  empruntée de la Dispo, un autre compte), la marque d'un homme se
//  consommait sous les yeux d'un autre.
//
//  LA RÈGLE. La marque reste jusqu'à un GESTE de l'homme (« Verstanden ») ;
//  le rendu n'écrit rien ; la mémoire est par personne et par changement.
//  Inhaber 27.10 inchangé : la Schicht reste bestätigt, l'homme est informé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { uhrzeitMarke, uhrzeitMarkeGesehen, uhrzeitMarkeQuittieren } from "../logic.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const KARTE = readFileSync(new URL("../components/SchichtBestaetigung.jsx", import.meta.url), "utf8");
const ST = { st: "bestaetigt", ts: "2026-11-01T10:00:00.000Z", uhrzeitAlt: "07:00-15:30", uhrzeitNeu: "07:00-16:00" };
const E = (name = "Andrei Popescu") => ({ id: "02.11-08.11.26_0_1_0", name, wirk: { zaehlt: true } });

function speicher() {
  const m = new Map(); const spur = { set: 0 };
  return { spur, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { spur.set += 1; m.set(k, String(v)); },
    removeItem: (k) => m.delete(k) };
}

describe("EXT-02b · B5 — la marque « Uhrzeit geändert » reste jusqu'au geste", () => {
  let alt;
  beforeEach(() => { alt = globalThis.localStorage; });
  afterEach(() => { if (alt === undefined) delete globalThis.localStorage; else globalThis.localStorage = alt; });

  it("la carte n'écrit rien au rendu : pas de « déjà vu » posé par un montage", () => {
    expect(KARTE, "plus aucune écriture du stockage dans la carte").not.toContain("localStorage.setItem");
    const s = speicher(); globalThis.localStorage = s;
    for (let i = 0; i < 3; i++) {   // la connexion, puis deux remontages (la cloche suivie, le retour)
      const html = renderToStaticMarkup(<SchichtBestaetigung e={E()} status={ST} onAntwort={() => {}} busy={false} />);
      expect(html, `rendu ${i + 1}`).toContain('data-anker="bestaetigung.uhrzeit-geaendert"');
      expect(html).toContain("<s>07:00-15:30</s>");
    }
    expect(s.spur.set, "aucune écriture sans geste").toBe(0);
  });

  it("le geste « Verstanden » la retire — pour CET homme, pour CE changement", () => {
    const s = speicher();
    const m = uhrzeitMarke(ST, E());
    expect(uhrzeitMarkeGesehen(m, s)).toBe(false);
    expect(uhrzeitMarkeQuittieren(m, s)).toBe(true);
    expect(uhrzeitMarkeGesehen(m, s)).toBe(true);
    expect(s.spur.set).toBe(1);
    // un autre compte sur le même appareil : sa marque à lui reste
    expect(uhrzeitMarkeGesehen(uhrzeitMarke(ST, E("Bogdan Ionescu")), s)).toBe(false);
    // un changement suivant se remontre
    expect(uhrzeitMarkeGesehen(uhrzeitMarke({ ...ST, uhrzeitNeu: "07:00-15:00" }, E()), s)).toBe(false);
  });

  it("la carte porte le bouton du geste ; une fois vu, elle ne montre plus la marque", () => {
    expect(KARTE).toContain("uhrzeitMarkeQuittieren(marke)");
    const s = speicher(); globalThis.localStorage = s;
    const vorher = renderToStaticMarkup(<SchichtBestaetigung e={E()} status={ST} onAntwort={() => {}} busy={false} />);
    expect(vorher).toContain(">Verstanden<");
    uhrzeitMarkeQuittieren(uhrzeitMarke(ST, E()), s);
    const nachher = renderToStaticMarkup(<SchichtBestaetigung e={E()} status={ST} onAntwort={() => {}} busy={false} />);
    expect(nachher).not.toContain('data-anker="bestaetigung.uhrzeit-geaendert"');
  });

  it("vue empruntée / semaine non libérée (busy) : la marque se lit, le geste est fermé", () => {
    const html = renderToStaticMarkup(<SchichtBestaetigung e={E()} status={ST} onAntwort={() => {}} busy={true} />);
    expect(html).toContain('data-anker="bestaetigung.uhrzeit-geaendert"');
    expect(html).toMatch(/<button[^>]*disabled[^>]*>Verstanden<\/button>/);
  });
});
