// ============================================================
//  04.09.2026 — RONDE 6, CONSTRUCTEUR « app-jsx ». LE BANC DE CE QUI EST BÂTI.
//
//  Quatre manques nommés par les deux audits, tous situés dans `App.jsx` :
//
//   ① S03, 16:43 — « la maison retire la confirmation des quatre Einsätze du
//      jeudi, ET DE CEUX-LÀ SEULEMENT ». Le seul retrait du dépôt était
//      `zuruecknehmen(tag,name)` : par HOMME et par SEMAINE ENTIÈRE, appelé
//      d'un seul endroit (la case de la vue WhatsApp). La porte du JOUR
//      existait déjà — `antwort({schichtKey,status})` — sans aucun bouton.
//
//   ② S86 / S97 — la file hors ligne était INVISIBLE dans la Dispo :
//      `ausstehendeFremdeKonten` (storage.js:533) n'était importée par aucun
//      `.jsx`, et « Abmelden » ne lisait pas la file.
//
//   ③ S83, 08:13 — « le refus est tracé au Verlauf » : aucun refus de
//      navigation n'écrivait au journal, et le message ne nommait pas le
//      profil qui refuse.
//
//   ④ Audit des écrans, §« aucun écran de Verlauf pour … verwaltung … » :
//      relire SES PROPRES écritures. La vue globale ne bouge pas (Admin / GF /
//      Teamleiter) ; c'est un journal BORNÉ qui est ajouté.
//
//  Le banc JOUE les portes sur le magasin en mémoire (MEM/DEMO), et lit la
//  source pour le câblage d'écran qu'un fichier de 11 700 lignes ne laisse
//  pas monter dans un test. Le composant borné, lui, est RENDU.
// ============================================================
import { ansichtVerweigertText } from "../lib/navigation/adresse.js";
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------
//  Magasin en mémoire, comme les bancs voisins.
// ------------------------------------------------------------
const S = await import("../lib/storage.js");
S.setDemo(true);
const { bestaetigungRepository } = await import("../modules/bestaetigung/repository.js");
const { verlaufListe } = await import("../lib/verlauf.js");
const { abschlussRepository } = await import("../modules/abschluss/repository.js");
const { darfSchreiben } = await import("../lib/roles.js");
const { wKey } = await import("../modules/bestaetigung/logic.js");
const { AKTION_LABEL, aktionLabel } = await import("../modules/verlauf/aktionen.js");

