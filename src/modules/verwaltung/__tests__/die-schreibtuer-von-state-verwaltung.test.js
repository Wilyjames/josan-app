// ============================================================
//  LA PORTE D'ÉCRITURE DE state:verwaltung — n°403, part restante (K-1355).
//
//  K-0166 avait mesuré en production qu'un rôle kraftstoff ÉCRIVAIT
//  state:verwaltung par REST (POST → 201) alors qu'aucun écran de ce
//  territoire ne lui est ouvert. n°403 a fermé la LECTURE de la part
//  sensible ; cette suite ferme l'ÉCRITURE.
//
//  CE BANC LIT LE TEXTE DE LA MIGRATION ET LA MATRICE DES RÔLES, jamais un
//  résumé : il tient la CHAÎNE entre les deux. Si demain un rôle reçoit un
//  écran qui écrit ce territoire sans recevoir la permission, ⑤ tombe — et
//  c'est exactement la faute qu'on ne veut pas revoir : un droit d'écran qui
//  n'a pas son droit de porte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit, comme les autres bancs qui lisent le dépôt
// (stammdaten, n324, n149). Sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { DISPO_ALLOW, darfSchreiben } from "../../../lib/roles.js";

const SQL = readFileSync(
  join(process.cwd(), "supabase", "migrations", "20260902180000_n403_suite_schreibrecht.sql"),
  "utf8",
);

// Les rôles de la base à qui la migration donne l'écriture.
const SCHREIBER = ["administrator", "geschaeftsfuehrung", "verwaltung", "einsatzleiter", "einsatzplaner", "teamleiter", "lohn"];
// Les rôles nommément fermés — kraftstoff est celui de la mesure de K-0166.
const GESCHLOSSEN = ["kraftstoff", "fuhrpark", "statistiker", "materialwirtschaft", "ln_manager", "projektmanager", "unterkunft", "fahrgemeinschaft", "mitarbeiter"];
// Le nom d'un rôle côté écran n'est pas son nom côté base.
const DROLE_ZU_ROLLE = {
  master: "administrator", chefin: "geschaeftsfuehrung", verwaltung: "verwaltung",
  einsatzleiter: "einsatzleiter", teamleiter: "teamleiter", lohn: "lohn",
};
// Les vues qui écrivent state:verwaltung SANS autre garde que la vue elle-même.
// `abwesenheiten` n'y est pas : son geste d'écriture (einsatzFreigabeEntscheiden)
// porte sa propre garde `darfEntscheiden`, mesurée dans AbwesenheitenView.jsx.
const SCHREIB_VIEWS = ["dokumente", "medizinisch", "schulungen", "urlaubverw", "kosten", "psakleidung", "stamm", "antr"];

