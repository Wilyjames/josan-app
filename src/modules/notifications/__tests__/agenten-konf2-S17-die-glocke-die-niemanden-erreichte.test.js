// ============================================================
//  05.09.2026 (soir) · KONF2 · S17 — « LA CLOCHE QUI N'ATTEIGNAIT
//  PERSONNE ». Confirmation d'écran REJUGÉE.
//
//  CE QUE LE MESUREUR A RENDU (S17.confirm.json, voie1) — verdikt ROUGE,
//  `ecran_manquant:false`, sur les DEUX lignes du cœur du fix :
//    repariert[0] « les deux titres de cloche DIFFÈRENT : Ausfall · bezahlt
//                  vs Baustelle storniert, même jour »
//    repariert[1] « le texte est construit en textTeile traduits »
//    gelesen      « titre « AU eingegangen » dans les DEUX cas — une entrée
//                  résiduelle sans rapport (P-KETTE-S89-ZEUGE) ; AUCUNE
//                  entrée mentionnant P-KETTE-KONF2-V1-S17, même après un
//                  poll de 8 s, sur TROIS constructions indépendantes »
//
//  ET LE POINT QUI TRANCHE, écrit noir sur blanc dans le même rendu : la
//  boîte « Grund für diesen Status? » S'EST OUVERTE, le motif a été écrit,
//  « Speichern » a été cliqué — « SANS AUCUN echec rapporte ».
//
//  CETTE PHRASE-LÀ EST UNE MESURE, et elle nomme la porte. Dans `setDay`
//  (App.jsx) la boîte du motif ne s'ouvre QU'APRÈS trois conditions :
//  `nurLesen === false`, `istStatus`, et `wirdStorniert === true`. Que la
//  boîte se soit ouverte prouve donc que `meldeStorno(bi,d,v,grund)` A ÉTÉ
//  APPELÉE — trois fois. La cloche, elle, n'a rien reçu. Le défaut n'est
//  donc ni dans le titre ni dans le texte (tous deux réparés le matin et
//  re-vérifiés ici) : il est ENTRE la porte et la cloche, et il est SILENCIEUX.
//
//  LE DÉFAUT, famille (ii) — UNE VALEUR QUE PERSONNE NE LIT.
//  `stornoNotifikationen` rend une LISTE. Elle est VIDE dans trois cas :
//    (a) aucun Einsatz sur ce jour (la cellule « Gemeldet als » n'a jamais
//        atteint le magasin — refus de la porte du plan, préfixe, ou une
//        frappe que React n'a pas vue) ;
//    (b) un nom est écrit mais ne désigne personne des Stammdaten :
//        `maByName(...)?.id` rend `undefined` et la boucle PASSE SON CHEMIN ;
//    (c) tout le monde a déjà refusé (`st === "abgelehnt"`).
//  `…forEach(melde)` sur zéro élément est un geste parfaitement muet. Le
//  compte des hommes réellement prévenus EXISTAIT à la porte depuis
//  toujours — personne ne le lisait, pas même l'écran qui vient de
//  promettre à l'Einsatzleitung que l'homme est prévenu.
//
//  C'EST LA MÊME FAUTE QUE n°94 (« qu'on ne déclenche pas une action qui ne
//  donne aucune suite »), prise à l'endroit le plus cher de l'application :
//  une journée annulée dont l'homme n'apprend rien se solde par un
//  déplacement pour rien, et par une Ausfallschicht à payer.
//
//  LA RÉPARATION, À LA PORTE PUIS À L'ÉCRAN (src/legacy/App.jsx) :
//    · `meldeStorno` REND `{geplant, gemeldet}` — l'émission ne change pas
//      d'un caractère, on ajoute une lecture ;
//    · la MÊME porte le DIT à l'écran, tant que le compte est sous la main,
//      avec deux phrases DÉJÀ traduites dans les cinq langues (n°163) :
//        geplant = 0 → « Niemand ist an diesem Tag eingeplant. » (warn) —
//          un constat légitime : on annule avant d'avoir garni la Schicht ;
//        geplant > 0 et gemeldet = 0 → « Kein Mitarbeiter mit diesem Namen »
//          (err) — une faute : un nom est dans la cellule, il ne désigne
//          personne, et la journée n'aura prévenu personne.
//
//  TROIS ÉTAGES, comme le S07 :
//   PORTE  — les VRAIS modules, du Kasten jusqu'à la boîte du lecteur :
//            weekEinsaetze → stornoNotifikationen → wirdGeliefert.
//   SOURCE — le dépôt n'a ni jsdom ni testing-library : le branchement de
//            l'écran se prouve sur la source (comme n°297/302/303, S07).
//   SONDE  — la leçon d'instrument que ce passage laisse à la main suivante.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { weekEinsaetze } from "../../../lib/woche.js";
import { maByName } from "../../../lib/lohn.js";
import { stornoNotifikationen, baustelleStorniertNotif, textAusTeilen }
  from "../ereignisse.js";
