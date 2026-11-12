// ============================================================
//  PR-gf-c-06 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU.
//  Projekte › Projekt › SOLL : « Personal (Soll, frei) », « Anforderungen der
//  Maßnahme (frei) » et « Material (Soll) » sont des champs non contrôlés
//  (`defaultValue`) dont le `onBlur` écrit TOUJOURS `e.target.value`.
//  A a le projet ouvert ; B change « Anforderungen » ; A traverse le champ au
//  Tab (ou clique dedans et ressort) sans rien taper : l'ancien texte de A part
//  et écrase celui de B, avec une ligne « projekt_geaendert » signée A. Même
//  chose avec deux onglets du même utilisateur.
//  La garde `unveraendert` de `aendern` (repository.js:388) compare au MAGASIN :
//  l'ancien texte en diffère, donc il est écrit — elle ne protège pas.
//
//  Cause : src/modules/projekte/components/ProjekteBereich.jsx:846, :849 (et le
//  bloc sollMaterial plus bas) — `onBlur={(e) => sollSetzen({ … : e.target.value })}`.
//  À verdir : `onBlur={(e) => { if (e.target.value !== e.target.defaultValue) sollSetzen({ … }); }}`
//  (un champ non touché n'écrit rien), plus `key={projekt.id + ":" + valeur}` pour
//  re-semer le champ hors focus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { projekteRepository } from "../../modules/projekte/repository.js";
import { PROJEKTE_KEY } from "../../modules/projekte/logic.js";

const ECRAN = readFileSync(new URL("../../modules/projekte/components/ProjekteBereich.jsx", import.meta.url), "utf8");
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("PR-gf-c-06 · un champ SOLL non touché n'écrit rien", () => {
  it("témoin : la porte ne protège pas — le blur périmé de A écrase la saisie de B", async () => {
    const p = await projekteRepository.anlegen({ titel: "Maßnahme (erfunden)", kunde: "K", pnr: "P1" }, "A");
    await projekteRepository.aendern(p.id, { anforderungen: "alt" }, "A");       // A voit « alt »
    await projekteRepository.aendern(p.id, { anforderungen: "neu von B" }, "B"); // B corrige
    await projekteRepository.aendern(p.id, { anforderungen: "alt" }, "A");       // ce que le blur de A envoie aujourd'hui
    expect((await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id).anforderungen).toBe("alt");   // la porte l'accepte : c'est à l'écran de se taire
  });
  it("l'écran n'envoie pas la valeur d'un champ libre que personne n'a touché", () => {
    const nackt = ECRAN.match(/onBlur=\{\(e\) => sollSetzen\(\{ (sollPersonal|anforderungen|sollMaterial): e\.target\.value \}\)\}/g) || [];
    expect(nackt).toEqual([]);
  });
});