describe("n°403, part restante — la porte d'écriture de state:verwaltung", () => {
  it("① la permission verwaltung.write est posée pour les sept rôles qui ont un écran d'écriture, et pour eux seuls", () => {
    const bloc = SQL.slice(SQL.indexOf("insert into public.role_permissions"), SQL.indexOf("on conflict do nothing"));
    const genannt = [...bloc.matchAll(/\('([a-z_]+)',\s*'verwaltung\.write'\)/g)].map((m) => m[1]);
    expect(genannt.sort()).toEqual([...SCHREIBER].sort());
  });

  it("② aucun des neuf rôles fermés ne reçoit l'écriture — kraftstoff, la mesure de K-0166, en tête", () => {
    for (const r of GESCHLOSSEN) expect(SQL).not.toMatch(new RegExp(`\\('${r}',\\s*'verwaltung\\.write'\\)`));
  });

  it("③ le prédicat d'écriture existe, ne juge QUE state:verwaltung, et retombe sur la lecture pour tout le reste", () => {
    expect(SQL).toMatch(/create or replace function public\.app_state_schreibbar\(p_key text\)/);
    expect(SQL).toMatch(/when p_key = 'state:verwaltung' then public\.authorize\('verwaltung\.write'\)/);
    expect(SQL).toMatch(/else public\.app_state_lesbar\(p_key\)/);
  });

  it("④ les deux portes d'écriture sont ALTÉRÉES (jamais détruites), la porte de lecture n'est pas touchée", () => {
    expect(SQL).toMatch(/alter policy app_state_aendern on public\.app_state\s+using \(public\.app_state_schreibbar\(key\)\)/);
    expect(SQL).toMatch(/alter policy app_state_einfuegen on public\.app_state\s+with check \(public\.app_state_schreibbar\(key\)\)/);
    expect(SQL).not.toMatch(/drop policy/i);
    expect(SQL).not.toMatch(/app_state_lesen/);
  });

  // ============================================================
  //  07.10.2026 — TENIR L'ÉCRAN ET Y ÉCRIRE SONT DEUX CHOSES.
  //
  //  Le lot Q1 ouvre `dokumente`, `schulungen` et `psakleidung` au
  //  Qualitätsmanagement, EN LECTURE : ordre de le propriétaire, « il doit avoir
  //  l acces egalement a document & scheine ». Il n'a pas le domaine
  //  `verwaltung`, donc pas la permission serveur `verwaltung.write`, et
  //  c'est exactement ce qu'il faut : il lit la validité des pièces, il ne
  //  touche pas la Personalakte.
  //
  //  Tel qu'il était écrit, ce contrôle disait « qui voit écrit ». C'était
  //  vrai tant qu'aucun profil ne regardait sans écrire ; il aurait fallu,
  //  pour le satisfaire, donner au Qualitätsmanagement un droit d'écriture
  //  dont personne ne veut. La chaîne qu'il faut garder est celle-ci : qui
  //  peut ÉCRIRE dans l'app doit pouvoir écrire sur le SERVEUR. La matrice
  //  répond à la première question (`darfSchreiben`), la table SQL à la
  //  seconde, et l'écart entre les deux est le seul vrai défaut.
  // ============================================================
  it("⑤ LA CHAÎNE : tout rôle qui ÉCRIT dans l'app tient aussi la permission serveur", () => {
    const manque = [];
    for (const [drole, views] of Object.entries(DISPO_ALLOW)) {
      if (!SCHREIB_VIEWS.some((v) => views.includes(v))) continue;
      // La question est le DROIT, pas l'écran : un profil qui ne peut pas
      // écrire le domaine n'a aucun besoin de la permission serveur.
      if (!darfSchreiben("verwaltung", drole, null)) continue;
      const rolle = DROLE_ZU_ROLLE[drole];
      if (!rolle || !SCHREIBER.includes(rolle)) manque.push(`${drole} (${rolle || "aucun rôle de base connu"})`);
    }
    expect(manque).toEqual([]);
  });

  it("⑤ bis LE TÉMOIN : un profil qui tient l'écran SANS le droit existe, et il est nommé", () => {
    // Sans ce témoin, ⑤ passerait aussi le jour où plus personne n'écrirait
    // — un vert qui ne mesure aucun monde. Le Qualitätsmanagement voit les
    // Scheine depuis le 07.10 et n'écrit pas dans la Verwaltung.
    expect(DISPO_ALLOW.qm).toContain("dokumente");
    expect(darfSchreiben("verwaltung", "qm", null)).toBe(false);
  });

  it("⑥ et l'inverse : aucun rôle fermé ne tient l'un de ces écrans", () => {
    const zuviel = [];
    for (const [drole, views] of Object.entries(DISPO_ALLOW)) {
      const rolle = DROLE_ZU_ROLLE[drole];
      if (rolle && SCHREIBER.includes(rolle)) continue;
      // Même distinction qu'en ⑤ : voir n'est pas écrire. Le profil qui n'a
      // pas le droit ne « tient » pas l'écran au sens de ce contrôle.
      if (!darfSchreiben("verwaltung", drole, null)) continue;
      const trouve = SCHREIB_VIEWS.filter((v) => views.includes(v));
      if (trouve.length) zuviel.push(`${drole} : ${trouve.join(", ")}`);
    }
    expect(zuviel).toEqual([]);
  });

  it("⑦ la serrure de la paie n'est pas touchée — Q23 attend le propriétaire, pas cette migration", () => {
    expect(SQL).not.toMatch(/lohn\.select/);
    expect(SQL).not.toMatch(/app_state_ist_lohn/);
  });
});
