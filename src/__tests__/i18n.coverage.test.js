import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { describe, expect, it } from "vitest";
import auto from "../i18n.auto.js";
import { setActiveLang, ttFor } from "../i18n.js";
import { dateLabel, monthLabel, weekLabel } from "../lib/dates.js";

const traverse = traverseModule.default || traverseModule;
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const TERMES_INTERNATIONAUX = new Set([
  "Josan", "JOSAN", "Cockpit", "COCKPIT", "Josan-Bahnbetrieb", "SharePoint",
  "WhatsApp", "Facebook", "Instagram", "TikTok", "CSV", "TXT", "DATEV-Export",
  "PIN", "E-Mail", "Reset", "OK", "TÜV", "LN", "RE", "LO", "KW", "h", "L",
  "km", "€/h", "n", "M", "wchip", "kf-item", "Romuald Wilfrid Nya",
]);

// OUTILLAGE DE SEMIS — HORS PERIMETRE, ET DIT COMME TEL.
// `saat.js` / `SaatPanel.jsx` fabriquent des donnees de VERIFICATION : des
// noms propres (Alpha, Bravo…), une adresse de chantier fictive, et un
// panneau qui n'apparait qu'avec `?saat=1` dans l'URL. Aucun utilisateur ne
// les voit en exploitation normale.
//
// Les exclure n'affaiblit pas I6 : « Alpha » n'est pas un mot a traduire, et
// le banc le signalait uniquement parce que ses regex attrapent tout champ
// minuscule suivi d'une chaine. Le vrai risque serait une exclusion LARGE et
// muette — d'ou deux noms de fichiers en dur, qui sautent aux yeux le jour ou
// quelqu'un voudrait y ranger de l'ecran veritable.
const SAAT_DATEIEN = ["saat.js", "SaatPanel.jsx"];
const istSaatWerkzeug = (f) => SAAT_DATEIEN.some((n) => String(f).endsWith(n));

// LE PREMIER ECRAN DES 69 — « Le garde des six langues exclut, sans le dire,
// le premier ecran des 69 » (02.09.2026, agents ; R23 · A8).
// Ici vivait une ligne nue, sans un mot d'explication, qui faisait sauter
// `AuthGate.jsx` au parcours. Elle mettait hors du banc le SEUL ecran que les
// soixante-neuf voient avant d'avoir un compte — et le seul qui porte le
// selecteur de langue, l'etat applicatif n'etant pas encore charge. Banc vert,
// ecran allemand, pendant toute la vie du garde.
//
// L'ecran est desormais PARCOURU comme tout le reste de `src/`. Ce qu'il doit
// encore est nomme, phrase par phrase, ci-dessous : une dette plafonnee et
// lisible, qui ne peut que retrecir. Une phrase NOUVELLE d'AuthGate.jsx sans
// traduction — le scenario exact du defaut — n'est pas dans cette liste et fait
// rougir le banc sur-le-champ.
//
// Payer cette dette appartient a `src/AuthGate.jsx` et aux dictionnaires
// (R23 · A8, defauts ① et ④, renvoyes au module « app ») : ce banc la mesure,
// il ne la paie pas.
const GATE_DATEI = `${path.sep}AuthGate.jsx`;
// Quatre textes JSX ecrits en dur, hors de tt() : AuthGate.jsx l.305, l.312,
// l.408, l.411 (ecran « nouveau mot de passe » et ligne de credit).
const GATE_SCHULD_TEXTE = [
  "Neues Passwort", "Abbrechen", "© 2026 · Entwickelt von", "· Entwickelt von",
];
// Seize cles de tt() propres a cet ecran qu'`i18n.auto.js` ne porte dans AUCUNE
// des cinq langues. Plafond mesure le 02.09.2026 : il ne doit jamais remonter.
const GATE_SCHULD_KEYS = [
  "E-Mail oder Passwort falsch.",
  "Bitte zuerst deine E-Mail eingeben.",
  "Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet.",
  "Passwort: mindestens 6 Zeichen.",
  "Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an.",
  "Passwort verbergen",
  "Profil wird geladen …",
  "Keine Verbindung zum Server",
  "Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.",
  "Erneut versuchen",
  "Konto noch nicht freigeschaltet",
  "Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.",
  "Willkommen zurück.",
  "Planung · Sicherheit · Team — alles im Blick.",
  "Passwort vergessen?",
  "Anmeldung mit E-Mail und Passwort.",
];
function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? fichiersJsx(file)
      : (entry.name.endsWith(".jsx") && !istSaatWerkzeug(file)) ? [file] : [];
  });
}

