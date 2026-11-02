// ============================================================
//  BUGS-947 · L07 — LES ECRANS DU CARBURANT.
//
//  S146-1  les verdicts d adresse sont ranges sous « umweg<index> » : le
//          retrait d un detour decalait les DETOURS et laissait les verdicts
//          en place, donc un « geprüft » vert se lisait a cote d une adresse
//          jamais verifiee.
//  S146-5  tout decocher envoyait `freigegebenFuer: []` : l argent partait
//          libere POUR AUCUN chantier.
//  S146-6  `uk.unterkuenfte`/`uk.entscheidungen` a `null` veut dire « pas
//          encore lu » ; la Prüfung concluait « ni lit ni decision ».
//  S146-7  le mois, le jour et la longueur du mois de la prevision venaient
//          du `new Date()` du navigateur.
//  S147-1  les boutons de Prüfung ne regardaient que `busy`.
//  S147-2  `darfVerlust` etait une liste de roles ecrite en dur.
//  S147-3  les deux commandes d argent des SOLDES n avaient ni droit ni
//          verrou d occupation.
//  S148-3  /  S148-7  la lecture OCR qui revient en dernier gagnait.
//  S149-2  `MitAutoRecap` ne relisait jamais `startIso`.
//  S150-5  un echec de la lecture du parc laissait `laedt` vrai pour toujours.
//
//  Ces defauts vivent dans des composants React et un hook ; la maison tourne
//  ses bancs en node, sans DOM. On lit donc la SOURCE — et, pour la partie
//  calculable (le decalage des verdicts, le mois de Berlin), on rejoue la
//  MEME expression, a la lettre.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb, bisNaechsteFunktion, bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { berlinTag } from "../../../lib/dates.js";

const lies = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), "utf8");
const ANFRAGE = lies("src/modules/kraftstoff/components/KraftstoffAnfrage.jsx");
const LT_ANFRAGEN = lies("src/modules/kraftstoff/components/LeitstandAnfragen.jsx");
const LT_BELEGE = lies("src/modules/kraftstoff/components/LeitstandBelege.jsx");
const MEINE = lies("src/modules/kraftstoff/components/MeineAnfragen.jsx");
const RECAP = lies("src/modules/kraftstoff/components/MitAutoRecap.jsx");
const HOOKS = lies("src/modules/kraftstoff/hooks.js");

describe("S146-1 — un verdict d adresse ne change pas d adresse", () => {
  it("le retrait d un detour decale les verdicts avec lui", () => {
    expect(ANFRAGE, "la fonction de decalage existe").toMatch(/function umwegStatusOhne\(status, weg\)/);
    const i = ANFRAGE.indexOf('onClick={() => {\n                patch({ umwege: entwurf.umwege.filter');
    expect(i, "le bouton « entfernen » l appelle").toBeGreaterThan(0);
    expect(koerperAb(ANFRAGE, i)).toMatch(/umwegStatusOhne\(s, i\)/);
  });

  it("et le decalage est juste (la MEME expression, rejouee)", () => {
    // Recopiee a la lettre de la source.
    const umwegStatusOhne = (status, weg) => {
      const raus = {};
      for (const [k, v] of Object.entries(status || {})) {
        const m = /^umweg(\d+)$/.exec(k);
        if (!m) { raus[k] = v; continue; }
        const i = +m[1];
        if (i === weg) continue;
        raus["umweg" + (i > weg ? i - 1 : i)] = v;
      }
      return raus;
    };
    const vorher = { start: "geprueft", ziel: "geprueft",
      umweg0: "geprueft", umweg1: "unbekannt", umweg2: "geprueft" };
    // On retire le detour 1 : le verdict du 2 glisse en 1, le 2 disparait.
    expect(umwegStatusOhne(vorher, 1)).toEqual({ start: "geprueft", ziel: "geprueft",
      umweg0: "geprueft", umweg1: "geprueft" });
    // On retire le premier : les deux autres glissent.
    expect(umwegStatusOhne(vorher, 0)).toEqual({ start: "geprueft", ziel: "geprueft",
      umweg0: "unbekannt", umweg1: "geprueft" });
    // Le dernier : rien ne glisse, seul le sien part.
    expect(umwegStatusOhne(vorher, 2)).toEqual({ start: "geprueft", ziel: "geprueft",
      umweg0: "geprueft", umweg1: "unbekannt" });
    // Les verdicts qui ne sont pas des detours ne bougent jamais.
    expect(umwegStatusOhne({ start: "x" }, 0)).toEqual({ start: "x" });
  });
});

