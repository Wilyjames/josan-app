// ============================================================
//  SIM5 · 23.10.2026 — ORDRE DE WILFRID : « le systeme doit etre capable de
//  tirer l adresse de ce qui est ecrit ». Sous les champs d adresse du plan
//  (AdressenErfassen), l adresse trouvee se PROPOSE et n entre qu au clic.
//  Ce banc mesure la LAGE de la proposition (pure), la forme rendue, et la
//  regle des cinq langues pour chaque libelle neuf.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import AdressenErfassen, { vorschlagLage, ADRESS_MOTIV_WORT } from "../components/AdressenErfassen.jsx";
import uebersetzungen from "../../../i18n.auto.js";

const tt = (s) => s;
const ADR = { anzeige: "Darmstadt Hauptbahnhof, Am Hauptbahnhof 20, 64293 Darmstadt", strasse: "Am Hauptbahnhof", hausnummer: "20", plz: "64293", ort: "Darmstadt", punkt: { lat: 49.87, lon: 8.63 } };

describe("Wilfrid 23.10 · la proposition d adresse sous le champ", () => {
  it("① l adresse trouvee se propose, et une adresse deja ecrite a l identique ne se propose pas", () => {
    expect(vorschlagLage("Darmstadt Hbf", { adresse: ADR, grund: null }).status).toBe("gefunden");
    expect(vorschlagLage("darmstadt hauptbahnhof, am hauptbahnhof 20, 64293 darmstadt", { adresse: ADR, grund: null }).status).toBe("gleich");
  });

  it("② les sources ont repondu et ne connaissent pas : « nichts » ; un motif de source : « motiv », nomme", () => {
    expect(vorschlagLage("Nirgendwo", { adresse: null, grund: null }).status).toBe("nichts");
    const m = vorschlagLage("Mannheim Hbf", { adresse: null, grund: "zu_viele_anfragen" });
    expect(m.status).toBe("motiv");
    expect(m.grund).toBe("zu_viele_anfragen");
    // une reponse absente (helper tombe) se lit comme un service qui ne repond pas, jamais comme « introuvable »
    expect(vorschlagLage("Mannheim Hbf", null)).toMatchObject({ status: "motiv", grund: "server" });
  });

  it("③ chaque motif du helper a son mot a l ecran", () => {
    for (const g of ["offline", "netz", "zu_viele_anfragen", "server", "abgelehnt", "antwort_unlesbar"]) {
      expect(ADRESS_MOTIV_WORT[g], g).toBeTruthy();
    }
  });

  it("④ l ecran se rend avec ses champs ; au repos, aucune proposition n est affichee", () => {
    const html = renderToStaticMarkup(
      <AdressenErfassen tt={tt} mitarbeiter={[{ id: "m1", name: "Anna Muster" }]} baustellen={[{ bi: 0, titel: "Darmstadt Hbf" }]}
        onSpeichern={() => {}} onSchliessen={() => {}} adresseSuchen={async () => ({ adresse: ADR, grund: null })}/>);
    expect(html).toContain("Baustellen ohne Adresse");
    expect(html).toContain("Mitarbeiter ohne Startadresse");
    expect(html).not.toContain("Adresse gefunden:");
    expect(html).not.toContain("Adresse wird gesucht");
  });

  it("⑤ les cinq langues portent chaque libelle neuf (i18n.auto.js)", () => {
    const neu = ["Adresse wird gesucht …", "Adresse gefunden:", "Quelle: OpenStreetMap", "Keine Adresse in Deutschland gefunden für", ...new Set(Object.values(ADRESS_MOTIV_WORT))];
    const sprachen = Object.keys(uebersetzungen).filter((k) => uebersetzungen[k] && typeof uebersetzungen[k] === "object");
    expect(sprachen.length).toBeGreaterThanOrEqual(5);
    for (const s of sprachen) for (const k of neu) {
      expect(uebersetzungen[s][k], `${s} : « ${k} »`).toBeTruthy();
    }
  });

  it("⑥ le composant ne pose jamais la question a chaque frappe : la recherche part sur un signal (champ quitte)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/einsatzsteuerung/components/AdressenErfassen.jsx"), "utf8");
    expect(src).toMatch(/onBlur=\{\(\) => quittiert\(/);
    expect(src).not.toMatch(/onChange=\{[^}]*suchen\(/);
  });
});