function clesInterface() {
  const src = path.resolve(process.cwd(), "src");
  const cles = new Set();
  const ausserhalbGate = new Set();
  const textesBruts = [];
  const gateGesehen = [];
  for (const file of fichiersJsx(src)) {
    const istGate = file.endsWith(GATE_DATEI);
    const ast = parse(fs.readFileSync(file, "utf8"), { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.type === "Identifier" && p.node.callee.name === "tt" && p.node.arguments[0]?.type === "StringLiteral") {
          cles.add(p.node.arguments[0].value);
          if (istGate) gateGesehen.push(p.node.arguments[0].value);
          else ausserhalbGate.add(p.node.arguments[0].value);
        }
      },
      JSXText(p) {
        const texte = p.node.value.replace(/\s+/g, " ").trim();
        if (!/[A-Za-zÀ-ž]/.test(texte) || TERMES_INTERNATIONAUX.has(texte)) return;
        if (istGate && GATE_SCHULD_TEXTE.includes(texte)) return;
        textesBruts.push(`${path.relative(src, file)}: ${texte}`);
      },
    });
  }
  // La dette ne pardonne QUE les phrases propres a l'ecran d'accueil : la meme
  // clef employee ailleurs reste due partout, sans remise.
  const erlassen = new Set(GATE_SCHULD_KEYS.filter((cle) => !ausserhalbGate.has(cle)));
  return {
    cles: [...cles].filter((cle) => /[A-Za-zÀ-ž]/.test(cle) && !TERMES_INTERNATIONAUX.has(cle) && !erlassen.has(cle)),
    textesBruts,
    gateGesehen,
  };
}

describe("couverture i18n globale Mitarbeiter + Disposition", () => {
  const { cles, textesBruts, gateGesehen } = clesInterface();

  it("aucun texte JSX visible ne contourne tt()", () => expect(textesBruts).toEqual([]));

  // 02.09.2026, agents — R23 · A8. Le garde disait couvrir tout `src/` en
  // sautant l'ecran d'accueil sans le dire. Ces deux mesures rendent le
  // mensonge impossible : l'ecran est lu, et sa dette est bornee.
  it("l'écran d'accueil est parcouru comme le reste de src/", () => {
    expect(gateGesehen.length, "si AuthGate.jsx n'est plus lu, le trou du 02.09.2026 est revenu")
      .toBeGreaterThan(15);
    expect(cles, "les clés déjà traduites de l'écran d'accueil sont exigées comme les autres")
      .toContain("Passwort anzeigen");
  });

  it("la dette nommée de l'écran d'accueil ne peut que rétrécir", () => {
    expect(GATE_SCHULD_KEYS.length, "plafond du 02.09.2026 : 16 clés dues, jamais une de plus")
      .toBeLessThanOrEqual(16);
    expect(GATE_SCHULD_TEXTE.length, "plafond du 02.09.2026 : 4 textes JSX hors tt(), jamais un de plus")
      .toBeLessThanOrEqual(4);
  });

  for (const langue of LANGUES) {
    it(`${langue}: chaque clé d'interface possède une traduction`, () => {
      for (const cle of cles) expect(auto[langue], cle).toHaveProperty(cle);
    });
  }

  it("traduit les jours et le numéro de semaine", () => {
    expect(ttFor("fr", "Montag")).toBe("Lundi");
    expect(ttFor("en", "KW")).toBe("Week");
    expect(ttFor("tr", "Sonntag")).toBe("Pazar");
  });

  it("formate dates, mois et semaines dans la langue active", () => {
    setActiveLang("fr");
    expect(dateLabel(new Date(2026, 6, 19))).toBe("19/07/26");
    expect(monthLabel("2026-07").toLowerCase()).toContain("juillet");
    expect(weekLabel({ monday: "2026-07-13", tag: "13.07-19.07.26" })).toContain("Sem. 29");
    setActiveLang("de");
  });
});
