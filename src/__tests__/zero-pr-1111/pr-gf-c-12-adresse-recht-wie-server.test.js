// ============================================================
//  ZERO-PR 1111 · PR-gf-c-12 — VERT depuis le wagon m2/zero-pr-gf-c-12-1111 ; ROUGE sur la prod 32c @145305cc56.
//  Faute tranchée par M2.chef-serveur (bus 20261111T092622Z-M2_s-droits-M1_c-divers1-vbbq) : le serveur ne change pas
//  (20261031146100:61-65 — la Feldgruppe app:stammdaten « baustellen_adresse » s'ouvre par le droit
//  baustellen.adresse_bearbeiten OU par un Bereich de « stamm » : plan, verwaltung, stammdaten_import) ;
//  l'écran (baustellenAdressen.js:23-24) n'écoutait que le droit : droit retiré à la Geschäftsführung,
//  l'écran disait « Nur lesen » alors que le serveur acceptait (200, sonde gf-c-12 de m2/p-gf-c-1111).
//  Attendu : l'écran dit la règle du serveur. La sonde profil gf-c-12 (« le serveur refuse ») reste rouge
//  par construction : elle demandait l'autre sens, écarté par la décision.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { darfBaustellenAdresseBearbeiten, BAUSTELLEN_ADRESSE_RECHT } from "../../modules/stammdaten/baustellenAdressen.js";
import { darfSchreiben, setSchreibRechteAktuell } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";

afterEach(() => { setRechteZeilen(null); setSchreibRechteAktuell(null); });
const nurAdmin = () => setRechteZeilen([{ rolle: "administrator", permission: BAUSTELLEN_ADRESSE_RECHT }]);

describe("PR-gf-c-12 · Baustellen-Adressen : l'écran juge comme le serveur", () => {
  it("droit retiré, Bereich plan gardé (Geschäftsführung) : l'écran écrit, comme le serveur (200)", () => {
    nurAdmin();
    expect(darfSchreiben("plan", "chefin", null)).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("chefin")).toBe(true);
  });
  it("droit retiré et aucun Bereich de « stamm » : nur lesen, comme le serveur", () => {
    nurAdmin();
    expect(["plan", "verwaltung", "stammdaten_import"].some((b) => darfSchreiben(b, "unterkunft", null))).toBe(false);
    expect(darfBaustellenAdresseBearbeiten("unterkunft")).toBe(false);
  });
  it("le Bereich retiré par la surcharge des Stammdaten ferme aussi l'écran (sans le droit)", () => {
    nurAdmin();
    setSchreibRechteAktuell({ plan: ["master"], verwaltung: ["master"], stammdaten_import: ["master"] });
    expect(darfBaustellenAdresseBearbeiten("chefin")).toBe(false);
  });
  it("profil vide : jamais", () => {
    expect(darfBaustellenAdresseBearbeiten("")).toBe(false);
  });
});
