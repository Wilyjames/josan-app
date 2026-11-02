// ============================================================
//  V10 · LE KUNDE DU MOYEU BE-EL2 NE TOUCHE PAS AU KUNDENSTAMM.
//
//  CE QUI A ETE MESURE. « projektmanager:pm-baustellen-uebernehmen » est
//  BLOCKED depuis le tour 4 (dernier releve : BEWEIS-BE-projektmanager.jsonl,
//  24.09 06:38, « le Baustellen-Register ne porte aucun groupe "BE-PM
//  Kunde" » ; `lu.register` ne porte que « — ohne Kunde — » et les six clients
//  du monde). La vignette « übernehmen » du bloc « Passende Baustellen dieses
//  Kunden » n existe que pour une grappe du registre dont le Kunde est CELUI
//  du projet ouvert (projekte/logic.js:74-84). Le moyeu du lot einsatzleiter-2
//  devait donc ecrire ce Kunde sur le jeudi de son Probekasten — et refusait
//  de le faire, parce que le nom choisi (« BE-PM Kunde ») etait INCONNU du
//  Kundenstamm.
//
//  POURQUOI CE REFUS ETAIT JUSTE, ET CE QU IL COUTAIT.
//  Le champ Kunde d un jour du Wochenplan est le SEUL ecrivain de
//  `stammdaten.kunden` de toute l app : son `onBlur` appelle `kundeMerken`
//  (App.jsx:6142 → 4080-4081), qui pour un nom inconnu repose l objet
//  Stammdaten entier. L ECRITURE n est pas un clobber — elle passe par `sSet`
//  et le compare-and-swap de `app:stammdaten` (storage.js:468 →
//  supabase.js:239-247, `.eq("version", v)`) : un concurrent la fait refuser,
//  pas ecraser. Ce qui l interdit a une recette, c est qu elle est SANS
//  RETOUR : aucun ecran ne retire un Kunde de cette liste, et
//  `mitStandardStammdaten` (lib/stammdaten.js:66-69) ne fait qu en rajouter a
//  chaque lecture. « Pose puis retire » aurait ete faux.
//
//  LE CONTRAT QUE CE BANC TIENT.
//   ① les deux lots (einsatzleiter-2, projektmanager-1) nomment le MEME Kunde,
//     et ce Kunde est un nom de `KUNDEN_STANDARD` ;
//   ② LA CHAINE REELLE : ce que l app fait de ce que le magasin rend
//     (`normSd`, applique en App.jsx:1123) porte toujours ce Kunde dans
//     `kunden` — donc la liste `#k2-kunden` le rend, donc le predicat de
//     `kundeMerken` est deja vrai et la fonction sort AVANT `setStammdaten` ;
//   ③ le moyeu RELIT ce Kunde a l ecran (`hubPruefen`), par une comparaison
//     EXACTE, et dit ce que la liste `#k2-kunden` lui a rendu : il ne se dit
//     pas vert sans la precondition de pm, et quand il rougit il se lit ;
//   ④ le monde des quatorze jours ne porte ce Kunde nulle part : le groupe du
//     Baustellen-Register n est fait que du Kasten du moyeu ;
//   ⑤ le fait sur lequel tout repose : `stammdaten.kunden` n a qu un ecrivain
//     et aucun retireur.
//
//  CONTRE-ESSAI. Remettre `HUB_KUNDE = "BE-PM Kunde"` fait rougir ① et ② ;
//  desaccorder les deux lots fait rougir ① ; retirer la relecture du Kunde de
//  `hubPruefen`, ou la rendre par `includes`, fait rougir ③.
//
//  CE BANC N EST PAS UN NAVIGATEUR : il tient le contrat des noms et la
//  chaine de la bibliotheque. Le PASS de l ancre vient du tour, pas d ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { KUNDEN_STANDARD, mitStandardStammdaten } from "../lib/stammdaten.js";
import { normSd } from "../lib/lohn.js";
import { clean } from "../lib/format.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const LOTS = join(RACINE, "scripts", "v10", "schirm", "proben", "be");
const lies = (...p) => readFileSync(join(RACINE, ...p), "utf8");

const EL2 = readFileSync(join(LOTS, "einsatzleiter-2.mjs"), "utf8");
const PM1 = readFileSync(join(LOTS, "projektmanager-1.mjs"), "utf8");

