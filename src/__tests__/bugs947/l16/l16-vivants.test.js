// ============================================================
//  L16 — BUGS-947, lot EN LECTURE SEULE.
//
//  Ce fichier ne corrige RIEN. Il PROUVE, sur le code de `v2-socle` tel
//  qu'il est, que des defauts trouves sur l'ancienne branche `main`
//  (commit 0b556f1, gelee au 15.07.2026) y vivent encore. Chaque test
//  porte le numero du defaut dans la partie A du rapport d'audit, et
//  chaque test ECHOUERAIT si le defaut etait repare — c'est sa seule
//  raison d'etre.
//
//  UN DEFAUT = UN TEST. C'est une regle, pas une mise en page : quinze
//  lots travaillent en parallele sur ces fichiers. Si deux defauts
//  partageaient un test, le premier lot a reparer le ferait rougir et
//  masquerait l'etat des autres — la coordination perdrait justement ce
//  que ce lot est charge de lui donner.
//
//  Les deux derniers tests, au contraire, prouvent une REPARATION : ils
//  sont la pour que la coordination ne renvoie pas a un lot un travail
//  deja fait, et doivent rester VERTS.
//
//  Aucun fichier de `src/` hors de ce dossier n'est touche : tout est lu
//  par import ou par lecture de source, et les objets de plan sont
//  construits ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";
import { parseHM, normTel } from "../../../lib/format.js";
import { statusWirkung, normSd, netMinutes } from "../../../lib/lohn.js";
import { revDate, quartalLabel } from "../../../lib/dates.js";
import { ruheVerstoesse, nextShifts } from "../../../lib/woche.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { parseRegister } from "../../../lib/excel.js";
import { zustandBeiNeuerSitzung } from "../../../lib/profil-laden.js";
import { DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER } from "../../../lib/baustelleCascade.js";

// ------------------------------------------------------------
//  Les sources lues en texte. Trois defauts sur quatre vivent dans un
//  composant React de `legacy/App.jsx` ou dans une fonction Deno : ni
//  l'un ni l'autre ne se monte ici (pas de DOM, pas de Supabase, pas de
//  Deno). La preuve est alors la LIGNE ACCUSEE, citee mot pour mot.
// ------------------------------------------------------------
const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const APP = lies("../../../legacy/App.jsx");
const GATE = lies("../../../AuthGate.jsx");
const ADMIN = lies("../../../../supabase/functions/admin-accounts/index.ts");
const tranche = (src, von, bis) => {
  const a = src.indexOf(von);
  expect(a, "ancre de debut introuvable: " + von).toBeGreaterThan(-1);
  const b = bis ? src.indexOf(bis, a) : -1;
  return b > a ? src.slice(a, b) : src.slice(a);
};

// ------------------------------------------------------------
//  Un bloc de plan minimal, dans la forme que `weekEinsaetze` attend
//  (lib/woche.js) : sept jours, une ligne de personne par poste.
// ------------------------------------------------------------
const tag = (uhrzeit, titel) => ({ uhrzeit, kunde: "K", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "", titel });
const leer = () => tag("", "");
function block({ titel = "BAU", schichten = [] }) {
  const days = [0, 1, 2, 3, 4, 5, 6].map(() => leer());
  const titles = [0, 1, 2, 3, 4, 5, 6].map(() => "");
  const pers = [];
  for (const s of schichten) {
    days[s.d] = tag(s.uhrzeit, titel);
    titles[s.d] = titel;
    const perDay = [0, 1, 2, 3, 4, 5, 6].map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    perDay[s.d] = { funktion: "100 SIPO", gemeldet: s.name, abgerechnet: "", auto: "" };
    pers.push({ perDay });
  }
  return { titles, days, pers, mat: [] };
}
const woche = (tagName, monday, blocks) => ({ tag: tagName, monday, blocks });

// ------------------------------------------------------------
//  Un registre de factures au format du fichier de la maison, pour les
//  defauts qui vivent dans `parseRegister`.
// ------------------------------------------------------------
const KOPF = ["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto",
  "Eingegangenes Brutto", "Offen", "Status", "Datum"];
function mappe(blaetter) {
  const wb = XLSX.utils.book_new();
  for (const [name, zeilen] of blaetter) {
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([KOPF, ...zeilen]), name);
  }
  return wb;
}

