/**
 * GARDE styles.js — les citations par numéro de ligne restent ancrées.
 *
 * Proposée par la poseuse (25.10, nuit du train 13) : styles.js est cité par
 * numéro de ligne (comme App.jsx). Le lot défilement y a inséré 120 lignes à
 * la ligne 21111 — propre À 100 LIGNES PRÈS : la citation la plus haute est à
 * 21011, et la prochaine insertion au-dessus décale tous les lecteurs d'un
 * coup, sans conflit git et sans bruit.
 *
 * La règle que ce banc tient : UNE LIGNE CITÉE PORTE ENCORE CE POUR QUOI ON
 * LA CITE. Une insertion au-dessus d'une ligne citée la décale et rougit ici ;
 * un remplacement 1:1 d'une ligne NON citée passe ; un remplacement d'une
 * ligne CITÉE rougit aussi — c'est voulu : la citation doit être re-mesurée.
 *
 * Périmètre : les lecteurs VIVANTS (src/, scripts/). Les citations des docs
 * (BEFUNDE, rapports) sont des procès-verbaux datés de leur tête : elles ne
 * se recalent pas, elles se lisent avec leur date.
 *
 * Remèdes quand ce banc rougit :
 *  - tu as inséré dans styles.js au-dessus d'une ligne citée → préfère un
 *    remplacement 1:1, ou insère APRÈS la dernière ligne citée ; sinon recale
 *    chaque lecteur nommé par le rouge PUIS regèle son entrée ici ;
 *  - tu as remplacé une ligne citée → re-mesure le lecteur, puis regèle le
 *    jeton ;
 *  - tu as ajouté une citation neuve → gèle son entrée dans TRACES (clause ③).
 */
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join } from "node:path";

export function zitatTient(lignesStyles, citee, jeton) {
  const ligne = (lignesStyles[citee - 1] ?? "").trim();
  return ligne.startsWith(jeton);
}

