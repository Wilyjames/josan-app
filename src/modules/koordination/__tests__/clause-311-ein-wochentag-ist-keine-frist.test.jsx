// ============================================================
//  01.10.2026 · CLAUSE 311 — UN JOUR DE SEMAINE N'EST PAS UNE ÉCHÉANCE.
//
//  CE QUI A ÉTÉ MESURÉ À L'ÉCRAN, au téléphone et à l'ordinateur, avant une
//  seule ligne de code : la carte « Schicht auf Problem-Status » affichait
//  « Frist 01.01.00 » dans le champ des décisions, « FRIST 0 » dans le
//  Kompass, et sa ligne de noms disait « Karlsruhe Gbf · 0 · Karlsruhe Gbf ».
//
//  LA CAUSE, remontée jusqu'à sa source : `blockDays` (woche.js) rend
//  `{ tag: d }` où `d` est l'indice de la boucle, de zéro à six. C'est le jour
//  de la SEMAINE. Cet indice descendait tel quel dans la file, servait de
//  repli à la `frist`, et l'écran le formatait en date. Le premier janvier
//  2000 n'était pas une échéance : c'était lundi.
//
//  CE QUE CE BANC TIENT, point par point :
//   ① un indice de jour ne devient pas une date, et il ne devient pas une
//      échéance non plus ;
//   ② il ne se perd pas pour autant : il voyage sous son propre nom, comme un
//      MOT que les cinq langues savent traduire ;
//   ③ une VRAIE date passe encore, inchangée — le témoin positif, sans lequel
//      ce banc passerait aussi sur un champ toujours vide ;
//   ④ le rang n'invente plus d'urgence : « 0 » lu comme une date plaçait le
//      départ en l'an 2000, donc « en cours », donc tout en haut ;
//   ⑤ les deux écrans qui montrent ce fait disent l'absence avec les mots
//      qu'ils ont déjà pour cela, et la ligne de noms ne répète plus un nom.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. Il
//  ne mesure aucun rectangle et ne dit pas si la carte est lisible au pouce.
//  La preuve d'écran de la clause 311 reste due, en 1440 et en 375.
//
//  MONDE INVENTÉ : le chantier « Flapo », la Schicht « AC23 ». Aucune donnée
//  réelle n'entre au dépôt.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Kompass from "../../../components/Kompass.jsx";
import Entscheidungsfeld from "../components/Entscheidungsfeld.jsx";
import {
  entscheidungenFuer, entscheidungRang, RANG_ABFAHRT_LAEUFT,
} from "../../../lib/entscheidungen.js";
import { kompassFuerProfil, OHNE_FRIST } from "../../../lib/kompass.js";
import { DAYS } from "../../../lib/dates.js";

const JETZT = "2026-10-01T08:00:00.000Z";
const ORT = "Flapo";

/** Le monde : toutes les sources ont répondu, une seule porte un fait. La
 *  Schicht en Problem est celle que `problemSchichten` rend vraiment, avec le
 *  champ `tag` tel que `blockDays` le pose : l'indice du jour. */
function welt(tag) {
  return {
    jetzt: JETZT,
    problemSchichten: [{ name: ORT, tag, status: "Problem", block: 0 }],
    lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
    unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
    einweisungFehlt: [], akten: [],
  };
}

const problem = (tag) => entscheidungenFuer("teamleiter", welt(tag))
  .filter((e) => e.regel === "schicht_problem" && !e.nichtGemessen)[0];

const rendernEF = (props) => renderToStaticMarkup(
  <Entscheidungsfeld
    profil="teamleiter"
    akteur="teamleiter"
    istErreichbar={() => true}
    onAufgabe={() => {}}
    onEntscheidungSchliessen={() => {}}
    {...props}
  />);

const rendernKP = (tag) => renderToStaticMarkup(
  <Kompass kompass={kompassFuerProfil("teamleiter", welt(tag), { jetzt: JETZT })} />);

// ------------------------------------------------------------
//  ① ET ② — LA FILE
// ------------------------------------------------------------
describe("① la file ne prend pas un indice de jour pour une date", () => {
  it("le fait existe : sans lui, les assertions qui suivent seraient vides", () => {
    expect(problem(0), "la Schicht en Problem ne produit plus de fait").toBeTruthy();
    expect(problem(0).baustelle).toBe(ORT);
  });

  it("`tag` vaut null, et la `frist` avec lui : aucune date n'est fabriquée", () => {
    for (const d of [0, 1, 2, 3, 4, 5, 6, "0", "6"]) {
      const e = problem(d);
      expect(e.tag, `l'indice ${d} est encore pris pour une date`).toBeNull();
      expect(e.frist, `l'indice ${d} sert encore d'échéance`).toBeNull();
    }
  });

  it("② le jour ne se perd pas : il voyage sous son nom, et c'est le bon", () => {
    expect(problem(0).wochentag).toBe("Montag");
    expect(problem(4).wochentag).toBe("Freitag");
    expect(problem(6).wochentag).toBe("Sonntag");
    expect(DAYS.length).toBe(7);
  });

  it("hors de zéro à six, rien n'est nommé : un inconnu reste inconnu", () => {
    expect(problem(7).wochentag).toBeNull();
    expect(problem(7).tag).toBeNull();
  });
});

