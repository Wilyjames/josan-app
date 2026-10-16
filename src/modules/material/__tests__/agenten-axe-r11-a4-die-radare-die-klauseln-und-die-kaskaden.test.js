// ============================================================
//  R11 · BATTERIE V10 — A4 (LES DECLENCHEURS) + A15 (SES CLAUSES DU
//  WORTLAUT) + A10 (ORPHELINS ET CASCADES) + A12 (LE TEMPS) · 03.09.2026
//
//  CE QUE LE DOSSIER DEMANDE (DOSSIERS/R11.md, III) :
//   A4  — « Les radars SONT des declencheurs : l'union de 160, la relance
//         de 163, la cle du fait de 166 ; la machine a annees joue les 7
//         jours ; le balayage garde les textes des ecrans d'accord avec
//         les filtres. »
//   A15 — « Les charnieres : 160, 163, 164, 166 (les quatre decisions du
//         radar et des relances), 124 (le retour groupe) ; VERBATIM a la
//         source. »
//   A10 — « Supprimer un article aux unites dehors (refuse ou cascade
//         nommee) ; la Schicht annulee et son materiel (TEST 66, frontiere
//         R10) ; le porteur supprime et ses positions. »
//   A12 — « Berlin et jamais UTC (n252) ; les 7 jours de l'union qui se
//         vivent et ne se fabriquent pas ; l'horloge qui date (n290). »
//
//  LE TEXTE LU VERBATIM A LA SOURCE (docs/ANFORDERUNGEN-WORTLAUT.md), et
//  chaque clause jouee separement :
//
//   160 ① « dernier mouvement plus vieux que 7 jours, encore auf Baustelle
//          ou bei Mitarbeiter » · ② « Einsatz termine selon le plan » ·
//          « L'UNE OU L'AUTRE condition » · « corriger ne peut pas faire
//          taire une alerte existante ».
//   163 ① « la notification au Mitarbeiter bitte zurueckbringen reste
//          EXACTEMENT ce qu'elle est : fin d'Einsatz selon le plan, rien
//          d'autre » · ② « le Vorschlag rueckgabe_faellig (cote
//          Disposition) lit l'UNION du Wortlaut 160, et son detail NOMME
//          le motif exact du cas : "Einsatz laut Plan beendet" OU "seit
//          ueber 7 Tagen draussen (Einsatz laeuft noch)" ».
//   164 ① « le nom Rueckgabe-Radar appartient au SEUL calcul defini par
//          l'entree 160 : offeneRueckgaben sur l'inventaire QR » ·
//        ③ « RIEN n'entre dans offeneRueckgaben : pas de materiel sans
//          artikelId ».
//   166   « la cle d'un Vorschlag rueckgabe_faellig porte le FAIT, pas
//          seulement la paire article x Baustelle. Une NOUVELLE sortie du
//          meme article sur le meme chantier reproduit un NOUVEAU
//          Vorschlag. »
//   124 A « un transfert n'est pas un retour : le materiel ne rentre pas,
//          il continue […] Verifie : un Leitkegel transfere […] change de
//          chantier dans la liste des retours ouverts — il reste suivi, il
//          n'a pas disparu. »
//
//  LES SEPT JOURS SE VIVENT : aucune horloge n'est fabriquee dans le
//  module. On seme des mouvements DATES dans le passe et on interroge le
//  radar avec un `now` explicite — le parametre que la fonction expose
//  deja pour ses appelants.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import {
  offeneRueckgaben, materialVorschlaege, vorschlagGrundText, ueberfaelligGrundLabel,
  RUECKGABE_GRUND, RADAR_TAGE, artikelLoeschreichweite, artikelStand,
  stornoMaterial, materialVerlauf, seitFuerMenge, baustelleEnde, verfolgungKennzahlen,
} from "../logic.js";

const ID = "p-r11-kegel";
const BAU = "P-R11-BAU";
const MA = "Alex Nguefack";
const JETZT = new Date("2026-09-03T09:00:00.000Z");
const vorTagen = (n) => new Date(JETZT.getTime() - n * 86400000).toISOString();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
  MEM[MATERIAL_KEY] = {
    inventar: [{ id: ID, name: "P-R11 Leitkegel", kategorie: "absperrung",
      einheit: "Stück", bestand: 20, mindest: 0, preis: 12.5 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {},
  };
});

