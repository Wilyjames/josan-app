// ============================================================
//  DEFAUT n°281 — LA LOUPE NE RELISAIT QU'UNE DES DEUX PORTES
//  PAR LESQUELLES L'ARGENT ENTRE.
//
//  MESURE EN PRODUCTION, 20.08 (chunk index-XkzTkqXL.js), profil
//  Geschaeftsfuehrung, ecran « Kosten & Erloese » :
//    · geste : recette manuelle `P-N281-M` / 777,77 EUR posee sur
//      P-TEST17-STORNO par la porte « 2 · Manuell » ;
//    · l'ecran qui vient de l'enregistrer l'ecrit NOIR SUR BLANC trois
//      fois : `1 MIT ERLOES` / `777,77 EUR ERLOES DER PERIODE`, la carte
//      `VERLUST -88,00 EUR` -> `GEWINN 689,77 EUR` avec `⬇ 777,77 EUR`,
//      et la puce `NR. P-N281-M · 777,77 EUR · BEZAHLT` ;
//    · loupe (🔎 « Suche in der ganzen App »), requete `P-N281-M` :
//      **0 resultat — « Nichts gefunden. »** ;
//    · au MEME instant, requete `2167` (numero du Rechnungsausgang
//      importe) : **1 resultat** — `🧾 Nr. 2167 · Rechnung · DB
//      Fahrwegdienste · Pirmasens · A628884`.
//  Un canal repond, l'autre est muet. Meme requete, meme fenetre.
//
//  FAMILLE (ii) — une valeur que personne ne relit. `fin.rechnungen` est
//  le SECOND canal de recette : le n°278 l'a rendu visible a la carte et
//  au Postfach, le n°279 au module LN, le n°280 a l'export DATEV — et la
//  loupe, la porte la plus LARGE de l'app, ne le lisait toujours pas.
//
//  BALAYAGE DE FAMILLE, meme fichier : le Kasten porte AUSSI un numero de
//  facture (`blocks[].rechnr`, saisi en « 1 · Automatisch »). L'A-Nummer
//  du meme bloc etait relue, pas lui.
//
//  ETAGE UNIT  : la regle par la surface exportee de `lib/globalSuche.js`
//                — trouvaille, verrou `allow`, garde du double comptage.
//  ETAGE KETTE : les VRAIS voisins metier — `lib/geld.js#buildGeld` (le
//                moteur d'argent qui porte l'euro a l'ecran),
//                `lib/geld.js#registerNummern` (l'autorite des numeros
//                vivants, une seule maison depuis le n°280) et
//                `lib/geld.js#manuelleRechnungenFuer` (l'autorite que la
//                carte et le Baustellen-Postfach interrogent).
//                Assertions dans les DEUX sens : le moteur -> la loupe,
//                et la loupe -> la vue qui detient reellement l'objet.
//
//  VALEURS ATTENDUES : le montant SAISI par l'utilisateur (777,77), le
//  numero du registre mesure en production (2167) et le montant du n°274
//  (337,80). Jamais recopiees de l'implementation sous test.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../globalSuche.js";
import { buildGeld, registerNummern, manuelleRechnungenFuer, normFin } from "../geld.js";

// ---------- le terrain exact du geste joue en production ----------
const BAUSTELLE = "P-TEST17-STORNO";
const NR = "P-N281-M";
const BETRAG = 777.77;

/** Une semaine legacy minimale : un chantier, un seul jour d'Einsatz — le
 *  jeudi 20.08.2026. Un seul Einsatz => le prorata rend le montant ENTIER. */
const woche = ({ rechnr = "", anr = "" } = {}) => ({
  tag: "17.08-23.08.26", monday: "2026-08-17",
  blocks: [{
    titles: [BAUSTELLE], rechnr, addr: "Pirmasens",
    pers: [{ name: "MA1", perDay: Array.from({ length: 7 }, (_, d) => (d === 3 ? { gemeldet: "MA1" } : {})) }],
    days: Array.from({ length: 7 }, (_, d) =>
      (d === 3 ? { uhrzeit: "08:00-16:00", name: "MA1", status: "", anr, kunde: "", re: "" } : {})),
  }],
});

const stammdaten = { mitarbeiter: [{ name: "MA1", lohn: 0 }], kunden: [], verbrauch: 8, preis: 1.7, baustellenAdr: {} };
const data = (o) => ({ stammdaten, weeks: [woche(o)] });

/** La recette telle que la porte « 2 · Manuell » l'ecrit (App.jsx#BstManuell) :
 *  von = bis = le jour de l'Einsatz, `betrag` unique, `bezahlt` coche. */
const manuell = (o = {}) => ({ id: "m1", nr: NR, anr: "", baustelle: BAUSTELLE,
  betrag: BETRAG, datum: "2026-08-20", von: "2026-08-20", bis: "2026-08-20", bezahlt: true, ...o });