const TAG = "2026-W38";
const SK = "b0:t3:p0";   // jeudi, premier homme du premier Kasten

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① S03 — la confirmation d'UN JOUR se retire, et elle laisse sa ligne", () => {
  it("la porte du jour repose l'entrée sur « offen » sans toucher aux autres jours", async () => {
    await bestaetigungRepository.antwort({ tag: TAG, name: "Hasan", schichtKey: SK,
      status: "bestaetigt", snap: { b: "BS-NORD", d: "2026-09-17" }, quelle: "app" });
    await bestaetigungRepository.antwort({ tag: TAG, name: "Hasan", schichtKey: "b0:t4:p0",
      status: "bestaetigt", snap: { b: "BS-NORD", d: "2026-09-18" }, quelle: "app" });

    await bestaetigungRepository.antwort({ tag: TAG, name: "Hasan", schichtKey: SK,
      status: "offen", grund: "Uhrzeit von 06:00 auf 07:30 geändert", quelle: "dispo-tag" });

    const { conf2 } = await bestaetigungRepository.list(TAG);
    const eintrag = conf2[wKey(TAG, "Hasan")];
    expect(eintrag.schichten[SK].st, "le jeudi est rouvert").toBe("offen");
    expect(eintrag.schichten["b0:t4:p0"].st, "le vendredi reste confirmé").toBe("bestaetigt");
  });

  it("la ligne de Verlauf porte akteur, vorher, nachher et le MOTIF", async () => {
    await bestaetigungRepository.antwort({ tag: TAG, name: "Hasan", schichtKey: SK,
      status: "bestaetigt", snap: { b: "BS-NORD" }, quelle: "app" });
    await bestaetigungRepository.antwort({ tag: TAG, name: "Hasan", schichtKey: SK,
      status: "offen", grund: "Uhrzeit geändert", quelle: "dispo-tag" });

    const log = await verlaufListe();
    const z = log.find((e) => e.aktion === "schicht_offen" && e.grund === "Uhrzeit geändert");
    expect(z, "le retrait du jour est au journal").toBeTruthy();
    expect(z.vorher).toBe("bestaetigt");
    expect(z.nachher).toBe("offen");
    expect(z.akteur).toBe("Hasan");
    expect(z.ref.schichtKey).toBe(SK);
    // …et l'écran sait le NOMMER dans les six langues (famille `schicht_`).
    expect(aktionLabel("schicht_offen", (s) => `[xx]${s}`)).toBe("[xx]Schicht: [xx]offen");
  });

  it("le refus du RÔLE : sans droit d'écriture « bestaetigung », pas de bouton", () => {
    expect(darfSchreiben("bestaetigung", "einsatzleiter")).toBe(true);
    expect(darfSchreiben("bestaetigung", "material"), "la Materialwirtschaft ne retire rien").toBe(false);
    expect(darfSchreiben("bestaetigung", "mitarbeiter")).toBe(false);
    // Le bouton n'est RENDU que sous ce droit — pas seulement désarmé.
    expect(APP).toContain("{darfBest&&tagesZeilen.length>0&&<div className=\"wax-tage\">");
    expect(APP).toContain('darfSchreiben("bestaetigung",drole||""');
    // …et la surcharge de la maison est lue (S38 : quatre écrans l'ignoraient).
    expect(APP).toMatch(/darfSchreiben\("bestaetigung",drole\|\|"",\(data&&data\.stammdaten&&data\.stammdaten\.schreibrechte\)\|\|null\)/);
  });

  it("le refus du MOIS CLOS : la question est posée avant d'écrire", async () => {
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Proprietaire", rolle: "master" });
    expect(await abschlussRepository.istGeschlossen("2026-09"), "septembre est verrouillé").toBe(true);
    expect(await abschlussRepository.istGeschlossen("2026-10")).toBe(false);
    // L'écran la pose — et il la pose AVANT la boîte de dialogue et l'écriture.
    const i = APP.indexOf("const tagRuecknahme=async(z)=>{");
    expect(i).toBeGreaterThan(0);
    const bloc = koerperAb(APP, i);
    const droit = bloc.indexOf("if(!darfBest)");
    const monat = bloc.indexOf("abschlussRepository.istGeschlossen(mon)");
    const boite = bloc.indexOf("await frage({");
    const ecrit = bloc.indexOf("bestaetigungRepository.antwort(");
    expect(droit).toBeGreaterThan(-1);
    expect(monat, "le mois clos est consulté").toBeGreaterThan(droit);
    expect(boite, "puis seulement on demande le motif").toBeGreaterThan(monat);
    expect(ecrit, "et on écrit en dernier").toBeGreaterThan(boite);
    expect(bloc, "le motif est OBLIGATOIRE").toContain("pflicht:true");
  });

  it("la cloche part au Mitarbeiter — c'est LUI qui doit re-confirmer", () => {
    const i = APP.indexOf("const tagRuecknahme=async(z)=>{");
    const bloc = koerperAb(APP, i);
    expect(bloc).toContain('typ:"bestaetigung_zurueckgenommen"');
    expect(bloc).toContain('an:"ma:"+m.id');
    expect(AKTION_LABEL.bestaetigung_zurueckgenommen).toBe("Bestätigung zurückgenommen");
  });
});

describe("② S86 — la file hors ligne se DIT, et « Abmelden » ne part plus muet", () => {
  it("les deux portes du magasin sont enfin importées par l'écran", () => {
    expect(APP, "ausstehendeFremdeKonten n'était importée par aucun .jsx")
      .toMatch(/import \{[^}]*ausstehendeFremdeKonten[^}]*\} from "\.\.\/lib\/storage\.js"/);
    expect(APP).toMatch(/import \{[^}]*ausstehendeSchreibungen[^}]*\} from "\.\.\/lib\/storage\.js"/);
    // 04.09.2026, ronde 7 — le pied a gagné un SECOND accessoire (`toast`),
    // parce que S97 lui a donné un geste qui peut être REFUSÉ par la porte
    // (`ausstandVerwerfen` rend `{ok,fehler}`) et qu'un refus doit se dire.
    // L'assertion garde exactement sa force : le composant existe, il reçoit
    // `onHome`, et « Abmelden » passe toujours par lui — seule la forme du
    // destructurage a bougé.
    expect(APP).toMatch(/function WarteschlangeFuss\(\{onHome(?:,[A-Za-z0-9_,\s]*)?\}\)\{/);
    expect(APP, "le bouton Abmelden passe par le pied qui lit la file")
      .toMatch(/<WarteschlangeFuss onHome=\{onHome\}[^/>]*\/>/);
    expect(APP, "l'ancien bouton nu n'est plus là")
      .not.toContain('<button className="side-out" onClick={onHome}>');
  });

  it("le compteur et le motif « verweigert » viennent du magasin, pas d'une copie", () => {
    const i = APP.search(/function WarteschlangeFuss\(\{onHome(?:,[A-Za-z0-9_,\s]*)?\}\)\{/);
    expect(i, "le pied de menu a disparu").toBeGreaterThan(-1);
    // Le corps a grandi (S97 : verwerfen / wiederherstellen / Papierkorb) —
    // la fenêtre de lecture suit, l'exigence ne change pas.
    const bloc = koerperAb(APP, APP.indexOf("){", i) + 1);
    expect(bloc).toContain("const l=ausstehendeSchreibungen();");
    expect(bloc).toContain("l.filter(x=>x.wartetAufBestaetigung).length");
    expect(bloc).toContain("setFremd(ausstehendeFremdeKonten());");
    expect(bloc, "la question est posée AVANT de partir").toContain("if(offen>0){");
    const q = bloc.indexOf("await frage({titel:tt(\"Abmelden, obwohl noch etwas wartet?\")");
    const partir = bloc.indexOf("onHome&&onHome();");
    expect(q).toBeGreaterThan(0);
    expect(partir, "on part APRÈS la question, jamais avant").toBeGreaterThan(q);
  });

  it("le magasin sait vraiment répondre aux deux questions (rejeu, pas lecture)", () => {
    expect(Array.isArray(S.ausstehendeSchreibungen())).toBe(true);
    expect(Array.isArray(S.ausstehendeFremdeKonten())).toBe(true);
  });
});