import { wirdGeliefert } from "../logic.js";
import { tt, ttFor, setActiveLang } from "../../../i18n.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
afterAll(() => setActiveLang("de"));

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const NC = readFileSync("src/modules/notifications/components/NotificationCenter.jsx", "utf8");

// ------------------------------------------------------------
//  LE SOL DU MESUREUR, à l'identique : un Kasten d'UN jour actif, le
//  témoin posé sur la ligne « Gemeldet als », rien d'autre.
// ------------------------------------------------------------
const KASTEN = "P-KETTE-KONF2-V1-S17";
const ZEUGE = "P-R01-VOLLZEIT";
const ZEUGE_ID = "p-r01-vollzeit";
const TAG = 1;                       // le jour actif du Kasten
const WEEKTAG = "2026-KW37";
const GRUND = "Kunde hat den Tag abgesagt";

const SD = { mitarbeiter: [{ id: ZEUGE_ID, name: ZEUGE }, { id: "autre", name: "P-R01-TEILZEIT" }] };

const leererTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "" });
const leereZelle = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** La semaine que l'écran fabrique : « + Mitarbeiter » a posé la ligne,
 *  `toggleDay` a posé l'horaire, le nom est (ou n'est pas) dans la cellule. */
function woche(gemeldet, status = "") {
  const days = Array.from({ length: 7 }, leererTag);
  days[TAG] = { ...leererTag(), uhrzeit: "07:00-15:00", status };
  const titles = Array(7).fill("");
  titles[TAG] = KASTEN;
  const perDay = Array.from({ length: 7 }, leereZelle);
  perDay[TAG] = { ...leereZelle(), funktion: "100 SI", gemeldet };
  return { tag: WEEKTAG, monday: new Date(2026, 8, 7),
    blocks: [{ addr: "", rechnr: "", titles, days, pers: [{ perDay }], mat: [] }] };
}

/** LA PORTE, mot pour mot celle d'App.jsx (`meldeStorno`) : mêmes trois
 *  arguments, même résolution d'identifiant, même filtre bloc+jour. */
const porte = (week, status, grund = GRUND) => {
  const eins = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === TAG);
  const meldungen = stornoNotifikationen(eins, status,
    (name) => maByName(SD, name)?.id, null,
    { wi: 0, weekTag: week.tag, block: 0, tag: TAG }, grund);
  return { geplant: eins.length, gemeldet: meldungen.length, meldungen };
};