const HUB_KUNDE = (/^const HUB_KUNDE = "([^"]+)";/m.exec(EL2) || [])[1];
const KUNDE_STABIL = (/^const KUNDE_STABIL = "([^"]+)";/m.exec(PM1) || [])[1];

describe("① un seul Kunde, et il est de la maison", () => {
  it("les deux lots portent le meme nom", () => {
    expect(HUB_KUNDE, "HUB_KUNDE introuvable dans be/einsatzleiter-2.mjs").toBeTruthy();
    expect(KUNDE_STABIL, "KUNDE_STABIL introuvable dans be/projektmanager-1.mjs").toBeTruthy();
    expect(KUNDE_STABIL).toBe(HUB_KUNDE);
  });

  it("ce nom est un client standard de la maison, donc jamais un ajout au Kundenstamm", () => {
    expect(KUNDEN_STANDARD.map((k) => k.toLowerCase()), `« ${HUB_KUNDE} » n est pas de KUNDEN_STANDARD : l ecrire dans le champ Kunde d un jour l ajouterait au Kundenstamm, et rien ne l en retire`)
      .toContain(String(HUB_KUNDE).toLowerCase());
  });
});

describe("② la chaine reelle : la liste #k2-kunden le porte, donc kundeMerken sort", () => {
  // `#k2-kunden` (App.jsx:7574) est rendu depuis `kundenStamm` (App.jsx:4079),
  // qui lit `data.stammdaten.kunden`. `data.stammdaten` est ce que `normSd`
  // rend de ce que le magasin donne (App.jsx:1123, 915, 1593).
  const kundenStammDe = (blob) => [...new Set((normSd(blob).kunden || []).map(clean).filter(Boolean))];
  // Le predicat de `kundeMerken` (App.jsx:4080), mot pour mot, avec la meme
  // fonction `clean` que l ecran.
  const merktNichts = (stamm, v) => { const n = clean(v); return !n || stamm.some((k) => k.toLowerCase() === n.toLowerCase()); };

  it("un monde sans Stammdaten porte deja le Kunde du moyeu", () => {
    for (const blob of [null, {}, { kunden: [] }, { mitarbeiter: [] }]) {
      const stamm = kundenStammDe(blob);
      expect(stamm, `blob ${JSON.stringify(blob)}`).toContain(HUB_KUNDE);
      expect(merktNichts(stamm, HUB_KUNDE), `kundeMerken ecrirait les Stammdaten pour « ${HUB_KUNDE} » (blob ${JSON.stringify(blob)})`).toBe(true);
    }
  });

  it("un monde qui porte ses propres clients le porte aussi", () => {
    const stamm = kundenStammDe({ kunden: ["DB InfraGO · RB Mitte", "AVG Karlsruhe", "Saarbahn GmbH"] });
    expect(stamm).toContain(HUB_KUNDE);
    expect(merktNichts(stamm, HUB_KUNDE)).toBe(true);
    // le temoin negatif : un nom marque BE-, lui, ferait ecrire les Stammdaten
    expect(merktNichts(stamm, "BE-PM Kunde")).toBe(false);
  });

  it("mitStandardStammdaten est bien ce qui l y met, et il n en retire jamais", () => {
    expect(mitStandardStammdaten({ kunden: [] }).kunden).toContain(HUB_KUNDE);
    const deja = mitStandardStammdaten({ kunden: ["Eigener Kunde"] }).kunden;
    expect(deja).toContain("Eigener Kunde");
    expect(deja).toContain(HUB_KUNDE);
  });
});

