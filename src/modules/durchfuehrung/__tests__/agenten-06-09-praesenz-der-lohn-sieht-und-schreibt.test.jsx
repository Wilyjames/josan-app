// ============================================================
//  06.09.2026 (03 h 15) · ORDRE DE LE PROPRIÉTAIRE — « l onglet Praesenz doit
//  egalement etre mieux formate, et CE MODULE DOIT EGALEMENT ETRE VU ET
//  BEARBEITET PAR LE LOHN ».
//
//  CE QUE LA MESURE A TROUVE, ET C EST LA MOITIE DE LA REPONSE : le droit
//  EXISTAIT DEJA des deux cotes.
//   · la vue — `DISPO_ALLOW.lohn` porte « durchfuehrung » depuis le 11.08
//     (« durchfuhrung doit aussi etre vue et bearbeitet par le lohn
//     manager ») ; c est l ecran qui monte la Praesenz-Kontrolle ;
//   · l ecriture — `SCHREIB_BEREICHE.durchfuehrung.standard` nomme `lohn`.
//
//  CE QUI MANQUAIT : LE TROISIEME ARGUMENT. Les deux ecrans lisaient la
//  porte en `darfSchreiben(bereich, drole)` — sans la surcharge que la
//  Geschaeftsfuehrung regle dans Stammdaten › Schreibrechte. Le reglage du
//  domaine `durchfuehrung` etait donc DECORATIF : on pouvait le refermer sur
//  le Lohn ou l ouvrir a la Verwaltung, l ecran n en savait rien. C est le
//  defaut que S38 a retire au board Unbestaetigt le 05.09, jamais a
//  celui-ci ; il est retire ici, et ce banc l empeche de revenir.
//
//  QUATRE PREUVES : la vue, le domaine, le refus (verwaltung n ecrit
//  toujours pas), et la trace — quand le Lohn tranche, le journal porte SON
//  nom. Le mois clos, lui, ne bouge pas d un mot : `korrekturPruefen` garde
//  ses quatre profils, et ce banc le fige.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { DISPO_ALLOW, ansichtenVon, SCHREIB_BEREICHE, schreibRollen,
  darfSchreiben } from "../../../lib/roles.js";
import { korrekturPruefen } from "../abschluss.js";
import { kontrolleRepository } from "../kontrolle.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import PraesenzKontrolle from "../components/PraesenzKontrolle.jsx";

const ici = dirname(fileURLToPath(import.meta.url));
const lies = (...p) => readFileSync(join(ici, ...p), "utf8");
const PKX = lies("..", "components", "PraesenzKontrolle.jsx");
const BOARD = lies("..", "components", "DurchfuehrungBoard.jsx");
const APP = lies("..", "..", "..", "legacy", "App.jsx");

/** Le Kasten mesuré : une Schicht nommée, un homme, jeudi (index 3). */
const woche = () => {
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  days[3] = { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", status: "" };
  const titles = Array(7).fill("");
  titles[3] = "BS-PRAESENZ-LOHN";
  return { tag: "KW37", monday: "07.09.2026", blocks: [{
    titles, days,
    pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 3
      ? { gemeldet: "P-LOHN-S06-NOWAK", abgerechnet: "", funktion: "150 SA" }
      : { gemeldet: "", abgerechnet: "", funktion: "" })) }],
  }] };
};

/** L'écran, rendu sans DOM ni réseau — le module lit une query, on lui donne
 *  le client de la maison ; les effets ne courent pas côté serveur. */
const ecran = (drole, opts = {}) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(PraesenzKontrolle, {
    week: woche(), drole, ist: {}, anwesen: {},
    setIst: () => {}, setAnwesen: () => {}, toast: () => {},
    ...opts,
  })));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  setVerlaufAkteur(null);
});

