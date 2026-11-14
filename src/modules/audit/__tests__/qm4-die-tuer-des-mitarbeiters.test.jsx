// ============================================================
//  QM4 · 01.10.2026 — LA PORTE DU MITARBEITER, À DEUX ÉTAGES.
//
//  CE QUI MANQUAIT. Le registre des écarts nomme sept origines, et la
//  deuxième est « Meldung einer Mitarbeiterin oder eines Mitarbeiters ». Le
//  DROIT existait : la garde des portes se tait devant `drole: "mitarbeiter"`,
//  un mot qui ne figure dans aucun domaine de la matrice. Il n'avait aucun
//  ÉCRAN pour l'exercer, et un droit sans porte n'est pas un droit.
//
//  UNIT — ce que les deux lectures du plan tiennent toutes seules : le
//  chantier de SA journée, et la liste des chantiers. Elles ne devinent rien.
//
//  KETTE — ce que l'écran fait avec le VRAI dépôt : un signalement entre par
//  la porte de saisie du registre, il revient dans SA liste avec son état, et
//  le signalement d'un autre n'y entre pas.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne mesure aucun rectangle, et ne dit pas si la porte se tient au pouce.
//
//  MONDE INVENTÉ : « Musterstadt Hbf », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  nichtkonformitaetenRepository as REGISTER, NK_QK, NK_HERKUNFT, nkStatus, nkSichtbarFuer,
} from "../../../lib/audit/nichtkonformitaeten.js";
import { baustelleDesTages, baustellenListe } from "../maMeldung.js";
import MaAbweichungMelden from "../components/MaAbweichungMelden.jsx";

const MOI = "Theo Muster";
const AUTRE = "Gerda Muster";
const ORT = "Musterstadt Hbf";
const JOUR = "2026-10-01";

/** Une semaine du plan, à la forme que `weekEinsaetze` lit. `monday` est une
 *  date que `new Date()` sait lire (`revDate`) : la forme allemande rendrait
 *  `null`, et le jour du chantier serait introuvable sans qu un mot le dise. */
const WOCHEN = [{
  tag: "KW40", monday: "2026-09-28",
  blocks: [{
    titles: ["", "", "", ORT, "", "", ""],
    days: [{}, {}, {}, { uhrzeit: "07:00-15:00", kunde: "Musterbahn" }, {}, {}, {}],
    pers: [{ perDay: [{}, {}, {}, { gemeldet: MOI }, {}, {}, {}] }],
  }],
}];

const rendre = (props, daten) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (daten !== undefined) qc.setQueryData(NK_QK, daten);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: qc },
    createElement(MaAbweichungMelden, { me: { name: MOI }, weeks: WOCHEN, ...props })));
};

const melden = (von, titel) => REGISTER.erfassen({
  herkunft: "meldung", ziel: { art: "baustelle", id: ORT, bezeichnung: ORT },
  titel, beschreibung: "Vorfall am 2026-10-01", von, drole: "mitarbeiter",
  jetzt: "2026-10-01T08:00:00.000Z",
});

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: MOI, drole: "mitarbeiter" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

// ------------------------------------------------------------ étage UNIT
describe("QM4 · UNIT — ce que la porte lit du plan, et ce qu'elle ne devine pas", () => {
  it("le chantier de SA journée vient de SA Schicht", () => {
    expect(baustelleDesTages(WOCHEN, MOI, JOUR)).toBe(ORT);
  });

  it("ni celui d'un autre, ni celui d'un autre jour", () => {
    expect(baustelleDesTages(WOCHEN, AUTRE, JOUR), "la Schicht d'un autre").toBe("");
    expect(baustelleDesTages(WOCHEN, MOI, "2026-10-02"), "un autre jour").toBe("");
  });

  it("sans plan lu, sans nom ou sans jour, elle rend le vide — jamais un chantier", () => {
    expect(baustelleDesTages(null, MOI, JOUR)).toBe("");
    expect(baustelleDesTages(WOCHEN, "", JOUR)).toBe("");
    expect(baustelleDesTages(WOCHEN, MOI, "")).toBe("");
  });

  it("la liste des chantiers est unique et triée, et vide sans plan", () => {
    const deux = [...WOCHEN, { tag: "KW41", monday: "2026-10-05",
      blocks: [{ titles: ["Alpha", "", "", ORT, "", "", ""], days: [], pers: [] }] }];
    expect(baustellenListe(deux)).toEqual(["Alpha", ORT]);
    expect(baustellenListe(null)).toEqual([]);
  });
});

