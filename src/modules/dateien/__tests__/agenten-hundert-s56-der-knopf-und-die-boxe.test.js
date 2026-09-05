// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC · S56.
//
//  « Die falsch einsortierte Datei ». Le 56.fix.json porte trois lignes de
//  `repariert`. LA PREMIÈRE — la porte `fotoVerschieben` — est tenue par un
//  vrai banc (`agenten-szenario-s56-…`, 15 mesures sur le magasin). LES DEUX
//  AUTRES, toutes deux d'ÉCRAN, ne le sont par rien :
//
//   ② le bouton « ↪ verschieben » sur chaque vignette du Postfach —
//     beweis : « eslint propre ; data-testid foto-verschieben-<id>,
//     foto-ziel-<id>, foto-umzug-ok-<id> posés pour que la sonde SCHIRM
//     puisse rejouer l'acte du 21.09 08:40 ».
//   ③ la boîte de suppression nomme « nom de fichier + date + auteur » —
//     beweis : « dateLabel(new Date(f.ts)) + f.von joints au nom ; eslint
//     propre ».
//
//  Les deux preuves sont des promesses faites à une sonde que la décision du
//  05.09 (11 h 30, Wilfrid) ne rejouera pas : « tout ce qui reste se fait À
//  BLANC […] jamais sur l'application ». Une porte sans bouton reste une porte
//  fermée : le geste du scénario — Nadja reclasse, le lundi 21.09 à 08:40, la
//  photo du carton qui appartient au Postfach de la Brücke — passe par
//  L'ÉCRAN. C'est lui que ce banc tient, sans navigateur, sur le texte de la
//  source.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import auto from "../../../i18n.auto.js";

const ECRAN = readFileSync(new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("S56 ② — le bouton du déménagement existe, sur la vignette", () => {
  it("chaque photo porte son « ↪ verschieben », et son repère nommé", () => {
    expect(ECRAN).toContain('data-testid={"foto-verschieben-" + f.id}');
    expect(ECRAN).toContain('↪ {tt("verschieben")}');
  });

  it("le choix de la Baustelle d'arrivée EXCLUT le Kasten où l'on est", () => {
    // Déménager une pièce chez elle-même n'est pas un geste : la liste ne le
    // propose pas, et la porte le refuse aussi (banc de scénario ⑩).
    expect(ECRAN).toContain("const umzugZiele = useMemo(");
    expect(ECRAN).toContain("baustellen.filter((b) => b.key !== (kasten && kasten.key))");
    expect(ECRAN).toContain('data-testid={"foto-ziel-" + f.id}');
    expect(ECRAN).toContain('data-testid={"foto-umzug-ok-" + f.id}');
  });

  it("le bouton n'apparaît QUE s'il y a un ailleurs, et que l'on a le droit d'écrire", () => {
    // Un bouton qui existe et ne peut rien faire est un mensonge d'écran
    // (n°403) : sans autre Kasten au plan, il n'y a rien à proposer.
    expect(ECRAN).toContain("{canFoto && kannSchreiben && !!umzugZiele.length &&");
  });

  it("le geste est une DÉCISION : la boîte nomme les DEUX chantiers et exige le motif", () => {
    expect(ECRAN).toContain('titel: tt("Foto in ein anderes Baustellen-Postfach verschieben?")');
    expect(ECRAN).toContain("details: `${kasten.title} → ${ziel.title}\\n`");
    expect(ECRAN).toContain('eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }');
    expect(ECRAN).toContain('okLabel: tt("Verschieben")');
  });

  it("et la boîte PROMET ce que la porte tient : même auteur, même heure, deux compteurs", () => {
    // La phrase de la boîte et le comportement de `fotoVerschieben` disent la
    // même chose. Si l'une changeait sans l'autre, l'écran mentirait.
    expect(ECRAN).toContain(
      "Das Foto behält seinen Urheber und seine Aufnahmezeit — es wird verschoben, nicht neu hochgeladen.");
    expect(ECRAN).toContain("dateienRepository.fotoVerschieben");
  });

  it("un ailleurs sans cible choisie ne part pas en silence", () => {
    expect(ECRAN).toContain('toast && toast(tt("Bitte Ziel-Baustelle wählen"), "warn"); return;');
  });
});

describe("S56 ③ — la boîte de suppression nomme la pièce en clair", () => {
  it("les TROIS repères du tableau d'impact : nom de fichier · date · auteur", () => {
    expect(ECRAN).toContain("const wasWeg = [f.name || tt(\"Foto\"),");
    expect(ECRAN).toContain("f.ts ? dateLabel(new Date(f.ts)) : null,");
    expect(ECRAN).toContain("f.von || null].filter(Boolean).join(\" · \")");
  });

  it("et c'est bien CE texte que la question affiche", () => {
    expect(ECRAN).toContain(
      'const a = await frage({ titel: tt("Dieses Foto wirklich entfernen?"), text: wasWeg,');
  });

  it("un champ manquant ne fabrique pas un « · » vide — le filtre le retire", () => {
    // `filter(Boolean)` : une photo sans horodatage se nomme par son nom seul,
    // jamais par « Gleis.jpg ·  · ». La boîte ne montre que ce qu'elle sait.
    expect(ECRAN).toContain(".filter(Boolean).join(\" · \")");
  });

  it("la photo va au Papierkorb, et la boîte le DIT — elle ne laisse pas croire à une destruction", () => {
    expect(ECRAN).toContain(
      "Das Foto wandert in den Papierkorb dieses Kastens — es bleibt lesbar und kann mit Grund zurückgeholt werden.");
    expect(ECRAN).toContain('okLabel: tt("Entfernen")');
  });
});

describe("S56 — aucun mot neuf n'est resté en allemand chez le lecteur", () => {
  it("les six mots du déménagement vivent dans les cinq langues", () => {
    const mots = ["verschieben", "Verschieben", "Bitte Ziel-Baustelle wählen",
      "Foto in ein anderes Baustellen-Postfach verschieben?",
      "In ein anderes Baustellen-Postfach verschieben",
      "Das Foto behält seinen Urheber und seine Aufnahmezeit — es wird verschoben, nicht neu hochgeladen. Beide Postfächer zählen danach eine Datei weniger bzw. mehr, und der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."];
    for (const m of mots) {
      for (const l of LANGUES) expect(auto[l], `${l} · ${m}`).toHaveProperty(m);
    }
  });
});
