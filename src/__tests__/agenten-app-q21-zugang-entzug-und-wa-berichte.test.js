// ============================================================
//  03.09.2026 — DEUX DECISIONS DE PROPRIETAIRE POSEES DANS src/legacy/App.jsx :
//
//  Q21 (LA PORTEE) — un droit ne se perd pas que par « ✎ Rollen ». Il se perd
//  AUSSI quand on desactive un compte (la personne perd TOUT, y compris le
//  droit d'entrer) et quand on le supprime. Depuis ce matin `saveRollen`
//  previent l'interesse ; ces deux gestes-la restaient muets. Mesure du 13.08
//  (n°127) : le statut bascule, les boutons s'inversent, et la personne
//  l'apprend en butant sur l'ecran de connexion.
//
//  LES RAPPORTS WHATSAPP — `wkBericht` et `moBericht` fabriquent le SEUL texte
//  de l'app qui en SORT : la Chefin le copie tel quel dans WhatsApp. Il etait
//  ecrit en allemand brut, hors de tt(), phrase par phrase. Un ecran allemand
//  se contourne (on change de langue) ; un message allemand deja parti, non.
//
//  POURQUOI CE BANC LIT LE FICHIER. App.jsx ne s'importe pas dans un banc
//  (src/supabase.js touche `window` des le chargement) et ses fonctions vivent
//  DANS des composants React. Ce banc mesure donc le texte REEL du fichier —
//  jamais une reconstitution — et, la ou une regle s'isole, il l'EXECUTE :
//  `meldeZugangEntzug` est un helper de module, on l'extrait du fichier tel
//  qu'il est livre et on le joue avec de vraies dependances.
// ============================================================
import { describe, expect, it } from "vitest";
import { bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { rechtEntzogenNotif } from "../modules/notifications/ereignisse.js";
import { clean } from "../lib/format.js";
import { tt } from "../i18n.js";
import { quelle, quellen } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const traverse = traverseModule.default || traverseModule;
const APP = quelle();

// ------------------------------------------------------------
//  Q21 · LA PORTEE — LE COMPTE DESACTIVE ET LE COMPTE SUPPRIME PARLENT
// ------------------------------------------------------------
/** Le helper TEL QU'IL EST LIVRE, extrait du fichier et joue avec le vrai
 *  fabricant de notification, le vrai `clean`, le vrai `tt` — seul le
 *  repository est remplace par un carnet qui note ce qui part. */
function helperMitCarnet() {
  const start = APP.indexOf("function meldeZugangEntzug(");
  expect(start, "le helper Q21 doit exister dans App.jsx").toBeGreaterThan(-1);
  const ende = APP.indexOf("\n// ================================================================", start);
  const quelle = APP.slice(start, ende > 0 ? ende : start + 1500);
  const gesendet = [];
  const repo = { sende: (n) => { gesendet.push(n); return Promise.resolve(n); } };
  const fabrik = new Function(
    "rechtEntzogenNotif", "clean", "tt", "notificationsRepository", "console",
    `${quelle}\nreturn meldeZugangEntzug;`,
  );
  return { melde: fabrik(rechtEntzogenNotif, clean, tt, repo, console), gesendet };
}

describe("Q21 · desactiver et supprimer un compte previennent la personne", () => {
  it("① la desactivation part a l'adresse personnelle, en `kritisch`", () => {
    const { melde, gesendet } = helperMitCarnet();
    melde("KTO-7", "Anna Weber", "Proprietaire", "deaktiviert");
    expect(gesendet.length, "une cloche, et une seule").toBe(1);
    const n = gesendet[0];
    // L'adresse vient du module : UN compte, personne d'autre.
    expect(n.an).toBe("konto:KTO-7");
    expect(n.typ).toBe("recht_geaendert");
    expect(n.prioritaet, "un retrait d'acces ne se perd pas dans un defilement")
      .toBe("kritisch");
  });

  it("② …et le texte dit CE QUI ARRIVE, pas « tes droits ont change »", () => {
    const { melde, gesendet } = helperMitCarnet();
    melde("KTO-7", "Anna Weber", "Proprietaire", "deaktiviert");
    const t = gesendet[0].text;
    expect(t, "la personne concernee est nommee").toContain("Anna Weber");
    expect(t, "le geste est nomme").toMatch(/deaktiviert/);
    expect(t, "et sa consequence aussi").toMatch(/nicht mehr anmelden/);
    expect(t, "l'auteur du geste est nomme").toContain("Proprietaire");
    // Le texte generique du module — « deine Rechte wurden geändert » — ne
    // dirait PAS que le compte est coupe : c'est exactement ce qu'on remplace.
    expect(t).not.toContain("deine Rechte wurden geändert");
  });

  it("③ la suppression le dit autrement — elle est definitive", () => {
    const { melde, gesendet } = helperMitCarnet();
    melde("KTO-9", "Bruno Kraft", "Proprietaire", "geloescht");
    const t = gesendet[0].text;
    expect(t).toMatch(/gelöscht/);
    expect(t).toMatch(/alle Rechte sind entzogen/);
    // …et ce n'est pas le meme texte que la desactivation, qui est reversible.
    const zweite = helperMitCarnet();
    zweite.melde("KTO-9", "Bruno Kraft", "Proprietaire", "deaktiviert");
    expect(zweite.gesendet[0].text).not.toBe(t);
  });

  it("④ sans identifiant de compte, RIEN ne part — on ne fait pas croire", () => {
    // `rechtEntzogenNotif` rend `null` : une cloche adressee a « konto: »
    // n'atteindrait personne et ferait croire l'inverse a l'emetteur.
    const { melde, gesendet } = helperMitCarnet();
    melde("", "Anna Weber", "Proprietaire", "deaktiviert");
    melde(null, "Anna Weber", "Proprietaire", "geloescht");
    expect(gesendet).toEqual([]);
  });

  it("⑤ un compte anonyme et un geste anonyme ne cassent rien", () => {
    const { melde, gesendet } = helperMitCarnet();
    melde("KTO-3", "", "", "deaktiviert");
    expect(gesendet.length).toBe(1);
    expect(gesendet[0].text, "sans auteur connu, pas de parenthese vide")
      .not.toMatch(/\(\s*\)/);
    expect(gesendet[0].text).toMatch(/nicht mehr anmelden/);
  });

  it("⑥ `toggleActive` sonne a la COUPURE, jamais a la remise en service", () => {
    const i = APP.indexOf("const toggleActive=async");
    const bloc = APP.slice(i, APP.indexOf("\n  const deleteAcc=async", i));
    expect(bloc).toContain('if(!an)meldeZugangEntzug(p.id,dispoName(p.email,{[String(p.email||"").toLowerCase()]:{name:p.name}},null),verlaufAkteur()?.name||"","deaktiviert");');
    // Un droit RENDU ne sonne pas — meme regle que dans `saveRollen`.
    expect(bloc).not.toMatch(/meldeZugangEntzug\([^)]*"aktiviert"/);
    // Apres l'ecriture ET apres le Verlauf : une cloche perdue se rattrape,
    // un enregistrement annule par une cloche, non.
    expect(bloc.indexOf("callAdmin")).toBeLessThan(bloc.indexOf("meldeZugangEntzug"));
    expect(bloc.indexOf("logEreignis")).toBeLessThan(bloc.indexOf("meldeZugangEntzug"));
  });

  it("⑦ LES DEUX ecrans qui suppriment un acces previennent — pas seulement un", () => {
    // C'est la faute exacte du n°127, puis du n°169 : un balayage qui s'arrete
    // a une porte. Il y a deux `deleteAcc` dans App.jsx (Mein Konto et
    // Stammdaten) et les deux suppriment le meme acces.
    const stellen = [...APP.matchAll(/const deleteAcc=async/g)].map((m) => m.index);
    expect(stellen.length, "il y a bien deux ecrans qui suppriment").toBe(2);
    for (const i of stellen) {
      const bloc = APP.slice(i, APP.indexOf("\n  const ", i + 10));
      expect(bloc, "un `deleteAcc` muet est reapparu").toMatch(/meldeZugangEntzug\(/);
      expect(bloc).toMatch(/"geloescht"\)/);
    }
  });

  it("⑧ la cloche n'interrompt jamais le geste — elle ne fait que se plaindre", () => {
    const i = APP.indexOf("function meldeZugangEntzug(");
    const quelle = APP.slice(i, APP.indexOf("\n// ====", i));
    expect(quelle).toContain(".catch(");
    expect(quelle, "le module reste l'auteur de l'adresse et de la priorite")
      .toContain("rechtEntzogenNotif({kontoId,name,wer})");
  });
});

// ------------------------------------------------------------
//  LES RAPPORTS WHATSAPP — CHAQUE MOT PASSE PAR tt(), RIEN D'AUTRE NE BOUGE
// ------------------------------------------------------------
/** Les morceaux de texte VRAIMENT ecrits dans une fonction : les tronçons
 *  litteraux des gabarits et les chaines — sauf celles qu'on passe a tt(),
 *  qui sont precisement les clefs a traduire. Lu sur l'AST, jamais par
 *  regex : un nom de variable (`altRegelHinweis`, `wochenMonatsAnteile`)
 *  n'est pas du texte, et ne doit pas etre compte comme tel. */
function rohtexteVon(name) {
  const stuecke = [];
  let gefunden = false;
  for (const text of quellen()) traverse(parse(text, { sourceType: "module", plugins: ["jsx"] }), {   // T36 : App.jsx puis chaque écran sorti, parsés à part
    VariableDeclarator(p) {
      if (p.node.id.type !== "Identifier" || p.node.id.name !== name) return;
      gefunden = true;
      p.get("init").traverse({
        TemplateLiteral(q) {
          for (const el of q.node.quasis) stuecke.push(el.value.cooked || "");
        },
        StringLiteral(q) {
          const eltern = q.parentPath;
          const istSchluessel = eltern.node.type === "CallExpression"
            && eltern.node.callee.type === "Identifier" && eltern.node.callee.name === "tt";
          if (!istSchluessel) stuecke.push(q.node.value);
        },
      });
    },
  });
  expect(gefunden, `la fonction ${name} doit exister`).toBe(true);
  return stuecke;
}

// Ce qui a le droit de rester tel quel dans le message : le nom de la maison
// et les unites. Ce sont les « termes internationaux » du garde i18n.
const UNVERAENDERT = /JOSAN-BAHNBETRIEB|Josan-Bahnbetrieb|KW|km|\bl\b|\bn\b/g;

describe("les rapports WhatsApp partent dans la langue de qui les lit", () => {
  for (const name of ["wkBericht", "moBericht"]) {
    it(`${name} : plus une seule phrase allemande hors de tt()`, () => {
      const reste = rohtexteVon(name)
        .join(" ").replace(UNVERAENDERT, " ")
        .match(/[A-Za-zÀ-ž]{2,}/g) || [];
      expect(reste, `${name} ecrit encore en dur : ${reste.join(", ")}`).toEqual([]);
    });
  }

  it("le rapport de semaine garde EXACTEMENT son format — seuls les mots changent", () => {
    // Les destinataires copient ce texte tel quel : memes sauts de ligne,
    // memes puces, memes emojis, memes chiffres aux memes decimales.
    // AUD-D17-007 (04.11.2026) : mêmes décimales (une), virgule allemande — « 12,5 km », plus « 12.5 km ».
    expect(APP).toContain('return`*JOSAN-BAHNBETRIEB · ${tt("Kraftstoff-Bericht")} KW ${String(kw).padStart(2,"0")}*\\n_${wt}_\\n\\n🚗 ${tt("Auto-Einsätze")}: ${rec.n}\\n↔ ${String(rec.km.toFixed(1)).replace(".",",")} km (${tt("Hin & Rück")})\\n⛽ ${String(rec.l.toFixed(1)).replace(".",",")} l · 💶 ${euro(rec.eur)}\\n(${tt("Verbrauch")} ${ft3()?(+sd.verbrauch||8):sd.verbrauch} l/100 km · ${tt("Preis")} ${euro(sd.preis)}/l)`');
    expect(APP).toContain('(cmp!=null?`\\n${tt("Vergleich Vorwoche")}: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`:"")');
    expect(APP).toContain('(rec.fails?`\\n⚠ ${rec.fails} ${tt("Strecke(n) ohne Route — km ggf. unvollständig")}`:"")');
  });

  it("le rapport de mois aussi — la Summe, le budget, la comparaison", () => {
    // AUD-D17-007 (04.11.2026) : mêmes décimales, virgule allemande.
    expect(APP).toContain('t+=`\\n*${tt("Summe")}: ${String(s.km.toFixed(1)).replace(".",",")} km · ${String(s.l.toFixed(1)).replace(".",",")} l · ${euro(s.eur)}*`;');
    expect(APP).toContain('if(budget)t+=`\\n${tt("Budget")}${budgetStd?` (${tt("Standardwert")})`:""} ${euro(budget)}: ${Math.round(s.eur/budget*100)} % ${tt("verbraucht")}`;');
    expect(APP).toContain('if(cmp!=null)t+=`\\n${tt("Vergleich Vormonat")}: ${cmp>0?"▲":cmp<0?"▼":"·"} ${Math.abs(cmp)} %`;');
  });

  it("les deux rapports signent de la meme facon", () => {
    expect([...APP.matchAll(/Josan-Bahnbetrieb · \$\{tt\("Kraftstoff"\)\}/g)].length).toBe(2);
  });

  it("l'avertissement de l'ancienne regle reste UNE seule phrase, partagee", () => {
    // Le `title` de l'ecran (`altRegelHinweis`) et le rapport WhatsApp citent
    // la MEME clef : deux redactions divergeraient au premier mot corrige.
    const cle = "Woche(n) noch nach der alten Regel gezählt (ganze Woche im Monat des Montags) — neu berechnen verteilt sie auf die Tage.";
    const alle = [...APP.matchAll(/Woche\(n\) noch nach der alten Regel gezählt \(ganze Woche im Monat des Montags\)/g)];
    expect(alle.length, "le title de l'ecran, le title du KPI et le rapport WhatsApp")
      .toBeGreaterThanOrEqual(3);
    // AUCUNE de ces places n'ecrit la phrase en dur : toutes passent par la
    // meme clef, sinon la traduction en couvrirait deux sur trois.
    for (const m of alle)
      expect(APP.slice(m.index - 4, m.index), `place hors de tt() a l'offset ${m.index}`).toBe('tt("');
    expect(APP).toContain(`tt("${cle}")`);
  });
});

// ------------------------------------------------------------
//  Q22, MOITIE ECRAN — L'ECRAN DU SALARIE LIT UN SEUL COMPTE
// ------------------------------------------------------------
const HILFE = readFileSync(new URL("../modules/verwaltung/urlaubMaAnzeige.js", import.meta.url), "utf8");   // T41 VW-18
describe("Q22 · les congés du salarié : quatre lignes, un seul compte", () => {
  const bloc = () => {
    const i = APP.indexOf("const kontoRoh=(vwMa.urlaubKonto||{})");
    expect(i, "le bloc Urlaub du salarie doit exister").toBeGreaterThan(-1);
    return bisMarke(APP, i, "/>");
  };

  it("le compte ENTIER du magasin est passé, `genommenJahre` compris", () => {
    // C'est la condition de la poche : `urlaubRestAnzeige` la replie
    // lui-meme, mais seulement si on lui donne le compte tel qu'il est ecrit.
    expect(bloc()).toContain("const kontoRoh=(vwMa.urlaubKonto||{})[ma&&ma.id]||{};");
    expect(bloc()).toContain("const restA=urlaubRestAnzeige(konto,now,std,belegtU);");
  });

  it("la poche est repliée UNE fois, en lecture, et tout le bloc lit ce compte-là", () => {
    // T41 VW-18 : le repli passe par l'aide urlaubMaKonto (verwaltung/urlaubMaAnzeige.js), UNE fois ; AUS = urlaubKontoAnzeige(kontoRoh, now) dedans.
    expect(bloc()).toContain("const {konto,yr,std}=urlaubMaKonto(kontoRoh,now,{standard:stdKonto,belegt:belegtU,ma});");
    expect(HILFE).toContain("urlaubKontoAnzeige(roh, d)");
    // Le « Genommen » affiche ne peut plus venir d'un autre compte que le
    // « Rest » juste dessous : c'est la contradiction que le tableau de la
    // Verwaltung vient de perdre.
    expect(bloc()).toContain("const genU=urlaubGenommenEffektiv(konto,belegtU);");
    expect(bloc()).toContain("const anz=urlaubAnspruchAnzeige(konto,std);");
    expect(bloc(), "aucune ligne ne relit le compte brut a cote").not.toMatch(/urlaub\w+\(kontoRoh,\s*now,\s*std/);
  });

  it("l'année affichée suit le chiffre affiché", () => {
    // T41 VW-18 : `yr` vient de urlaubMaKonto ; AUS = la formule d'avant, mot pour mot, dans l'aide.
    expect(HILFE).toContain("anzJ.uebernommen ? d.getFullYear() : (roh.jahr || d.getFullYear())");
  });

  it("la règle vient du module — l'écran ne la recopie pas", () => {
    expect(APP).toMatch(/import \{[^}]*urlaubKontoAnzeige[^}]*\} from "\.\.\/modules\/verwaltung\/logic\.js"/);
    expect(APP).toContain('import { urlaubMaKonto } from "../modules/verwaltung/urlaubMaAnzeige.js";');
  });
});
