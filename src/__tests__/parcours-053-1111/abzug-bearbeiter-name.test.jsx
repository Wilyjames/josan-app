// P053-5 (parcours 053, 11.11.2026) — VERT : Lohn › Abzüge signe du NOM de qui tranche, jamais du mot
// « Lohnbuchhaltung ». Rouge avant la correction (LohnBereich.jsx l. 489 et l. 2799 : `tt("Lohnbuchhaltung")` en dur) ;
// banc repris de `a/parcours-053-1111` (abzug-bearbeiter-name.rouge.test.jsx), élargi aux trois sources du nom.
//
// Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ». Master, chefin et lohn ont le droit de
// couper : la ligne doit dire QUI. Ordre : ① `wer` passé par l'hôte (App.jsx) ; ② la personne de la session
// (`setVerlaufAkteur`) ; ③ le mot, en repli seulement. Données fabriquées (aucune personne réelle).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { abzugBearbeiter } from "../../modules/lohn/abzugBearbeiter.js";

const gesehen = [];
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => {
  const echt = await orig();
  return { ...echt, useLohnabzuege: (args) => { gesehen.push(args && args.bearbeiter); return echt.useLohnabzuege(args); } };
});

async function montiere(mehr) {
  const { default: LohnBereich } = await import("../../modules/lohn/components/LohnBereich.jsx");
  const { LOHN_KONFIG_Q } = await import("../../modules/lohn/hooks.js");
  queryClient.setQueryData(LOHN_KONFIG_Q.queryKey, {});   // l'écran attend sa config (kf.laedt) : on la lui donne
  const data = { stammdaten: { mitarbeiter: [], baustellen: [], funktionen: [] }, weeks: [], dispoProfiles: {} };
  const props = { data, drole: "lohn", toast: () => {}, setStammdaten: () => {}, goto: () => {}, ...mehr };
  renderToStaticMarkup(<QueryClientProvider client={queryClient}><LohnBereich {...props} /></QueryClientProvider>);
}

beforeEach(() => { gesehen.length = 0; setVerlaufAkteur(null); });

describe("P053-5 · la retenue tranchée porte le NOM de qui l'a tranchée", () => {
  it("① LohnBereich passe au hook des retenues le nom reçu de l'hôte (`wer`)", async () => {
    await montiere({ wer: "P-Rolle-Lohn" });
    expect(gesehen.length, "le hook des retenues est appelé à l'ouverture").toBeGreaterThan(0);
    expect(gesehen.every((b) => b === "P-Rolle-Lohn"), `bearbeiter reçus : ${JSON.stringify(gesehen)}`).toBe(true);
  });

  it("② sans `wer` (App.jsx ne le passe pas encore) : la personne de la session signe", async () => {
    setVerlaufAkteur({ name: "P-Rolle-Chefin", drole: "chefin" });
    await montiere({});
    expect(gesehen.length).toBeGreaterThan(0);
    expect(gesehen.every((b) => b === "P-Rolle-Chefin"), `bearbeiter reçus : ${JSON.stringify(gesehen)}`).toBe(true);
  });

  it("③ ni l'un ni l'autre : le mot « Lohnbuchhaltung », en repli seulement", async () => {
    await montiere({});
    expect(gesehen.length).toBeGreaterThan(0);
    expect(gesehen.every((b) => b === "Lohnbuchhaltung"), `bearbeiter reçus : ${JSON.stringify(gesehen)}`).toBe(true);
  });

  it("④ un rôle, un objet mort ou un identifiant brut ne signe jamais à la place d'une personne", () => {
    setVerlaufAkteur({ name: "P-Rolle-Lohn", drole: "lohn" });
    for (const faux of ["", "   ", null, undefined, "[object Object]", "0c5fz6o"]) expect(abzugBearbeiter(faux), String(faux)).toBe("P-Rolle-Lohn");
    expect(abzugBearbeiter("P-Rolle-Master")).toBe("P-Rolle-Master");
  });

  it("⑤ l'écran ne porte plus le mot en dur aux deux endroits fautifs", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(src).not.toMatch(/bearbeiter[:=]\s*\{?\s*tt\("Lohnbuchhaltung"\)/);
    expect(src.match(/abzugBearbeiter\(wer\)/g) || []).toHaveLength(2);
  });
});