// ------------------------------------------------------------
describe("① LA VUE — le Lohn atteint l'écran qui porte la Präsenz-Kontrolle", () => {
  it("« durchfuehrung » est dans les vues du Lohn, et `ansichtenVon` la rend", () => {
    expect(DISPO_ALLOW.lohn).toContain("durchfuehrung");
    expect(ansichtenVon("lohn")).toContain("durchfuehrung");
  });
  it("c'est BIEN cet écran qui monte le module — le lien n'est pas suppos", () => {
    expect(BOARD).toContain('import PraesenzKontrolle from "./PraesenzKontrolle.jsx"');
    expect(BOARD).toContain("<PraesenzKontrolle week={week} drole={drole}");
    // ============================================================
    //  29.09.2026 · Z4, clause 226 — LE FAIT EST LE MÊME, LA VUE A DEUX
    //  VOLETS. Cette ligne épinglait l'adjacence : la vue `durchfuehrung`
    //  devait monter `DurchfuehrungBoard` au caractère suivant. L'entrée
    //  porte désormais AUSSI la Zeiterfassung — rien n'est retiré, rien
    //  n'est renommé (n°60) —, donc le board se monte sous son volet.
    //
    //  CE QUI EST PROUVÉ ICI NE DIMINUE PAS, IL AUGMENTE : la vue existe,
    //  elle exige une semaine (et le dit par `KeineWoche` au lieu d'un
    //  écran vide), et c'est bien ELLE qui monte le module — l'ancien
    //  littéral ne disait pas le repli, celui-ci le dit.
    // ============================================================
    const VUE_VON = APP.indexOf('{view==="durchfuehrung"&&(week?');
    expect(VUE_VON, "la vue « durchfuehrung » n'exige plus une semaine chargée")
      .toBeGreaterThan(-1);
    const VUE_BIS = APP.indexOf("<KeineWoche go={go}/>)}", VUE_VON);
    expect(VUE_BIS, "la vue « durchfuehrung » n'a plus son repli sans semaine")
      .toBeGreaterThan(VUE_VON);
    const VUE = APP.slice(VUE_VON, VUE_BIS);
    expect(VUE, "la vue « durchfuehrung » ne monte plus DurchfuehrungBoard")
      .toContain("<DurchfuehrungBoard week={week} data={data} drole={drole}");
    // Le second volet est là, et il porte la vue qui lui revient — sinon
    // « Durchführung » aurait gagné un onglet qui ne montre pas les heures.
    expect(VUE, "le volet Zeiterfassung a disparu de la Durchführung")
      .toContain('<Zeiterfassung week={week} sicht="durchfuehrung"');
  });
});

// ------------------------------------------------------------
describe("② LE DOMAINE D'ÉCRITURE — celui qui garde anwesenSetzen", () => {
  it("la présence s'écrit sous le domaine `durchfuehrung`, et le Lohn y est", () => {
    expect(PKX).toContain('rechteDienst.darf("durchfuehrung", drole, schreibRechte)');
    expect(SCHREIB_BEREICHE.durchfuehrung.standard).toContain("lohn");
    expect(schreibRollen("durchfuehrung")).toContain("lohn");
    expect(darfSchreiben("durchfuehrung", "lohn")).toBe(true);
  });
  it("aucun second domaine n'a été inventé pour la présence", () => {
    // La porte est UNE. Un domaine « praesenz » séparé ferait deux vérités
    // sur le même fait — la faute que le §14.2 refuse.
    expect(Object.keys(SCHREIB_BEREICHE)).not.toContain("praesenz");
    expect(Object.keys(SCHREIB_BEREICHE)).not.toContain("anwesenheit");
  });
});

// ------------------------------------------------------------
describe("③ LE REFUS — la Verwaltung n'écrit toujours pas la présence", () => {
  it("elle n'a ni la vue ni le domaine", () => {
    expect(DISPO_ALLOW.verwaltung).not.toContain("durchfuehrung");
    expect(darfSchreiben("durchfuehrung", "verwaltung")).toBe(false);
  });
  it("et l'écran ne lui rend AUCUN geste : ni champ Ist, ni bouton de présence", () => {
    const h = ecran("verwaltung");
    expect(h).toContain("P-LOHN-S06-NOWAK");          // elle voit la ligne…
    expect(h).not.toContain('class="anw');            // …et rien pour l'écrire
    expect(h).not.toContain('placeholder="Ist von"');
    expect(h).not.toContain("pk-geste");
  });
});

// ------------------------------------------------------------
describe("④ LE GESTE — le Lohn écrit, à l'écran", () => {
  it("sous profil `lohn`, les deux boutons et les deux champs sont là", () => {
    const h = ecran("lohn");
    expect(h).toContain('class="anw');
    expect(h).toContain('placeholder="Ist von"');
    expect(h).toContain('placeholder="Ist bis"');
    expect(h).toContain("pk-geste");
  });
  it("un contrôle CLOS lui retire le geste — le cadenas n°95 tient pour lui aussi", () => {
    // `kontrolleRepository` n'est pas sollicité en rendu serveur : la preuve
    // du cadenas vit dans son banc (n°95) ; ici on prouve que le geste dépend
    // bien du couple droit + setter, pas du seul profil.
    const h = ecran("lohn", { setAnwesen: null, setIst: null });
    expect(h).not.toContain('class="anw');
    expect(h).not.toContain('placeholder="Ist von"');
  });
});