export const TRACES = Object.freeze([
  {
    "citant": "src/modules/einsatzsteuerung/__tests__/harmonie-m3-jeton-au-lieu-du-hex.test.jsx",
    "ligneCitante": 9,
    "citee": 23,
    "datei": "src/styles/tokens.js",
    "jeton": "green:\"#2A6B45\", greenSoft:\"#E6F1EA\", red:\"#8E2A2A\", redSoft"
  },
  {
    "citant": "src/modules/einsatzsteuerung/__tests__/harmonie-m3-jeton-au-lieu-du-hex.test.jsx",
    "ligneCitante": 11,
    "citee": 24,
    "datei": "src/styles/tokens.js",
    "jeton": "amber:\"#7A5A12\", /* 04.09.2026 (04 h 30), K-1902 : #B06A22 l"
  },
  {
    "citant": "src/modules/datencenter/components/DatencenterView.jsx",
    "ligneCitante": 494,
    "citee": 83,
    "jeton": "${Object.entries(FS_SKALA).map(([n, v]) => `${n}:${v}px`).jo"
  },
  {
    "citant": "src/modules/material/components/MaterialMaBereich.jsx",
    "ligneCitante": 252,
    "citee": 1147,
    "jeton": ".side-foot{display:flex;flex-direction:row;align-items:cente"
  },
  {
    "citant": "src/modules/fuhrpark/components/FuhrparkBereich.jsx",
    "ligneCitante": 2280,
    "citee": 20207,
    "jeton": "scrollbar-width:thin;scrollbar-color:var(--linie-stark) tran"
  },
  {
    "citant": "src/modules/verwaltung/components/VerwaltungBereich.jsx",
    "ligneCitante": 3096,
    "citee": 20207,
    "jeton": "scrollbar-width:thin;scrollbar-color:var(--linie-stark) tran"
  },
  {
    "citant": "src/modules/verwaltung/__tests__/sim5-x05-missing-reason-ein-verweigern-schweigt-nie.test.jsx",
    "ligneCitante": 310,
    "citee": 5240,
    "jeton": "/* Ziele/Aufgaben : la consigne « Nachzubessern » (Proprietaire 1"
  },
  {
    "citant": "src/modules/verwaltung/__tests__/sim5-s010-droit-01-der-schirm-fragt-die-wache.test.jsx",
    "ligneCitante": 143,
    "citee": 5240,
    "jeton": "/* Ziele/Aufgaben : la consigne « Nachzubessern » (Proprietaire 1"
  },
  {
    "citant": "src/modules/ln/__tests__/agenten-bauE-kachel-mehrerloes.test.js",
    "ligneCitante": 77,
    "citee": 3961,
    "jeton": "grammaires la reutilisent, elles ne la redefinissent pas."
  },
  {
    "citant": "src/modules/ln/__tests__/ln-akzeptanz-nur-wo-die-porte-ja-sagt.test.js",
    "ligneCitante": 126,
    "citee": 9329,
    "jeton": "3. .btn-danger n existait nulle part : une action destructri"
  },
  {
    "citant": "src/modules/chat/components/MaChatSchichten.jsx",
    "ligneCitante": 556,
    "citee": 1479,
    "jeton": ".fl-hero h2{margin:2px 0 6px;font-size:var(--fs-3xl);letter-"
  },
  {
    "citant": "src/modules/notifications/__tests__/agenten-bauD-glocke-brett-chat-fragen.test.js",
    "ligneCitante": 127,
    "citee": 1479,
    "jeton": ".fl-hero h2{margin:2px 0 6px;font-size:var(--fs-3xl);letter-"
  },
  {
    "citant": "src/modules/unterkunft/__tests__/t7-unterkunft-sichtbar-am-plan.test.js",
    "ligneCitante": 16,
    "citee": 19382,
    "jeton": ".wp .jw{flex:1 1 auto;min-width:320px}"
  },
  {
    "citant": "src/modules/abwesenheit/components/AbwesenheitenView.jsx",
    "ligneCitante": 218,
    "citee": 3517,
    "jeton": "18.07 : « les tableaux ne doivent pas être unendlich grand —"
  },
  {
    "citant": "src/modules/dokumentation/components/DokumentationBereich.jsx",
    "ligneCitante": 263,
    "citee": 20207,
    "jeton": "scrollbar-width:thin;scrollbar-color:var(--linie-stark) tran"
  },
  {
    "citant": "src/modules/projekte/components/ProjekteBereich.jsx",
    "ligneCitante": 574,
    "citee": 2930,
    "jeton": ".rg-card.manuell{border-left-color:${C.amber}}"
  },
  {
    "citant": "src/modules/lohn/__tests__/sim5-x05-lohn-dateien-ein-verweigern-schweigt-nie.test.jsx",
    "ligneCitante": 259,
    "citee": 5240,
    "jeton": "/* Ziele/Aufgaben : la consigne « Nachzubessern » (Proprietaire 1"
  },
  {
    "citant": "src/modules/diagnose/components/DiagnoseView.jsx",
    "ligneCitante": 1361,
    "citee": 5293,
    "jeton": "@media(max-width:560px){.fsearch-facets select,.fsearch-chk{"
  },
  {
    "citant": "src/styles.js",
    "ligneCitante": 1825,
    "citee": 19399,
    "jeton": ".jw-knopf:disabled{opacity:.55;cursor:not-allowed}"
  },
  {
    "citant": "src/styles.js",
    "ligneCitante": 11735,
    "citee": 15,
    "datei": "src/styles/tokens.js",
    "jeton": "nachtFlaeche:\"#161C26\", nachtLinie:\"#28323F\", nachtTief:\"#12"
  },
  {
    "citant": "src/__tests__/sim5-x16-lang-21-25-die-vorschau-wird-nur-einmal-gekuerzt.test.js",
    "ligneCitante": 9,
    "citee": 986,
    "jeton": ".mi-body em{font-style:normal;font-size:var(--fs-xs);color:v"
  },
  {
    "citant": "src/__tests__/sim5-x16-lang-19-23-der-waehler-der-leiste-schneidet-seinen-wert-nicht-mehr-ab.test.js",
    "ligneCitante": 10,
    "citee": 19399,
    "jeton": ".jw-knopf:disabled{opacity:.55;cursor:not-allowed}"
  },
  {
    "citant": "src/__tests__/sim5-x16-lang-19-23-der-waehler-der-leiste-schneidet-seinen-wert-nicht-mehr-ab.test.js",
    "ligneCitante": 77,
    "citee": 19399,
    "jeton": ".jw-knopf:disabled{opacity:.55;cursor:not-allowed}"
  },
  {
    "citant": "src/__tests__/lauf4/harmonie-app-wchip-jeton.test.js",
    "ligneCitante": 11,
    "citee": 9327,
    "jeton": "2. onze tailles de police existaient, et rien ne disait laqu"
  },
  {
    "citant": "src/__tests__/lauf4/harmonie-app-wchip-jeton.test.js",
    "ligneCitante": 26,
    "citee": 9229,
    "jeton": "appartient a qui tient .wchip, pas a cet ecran. La maison a "
  },
  {
    "citant": "src/__tests__/lauf4/harmonie-app-wchip-jeton.test.js",
    "ligneCitante": 87,
    "citee": 23,
    "datei": "src/styles/tokens.js",
    "jeton": "green:\"#2A6B45\", greenSoft:\"#E6F1EA\", red:\"#8E2A2A\", redSoft"
  },
  {
    "citant": "src/__tests__/lauf4/harmonie-coque-menu.test.js",
    "ligneCitante": 154,
    "citee": 16415,
    "jeton": "[data-anker=\"checkliste.personal\"] .ckl-tab,[data-anker=\"che"
  },
  {
    "citant": "src/__tests__/sim5-x16-lang-20-22-ein-wort-das-nicht-brechen-kann.test.js",
    "ligneCitante": 14,
    "citee": 3043,
    "jeton": ".kf-lt-b.frei .inp.kf-betrag{width:130px}"
  },
  {
    "citant": "src/__tests__/sim5-x16-lang-21-25-die-funktion-passt-in-ihre-marke.test.js",
    "ligneCitante": 34,
    "citee": 615,
    "jeton": ".wm-fn{font-weight:900;color:var(--tx-gold);background:${C.p"
  },
  {
    "citant": "src/__tests__/bugs947/l12/ein-fehler-spricht-nicht-wie-ein-erfolg.test.js",
    "ligneCitante": 16,
    "citee": 173,
    "jeton": ".toast.warn{background:${C.amber}}.toast.err{background:${C."
  },
  {
    "citant": "scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs",
    "ligneCitante": 390,
    "citee": 14905,
    "jeton": "/* Dupliquer un jour a 100 % (Wortlaut 374) : le bouton vit "
  },
  {
    "citant": "scripts/v10/lauf4/harmonie/tc-aufhellung.mjs",
    "ligneCitante": 42,
    "citee": 1458,
    "jeton": ".bub.me .bub-who{text-align:right;color:${C.ink2}}"
  },
  {
    "citant": "scripts/v10/lauf4/harmonie/tc-aufhellung.mjs",
    "ligneCitante": 43,
    "citee": 1357,
    "jeton": ".content>*{animation:fadeIn .30s ease backwards}"
  },
  {
    "citant": "scripts/v10/lauf4/ecran/rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json",
    "ligneCitante": 32,
    "citee": 19256,
    "jeton": ".jaa-btn-stark,.jaa-btn-stark:hover:not([disabled]){backgrou"
  },
  {
    "citant": "scripts/v10/schirm/proben/be/lnb-1.mjs",
    "ligneCitante": 2912,
    "citee": 261,
    "jeton": ".drp-ov{position:fixed;inset:0;z-index:15}"
  },
  {
    "citant": "scripts/v10/schirm/proben/_s100-datensicherung-repere.mjs",
    "ligneCitante": 9,
    "citee": 5293,
    "jeton": "@media(max-width:560px){.fsearch-facets select,.fsearch-chk{"
  },
  {
    "citant": "scripts/v10/oeil/sitzung-falle.mjs",
    "ligneCitante": 166,
    "citee": 1323,
    "jeton": ".tabbar button.on:after{content:\"\";display:block;width:5px;h"
  }
]);