const regZeile = (o) => ({ nr: "2167", anr: "A628884", baustelle: "Pirmasens", kunde: "DB Fahrwegdienste",
  status: "bez.", eingNetto: 0, offen: 0, brutto: 0, netto: 0, von: null, bis: null, datum: "2026-08-20", ...o });
const reg = (rows = []) => ({ stand: "2026-08-11T18:39:57.184Z", rows });

const ALLOW = ["plan", "finanzen", "ln", "stamm"];
/** Les sources telles que GlobalSearch.jsx les remet au moteur. */
const quellen = (o = {}) => ({ sd: stammdaten, weeks: [], material: {}, antraege: [],
  rechnreg: reg(), fin: null, allow: ALLOW, ...o });

const rechnungen = (r) => r.filter((x) => x.ic === "🧾");

// ============================================================
//  ETAGE UNIT — la regle par la surface exportee
// ============================================================
describe("n281 · UNIT — une facture saisie a la main se cherche comme une autre", () => {
  it("① par son NUMERO — le cas mesure muet en production", () => {
    const t = rechnungen(sucheAlles(NR, quellen({ fin: { rechnungen: [manuell()] } })));
    expect(t).toHaveLength(1);
    expect(t[0].titel).toBe(`Nr. ${NR}`);
    expect(t[0].sub).toContain(BAUSTELLE);
  });

  it("② par son A-Nummer et par le nom du chantier — les deux autres cles annoncees par la loupe", () => {
    const f = { rechnungen: [manuell({ anr: "A628884" })] };
    expect(rechnungen(sucheAlles("A628884", quellen({ fin: f })))).toHaveLength(1);
    expect(rechnungen(sucheAlles("p-test17", quellen({ fin: f })))).toHaveLength(1);
    expect(rechnungen(sucheAlles("PIRMASENS", quellen({ fin: f })))).toEqual([]);  // pas son chantier
  });

  it("③ le sous-titre porte l'EURO et l'etat — chercher, c'est deja savoir combien", () => {
    const [t] = rechnungen(sucheAlles(NR, quellen({ fin: { rechnungen: [manuell()] } })));
    expect(t.sub).toContain("777,77 €");       // le montant tape par l'utilisateur
    expect(t.sub).toContain("bezahlt");
    const [o] = rechnungen(sucheAlles(NR, quellen({ fin: { rechnungen: [manuell({ bezahlt: false })] } })));
    expect(o.sub).toContain("offen");
  });

  it("④ le VERROU tient : sans vue autorisee, la ligne n'ouvre rien", () => {
    const f = { rechnungen: [manuell()] };
    expect(rechnungen(sucheAlles(NR, quellen({ fin: f, allow: ["finanzen"] })))[0].view).toBe("finanzen");
    expect(rechnungen(sucheAlles(NR, quellen({ fin: f, allow: ["ln"] })))[0].view).toBe("ln");
    expect(rechnungen(sucheAlles(NR, quellen({ fin: f, allow: ["plan"] })))[0].view).toBe(null);
    expect(rechnungen(sucheAlles(NR, quellen({ fin: f, allow: [] })))[0].view).toBe(null);
  });

  it("⑤ un numero VIVANT du registre : UNE seule ligne — la meme facture n'est pas deux factures", () => {
    const R = reg([regZeile({ nr: "2167", eingNetto: 337.8 })]);
    const t = rechnungen(sucheAlles("2167", quellen({ rechnreg: R, fin: { rechnungen: [manuell({ nr: "2167" })] } })));
    expect(t).toHaveLength(1);
    expect(t[0].sub).toContain("DB Fahrwegdienste");     // c'est la ligne du REGISTRE qui reste
    // …et l'espace autour du numero ne doit pas faire echouer la reconnaissance.
    const t2 = rechnungen(sucheAlles("2167", quellen({ rechnreg: R, fin: { rechnungen: [manuell({ nr: " 2167 " })] } })));
    expect(t2).toHaveLength(1);
  });

  it("⑥ un numero STORNIERT du registre n'est pas de l'argent : les DEUX lignes existent", () => {
    const R = reg([regZeile({ nr: "2169", status: "storno" })]);
    const t = rechnungen(sucheAlles("2169", quellen({ rechnreg: R, fin: { rechnungen: [manuell({ nr: "2169" })] } })));
    expect(t).toHaveLength(2);
    expect(t.map((x) => x.sub).join(" | ")).toContain(BAUSTELLE);
  });

  it("⑦ BALAYAGE — le numero ecrit sur le KASTEN retrouve le chantier qui le porte", () => {
    const q = quellen({ weeks: [woche({ rechnr: NR })] });
    const bst = sucheAlles(NR, q).filter((r) => r.ic === "🛠");
    expect(bst).toHaveLength(1);
    expect(bst[0].titel).toBe(BAUSTELLE);
    expect(bst[0].view).toBe("plan");
    // avant : seule l'A-Nummer du meme bloc etait relue. Elle l'est toujours.
    expect(sucheAlles("A628884", quellen({ weeks: [woche({ anr: "A628884" })] }))
      .filter((r) => r.ic === "🛠")).toHaveLength(1);
  });

  it("⑧ aucune source ne fait tomber la porte, et rien n'apparait sans raison", () => {
    expect(() => sucheAlles(NR, { fin: null })).not.toThrow();
    expect(sucheAlles(NR, quellen({ fin: {} }))).toEqual([]);
    expect(sucheAlles(NR, quellen({ fin: { rechnungen: null } }))).toEqual([]);
    expect(sucheAlles(NR, quellen({ fin: { rechnungen: [null, undefined] } }))).toEqual([]);
    expect(sucheAlles("P", quellen({ fin: { rechnungen: [manuell()] } }))).toEqual([]);   // < 2 caracteres
    expect(rechnungen(sucheAlles("ZZZZ", quellen({ fin: { rechnungen: [manuell()] } })))).toEqual([]);
  });
});

