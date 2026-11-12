// ============================================================
//  09.11.2026 · KOMM-12 — la PHOTO et le NOM d'un groupe, côté écran.
//  Ordre de le propriétaire, relayé par A : « on doit pouvoir mettre les photos de profil
//  de groupe .. changer le nom des groupes usw ».
//   ① les groupes de Team l'avaient déjà par le menu ⋮ : le libellé dit maintenant ce que
//     la fenêtre fait, et la Gruppeninfo ouvre la MÊME fenêtre (un seul chemin, deux portes) ;
//   ② « Ganzes Team » (le groupe Dispo) n'avait RIEN côté serveur : gruppeProfil lit le profil
//     que rend la migration 20261109100000, et SANS elle garde l'écran d'avant, à la lettre ;
//   ③ la ligne de la liste et l'en-tête du fil portent le nom et la photo du groupe ;
//   ④ qui n'a pas le droit ne voit pas la porte (darf_verwalten, décidé par le serveur) ;
//   ⑤ un seul portail pour les DEUX fenêtres (le banc n301 ④ compte les portails de KommTeam).
//  Rouge avant KOMM-12. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { gruppeProfil, GRUPPE_ANZEIGE } from "../gruppe.js";
import { chatZeilen } from "../komm/kommAnsicht.js";
import { Av } from "../komm/kommTeile.jsx";

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==";
const KT = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const KM = readFileSync("src/modules/dispoteam/komm/KommMenue.jsx", "utf8");
const teamZeile = (gruppe) => chatZeilen({ gruppe, ich: { email: "a@b.c" } }).find((z) => z.id === "team");

describe("KOMM-12 · le profil d'un groupe", () => {
  it("② sans la migration, l'écran est EXACTEMENT celui d'avant", () => {
    const p = gruppeProfil(null);
    expect(p).toMatchObject({ name: GRUPPE_ANZEIGE, beschreibung: "", bild: null, darfVerwalten: false, vomServer: false });
    const z = teamZeile({ nachrichten: [], profil: p, bereit: true });
    expect(z.titel).toBe("Ganzes Team");   // le mot d'avant, pas le nom interne « Dispo »
    expect(z.bild).toBeNull();
  });

  it("② le profil du serveur est lu, rogné et borné", () => {
    const p = gruppeProfil({ name: "  Ganzes Team Josan  ", beschreibung: "  Alle Dispo-Konten  ", bild: PNG, darf_verwalten: true });
    expect(p).toMatchObject({ name: "Ganzes Team Josan", beschreibung: "Alle Dispo-Konten", bild: PNG, darfVerwalten: true, vomServer: true });
    expect(gruppeProfil({ name: "N".repeat(200) }).name).toHaveLength(80);
    expect(gruppeProfil({ beschreibung: "B".repeat(900) }).beschreibung).toHaveLength(500);
    // une « photo » qui n'est pas une image : jetée, jamais posée en fond
    for (const faux of ["https://exemple.invalid/x.png", "data:application/pdf;base64,JVBERi0=", "javascript:alert(1)", 42, {}])
      expect(gruppeProfil({ bild: faux }).bild).toBeNull();
    // un nom vide rend celui d'avant, jamais une ligne sans titre
    expect(gruppeProfil({ name: "   ", darf_verwalten: true }).name).toBe(GRUPPE_ANZEIGE);
  });

  it("③ la ligne de la liste porte le nom et la photo du groupe", () => {
    const z = teamZeile({ nachrichten: [], bereit: true, profil: gruppeProfil({ name: "Ganzes Team Josan", bild: PNG, darf_verwalten: true }) });
    expect(z.titel).toBe("Ganzes Team Josan");
    expect(z.bild).toBe(PNG);
    // et l'avatar montre la photo au lieu du pictogramme
    const avec = renderToStaticMarkup(<Av z={z} cls="sm" />);
    expect(avec).toContain("km-av-foto");
    expect(avec).toContain(PNG);
    expect(avec).not.toContain("<svg");
    const sans = renderToStaticMarkup(<Av z={{ ...z, bild: null }} cls="sm" />);
    expect(sans).toContain("<svg");
    expect(sans).not.toContain("km-av-foto");
  });

  it("① le menu ⋮ dit ce que la fenêtre fait, et la Gruppeninfo ouvre la même", () => {
    expect(KT).toContain('l: "Name & Gruppenbild ändern"');
    expect(KT).not.toContain('l: "Gruppe umbenennen"');
    // un seul calcul du droit, posé aux deux portes
    expect((KT.match(/onVerwalten=\{gruppeVerwalten\}/g) || []).length).toBe(2);
    expect(KT).toMatch(/const gruppeVerwalten = nurLesen \? null/);
    expect(KM).toContain('data-anker="team.rechts.gruppe.bearbeiten"');
    expect(KM).toMatch(/istGruppe && onVerwalten && <button/);
  });

  it("④ sans le droit, aucune porte ; ⑤ et un seul portail pour les deux fenêtres", () => {
    // le groupe Dispo : la porte suit darfVerwalten, que seul le serveur décide
    expect(KT).toMatch(/cur === FIX\.team && gruppe\.profil && gruppe\.profil\.darfVerwalten \? \(\) => setDgVerw\(true\)/);
    // un groupe de Team : son Verwalter, comme avant
    expect(KT).toMatch(/gId && gOffen && gOffen\.id === gId && gOffen\.verwalter \? \(\) => setGVerw\(true\)/);
    // la lecture seule ferme les deux d'un coup
    expect(KT).toMatch(/const gruppeVerwalten = nurLesen \? null/);
    expect((KT.match(/createPortal\(/g) || []).length).toBe(1);
    // 09.11 (le propriétaire : « changer la photo de ce groupe et le renommer », Alle Mitarbeiter) : une TROISIÈME fenêtre, même portail unique
    expect(KT).toMatch(/\(gVerw \|\| dgVerw \|\| alleVerw( \|\| weiter)?( \|\| info)?\) && !nurLesen && createPortal\(/);   // KOMM-12 ④ : « Weiterleiten » rejoint le même portail
    expect(KT).toMatch(/cur === FIX\.alle && alleProf && alleProf\.darfVerwalten \? \(\) => setAlleVerw\(true\)/);
  });

  it("l'écriture passe par les chemins du serveur, jamais par une table en direct", () => {
    const g = readFileSync("src/modules/dispoteam/gruppe.js", "utf8");
    expect(g).toContain('rpc("dispo_gruppe_profil_setzen"');
    expect(g).toMatch(/p_name: name, p_beschreibung: beschreibung, p_bild: bild, p_bild_setzen: !!bildSetzen/);
    const f = readFileSync("src/modules/dispoteam/komm/DispoGruppeProfil.jsx", "utf8");
    // 09.11 (le propriétaire : « bien cropper… ça la noircit ») : la photo passe par le recadrage (256 px, fond blanc) avant de partir
    expect(f).toMatch(/\{zuschnitt && <BildZuschnitt datei=\{zuschnitt\}[^>]*onFertig=\{zugeschnitten\}/);
    expect(f).toContain("bildGueltig(d)");                // et vérifiée, comme pour les groupes de Team
  });
});
