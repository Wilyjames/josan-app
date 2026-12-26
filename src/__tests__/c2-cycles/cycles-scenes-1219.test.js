// ============================================================
//  C2-GARDE-CYCLES (I87, compte 2, 19.12.2026) — un import ajouté AILLEURS ne doit pas casser une scène V2 par un cycle.
//  Cas d'origine : pose n e1a1bffb40, scènes Lage (liste-karte-1219-chromium 0/4, c2-zugang-1219-chromium 0/19) :
//  « init_logic$17 is not a function » — le paquet entre dans le cycle kraftstoff/logic ↔ plausibilitaet par plausibilitaet,
//  appelé au PREMIER NIVEAU avant que init_logic$17 soit défini (import statique de lib/fix403.js ajouté par ROUGES 403).
//
//  ① PAQUET (le détecteur) : chaque scène est assemblée comme dans les bancs Chromium (`buendeln`, sans navigateur) ; un appel
//     `init_A()` de premier niveau qui atteint un `init_B` défini plus bas = rouge, avec la chaîne. Liste nommée des cas connus.
//  ② GRAPHE STATIQUE (la carte) : les cycles d'imports atteints depuis les mêmes entrées, leurs PORTES (membres où l'on entre de
//     l'extérieur) et les appels au chargement d'un nom venu du cycle. Liste nommée (propriétaire) : vert aujourd'hui, rouge si un
//     cycle nouveau, une porte nouvelle ou un appel au chargement apparaît. LIMITE : ② ne voit pas un chemin qui ne passe QUE
//     par la paie (lohnsaetze.js → stammdatenTabellen.js ici) — c'est pourquoi ① existe : l'assembleur, lui, la traverse.
//  ③ contre-épreuve : tant que stammdatenTabellen.js → fix403.js → verlauf.js (statiques), ① DOIT retrouver kraftstoff logic ↔
//     plausibilitaet ; sinon (b19a244ce1 du compte 1, ou patch besoins/garde-cycles/01), ① ne doit plus le voir.
//  PAIE : chemins seulement (ni le graphe ni le paquet ne lisent une région/un fichier de paie). Aucun lookbehind.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { befund, WURZEL } from "./_graphe.js";
import { ladeReihenfolge } from "./_paquet.js";

const GEMEINSAM = ["src/styles.js", "src/data/backendFlag.js", "src/lib/schalterKarte.js"];
const SZENEN = {
  lage: ["src/modules/v2/ansicht/lage/V2LageVoll.jsx", "src/modules/v2/ansicht/V2LageKopf.jsx", "src/modules/v2/ansicht/karte/ListeKarte.jsx"],
  dossier: ["src/modules/v2/ansicht/V2Dossier.jsx", "src/modules/v2/ansicht/V2WochenplanBand.jsx"],
  krise: ["src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/V2Vergleich.jsx"],
  zwilling: ["src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"],
  pilot: ["src/modules/v2/ansicht/pilot/pilotHost.jsx"],
};
const buehne = (dateien) => [...GEMEINSAM, ...dateien].map((d, i) => `import * as m${i} from "${d}";`).join("\n")
  + `\nwindow.__szene = [${[...GEMEINSAM, ...dateien].map((_, i) => `m${i}`).join(", ")}];\n`;

// ① cas connus : « scène · appel → cible » ; propriétaire ; sortie prévue.
const PAQUET_BEKANNT = {
  "lage · init_plausibilitaet → init_logic$17": "compte 1 — ROUGES 403 (stammdatenTabellen.js → fix403.js → verlauf.js) ; levé par b19a244ce1 (compte 1) — gardé nommé pour les têtes plus anciennes",
};
const schluessel = (szene, t) => `${szene} · ${t.aufruf} → ${t.ziel}`;

