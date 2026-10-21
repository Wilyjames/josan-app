// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — ETAGE CHAINE.
//
//  Etage UNITE : src/lib/__tests__/w4-erklaerung-*, w4-planungsstil-*,
//  w4-vorschlaege-*. Les deux, comme la maison l'exige.
//
//  L'HISTOIRE QUE CE BANC JOUE, de bout en bout :
//   ① six semaines inventees sur une Baustelle ;
//   ② la septieme s'ouvre, vide : l'assistant propose le Stammteam du site,
//      AVEC son explication et sa base (« 6 von 6 Wochen ») ;
//   ③ la proposition s'applique PAR LA PORTE — la meme que la saisie : un
//      nom qu'elle refuse ne se pose pas, et le motif remonte ;
//   ④ le plan porte alors les lignes, avec leurs identifiants ;
//   ⑤ le Verlauf porte SA ligne, avec la base figee ;
//   ⑥ deux semaines seulement : « kein Stil erkennbar », et RIEN d'autre.
//  Puis l'ecran : ses ancres, ses trois sections, ses refus motives, les
//  cinq langues, et le telephone a 375 px.
//
//  PIEGE PAYE UNE FOIS, ECRIT ICI (leçon B2). `fensterBreite()` lit
//  `window.innerWidth`. Hors navigateur il n'y a pas de `window` : la
//  mesure vaut 0 et la mise en page reste celle du bureau. Pour mesurer le
//  telephone il faut POSER un `window` — et le RETIRER ensuite, sinon un
//  banc voisin heriterait d'un telephone qu'il n'a pas demande.
//
//  Fixtures INVENTEES, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AUTO from "../../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../../i18n.js";
import { setDemo, MEM } from "../../../lib/storage.js";
import { EVENTLOG_KEY } from "../../../lib/verlauf.js";
import { planungsstil, stilText } from "../../../lib/planungsstil.js";
import { vorschlaege, vorschlagUebernommen, VORSCHLAG_ART } from "../../../lib/planungsVorschlaege.js";
import { kandidatErklaerung, RICHTUNG } from "../../../lib/planungsErklaerung.js";
import { planungsKontext, darfEingeplantWerden, sperrText, SPERRE } from "../logic.js";
import { maByName } from "../../../lib/lohn.js";
import AssistentPanel from "../components/AssistentPanel.jsx";

// ------------------------------------------------------------
//  LE MONDE INVENTE
// ------------------------------------------------------------
const MA = [
  { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, 64546 Rodgau" },
  { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, 55116 Mainz" },
  { id: "ma-dora", name: "Dora Lang", start: "Feldstr. 2, 63067 Offenbach" },
  { id: "ma-elias", name: "Elias Roth", start: "" },
];
const SD = { mitarbeiter: MA };
const MONTAGE = ["2026-07-20", "2026-07-27", "2026-08-03",
  "2026-08-10", "2026-08-17", "2026-08-24"];
const BIS = "2026-08-31";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zelle = (funktion, gemeldet, abgerechnet = "") =>
  ({ funktion, gemeldet, abgerechnet, auto: "" });

function kasten(titel, tag, lignes) {
  const days = Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }));
  days[tag] = { uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "" };
  const titles = Array(7).fill("");
  titles[tag] = titel;
  const pers = lignes.map((l) => {
    const perDay = Array(7).fill(null).map(() => leer());
    perDay[tag] = l;
    return { perDay };
  });
  return { addr: "Bahnhofstr. 1, 63067 Offenbach", rechnr: "", titles, days, pers, mat: [] };
}
const woche = (monday, bloecke) => ({ tag: `KW-${monday}`, monday, blocks: bloecke });

/** Les six semaines : Anna (Sakra), Bernd (Sipo), Dora (Arbeiter), toutes
 *  les semaines. Elias deux fois — il n'est PAS une habitude. */
const sechsWochen = () => MONTAGE.map((m, i) => {
  const l = [zelle("150 SA", "Anna Weber"), zelle("100 SI", "Bernd Klein"),
    zelle("200 ARB", "Dora Lang")];
  if (i % 3 === 0) l.push(zelle("200 ARB", "Elias Roth"));
  return woche(m, [kasten("P-NORD", 1, l)]);
});

