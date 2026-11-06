// ============================================================
//  LAUF 4 · ANC sur train 20 (ca85b48a4) : les citations que train 20 rend
//  introuvables
//
//  Le lot ANC avait porté 41 lectures vers sept ancres que l'app de
//  8da506a72 posait (64cd0067c) et que train 20 ne pose pas : pm-rentabilitaet,
//  ziele, todosall, koord, statzuord, schulungen, fahrgemeinschaft. Sur
//  ca85b48a4 l'élément est là, NU (ni déplacé ni renommé) : les 41 lectures
//  reviennent à leur nom d'origine, sans ankerQuelle, et aucune de ces
//  ancres n'est reposée dans l'app. Le banc lit la SOURCE.
//
//  06.11.2026, train 21 — LES NEUF ANCRES SONT POSÉES SUR LA CIBLE. La
//  branche du train 21 (bc9717c47) contient 64cd0067c : les neuf data-anker
//  de RETIREES y sont posés, et la règle du train est qu'aucune ancre
//  data-anker/data-testid n'est retirée. La fusion e5f93e5c5 les a donc
//  gardés. Ce que ce banc tient au train 21 : les 41 lectures restent à leur
//  nom d'origine (inchangé), chaque ancre de RETIREES est posée, et une
//  décision signée qui résout vers l'une d'elles résout vers une ancre
//  présente dans son fichier (au lieu de « aucune »).
// ============================================================
import { readFileSync } from "node:fs";
import { resolve } from "node:path"; import process from "node:process";
import { describe, it, expect } from "vitest";

const D = "docs/AUTOPILOT/VT2609/LAUF-4/";
const lire = (f) => readFileSync(resolve(process.cwd(), f), "utf8");

const RETIREES = {
  "pm-rentabilitaet": "src/modules/statistik/components/StatistikBereich.jsx",
  "statzuord": "src/modules/statistik/components/StatistikBereich.jsx",
  "statkosten": "src/modules/statistik/components/StatistikBereich.jsx",
  "statistiker-periode": "src/modules/statistik/components/StatistikBereich.jsx",
  "ziele": "src/modules/koordination/components/TeamleiterBereich.jsx",
  "todosall": "src/modules/koordination/components/TeamleiterBereich.jsx",
  "koord": "src/modules/koordination/components/TeamleiterBereich.jsx",
  "schulungen": "src/modules/verwaltung/components/VerwaltungBereich.jsx",
  "fahrgemeinschaft": "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
};