// ② cycles connus (membres triés) → propriétaire ; portes attendues (triées). Tout écart = rouge.
const ZYKLEN_BEKANNT = {
  // 26.12 (Zug 66) : startLesen1223.js, les lectures d'avance par paquets, entre dans le même anneau ; quatre portes comme avant, « laden » vide.
  // 23.12 (h98, d868b998900) : la lecture groupée du départ entre dans l'anneau data ↔ storage ; aucun appel au chargement (« laden » vide, vérifié ci-dessous).
  // 22.12 (C2-GARDES-RETRAIT-4, q11) : la paie ouverte, le graphe suit lohn/logic, lohn/nachweis, abschluss et ln/management :
  // les trois anciens cycles einsatzsteuerung, abwesenheit/antraege/verwaltung et kraftstoff ne forment plus qu'UN SCC de 12.
  // Rien de nouveau dans le code : ces arêtes existaient, la garde les cachait. Aucun appel au chargement (« laden » vide) ;
  // ① (l'assembleur) reste vert pour les 5 scènes, donc pas d'init appelé avant sa définition (cas init_logic$17 couvert par ③).
  // 23.12 (C2-PLAN-BILD) : l'anneau de 12 est rompu. fahrgemeinschaft/sitze.js et kraftstoff/schwelle.js portent les deux seules valeurs qui le fermaient ;
  // restent trois petits anneaux (7 portes au lieu de 12), abschluss, ln, lohn et verbrauchSchaetzung n'en font plus partie. L'ancien anneau, s'il revient, est rouge.
  "src/lib/planungsAssistent.js|src/modules/einsatzsteuerung/logic.js": "compte 1 (einsatzsteuerung)",
  "src/modules/abwesenheit/logic.js|src/modules/antraege/logic.js|src/modules/verwaltung/logic.js": "compte 1 (abwesenheit/antraege/verwaltung)",
  "src/modules/kraftstoff/logic.js|src/modules/kraftstoff/plausibilitaet.js": "compte 1 (kraftstoff)",
  "src/lib/weekEinsaetzeCache.js|src/lib/woche.js": "compte 1 (lib : woche ↔ cache des Einsätze, visible depuis que la paie est lue)",
  "src/modules/abwesenheit/components/GespraechTermin2Dialog.jsx|src/modules/abwesenheit/components/GespraechTerminDialog.jsx|src/modules/abwesenheit/gespraechTermin.js|src/modules/abwesenheit/gespraechTerminFrage.js": "compte 1 (abwesenheit)",
  "src/modules/dispoteam/logic.js|src/modules/dispoteam/modern.js": "compte 1 (dispoteam)",
  "src/modules/v2/anschluss/juges/abdeckung.js|src/modules/v2/anschluss/juges/richter.js": "compte 1 (v2/anschluss)",
  // 24.12 (Z2) : deux anneaux déjà en production (h102, 8e8b22d0e34), vus seulement maintenant depuis les scènes ; aucun appel au chargement (« laden » vide, mesuré).
  "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js|src/modules/planspiel1215/lesen/innen/signale.js": "compte 1 (planspiel1215/lesen)",
  "src/modules/planspielFassung/direkt/hilfe/luecke.js|src/modules/planspielFassung/direkt/hilfe/orte.js|src/modules/planspielFassung/direkt/lauf.js": "compte 4 (planspielFassung/direkt)",
  // 24.12 (train 38) : la liste des Unbestätigte demande qui ne vient plus, et « qui ne vient plus » demande la fin de la Schicht ; deux fonctions, appelées à l'exécution (« laden » vide, mesuré par A1).
  "src/modules/abwesenheit/trittAn1224.js|src/modules/bestaetigung/logic.js": "compte 4 (abwesenheit ↔ bestaetigung)",
  // 25.12 (LOTS-RESTES) : cinq anneaux atteints depuis les scènes par des import() à la demande ; mesuré un par un : « laden » vide, rien n'est appelé au chargement.
  "src/legacy/App.jsx|src/modules/dateien/SpeicherView.jsx|src/modules/ma/MaPlan.jsx|src/modules/mitteilungen/MsgsView.jsx|src/modules/stammdaten/StammdatenSchirm.jsx": "compte 4 (App ↔ quatre écrans sortis d'App.jsx, qui lui reprennent des aides)",
  "src/lib/assistent/wissen/fragen/index.js|src/lib/assistent/wissen/fragen/leser/index.js|src/lib/assistent/wissen/fragen/leser/smart.js": "compte 4 (Wily, lecteurs des questions)",
  "src/lib/assistent/wissen/fragen/leser/dinge1224.js|src/lib/assistent/wissen/fragen/leser/geld1224.js|src/lib/assistent/wissen/fragen/leser/mehrGeld.js": "compte 4 (Wily, lecteurs des questions)",
  // 26.12 (Zug 64) : l'anneau kartenWache ↔ planFrei s'est agrandi (la garde « rien ne se perd » relit la carte) ; une porte par fichier, toutes appelées à l'exécution, « laden » vide.
  "src/modules/assistent/auftragWeiter1225.js|src/modules/assistent/kurzAuftrag1225.js|src/modules/assistent/voll1224/hausFrei1226.js|src/modules/assistent/voll1224/kartenDeckung1225.js|src/modules/assistent/voll1224/kartenWache.js|src/modules/assistent/voll1224/nichtsVerloren1226.js|src/modules/assistent/voll1224/planFrei.js|src/modules/assistent/voll1224/werteImSatz1225.js": "compte 4 (Wily)",
  "src/modules/assistent/voll1224/haus-a5b.js|src/modules/assistent/voll1224/haus-a5c.js": "compte 4 (Wily, phrases du logement)",
  // 26.12 (LOTS-RESTES) : déjà dans le 66. Le démarrage lit d'avance, la lecture partagée demande à frische.js si l'appel lit ; que des fonctions, appelées à l'exécution (« laden » vide, mesuré ci-dessous).
  "src/data/backendFlag.js|src/data/vorLesenKarte1223.js|src/lib/frische.js|src/lib/startLesen1223.js|src/lib/storage.js|src/lib/vorLesen1223.js|src/modules/planspielFassung/direkt/leseFenster.js": "compte 4 (démarrage, lectures d'avance)",
  "src/lib/assistent/wissen/fragen/leser/betrieb1224.js|src/lib/assistent/wissen/fragen/leser/dokumente.js|src/lib/assistent/wissen/fragen/leser/koordination.js": "compte 4 (Wily, lecteurs des questions)",
  "src/modules/projekte/components/LvLosePanel.jsx|src/modules/projekte/components/NachtragModellPanel.jsx": "compte 1 (projekte)",
  // 26.12 (Zug 65) : un lecteur reprend la réponse d'un autre domaine ; à l'exécution, « laden » vide.
  "src/lib/assistent/wissen/fragen/leser/betrieb1224.js|src/lib/assistent/wissen/fragen/leser/dokumente.js|src/lib/assistent/wissen/fragen/leser/koordination.js": "compte 4 (Wily, lecteurs des questions)",
  // 26.12 (Zug 63) : le chat reconnaît un ordre « für mich », et cette lecture reprend la première phrase ; deux fonctions, appelées à l'exécution (« laden » vide, mesuré ci-dessous).
  "src/modules/wilyChat1225/fuerMich.js|src/modules/wilyChat1225/satz.js": "compte 4 (Wily im Chat)",
};
const VERNETZUNG = "src/lib/vernetzung/";   // zone compte 1 : un cycle entièrement dans lib/vernetzung est nommé par son dossier
const TAGESBERICHT = "src/modules/tagesbericht/";
const ZWILLINGZUSTAND = "src/modules/zwillingZustand/";
const zyklusName = (glieder) => {
  const k = glieder.join("|");
  if (ZYKLEN_BEKANNT[k]) return k;
  for (const d of [VERNETZUNG, TAGESBERICHT, ZWILLINGZUSTAND]) if (glieder.every((g) => g.startsWith(d))) return `${d}*`;
  return k;
};
const ORDNER_BEKANNT = { [`${VERNETZUNG}*`]: "compte 1 (lib/vernetzung, zone compte 1)", [`${TAGESBERICHT}*`]: "compte 1 (tagesbericht)", [`${ZWILLINGZUSTAND}*`]: "compte 1 (zwillingZustand)" };

