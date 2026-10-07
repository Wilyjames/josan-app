// ============================================================
//  BANC · SMART lot I — « CHAQUE CHIFFRE A UNE HISTOIRE », ET ELLE EST VRAIE.
//
//  07.10.2026, concept V2 §9. Ce qui se mesure ici : la provenance LIT ce que
//  les fonctions de la maison ont laissé et ne recalcule rien ; elle distingue
//  trois états au lieu de deux ; une source muette est NOMMÉE au lieu d'être
//  cachée ; et une nature inconnue ne reçoit pas d'explication inventée.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  herkunftVon, fehlendeQuellen, HERKUNFT_ART, HERKUNFT_STAND, HERKUNFT_REGEL, HERKUNFT_GRUND,
} from "../herkunft.js";
import { DIMENSION } from "../dimensionen.js";
import { OHNE_ZAHL } from "../lage.js";
import { UEBERGANGEN_TEXT } from "../../../modules/unterkunft/pruefung.js";
import Herkunft from "../../../modules/smart/components/Herkunft.jsx";

describe("UNITÉ · ① la Lage : le nombre et son motif viennent d'elle", () => {
  it("une dimension lue rend sa provenance, mesurée", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, {
      dimension: { id: DIMENSION.KOMPASS, zahl: 7, grund: null },
      lage: { gelesen: true },
    });
    expect(h.wert).toBe(7);
    expect(h.stand).toBe(HERKUNFT_STAND.GEMESSEN);
    expect(h.regel).toBe(HERKUNFT_REGEL[HERKUNFT_ART.LAGE_DIMENSION]);
    expect(h.quellen[0].gelesen).toBe(true);
    expect(fehlendeQuellen(h)).toEqual([]);
  });

  it("une file non lue ne rend pas zéro : elle rend rien, avec le motif de la Lage", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, {
      dimension: { id: DIMENSION.KOMPASS, zahl: null, grund: OHNE_ZAHL.FILE_NICHT_GELESEN },
      lage: { gelesen: false },
    });
    expect(h.wert).toBeNull();
    expect(h.stand).toBe(HERKUNFT_STAND.NICHT_GEMESSEN);
    expect(h.grund).toBe(OHNE_ZAHL.FILE_NICHT_GELESEN);
    expect(fehlendeQuellen(h)).toHaveLength(1);
  });

  it("le motif n'est pas réécrit ici : c'est celui que la Lage a posé", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_DIMENSION, {
      dimension: { id: DIMENSION.ZWILLING, zahl: null, grund: OHNE_ZAHL.SPEICHER_STUMM },
      lage: { gelesen: true },
    });
    expect(h.grund).toBe(OHNE_ZAHL.SPEICHER_STUMM);
  });

  it("un horizon dit sa règle : ce qui est en retard presse aujourd'hui", () => {
    const h = herkunftVon(HERKUNFT_ART.LAGE_HORIZONT, {
      horizont: "heute",
      lage: { gelesen: true, horizontZahlen: { heute: 3, woche: 5, monat: 0, ohne_frist: 1 } },
    });
    expect(h.wert).toBe(3);
    expect(h.rechnung.some((r) => /überfällig/i.test(r.text))).toBe(true);
  });
});

describe("UNITÉ · ② la pastille du bouton Josan", () => {
  it("elle montre le total et les urgents, chacun à sa ligne", () => {
    const h = herkunftVon(HERKUNFT_ART.JOSAN_KNOPF, { zahl: { gelesen: true, zahl: 12, dringend: 4 } });
    expect(h.wert).toBe(12);
    expect(h.rechnung.map((r) => r.zahl)).toEqual([12, 4]);
    expect(h.rechnung.every((r) => !/[0-9]/.test(r.text))).toBe(true);
  });

  it("sans file lue, la pastille n'a pas d'histoire inventée", () => {
    const h = herkunftVon(HERKUNFT_ART.JOSAN_KNOPF, { zahl: { gelesen: false, zahl: null, dringend: null } });
    expect(h.stand).toBe(HERKUNFT_STAND.NICHT_GEMESSEN);
    expect(h.wert).toBeNull();
  });
});