// ============================================================
//  ETAGE KETTE — les vrais voisins metier, dans les DEUX sens
// ============================================================
describe("n281 · KETTE — la facture que le moteur compte est celle que la loupe trouve", () => {
  it("⑨ AMONT (geld.js -> globalSuche.js) : l'euro porte a l'ecran est l'euro montre par la loupe", () => {
    const F = normFin({ rechnungen: [manuell()] });
    const G = buildGeld(data(), F, { rechnreg: reg() });
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(BETRAG);                    // le moteur porte 777,77 a la carte

    const [t] = rechnungen(sucheAlles(NR, quellen({ fin: F })));
    expect(t).toBeTruthy();
    expect(t.sub).toContain(`${String(erloesEcran.toFixed(2)).replace(".", ",")} €`);   // pas « un montant », LE montant
  });

  it("⑩ AVAL (globalSuche.js -> la vue qui detient l'objet) : la ligne mene la ou la facture vit VRAIMENT", () => {
    const F = normFin({ rechnungen: [manuell()] });
    const [t] = rechnungen(sucheAlles(NR, quellen({ fin: F })));
    expect(t.view).toBe("finanzen");
    // …et a l'arrivee, l'autorite que la carte et le Postfach interrogent
    // retrouve EXACTEMENT le meme objet pour ce chantier.
    const dort = manuelleRechnungenFuer(F, { title: BAUSTELLE, anrs: [] });
    expect(dort).toHaveLength(1);
    expect(dort[0].nr).toBe(NR);
    expect(t.titel).toBe(`Nr. ${dort[0].nr}`);
    expect(dort[0].betrag).toBe(BETRAG);
  });

  it("⑪ AMONT + AVAL, la garde du DOUBLE COMPTAGE : une seule facture au moteur, une seule a la loupe", () => {
    // Le registre porte 2167 (337,80 mesures au n°274) ET quelqu'un l'a aussi
    // saisie a la main. Le moteur d'argent n'en compte qu'une…
    const R = reg([regZeile({ nr: "2167", eingNetto: 337.8, baustelle: BAUSTELLE, von: "2026-08-20", bis: "2026-08-20" })]);
    const F = normFin({ rechnungen: [manuell({ nr: "2167", betrag: 337.8 })] });
    const G = buildGeld(data({ rechnr: "2167" }), F, { rechnreg: R });
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(337.8);                     // pas 675,60

    // …et la loupe non plus : UNE ligne. La MEME regle, un seul corps.
    expect(registerNummern(R.rows).has("2167")).toBe(true);
    expect(rechnungen(sucheAlles("2167", quellen({ rechnreg: R, fin: F })))).toHaveLength(1);
  });

  it("⑫ AMONT + AVAL, le revers : storniert au registre, le moteur ET la loupe gardent la saisie manuelle", () => {
    const R = reg([regZeile({ nr: "2167", status: "storniert", eingNetto: 337.8 })]);
    const F = normFin({ rechnungen: [manuell({ nr: "2167", betrag: 337.8 })] });
    const G = buildGeld(data(), F, { rechnreg: R });
    const erloesEcran = Math.round(Object.values(G.erloes).reduce((s, v) => s + v, 0) * 100) / 100;
    expect(erloesEcran).toBe(337.8);                     // la ligne stornee n'est pas de l'argent

    expect(registerNummern(R.rows).has("2167")).toBe(false);
    const t = rechnungen(sucheAlles("2167", quellen({ rechnreg: R, fin: F })));
    expect(t.some((x) => x.sub.includes(BAUSTELLE))).toBe(true);   // la saisie manuelle est bien la
  });

  it("⑬ le voisin qui repondait DEJA repond toujours : le registre importe n'a pas bouge", () => {
    // Le cas mesure a cote du defaut, meme fenetre, meme instant.
    const R = reg([regZeile({ nr: "2167" })]);
    const t = rechnungen(sucheAlles("2167", quellen({ rechnreg: R })));
    expect(t).toHaveLength(1);
    expect(t[0].titel).toBe("Nr. 2167");
    expect(t[0].sub).toBe("DB Fahrwegdienste · Pirmasens · A628884");
    expect(t[0].view).toBe("finanzen");
  });
});
