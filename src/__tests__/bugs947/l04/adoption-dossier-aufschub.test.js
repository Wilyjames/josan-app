// ============================================================
//  BUGS-947 · lot L04 — `src/lib/smart/dossierBestand.js`, PERIMETRE ETENDU
//  (le propriétaire, 16.10.2026). LE REPORT ECHU SE MESURAIT PAR UNE COMPARAISON DE
//  CHAINES, et sans aucun fuseau.
//
//  `txt(d.aufschub.bis) <= now` rangeait deux dates dans l'ordre de
//  l'alphabet. Ca donne le bon verdict UNIQUEMENT si les deux cotes sont des
//  horodatages ISO complets en « Z », de meme longueur — vrai aujourd'hui par
//  chance de format, pas par construction. Des qu'un cote est un JOUR NU
//  (« 2026-11-20 », la forme que la maison ecrit partout ailleurs), la
//  comparaison compare un PREFIXE, et le verdict change de sens.
//
//  MESURE SUR LE CODE D'AVANT. Un dossier reporte jusqu'au jour nu
//  « 2026-11-20 », regarde a 23:30 UTC le 19 novembre — soit 00:30 A BERLIN
//  LE 20, le jour meme ou il doit revenir :
//      socle   : « 2026-11-20 » <= « 2026-11-19T23:30:00.000Z » -> FAUX,
//                le dossier NE REVIENT PAS. Il attendra 00:00 UTC, c'est-a-dire
//                01:00 a Berlin, et la Koordination qui ouvre son ecran a
//                minuit et demi ne le voit pas.
//      repare  : on compare des INSTANTS. Le jour nu est lu comme MINUIT A
//                BERLIN — le dossier revient CE JOUR-LA pour l'entreprise,
//                pas a l'heure du poste qui regarde — et il revient.
//
//  ET UN TROISIEME EFFET, TROUVE PAR LE BANC ET PAS PREVU PAR MOI : un
//  `jetzt` ILLISIBLE rouvrait TOUS les reports d'un coup. « 2026-11-20 » <=
//  « pas une date » est VRAI dans l'alphabet (« 2 » vient avant « p »), donc
//  chaque dossier reporte etait declare echu en meme temps. Une horloge
//  illisible ne dit pas que tout est en retard : elle ne dit rien. Le repare
//  ne rend aucun verdict quand il ne peut pas en rendre.
//
//  Et la porte du geste suivait la meme regle de chaines : un `bis` ILLISIBLE
//  (« irgendwann ») etait ACCEPTE et rangeait le dossier dans un report dont
//  personne ne pouvait dire s'il etait echu — donc un dossier perdu, sans
//  erreur. Il est desormais refuse : `null` n'est pas `0`, et un report
//  « jusqu'a on ne sait quand » n'est pas un report.
//
//  CE QUI RESTE A FAIRE AILLEURS, et qui est au rapport, pas ici :
//  `src/modules/smart/components/DossierSchirm.jsx` l.146 fabrique le `bis`
//  avec `new Date(j, m - 1, t, 6, 0, 0, 0).toISOString()` — six heures du
//  matin DANS LE FUSEAU DU NAVIGATEUR. La correction ci-dessous est juste
//  AVANT comme APRES ce changement, puisqu'elle compare des instants.
//
//  Monde INVENTE, et il le dit : ni personne, ni chantier reels.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import {
  dossierAnlegen, dossiersAbgleichen, dossierAufschieben,
  DOSSIER_STAND, DOSSIER_AKTION,
} from "../../../lib/smart/dossierBestand.js";

const JETZT = "2026-10-08T08:00:00.000Z";
const SCHICHT = {
  sid: "s1-dossier-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23",
  tag: "2026-10-09", beginn: "2026-10-09T06:00:00.000Z",
  person: "M. Ohlsen (erfunden)",
};
const LEER = {
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const MIT = { ...LEER, jetzt: JETZT, materialNichtBereit: [SCHICHT] };
const FAKT = entscheidungenFuer("master", MIT).find((e) => !e.nichtGemessen && e.sid === SCHICHT.sid);
const WOCHE = "2026-10-05";
const WER = "Disposition (erfunden)";

// Un dossier reporte jusqu'a `bis`.
const reporte = (bis) => {
  const a = dossierAnlegen([], { fakt: FAKT, profil: "master", wer: WER, rolle: "master", woche: WOCHE, jetzt: JETZT });
  return dossierAufschieben(a.liste, a.dossier.id,
    { bis, grund: "Teil fehlt (erfunden)", wer: WER, rolle: "master", jetzt: JETZT });
};
// L'etat du dossier vu a l'instant `jetzt`.
const vuA = (liste, jetzt) => {
  const r = dossiersAbgleichen(liste, { welt: { ...MIT, jetzt }, profil: "master", woche: WOCHE, jetzt });
  return { d: r.liste[0], aktionen: r.ereignisse.map((e) => e.aktion) };
};

describe("dossierBestand · un report echu se mesure sur des instants", () => {
  it("le fait de banc existe (sinon ce banc ne prouverait rien)", () => {
    expect(FAKT).toBeTruthy();
    const r = reporte("2026-11-20");
    expect(r.refus, "un jour nu futur est un report valable").toBeFalsy();
    expect(r.dossier.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
  });

  it("reporte au jour nu « 2026-11-20 », il REVIENT a 00:30 heure de Berlin ce jour-la", () => {
    const { liste } = reporte("2026-11-20");
    // 23:30 UTC le 19 = 00:30 a Berlin le 20.
    const { d, aktionen } = vuA(liste, "2026-11-19T23:30:00.000Z");
    expect(d.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(d.aufschub.abgelaufen).toBe(true);
    expect(aktionen).toContain(DOSSIER_AKTION.AUFSCHUB_ABGELAUFEN);
  });

  it("et il NE revient PAS la veille : 22:30 heure de Berlin le 19 reste le 19", () => {
    const { liste } = reporte("2026-11-20");
    // 21:30 UTC le 19 = 22:30 a Berlin, encore le 19. Le report tient.
    const { d } = vuA(liste, "2026-11-19T21:30:00.000Z");
    expect(d.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    expect(d.aufschub.abgelaufen).toBeUndefined();
  });

  it("l'horodatage complet garde exactement le comportement du socle", () => {
    const { liste } = reporte("2026-11-20T06:00:00.000Z");
    expect(vuA(liste, "2026-11-20T05:59:00.000Z").d.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    expect(vuA(liste, "2026-11-20T06:00:00.000Z").d.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(vuA(liste, "2026-11-20T06:00:01.000Z").d.stand).toBe(DOSSIER_STAND.OFFEN);
  });

  it("un `bis` ILLISIBLE est refuse : un report « jusqu'a on ne sait quand » n'en est pas un", () => {
    expect(reporte("irgendwann").refus.code).toBe("bis_fehlt");
    expect(reporte("").refus.code).toBe("bis_fehlt");
    expect(reporte(null).refus.code).toBe("bis_fehlt");
    // Et un `bis` DEJA PASSE reste refuse, comme avant.
    expect(reporte("2026-10-01").refus.code).toBe("bis_fehlt");
  });

  it("un `jetzt` illisible ne rend AUCUN verdict : le report n'est pas declare echu", () => {
    const { liste } = reporte("2026-11-20");
    expect(vuA(liste, "pas une date").d.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
  });
});