// ------------------------------------------------------------
describe("⑤ LE TROISIÈME ARGUMENT — le réglage de la Geschäftsführung est opposable", () => {
  it("les trois écrans passent la surcharge à la porte", () => {
    expect(PKX).toContain('rechteDienst.darf("durchfuehrung", drole, schreibRechte)');
    expect(BOARD).toContain('rechteDienst.darf("durchfuehrung", drole,');
    expect(BOARD).toContain("schreibRechte={schreibRechte || (sd && sd.schreibrechte) || null}");
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : 37d0a8c56 (O1, câblage du
    // stand A16) enveloppe le board dans un fragment avec BestaetigungsStand —
    // la fermeture devient `/></>:` ; la surcharge passée au board ne bouge pas.
    expect(APP).toContain("schreibRechte={(data&&data.stammdaten&&data.stammdaten.schreibrechte)||null}/></>:<KeineWoche go={go}/>)}");
    // et plus une seule lecture à DEUX arguments dans ces deux écrans
    expect(PKX).not.toMatch(/rechteDienst\.darf\("durchfuehrung", drole\)/);
    expect(BOARD).not.toMatch(/rechteDienst\.darf\("durchfuehrung", drole\)/);
  });
  it("une surcharge qui retire le Lohn lui referme l'écran", () => {
    const h = ecran("lohn", { schreibRechte: { durchfuehrung: ["master", "einsatzleiter"] } });
    expect(h).toContain("P-LOHN-S06-NOWAK");
    expect(h).not.toContain('class="anw');
  });
  it("…et une surcharge qui nomme la Verwaltung le lui ouvre", () => {
    const h = ecran("verwaltung", { schreibRechte: { durchfuehrung: ["master", "verwaltung"] } });
    expect(h).toContain('class="anw');
  });
});

// ------------------------------------------------------------
describe("⑥ LA TRACE — quand le Lohn tranche, le journal porte SON nom", () => {
  it("une décision de contrôle écrite par le Lohn nomme l'acteur, pas le rôle", async () => {
    setVerlaufAkteur({ name: "Kevin Bauer", rolle: "lohn" });
    await kontrolleRepository.setzen({
      tag: "KW37", bi: 0, d: 3, status: "bestaetigt",
      wer: "Kevin Bauer", bemerkung: null, baustelle: "BS-PRAESENZ-LOHN",
      schichtDatum: "2026-09-10", rolle: "lohn",
    });
    const log = await verlaufListe("durchfuehrung");
    const e = log.find((x) => x.aktion === "kontrolle_bestaetigt");
    expect(e, "aucune ligne de Verlauf pour la décision du Lohn").toBeTruthy();
    expect(e.akteur).toBe("Kevin Bauer");
    expect(e.nachher).toBe("bestaetigt");
    expect(e.ref.baustelle).toBe("BS-PRAESENZ-LOHN");
    // n°158 — l'acteur est une PERSONNE, jamais un profil.
    expect(e.akteur).not.toBe("lohn");
  });
});

// ------------------------------------------------------------
describe("⑦ LE MOIS CLOS RESTE CLOS — rien n'a été élargi ce jour", () => {
  it("la porte de correction garde ses quatre profils et son motif obligatoire", () => {
    const clos = { schichtDatum: "2026-08-20", monatsabschlussBis: "2026-08-31" };
    // motif absent : refusé, quel que soit le profil
    expect(korrekturPruefen({ rolle: "master", grund: "", ...clos }).erlaubt).toBe(false);
    // la liste standard n'a pas bougé — c'est elle, et pas le domaine
    // d'écriture, qui décide de l'après-clôture.
    for (const r of ["einsatzleiter", "master", "chefin", "teamleiter"])
      expect(korrekturPruefen({ rolle: r, grund: "Nachtrag", ...clos }).erlaubt, r).toBe(true);
    expect(korrekturPruefen({ rolle: "verwaltung", grund: "Nachtrag", ...clos }).erlaubt).toBe(false);
  });
});