describe("③ S83 — un refus de navigation dit le profil ET laisse une ligne", () => {
  it("le code du refus est émis, nommé, et traduisible", () => {
    expect(APP).toContain('aktion:"zugriff_verweigert"');
    // LOT C 11.11 (P019-F6) : le texte du refus vit dans lib/navigation/adresse.js#ansichtVerweigertText — la coque lui passe
    // le libellé de la vue ET le profil ; le texte rendu nomme toujours le profil entre parenthèses.
    expect(APP, "le profil refusé est passé au texte").toContain("ansichtVerweigertText({label:nom&&tt(nom),profil:tt(DROLE_LABEL[drole]||(drole===KEIN_PROFIL?\"Kein Profil\":drole)),tt})");   // u-app1 : P037-F3, le compte sans profil se nomme aussi
    expect(ansichtVerweigertText({ label: "Fahrzeugliste", profil: "Teamleiter" }), "le profil refusé est nommé").toBe("Fahrzeugliste — Diese Ansicht ist für dein Profil nicht freigegeben (Teamleiter)");
    expect(AKTION_LABEL.zugriff_verweigert).toBe("Zugriff verweigert");
    expect(aktionLabel("zugriff_verweigert", (s) => `[xx]${s}`)).toBe("[xx]Zugriff verweigert");
  });

  it("la trace est best-effort : elle ne bloque jamais le refus", () => {
    const i = APP.indexOf('aktion:"zugriff_verweigert"');
    const bloc = APP.slice(i - 400, i + 500);
    expect(bloc).toContain('.catch(e=>console.warn("[go] Verlauf",e))');
    expect(bloc, "le refus rend toujours false").toContain("return false;");
  });
});

describe("④ le Verlauf de son propre domaine — borné, en lecture seule", () => {
  it("la Verwaltung a ses tiroirs, et la vue GLOBALE ne bouge pas", () => {
    // La table est lue DANS la source : App.jsx installe `window.storage` a
    // l'import (supabase.js), un banc ne le monte pas — on lit la declaration.
    const i = APP.indexOf("export const EIGENE_VERLAUF_DOMAENEN={");
    expect(i).toBeGreaterThan(0);
    const tab = APP.slice(i, APP.indexOf("};", i));
    expect(tab).toContain('verwaltung:["verwaltung","antraege","dateien","stammdaten"]');   // AV-18 (t41) : + le domaine stammdaten
    expect(tab, "on n'ouvre que ce que l'audit nomme").not.toContain("material:");
    expect(APP, "la vue globale garde sa garde `allow` (Admin / GF / Teamleiter)")
      .toContain('{view==="verlauf"&&<VerlaufView toast={props.toast}/>}');
    expect(APP, "et le journal borné ne s'ouvre QUE si la globale est fermée")
      .toContain('{view==="stamm"&&!allow.includes("verlauf")&&EIGENE_VERLAUF_DOMAENEN[drole]&&');
  });

  it("le composant RENDU : borné = pas de bouton de correction", async () => {
    const { renderToStaticMarkup } = await import("react-dom/server");
    const React = (await import("react")).default;
    const VerlaufView = (await import("../modules/verlauf/components/VerlaufView.jsx")).default;
    // Rendu initial (l'écran charge de façon asynchrone) : il ne tombe pas.
    const borne = renderToStaticMarkup(React.createElement(VerlaufView,
      { nurDomaenen: ["verwaltung", "antraege", "dateien"] }));
    const global = renderToStaticMarkup(React.createElement(VerlaufView, {}));
    expect(typeof borne).toBe("string");
    expect(typeof global).toBe("string");
    // La règle, lue à la source : la correction est retirée dès qu'on borne.
    const V = readFileSync(new URL("../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(V).toContain("const darfKorrigieren = !erlaubt && (!lsm || richtigstellenErlaubt(drole));");   // F-080-1 (rev-verlauf, 32b : derrière verlauf:lohnsatz_maske) : borné = pas de bouton ; AN : qui ne peut pas écrire non plus — aussi strict
    expect(V, "le filtre est posé À LA SOURCE, avant compteurs et CSV")
      .toContain("setAlle(nur(live)); setArchiv(nur(arch)); setLaedt(false);");
  });
});