describe("UNITÉ · ③ les bandeaux du Planungsassistent", () => {
  it("« Optimierbar » dit combien se comparent, et ce qui empêche les autres", () => {
    const h = herkunftVon(HERKUNFT_ART.OPTIMIERBAR, {
      optimierbar: { bewertbar: [{}, {}], nichtBewertbar: [{}], gesamt: 3, anteilBewertbar: 0.67 },
      reparaturen: [
        { name: "Fahrzeuganteil", grund: "Keine Startadresse", anzahl: 4, schichten: [] },
        { name: "Unterkunft", grund: "Kein Preis", anzahl: 2, schichten: [] },
      ],
    });
    expect(h.wert).toBe(2);
    expect(h.rechnung[0].zahl).toBe(3);
    expect(h.rechnung[1].zahl).toBe(2);
    //  Les causes viennent de la maison, avec leur compte À CÔTÉ du texte.
    expect(h.rechnung[2]).toEqual({ text: "Fahrzeuganteil: Keine Startadresse", zahl: 4 });
    expect(h.rechnung[3].zahl).toBe(2);
  });

  //  LE SEUL HÔTE HONNÊTE EST LE TOUR DE LA PRÜFUNG. Le bandeau du Wochenplan
  //  qui s'appelle « Unterkunft-Fälle » compte autre chose (des personnes sans
  //  lit) : une explication posée là démentirait son chiffre. La nature porte
  //  donc le nom de son hôte, et elle lit le compte rendu de `laufFassen`.
  it("« Unterkunft-Prüfung » lit le compte rendu du tour, sans rien retraduire", () => {
    const h = herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, {
      lauf: {
        am: "2026-10-07T08:00:00.000Z", gelesen: true, fehlt: [], faelle: 26,
        bericht: [
          { grund: "nicht_beurteilbar", text: UEBERGANGEN_TEXT.nicht_beurteilbar, anzahl: 2, namen: [] },
          { grund: "wohnort_unbekannt", text: UEBERGANGEN_TEXT.wohnort_unbekannt, anzahl: 1, namen: [] },
        ],
      },
    });
    expect(h.wert).toBe(26);
    expect(h.quellen[0].zeit).toBe("2026-10-07T08:00:00.000Z");
    expect(h.rechnung.some((r) => r.text === UEBERGANGEN_TEXT.nicht_beurteilbar && r.zahl === 2)).toBe(true);
    expect(h.rechnung.some((r) => r.text === UEBERGANGEN_TEXT.wohnort_unbekannt)).toBe(true);
  });

  it("un tour sans prémisses ne rend aucun chiffre, et nomme ce qui lui manque", () => {
    const h = herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, {
      lauf: { am: "2026-10-07T08:00:00.000Z", gelesen: false, fehlt: ["Wohnorte", "Baustellen-Adressen"], faelle: 0, bericht: [] },
    });
    expect(h.wert).toBeNull();
    expect(h.stand).toBe(HERKUNFT_STAND.NICHT_GEMESSEN);
    expect(h.grund).toBe("Wohnorte, Baustellen-Adressen");
  });

  it("des comptes bruts par cause restent lisibles, avec les libellés de la maison", () => {
    const h = herkunftVon(HERKUNFT_ART.UNTERKUNFT_PRUEFUNG, { gruende: { kein_objekt: 4 } });
    expect(h.rechnung.some((r) => r.text === UEBERGANGEN_TEXT.kein_objekt && r.zahl === 4)).toBe(true);
  });

  it("« Plan / Ist » : deux sources, et l'écart n'existe que si les deux sont lues", () => {
    const gut = herkunftVon(HERKUNFT_ART.PLAN_IST, {
      abweichung: { plan: 100, ist: 92, differenz: -8, vergleichbar: true, grund: null }, einheit: "Stunden",
    });
    expect(gut.wert).toBe(-8);
    expect(gut.stand).toBe(HERKUNFT_STAND.GEMESSEN);
    expect(gut.einheit).toBe("Stunden");

    const ohneMessung = herkunftVon(HERKUNFT_ART.PLAN_IST, {
      abweichung: { plan: 100, ist: null, differenz: null, vergleichbar: false, grund: "keine_messung" },
    });
    expect(ohneMessung.stand).toBe(HERKUNFT_STAND.TEILWEISE);
    expect(ohneMessung.grund).toMatch(/gemessen/i);
    expect(fehlendeQuellen(ohneMessung).map((q) => q.name)).toEqual(["Messung"]);
  });
});

describe("UNITÉ · ④ ce qui n'a pas d'histoire n'en reçoit pas une inventée", () => {
  it("une nature inconnue rend null", () => {
    expect(herkunftVon("marge-magique", {})).toBeNull();
    expect(herkunftVon(null, {})).toBeNull();
  });

  it("une donnée absente rend null, et pas une provenance vide", () => {
    expect(herkunftVon(HERKUNFT_ART.JOSAN_KNOPF, {})).toBeNull();
    expect(herkunftVon(HERKUNFT_ART.OPTIMIERBAR, {})).toBeNull();
    expect(herkunftVon(HERKUNFT_ART.LAGE_HORIZONT, { horizont: "heute" })).toBeNull();
  });

  it("aucune phrase de règle ou de motif ne porte un nombre", () => {
    const texte = [...Object.values(HERKUNFT_REGEL), ...Object.values(HERKUNFT_GRUND)];
    expect(texte.filter((t) => /[0-9]/.test(t))).toEqual([]);
  });
});

describe("CHAÎNE · ⑤ le volet « Warum ? »", () => {
  const h = herkunftVon(HERKUNFT_ART.PLAN_IST, {
    abweichung: { plan: 100, ist: null, differenz: null, vergleichbar: false, grund: "keine_messung" },
  });
  const html = (props) => renderToStaticMarkup(createElement(Herkunft, props));

  it("sans provenance, aucun bouton : un « Warum ? » qui ouvre du vide est pire que rien", () => {
    expect(html({ herkunft: null })).toBe("");
  });

  it("le bouton porte son ancre, et le volet ne s'ouvre qu'au clic", () => {
    const sortie = html({ herkunft: h });
    expect(sortie).toContain('data-anker="herkunft.knopf"');
    expect(sortie).not.toContain('data-anker="herkunft.blatt"');
  });

  it("sans porte de simulation, pas de « Was wäre, wenn »", () => {
    expect(html({ herkunft: h })).not.toContain("herkunft.simulation");
  });
});
