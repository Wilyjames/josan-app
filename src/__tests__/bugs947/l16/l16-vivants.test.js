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
//  Les deux derniers tests, au contraire, prouvent une REPARATION : ils
//  sont la pour que la coordination ne renvoie pas a un lot un travail
//  deja fait.
//
//  Aucun fichier de `src/` hors de ce dossier n'est touche : tout est lu
//  par import, et les objets de plan sont construits ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parseHM } from "../../../lib/format.js";
import { statusWirkung, normSd, netMinutes } from "../../../lib/lohn.js";
import { revDate, quartalLabel } from "../../../lib/dates.js";
import { ruheVerstoesse, nextShifts } from "../../../lib/woche.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { DUPLIKATION_PIPE_SPEICHER, DUPLIKATION_SCHICHT_SPEICHER } from "../../../lib/baustelleCascade.js";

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

describe("L16 · partie A — defauts de l'ancienne main encore VIVANTS dans v2-socle", () => {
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

  it("A#5-② — la duplication d'un Kasten ne reindexe pas state:hinweise", () => {
    const reindexesParDupB = [...DUPLIKATION_PIPE_SPEICHER, ...DUPLIKATION_SCHICHT_SPEICHER];
    expect(reindexesParDupB).toContain("state:ln");           // temoin : la liste est bien celle-la
    expect(reindexesParDupB).not.toContain("state:hinweise");  // et la note n'y est pas
    // La suppression, elle, la reindexe — la preuve est dans la source.
    const cascade = readFileSync(new URL("../../../lib/baustelleCascade.js", import.meta.url), "utf8");
    expect(cascade).toContain('schreibe("state:hinweise", remapHinweise(');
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
  it("A.2/ruheVerstoesse — un double engagement n'est pas signale", () => {
    const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna Muller" }] }, weeks: [
      woche("KW20", new Date(2026, 4, 11).toISOString(), [
        block({ titel: "BAU-A", schichten: [{ d: 1, uhrzeit: "06:00-14:00", name: "Anna Muller" }] }),
        block({ titel: "BAU-B", schichten: [{ d: 1, uhrzeit: "10:00-18:00", name: "Anna Muller" }] }),
      ]),
    ] };
    const v = ruheVerstoesse(data);
    expect(v).toEqual([]);                             // deux postes qui se chevauchent : rien
    // et la garde responsable est toujours ecrite dans la source
    const src = readFileSync(new URL("../../../lib/woche.js", import.meta.url), "utf8");
    expect(src).toContain("if(gap>=0&&gap<11");
  });

  // ----------------------------------------------------------
  //  A.2 (LL657-659) — « dayDate rend null, new Date(null) vaut 1970, et
  //  buildICS appelle nextShifts avec now = new Date(0) ». Aucun filtre
  //  `if(!d)` dans `nextShifts` (lib/woche.js).
  // ----------------------------------------------------------
  it("A.2/nextShifts — un lundi illisible fabrique une Schicht en 1970", () => {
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
  //   partie A.2 le repose en LOW. Le code, lui, n'a pas bouge.)
  // ----------------------------------------------------------
  it("A.2/normSd — une tolerance Ist de 0 minute devient 15", () => {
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
    const d = (await import("../../../i18n.auto.js")).default.fr;
    expect(d["Datei (optional)"]).toBeTruthy();         // la bonne cle est la
    expect(d["Datei (optional) (2)"]).toBeUndefined();  // la longue, non — d'ou le repli
    // le repli de `tt`, recopie ici au caractere pres (src/i18n.js l.2838)
    const m = "Datei (optional) (2)".match(/^(.*?)(\s*[(（].+[)）])$/);
    expect(m[1]).toBe("Datei");                         // et pas « Datei (optional) »
    expect(d[m[1]] + m[2]).toBe(d["Datei"] + " (optional) (2)");
    expect(d[m[1]] + m[2]).not.toContain(d["Datei (optional)"]);
  });

  // ----------------------------------------------------------
  //  A#2, A#22, A#23, A#24, A#39 et A.2/invite — la fonction serveur.
  //  Elle n'est pas montable hors Deno : la preuve est le TEXTE de
  //  `supabase/functions/admin-accounts/index.ts`, cite.
  // ----------------------------------------------------------
  it("A#2/#22/#23/#24/#39 — admin-accounts : les six gardes manquent toujours", () => {
    const src = readFileSync(new URL("../../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
    // #2 : `aktiv` n'est ni selectionne ni exige pour etre admin
    expect(src).toContain('.select("role,drole,droles")');
    expect(src).not.toMatch(/prof\?\.aktiv\s*!==\s*false/);
    // #22 : la liste des comptes s'arrete a 200
    expect(src).toContain("listUsers({ page: 1, perPage: 200 })");
    // #23 : la suppression ne regarde aucune erreur
    expect(src).toContain('await admin.from("profiles").delete().eq("id", userId);\n      await admin.auth.admin.deleteUser(userId);\n      return json({ ok: true });');
    // #24 : setRole impose `role: "disposition"` sans verifier le role actuel
    expect(src).toContain('.update({ role: "disposition", drole, droles: [drole] })');
    // #39 : setActive et delete n'ont pas la garde de soi-meme que setRole a
    const setRole = src.slice(src.indexOf('if (action === "setRole")'), src.indexOf('if (action === "setDroles")'));
    expect(setRole).toContain("userId === u.user.id");
    const setActive = src.slice(src.indexOf('if (action === "setActive")'), src.indexOf('if (action === "delete")'));
    expect(setActive).not.toContain("u.user.id");
    const loeschen = src.slice(src.indexOf('if (action === "delete")'));
    expect(loeschen).not.toContain("u.user.id");
    // A.2 : l'utilisateur Auth naît avant le profil, et rien ne le retire si
    // l'upsert echoue
    expect(src).toContain("if (pErr) return json({ error: pErr.message }, 400);");
    expect(src).not.toMatch(/pErr[\s\S]{0,200}deleteUser/);
  });

  // ----------------------------------------------------------
  //  A#17, A#21, A#41, A#43, A#45, A#53, A#54 et A#33 — sept defauts qui
  //  vivent dans un composant React de `legacy/App.jsx`, non montable
  //  ici (ni DOM, ni Supabase). La preuve est leur TEXTE, cite a la
  //  ligne. Un lot qui les repare fera rougir ce test : c'est voulu.
  // ----------------------------------------------------------
  it("A#17/#21/#33/#41/#43/#45/#53/#54 — les lignes accusees sont inchangees dans legacy/App.jsx", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    // #17 : les deux champs Ist restent non controles, `v`/`b2` locaux au rendu
    expect(src).toContain('{istOpen[e.id]&&(()=>{let v=(rec&&rec.von)||e.von||"";let b2=(rec&&rec.bis)||e.bis||"";');
    expect(src).toContain('defaultValue={v} placeholder={tt("von")} onChange={ev=>{v=ev.target.value;}}');
    // #21 : `calc` sort sur `busy.current` et aucun compteur de generation ne
    // protège la semaine suivante
    expect(src).toContain("if(busy.current||!autos.length)return;busy.current=true;setRun(true);");
    expect(src).toContain("useEffect(()=>{setMan({});setManStart({});setAkm({});setFail(0);");
    // #33 : le rapport de periode s'intitule MONATSBERICHT et compare des mois
    expect(src).toContain("JOSAN-BAHNBETRIEB · MONATSBERICHT ${monthLabel(selM).toUpperCase()}");
    expect(src).toContain("const prev=i>0?proMonat[mks[i-1]]:null;");
    // #41 : Verbrauch / Preis ne peuvent pas se vider (quatre sites)
    expect(src.match(/verbrauch:\+e\.target\.value\|\|8/g).length).toBe(2);
    expect(src.match(/preis:\+e\.target\.value\|\|2/g).length).toBe(2);
    // #43 : `created` est assigne DANS l'updater React
    expect(src).toContain("let created=false;\n    setData(d=>{if((d?.weeks||[]).some(x=>x.tag===w.tag))return d;\n      created=true;");
    expect(src).toContain('return created?"ok":"existiert";');
    // #45 : le bouton Reset compare l'e-mail du Mitarbeiter, l'action pose
    // celle du COMPTE (le bouton Loschen voisin, lui, est juste)
    expect(src).toContain('disabled={busyK===m.email} onClick={()=>resetPw(a)}');
    expect(src).toContain('disabled={busyK===a.email} onClick={()=>deleteAcc(a)}');
    // #53 : la facture entiere entre dans chaque semaine qui porte son A-Nr
    expect(src).toContain("const rech=(normFin(fin).rechnungen||[]).filter(r=>r.anr&&anrs.has(clean(r.anr))).reduce((s,r)=>s+(+r.betrag||0),0);");
    // #54 : le Soll du Stundenkonto ignore absences et date d'entree
    expect(src).toContain("const soll=data.weeks.length*ziel*60;const saldo=qNet-soll;");
  });
});

describe("L16 · partie A — deux reparations, prouvees pour ne pas etre refaites", () => {
  // A.2 (LL238-240) : von==bis rendait 24 h moins la pause.
  it("A.2/netMinutes — von == bis rend 0, plus un service de 24 h", () => {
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
