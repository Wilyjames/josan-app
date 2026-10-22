// ============================================================
//  SIM5 · S025 · LE CHAMP « FUNKTION JE SCHICHT » N'AVAIT AUCUNE ANCRE
//  (22.10.2026, ligne O5).
//
//  CE QUI L'A FAIT ÉCRIRE. L'étape S025 du Soll (« Projektmanager → projet C
//  → Machbarkeit prüfen », paket/02-SOLL-144-ETAPES.json) demande de
//  renseigner « la période, les fonctions et les besoins » AVANT de lancer
//  l'examen. Le train LN ne pouvait pas la jouer : les quatre premiers champs
//  de `machbarkeit.anfrage` sont des `<input>` que leur `<label>` nomme, mais
//  la fonction est une `JosanWahl`, qui ne rend PAS un `<select>` : elle rend
//  un `<button class="jw-knopf">` et une feuille `role="listbox"`. Aucun
//  `selectOption` ne la remplit, et son `<label>` enveloppe DEUX champs (la
//  fonction et l'Anzahl), si bien qu'un libellé ne la désigne pas non plus.
//  Elle ne portait aucun `data-anker` : le seul chemin qui restait était le
//  libellé traduit, et un libellé change de langue.
//
//  LA RÈGLE DE LA MAISON, et c'est elle qu'on répare : une ancre naît avec sa
//  vue, et la mesure se fait par ancre, pas par mot
//  ([[une-ancre-tor-nait-avec-sa-vue]], [[couverture-par-ancre-pas-par-mot]]).
//
//  LE NOM. `machbarkeit.funktion-${i}`, dans la grammaire que ce panneau tient
//  déjà : préfixe de l'écran, nom de la chose, indice de la ligne répétée,
//  exactement comme `machbarkeit.zeile-0` et `machbarkeit.annehmen-0`, et
//  comme le banc de rendu l'exige en S7 (`/^machbarkeit\.[a-z.]+(-([0-9]|[ABC]))?$/`).
//  La première ligne de fonction existe toujours (`anfrageAus` en pose une) :
//  `machbarkeit.funktion-0` est donc atteignable dès l'ouverture du panneau.
//
//  CE QUE CE BANC NE PROUVE PAS : aucun pixel, aucun clic. Un banc n'est pas
//  un navigateur ; la preuve d'écran reste à la ligne de mesure.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import MachbarkeitPanel from "../components/MachbarkeitPanel.jsx";
import { MACHBARKEIT_ANKER_GABARIT } from "../../../lib/zwilling/anker.js";
import { welt } from "../../../lib/zwilling/__tests__/_musterstadt-welt.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const RACINE = join(HIER, "..", "..", "..", "..");
const PANEL = readFileSync(join(HIER, "..", "components", "MachbarkeitPanel.jsx"), "utf8");
const REGISTER = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "schirme-nach-abbildung.json"), "utf8"));

const PRAEFIX = "machbarkeit.funktion-";
const ERSTE = PRAEFIX + "0";
const ancren = (html) => [...String(html).matchAll(/data-anker="([^"]*)"/g)].map((m) => m[1]);

const projektVon = (w) => ({ id: "p-muster-42", titel: "Auftrag A-MUSTER-42", kunde: "Muster AG",
  preise: { ...w.preise.projekt.preise }, baustellen: ["Musterstadt"], varianten: [] });

function rendu() {
  const w = welt();
  queryClient.clear();
  queryClient.setQueryData(["verwaltung", "uebersicht"], { maDokumente: [], dokumentTypen: [], schulungen: [] });
  queryClient.setQueryData(["material", "inventar"], { ...w.material });
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MachbarkeitPanel projekt={projektVon(w)} weeks={w.weeks} sd={{ ...w.sd, verbrauch: 8, preis: 1.875 }}
        drole="chefin" toast={() => {}} />
    </QueryClientProvider>);
}

describe("SIM5 · S025 · le champ « Funktion je Schicht » se désigne par une ancre", () => {
  it("① à l'ouverture du panneau, la première ligne de fonction porte son ancre", () => {
    const a = ancren(rendu());
    expect(a, `${ERSTE} manque : S025 ne peut pas renseigner les fonctions`).toContain(ERSTE);
    // et les ancres que le panneau portait déjà n'ont pas bougé
    for (const x of ["machbarkeit.panel", "machbarkeit.anfrage", "machbarkeit.pruefen"]) expect(a, x).toContain(x);
  });

  it("② l'ancre est sur le CHAMP lui-même, le bouton de la JosanWahl, pas sur son étiquette", () => {
    // Une ancre posée sur le `<label>` laisserait le joueur cliquer à côté de
    // la liste : c'est le bouton qui ouvre la feuille des options.
    expect(rendu(), "l'ancre doit voyager jusqu'au <button class=\"jw-knopf\">")
      .toMatch(new RegExp(`<button[^>]*class="jw-knopf"[^>]*data-anker="${ERSTE.replace(".", "\\.")}"`));
  });

  it("③ une seconde ligne de fonction prend l'indice suivant (gabarit, pas littéral)", () => {
    // Le champ vit dans un `.map()` : une ancre littérale se dédoublerait au
    // premier clic sur « ➕ Funktion », et deux éléments du même nom ne
    // désignent plus rien.
    expect(PANEL, "le gabarit doit être écrit sur l'indice de la ligne")
      .toMatch(/data-anker=\{`machbarkeit\.funktion-\$\{i\}`\}/);
  });

  it("④ la maison l'inscrit là où elle inscrit ses gabarits : la liste partagée et le registre", () => {
    expect(MACHBARKEIT_ANKER_GABARIT.map((g) => g.praefix), "src/lib/zwilling/anker.js").toContain(PRAEFIX);
    const g = MACHBARKEIT_ANKER_GABARIT.find((x) => x.praefix === PRAEFIX);
    expect(g.beispiel).toBe(ERSTE);
    expect(String(g.was).trim(), "un gabarit dit ce qu'il désigne").not.toBe("");
    const schirm = (REGISTER.schirme || []).find((s) => s.id === "machbarkeit");
    expect(schirm, "l'écran machbarkeit est au registre").toBeTruthy();
    expect((schirm.ankerGabarit || []).map((x) => x.praefix),
      "src/diagnose/schirme-nach-abbildung.json, réécrit par scripts/v10/register-schirme-p5.mjs").toContain(PRAEFIX);
  });

  it("⑤ le nom tient la grammaire du panneau, et aucun autre écran ne le porte", () => {
    expect(ERSTE).toMatch(/^machbarkeit\.[a-z.]+(-([0-9]|[ABC]))?$/);
    const ailleurs = (REGISTER.schirme || [])
      .filter((s) => s.id !== "machbarkeit")
      .filter((s) => (s.anker || []).some((x) => String(x).startsWith(PRAEFIX))
        || (s.ankerGabarit || []).some((x) => String(x.praefix).startsWith(PRAEFIX)));
    expect(ailleurs.map((s) => s.id), "ce préfixe n'appartient qu'à machbarkeit").toEqual([]);
  });
});