describe("C2-GARDE-CYCLES · ① paquet de chaque scène : aucun init appelé avant d'être défini", () => {
  const funde = {};
  for (const [szene, dateien] of Object.entries(SZENEN)) {
    it(`scène ${szene}`, async () => {
      const skript = await buendeln(buehne(dateien), { einStueck: true });
      expect(skript.startsWith("window.__buendelFehler"), `${szene} : assemblage`).toBe(false);
      const r = ladeReihenfolge(skript);
      funde[szene] = r.treffer;
      const neu = r.treffer.filter((t) => !PAQUET_BEKANNT[schluessel(szene, t)])
        .map((t) => `${schluessel(szene, t)} · ligne ${t.zeile} (${t.region}) avant la définition ligne ${t.def} (${t.defRegion}) · ${t.kette.join(" → ")}`);
      expect(neu).toEqual([]);
    }, 240000);
  }
  it("③ contre-épreuve : kraftstoff logic ↔ plausibilitaet trouvé tant que stammdatenTabellen.js → fix403.js → verlauf.js (statiques), absent sinon", async () => {
    // La cascade d'origine demande les DEUX arêtes statiques : stammdatenTabellen.js → lib/fix403.js, et fix403.js → verlauf.js
    // (verlauf → vernetzung → … → kraftstoff/repository → plausibilitaet). Le compte 1 a coupé la 2e (b19a244ce1) ; le patch 01 coupait la 1re.
    const stat = /^import\s*\{[^}]*\bfix403Tor\b[^}]*\}\s*from\s*["'][./]*lib\/fix403\.js["']/m.test(readFileSync(join(WURZEL, "src/data/repositories/stammdatenTabellen.js"), "utf8"))
      && /from\s*["']\.\/verlauf\.js["']/.test(readFileSync(join(WURZEL, "src/lib/fix403.js"), "utf8"));
    const r = funde.lage || ladeReihenfolge(await buendeln(buehne(SZENEN.lage), { einStueck: true })).treffer;
    const k = r.find((t) => t.aufruf === "init_plausibilitaet" && t.ziel === "init_logic$17");
    if (stat) {
      expect(k, "le cas d'origine doit être retrouvé").toBeTruthy();
      expect(k.kette.map((x) => x.split(" (")[1])).toEqual(["src/modules/kraftstoff/plausibilitaet.js)", "src/modules/kraftstoff/logic.js)"]);
    } else expect(k).toBeUndefined();
  }, 240000);
});