const state = () => MEM[MATERIAL_KEY];
const inv = () => state().inventar;
/** Sortie DATEE — le seul moyen honnete de faire vivre les 7 jours. */
const ausgabeVor = (tage, menge, baustelle = BAU, empfaenger = MA) => {
  state().bewegungen.push({
    id: "b-" + tage + "-" + menge + "-" + baustelle, artikelId: ID, typ: "ausgabe",
    menge, baustelle, wer: "Lager", empfaenger, empfaengerId: "alex-nguefack",
    einheitNr: null, uebergabeArt: "direkt", zustand: "einsatzbereit",
    ts: vorTagen(tage),
  });
};

describe("R11 · A4 + A15 — le radar de retour tient les DEUX promesses (Wortlaut 160)", () => {
  it("clause ① — un cone oublie plus de 7 jours sur un Einsatz ENCORE OUVERT est ueberfaellig", () => {
    ausgabeVor(30, 6);
    const [o] = offeneRueckgaben(inv(), state().bewegungen, [], JETZT, []);
    expect(o.menge).toBe(6);
    expect(o.zuLangeDraussen, "plus vieux que RADAR_TAGE jours").toBe(true);
    expect(o.einsatzVorbei, "aucun plan : l'Einsatz n'est pas fini").toBe(false);
    expect(o.ueberfaellig, "l'union suffit — c'est le cas que le n290 a mesure absent").toBe(true);
    expect(o.grund).toBe(RUECKGABE_GRUND.alter);
    expect(ueberfaelligGrundLabel(o.grund)).toBe("letzter Stand älter als 7 Tage");
  });

  it("clause ② — un Einsatz fini au plan rend ueberfaellig meme une sortie d'hier", () => {
    ausgabeVor(1, 4);
    // Une semaine du plan dont le dernier jour d'Einsatz est passe.
    const weeks = [{ monday: "2026-08-24", blocks: [{ titles: [BAU],
      days: [{ uhrzeit: "07:00" }, { uhrzeit: "07:00" }, null, null, null, null, null] }] }];
    const ende = baustelleEnde(weeks, BAU);
    expect(ende, "le plan donne bien une fin a ce chantier").toBeTruthy();
    const [o] = offeneRueckgaben(inv(), state().bewegungen, weeks, JETZT, []);
    expect(o.einsatzVorbei).toBe(true);
    expect(o.zuLangeDraussen, "sortie d'hier : l'anciennete ne joue pas").toBe(false);
    expect(o.ueberfaellig).toBe(true);
    expect(o.grund).toBe(RUECKGABE_GRUND.einsatz);
  });

  it("l'union ne fait taire aucune alerte : les DEUX vraies ensemble donnent le motif « beides »", () => {
    ausgabeVor(30, 6);
    const weeks = [{ monday: "2026-08-24", blocks: [{ titles: [BAU],
      days: [{ uhrzeit: "07:00" }, null, null, null, null, null, null] }] }];
    const [o] = offeneRueckgaben(inv(), state().bewegungen, weeks, JETZT, []);
    expect(o.grund).toBe(RUECKGABE_GRUND.beides);
    expect(ueberfaelligGrundLabel(o.grund))
      .toBe("letzter Stand älter als 7 Tage · Einsatz laut Plan vorbei");
  });

  it("le seuil est celui du module, jamais un 7 recopie — a la veille il ne tire pas, au lendemain oui", () => {
    expect(RADAR_TAGE).toBe(7);
    ausgabeVor(RADAR_TAGE - 1, 3);
    expect(offeneRueckgaben(inv(), state().bewegungen, [], JETZT, [])[0].zuLangeDraussen).toBe(false);
    state().bewegungen = [];
    ausgabeVor(RADAR_TAGE + 1, 3);
    expect(offeneRueckgaben(inv(), state().bewegungen, [], JETZT, [])[0].zuLangeDraussen).toBe(true);
  });

  it("Wortlaut 164 ③ — RIEN n'entre dans offeneRueckgaben sans artikelId d'inventaire", () => {
    // Un mouvement qui ne rattache aucun article de l'inventaire : le radar QR
    // ne l'invente pas (c'est la tuile de la direction qui montre le plan).
    state().bewegungen.push({ id: "b-fremd", artikelId: "nicht-im-inventar",
      typ: "ausgabe", menge: 9, baustelle: BAU, ts: vorTagen(40) });
    expect(offeneRueckgaben(inv(), state().bewegungen, [], JETZT, [])).toEqual([]);
  });
});

