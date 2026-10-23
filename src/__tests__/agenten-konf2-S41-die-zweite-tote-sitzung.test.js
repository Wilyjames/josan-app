// ============================================================
//  S41 · CONFIRMATION KONF2 — « LA SESSION QUI MEURT DEUX FOIS »
//
//  CE QUI A ÉTÉ MESURÉ, ET PAR QUI.
//
//  Le 05.09 au soir, la confirmation de S41 (voie4, sol partagé AUTEUR 3 :
//  `P-ART-ROTLICHT`, `P-S41-BAHNHOF-NORD`, `P-MA-KOWALSKI`) rend ROUGE. Deux
//  des quatre lignes de `S41.fix.json` sont confirmées VRAIES à l'écran — la
//  serrure de « ✓ Ausgabe verbindlich buchen » nomme sa cause dans le `title`
//  ET dans le `.warnrow`, à chaque état du formulaire, et le motif suit l'état
//  réel. Les DEUX AUTRES ne le sont pas :
//
//    · `repariert[3]` — « le bandeau `OfflineLeiste` nomme l'échec
//      (`zurueckgehalten`) sur une session morte en plein remplissage » :
//      NON REJOUÉ, ni par voie4 ni par voie5 le même soir. Motif rendu :
//      « une mort de session fiable en plein remplissage n'est pas
//      reproductible dans le budget d'une confirmation légère ».
//    · `repariert[4]` — « le Bestand bouge en conséquence d'un clic réussi » :
//      NON REPRODUIT INDÉPENDAMMENT — le stock partagé de `P-ART-ROTLICHT`
//      était tombé à 0 im Lager (mesuré deux fois), la porte refusant alors à
//      bon droit, `title` toujours plein. voie5 avait lu la conséquence
//      positivement le même soir sur ce même code (5 → 4, −1 exactement).
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE LE BANC TROUVE, ET QUE PERSONNE N'AVAIT ENCORE LU.
//
//  `repariert[3]` N'ÉTAIT PAS VRAIE. Elle n'a pas été jouée, et si elle
//  l'avait été elle aurait rendu ROUGE. Le mot du bandeau s'appuyait sur
//  `r.zurueckgehalten > 0`, et ce compte, dans `ausstandSendenIntern`,
//  additionne deux faits qui n'ont rien de commun :
//
//    (a) une saisie DÉJÀ garée que le rejeu SAUTE sans la tenter
//        (`HALTEGRUENDE.has(o[key].grund)` → `zurueckgehalten++; continue;`).
//        Rien n'a échoué ce tour-ci. C'est pourtant CE cas-là que la première
//        correction avait pris pour signature de la session morte — le
//        `{gesendet:0, offen:1, zurueckgehalten:1}` cité dans son propre
//        commentaire est celui-ci, pas celui d'une mort de session.
//    (b) une collision survenue PENDANT le rejeu.
//
//  Et la mort de session pendant le rejeu — le fait exact que la phrase
//  nomme — n'incrémentait RIEN : `if(istSitzungTot(e)){sitzungTotMelden();
//  abbruch=…;break;}`. Donc, sur le geste que S41 raconte (la personne clique
//  « Prüfen & senden », `ausstandBestaetigen` libère la saisie, le rejeu la
//  tente, la session est toujours morte) : `zurueckgehalten` valait 0 et LE
//  MOT NE S'AFFICHAIT PAS. Le silence que S41 devait clore était intact sur
//  son propre chemin, et l'alarme, elle, criait pour rien à chaque « Jetzt
//  senden » fait avec une saisie en attente d'OK.
//
//  PIRE, ET C'EST LA MÊME LIGNE : la saisie ainsi refusée restait marquée
//  « bestaetigt ». Plus de `wartetAufBestaetigung`, donc plus de bouton
//  « Prüfen & senden », plus de ligne « 1 wartet auf dein OK » — et un rejeu
//  AUTOMATIQUE au prochain `online` contre une session morte, ce que le n°339
//  interdit nommément. La phrase promet « Die Eingabe wartet im Banner auf
//  dein OK » : elle aurait été fausse à l'instant même où elle s'affichait.
//
//  ─────────────────────────────────────────────────────────────
//  CE QUE CE BANC N'INVENTE PAS. Aucun mot neuf : la phrase du bandeau est
//  celle du n°410-suite, inchangée, toujours 5/5 dans `i18n.auto.js`. Aucune
//  règle neuve : `abbruchGrund` est le motif que `ausstandSendenIntern`
//  calculait DÉJÀ et écrivait déjà au Verlauf (ronde ABC / S89) ; le regarage
//  applique au REJEU la règle que `sSet` tient depuis le n°404.
//
//  TROIS ÉTAGES :
//   SOURCE — le dépôt n'a ni jsdom ni testing-library ; la condition du
//            bandeau se lit donc à la source, comme aux n°288/291/310.
//   KETTE  — le vrai `storage.js`, magasin d'équipe doublé : le geste de S41
//            joué au complet, la mort de session pendant le rejeu, et le faux
//            cri éteint.
//   KETTE  — le vrai magasin de matériel : la conséquence du clic réussi,
//            prouvée sur un plancher MINIMAL (1 → 0), donc indépendante du
//            stock partagé qui a fait échouer la mesure de voie4.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { koerperAb, bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { materialRepository } from "../modules/material/repository.js";
import { artikelStand } from "../modules/material/logic.js";