describe("C2-GARDE-CYCLES · ② graphe statique : cycles, portes, appels au chargement", () => {
  const b = befund([...GEMEINSAM, ...Object.values(SZENEN).flat()]);
  it("chaque cycle atteint est nommé (propriétaire) ; aucun appel au chargement d'un nom venu du cycle", () => {
    const unbekannt = b.zyklen.map((z) => zyklusName(z.glieder)).filter((n) => !ZYKLEN_BEKANNT[n] && !ORDNER_BEKANNT[n]);
    expect(unbekannt).toEqual([]);
    expect(b.zyklen.flatMap((z) => z.laden)).toEqual([]);
  });
  it("les portes des cycles connus ne changent pas (une porte nouvelle = un ordre d'évaluation nouveau possible)", () => {
    const jetzt = Object.fromEntries(b.zyklen.map((z) => [zyklusName(z.glieder), z.tueren.length]));
    expect(jetzt).toEqual(PORTES);
  });
  // 22.12 (C2-GARDES-RETRAIT-4, q11) : « la paie n'est jamais ouverte » retiré — la garde de paie n'existe plus.

});

// Nombre de portes relevé le 19.12 sur pose n c66236039a (+ cette garde) : identique sur reprise/c2-sens-essai-n-1219 @16a26fc6fb.
const PORTES = {
  "src/data/backendFlag.js|src/data/vorLesenKarte1223.js|src/lib/frische.js|src/lib/startLesen1223.js|src/lib/storage.js|src/lib/vorLesen1223.js|src/modules/planspielFassung/direkt/leseFenster.js": 4, "src/lib/assistent/wissen/fragen/leser/betrieb1224.js|src/lib/assistent/wissen/fragen/leser/dokumente.js|src/lib/assistent/wissen/fragen/leser/koordination.js": 3,
  "src/legacy/App.jsx|src/modules/dateien/SpeicherView.jsx|src/modules/ma/MaPlan.jsx|src/modules/mitteilungen/MsgsView.jsx|src/modules/stammdaten/StammdatenSchirm.jsx": 1,
  "src/lib/assistent/wissen/fragen/index.js|src/lib/assistent/wissen/fragen/leser/index.js|src/lib/assistent/wissen/fragen/leser/smart.js": 2,   // 26.12 (Zug 63) : 2e porte, un autre écran entre par les lecteurs ; « laden » reste vide
  "src/lib/assistent/wissen/fragen/leser/dinge1224.js|src/lib/assistent/wissen/fragen/leser/geld1224.js|src/lib/assistent/wissen/fragen/leser/mehrGeld.js": 3,
  "src/modules/assistent/auftragWeiter1225.js|src/modules/assistent/kurzAuftrag1225.js|src/modules/assistent/voll1224/hausFrei1226.js|src/modules/assistent/voll1224/kartenDeckung1225.js|src/modules/assistent/voll1224/kartenWache.js|src/modules/assistent/voll1224/nichtsVerloren1226.js|src/modules/assistent/voll1224/planFrei.js|src/modules/assistent/voll1224/werteImSatz1225.js": 8,
  "src/modules/assistent/voll1224/haus-a5b.js|src/modules/assistent/voll1224/haus-a5c.js": 2,
  "src/modules/projekte/components/LvLosePanel.jsx|src/modules/projekte/components/NachtragModellPanel.jsx": 1,
  "src/lib/planungsAssistent.js|src/modules/einsatzsteuerung/logic.js": 2,
  "src/modules/abwesenheit/logic.js|src/modules/antraege/logic.js|src/modules/verwaltung/logic.js": 3,
  "src/modules/kraftstoff/logic.js|src/modules/kraftstoff/plausibilitaet.js": 2,
  "src/lib/weekEinsaetzeCache.js|src/lib/woche.js": 2,
  // 3e porte (h80, 8da3dd2eca3 « Planspiel eingestellt paquet 4 », clé planspiel:ablaeufe_takt_1221 AUS) : leserRpc.js → laufTakt1221.js
  // ⇢ lauf.js / ausfuehren.js, par import() DYNAMIQUE dans LADEN(), appelé seulement clé AN — jamais au chargement ; « laden » reste [].
  "src/lib/vernetzung/*": 3,
  "src/modules/abwesenheit/components/GespraechTermin2Dialog.jsx|src/modules/abwesenheit/components/GespraechTerminDialog.jsx|src/modules/abwesenheit/gespraechTermin.js|src/modules/abwesenheit/gespraechTerminFrage.js": 2,   // 25.12 : une 2e porte, un écran de plus ouvre le même dialogue ; « laden » vide
  "src/modules/dispoteam/logic.js|src/modules/dispoteam/modern.js": 2,
  // 23.12 (h98) : l'anneau du tagesbericht est rompu ; s'il revient, la garde est rouge
  "src/modules/v2/anschluss/juges/abdeckung.js|src/modules/v2/anschluss/juges/richter.js": 1,
  "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js|src/modules/planspiel1215/lesen/innen/signale.js": 1,   // 24.12 : comme en production
  "src/modules/planspielFassung/direkt/hilfe/luecke.js|src/modules/planspielFassung/direkt/hilfe/orte.js|src/modules/planspielFassung/direkt/lauf.js": 2,   // 24.12 : comme en production
  "src/modules/abwesenheit/trittAn1224.js|src/modules/bestaetigung/logic.js": 2,
  "src/modules/wilyChat1225/fuerMich.js|src/modules/wilyChat1225/satz.js": 1,
  "src/lib/assistent/wissen/fragen/leser/betrieb1224.js|src/lib/assistent/wissen/fragen/leser/dokumente.js|src/lib/assistent/wissen/fragen/leser/koordination.js": 3,
  "src/modules/zwillingZustand/*": 3,
};