describe("S146-5 — zero Baustelle cochee n est pas une liberation", () => {
  it("`tuAnnehmen` refuse avant d appeler `annehmen`", () => {
    const i = LT_ANFRAGEN.indexOf("await annehmen({ anfrageId: a.id");
    expect(i).toBeGreaterThan(0);
    const davor = LT_ANFRAGEN.slice(Math.max(0, i - 900), i);
    expect(davor).toMatch(/nurFuer\.size === 0/);
    expect(davor, "et il SORT").toMatch(/return;/);
    // 16.10, troisieme tour : meme correction que ci-dessus — la chaine que
    // je gelais n existait dans aucun catalogue.
    expect(davor, "en nommant ce qui manque, par une clef traduite")
      .toMatch(/tt\("Aufteilung: mindestens eine Baustelle wählen"\)/);
  });
});

// ------------------------------------------------------------
//  16.10.2026, SECOND TOUR — CETTE CLAUSE GELAIT UN CORRECTIF TROP LARGE, et
//  le lot L13 l a mesure sur l arbre d integration : le banc
//  `w269-tankgeld-oder-unterkunft` ⑰ — dix-neuf clauses, VERT sur la base —
//  perdait l ancre `kraftstoff.anfrage.unterkunft-pruefung`.
//
//  Elle exigeait `if (!Array.isArray(uk.unterkuenfte) ||
//  !Array.isArray(uk.entscheidungen)) return null;` — c est-a-dire l extinction
//  de TOUTE la carte. Or le signal principal de cette Prüfung, le SEUIL sur le
//  Tank de la semaine, ne doit rien a ces deux listes. Mon correctif faisait
//  donc disparaitre « il faut verifier ou part l argent » pendant que l ecran
//  charge. La clause demande maintenant la PROPRIETE juste, en deux moities :
//  le seuil SURVIT a une source non lue, et la seule conclusion qu un lit non
//  lu pouvait porter — la raison de REPOS — se tait.
// ------------------------------------------------------------
describe("S146-6 — « pas encore lu » n est pas « rien », mais ce n est pas « rien a dire »", () => {
  const i = LT_ANFRAGEN.indexOf("const pruefungVon = (a) => {");
  const corps = () => {
    expect(i, "la fonction existe").toBeGreaterThan(0);
    return koerperAb(LT_ANFRAGEN, i);
  };

  it("plus aucune extinction en bloc de la Prüfung", () => {
    expect(corps(), "le `return null` large a disparu")
      .not.toMatch(/if \(!Array\.isArray\(uk\.unterkuenfte\) \|\| !Array\.isArray\(uk\.entscheidungen\)\) return null;/);
  });

  it("la Prüfung est rendue telle quelle des que le lit EST lu", () => {
    expect(corps(), "lit lu = rien a retirer")
      .toMatch(/if \(!p \|\| !p\.aktiv \|\| Array\.isArray\(uk\.unterkuenfte\)\) return p;/);
  });

  it("et seule la raison de REPOS se tait quand le lit n est pas lu", () => {
    const k = corps();
    expect(k, "on ne touche que `ruhe.hinweis`").toMatch(/if \(!\(p\.ruhe && p\.ruhe\.hinweis\)\) return p;/);
    expect(k, "la raison est retiree par son propre texte")
      .toMatch(/const gruende = p\.gruende\.filter\(\(g\) => g !== p\.ruhe\.text\);/);
    expect(k, "une carte sans raison ne se montre pas").toMatch(/if \(!gruende\.length\) return null;/);
    expect(k, "et le signal de repos cesse de valoir")
      .toMatch(/return \{ \.\.\.p, gruende, ruhe: \{ \.\.\.p\.ruhe, hinweis: false \} \};/);
  });

  it("le reproche, lui, ne pouvait PAS naitre d une liste non lue — mesure chez la source", () => {
    // La clause ne se contente pas de mon raisonnement : elle le verifie dans
    // `tankgeld.js`. `widerspruch` exige un lit CONNU, donc une liste non lue
    // n accuse personne ; c est ce qui rend le retrait de la seule raison de
    // repos suffisant.
    const TG = lies("src/modules/unterkunft/tankgeld.js");
    expect(TG, "la contradiction exige un lit connu")
      .toMatch(/const widerspruch = !!vorhanden && tank\.tage >= P\.tankAufmerksamkeitAbTagen/);
    expect(TG, "et la raison de repos est batie sur l ABSENCE de lit")
      .toMatch(/hinweis: ruheTage >= P\.ruheHinweisAbTagenInFolge && !unterkunftVorhanden/);
    expect(TG, "le seuil, lui, ne lit que le Tank et le plan")
      .toMatch(/const schwelle = tageBasis >= P\.tankAufmerksamkeitAbTagen && betragBasis >= P\.tankAufmerksamkeitAbEuro;/);
  });

  it("et `geprueft` ne s affiche que s il existe : une liste non lue se tait deja", () => {
    expect(LT_ANFRAGEN).toMatch(/\{pruefung\.geprueft &&/);
  });
});

describe("S146-7 — le mois et le jour sont ceux de Berlin", () => {
  it("la prevision lit `berlinTag`, pas le navigateur", () => {
    expect(LT_ANFRAGEN).toMatch(/import \{ monthKey, berlinTag \}/);
    const i = LT_ANFRAGEN.indexOf("const monatAnfragen = genehmigteDesMonats");
    expect(i).toBeGreaterThan(0);
    const davor = LT_ANFRAGEN.slice(Math.max(0, i - 1500), i);
    expect(davor).toMatch(/berlinTag\(new Date\(\)\)/);
    expect(davor, "et plus `heute.getDate()`").not.toMatch(/heute\.getDate\(\)/);
  });

  it("et le mois de Berlin est bien l autre mois a 00:30 le 1er", () => {
    // 30.09 22:30 UTC = 01.10 00:30 a Berlin. Le navigateur en UTC lirait
    // septembre ; la maison lit octobre.
    const b = berlinTag(new Date("2026-09-30T22:30:00.000Z"));
    expect(b).toBe("2026-10-01");
    expect(b.slice(0, 7)).toBe("2026-10");
    // La longueur du mois, par la MEME expression que la source.
    const m = b.slice(0, 7);
    const tage = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate();
    expect(tage, "octobre porte 31 jours").toBe(31);
    expect(+b.slice(8, 10), "et on est le 1er").toBe(1);
  });
});

describe("S147-1 / S147-2 / S147-3 — un seul droit par ecran", () => {
  it("les trois boutons de Prüfung sont derriere le droit", () => {
    const i = LT_BELEGE.indexOf("function BelegPruefung(");
    const j = LT_BELEGE.indexOf("\nfunction TransaktionsKarte(");
    const bloc = LT_BELEGE.slice(i, j);
    expect(bloc, "le droit se lit avec la surcharge")
      .toMatch(/darfSchreiben\("kraftstoff", drole, schreibRechte \|\| null\)/);
    expect((bloc.match(/disabled=\{busy \|\| !darf/g) || []).length,
      "les trois commandes").toBeGreaterThanOrEqual(3);
    expect(bloc, "et le droit VOYAGE jusqu a la porte").toMatch(/\.\.\.args, \.\.\.recht/);
  });

  it("et le parent le lui passe", () => {
    const i = LT_BELEGE.indexOf("<BelegPruefung ");
    expect(i).toBeGreaterThan(0);
    const balise = LT_BELEGE.slice(i, LT_BELEGE.indexOf("/>", i));
    expect(balise).toMatch(/drole=\{drole\}/);
    expect(balise).toMatch(/schreibRechte=/);
  });

  it("S147-2 — `darfVerlust` n est plus une liste de roles en dur", () => {
    expect(LT_BELEGE).toMatch(/const darfVerlust = darfRevidieren;/);
    expect(LT_BELEGE, "plus aucune liste de roles en dur pour ce droit")
      .not.toMatch(/darfVerlust = drole === "kraftstoff"/);
  });

  // 16.10.2026, SECOND TOUR — cette clause gelait le verrou sous sa forme
  // fautive : UN etat compare par `maId`, que la seconde ligne de solde
  // ecrasait. Elle demande desormais la serrure PAR LIGNE (`lohnLaeuft`).
  // Le detail se mesure dans L07-VERROUS-second-tour.
  it("S147-3 — les deux commandes des soldes ont droit ET verrou", () => {
    const i = LT_BELEGE.indexOf("lohnabzugVorschlagen({");
    expect(i).toBeGreaterThan(0);
    const davor = LT_BELEGE.slice(Math.max(0, i - 700), i);
    expect(davor).toMatch(/disabled=\{!darfRevidieren \|\| lohnLaeuft\(s\.maId\)\}/);
    const j = LT_BELEGE.indexOf("aufrechnungFreischalten({");
    const davor2 = LT_BELEGE.slice(Math.max(0, j - 700), j);
    expect(davor2).toMatch(/disabled=\{!darfRevidieren \|\| lohnLaeuft\(s\.maId\)\}/);
  });
});

describe("S148-3 / S148-7 — la lecture OCR qui revient en dernier ne gagne plus", () => {
  it("un compteur de course garde les deux formulaires", () => {
    expect(MEINE).toMatch(/const ocrLauf = useRef\(0\)/);
    expect((MEINE.match(/const n = \+\+ocrLauf\.current/g) || []).length,
      "les DEUX lectures").toBe(2);
    expect((MEINE.match(/if \(n !== ocrLauf\.current\) return;/g) || []).length).toBe(2);
  });

  it("et la garde precede toute ecriture d etat", () => {
    for (const m of MEINE.matchAll(/erkenneDateien\([^)]*\)\.then\(\(r\) => \{([\s\S]{0,260}?)\}\)/g)) {
      const corps = m[1];
      const garde = corps.indexOf("if (n !== ocrLauf.current) return;");
      const schreiben = corps.indexOf("setOcr(r.summe)");
      expect(garde, "la garde est la").toBeGreaterThanOrEqual(0);
      expect(garde, "et elle passe devant").toBeLessThan(schreiben);
    }
  });
});

describe("S149-2 — le recap suit la semaine choisie", () => {
  it("l ancre se re-derive de `startIso` quand il bouge", () => {
    expect(RECAP).toMatch(/const \[letzterStart, setLetzterStart\] = useState\(startIso\)/);
    expect(RECAP).toMatch(/if \(startIso && startIso !== letzterStart\) \{ setLetzterStart\(startIso\); setAnker\(startIso\); \}/);
  });
});

describe("S150-5 — un echec de lecture se dit, il ne tourne pas sans fin", () => {
  it("`useFahrzeuge` expose son echec", () => {
    const i = HOOKS.indexOf("export function useFahrzeuge()");
    const corps = bisNaechsteFunktion(HOOKS, i);
    expect(corps).toMatch(/fehler: q\.isError/);
  });

  it("et la semaine estimee le compte dans son `fehler`", () => {
    const i = HOOKS.indexOf("fehler: distQ.isError");
    expect(i).toBeGreaterThan(0);
    expect(bisMarke(HOOKS, i, "\n")).toMatch(/fz\.fehler/);
  });
});