describe("③ le témoin positif : une vraie date passe, inchangée", () => {
  const ISO = "2026-10-08";

  it("une date ISO reste la date, et devient l'échéance", () => {
    const e = problem(ISO);
    expect(e.tag).toBe(ISO);
    expect(e.frist).toBe(ISO);
    expect(e.wochentag, "une date n'a pas besoin d'un nom de jour").toBeNull();
  });

  it("une date écrite à l'allemande passe aussi", () => {
    expect(problem("08.10.2026").tag).toBe("08.10.2026");
    expect(problem("08.10.26").tag).toBe("08.10.26");
  });
});

describe("④ le rang n'invente plus d'urgence", () => {
  it("un indice de jour ne place plus le départ en l'an 2000", () => {
    const rang = entscheidungRang(problem(0), JETZT);
    expect(rang, "l'indice compte encore comme un départ en cours")
      .toBeLessThan(RANG_ABFAHRT_LAEUFT);
  });

  it("une vraie date dans le passé, elle, compte toujours comme un départ passé", () => {
    const e = { ...problem("2026-10-08"), beginn: "2026-09-01T06:00:00.000Z" };
    expect(entscheidungRang(e, JETZT)).toBeGreaterThanOrEqual(RANG_ABFAHRT_LAEUFT);
  });
});

// ------------------------------------------------------------
//  ⑤ LES DEUX ÉCRANS
// ------------------------------------------------------------
describe("⑤ les écrans disent l'absence au lieu d'afficher un zéro", () => {
  it("le Kompass nomme l'échéance manquante, et n'écrit plus « 0 »", () => {
    const html = rendernKP(0);
    expect(html).toContain('data-anker="kompass-ohne-frist"');
    expect(html).toContain(OHNE_FRIST);
    expect(html, "la ligne de noms porte encore un indice brut")
      .not.toContain(`${ORT} · 0`);
  });

  it("la ligne de noms ne répète plus deux fois le même chantier", () => {
    const html = rendernKP(0);
    const ligne = /data-anker="kompass-aufgabe-namen"[^>]*>([^<]*)</.exec(html);
    expect(ligne, "la ligne de noms a disparu").toBeTruthy();
    const noms = ligne[1].split(" · ").map((s) => s.trim());
    expect(noms.length, `la ligne répète un nom : ${ligne[1]}`)
      .toBe(new Set(noms).size);
    expect(noms).toContain("Montag");
    expect(noms).toContain(ORT);
  });

  it("le champ des décisions montre le jour en mot, jamais « 01.01.00 »", () => {
    const html = rendernEF({ welt: welt(0), todos: [] });
    expect(html).toContain("Montag");
    expect(html, "une date de l'an 2000 est encore rendue").not.toContain("01.01.00");
    // 01.10.2026 · QM3 — CE QUE CE POINT CHERCHE EST UN JOUR, PAS UN ZÉRO.
    //  Il interdisait « >0< » dans TOUT l'écran, ce qui visait juste tant que
    //  l'écran ne comptait rien ; le cinquième filtre « Qualität » est arrivé
    //  avec sa pastille à zéro, qui est un compte parfaitement légitime, et le
    //  point a rougi pour un ajout conforme. Il regarde donc les DEUX champs
    //  où un indice de jour se serait glissé — la Schicht et la Frist — au
    //  lieu de la page entière.
    const champs = [...html.matchAll(/<dt>(?:Schicht|Frist)<\/dt><dd>([\s\S]*?)<\/dd>/g)]
      .map((m) => m[1].replace(/<[^>]*>/g, "").trim());
    expect(champs.length, "les deux champs ont disparu de l'écran").toBeGreaterThan(0);
    for (const v of champs) {
      expect(/^\d$/.test(v), `« ${v} » est un indice de jour rendu comme une date`).toBe(false);
    }
  });

  it("et quand la source donne une vraie date, c'est elle qui est rendue", () => {
    // La maison écrit ses dates courtes, « 08.10.26 » (`dateLabel`) : le banc
    // lit ce que l'écran rend, et non la forme que le banc préférerait.
    const html = rendernEF({ welt: welt("2026-10-08"), todos: [] });
    expect(html, "la vraie date a disparu de l'écran").toContain("08.10.26");
    expect(html, "le jour en mot a pris la place de la date").not.toContain("Donnerstag");
  });
});