describe("KONF2 · S17 · PORTE — du Kasten jusqu'à la boîte du témoin", () => {
  it("① la chaîne ENTIÈRE tient : cellule remplie → une cloche, adressée à CE témoin", () => {
    const r = porte(woche(ZEUGE), "Ausfallschicht bezahlt");
    expect(r.geplant, "le jour actif porte bien un Einsatz").toBe(1);
    expect(r.gemeldet, "signature d'échec KONF2 : zéro cloche émise").toBe(1);
    const [n] = r.meldungen;
    expect(n.an).toBe("ma:" + ZEUGE_ID);
    expect(n.typ).toBe("baustelle_storniert");
    // …et la boîte du LECTEUR la reçoit — la même autorité que la cloche.
    expect(wirdGeliefert(n, { art: "ma", id: ZEUGE_ID })).toBe(true);
    expect(wirdGeliefert(n, { art: "ma", id: "autre" }), "diffusion").toBe(false);
    expect(wirdGeliefert(n, { art: "dispo", drole: "einsatzleiter" })).toBe(false);
    // Le message NOMME le Kasten du mesureur : c'est le repère qu'il cherchait.
    expect(textAusTeilen(n.textTeile, (s) => s)).toContain(KASTEN);
    expect(n.ziel).toMatchObject({ tab: "plan", weekTag: WEEKTAG, block: 0, tag: TAG });
  });

  it("② LE DÉFAUT MESURÉ — cellule vide : la porte n'émet RIEN, et c'était muet", () => {
    const r = porte(woche(""), "Ausfallschicht bezahlt");
    expect(r.geplant, "aucun Einsatz : personne à prévenir").toBe(0);
    expect(r.gemeldet).toBe(0);
    // C'est ce zéro-là que trois constructions d'écran ont produit sans qu'un
    // seul pixel ne le dise. Le compte existe ; il fallait le rendre.
  });

  it("③ …et l'autre zéro, celui qui est une FAUTE : un nom qui ne désigne personne", () => {
    const r = porte(woche("P-KETTE-NIEMAND"), "Storniert");
    expect(r.geplant, "l'homme est bien écrit sur le jour").toBe(1);
    expect(r.gemeldet, "…et pourtant aucune cloche : maByName rend undefined").toBe(0);
    // Deux zéros, deux vérités différentes — « rien ne s'affiche » les
    // confondait. L'écran les sépare désormais (cas ⑥).
  });

  it("④ repariert[0] — LES DEUX BASCULES DU MÊME JOUR, DEUX TITRES DIFFÉRENTS", () => {
    // Le geste EXACT du mesureur : même Kasten, même jour, même homme,
    // « Ausfallschicht bezahlt » puis « Storniert ».
    const [a] = porte(woche(ZEUGE, ""), "Ausfallschicht bezahlt").meldungen;
    const [s] = porte(woche(ZEUGE, "Ausfallschicht bezahlt"), "Storniert").meldungen;
    expect(a.titel).toBe("Ausfall · bezahlt");
    expect(s.titel).toBe("Baustelle storniert");
    expect(a.titel, "signature d'échec : un seul titre pour les deux").not.toBe(s.titel);
    for (const lang of SPRACHEN) {
      expect(ttFor(lang, a.titel), `${lang} · titre muet`).not.toBe(a.titel);
      expect(ttFor(lang, s.titel), `${lang} · titre muet`).not.toBe(s.titel);
    }
  });

  it("⑤ repariert[1] — le texte est fait de morceaux traduits chez le LECTEUR", () => {
    const [n] = porte(woche(ZEUGE), "Storniert").meldungen;
    const cles = n.textTeile.filter((p) => p && p.t).map((p) => p.t);
    expect(cles.length, "un message sans un seul mot traduisible").toBeGreaterThan(0);
    for (const k of cles)
      for (const lang of SPRACHEN)
        expect(ttFor(lang, k), `${lang} · « ${k} » sans traduction`).not.toBe(k);
    setActiveLang("de");
    const de = textAusTeilen(n.textTeile, tt);
    setActiveLang("ro");
    const ro = textAusTeilen(n.textTeile, tt);
    setActiveLang("de");
    expect(ro, "le roumain lisait encore de l'allemand").not.toBe(de);
    expect(ro).toContain(KASTEN);        // le nom du Kasten ne se traduit pas
    expect(ro).toContain(GRUND);         // le motif saisi non plus (n°183)
  });
});