const LEISTE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8");
const SPEICHER = readFileSync(new URL("../lib/storage.js", import.meta.url), "utf8");
const SHEET = readFileSync(
  new URL("../modules/material/components/MaterialAktionSheet.jsx", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../i18n.auto.js", import.meta.url), "utf8");

/** Le mot du bandeau — celui du n°410-suite, inchangé depuis le 02.09. */
// 14.10.2026, Wilfrid : « un changement doit s'appliquer en Echtzeit sans demander mon avis » — une saisie refusée par une session morte repart SEULE dès qu'une session est là (sa version lue voyage avec elle : une collision reste retenue).
const MOT = "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe geht nach der Anmeldung von allein raus.";

/** La VRAIE session morte, telle que le serveur l'a rendue le 22.08 (n°339). */
const ERR_ABGELAUFEN = {
  code: "42501", details: null,
  hint: "Grant the required privileges to the current role with: GRANT SELECT ON public.app_state TO anon;",
  message: "permission denied for table app_state", status: 401,
};
const TUNNEL = () => new TypeError("Failed to fetch");
const ohneLeer = (s) => s.replace(/\s+/g, "");

function stubWelt() {
  const lager = new Map();
  const appels = { get: 0, set: 0, beendet: 0 };
  const setKeys = [];                       // QUELLE clef a été tentée, et combien de fois
  let wirft = null;
  const teamSpeicher = {
    async get(k) { appels.get++; if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { appels.set++; setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() { appels.beendet++; },
    subscribe() { return () => {}; },
  };
  return { lager, appels, setKeys, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), _m: m };
}

// ============================================================
//  SOURCE — le bandeau vise enfin le fait que sa phrase nomme
// ============================================================
describe("S41/KONF2 SOURCE — le mot du bandeau et le fait qu'il raconte", () => {
  it("① les DEUX gestes lisent le MOTIF de l'arrêt, plus jamais un compte", () => {
    expect(LEISTE, "le motif est nommé une fois, pour les deux gestes")
      .toContain('const sitzungTotBeimGeste = (r) => r.abbruchGrund === "sitzung_tot"');
    for (const nom of ["const automatischSenden = async () => {", "const bestaetigen = async () => {"]) {
      const i = LEISTE.indexOf(nom);
      expect(i, nom).toBeGreaterThan(0);
      expect(koerperAb(LEISTE, i), "geste muet sur son propre échec : " + nom)
        .toContain("setNichtGesendet(sitzungTotBeimGeste(r))");
    }
    // La valeur qui mélangeait deux faits ne commande plus la phrase.
    expect(LEISTE, "`zurueckgehalten` compte AUSSI ce qui n'a pas été tenté")
      .not.toContain("setNichtGesendet(r.zurueckgehalten > 0)");
  });

  it("② AUCUN MOT NEUF — la phrase est celle du voisin, toujours 5/5 traduite", () => {
    expect(LEISTE).toContain('tt("' + MOT + '")');
    expect(LEISTE, "et elle s'affiche sous la condition du geste raté").toMatch(/\{nichtGesendet &&/);
    expect(I18N.split(JSON.stringify(MOT) + ": ").length - 1, MOT).toBe(5);
  });

  it("③ la porte livre le motif — et regare ce que la session vient de refuser", () => {
    expect(SPEICHER, "le rejeu applique au REJEU la règle que `sSet` tient depuis le n°404")
      .toContain('if(istSitzungTot(e)){sitzungTotMelden();ausstandGrundSetzen(key,"sitzung");zurueckgehalten++;');
    expect(SPEICHER, "et le motif de l'arrêt sort par la porte, pas seulement au Verlauf")
      .toContain("abbruchGrund:abbruch?abbruch.grund:null");
    expect(SPEICHER, "« sitzung » n'est PLUS l'un des motifs qui RETIENNENT (14.10.2026)")
      .toContain('const HALTEGRUENDE=new Set(["kollision","verweigert"])');
  });
});

// ============================================================
//  KETTE — le vrai storage.js : le geste de S41, joué au complet
// ============================================================
describe("S41/KONF2 KETTE — la session meurt PENDANT le geste, et le geste le dit", () => {
  const KEY = "state:material";
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("④ « Prüfen & senden » sur une session TOUJOURS morte : le rejeu le dit", async () => {
    // 20:41, la sortie de matériel est saisie — la session est déjà morte.
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet(KEY, { ausgabe: { artikel: "P-ART-ROTLICHT", menge: 1 } });
    expect(S.ausstehendeSchreibungen()[0].grund, "la file porte la cause").toBe("sitzung");
    expect(S.ausstehendeSchreibungen()[0].wartetAufBestaetigung, "14.10 : sans OK à donner").toBe(false);

    // Rien à confirmer — et la session n'est pas revenue pour autant.
    expect(S.ausstandBestaetigen(KEY), "14.10 : rien à confirmer").toBe(false);
    const r = await S.ausstandSenden();

    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(r.abbruchGrund, "LE FAIT que la phrase nomme, rendu à l'appelant").toBe("sitzung_tot");
    expect(r.offen, "et rien n'est perdu").toBe(1);
    expect(welt.lager.has(KEY), "le serveur n'a rien reçu").toBe(false);
    // Avant KONF2, ce même geste rendait `zurueckgehalten: 0` — donc le mot
    // du bandeau ne s'affichait pas. C'est le ROUGE de `repariert[3]`.
    expect(r.zurueckgehalten, "la saisie est retenue, et comptée comme telle").toBe(1);
  });

  it("⑤ la promesse du mot est VRAIE : la saisie repart seule après la connexion (14.10.2026)", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet(KEY, { ausgabe: { menge: 1 } });
    S.ausstandBestaetigen(KEY);
    await S.ausstandSenden();

    // « Die Eingabe wartet im Banner auf dein OK » — le bandeau ne peut le
    // dire que si c'est vrai : `wartetAufBestaetigung` refait vivre la ligne
    // « 1 wartet auf dein OK » et le bouton « Prüfen & senden ».
    const f = S.ausstehendeSchreibungen()[0];
    expect(f.key).toBe(KEY);
    expect(f.grund, "regarée avec SA cause").toBe("sitzung");
    expect(f.wartetAufBestaetigung, "la phrase promet un envoi SEUL : aucun bouton").toBe(false);
  });

  it("⑥ 14.10.2026 : chaque rejeu la retente, et la session revenue, elle part SEULE", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet(KEY, { ausgabe: { menge: 1 } });
    await S.ausstandSenden();                     // la session est toujours morte

    // Le rejeu suivant la retente (la file ne retient plus une session morte) ;
    // chaque échec se dit, une fois par tour, et `sitzungTotMelden` renouvelle
    // d'abord la session dans la vraie app (supabase.js) avant de fermer.
    const r2 = await S.ausstandSenden();
    expect(r2.gesendet).toBe(0);
    expect(r2.abbruchGrund, "tentée, refusée : le fait se dit").toBe("sitzung_tot");
    expect(welt.setKeys.filter((k) => k === KEY), "la saisie, puis deux rejeux").toHaveLength(3);

    // La session revenue, elle part sans aucun geste — c'est la règle du 14.10.
    welt.heile();
    const r3 = await S.ausstandSenden();
    expect(r3.gesendet, "elle repart SEULE").toBe(1);
    expect(r3.zurueckgehalten).toBe(0);
    expect(r3.abbruchGrund).toBe(null);
    expect(welt.lager.has(KEY)).toBe(true);
    expect(S.ausstehendeSchreibungen(), "la file est vide").toHaveLength(0);
  });

  it("⑦ LE FAUX CRI EST ÉTEINT : une garée jamais tentée n'est pas un échec de geste", async () => {
    welt.wirf(ERR_ABGELAUFEN);
    await S.sSet("state:lohnsaetze", { std: 18 });   // retenue, attend un OK
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });  // simple tunnel
    welt.heile();

    const r = await S.ausstandSenden();             // « Jetzt senden », sans reconfirmation

    expect(r.gesendet, "le tunnel ET la session morte repartent seuls (14.10)").toBe(2);
    expect(r.zurueckgehalten, "plus rien n'est garé pour une session morte").toBe(0);
    // LES DEUX FAITS SONT DISTINCTS, et c'est tout le correctif : sur ce
    // tour-ci le bandeau criait « Nicht gesendet — die Sitzung war
    // abgelaufen » pour une saisie que personne n'avait touchée.
    expect(r.abbruchGrund, "rien n'a échoué : le mot doit rester muet").toBe(null);
  });

  it("⑧ un tunnel qui DURE reste muet lui aussi — il repart seul", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { liter: 42 });
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(0);
    expect(r.abbruchGrund, "le bandeau dit déjà « Kein Netz » : pas d'alarme en plus").toBe(null);
  });
});