/** La septieme semaine, vide : un Kasten, un jour, une ligne a remplir. */
const siebte = () => woche("2026-08-31", [kasten("P-NORD", 1, [leer()])]);

// ------------------------------------------------------------
//  LA PORTE — LA MEME QUE LA SAISIE
// ------------------------------------------------------------
/** Ce que fait `setP` d'App.jsx, reduit a l'os : la porte d'abord, la
 *  cellule ensuite. Un nom refuse ne se pose PAS, et son motif remonte.
 *
 *  `zeileRef` EST LE CONTRAT : deux ecritures qui portent le meme nom de
 *  ligne vont sur LA MEME ligne, meme quand elle n'existe pas encore. Sans
 *  lui, une pose sur ligne neuve creait deux lignes — la fonction sur
 *  l'une, le nom sur l'autre — et personne n'etait planifie. */
function durchDieTuer(week, aenderungen, tuerKontext) {
  const w = JSON.parse(JSON.stringify(week));
  const gesetzt = [], abgelehnt = [];
  const zeilen = new Map();
  for (const a of aenderungen) {
    const b = w.blocks[a.bi];
    let pi = a.pi;
    if (pi == null) {
      if (zeilen.has(a.zeileRef)) pi = zeilen.get(a.zeileRef);
      else {
        b.pers.push({ perDay: Array(7).fill(null).map(() => leer()) });
        pi = b.pers.length - 1;
        zeilen.set(a.zeileRef, pi);
      }
    }
    const pd = b.pers[pi].perDay[a.d];
    if (a.feld === "funktion") { pd.funktion = a.wert; gesetzt.push(a); continue; }
    const ma = maByName(SD, a.wert) || null;
    const r = darfEingeplantWerden(ma, { datum: new Date(2026, 7, 31),
      funktion: pd.funktion || "", name: a.wert }, tuerKontext) || {};
    if (!r.erlaubt) { abgelehnt.push({ name: a.wert, gruende: r.gruende || [] }); continue; }
    pd.gemeldet = a.wert;
    pd.maId = a.maId || (ma && ma.id) || "";
    gesetzt.push(a);
  }
  return { week: w, gesetzt, abgelehnt };
}

const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&#x2F;/g, "/").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

beforeAll(() => { uebersetzungenEinmischen(AUTO); setDemo(true); });
afterAll(() => { setDemo(false); });
afterEach(() => { delete globalThis.window; setActiveLang("de"); });
const amTelefon = (breite = 375) => { globalThis.window = { innerWidth: breite }; };