// ------------------------------------------------------------ étage KETTE
describe("QM4 · KETTE — un signalement entre par la porte du registre", () => {
  it("la porte existe, et l'origine est celle que le registre nomme", () => {
    expect(NK_HERKUNFT.meldung).toContain("Mitarbeiter");
    const html = rendre({}, []);
    expect(html).toContain('data-anker="ma.abweichung"');
    expect(html).toContain('data-anker="ma.abweichung.oeffnen"');
  });

  it("ce qu'il signale revient dans SA liste, avec son état", async () => {
    const r = await melden(MOI, "GSM-R-Gerät fehlte");
    expect(r && r.refus, r && r.refus && r.refus.text).toBeFalsy();
    const alle = await REGISTER.liste();
    const meine = nkSichtbarFuer(alle, { drole: "mitarbeiter", person: MOI });
    expect(meine).toHaveLength(1);
    expect(nkStatus(meine[0])).toBe("erfasst");
    const html = rendre({}, alle);
    expect(html).toContain("GSM-R-Gerät fehlte");
    expect(html).toContain('data-anker="ma.abweichung.fall"');
  });

  it("et le signalement d'un AUTRE n'entre pas dans sa liste", async () => {
    await melden(AUTRE, "Etwas anderes");
    const alle = await REGISTER.liste();
    expect(alle.length, "le témoin : le dossier de l'autre existe bien").toBe(1);
    expect(nkSichtbarFuer(alle, { drole: "mitarbeiter", person: MOI })).toEqual([]);
    const html = rendre({}, alle);
    expect(html, "il voit le dossier d'un autre").not.toContain("Etwas anderes");
    expect(html).toContain('data-anker="ma.abweichung.keine"');
  });

  it("une liste NON LUE ne se montre jamais comme une liste vide", () => {
    const html = rendre({}, undefined);
    expect(html).toContain('data-anker="ma.abweichung.ungelesen"');
    expect(html).not.toContain('data-anker="ma.abweichung.keine"');
  });

  it("et une requete FINIE qui ne rend pas une liste n est pas une liste vide non plus", () => {
    // L'etat se lit sur la DONNEE, pas sur `isLoading` : une requete qui
    // finirait sans rendre un tableau ferait annoncer « tu n'as rien signale »
    // pour une liste que personne n'a lue.
    for (const rien of [null, {}, "", 0]) {
      const html = rendre({}, rien);
      expect(html, `donnee ${JSON.stringify(rien)}`).toContain('data-anker="ma.abweichung.ungelesen"');
      expect(html).not.toContain('data-anker="ma.abweichung.keine"');
    }
    // LE TEMOIN : avec un vrai tableau vide, l'ecran dit bien qu'il a lu.
    expect(rendre({}, [])).toContain('data-anker="ma.abweichung.keine"');
  });

  // 14.11.2026 · P104 (ORDRES-LOT-16 l.241-242) : l'assertion CHANGE DE SENS, elle ne disparaît pas.
  // La règle du propriétaire, déjà en prod pour les boutons de Heute, veut qu'en Nur-Ansicht une action
  // impossible soit ABSENTE plutôt que grisée avec un motif. Ce qui reste à prouver : la porte d'écriture
  // n'est plus là, ET l'écran reste lisible (la carte et le compte des signalements déjà faits).
  it("en lecture seule, la porte d'écriture est ABSENTE, et le reste de la carte se lit encore", () => {
    const html = rendre({ nurLesen: true }, []);
    expect(html).not.toContain('data-anker="ma.abweichung.oeffnen"');
    expect(html).not.toMatch(/Nur-Lese-Modus/);
    expect(html).toContain('data-anker="ma.abweichung.zahl"');
  });

  it("le champ de la photo n'existe QUE si l'hôte sait la ranger", () => {
    // Un bouton qui ne mène nulle part est pire qu'un bouton absent : la porte
    // de saisie du registre ne porte aucune pièce jointe, et l'écran ne
    // fabrique pas un magasin à lui.
    expect(rendre({}, []), "sans `onFoto`, pas de champ")
      .not.toContain('data-anker="ma.abweichung.foto"');
  });
});