// ============================================================
//  I. Defauts prouves par le COMPORTEMENT — la fonction accusee est
//     appelee, et son resultat est faux.
// ============================================================
describe("L16 · partie A — VIVANTS prouves en jouant la fonction accusee", () => {
  // ----------------------------------------------------------
  //  A#16 — « Heure Ist 00:00 refusee » (MEDIUM, [8]).
  //  legacy/App.jsx#MaPlan.saveIst : `if(!parseHM(von)||!parseHM(bis))`.
  //  parseHM("00:00") vaut 0, donc `!0` est vrai : minuit est refuse
  //  comme un format invalide. Le correctif demande etait
  //  `parseHM(x)==null`.
  // ----------------------------------------------------------
  it("A#16 — minuit passe la garde de format de saveIst (elle refuse 00:00)", () => {
    expect(parseHM("00:00")).toBe(0);
    // la garde telle qu'elle est ecrite aujourd'hui, recopiee ici
    const gardeDeSaveIst = (von, bis) => !parseHM(von) || !parseHM(bis);
    expect(gardeDeSaveIst("00:00", "08:00")).toBe(true);   // refuse, et il ne devrait pas
    // la garde que le rapport demande
    const gardeCorrigee = (von, bis) => parseHM(von) == null || parseHM(bis) == null;
    expect(gardeCorrigee("00:00", "08:00")).toBe(false);
    // et la ligne accusee est toujours la
    expect(APP).toContain("if(!parseHM(von)||!parseHM(bis))");
  });

  // ----------------------------------------------------------
  //  A#50 — « Statut Excel en minuscules : un service annule est paye »
  //  (HIGH, [3]). lib/lohn.js#statusWirkung compare la casse exacte ;
  //  `clean()` ne touche pas a la casse.
  // ----------------------------------------------------------
  it("A#50 — « storniert » en minuscules compte comme paye, facturable et carburant", () => {
    expect(statusWirkung("Storniert").zaehlt).toBe(false);
    const w = statusWirkung("storniert");
    expect(w.zaehlt).toBe(true);     // annule, et pourtant compte
    expect(w.lohn).toBe(true);       // annule, et pourtant paye
    expect(w.fuel).toBe(true);       // annule, et pourtant du carburant
    expect(statusWirkung("STORNIERT").zaehlt).toBe(true);
  });

  // ----------------------------------------------------------
  //  A#42 — « Libelle de periode "Dez–Jan 2026" » (MEDIUM, [2]).
  //  lib/dates.js#quartalLabel n'affiche que l'annee de FIN quand les
  //  deux diffèrent : une periode a cheval sur le Nouvel An perd son
  //  annee de debut.
  // ----------------------------------------------------------
  it("A#42 — une periode a cheval sur le Nouvel An n'affiche qu'une annee", () => {
    const l = quartalLabel({ weeks: [
      { tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString() },
      { tag: "04.01-10.01.27", monday: new Date(2027, 0, 4).toISOString() },
    ] });
    expect(l).toMatch(/–/);            // deux mois
    expect(l).toMatch(/2027/);         // l'annee de fin est la
    expect(l).not.toMatch(/2026/);     // celle du debut a disparu
  });

  // ----------------------------------------------------------
  //  A#44 — « Dates decalees d'un jour a l'ouest de l'UTC »
  //  (MEDIUM, [1,4,6,19]). lib/dates.js#revDate fait `new Date(x)` :
  //  un jour « AAAA-MM-JJ » devient minuit UTC. La maison a pourtant
  //  `zuDatum` (dates.js, prive) qui parse en LOCAL — revDate ne
  //  l'utilise pas.
  // ----------------------------------------------------------
  it("A#44 — revDate rend minuit UTC pour un jour du calendrier", () => {
    const d = revDate("2026-03-30");
    expect(d.getTime()).toBe(Date.UTC(2026, 2, 30));
    expect(d.getUTCHours()).toBe(0);
    // A l'ouest de l'UTC (ici: UTC-5) ce meme instant est le 29 a 19:00,
    // donc `getDate()` rend la VEILLE. On le montre sans toucher au fuseau
    // du processus : l'ecart est dans l'instant, pas dans l'affichage.
    const heureLocaleUTCmoins5 = new Date(d.getTime() - 5 * 3600000);
    expect(heureLocaleUTCmoins5.getUTCDate()).toBe(29);
  });

  // ----------------------------------------------------------
  //  A#5 / X5 — « Notes (Hinweise) qui passent sur un autre chantier »
  //  (HIGH, [1]) et son extension transversale.
  //  ① la cle de `state:hinweise` est `${wi}_${bi}` : `wi` est la
  //     POSITION de la semaine dans la liste triee. `addWeek`/`copyWeek`
  //     re-trient : une semaine inseree avant decale toutes les cles.
  //  ② `state:hinweise` n'est PAS dans les magasins que la duplication
  //     d'un Kasten reindexe (legacy/App.jsx#dupB) — seule la
  //     SUPPRESSION le reindexe (`remapHinweise`, baustelleCascade.js).
  // ----------------------------------------------------------
  it("A#5-① — une semaine inseree fait pointer la cle `wi_bi` sur une autre semaine", () => {
    // 16.10.2026 — L04 a eu raison de me reprendre : ce temoin etait
    // ENTIEREMENT simule, donc il n'aurait jamais rougi quand L01 reparerait.
    // Les trois lignes de la maison qui FONT le defaut sont donc citees ici,
    // et ce sont elles qui le feront rougir.
    expect(APP).toContain("const hk=`${wi}_${bi}`;");                    // la clef porte l'INDICE de semaine
    expect(APP).toContain("setWi(Math.min(data.weeks.length-1,wi+1))");  // et `wi` est bien une POSITION
    expect(APP).toContain("const weeks=[...(d?.weeks||[]),w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));");  // qu'`addWeek` re-trie
    // La consequence, rejouee ici : ce que l'ecran lit apres l'insertion.
    const parTag = (a, b) => String(a.monday).localeCompare(String(b.monday));
    const avant = [
      { tag: "KW10", monday: "2026-03-02T00:00:00.000Z" },
      { tag: "KW11", monday: "2026-03-09T00:00:00.000Z" },
    ].sort(parTag);
    // la note du Kasten 0 de KW10, telle que l'ecran l'ecrit
    const hinweise = { "0_0": "Schlussel beim Polier abholen" };
    expect(avant[0].tag).toBe("KW10");
    // `addWeek` ajoute KW09 puis re-trie (legacy/App.jsx:2614-2622)
    const apres = [...avant, { tag: "KW09", monday: "2026-02-23T00:00:00.000Z" }].sort(parTag);
    expect(apres[0].tag).toBe("KW09");
    // la cle n'a pas bouge : la note de KW10 est maintenant lue pour KW09
    const semaineLuePourLaNote = apres[Number(Object.keys(hinweise)[0].split("_")[0])];
    expect(semaineLuePourLaNote.tag).toBe("KW09");
    expect(semaineLuePourLaNote.tag).not.toBe("KW10");
  });

  //  ② le volet MAGASIN : `state:hinweise` n'est dans aucune des deux
  //     familles que la duplication rejoue. C'est la moitie `lib/` du
  //     defaut, et elle appartient a L04.
  it("A#5-② — aucune des deux familles rejouees a la duplication ne porte state:hinweise", () => {
    const reindexesParDupB = [...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER];
    expect(reindexesParDupB).toContain("state:ln");           // temoin : la liste est bien celle-la
    expect(reindexesParDupB).not.toContain("state:hinweise");  // et la note n'y est pas
    // La suppression, elle, la reindexe — la preuve est dans la source.
    expect(lies("../../../lib/baustelleCascade.js")).toContain('schreibe("state:hinweise", remapHinweise(');
  });

  // ----------------------------------------------------------
  //  A#5-③ — LE VOLET APPELANT, et c'est lui qui decide.
  //
  //  Mesure du 16.10.2026 sur `origin/bugs947/l04-lib-donnees` (30a0beed0) :
  //  L04 a fait sa moitie — une TROISIEME liste,
  //  `DUPLIKATION_HINWEIS_SPEICHER`, parce que `state:hinweise` est indexe
  //  `${wi}_${bi}` et qu'ajouter le nom aux deux autres listes n'aurait rien
  //  fait (`pipeKeyVerschieben` rend intacte une clef sans barre verticale).
  //  Son commentaire le dit : l'index de SEMAINE est necessaire et
  //  « l'appelant doit le donner (plan.wi) ».
  //
  //  Or l'appelant, c'est `dupB` dans `legacy/App.jsx` — chez L01. Il ne lit
  //  que les deux familles a clef `tag|bi`, et il ne passe PAS `wi`. Tant que
  //  ce test est vert, la liste de L04 existe sans servir : la note de
  //  chantier reste sur le mauvais chantier apres une duplication.
  // ----------------------------------------------------------
  it("A#5-③ — dupB ne lit pas state:hinweise et ne passe pas l'index de semaine", () => {
    expect(APP).toContain("const namen=[...DUPLIKATION_PIPE_SPEICHER,\n        ...DUPLIKATION_SCHICHT_SPEICHER.filter(k=>k!==\"state:conf2\")];");
    const appel = tranche(APP, "const neu=nachDuplikationReindexieren(", "const paare=");
    expect(appel).toContain("{weekTag:week.tag,speicher:Object.fromEntries(gelesen)}");
    expect(appel).not.toMatch(/\bwi\s*:/);                 // l'index de semaine n'est pas donne
    expect(APP).not.toContain("DUPLIKATION_HINWEIS_SPEICHER");
  });

  // ----------------------------------------------------------
  //  A#29 — « Controle ArbZG : repos < 11 h non detecte » (HIGH, [9]).
  //  lib/planungsAssistent.js#arbzgMap ne compare que des paires
  //  CONSECUTIVES (`seg[i].s - seg[i-1].en`) : elle ne garde pas la fin
  //  la plus TARDIVE vue jusque-la (`maxEn`). Un poste court intercale
  //  masque la nuit qui le precede.
  // ----------------------------------------------------------
  it("A#29 — un poste court intercale masque un repos reel d'une heure", () => {
    // Lundi 06:00-22:00, lundi 08:00-10:00, puis lundi 23:00-02:00.
    // Repos reel apres le 06-22 : une heure. Trie par debut, la derniere
    // paire est 08-10 -> 23:00, soit 13 h : aucune alerte.
    const w = woche("KW20", new Date(2026, 4, 11).toISOString(), [
      block({ titel: "BAU-A", schichten: [{ d: 0, uhrzeit: "06:00-22:00", name: "Anna Muller" }] }),
      block({ titel: "BAU-B", schichten: [{ d: 0, uhrzeit: "08:00-10:00", name: "Anna Muller" }] }),
      block({ titel: "BAU-C", schichten: [{ d: 0, uhrzeit: "23:00-02:00", name: "Anna Muller" }] }),
    ]);
    const carte = arbzgMap(w);
    const alertes = Object.values(carte).flat();
    expect(alertes).toContain(">10h");                 // le plafond du jour, lui, est vu
    expect(alertes).not.toContain("<11h Ruhe");        // le repos manquant ne l'est pas
  });

  // ----------------------------------------------------------
  //  A.2 (LL635-643) — « Les chevauchements sont ignores au lieu d'etre
  //  signales ». lib/woche.js#ruheVerstoesse garde `gap>=0` : un double
  //  engagement (gap negatif) sort du filtre en silence.
  // ----------------------------------------------------------
  it("A.2/LL635-643 — ruheVerstoesse ne signale pas un double engagement", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna Muller" }] }, weeks: [
      woche("KW20", new Date(2026, 4, 11).toISOString(), [
        block({ titel: "BAU-A", schichten: [{ d: 1, uhrzeit: "06:00-14:00", name: "Anna Muller" }] }),
        block({ titel: "BAU-B", schichten: [{ d: 1, uhrzeit: "10:00-18:00", name: "Anna Muller" }] }),
      ]),
    ] };
    expect(ruheVerstoesse(data)).toEqual([]);          // deux postes qui se chevauchent : rien
    // et la garde responsable est toujours ecrite dans la source
    expect(lies("../../../lib/woche.js")).toContain("if(gap>=0&&gap<11");
  });

  // ----------------------------------------------------------
  //  A.2 (LL657-659) — « dayDate rend null, new Date(null) vaut 1970, et
  //  buildICS appelle nextShifts avec now = new Date(0) ». Aucun filtre
  //  `if(!d)` dans `nextShifts` (lib/woche.js).
  // ----------------------------------------------------------
  it("A.2/LL657-659 — un lundi illisible fabrique une Schicht en 1970", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna Muller" }] }, weeks: [
      woche("KW??", "pas-une-date", [
        block({ titel: "BAU-A", schichten: [{ d: 0, uhrzeit: "07:00-15:00", name: "Anna Muller" }] }),
      ]),
    ] };
    const s = nextShifts(data, "Anna Muller", new Date(0));
    expect(s.length).toBe(1);
    expect(s[0].start.getFullYear()).toBe(1970);
  });

  // ----------------------------------------------------------
  //  A.2 (L192-193) — « Les replis `||` remplacent un 0 voulu ».
  //  lib/lohn.js#normSd l.752 : `istToleranz:(sd&&sd.istToleranz)||15`
  //  et `urlaubTage:(sd&&sd.urlaubTage)||25`.
  //  (Passe 2 avait REJETE ce constat comme « 0 jamais saisi » ; la
  //   partie A.2 le repose en LOW. Le code, lui, n'a pas bouge. C'est
  //   une DECISION a prendre, pas une correction a router.)
  // ----------------------------------------------------------
  it("A.2/L192-193 — une tolerance Ist de 0 minute devient 15", () => {
    const sd = normSd({ mitarbeiter: [], istToleranz: 0, urlaubTage: 0 });
    expect(sd.istToleranz).toBe(15);   // 0 voulu, 15 applique
    expect(sd.urlaubTage).toBe(25);    // 0 voulu, 25 applique
  });

  // ----------------------------------------------------------
  //  A#46 — « tt avec deux groupes de parentheses ». src/i18n.js#tt
  //  coupe sur la PREMIERE parenthese (`.*?`, paresseux) : la cle
  //  complete « Datei (optional) », qui EXISTE au dictionnaire, n'est
  //  jamais essayee. La regex est celle de 0b556f1, mot pour mot.
  // ----------------------------------------------------------
  it("A#46 — tt coupe sur la premiere parenthese et manque la cle complete", async () => {
    // 16.10.2026 — L02 a mesure que ce test, dans sa forme d'avant, ne pouvait
    // PAS detecter sa propre reparation : il recopiait la regex en litteral au
    // lieu d'appeler `tt`. Un vert qui ne mesure rien est pire qu'un rouge. On
    // APPELLE donc `tt` : c'est lui qui rougira quand il preferera la clef la
    // plus longue.
    const i18n = await import("../../../i18n.js");
    const auto = (await import("../../../i18n.auto.js")).default;
    i18n.uebersetzungenEinmischen(auto);
    i18n.setActiveLang("fr");
    const d = auto.fr;
    expect(d["Datei (optional)"]).toBeTruthy();         // la bonne clef est au dictionnaire
    expect(d["Datei (optional) (2)"]).toBeUndefined();  // la longue, non — d'ou le repli
    const rendu = i18n.tt("Datei (optional) (2)");
    expect(rendu).toBe(d["Datei"] + " (optional) (2)");          // « Datei » traduit, « (optional) » laisse en allemand
    expect(rendu).not.toBe(d["Datei (optional)"] + " (2)");      // alors que la clef complete existait
    i18n.setActiveLang("de");                                    // on rend la langue comme on l'a trouvee
  });

  // ----------------------------------------------------------
  //  A#51 — « Facture payee importee avec un encaisse de 0 ».
  //  lib/excel.js#parseRegister : `eingNetto = brutto>0 ? eingB*netto/brutto
  //  : (status.startsWith("bez")?netto:0)`. Des que `brutto>0`, le repli
  //  sur le statut n'est jamais atteint : une facture marquee `bezahlt`
  //  mais dont la colonne « Eingegangenes Brutto » est VIDE entre a 0.
  // ----------------------------------------------------------
  it("A#51 — une facture `bezahlt` sans brut encaisse entre a 0", () => {
    const [r] = parseRegister(mappe([["2026", [
      ["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, "", 0, "bezahlt", "2026-03-10"],
    ]]]));
    expect(r.status).toBe("bezahlt");   // le fichier la dit payee
    expect(r.netto).toBe(1000);         // le net est bien lu
    expect(r.eingNetto).toBe(0);        // et l'encaisse vaut zero
  });

  // ----------------------------------------------------------
  //  A.2 (L536-540) — deux defauts dans la meme lecture, et ils sont
  //  independants : `+"1.234,56"` est NaN -> 0 (aucun parsing allemand),
  //  et `seen` est indexe par le seul numero, GLOBAL a toutes les
  //  feuilles. Un test chacun.
  // ----------------------------------------------------------
  it("A.2/L536-540-① — un montant ecrit en allemand devient 0", () => {
    const [r] = parseRegister(mappe([["2026", [
      ["R-2", "A6", "BAU-TEST", "Kunde A", "1.234,56", 1469, 1469, 0, "bezahlt", "2026-03-11"],
    ]]]));
    expect(r.netto).toBe(0);            // 1 234,56 € lus comme rien
    expect(r.brutto).toBe(1469);        // le voisin numerique, lui, passe
  });

  it("A.2/L536-540-② — un numero reutilise sur une autre feuille est jete", () => {
    const zeilen = parseRegister(mappe([
      ["2026", [["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, 1190, 0, "bezahlt", "2026-03-10"]]],
      ["2027", [["R-1", "A9", "BAU-AUTRE", "Kunde B", 500, 595, 595, 0, "bezahlt", "2027-04-01"]]],
    ]));
    expect(zeilen.length).toBe(1);                    // deux factures lues, une gardee
    expect(zeilen[0].blatt).toBe("2026");             // celle de 2027 a disparu en silence
    expect(zeilen.map((z) => z.blatt)).not.toContain("2027");
  });

  // ----------------------------------------------------------
  //  A.2 (L249) — « normTel('+49 (0)151…') -> '490151…' ».
  //  lib/format.js : apres `replace(/[^0-9]/g,"")`, « +49 (0)151 » est
  //  « 490151 » — qui ne commence ni par `00` ni par `0`. Aucune des deux
  //  branches ne s'applique : le 0 de transit reste au milieu du numero.
  // ----------------------------------------------------------
  it("A.2/L249 — le 0 de transit d'un numero ecrit « +49 (0)151 » reste", () => {
    expect(normTel("+49 (0)151 2345678")).toBe("4901512345678");  // un 0 de trop
    expect(normTel("0151 2345678")).toBe("491512345678");         // les deux formes
    expect(normTel("+49 151 2345678")).toBe("491512345678");      // normales, elles, tiennent
  });

  // ----------------------------------------------------------
  //  A#37 — « Profil de l'utilisateur precedent pendant un changement de
  //  session ». lib/profil-laden.js#zustandBeiNeuerSitzung CONSERVE
  //  l'etat `ok` a l'arrivee d'une session, sans regarder si c'est le
  //  MEME compte ; et l'effet de AuthGate ne pose aucun
  //  `setProfile(undefined)` avant le fetch.
  //  (Nuance portee au rapport : le maintien est un CHOIX documente pour
  //   le renouvellement de jeton. Le remede distingue « meme user.id »
  //   de « autre user.id » — il ne remet pas simplement `undefined`.)
  // ----------------------------------------------------------
  it("A#37 — l'etat `ok` traverse l'arrivee d'une session, meme d'un autre compte", () => {
    expect(zustandBeiNeuerSitzung("ok")).toBe("ok");       // rien ne distingue les deux cas
    expect(zustandBeiNeuerSitzung("fehler")).toBe("laedt");
    // et l'effet qui lit le profil n'efface pas celui d'avant : il n'a ni
    // `setProfile(undefined)` en tete, ni la moindre comparaison d'id.
    const effet = tranche(GATE, "  useEffect(() => {\n    if (!session) return;", "}, [session, versuch]);");
    expect(effet).toContain('supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv")');
    expect(effet).not.toContain("setProfile(undefined)");
    expect(effet).not.toMatch(/profile\s*&&\s*profile\.id|profileRef/);
  });
});

// ============================================================
//  II. Defauts prouves par le TEXTE de la ligne accusee — un composant
//      React de `legacy/App.jsx` (22 050 lignes, ni DOM ni Supabase ici)
//      ou la fonction Deno `admin-accounts`. Un defaut par test : le lot
//      qui repare fait rougir SON test, et seulement le sien.
// ============================================================
describe("L16 · partie A — VIVANTS prouves par la ligne accusee (admin-accounts)", () => {
  // #2 — `aktiv` n'est ni selectionne ni exige pour etre admin : un compte
  // desactive garde ses droits d'administration.
  it("A#2 — la garde admin ne lit pas `aktiv`", () => {
    expect(ADMIN).toContain('.select("role,drole,droles")');
    expect(ADMIN).not.toMatch(/prof\?\.aktiv\s*!==\s*false/);
  });

  // #22 — la liste des comptes s'arrete a 200, sans pagination.
  it("A#22 — listUsers s'arrete a la premiere page de 200", () => {
    expect(ADMIN).toContain("listUsers({ page: 1, perPage: 200 })");
  });

  // #23 — la suppression ignore ses deux erreurs et repond `ok` quand meme.
  it("A#23 — delete ne regarde aucune erreur et repond toujours ok", () => {
    expect(ADMIN).toContain('await admin.from("profiles").delete().eq("id", userId);\n      await admin.auth.admin.deleteUser(userId);\n      return json({ ok: true });');
  });

  // #24 — setRole impose `role:"disposition"` sans verifier le role actuel :
  // un master y perd le sien.
  it("A#24 — setRole ecrase le role sans regarder celui d'avant", () => {
    // 16.10.2026 — MON ANCRE ETAIT FAUSSE, et c'est ma mesure sur
    // `origin/bugs947/integration` qui l'a montre : la ligne `.update(…)`
    // SURVIT a la reparation (changer le `drole` d'un acces Dispo reste
    // permis), donc la citer seule donnait un vert eternel. Ce qui manque,
    // c'est la LECTURE du role actuel avant l'ecriture : on cite son absence.
    const setRole = tranche(ADMIN, 'if (action === "setRole")', 'if (action === "setDroles")');
    expect(setRole).toContain('.update({ role: "disposition", drole, droles: [drole] })');
    expect(setRole).not.toMatch(/\.select\("role/);     // le role ACTUEL n'est jamais lu
    expect(setRole).not.toMatch(/kein_dispo|role !== "disposition"/);
  });

  // #39 — setRole se protege de soi-meme ; setActive et delete, non.
  it("A#39 — setActive et delete n'ont pas la garde de soi-meme que setRole a", () => {
    expect(tranche(ADMIN, 'if (action === "setRole")', 'if (action === "setDroles")')).toContain("userId === u.user.id");
    expect(tranche(ADMIN, 'if (action === "setActive")', 'if (action === "delete")')).not.toContain("u.user.id");
    expect(tranche(ADMIN, 'if (action === "delete")')).not.toContain("u.user.id");
  });

  // A.2/invite — l'utilisateur Auth naît AVANT le profil, et rien ne le
  // retire si l'upsert echoue : un compte sans profil, invisible a l'ecran.
  it("A.2/invite — un upsert de profil en echec laisse un compte Auth orphelin", () => {
    expect(ADMIN).toContain("if (pErr) return json({ error: pErr.message }, 400);");
    expect(ADMIN).not.toMatch(/pErr[\s\S]{0,200}deleteUser/);
  });
});

describe("L16 · partie A — VIVANTS prouves par la ligne accusee (legacy/App.jsx)", () => {
  // #17 — les deux champs Ist restent NON CONTROLES, `v`/`b2` locaux au
  // rendu : tout re-rendu avant « speichern » remonte l'ancienne heure.
  it("A#17 — les champs Ist sont non controles et leurs variables locales au rendu", () => {
    expect(APP).toContain('{istOpen[e.id]&&(()=>{let v=(rec&&rec.von)||e.von||"";let b2=(rec&&rec.bis)||e.bis||"";');
    expect(APP).toContain('defaultValue={v} placeholder={tt("von")} onChange={ev=>{v=ev.target.value;}}');
  });

  // #21 — `calc` sort sur `busy.current` sans compteur de generation ;
  // l'effet de changement de semaine vide `akm` et rappelle `calc`.
  it("A#21 — le calcul des km n'a aucun compteur de generation", () => {
    expect(APP).toContain("if(busy.current||!autos.length)return;busy.current=true;setRun(true);");
    expect(APP).toContain("useEffect(()=>{setMan({});setManStart({});setAkm({});setFail(0);");
  });

  // #30 — `monthH` ne retient que les Einsatze du mois du LUNDI, et cette
  // carte unique sert ensuite a tous les jours de la semaine.
  it("A#30 — les heures du mois sont filtrees sur le mois du lundi", () => {
    expect(APP).toContain("monthKey(dd)===monthKey(revDate(week.monday)||dd)");
    expect(APP).toContain("monatsMinuten:monthH");
  });

  // #33 — le rapport s'intitule MONATSBERICHT et compare des MOIS, quel que
  // soit le mode choisi ; rien dans le useMemo ne lit `mode`.
  it("A#33 — le rapport de periode garde un titre et des comparaisons mensuels", () => {
    expect(APP).toContain("JOSAN-BAHNBETRIEB · MONATSBERICHT ${monthLabel(selM).toUpperCase()}");
    expect(APP).toContain("const prev=i>0?proMonat[mks[i-1]]:null;");
  });

  // #34 — « Vorwoche » est la semaine precedente de la LISTE, pas celle du
  // lundi situe sept jours avant.
  it("A#34 — la Vorwoche du rapport est l'entree precedente de la liste", () => {
    expect(APP).toContain("const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;");
  });

  // #35 — l'historique LN est trie TEXTUELLEMENT sur des tags
  // « JJ.MM-JJ.MM.AA » : `23.02-01.03.26` passe avant `02.03-08.03.26`.
  it("A#35 — l'historique LN est trie sur le texte du tag de semaine", () => {
    expect(APP).toContain("verlauf.sort((a,b)=>b.tag.localeCompare(a.tag))");
    // et le tri est bien faux : la demonstration, sur les tags de la maison
    const tags = ["02.03-08.03.26", "23.02-01.03.26"];
    expect([...tags].sort((a, b) => b.localeCompare(a))).toEqual(["23.02-01.03.26", "02.03-08.03.26"]);
  });

  // #41 — Verbrauch / Preis ne peuvent pas se vider : quatre sites, deux
  // occurrences de chaque forme.
  it("A#41 — les champs Verbrauch et Preis remplacent toujours le vide par un defaut", () => {
    expect(APP.match(/verbrauch:\+e\.target\.value\|\|8/g).length).toBe(2);
    expect(APP.match(/preis:\+e\.target\.value\|\|2/g).length).toBe(2);
  });

  // #43 — `created` est assigne DANS l'updater React, qui ne tourne pas au
  // moment du `return` : l'appelant affiche « Woche existiert schon » a tort.
  it("A#43 — addWeek lit un drapeau que l'updater React n'a pas encore pose", () => {
    expect(APP).toContain("let created=false;\n    setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;\n      created=true;");
    expect(APP).toContain('return created?"ok":"existiert";');
  });

  // #45 — le bouton Reset compare l'e-mail du MITARBEITER alors que
  // `resetPw` pose celle du COMPTE ; le bouton Loschen voisin est juste.
  it("A#45 — le bouton Reset se desactive sur la mauvaise e-mail", () => {
    expect(APP).toContain("disabled={busyK===m.email} onClick={()=>resetPw(a)}");
    expect(APP).toContain("disabled={busyK===a.email} onClick={()=>deleteAcc(a)}");
  });

  // #47 — le fichier « app » destine aux employes emporte les salaires et
  // les PIN : seul `dispoPin` est masque.
  it("A#47 — le seed exporte pour les employes ne masque que dispoPin", () => {
    // 16.10.2026 — meme correction d'ancre qu'au A#24, meme mesure : une
    // reparation passe par une fonction de filtrage APPELEE ici
    // (`seedStammdaten(…)` sur integration), et mes `not.toContain("loehne")`
    // seraient restes verts puisque le filtre vit ailleurs dans le fichier.
    // On cite donc ce qui doit DISPARAITRE : la fiche passee telle quelle.
    const seed = tranche(APP, "function exportSeedApp(data,hinweise,toast){", "// ---------- Icons ----------");
    expect(seed).toContain("stammdaten:{...data.stammdaten,");   // la fiche entiere, brute
    expect(seed).toContain('dispoPin:"x"+Math.random().toString(36).slice(2,10)');
    expect(seed).toContain("window.__SEED__=");
    // et aucun filtre n'est appele avant la serialisation
    expect(seed).not.toMatch(/seedStammdaten|ohneGeheim|\bscrub|\bomit\b/i);
  });

  // #53 — la facture entiere entre dans chaque semaine qui porte son A-Nr,
  // sans prorata aux heures.
  it("A#53 — le bandeau Geld compte la facture entiere dans chaque semaine", () => {
    expect(APP).toContain("const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);");
  });

  // #54 — le Soll du Stundenkonto ignore absences, maladie et date d'entree.
  it("A#54 — le Soll du Stundenkonto est le nombre de semaines de la liste", () => {
    expect(APP).toContain("const soll=data.weeks.length*ziel*60;const saldo=qNet-soll;");
  });

  // #56 — la cle des corrections de km est `i+"_"+nom` : un index
  // POSITIONNEL. Un service ajoute ou retire deplace la correction.
  it("A#56 — les corrections de km sont indexees par la position du service", () => {
    expect(APP).toContain('for(let i=0;i<autos.length;i++){const e=autos[i];const k=i+"_"+e.name;');
    expect(APP).toContain('z.einsatz?effKm(i+"_"+z.einsatz.name):null');
  });
});

describe("L16 · partie B — un constat transversal prouve par la ligne accusee", () => {
  // X9 — le flag demo survit a la deconnexion : `signOut` nettoie le profil,
  // le monde, la mappe et TOUTES les cles `josan_drole*` — jamais
  // `josan_demo`. Le MA suivant dans le meme onglet arrive donc en demo.
  it("X9 — signOut nettoie josan_drole* mais jamais josan_demo", () => {
    const sortie = tranche(GATE, "const signOut = async () => {", "const forgot = async () => {");
    expect(sortie).toContain("profilVergessen();");
    expect(sortie).toContain('if (k && k.indexOf("josan_drole") === 0) sessionStorage.removeItem(k);');
    expect(sortie).not.toContain("josan_demo");
    expect(sortie).not.toContain("DEMO_KEY");
    // et personne d'autre ne l'efface au depart : seul `setDemoMode` y touche
    expect(APP).toContain('const setDemoMode=(on)=>{try{if(on)sessionStorage.setItem("josan_demo","1");else sessionStorage.removeItem("josan_demo");}catch{}location.reload();};');
  });
});

// ============================================================
//  III. Deux reparations, prouvees pour ne pas etre refaites. Ces deux
//       tests doivent rester VERTS : s'ils rougissent, une correction
//       deja faite a ete defaite.
// ============================================================
describe("L16 · partie A — deux reparations, prouvees pour ne pas etre refaites", () => {
  // A.2 (LL238-240) : von==bis rendait 24 h moins la pause.
  it("A.2/LL238-240 — netMinutes : von == bis rend 0, plus un service de 24 h", () => {
    expect(netMinutes("07:00", "07:00")).toBe(0);
    expect(netMinutes("22:00", "06:00")).toBeGreaterThan(0);   // la nuit, elle, tient
  });

  // A#1 : le re-import Excel ne reconstruit plus la fiche depuis le fichier.
  it("A#1 — la fusion d'import garde la fiche de la maison et ses clefs", async () => {
    const { stammdatenZusammenfuehren } = await import("../../../lib/excel.js");
    const alt = { mitarbeiter: [{ id: "m1", name: "Anna Muller", pin: "1234",
      email: "anna@josan.de", setupOk: true, vertrag: "Vollzeit" }],
      istToleranz: 5, urlaubTage: 24, pausenregel: [{ ab: 6, min: 30 }], loehne: { m1: { std: 18 } } };
    const neu = { mitarbeiter: [{ id: "m1", name: "Anna Muller", tel: "4915112345" }] };
    const r = stammdatenZusammenfuehren(alt, neu, { dateiName: "KW37.xlsx", wochen: 2 });
    const m = r.mitarbeiter.find((x) => x.id === "m1");
    expect(m.email).toBe("anna@josan.de");   // l'ecran avait pose ceci, le fichier l'ignore
    expect(m.setupOk).toBe(true);
    expect(m.vertrag).toBe("Vollzeit");
    expect(m.pin).toBe("1234");
    expect(m.tel).toBe("4915112345");        // et la cellule non vide du fichier entre
    expect(r.istToleranz).toBe(5);           // les reglages de la maison restent
    expect(r.urlaubTage).toBe(24);
    expect(r.loehne).toEqual({ m1: { std: 18 } });
  });
});