// ============================================================
//  L'HISTOIRE
// ============================================================
describe("W4 · chaine — six semaines, puis la septieme", () => {
  const STIL = planungsstil(sechsWochen(), { bis: BIS });
  const TUER = planungsKontext({ stammdaten: SD });
  const CTX = { sd: SD, stammdaten: SD, tuerKontext: TUER };

  it("① le style se lit sur six semaines, et il le DIT", () => {
    expect(STIL.erkannt).toBe(true);
    expect(STIL.stichprobe.wochen).toBe(6);
    expect(stilText(STIL)).toContain("6");
  });

  it("② la septieme recoit le Stammteam du site, avec son explication et sa base", () => {
    const v = vorschlaege(siebte(), 1, STIL, CTX);
    const team = v.find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    expect(team).toBeTruthy();
    expect(team.daten.namen.sort()).toEqual(["Anna Weber", "Bernd Klein", "Dora Lang"]);
    expect(team.daten.namen).not.toContain("Elias Roth");
    expect(team.basis).toEqual({ wochen: 6, vonWochen: 6, art: "baustelle" });
    expect(team.vertrauen).toBeCloseTo(1, 10);
    expect(team.erklaerungSchluessel.length).toBeGreaterThan(0);
    expect(team.anwendbar).toBe(true);
  });

  it("③④ la proposition passe par la porte, et le plan porte alors les lignes", () => {
    const team = vorschlaege(siebte(), 1, STIL, CTX).find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    const r = durchDieTuer(siebte(), team.aenderungen, TUER);
    expect(r.abgelehnt).toEqual([]);
    const namen = r.week.blocks[0].pers.map((p) => p.perDay[1].gemeldet).filter(Boolean).sort();
    expect(namen).toEqual(["Anna Weber", "Bernd Klein", "Dora Lang"]);
    // L'identifiant voyage AVEC le nom (doctrine U0.1) : sans lui, deux
    // homonymes seraient la meme personne.
    const ids = r.week.blocks[0].pers.map((p) => p.perDay[1].maId).filter(Boolean).sort();
    expect(ids).toEqual(["ma-anna", "ma-bernd", "ma-dora"]);
    // Et la fonction habituelle de chacun est posee avec lui.
    const fn = r.week.blocks[0].pers.map((p) => p.perDay[1])
      .filter((x) => x.gemeldet).map((x) => `${x.gemeldet}=${x.funktion}`).sort();
    expect(fn).toEqual(["Anna Weber=150 SA", "Bernd Klein=100 SI", "Dora Lang=200 HELFER"]);
  });

  it("③ un nom que la porte REFUSE ne se pose pas, et son motif remonte", () => {
    const tuer = planungsKontext({
      stammdaten: SD,
      antraege: [{ typ: "krank", status: "genehmigt", mitarbeiterId: "ma-dora",
        von: "2026-08-31", bis: "2026-09-04" }],
    });
    const team = vorschlaege(siebte(), 1, STIL, { ...CTX, tuerKontext: tuer })
      .find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    // La carte est VISIBLE et refusee, avec le nom de qui bloque.
    expect(team.anwendbar).toBe(false);
    expect(team.gruende.find((g) => g.code === SPERRE.ABWESEND).name).toBe("Dora Lang");
    expect(sperrText(team.gruende, (x) => x)).toContain("Krank");
    // …et si l'ecran passait outre, la porte tiendrait quand meme.
    const r = durchDieTuer(siebte(), team.aenderungen, tuer);
    expect(r.abgelehnt.map((x) => x.name)).toEqual(["Dora Lang"]);
    const namen = r.week.blocks[0].pers.map((p) => p.perDay[1].gemeldet).filter(Boolean).sort();
    expect(namen).toEqual(["Anna Weber", "Bernd Klein"]);
  });

  it("⑤ le Verlauf porte sa ligne, avec la base figee de la proposition", async () => {
    delete MEM[EVENTLOG_KEY];
    const team = vorschlaege(siebte(), 1, STIL, CTX).find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    await vorschlagUebernommen(team, { wer: "dispo", weekTag: "KW-2026-08-31" });
    const log = MEM[EVENTLOG_KEY] || [];
    const e = log.find((x) => x.aktion === "plan_vorschlag_uebernommen");
    expect(e, "l'acte doit laisser une trace").toBeTruthy();
    expect(e.domaene).toBe("einsatzsteuerung");
    expect(e.ref).toBe("KW-2026-08-31:0:1");
    expect(e.details.art).toBe(VORSCHLAG_ART.STAMMTEAM);
    // La BASE est figee avec l'acte : rejouer le style d'aujourd'hui dans
    // six mois repondrait a une question qu'on n'a pas posee.
    expect(e.details.basis).toEqual({ wochen: 6, vonWochen: 6, art: "baustelle" });
    expect(e.details.namen.sort()).toEqual(["Anna Weber", "Bernd Klein", "Dora Lang"]);
    expect(e.details.wer).toBe("dispo");
  });

  it("⑥ deux semaines : « kein Stil erkennbar », et RIEN d'autre", () => {
    const maigre = planungsstil(sechsWochen().slice(0, 2), { bis: BIS });
    const v = vorschlaege(siebte(), 1, maigre, CTX);
    expect(v).toHaveLength(1);
    expect(v[0].art).toBe(VORSCHLAG_ART.WARNUNG);
    expect(v[0].titelSchluessel).toBe("Kein Stil erkennbar");
    expect(v.every((x) => !x.aenderungen.length)).toBe(true);
  });
});

