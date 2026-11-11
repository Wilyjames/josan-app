// ============================================================
//  mod-tutorial-1111 · LES CHAPITRES RÉÉCRITS LE 11.11.2026 NE REVIENNENT PAS
//  AUX ANCRES D'HIER.
//
//  Le banc du moteur vérifie qu'une ancre existe dans la SOURCE. Ce n'est pas
//  assez : une ancre peut vivre dans un fichier que l'écran d'aujourd'hui ne
//  monte plus (l'ancienne Mappe du Mitarbeiter), dans un bloc replié, sur un
//  autre onglet. La mesure à l'écran est faite par `rejouer-les-chapitres.mjs`
//  (ce dossier : navigateur + serveur de dev, sortie 1 s'il reste une étape
//  sans élément). Ce banc, lui, garde SANS navigateur ce que la mesure a
//  établi : les ancres mesurées ABSENTES de l'écran du chapitre n'y reviennent
//  pas, et un chapitre dont l'élément vit dans un bloc replié commence par
//  l'ouvrir.
// ============================================================
import { describe, expect, it } from "vitest";
import { alleKapitel, kapitelNach } from "../../lib/tutorial/kapitel/index.js";
import { kapitelPruefen, kapitelAnker } from "../../lib/tutorial/lauf.js";

/** Mesuré le 11.11.2026 : préfixes ou ancres que l'écran du profil ne rend plus. */
const NICHT_MEHR_AUF_DEM_SCHIRM = {
  mitarbeiter: [
    /^sakra-mappe-(kopf|zeit|treffpunkt|funktion|kopfpunkte|dokumente|chat-oeffnen|material-|einweisung-|nachweis-|kontakt|kunde)/,
    /^ma-plan-naechste$/, /^bestaetigung\.(zeile|nein)$/, /^ma-antrag-/, /^ma-material-scan$/, /^push\.aktivieren$/,
  ],
};

describe("les chapitres du Mitarbeiter décrivent l'app d'aujourd'hui", () => {
  const kap = alleKapitel().filter((k) => k.profil === "mitarbeiter");
  it("témoin : il y a bien neuf chapitres, tous bien formés", () => {
    expect(kap.length).toBe(9);
    for (const k of kap) expect(kapitelPruefen(k), k.id).toBeNull();
  });
  it("aucune ancre mesurée absente de son écran n'y revient", () => {
    const zurueck = [];
    for (const k of kap) for (const a of kapitelAnker(k)) if (NICHT_MEHR_AUF_DEM_SCHIRM.mitarbeiter.some((r) => r.test(a))) zurueck.push(k.id + " → " + a);
    expect(zurueck).toEqual([]);
  });
  it("aucun chapitre ne s'ouvre par un onglet que la barre n'a plus (« antr »)", () => {
    // La barre d'aujourd'hui : Heute, Plan, Stunden, Team (chat), Tank, Material ; le Profil par le menu de l'avatar.
    const offen = new Set(["heute", "plan", "stunden", "chat", "tank", "material", "profil"]);
    for (const k of kap) expect(offen.has(k.sicht), k.id + " → " + k.sicht).toBe(true);
  });
  it("« Anträge » passe par Team, et sa première étape ouvre la feuille", () => {
    const k = kapitelNach("mitarbeiter", "ma-antraege");
    expect(k.sicht).toBe("chat");
    expect(k.schritte[0]).toMatchObject({ anker: "ma-team-b1.antraege", geste: "tippen", beweis: { art: "anker_da", anker: "ma-einreichen.blatt" } });
  });
  it("« Mein Plan » ouvre une Schicht avant d'en montrer le détail", () => {
    const k = kapitelNach("mitarbeiter", "ma-plan");
    const i = k.schritte.findIndex((s) => s.anker === "ma-plan-schicht");
    expect(i).toBeGreaterThan(0);
    expect(k.schritte[i - 1]).toMatchObject({ anker: "ma-plan-karte", geste: "tippen" });
  });
});
