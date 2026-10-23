// ============================================================
//  L16 — BUGS-947. CE FICHIER A ETE RETOURNE LE 16.10.2026.
//
//  Il a d'abord servi a PROUVER que des defauts trouves sur l'ancienne
//  branche `main` (commit 0b556f1, gelee au 15.07.2026) vivaient encore
//  dans `v2-socle`. Sur `bugs947/base`, ses 36 gardes etaient vertes
//  PARCE QUE le defaut etait la.
//
//  Mesure du 16.10 sur l'arbre qui porte les seize lots : 32 de ces 36
//  gardes y rougissaient — c'est-a-dire que 32 defauts etaient repares.
//  Chacun a ete verifie en lisant le code qui REMPLACE la ligne accusee,
//  pas en lisant le rouge (table complete : section E.6 de
//  docs/AUTOPILOT/BUGS-947/RAPPORT-L16.md).
//
//  Seconde mesure, sur la tete FONDUE des seize (`0f91709b6`, qui porte
//  l'arbre d'integration) : deux de plus ont rougi, les DEUX QUI ETAIENT
//  ANNONCEES, et aucune troisieme. `A.2/L536-540-②` a rougi parce que le
//  `seen` de `parseRegister` porte enfin le nom de la feuille ; `A#5-③`
//  parce que le `dupB` de `legacy/App.jsx` lit desormais `state:hinweise`
//  et passe l'index de semaine. Les deux sont retournees a leur tour.
//  Soit 34 defauts repares sur 36, et UN SEUL qui survit a la fusion :
//  `A#5-①`, la clef positionnelle `${wi}_${bi}` (section E.11 du rapport).
//
//  Les 34 sont donc retournes ici : ils n'accusent plus, ils GARDENT la
//  reparation. Leur sens a change de signe, pas leur objet.
//
//    · un rouge dans la partie I ou II veut dire QU'UNE REPARATION A ETE
//      DEFAITE — ce n'est plus une bonne nouvelle, c'est une regression ;
//    · la partie III garde le SEUL defaut qui vit encore dans cet arbre,
//      avec les deux volets repares qui le cernent : lui rougira quand son
//      lot le reparera, et ce sera voulu ;
//    · la partie IV garde trois CONTRATS voulus, qui doivent rester verts.
//
//  Un defaut = un test, sans exception : quinze lots corrigent en
//  parallele, et un test partage masquerait l'etat des autres.
//
//  Aucun fichier de `src/` hors de ce dossier n'est touche.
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
import { istHM } from "../../../lib/bugs947/zeit.js";
import { DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER,
  DUPLIKATION_HINWEIS_SPEICHER,
  nachDuplikationReindexieren } from "../../../lib/baustelleCascade.js";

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
//  Un bloc de plan minimal, dans la forme que `weekEinsaetze` attend.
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
//  I. REPARATIONS prouvees en jouant le code de la maison.
//     Un rouge ici = une reparation defaite.
// ============================================================
describe("L16 · I — reparations gardees, prouvees en jouant le code", () => {
  // A#16 (etait : `!parseHM(von)` refusait 00:00, car parseHM("00:00") vaut 0).
  // Repare par un predicat de FORMAT, `istHM` (lib/bugs947/zeit.js).
  it("A#16 — minuit est accepte : la garde de saveIst juge le FORMAT, pas la valeur", () => {
    expect(parseHM("00:00")).toBe(0);              // la valeur piege est toujours la
    expect(istHM("00:00")).toBe(true);             // et le predicat ne s'y laisse plus prendre
    expect(istHM("25:99")).toBe(false);
    expect(istHM("08:00xyz")).toBe(false);
    expect(APP).toContain("if(!istHM(von)||!istHM(bis))return toast(tt(\"Zeiten im Format HH:MM\"),\"warn\");");
    expect(APP).not.toContain("if(!parseHM(von)||!parseHM(bis))");
  });

  // A#50 (etait : `statusWirkung` comparait la casse exacte, donc un
  // « storniert » en minuscules etait paye).
  it("A#50 — « storniert » en minuscules ne compte plus, n'est plus paye, ne brule plus de carburant", () => {
    for (const s of ["Storniert", "storniert", "STORNIERT", " sToRnIeRt "]) {
      const w = statusWirkung(s);
      expect(w.zaehlt, s).toBe(false);
      expect(w.lohn, s).toBe(false);
      expect(w.fuel, s).toBe(false);
    }
  });

  // A#42 (etait : seule l'annee de FIN s'affichait sur une periode a cheval).
  it("A#42 — une periode a cheval sur le Nouvel An porte ses DEUX annees", () => {
    const l = quartalLabel({ weeks: [
      { tag: "21.12-27.12.26", monday: new Date(2026, 11, 21).toISOString() },
      { tag: "04.01-10.01.27", monday: new Date(2027, 0, 4).toISOString() },
    ] });
    expect(l).toBe("Dez 2026–Jan 2027");
  });

  // A#29 (etait : `arbzgMap` ne comparait que des paires consecutives, donc un
  // poste court intercale masquait la nuit precedente).
  it("A#29 — un poste court intercale ne masque plus le repos manquant", () => {
    const w = woche("KW20", new Date(2026, 4, 11).toISOString(), [
      block({ titel: "BAU-A", schichten: [{ d: 0, uhrzeit: "06:00-22:00", name: "Anna Muller" }] }),
      block({ titel: "BAU-B", schichten: [{ d: 0, uhrzeit: "08:00-10:00", name: "Anna Muller" }] }),
      block({ titel: "BAU-C", schichten: [{ d: 0, uhrzeit: "23:00-02:00", name: "Anna Muller" }] }),
    ]);
    const alertes = Object.values(arbzgMap(w)).flat();
    expect(alertes).toContain(">10h");
    expect(alertes).toContain("<11h Ruhe");        // une heure de repos : vu, maintenant
  });

  // A.2/LL635-643 (etait : `gap>=0` ecartait les chevauchements en silence).
  it("A.2/LL635-643 — un double engagement est signale, et nomme comme chevauchement", () => {
    // PIEGE DE FIXTURE, signale par L04 le 16.10. Sa forme exacte compte, donc
    // elle est LUE et non supposee : `namensSchluessel` (format.js:103) est
    // `clean(x).toLowerCase()` — il normalise la casse et les espaces, il NE
    // normalise PAS l'umlaut. « Anna Müller » et « anna muller » feraient donc
    // deux groupes, aucune paire adjacente, aucune violation vue : ce test
    // passerait au vert en mesurant l'INVERSE de ce qu'il affirme.
    //
    // D'ou les deux orthographes ci-dessous : elles diffèrent par la SEULE
    // chose que la clef normalise (la casse), toutes deux en ASCII. Si elles
    // formaient deux groupes, `v.length` tomberait a 0 et le test rougirait —
    // le piege reste donc garde, et la difference achète DEUX mesures de plus.
    const TOT = "anna muller";          // le poste le plus TOT, ecrit en bas de casse
    const TARD = "Anna Muller";         // le poste le plus TARD, ecrit en capitales
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: TARD }] }, weeks: [
      woche("KW20", new Date(2026, 4, 11).toISOString(), [
        block({ titel: "BAU-A", schichten: [{ d: 1, uhrzeit: "06:00-14:00", name: TOT }] }),
        block({ titel: "BAU-B", schichten: [{ d: 1, uhrzeit: "10:00-18:00", name: TARD }] }),
      ]),
    ] };
    const v = ruheVerstoesse(data);
    expect(v.length).toBe(1);                      // n°321 : deux orthographes, UN seul groupe
    // n°345 : ce qui sort porte le nom D'ORIGINE de l'Einsatz, jamais la clef
    // abaissee — et c'est le poste le plus TARD qui le porte. Avec deux
    // orthographes, l'assertion distingue enfin les deux postes : avant, les
    // deux portaient le meme nom et le commentaire affirmait une mesure que le
    // code ne faisait pas (remarque de L04, juste).
    expect(v[0].name).toBe(TARD);
    expect(v[0].name).not.toBe(TOT);
    // Et la meme scene avec les orthographes ECHANGEES : le nom suit alors
    // l'autre. C'est ce qui prouve qu'il suit la CHRONOLOGIE et non l'ordre de
    // declaration des Kasten — sans ce second passage, les deux coincidaient
    // et l'assertion ci-dessus ne departageait rien.
    const echange = ruheVerstoesse({ stammdaten: { mitarbeiter: [{ id: "m1", name: TARD }] }, weeks: [
      woche("KW20", new Date(2026, 4, 11).toISOString(), [
        block({ titel: "BAU-A", schichten: [{ d: 1, uhrzeit: "06:00-14:00", name: TARD }] }),
        block({ titel: "BAU-B", schichten: [{ d: 1, uhrzeit: "10:00-18:00", name: TOT }] }),
      ]),
    ] });
    expect(echange.length).toBe(1);
    expect(echange[0].name).toBe(TOT);
    // et ce n'est pas un repos court mal calcule : c'est un CHEVAUCHEMENT
    expect(v[0].ueberschneidung).toBe(true);
    expect(v[0].gap).toBeLessThan(0);
    expect(lies("../../../lib/woche.js")).not.toContain("if(gap>=0&&gap<11");
  });

  // A.2/LL657-659 (etait : un lundi illisible fabriquait une Schicht en 1970).
  it("A.2/LL657-659 — un lundi illisible ne produit plus de Schicht", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna Muller" }] }, weeks: [
      woche("KW??", "pas-une-date", [
        block({ titel: "BAU-A", schichten: [{ d: 0, uhrzeit: "07:00-15:00", name: "Anna Muller" }] }),
      ]),
    ] };
    expect(nextShifts(data, "Anna Muller", new Date(0))).toEqual([]);
  });

  // A.2/L192-193 (etait : `||` remplacait un 0 voulu). La decision demandee
  // par l'annexe a ete prise : le 0 est respecte.
  it("A.2/L192-193 — une tolerance Ist de 0 minute et 0 jour de conge sont respectees", () => {
    const sd = normSd({ mitarbeiter: [], istToleranz: 0, urlaubTage: 0 });
    expect(sd.istToleranz).toBe(0);
    expect(sd.urlaubTage).toBe(0);
    // et le defaut par defaut, lui, reste celui de la maison
    const vide = normSd({ mitarbeiter: [] });
    expect(vide.istToleranz).toBe(15);
    expect(vide.urlaubTage).toBe(25);
  });

  // A#46 (etait : `tt` coupait sur la PREMIERE parenthese et manquait la clef
  // complete, qui existait au dictionnaire).
  it("A#46 — tt prefere la clef COMPLETE a son repli sur la premiere parenthese", async () => {
    const i18n = await import("../../../i18n.js");
    const auto = (await import("../../../i18n.auto.js")).default;
    i18n.uebersetzungenEinmischen(auto);
    i18n.setActiveLang("fr");
    const d = auto.fr;
    expect(d["Datei (optional)"]).toBeTruthy();
    expect(d["Datei (optional) (2)"]).toBeUndefined();
    const rendu = i18n.tt("Datei (optional) (2)");
    expect(rendu).toBe(d["Datei (optional)"] + " (2)");      // la clef complete a parle
    expect(rendu).not.toBe(d["Datei"] + " (optional) (2)");  // plus le repli mot-a-mot
    i18n.setActiveLang("de");
  });

  // A#51 (etait : `brutto>0` passait avant tout, donc une facture payee sans
  // brut encaisse rendait 0). Desormais le STATUT tranche quand eingB vaut 0.
  it("A#51 — une facture `bezahlt` sans brut encaisse entre pour son net", () => {
    const [r] = parseRegister(mappe([["2026", [
      ["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, "", 0, "bezahlt", "2026-03-10"],
    ]]]));
    expect(r.status).toBe("bezahlt");
    expect(r.netto).toBe(1000);
    expect(r.eingNetto).toBe(1000);
  });

  // A.2/L536-540-① (etait : `+"1.234,56"` vaut NaN, donc 0).
  it("A.2/L536-540-① — un montant ecrit en allemand est lu", () => {
    const [r] = parseRegister(mappe([["2026", [
      ["R-2", "A6", "BAU-TEST", "Kunde A", "1.234,56", 1469, 1469, 0, "bezahlt", "2026-03-11"],
    ]]]));
    expect(r.netto).toBe(1234.56);
    expect(r.brutto).toBe(1469);
  });

  // A.2/L536-540-② — RETOURNE le 16.10 sur la tete fondue. Etait : `seen`
  // etait GLOBAL AUX FEUILLES, et un numero de facture reutilise sur une
  // AUTRE feuille etait jete en silence — une facture simplement absente du
  // registre lu, sans erreur ni total faux. Un registre se tient une feuille
  // par exercice et la numerotation RECOMMENCE a chaque annee. La clef de
  // `seen` porte desormais le nom de la feuille devant (`sn+"\u0000"+nr`).
  // Le dedoublonnage INTRA-feuille, lui, servait et sert encore : les deux
  // moities sont donc mesurees ensemble, car reparer l'une en cassant
  // l'autre serait passe inapercu.
  it("A.2/L536-540-② — le meme numero sur deux feuilles entre deux fois, double dans UNE feuille une seule", () => {
    const deux = parseRegister(mappe([
      ["2026", [["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, 1190, 0, "bezahlt", "2026-03-10"]]],
      ["2027", [["R-1", "A9", "BAU-AUTRE", "Kunde B", 500, 595, 595, 0, "bezahlt", "2027-04-01"]]],
    ]));
    expect(deux.length).toBe(2);
    expect(deux.map((z) => z.blatt)).toEqual(["2026", "2027"]);
    expect(deux.map((z) => z.netto)).toEqual([1000, 500]);
    // et la moitie qui servait deja : deux fois le meme numero DANS une feuille
    const une = parseRegister(mappe([["2026", [
      ["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, 1190, 0, "bezahlt", "2026-03-10"],
      ["R-1", "A5", "BAU-TEST", "Kunde A", 1000, 1190, 1190, 0, "bezahlt", "2026-03-10"],
    ]]]));
    expect(une.length).toBe(1);
  });

  // A.2/L249 (etait : « +49 (0)151 … » rendait « 490151… », un numero qu'aucun
  // reseau ne joint — un lien tel:/WhatsApp mort SANS erreur).
  it("A.2/L249 — le 0 interurbain d'un « +49 (0)151 » est retire", () => {
    expect(normTel("+49 (0)151 2345678")).toBe("491512345678");
    expect(normTel("0151 2345678")).toBe("491512345678");
    expect(normTel("+49 151 2345678")).toBe("491512345678");
    expect(normTel("0049 151 2345678")).toBe("491512345678");
  });

  // A#37 (etait : l'app tournait un instant avec le profil du compte
  // precedent). Repare en distinguant le `user.id`, PAS en remettant
  // `undefined` a chaque evenement — le renouvellement de jeton passe par la.
  it("A#37 — un AUTRE compte perd le profil d'avant, le MEME le garde", () => {
    expect(zustandBeiNeuerSitzung("ok")).toBe("ok");        // contrat voulu, inchange
    expect(zustandBeiNeuerSitzung("fehler")).toBe("laedt");
    const effet = tranche(GATE, "  useEffect(() => {\n    if (!session) return;", "}, [session, versuch]);");
    expect(effet).toContain("const werJetzt = (session.user && session.user.id) || null;");
    expect(effet).toContain("if (profilFuer.current && werJetzt && profilFuer.current !== werJetzt) {");
    expect(effet).toContain("setProfile(undefined); setZustand(\"laedt\");");
    expect(effet).toContain("profilFuer.current = werJetzt;");
  });
});

// ============================================================
//  II. REPARATIONS prouvees par la ligne neuve, la ou rien ne se monte
//      ici — un composant React de `legacy/App.jsx` (22 050 lignes, ni
//      DOM ni Supabase) ou la fonction Deno `admin-accounts`.
// ============================================================
describe("L16 · II — reparations gardees dans admin-accounts", () => {
  it("A#2 — la garde admin exige un compte ACTIF", () => {
    expect(ADMIN).toContain('.select("role,drole,droles,aktiv")');
    expect(ADMIN).toContain("const ichBinAktiv = prof?.aktiv !== false;");
    expect(ADMIN).toContain('if (!ichBinAktiv) return json({ error: "Dieses Konto ist deaktiviert." }, 403);');
  });

  it("A#22 — la liste des comptes tourne les pages", () => {
    expect(ADMIN).toContain("async function alleAuthKonten(");
    expect(ADMIN).toContain("perPage: AUTH_SEITE");
    expect(ADMIN).not.toContain("listUsers({ page: 1, perPage: 200 })");
  });

  it("A#23 — la suppression rend ses deux erreurs au lieu de repondre ok", () => {
    const loeschen = tranche(ADMIN, 'if (action === "delete")');
    expect(loeschen).toContain("const { error: profilFehler } = await admin.from(\"profiles\").delete().eq(\"id\", userId);");
    expect(loeschen).toContain("if (profilFehler) return json({ error: profilFehler.message }, 400);");
    expect(loeschen).toContain('grund: "auth_rest", profilEntfernt: true');
  });

  it("A#24 — setRole LIT le role actuel et refuse de faire naitre un acces Dispo", () => {
    const setRole = tranche(ADMIN, 'if (action === "setRole")', 'if (action === "setDroles")');
    expect(setRole).toContain('.select("role,mitarbeiter_id").eq("id", userId)');
    expect(setRole).toContain('if (ziel.role !== "disposition")');
    expect(setRole).toContain('grund: "kein_dispo_konto"');
  });

  it("A#39 — setActive ET delete portent la garde de soi-meme", () => {
    for (const [von, bis] of [['if (action === "setActive")', 'if (action === "delete")'],
      ['if (action === "delete")', null]]) {
      expect(tranche(ADMIN, von, bis)).toContain("userId === u.user.id");
    }
  });

  it("A.2/invite — un upsert de profil en echec retire le compte Auth et le DIT", () => {
    expect(ADMIN).toContain("if (pErr) {");
    expect(ADMIN).toContain("const { error: wegFehler } = await admin.auth.admin.deleteUser(inv!.user.id);");
    expect(ADMIN).toMatch(/grund: "konto_ohne_profil"/);
    expect(ADMIN).toMatch(/zurueckgenommen: true/);
  });
});

describe("L16 · II — reparations gardees dans legacy/App.jsx et AuthGate.jsx", () => {
  it("A#17 — les champs Ist retiennent la frappe dans une ref", () => {
    expect(APP).toContain("const tipp=istTipp.current[e.id]||(istTipp.current[e.id]={});");
    expect(APP).toContain("let v=tipp.von!=null?tipp.von:((rec&&rec.von)||e.von||\"\");");
  });

  it("A#21 — le calcul des km porte un compteur de generation", () => {
    expect(APP).toContain("if(lauf!==kmLauf.current)return;");
    expect(APP).toContain("useEffect(()=>{kmLauf.current++;busy.current=false;");
  });

  it("A#30 — une semaine a cheval compte dans ses DEUX mois", () => {
    expect(APP).toContain("wochenMonate(week.monday).includes(monthKey(dd))");
    expect(APP).not.toContain("monthKey(dd)===monthKey(revDate(week.monday)||dd)");
  });

  it("A#33 — le titre du rapport suit le mode choisi", () => {
    expect(APP).toContain('let t=mode==="woche"?`JOSAN-BAHNBETRIEB · WOCHENBERICHT ${String(label).toUpperCase()}\\n\\n`:`JOSAN-BAHNBETRIEB · MONATSBERICHT ${monthLabel(selM).toUpperCase()}\\n\\n`;');
  });

  it("A#34 — la Vorwoche est le lundi sept jours avant, pas l'entree precedente", () => {
    expect(APP).toContain("const mPrev=m?new Date(m.getTime()):null;if(mPrev)mPrev.setDate(mPrev.getDate()-7);");
    expect(APP).toContain("const prev=mPrev?(fuelwk[weekTagFor(mPrev)]||null):null;");
    expect(APP).not.toContain("const prev=i>0?fuelwk[data.weeks[i-1].tag]:null;");
  });

  it("A#35 — l'historique LN est trie par le lundi derriere le tag", () => {
    expect(APP).toContain("verlauf.slice().sort((a,b)=>String(montagVonWeekTag(b.tag)||b.tag).localeCompare(String(montagVonWeekTag(a.tag)||a.tag)))");
    expect(APP).not.toContain("verlauf.sort((a,b)=>b.tag.localeCompare(a.tag))");
  });

  it("A#41 — les champs Verbrauch et Preis peuvent se vider", () => {
    expect(APP.match(/verbrauch:e\.target\.value===""\?"":\+e\.target\.value/g).length).toBe(2);
    expect(APP.match(/preis:e\.target\.value===""\?"":\+e\.target\.value/g).length).toBe(2);
    expect(APP).not.toContain("verbrauch:+e.target.value||8");
    expect(APP).not.toContain("preis:+e.target.value||2");
  });

  it("A#43 — addWeek decide HORS de l'updater React", () => {
    expect(APP).toContain("const created=!((frisch.current.weeks||[]).some(x=>x&&x.tag===w.tag));");
    expect(APP).not.toContain("let created=false;\n    setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;\n      created=true;");
  });

  it("A#45 — le bouton Reset se desactive sur l'e-mail du COMPTE", () => {
    expect(APP).toContain("disabled={busyK===a.email} onClick={()=>resetPw(a)}");
    expect(APP).toContain("disabled={busyK===a.email} onClick={()=>deleteAcc(a)}");
    expect(APP).not.toContain("disabled={busyK===m.email} onClick={()=>resetPw(a)}");
  });

  it("A#47 — le seed « fur Mitarbeiter » passe par une liste BLANCHE", async () => {
    const seed = tranche(APP, "function exportSeedApp(data,hinweise,toast){", "// ---------- Icons ----------");
    expect(seed).toContain("stammdaten:seedStammdaten(data.stammdaten,{dispoPin:");
    expect(seed).not.toContain("stammdaten:{...data.stammdaten,");
    // et la liste blanche ne laisse passer que l'identite du collegue
    // la liste blanche et les deux listes d'interdits, lues dans le module
    const { SEED_MITARBEITER_FELDER, SEED_VERBOTEN, SEED_VERBOTEN_MA,
      seedStammdaten } = await import("../../../lib/bugs947/seedAusgabe.js");
    expect(SEED_MITARBEITER_FELDER).toEqual(["id", "name", "sprache", "setupOk"]);
    expect(SEED_VERBOTEN).toContain("loehne");
    for (const geheim of ["pin", "tel", "notfallName", "notfallTel", "start", "geburtstag"]) {
      expect(SEED_VERBOTEN_MA, geheim).toContain(geheim);
      expect(SEED_MITARBEITER_FELDER, geheim).not.toContain(geheim);
    }
    // et la sortie, mesuree sur une fiche vraie : rien de tout cela n'en sort
    const sortie = seedStammdaten({ loehne: { m1: { std: 18 } }, chefTel: "4915100000",
      mitarbeiter: [{ id: "m1", name: "Anna Muller", sprache: "de", setupOk: true,
        pin: "9173", tel: "4915112345", notfallName: "Max", notfallTel: "4915199999",
        start: "Hauptstr. 1, Berlin", geburtstag: "1990-04-02", email: "anna@josan.de" }] },
      { dispoPin: "xq7wz2ab", rollen: {} });
    const texte = JSON.stringify(sortie);
    for (const geheim of ["9173", "4915112345", "Max", "4915199999", "Hauptstr", "1990-04-02",
      "anna@josan.de", "4915100000", '"std":18']) {
      expect(texte, geheim).not.toContain(geheim);
    }
    expect(sortie.mitarbeiter[0].name).toBe("Anna Muller");   // l'identite, elle, part
  });

  it("A#53 — le bandeau Geld passe par wochenEinnahmen, avec le lundi", () => {
    expect(APP).toContain("const rech=wochenEinnahmen({fin:normFin(fin),rechnreg,anrs,montag:revDate(week.monday)});");
    expect(APP).not.toContain("const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);");
  });

  it("A#54 — le Soll du Stundenkonto ne compte que les semaines servies", () => {
    expect(APP).toContain("const soll=new Set(all.map(e=>e.weekTag).filter(Boolean)).size*ziel*60;const saldo=qNet-soll;");
    expect(APP).not.toContain("const soll=data.weeks.length*ziel*60;");
  });

  it("A#56 — les corrections de km sont indexees par l'identifiant de l'Einsatz", () => {
    expect(APP).toContain('for(let i=0;i<autos.length;i++){const e=autos[i];const k=e.id;');
    expect(APP).toContain("z.einsatz?effKm(z.einsatz.id):null");
    expect(APP).not.toContain('const k=i+"_"+e.name;');
  });

  it("X9 — signOut efface aussi le drapeau de demo", () => {
    const sortie = tranche(GATE, "const signOut = async () => {", "const forgot = async () => {");
    expect(sortie).toContain("sessionStorage.removeItem(DEMO_KEY);");
    expect(sortie).toContain('if (k && k.indexOf("josan_drole") === 0) sessionStorage.removeItem(k);');
    expect(GATE).toContain('import { DEMO_KEY');
  });
});

// ============================================================
//  III. LE DEFAUT QUI VIT ENCORE DANS CET ARBRE, ET LES DEUX VOLETS
//       REPARES QUI LE CERNENT. Le volet ① est vert PARCE QUE le defaut
//       est la : il rougira quand L01 migrera les clefs deja ecrites, et
//       ce sera la bonne nouvelle. Les volets ② et ③ sont retournes.
// ============================================================
describe("L16 · III — le defaut qui vit encore ici, et les deux volets repares", () => {
  // Defaut 5, volet ① — la clef de `state:hinweise` porte l'INDICE de la
  // semaine, et `addWeek` re-trie la liste : une semaine inseree avant
  // decale toutes les notes. Chez L01.
  it("A#5-① — la clef des notes de chantier porte toujours la POSITION de la semaine", () => {
    expect(APP).toContain("const hk=`${wi}_${bi}`;");
    expect(APP).toContain("setWi(Math.min(data.weeks.length-1,wi+1))");
    expect(APP).toContain("const weeks=[...(d?.weeks||[]),w].sort((a,b)=>String(a.monday).localeCompare(String(b.monday)));");
    // la consequence, rejouee : ce que l'ecran lit apres l'insertion
    const parTag = (a, b) => String(a.monday).localeCompare(String(b.monday));
    const apres = [
      { tag: "KW10", monday: "2026-03-02T00:00:00.000Z" },
      { tag: "KW11", monday: "2026-03-09T00:00:00.000Z" },
      { tag: "KW09", monday: "2026-02-23T00:00:00.000Z" },
    ].sort(parTag);
    expect(apres[0].tag).toBe("KW09");   // la note « 0_0 » de KW10 est lue pour KW09
  });

  // Defaut 5, volet ② — RETOURNE : le volet MAGASIN est repare (L04 a pose
  // une TROISIEME famille, parce que `pipeKeyVerschieben` rend intacte une
  // clef sans barre verticale). Ce test garde desormais cette reparation ;
  // c'est le volet appelant, ci-dessous, qui reste accusateur.
  it("A#5-② — la duplication SAIT reindexer state:hinweise (famille et parametre poses)", () => {
    expect(DUPLIKATION_HINWEIS_SPEICHER).toEqual(["state:hinweise"]);
    expect([...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER]).not.toContain("state:hinweise");
    const cascade = lies("../../../lib/baustelleCascade.js");
    expect(cascade).toContain("const wiRoh = plan && plan.wi;");
    expect(cascade).toContain("if (DUPLIKATION_HINWEIS_SPEICHER.includes(name))");
    expect(cascade).toContain('schreibe("state:hinweise", remapHinweise(');   // la suppression, elle, le faisait deja
  });

  // Defaut 5, volet ③ — RETOURNE le 16.10 sur la tete fondue : l'APPELANT
  // est branche. Etait : la famille et le parametre de L04 existaient sans
  // servir — `dupB` ne lisait pas `state:hinweise` et ne passait pas l'index
  // de semaine, si bien qu'apres un « Duplizieren » les notes de chantier des
  // Kasten suivants restaient collees a leur ancien rang.
  //
  // Le bout de chaine se mesure en DEUX temps, parce qu'il traverse une
  // frontiere que ce lot ne peut pas franchir d'un seul test : `dupB` vit
  // dans `legacy/App.jsx` et ne se monte pas ici, donc son branchement se
  // lit dans la source ; la reindexation, elle, se JOUE.
  it("A#5-③ — dupB lit state:hinweise, passe l'index de semaine, et la reindexation suit", () => {
    const bloc = tranche(APP, "une liste recopi", "const paare=");
    // le magasin est dans la liste lue — par son nom ou par la famille
    expect(bloc).toMatch(/"state:hinweise"|DUPLIKATION_HINWEIS_SPEICHER/);
    // et l'index de semaine voyage : sans lui, la famille serait rendue intacte
    expect(bloc).toContain("{weekTag:week.tag,wi,speicher:Object.fromEntries(gelesen)}");
    // l'etat que l'ecran tient en memoire suit l'ecriture, sinon il lirait
    // les anciens rangs jusqu'au prochain chargement
    expect(APP).toContain("if(setHinweise&&neu[\"state:hinweise\"])setHinweise(neu[\"state:hinweise\"]);");
    // la reindexation elle-meme, jouee : Kasten 0 duplique en semaine 3.
    const neu = nachDuplikationReindexieren({
      weekTag: "KW10", wi: 3,
      speicher: { "state:hinweise": { "3_0": "sur le Kasten duplique", "3_1": "sur le suivant", "2_1": "autre semaine" } },
    }, 0);
    expect(neu["state:hinweise"]).toEqual({
      "3_0": "sur le Kasten duplique",   // le rang du Kasten copie ne bouge pas
      "3_2": "sur le suivant",           // le suivant a glisse d'un cran
      "2_1": "autre semaine",            // une AUTRE semaine n'est pas touchee
    });
    // et sans `wi`, la famille est rendue intacte : c'est ce qui rendait le
    // parametre indispensable, et non decoratif
    const sans = nachDuplikationReindexieren({
      weekTag: "KW10",
      speicher: { "state:hinweise": { "3_1": "sur le suivant" } },
    }, 0);
    expect(sans["state:hinweise"]).toEqual({ "3_1": "sur le suivant" });
  });
});

// ============================================================
//  IV. TROIS CONTRATS VOULUS. Ils doivent rester VERTS : un rouge ici
//      veut dire qu'une doctrine a ete changee sans decision.
// ============================================================
describe("L16 · IV — les contrats que ce lot garde", () => {
  // A#44 — un jour nu rend minuit UTC. Ce n'est PAS un oubli : l'etalon
  // `wortlaut-541-k12-der-nackte-tag-liest-sich-in-berlin` ⑧ epingle la
  // valeur litterale, et la fenetre de bureau a tranche le 16.10 de NE PAS
  // defaire cet etalon (l'audit des 104 sites d'appel est un chantier
  // post-train). Le remede est au site d'appel : `berlinTag`,
  // `berlinTageDiff`, `isoJahr`, `isoWeek`.
  it("A#44 — un jour nu reste l'instant stable que l'etalon exige", () => {
    expect(revDate("2026-10-12").toISOString()).toBe("2026-10-12T00:00:00.000Z");
    expect(revDate("2026-03-30").getTime()).toBe(Date.UTC(2026, 2, 30));
    expect(revDate("pas un jour")).toBeNull();
  });

  // A.2/LL238-240 — `von == bis` rendait 24 h moins la pause.
  it("A.2/LL238-240 — netMinutes : von == bis rend 0, et la nuit reste positive", () => {
    expect(netMinutes("07:00", "07:00")).toBe(0);
    expect(netMinutes("22:00", "06:00")).toBeGreaterThan(0);
  });

  // A#1 — le re-import Excel ne reconstruit plus la fiche depuis le fichier.
  it("A#1 — la fusion d'import garde la fiche de la maison et ses clefs", async () => {
    const { stammdatenZusammenfuehren } = await import("../../../lib/excel.js");
    const alt = { mitarbeiter: [{ id: "m1", name: "Anna Muller", pin: "1234",
      email: "anna@josan.de", setupOk: true, vertrag: "Vollzeit" }],
      istToleranz: 5, urlaubTage: 24, pausenregel: [{ ab: 6, min: 30 }], loehne: { m1: { std: 18 } } };
    const neu = { mitarbeiter: [{ id: "m1", name: "Anna Muller", tel: "4915112345" }] };
    const r = stammdatenZusammenfuehren(alt, neu, { dateiName: "KW37.xlsx", wochen: 2 });
    const m = r.mitarbeiter.find((x) => x.id === "m1");
    expect(m.email).toBe("anna@josan.de");
    expect(m.setupOk).toBe(true);
    expect(m.vertrag).toBe("Vollzeit");
    expect(m.pin).toBe("1234");
    expect(m.tel).toBe("4915112345");
    expect(r.istToleranz).toBe(5);
    expect(r.urlaubTage).toBe(24);
    expect(r.loehne).toEqual({ m1: { std: 18 } });
  });
});