describe("KONF2 · S17 · SOURCE — la porte rend son compte, et l'écran le dit", () => {
  it("⑥ `meldeStorno` REND {geplant, gemeldet} — la valeur cesse d'être perdue", () => {
    expect(APP, "la liste doit être nommée pour être comptée")
      .toContain("const stornoMeldungen=stornoNotifikationen(");
    // 05.09, 2e confirmation KONF2 : l'émission est la MÊME (un `melde` par
    // cloche, même ordre, même instant) — seul son résultat, jusqu'ici jeté,
    // est retenu. Le geste `forEach` est devenu `map` pour cette seule raison.
    expect(APP).toContain("stornoMeldungen.map((n)=>melde(n))");
    expect(APP).toContain("return {geplant:eins.length,gemeldet:stornoMeldungen.length,zustellung};");
  });

  it("⑦ …et la MÊME porte le porte à l'écran — deux faits, deux sévérités", () => {
    expect(APP, "un zéro silencieux reste un zéro silencieux")
      .toContain("if(!stornoMeldungen.length)toast(");
    expect(APP).toContain("Kein Mitarbeiter mit diesem Namen");
    expect(APP).toContain("Niemand ist an diesem Tag eingeplant.");
    expect(APP, "quelqu'un sur le jour sans cloche est une faute, pas un constat")
      .toContain('eins.length?"err":"warn"');
    // Le message vit à la PORTE, pas chez l'appelant : le bloc `wirdStorniert`
    // de `setDay` ne bouge pas d'un caractère — sa garde (agenten-bau7)
    // exige la cascade des Anträge dans les 1800 signes qui le suivent.
    expect(APP).toContain('try{meldeStorno(bi,d,v,grund);}catch(err){console.warn("[plan] Storno-Notif",err);}');
    const bloc = APP.slice(APP.indexOf("if(wirdStorniert){"), APP.indexOf("if(wirdStorniert){") + 1800);
    expect(bloc, "la cascade G8 ① doit rester dans la fenêtre de sa garde")
      .toContain("sonstigeAntraegeRepository.schichtStorniert({tag:week.tag,");
  });

  it("⑧ AUCUNE CLEF MUETTE N'ENTRE — les deux phrases sont déjà aux cinq langues", () => {
    for (const k of ["Niemand ist an diesem Tag eingeplant.", "Kein Mitarbeiter mit diesem Namen"])
      for (const lang of SPRACHEN)
        expect(ttFor(lang, k), `${lang} · « ${k} » sans traduction`).not.toBe(k);
  });

  it("⑨ repariert[2] — la branche PLATE de la cloche reste au mot près (n°355 ③)", () => {
    expect(NC).toContain("{!n.textTeile && n.text && <div className=\"nc-x\">{tt(n.text)}</div>}");
    expect(NC).toContain("{n.textTeile && <div className=\"nc-x\">{textAusTeilen(n.textTeile, tt)}</div>}");
    // …et le texte plat lui-même n'a pas bougé (le banc n°183 l'assert au mot).
    expect(baustelleStorniertNotif("x", KASTEN, "Storniert").text)
      .toBe(`${KASTEN} — Storniert. Dieser Einsatz findet nicht statt.`);
  });
});

describe("KONF2 · S17 · SONDE — la leçon d'instrument pour la main suivante", () => {
  it("⑩ les DEUX bascules portent LE MÊME id : la seconde REMPLACE la première", () => {
    const [a] = porte(woche(ZEUGE, ""), "Ausfallschicht bezahlt").meldungen;
    const [s] = porte(woche(ZEUGE, "Ausfallschicht bezahlt"), "Storniert").meldungen;
    expect(a.id).toBe(`baustelle-storniert:${ZEUGE_ID}:${WEEKTAG}:0:${TAG}`);
    expect(s.id, "l'id déterministe du n°077 — une annulation, une ligne").toBe(a.id);
    // CONSÉQUENCE POUR LA SONDE : la cloche du témoin ne portera JAMAIS deux
    // lignes pour ce jour. Le titre « Ausfall · bezahlt » ne se lit qu'ENTRE
    // les deux bascules ; lu après la seconde, il vaut « Baustelle
    // storniert » — et c'est le comportement voulu, pas un défaut.
  });

  it("⑪ le repère à chercher dans la cloche est le NOM DU KASTEN, jamais le statut seul", () => {
    const [n] = porte(woche(ZEUGE), "Ausfallschicht bezahlt").meldungen;
    // Le mesureur a lu une entrée résiduelle (« AU eingegangen ·
    // P-KETTE-S89-ZEUGE ») : elle ne porte NI ce typ NI ce ziel. Les deux
    // discriminants sûrs, dans cet ordre.
    expect(n.typ).toBe("baustelle_storniert");
    expect(n.ziel.weekTag).toBe(WEEKTAG);
    expect(textAusTeilen(n.textTeile, (s) => s)).toContain(KASTEN);
    expect(n.titel).not.toBe("AU eingegangen");
  });
});