describe("R11 · A4 + A15 — la relance suit la DISPOSITION (Wortlaut 163) et la cle porte le FAIT (166)", () => {
  it("163 ② — le Vorschlag de la Disposition lit l'UNION et NOMME le motif exact", () => {
    ausgabeVor(30, 6);
    const [v] = materialVorschlaege(inv(), state().bewegungen, [], { now: JETZT });
    expect(v.typ).toBe("rueckgabe_faellig");
    expect(v.menge).toBe(6);
    expect(v.detail, "« Einsatz laut Plan beendet » n'est PAS ecrit quand c'est faux")
      .toBe("6 noch draußen — seit über 7 Tagen draußen (Einsatz läuft noch).");
    expect(v.traeger.map((t) => t.name)).toEqual([MA]);
    // Et les mots des deux ecrans restent volontairement distincts.
    expect(vorschlagGrundText(RUECKGABE_GRUND.einsatz, "2026-08-25T21:59:59.000Z"))
      .toBe("Einsatz laut Plan beendet (2026-08-25)");
    expect(vorschlagGrundText(RUECKGABE_GRUND.beides))
      .toBe("Einsatz laut Plan beendet · seit über 7 Tagen draußen");
    expect(vorschlagGrundText(RUECKGABE_GRUND.beides), "jamais « (Einsatz läuft noch) » sur beides")
      .not.toContain("läuft noch");
  });

  it("166 — un Vorschlag decide se tait pour SON occurrence, et une NOUVELLE sortie en refait un neuf", () => {
    ausgabeVor(30, 6);
    const [v1] = materialVorschlaege(inv(), state().bewegungen, [], { now: JETZT });
    expect(v1.key, "la cle porte le JOUR du fait, pas la seule paire")
      .toBe(`rueckgabe_faellig|${ID}|p-r11-bau|${vorTagen(30).slice(0, 10)}`);

    // La Disposition tranche : ce cas-la ne revient plus.
    const entscheidungen = { [v1.key]: { status: "abgelehnt", ts: JETZT.toISOString() } };
    expect(materialVorschlaege(inv(), state().bewegungen, [], { now: JETZT, entscheidungen }))
      .toEqual([]);

    // Tout rentre, puis une sortie NEUVE : l'avenir n'est pas fait taire.
    state().bewegungen.push({ id: "b-zurueck", artikelId: ID, typ: "rueckgabe",
      menge: 6, baustelle: BAU, wer: "Lager", ts: vorTagen(20) });
    ausgabeVor(15, 2);
    const neu = materialVorschlaege(inv(), state().bewegungen, [], { now: JETZT, entscheidungen });
    expect(neu, "une nouvelle occurrence produit un NOUVEAU Vorschlag").toHaveLength(1);
    expect(neu[0].key).not.toBe(v1.key);
    expect(neu[0].menge).toBe(2);
  });

  it("ce qui est deja parti au controle ne se relance plus : on ne booke pas un retour EN DOUBLE", async () => {
    ausgabeVor(30, 6);
    state().rueckgaben.push({ id: "r-1", artikelId: ID, baustelle: BAU, menge: 6,
      maId: "alex-nguefack", maName: MA, status: "pruefung", createdAt: vorTagen(1) });
    const [o] = offeneRueckgaben(inv(), state().bewegungen, [], JETZT, state().rueckgaben);
    expect(o.inPruefung).toBe(6);
    expect(materialVorschlaege(inv(), state().bewegungen, [], { now: JETZT, rueckgaben: state().rueckgaben }),
      "tout est en Pruefung : c'est une decision a prendre, pas une relance").toEqual([]);
    expect(verfolgungKennzahlen(inv(), state().bewegungen, [], JETZT, state().rueckgaben).inPruefung).toBe(1);
  });
});