// ============================================================
//  KETTE — le magasin : la conséquence du clic, SANS dépendre du sol partagé
// ============================================================
describe("S41/KONF2 KETTE — `repariert[4]` prouvé sur un plancher minimal", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);            // backend kv en mémoire : SEULE l'E/S est simulée
  });

  it("⑨ un clic réussi FAIT bouger le Bestand — 1 → 0, la dernière unité du Lager", async () => {
    // voie4 n'a pas pu le reproduire : le stock partagé de `P-ART-ROTLICHT`
    // était à 0 im Lager ce soir-là. La conséquence ne dépend pas de ce sol —
    // elle se tient sur le plancher le plus petit qui existe, une seule unité.
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-KETTE-S41-KONF2-ROTLICHT", kategorie: "sonstiges", bestand: 1, mindest: 0 });
    await materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 1, wer: "banc-konf2-s41", empfaenger: "P-MA-KOWALSKI" });

    const { inventar, bewegungen } = await materialRepository.uebersicht();
    const stand = artikelStand(inventar.find((x) => x.id === artikel.id), bewegungen);
    // La lecture de voie5 le même soir, à l'unité près : « 5 → 4, −1 exactement ».
    expect(stand.imLager, "−1 exactement").toBe(0);
    expect(stand.draussen).toBe(1);
    expect(stand.jeBaustelle["P-S41-BAHNHOF-NORD"], "sur SA Baustelle").toBe(1);
    const meine = bewegungen.filter((b) => b.artikelId === artikel.id);
    expect(meine.length, "un geste, une ligne").toBe(1);
    expect(meine[0].empfaenger, "un porteur nommé").toBe("P-MA-KOWALSKI");
  });

  it("⑩ à 0 im Lager la porte refuse — ce que voie4 a lu était JUSTE", async () => {
    const artikel = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "P-KETTE-S41-KONF2-LEER", kategorie: "sonstiges", bestand: 1, mindest: 0 });
    await materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 1, wer: "banc-konf2-s41", empfaenger: "P-MA-KOWALSKI" });
    // Le magasin est vide : la porte tient, et c'est un fait du SOL, pas un
    // défaut de porte. `ecran_manquant: false`, `title` plein — voie4 a lu la
    // serrure réparée, pas le rouge d'origine.
    await expect(materialRepository.bewegungBuchen({
      artikelId: artikel.id, typ: "ausgabe", baustelle: "P-S41-BAHNHOF-NORD",
      menge: 1, wer: "banc-konf2-s41", empfaenger: "P-MA-KOWALSKI" })).rejects.toThrow();
  });

  it("⑪ et l'écran NOMME ce refus-là, avant le clic — le motif lu par voie4", () => {
    // « Etat 2 : title = “Keine Ausgabe möglich: Dieser Artikel ist nicht im
    //   Lager.”, .warnrow IDENTIQUE » — la cellule confirmée du passage.
    const i = SHEET.indexOf("const ausgabeWarnung =");
    const j = SHEET.indexOf("const ausgabeSperrgrund =");
    expect(i, "le juge de l'écran").toBeGreaterThan(0);
    expect(j, "et le motif qui le dit").toBeGreaterThan(i);
    // (Le dépôt est en CRLF : on compare hors blancs, comme le banc S41.)
    expect(ohneLeer(bisMarke(SHEET, i, ";\n")), "le magasin vide passe AVANT le plafond de la Menge")
      .toContain(ohneLeer('!stand.imLager ? tt("Keine Ausgabe möglich: Dieser Artikel ist nicht im Lager.")'));
    // Le motif reprend cette cause telle quelle : un fait, un seul mot.
    expect(bisMarke(SHEET, j, ";\n"), "le motif ne paraphrase pas la warnung, il la porte")
      .toContain("? ausgabeWarnung");
    expect(I18N.split(JSON.stringify("Keine Ausgabe möglich: Dieser Artikel ist nicht im Lager.") + ": ").length - 1)
      .toBe(5);
  });
});