const CE_BANC = "styles-zitate-verankert.test.js";

function lireStyles(datei = "src/styles.js") {
  return readFileSync(datei, "utf8").split("\n");
}

function* fichiers(dossier) {
  for (const e of readdirSync(dossier)) {
    const p = join(dossier, e);
    const st = statSync(p);
    if (st.isDirectory()) { if (e !== "node_modules") yield* fichiers(p); }
    else if (/.(m?js|jsx)$/.test(e)) yield p;
  }
}

describe("garde styles.js : citations ancrées", () => {
  it("① la fonction voit un décalage (fixture, rouge d'abord)", () => {
    const sain = ["a{", "  color: red;", "}"];
    expect(zitatTient(sain, 2, "color: red;")).toBe(true);
    const decale = ["/* insertion */", ...sain];
    expect(zitatTient(decale, 2, "color: red;")).toBe(false);
    expect(zitatTient(sain, 99, "color: red;")).toBe(false);
  });

  it("② chaque ligne citée porte encore son jeton gelé", () => {
    const lignes = lireStyles();
    // 26.10.2026 · P18 : la palette (lignes 15, 23, 24) est dans src/styles/tokens.js, aux MÊMES numéros.
    const tokens = lireStyles("src/styles/tokens.js");
    const rouges = TRACES.filter((t) => !zitatTient(t.datei ? tokens : lignes, t.citee, t.jeton)).map(
      (t) => `styles.js:${t.citee} ne porte plus « ${t.jeton} » (cité par ${t.citant}) — insertion au-dessus, ou ligne remplacée : recale le lecteur puis regèle l'entrée.`
    );
    expect(rouges).toEqual([]);
  });

  it("③ aucune citation vivante hors de la table gelée", () => {
    const connues = new Set(TRACES.map((t) => t.citant + "#" + t.citee));
    const inconnues = [];
    for (const racine of ["src", "scripts"]) {
      for (const f of fichiers(racine)) {
        if (f.includes(CE_BANC)) continue;
        const texte = readFileSync(f, "utf8");
        for (const m of texte.matchAll(/styles.js:(d+)/g)) {
          const clef = f.replace(/\\/g, "/") + "#" + Number(m[1]);
          if (!connues.has(clef)) inconnues.push(clef + " — citation neuve : gèle son entrée dans TRACES.");
        }
      }
    }
    expect(inconnues).toEqual([]);
  });
});