// 03.09.2026 — CE QUE CE BLOC LAISSAIT OUVERT EST DESORMAIS JOUE. La part
// de A12 que ce banc n'avait pas su prouver (« le fuseau de Berlin lui-meme,
// etalon n252 : `baustelleEnde` fixait 23:59 dans le fuseau du RUNTIME, et le
// seuil des 7 jours etait un `RADAR_TAGE * 86400000` qui ignore les journees
// de 23 h et 25 h ») est REPARE dans `logic.js` et prouve en vert par
// `agenten-reparatur-r11-a12-die-sieben-tage-von-berlin.test.js`, qui pilote
// `process.env.TZ` et joue les deux bascules de 2026. Les cas ci-dessous
// restent la mesure de l'HORLOGE QUI DATE (n290) : ils ne changent pas.
describe("R11 · A12 — l'horloge date ce qui est ENCORE la (n290)", () => {
  it("« seit » est la plus ancienne sortie encore couverte, jamais une sortie deja rentree", () => {
    // 4 pieces le 14.08 (rentrees), 2 pieces le 30.08 (encore dehors).
    ausgabeVor(20, 4);
    state().bewegungen.push({ id: "b-r", artikelId: ID, typ: "rueckgabe", menge: 4,
      baustelle: BAU, wer: "Lager", ts: vorTagen(10) });
    ausgabeVor(4, 2);
    const [o] = offeneRueckgaben(inv(), state().bewegungen, [], JETZT, []);
    expect(o.menge).toBe(2);
    expect(o.seit, "la date est celle de ce qui est ENCORE dehors").toBe(vorTagen(4));
    expect(o.zuLangeDraussen, "et la regle des 7 jours lit CETTE date").toBe(false);
    // La fonction pure, seule, dit la meme chose.
    const ausg = state().bewegungen.filter((b) => b.typ === "ausgabe");
    expect(seitFuerMenge(ausg, 2)).toBe(vorTagen(4));
    expect(seitFuerMenge(ausg, 6), "plus de matiere dehors : on remonte plus loin").toBe(vorTagen(20));
    expect(seitFuerMenge(ausg, 0), "rien dehors ne se date").toBeNull();
  });

  it("la fin d'un Einsatz est la FIN du dernier jour, pas son matin", () => {
    const weeks = [{ monday: "2026-08-31", blocks: [{ titles: [BAU],
      days: [{ uhrzeit: "07:00" }, { uhrzeit: "07:00" }, null, null, null, null, null] }] }];
    const ende = baustelleEnde(weeks, BAU);
    // BUGS-947 — CE BANC MESURAIT L'HORLOGE DE LA MACHINE, PAS CELLE DE BERLIN.
    //
    // `baustelleEnde` rend l'instant qui est 23:59:59 A BERLIN (`berlinTagEnde`,
    // etalon n°252) — c'est precisement ce que le commentaire de la fonction
    // promet depuis R11 A12. `getHours()` lit, lui, le fuseau du RUNTIME :
    // le banc verdissait sous TZ=Europe/Berlin et tombait a 21 h sous TZ=UTC,
    // alors que le code etait juste dans les deux cas. Un banc dont le verdict
    // depend de la machine ne mesure pas le code.
    //
    // On lit donc l'heure AU MUR DE BERLIN, en nommant le fuseau. Le fait
    // mesure ne change pas ; il devient verifiable partout.
    const berlinUhr = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ende);
    expect(berlinUhr, "la fin du dernier jour, a l'heure de Berlin").toBe("23:59");
    // Le matin du dernier jour, rien n'est ueberfaellig — l'equipe travaille.
    ausgabeVor(0, 3);
    const morgens = new Date("2026-09-01T06:00:00.000Z");
    const [o] = offeneRueckgaben(inv(), state().bewegungen, weeks, morgens, []);
    expect(o.einsatzVorbei, "le materiel ne passe pas ueberfaellig pendant la Schicht").toBe(false);
  });
});