// [geste, index dans lesen[], nom d'origine]
const CITATIONS = {
  "2026-11-26.v3.json": [
    [
      "2026-11-26|gf|ziele-setzen|20#v3",
      0,
      "chefin-ziel-pruefen"
    ]
  ],
  "2026-11-27.v3.json": [
    [
      "2026-11-27|teamleiter|funktion|teamleiter-ziel-anlegen#v3",
      0,
      "chefin-ziel-pruefen"
    ],
    [
      "2026-11-27|teamleiter|funktion|teamleiter-ziel-pruefung#v3",
      0,
      "chefin-ziel-pruefen"
    ],
    [
      "2026-11-27|teamleiter|funktion|teamleiter-ziel-verdict-manuel#v3",
      0,
      "chefin-ziel-pruefen"
    ],
    [
      "2026-11-27|teamleiter|funktion|teamleiter-ziel-loeschen#v3",
      0,
      "chefin-ziel-pruefen"
    ]
  ],
  "2026-11-29.v3.json": [
    [
      "2026-11-29|teamleiter|ziel-setzen|durchfuehrung-29-11#v3",
      1,
      "chefin-ziel-pruefen"
    ],
    [
      "2026-11-29|einsatzleiter|funktion|einsatzleiter-todos-ziele-bericht#v3",
      1,
      "chefin-ziel-pruefen"
    ]
  ],
  "2026-11-30.v3.json": [
    [
      "2026-11-30|gf|funktion|chefin-rentab-defizit#v3",
      0,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-04.v3.json": [
    [
      "2026-12-04|statistiker|kosten-zuordnen|reparatur-nach-panne-get#v3",
      2,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-05.v3.json": [
    [
      "2026-12-05|statistiker|jalon-orakel-0512|B05-B07#v3",
      2,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-06.v3.json": [
    [
      "2026-12-06|lnb|rechnung-zuordnen|RE-VT2609-9005#v3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-06|lnb|rechnung-zuordnen|RE-VT2609-9007#v3",
      2,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-07.v3.json": [
    [
      "2026-12-07|statistiker|kosten-zuordnen|bremsen-hinten#v3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-07|statistiker|b05-vollstaendig|B05#v3",
      1,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-07|verwaltung|erfahrung-375|verwaltung#v3",
      1,
      "hoch474-schulungen"
    ],
    [
      "2026-12-07|verwaltung|erfahrung-dunkel|verwaltung#v3",
      1,
      "hoch474-schulungen"
    ],
    [
      "2026-12-07|verwaltung|erfahrung-140|verwaltung#v3",
      1,
      "hoch474-schulungen"
    ]
  ],
  "2026-12-08.v3.json": [
    [
      "2026-12-08|lnb|rechnung-zuordnen|RE-VT2609-9003-N1#v3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-08|statistiker|kosten-zuordnen|innenreinigung#v3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-08|statistiker|b07-rentabel|B07#v3",
      1,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-375|teamleiter#v3",
      0,
      "hoch474-koord"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-375|teamleiter#v3",
      1,
      "hoch474-todosall"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-375|teamleiter#v3",
      2,
      "hoch474-ziele"
    ],
    [
      "2026-12-08|fahrgemeinschaft|erfahrung-375|fahrgemeinschaft#v3",
      0,
      "hoch474-fahrgemeinschaft"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-dunkel|teamleiter#v3",
      0,
      "hoch474-koord"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-dunkel|teamleiter#v3",
      1,
      "hoch474-todosall"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-dunkel|teamleiter#v3",
      2,
      "hoch474-ziele"
    ],
    [
      "2026-12-08|fahrgemeinschaft|erfahrung-dunkel|fahrgemeinschaft#v3",
      0,
      "hoch474-fahrgemeinschaft"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-140|teamleiter#v3",
      0,
      "hoch474-koord"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-140|teamleiter#v3",
      1,
      "hoch474-todosall"
    ],
    [
      "2026-12-08|teamleiter|erfahrung-140|teamleiter#v3",
      2,
      "hoch474-ziele"
    ],
    [
      "2026-12-08|fahrgemeinschaft|erfahrung-140|fahrgemeinschaft#v3",
      0,
      "hoch474-fahrgemeinschaft"
    ]
  ],
  "2026-12-09.v3.json": [
    [
      "2026-12-09|statistiker|erfahrung-375|statistiker#v3",
      1,
      "hoch474-statzuord"
    ],
    [
      "2026-12-09|statistiker|erfahrung-dunkel|statistiker#v3",
      1,
      "hoch474-statzuord"
    ],
    [
      "2026-12-09|statistiker|erfahrung-140|statistiker#v3",
      1,
      "hoch474-statzuord"
    ]
  ],
  "2026-12-14.woche3.json": [
    [
      "2026-12-14|gf|rentabilitaet|B03#woche3",
      0,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-15.woche3.json": [
    [
      "2026-12-15|statistiker|statistik-final|B03#woche3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-15|gf|rentab-lesen|B03#woche3",
      0,
      "chefin-rentab-defizit"
    ]
  ],
  "2026-12-16.woche3.json": [
    [
      "2026-12-16|lnb|rechnung-zeitraum-ueber-abschluss|B05-RE-9005#woche3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-16|statistiker|kraftstoff-dezember|B08#woche3",
      2,
      "chefin-rentab-defizit"
    ],
    [
      "2026-12-16|statistiker|material-dezember|B03-B08#woche3",
      2,
      "chefin-rentab-defizit"
    ]
  ]
};

describe("ANC sur train 20 : citations rendues introuvables par train 20", () => {
  it("train 21 : les ancres que train 20 ne pose pas restent posées (64cd0067c, aucune ancre retirée)", () => {
    for (const [a, f] of Object.entries(RETIREES)) expect(lire(f), a).toContain(`data-anker="${a}"`);
  });
  it("41 lectures : nom d'origine, sans ankerQuelle", () => {
    let n = 0;
    for (const [f, xs] of Object.entries(CITATIONS)) {
      const G = new Map(JSON.parse(lire(D + "drehbuch/" + f)).gesten.map((g) => [g.id, g]));
      for (const [id, i, nom] of xs) {
        const l = G.get(id)?.lesen?.[i];
        expect(l, id).toBeTruthy();
        expect(l.anker).toBe(nom);
        expect(l.ankerQuelle).toBeUndefined();
        n++;
      }
    }
    expect(n).toBe(41);
  });
  it("train 21 : une décision signée qui résout vers une de ces ancres résout vers une ancre posée", () => {
    const fautes = [];
    for (const t of ["V3", "K7", "KONTROLLE", "DECKUNG", "REGRESSION"]) {
      const dec = JSON.parse(lire(D + `ANKER-LECTEUR-${t}.json`)).decisions;
      for (const [k, d] of Object.entries(dec))
        if (d.proposition === "resolu")
          for (const a of (d.anker || []).filter((x) => x in RETIREES))
            if (!lire(RETIREES[a]).includes(`data-anker="${a}"`)) fautes.push(`${t} ${k} ${a}`);
    }
    expect(fautes).toEqual([]);
  });
});