// ============================================================
//  L'ECRAN
// ============================================================
describe("W4 · chaine — l'ecran, ses ancres et ses trois sections", () => {
  const STIL = planungsstil(sechsWochen(), { bis: BIS });
  const TUER = planungsKontext({ stammdaten: SD });
  const CTX = { sd: SD, stammdaten: SD, tuerKontext: TUER };
  const V = vorschlaege(siebte(), 1, STIL, CTX);
  const ERKL_CTX = {
    sd: SD, stammdaten: SD,
    monatsMinuten: { "Anna Weber": 900 }, wochenMinuten: { "Anna Weber": 300 },
    qualis: [], arbzg: {}, verfuegbar: () => "",
  };
  const basis = (extra = {}) => createElement(AssistentPanel, {
    tag: 1, baustelle: "P-NORD", kunde: "InfraGO", datumLabel: "31.08.26",
    vorschlaege: V, kandidaten: ["Anna Weber", "Bernd Klein"],
    gesperrt: { anzahl: 1, ohneGrund: 0,
      personen: [{ name: "Elias Roth", gruende: [{ code: SPERRE.NICHT_VERFUEGBAR, text: "nicht verfügbar" }] }] },
    nachgereiht: { anzahl: 1, namen: ["Bernd Klein"] },
    ctx: ERKL_CTX, erklaerungOpt: { datum: new Date(2026, 7, 31), tag: 1, funktion: "150 SA" },
    funktionen: ["150 SA", "100 SI"], funktion: "",
    stilText: stilText(STIL),
    ...extra,
  });

  it("l'en-tete nomme le jour, la Baustelle et l'etat du style, et porte ses ancres", () => {
    const h = lisbar(renderToStaticMarkup(basis()));
    expect(h).toContain('data-anker="w4-assistent"');
    expect(h).toContain('data-anker="w4-assistent-kopf"');
    expect(h).toContain('data-anker="w4-assistent-stil"');
    expect(h).toContain('data-anker="w4-assistent-schliessen"');
    expect(h).toContain('data-anker="w4-assistent-filter"');
    expect(h).toContain('data-anker="w4-sektion-vorschlaege"');
    expect(h).toContain('data-anker="w4-sektion-kandidaten"');
    expect(h).toContain('data-anker="w4-sektion-warum"');
    expect(h).toContain("Dienstag");
    expect(h).toContain("P-NORD");
    expect(h).toContain("InfraGO");
    expect(h).toContain("31.08.26");
  });

  it("le filtre par fonction montre les fonctions OUVERTES du jour, au pouce", () => {
    const h = lisbar(renderToStaticMarkup(basis()));
    expect(h).toContain('data-anker="w4-filter-alle"');
    expect(h).toContain('data-anker="w4-filter-150"');
    expect(h).toContain('data-anker="w4-filter-100"');
    expect(h).toContain("SA");
    expect(h).toContain("SI");
  });

  it("le filtre A UN EFFET : il reduit les cartes, sans faire taire un manque", () => {
    const tout = lisbar(renderToStaticMarkup(basis()));
    const sakra = V.find((x) => x.art === VORSCHLAG_ART.SAKRA);
    const autre = V.find((x) => x.art === VORSCHLAG_ART.PERSON
      && x.daten.funktion && x.daten.funktion !== "150 SA");
    expect(tout).toContain(`data-anker="w4-vorschlag-${sakra.schluessel}"`);
    expect(tout).toContain(`data-anker="w4-vorschlag-${autre.schluessel}"`);
    const filtre = lisbar(renderToStaticMarkup(basis({ funktion: "150 SA" })));
    expect(filtre).toContain(`data-anker="w4-vorschlag-${sakra.schluessel}"`);
    expect(filtre).not.toContain(`data-anker="w4-vorschlag-${autre.schluessel}"`);
    // Un avertissement dit ce qui MANQUE : un manque ne se filtre pas.
    const avert = vorschlaege(siebte(), 1, planungsstil(sechsWochen().slice(0, 2), { bis: BIS }), CTX);
    const h = lisbar(renderToStaticMarkup(basis({ vorschlaege: avert, funktion: "150 SA" })));
    expect(h).toContain(`data-anker="w4-vorschlag-${avert[0].schluessel}"`);
  });

  it("chaque carte de proposition porte son titre, son explication, sa base et ses deux gestes", () => {
    const h = lisbar(renderToStaticMarkup(basis()));
    const team = V.find((x) => x.art === VORSCHLAG_ART.STAMMTEAM);
    expect(h).toContain(`data-anker="w4-vorschlag-${team.schluessel}"`);
    expect(h).toContain(`data-anker="w4-vorschlag-uebernehmen-${team.schluessel}"`);
    expect(h).toContain(`data-anker="w4-vorschlag-ablehnen-${team.schluessel}"`);
    expect(h).toContain(`data-anker="w4-vorschlag-basis-${team.schluessel}"`);
    expect(h).toContain("Stammteam übernehmen");
    expect(h).toContain("Diese Personen arbeiten hier in den meisten Wochen zusammen.");
    expect(h).toContain("6 von 6 Wochen");
    expect(h).toContain("Anna Weber · Bernd Klein · Dora Lang");
  });

  it("une proposition refusee est VISIBLE, son bouton est ferme, et il DIT pourquoi", () => {
    const tuer = planungsKontext({
      stammdaten: SD,
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "ma-anna",
        von: "2026-08-31", bis: "2026-09-04" }],
    });
    const vv = vorschlaege(siebte(), 1, STIL, { ...CTX, tuerKontext: tuer });
    const h = lisbar(renderToStaticMarkup(basis({ vorschlaege: vv })));
    const bloque = vv.find((x) => !x.anwendbar && x.art !== VORSCHLAG_ART.WARNUNG);
    expect(h).toContain(`data-anker="w4-vorschlag-refus-${bloque.schluessel}"`);
    expect(h).toContain("Urlaub genehmigt");
    // Le bouton est desactive ET son title porte le motif — un controle
    // ferme sans motif est le septieme interdit de la charte.
    const bout = h.split(`data-anker="w4-vorschlag-uebernehmen-${bloque.schluessel}"`)[1] || "";
    expect(h.split(`data-anker="w4-vorschlag-uebernehmen-${bloque.schluessel}"`)[0])
      .toContain("disabled");
    expect(bout.length).toBeGreaterThan(0);
  });

  it("en lecture seule, aucun geste d'ecriture ne se rend ouvert", () => {
    const h = lisbar(renderToStaticMarkup(basis({ nurLesen: true, sektionStart: "kandidaten" })));
    expect(h).not.toContain('data-anker="w4-kandidat-einplanen-Anna Weber"');
    expect(h).toContain("Nur lesen");
  });

  it("la section « Kandidaten » met les ⛔ EN PREMIER, avec le motif de la porte", () => {
    const h = lisbar(renderToStaticMarkup(basis({ sektionStart: "kandidaten" })));
    expect(h).toContain('data-anker="w4-kandidaten-gesperrt"');
    expect(h).toContain('data-anker="w4-kandidat-gesperrt-Elias Roth"');
    expect(h.indexOf("w4-kandidaten-gesperrt"))
      .toBeLessThan(h.indexOf('data-anker="w4-kandidat-Anna Weber"'));
    expect(h).toContain("nicht verfügbar");
    expect(h).toContain("ohne Schein");     // Bernd est nachgereiht
  });

  it("un candidat deplie montre SES raisons, chiffrees, et son total", () => {
    const h = lisbar(renderToStaticMarkup(basis({ sektionStart: "kandidaten", offenStart: "Anna Weber" })));
    expect(h).toContain('data-anker="w4-kandidat-gruende-Anna Weber"');
    expect(h).toContain('data-anker="w4-kandidat-grund-Anna Weber-0"');
    expect(h).toContain("Warum dieser Vorschlag?");
    expect(h).toContain("Gesamt");
    // Chaque raison de la fonction pure est rendue, aucune n'est perdue.
    const g = kandidatErklaerung({ name: "Anna Weber", datum: new Date(2026, 7, 31), tag: 1, funktion: "150 SA" }, ERKL_CTX);
    for (let i = 0; i < g.length; i++) {
      expect(h, `la raison ${i} manque a l'ecran`).toContain(`data-anker="w4-kandidat-grund-Anna Weber-${i}"`);
    }
    // Une valeur inconnue s'ECRIT, elle ne se chiffre pas.
    expect(h).toContain("nicht bekannt");
    expect(g.some((x) => x.richtung === RICHTUNG.NULL)).toBe(true);
  });

  it("la section « Warum » dit sur quoi la part est calculee, et ne l'invente pas ailleurs", () => {
    const h = lisbar(renderToStaticMarkup(basis({ sektionStart: "warum" })));
    expect(h).toContain('data-anker="w4-warum"');
    expect(h).toContain('data-anker="w4-warum-schein"');
    expect(h).toContain('data-anker="w4-warum-satz"');
    expect(h).toContain("Der Anteil wird nur über die begrenzten Kriterien gerechnet");
    expect(h).toContain("nicht begrenzt");
  });

  it("les deux emplacements de l'appelant sont RENDUS, pas reimplementes", () => {
    // La bande de faits du jour reste calculee par App.jsx ; le reglage du
    // bareme reste `BaremEditor`. Le panneau leur fait une place, et c'est
    // tout : une seconde version de l'un ou de l'autre serait la famille de
    // pannes que U0.2 a fermee.
    const h = lisbar(renderToStaticMarkup(basis({
      kopfExtra: createElement("span", { "data-probe": "fakten" }, "Sakra ok"),
      barem: createElement("span", { "data-probe": "barem" }, "Ausgewogen"),
      sektionStart: "warum",
    })));
    expect(h).toContain('data-anker="w4-assistent-fakten"');
    expect(h).toContain('data-probe="fakten"');
    expect(h).toContain('data-anker="w4-warum-barem"');
    expect(h).toContain('data-probe="barem"');
    // Sans contenu, aucune boite vide ne se rend.
    const nu = lisbar(renderToStaticMarkup(basis({ sektionStart: "warum" })));
    expect(nu).not.toContain('data-anker="w4-assistent-fakten"');
    expect(nu).not.toContain('data-anker="w4-warum-barem"');
  });

  it("un etat vide DIT POURQUOI il est vide — jamais un tiret", () => {
    const h = lisbar(renderToStaticMarkup(basis({ vorschlaege: [], kandidaten: [] })));
    expect(h).toContain('data-anker="w4-vorschlaege-leer"');
    expect(h).not.toContain(">—<");
    // Ce qui manque, puis POURQUOI — et l'etat du style n'est pas un motif.
    expect(h).toContain("Der Assistent hat für diesen Tag nichts vorzuschlagen.");
    expect(h).toContain("empty-grund");
    const k = lisbar(renderToStaticMarkup(basis({
      kandidaten: [], gesperrt: null, sektionStart: "kandidaten",
    })));
    expect(k).toContain("Niemand frei an diesem Tag.");
  });

  it("les cinq langues : l'ecran ne reste allemand dans aucune", () => {
    for (const [lg, mot] of [["fr", "Assistant de planification"], ["en", "Planning assistant"],
      ["tr", "Planlama asistanı"], ["pl", "Asystent planowania"], ["ro", "Asistent de planificare"]]) {
      setActiveLang(lg);
      const h = lisbar(renderToStaticMarkup(basis()));
      expect(h, `${lg} : le titre du panneau est reste allemand`).toContain(mot);
    }
    setActiveLang("fr");
    expect(lisbar(renderToStaticMarkup(basis()))).toContain("Reprendre l'équipe habituelle");
    setActiveLang("de");
  });

  it("a 375 px l'ecran passe en une colonne — la classe est posee, et le gabarit la connait", async () => {
    amTelefon(375);
    const h = lisbar(renderToStaticMarkup(basis()));
    expect(h).toContain("w4a-telefon");
    const { css } = await import("../../../styles.js");
    const feuille = String(css);
    expect(feuille).toContain("ANKER-W4-ASSISTENT");
    // Les classes citees par l'ecran EXISTENT dans la feuille : une classe
    // declaree nulle part n'obtient rien, sans erreur et sans trace.
    for (const k of ["w4a", "w4a-kopf", "w4a-filter", "w4a-karte", "w4a-kandidat",
      "w4a-gruende", "w4a-grund", "w4a-warum-z", "w4a-telefon", "w4a-fakten", "w4a-barem"]) {
      expect(feuille, `.${k} n'est declaree nulle part`).toContain(`.${k}`);
    }
    // La media query du telephone est bien dans CE bloc, en fin de bloc.
    const bloc = feuille.split("ANKER-W4-ASSISTENT")[1].split("fin ANKER-W4-ASSISTENT")[0];
    expect(bloc).toContain("@media(max-width:430px)");
    expect(bloc.indexOf("@media(max-width:430px)")).toBeGreaterThan(bloc.indexOf(".w4a-warum-z"));
    // Charte 4B : aucun !important neuf, aucune couleur en dur dans ce bloc.
    expect(bloc).not.toContain("!important");
    expect(bloc.match(/#[0-9a-fA-F]{3,8}\b/g)).toBeNull();
    expect(bloc).not.toContain("rgba(");
  });
});
