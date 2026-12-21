// MA-C2 · Einreichen : la feuille et les formulaires de la palette, et leurs allers-retours.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { EINREICHEN } from "../../chat/einreichen.js";
import { c2Eintrag, c2ProblemZiel, antragWerte, C2_ANTRAG_TYPEN, PROBLEM_KATEGORIEN, EINGANG_ART } from "../ma-c2-verdrahtung.js";
import { C2ProblemWahl } from "../MaC2ProblemWahl.jsx";
import MaC2EinreichenBlatt from "../MaC2EinreichenBlatt.jsx";
import MaC2Antrag from "../MaC2Antrag.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const MODUL = join(ICI, "..");
const lies = (p) => readFileSync(p, "utf8");
const quellen = readdirSync(MODUL).filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => [f, lies(join(MODUL, f))]);
const formulaire = (werte) => ({ querySelector: (sel) => (sel === "#wf-file" ? { files: [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null)) });

describe("MA-C2 · Einreichen sur la palette", () => {
  it("① chaque tuile et chaque ligne de la feuille rend une entrée de prod", () => {
    for (const k of ["ln", "tank", "krank", "urlaub", "tausch", "problem", "material", "vorschuss", "gespraech", "sonst"]) expect(c2Eintrag(k, EINREICHEN), k).toBeTruthy();
    expect(c2Eintrag("krank", EINREICHEN).formular).toEqual({ modal: "krank" });
  });
  it("② TK-03 aller-retour : Tankbeleg ouvre l'onglet Tank (formulaire Beleg), plus le fil Kraftstoff", () => {
    const e = c2Eintrag("tank", EINREICHEN);
    expect(e.id).toBe("tankbeleg");
    expect(e.formular).toEqual({ tab: "tank" });
    expect(EINREICHEN.find((x) => x.id === "tankbeleg").formular).toBeUndefined(); // la table de prod reste intacte
  });
  it("③ les valeurs lues dans le formulaire sont celles qu'AntragModal envoyait", () => {
    expect(antragWerte("krank", formulaire({ "wf-von": "2026-11-09", "wf-bis": "2026-11-11", "wf-bem": "Arzt" }))).toMatchObject({ von: "2026-11-09", bis: "2026-11-11", detail: "Arzt" });
    expect(antragWerte("vorschuss", formulaire({ "wf-betrag": "1.200,50 €", "wf-grund": "Kaution" }))).toMatchObject({ betrag: "1200.50", detail: "Kaution" });
    expect(antragWerte("sonstige", formulaire({ "wf-anl": "Hose 52" })).detail).toBe("Hose 52");
    expect(antragWerte("gespraech", formulaire({ "wf-thema": "Einsatz" })).detail).toBe("Einsatz");
  });
  it("④ la feuille et les formulaires portent les classes de la palette (mx-), sans reste du prototype", () => {
    const blatt = renderToStaticMarkup(<MaC2EinreichenBlatt onWahl={() => {}} />);
    expect(blatt).toContain('class="mx-scrim on"');
    expect(blatt).toContain("mx-sheet on");
    expect(blatt).not.toMatch(/class="(?:[^"]* )?(c2|md)-/);                      // m3 : la feuille aussi
    const lecture = renderToStaticMarkup(<MaC2EinreichenBlatt nurLesen onWahl={() => {}} />);
    // règle viewAs de A (08.11) : une action impossible sous nurLesen est ABSENTE (plus de bouton « disabled »)
    expect((lecture.match(/data-a="w-form"/g) || []).length).toBe(0);
    // lien direct sous nurLesen : UNE ligne, ni intro ni titre de section au-dessus de listes vides (C aztw / k4 ti4p)
    expect(lecture).toContain("In der Nur-Ansicht kann nichts eingereicht werden");
    for (const t of ["Häufig", "Weitere Anträge", "Schicht &amp; Baustelle", "Alles geht direkt", "mx-eg-h", "mx-hint2"]) expect(lecture, t).not.toContain(t);
    for (const t of ["Häufig", "Weitere Anträge", "Alles geht direkt"]) expect(blatt, t).toContain(t);          // mutant : sans nurLesen, ils sont là
    expect(blatt).not.toContain("In der Nur-Ansicht kann nichts eingereicht werden");
    expect((blatt.match(/data-a="w-form"/g) || []).length).toBe(10);
    expect((blatt.match(/data-a="w-form"[^>]*disabled=""/g) || []).length).toBe(0);
    for (const t of C2_ANTRAG_TYPEN) {
      const h = renderToStaticMarkup(<MaC2Antrag typ={t} onClose={() => {}} onSubmit={() => {}} />);
      expect(h, t).toContain('data-anker="antrag.' + t + '"');
      expect(h, t).toMatch(/<form[^>]*id="wform"/);
      expect(h, t).not.toMatch(/class="(?:[^"]* )?(c2|md)-/);
    }
    expect(renderToStaticMarkup(<MaC2Antrag typ="urlaub" onClose={() => {}} onSubmit={() => {}} />)).toBe(""); // Urlaub reste sur AntragModal
  });
  it("⑤ aucune couleur en dur, aucune lecture d'identité dans le module", () => {
    for (const [f, s] of quellen) {
      expect(s, f).not.toMatch(/(?<![\w&])#[0-9a-fA-F]{6}\b/);
      expect(s, f).not.toMatch(/auth\.uid|getUser\(|getSession\(/);
    }
  });
  it("⑥ App.jsx : la ligne de montage bascule sur place, AntragModal reste en repli, 22520 lignes", () => {
    const app = lies(join(ICI, "../../../legacy/App.jsx"));
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toMatch(/\{modal&&MQ_EINR\.antrag&&C2_ANTRAG_TYPEN\.includes\(modal\)&&<MaC2Antrag /);
    expect(app).toMatch(/\{modal&&!\(MQ_EINR\.antrag&&C2_ANTRAG_TYPEN\.includes\(modal\)\)&&<AntragModal /);
    expect(app).toMatch(/function AntragModal\(/);
  });
  it("⑦ EI-07 / FZ-05 aller-retour : chaque catégorie de Problem mène au geste existant, aucun chemin neuf", () => {
    expect(PROBLEM_KATEGORIEN.map((c) => c.k)).toEqual(["baustelle", "unterkunft", "fahrzeug", "material", "abweichung"]);
    expect(c2ProblemZiel("baustelle", EINREICHEN).formular).toEqual({ faden: "disposition", topic: "problem" });
    expect(c2ProblemZiel("material", EINREICHEN).id).toBe("material");
    expect(c2ProblemZiel("fahrzeug", EINREICHEN).formular).toEqual({ tab: "profil" });    // MaFahrzeugPanel « Panne melden »
    expect(c2ProblemZiel("unterkunft", EINREICHEN).formular).toEqual({ tab: "profil" });  // MaUnterkunftPanel « Problem melden »
    expect(c2ProblemZiel("abweichung", EINREICHEN).formular).toEqual({ tab: "heute" });   // MaAbweichungMelden
    expect(c2ProblemZiel("x", EINREICHEN)).toBeNull();
    const h = renderToStaticMarkup(<C2ProblemWahl onAktion={() => {}} nurLesen />);
    expect(h).toContain("mx-sheet on");
    expect((h.match(/data-a="w-problem"/g) || []).length).toBe(0);   // lecture seule : les 5 catégories sont absentes
    expect(h).toContain("In der Nur-Ansicht kann nichts eingereicht werden");
    expect(h).not.toContain("mx-rows"); expect(h).not.toContain("Bei Unfall");
    expect((renderToStaticMarkup(<C2ProblemWahl onAktion={() => {}} />).match(/data-a="w-problem"/g) || []).length).toBe(5);
  });
  it("⑧ NO-06 aller-retour : un dépôt accepté s'annonce à team_eingang_melden, un refus ne s'annonce pas", () => {
    const app = lies(join(ICI, "../../../legacy/App.jsx"));
    const zeilen = app.split("\n");
    const i = zeilen.findIndex((z) => z.includes("teamServer.eingangMelden("));
    expect(i).toBeGreaterThan(0);
    expect(zeilen[i]).toBe('      setModal(null);if(!viewAs)teamServer.eingangMelden(antragId,EINGANG_ART[typ]||typ,antragId).catch(e=>console.warn("[eingang]",e));');
    // la ligne d'avant porte les refus de la porte (!ok, doppelt) : ils sortent AVANT l'annonce
    expect(zeilen[i - 1]).toMatch(/if\(!tor\.ok\)\{toast\([^;]*\);(if\(!FIX4\(\)\)setModal\(null\);)?return\{ok:false,[^;]*;\}if\(tor\.doppelt\)\{setModal\(null\);return\{ok:true,doppelt:true\};\}/);   // ma-audit-fix-1208 (G1) : la porte rend un verdict ; le refus sort toujours AVANT l'annonce ; fusion train-1208c : la tranche 4 (FIX4) décide de la fermeture
    expect(zeilen.slice(i - 4, i).join("\n")).toMatch(/if\(tor\.konflikt\)/);
    expect(app.split("teamServer.eingangMelden(").length - 1).toBe(1); // un seul appel, aucun chemin parallèle
    // m1 (0huc) : sous viewAs, aucun appel (la RPC n'accepte qu'une session MA) ; viewAs est un prop de MA
    expect(app).toMatch(/^function MA\(\{[^)]*\bviewAs\b/m);
    // chaque typ d'Antrag a une Art connue de team_einreichen_ziel (migration t2b)
    const mig = lies(join(ICI, "../../../../supabase/migrations/20261108202000_team_t2b_einreichen_ziel_bauleitung.sql"));
    for (const t of ["krank", "urlaub", "gespraech", "vorschuss", "sonstige", "tausch"]) expect(mig, t).toContain("('" + (EINGANG_ART[t] || t) + "'");
  });
  it("⑨ T1 (C.rel-css 1fch) : aucune date figée ; Senden hors du formulaire qui défile", () => {
    for (const t of C2_ANTRAG_TYPEN) {
      const h = renderToStaticMarkup(<MaC2Antrag typ={t} onClose={() => {}} onSubmit={() => {}} />);
      expect(h, t).not.toMatch(/value="\d{4}-\d{2}-\d{2}"/);                      // B1 : « von » vide, comme AntragModal
      expect(h, t).not.toMatch(/>Montag<|1 Tag · Arbeitstag/);
      const form = h.slice(h.indexOf("<form"), h.indexOf("</form>"));
      expect(form, t).not.toContain('type="submit"');                                // M1 : le pied n'est plus dans le form
      expect(h, t).toMatch(/<\/form><div class="mx-sh-f">[\s\S]*type="submit" form="wform"/);
      expect(h, t).not.toContain("mx-sheet on mx-sh-b");                             // seule la form défile
    }
  });
});