describe("③ le moyeu relit le Kunde a l ecran, et pm ne clique que sa vignette", () => {
  const corpsHubPruefen = () => {
    const i = EL2.indexOf("function hubPruefen(");
    expect(i, "hubPruefen introuvable dans be/einsatzleiter-2.mjs").toBeGreaterThan(0);
    return EL2.slice(i, EL2.indexOf("\n}\n", i) + 3);
  };

  it("hubPruefen juge le Kunde de la carte du jeudi", () => {
    const corps = corpsHubPruefen();
    expect(corps, "le Kunde etait releve par beHubLesen et jamais juge").toContain("l.probe_do.kunde");
    expect(corps).toContain("HUB_KUNDE");
  });

  it("il le juge par une comparaison EXACTE, jamais par includes", () => {
    // « Fwd » tient en trois lettres : « contient Fwd » se dirait vrai pour un
    // tout autre client. C est la forme meme d un faux vert.
    expect(corpsHubPruefen(), "une comparaison par includes sur un nom de trois lettres est un faux vert en puissance")
      .not.toMatch(/includes\(\s*HUB_KUNDE\s*\)/);
  });

  it("beHubLesen lit le Kunde sur la carte, pas dans le magasin", () => {
    const i = EL2.indexOf("async function beHubLesen(");
    const corps = EL2.slice(i, EL2.indexOf("\n}\n", i) + 3);
    expect(corps).toContain("kunde: m ? m.kunde : null");
    expect(/sSet\(|localStorage|fetch\(/.test(corps)).toBe(false);
  });

  it("le semoir garde ce que la liste #k2-kunden lui a rendu", () => {
    // Le moyeu refuse d ecrire un Kunde absent de la liste, et depuis ce tour
    // `hubPruefen` fait rougir TOUT le moyeu quand le Kunde manque — neuf
    // profils en dependent. Le releve doit donc dire ce qu il a lu.
    expect(EL2, "sans le Kundenstamm mesure, un refus d ecriture serait juste mais illisible")
      .toMatch(/r\.kundenstamm\s*=/);
  });

  it("pm-baustellen-uebernehmen ne rattache que la vignette du Kasten du contrat", () => {
    const i = PM1.indexOf('"pm-baustellen-uebernehmen": async');
    expect(i).toBeGreaterThan(0);
    const corps = bisMarke(PM1, i, '\n  "pm-');
    expect(corps).toContain("vorher.vorschlaege.find((v) => v.includes(EL2_MARKE))");
    expect(PM1).toContain('const EL2_MARKE = "BE-EL2";');
  });
});

describe("④ le monde des quatorze jours ne porte pas ce Kunde", () => {
  const DATENSATZ = JSON.parse(lies("src", "__tests__", "vt2609", "welt", "datensatz.json"));

  it("aucune Baustelle de la campagne ne s en sert : le groupe du registre n est fait que du moyeu", () => {
    const weltKunden = [...new Set((DATENSATZ.baustellen || []).map((b) => clean(b.kunde)).filter(Boolean))];
    expect(weltKunden.map((k) => k.toLowerCase()), `« ${HUB_KUNDE} » est un client de la campagne : le projet du lot pm annexerait ses chantiers`)
      .not.toContain(String(HUB_KUNDE).toLowerCase());
  });

  it("le nom n apparait nulle part dans le jeu de donnees", () => {
    expect(JSON.stringify(DATENSATZ).toLowerCase()).not.toContain(String(HUB_KUNDE).toLowerCase());
  });
});

describe("⑤ le fait sur lequel tout repose : un seul ecrivain, aucun retireur", () => {
  const APP = lies("src", "legacy", "App.jsx");

  it("stammdaten.kunden n est ecrit que par kundeMerken", () => {
    const ecritures = APP.split("\n")
      .map((l, i) => ({ n: i + 1, l }))
      .filter(({ l }) => /setStammdaten\(\{[^)]*kunden\s*:/.test(l));
    expect(ecritures.map((e) => e.n), "un second ecrivain de stammdaten.kunden est apparu : la raison du choix de ce Kunde doit etre revue")
      .toHaveLength(1);
    expect(APP.split("\n")[ecritures[0].n - 1]).toContain("kundenStamm");
  });

  it("kundeMerken est branche sur le onBlur du champ Kunde du jour, et sort quand le nom est connu", () => {
    // 30.09.2026 (W5, clause 250) : le champ Kunde du jour est un NamensWahl ;
    // le choix d'un nom appelle kundeMerken — même règle, autre forme.
    expect(APP).toContain('onWahl={({wert})=>{setDay(bi,d,"kunde",wert);kundeMerken(wert);}}');
    expect(APP).toContain('const kundeMerken=(v)=>{const n=clean(v);if(!n||kundenStamm.some(k=>k.toLowerCase()===n.toLowerCase())||!setStammdaten)return;');
  });
});