describe("R11 · A10 — orphelins et cascades", () => {
  it("supprimer un article dont des pieces sont DEHORS : la portee est NOMMEE avant le geste, chantier par chantier", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 5,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: "P-R11-BAU-2", menge: 2,
      wer: "Lager", empfaenger: "Dorian Hellmann", empfaengerId: "dorian-hellmann",
    });
    await materialRepository.rueckgabeEinreichen({
      artikelId: ID, baustelle: BAU, menge: 1, maId: "alex-nguefack", maName: MA,
      fotoId: "file:demo-mat-rueckgabe-foto",
    });
    const portee = artikelLoeschreichweite(inv()[0],
      { bewegungen: state().bewegungen, rueckgaben: state().rueckgaben });
    expect(portee.name).toBe("P-R11 Leitkegel");
    expect(portee.draussen, "7 pieces sont entre les mains d'equipes").toBe(7);
    expect(portee.baustellen, "le vrai cout du geste, le plus gros d'abord").toEqual([
      { baustelle: BAU, menge: 5 }, { baustelle: "P-R11-BAU-2", menge: 2 },
    ]);
    expect(portee.bewegungen).toBe(2);
    expect(portee.offeneRueckgaben, "un controle jamais tranche part avec le reste").toBe(1);

    // Et la cascade AGIT comme annoncee : aucun orphelin ne survit.
    await materialRepository.inventarLoeschen(ID, "Artikel wird nicht mehr geführt");
    expect(state().inventar).toEqual([]);
    expect(state().bewegungen).toEqual([]);
    expect(state().rueckgaben).toEqual([]);
  });

  it("la Schicht annulee : le materiel de ses jours est NOMME, il ne disparait pas (TEST 66, frontiere R10)", () => {
    const weeks = [{ monday: "2026-08-31", tag: "KW36", blocks: [{ titles: [BAU],
      days: [{ uhrzeit: "07:00", status: "Storniert" }, { uhrzeit: "07:00" },
        null, null, null, null, null],
      mat: [{ name: "P-R11 Leitkegel", menge: 10, einheit: "Stück", tag: 0, artikelId: ID },
        { name: "P-R11 Leitkegel", menge: 4, einheit: "Stück", tag: 1, artikelId: ID }] }] }];
    const verlauf = materialVerlauf(weeks, { inventar: inv(), bewegungen: [], rueckgaben: [] });
    expect(verlauf).toHaveLength(2);
    const storno = stornoMaterial(verlauf);
    expect(storno, "seule la ligne du jour annule est retenue").toHaveLength(1);
    expect(storno[0]).toMatchObject({ menge: 10, dtag: 0, baustelle: BAU });
    // FRONTIERE R10 : le statut qui eteint (`storniert` -> `niemandVorOrt`)
    // appartient au voisin ; ce cote-ci prouve seulement qu'il le LIT et
    // que la ligne reste NOMMEE au lieu de s'evaporer.
    expect(verlauf.map((v) => v.menge), "rien n'a disparu du Verlauf").toEqual([4, 10]);
  });

  it("le porteur disparu ne fait pas disparaitre sa position : elle reste dehors et nommee", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 3,
      wer: "Lager", empfaenger: "Ehemaliger Mitarbeiter", empfaengerId: "weg-123",
    });
    // Le compte du porteur n'existe plus nulle part : la position, elle, tient.
    const st = artikelStand(inv()[0], state().bewegungen);
    expect(st.jeBaustelle[BAU]).toBe(3);
    const [o] = offeneRueckgaben(inv(), state().bewegungen, [], JETZT, []);
    expect(o.menge).toBe(3);
    expect(o.baustelle).toBe(BAU);
  });
});

describe("R11 · A15 — Wortlaut 124 A : un transfert n'est pas un retour, le materiel CONTINUE", () => {
  it("le transfert change le chantier dans la liste des retours ouverts — il reste suivi", async () => {
    await materialRepository.bewegungBuchen({
      artikelId: ID, typ: "ausgabe", baustelle: BAU, menge: 4,
      wer: "Lager", empfaenger: MA, empfaengerId: "alex-nguefack",
    });
    await materialRepository.transferBuchen({
      artikelId: ID, vonBaustelle: BAU, nachBaustelle: "P-R11-BAU-2", menge: 4,
      wer: "Lager", grund: "Kolonne umgesetzt", empfaenger: "Dorian Hellmann",
      empfaengerId: "dorian-hellmann",
    });
    const offen = offeneRueckgaben(inv(), state().bewegungen, [], JETZT, []);
    expect(offen, "une seule position — le materiel n'a pas ete double").toHaveLength(1);
    expect(offen[0].baustelle, "il a CHANGE de chantier").toBe("P-R11-BAU-2");
    expect(offen[0].menge).toBe(4);
    // Et il n'a pas disparu : le KPI le compte toujours dehors.
    expect(verfolgungKennzahlen(inv(), state().bewegungen, [], JETZT, []))
      .toMatchObject({ artikelDraussen: 1, baustellenMitMaterial: 1, mengeDraussen: 4 });
  });
});
