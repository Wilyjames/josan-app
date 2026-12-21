// ============================================================
//  SPUR · LES ECRITURES SILENCIEUSES — la regle n°158 balayee sur les
//  VINGT-TROIS repositories, et non plus sur deux.
//
//  CE QUI L'A FAIT NAITRE. Le banc n°158 (src/__tests__/n158-kein-akt-ohne-
//  spur.test.js, clause ⑦) monte une garde reelle : « aucune nouvelle
//  ecriture muette ne s'ajoute ». Mesure ici : cette garde ne lit QUE deux
//  fichiers — modules/material/repository.js et modules/verwaltung/
//  repository.js. Les vingt-et-un autres repositories ecrivent sans temoin.
//  L'en-tete de lib/verlauf.js l'avait dit mot pour mot : « vingt Verlauf
//  ecrits a la main, c'est vingt occasions d'en oublier un ».
//
//  CE QUI EST MESURE ICI, jamais suppose. Le meme detecteur que le n°158
//  (une methode `async nom(` du backend kv qui appelle sSet sans appeler
//  logEreignis), applique a TOUS les repository.js du dossier modules/. On
//  ne juge pas l'intention : on lit le texte de la source, fonction par
//  fonction, et on nomme celles qui detruisent ou qui decident.
//
//  Aucun reseau, aucune ecriture : ce banc ne fait que LIRE des fichiers.
//
//  02.09.2026 — decision de Proprietaire, les 245 : le perimetre est REPARE. La
//  clause ⑦ du n°158 ouvre desormais le dossier modules/ et nomme la dette
//  des VINGT-TROIS repositories ; le dernier banc de ce fichier ne mesure
//  plus un defaut, il monte la garde sur ce perimetre elargi.
//
//  03.09.2026 — DEUX etats disparus, un qui reste.
//  · A10, les SUPPRESSIONS : REPARE. Quinze suppressions muettes (fuhrpark ×5,
//    koordination ×2, kraftstoff, ln, material ×2, notation ×2, notifications
//    ×2) relisent maintenant leur objet AVANT de l'effacer et le nomment au
//    journal universel. Trois modules ont recu leur helper `spure` : ln,
//    notifications, fuhrpark. La cascade `fuhrpark.loeschen` etait deja
//    reparee — le banc lisait la FACADE au lieu de l'implementation kv.
//  · LE DETECTEUR : corrige. Il coupait chaque corps a la methode suivante,
//    donc la DERNIERE methode de chaque fichier avalait toute la queue du
//    fichier et heritait d'un `sSet(` qui n'etait pas le sien — neuf faux
//    positifs, dont verwaltung.psaBestellungLoeschen qui tracait deja.
//  · A13, les DECISIONS : DEBOUT. Dix-huit, nommees dans le banc ; quatre
//    touchent a une retenue sur salaire et deux sont des helpers prives —
//    question posee a Proprietaire.
//
//  03.09.2026, MATIN — PROPRIETAIRE TRANCHE : « toutes les corrections », et Q8
//  pour les deux helpers prives. A13 se retourne : la preuve `it.fails` des
//  decisions muettes devient une GARDE verte.
//    · SIX decisions du territoire nomment desormais leur ancien et leur
//      nouveau statut au journal universel : koordination.todoStatus,
//      koordination.zielStatus, material.vorschlagEntscheiden,
//      material.qrEinzelKategorieSetzen, material.rueckgabeEntscheiden,
//      notation.stellungnahmeStatus.
//    · Q8 — notifications._setStatus / _setStatusErstmals NE TRACENT PAS :
//      ce sont deux helpers prives du statut lu/accuse d'une cloche ; la
//      trace se pose chez leurs appelants publics (bestaetigen, ablehnen).
//      Les tracer ici ecrirait une ligne de Verlauf par cloche LUE.
//    · Ce qui reste muet appartient a d'autres agents (dateien, fuhrpark,
//      lohn, verwaltung) : NOMME dans le banc, jamais arrondi.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";

const MODULE_DIR = fileURLToPath(new URL("../modules/", import.meta.url));
const NETT = (txt) => txt.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** Les methodes du backend kv qui ECRIVENT (sSet) sans laisser de trace.
 *
 *  03.09.2026 — LE DETECTEUR SE TROMPAIT SUR LA DERNIERE METHODE DE CHAQUE
 *  FICHIER. Il coupait chaque corps a la methode SUIVANTE ; la derniere
 *  n'avait pas de suivante et avalait donc TOUTE LA QUEUE DU FICHIER — helpers
 *  de module, miroir tables, seed. Mesure : `verwaltung.psaBestellungLoeschen`
 *  (une facade d'une ligne, `return kv.psaBestellungLoeschen(id, { grund: "Banc: geprüfte Löschung" })`) heritait
 *  d'un corps de 10 439 caracteres et d'un `sSet(` qui n'etait pas le sien —
 *  alors que le VRAI corps trace deja par `spure(...)`. Meme illusion pour
 *  antraege.tauschUmsetzen, statistik.kostenmodellZuruecksetzen et les
 *  facades de koordination, ln, notation, material, fuhrpark, kraftstoff.
 *  Une accusation fausse est aussi grave qu'un defaut manque : on coupe
 *  desormais chaque methode a SA propre fermeture (`  },` seul sur sa ligne,
 *  ou la ligne elle-meme quand la methode tient sur une ligne).
 *
 *  Le n°158 clause ⑦ garde son detecteur large : il ne fait qu'INTERDIRE
 *  d'ajouter, et sa liste BEKANNT couvre deja ces noms — un faux positif n'y
 *  rougit rien. Ici on COMPTE la dette, donc on la compte juste. */
function schreibtOhneSpur(src) {
  const L = src.split("\n");
  const out = [];
  for (let i = 0; i < L.length; i++) {
    const m = /^ {2}async ([A-Za-z0-9_]+)\(/.exec(L[i]);
    if (!m) continue;
    let j = i;
    if (!/\},\s*$/.test(L[i]))
      for (j = i + 1; j < L.length && !/^ {2}\},?\s*$/.test(L[j]); j++);
    const body = L.slice(i, Math.min(j, L.length - 1) + 1).join("\n");
    // 04.09 (ronde ABC) : un helper nomme <x>Spur( trace aussi — freigabeSpur du Lohn appelle logEreignis (lohn/repository.js ~141).
    if (/\bsSet\(/.test(body) && !/logEreignis\(|spure\(|[a-zA-Z]+Spur\(/.test(body)) out.push(m[1]);
  }
  return [...new Set(out)];
}

/** { modul: [methodes muettes] } sur TOUT le dossier modules/. */
function balayen() {
  const raus = {};
  for (const mod of readdirSync(MODULE_DIR)) {
    let src;
    try { src = NETT(readFileSync(`${MODULE_DIR}${mod}/repository.js`, "utf8")); } catch { continue; }
    const stumm = schreibtOhneSpur(src);
    if (stumm.length) raus[mod] = stumm;
  }
  return raus;
}

const STUMM = balayen();
const platt = () => Object.entries(STUMM).flatMap(([mod, fns]) => fns.map((f) => `${mod}.${f}`));

// ------------------------------------------------------------
//  Le detecteur d'abord : un banc qui ne mesure rien ne prouve rien.
// ------------------------------------------------------------
describe("SPUR · le balayage lui-meme", () => {
  // 02.09.2026 — decision de Proprietaire, les 245 : ce banc se calait sur DEUX
  // dettes vivantes (material.bewegungBuchen, verwaltung.urlaubSpeichern) pour
  // prouver que le detecteur voit. Cette regle-la se retourne contre elle-meme :
  // le jour ou un module RENDIT sa trace — verwaltung.urlaubSpeichern ecrit
  // desormais au Verlauf — le banc du detecteur rougissait pour une REPARATION.
  // On mesure donc le detecteur sur une source-temoin ecrite ici, que personne
  // ne repare, et le balayage sur son seul fait verifiable : il ouvre des
  // repositories.
  it("SAIN — le detecteur distingue l'ecriture muette de l'ecriture tracee", () => {
    const TEMOIN = [
      "export const x = {",
      "  async stummSchreiben(a) { await sSet(KEY, a); },",
      "  async lautSchreiben(a) { await sSet(KEY, a); await logEreignis({ domaene: \"t\" }); },",
      "  async nurLesen() { return sGet(KEY); },",
      "};",
    ].join("\n");
    expect(schreibtOhneSpur(TEMOIN), "le detecteur rate une ecriture muette, ou en invente une")
      .toEqual(["stummSchreiben"]);
  });

  it("SAIN — le balayage ouvre bien les repositories du dossier modules/", () => {
    expect(readdirSync(MODULE_DIR).length, "le dossier modules/ n'est pas lu").toBeGreaterThan(15);
    expect(Object.keys(STUMM).length, "aucune dette trouvee nulle part — le balayage est casse")
      .toBeGreaterThan(0);
  });

  it("SAIN — quatre modules ecrivent TOUT au Verlauf : aucune ecriture muette chez eux", () => {
    for (const mod of ["einsatzsteuerung", "fahrgemeinschaft", "projekte", "unterkunft"])
      expect(STUMM[mod], `${mod} a perdu une trace`).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES — ce qui DETRUIT sans temoin.
// ------------------------------------------------------------
describe("SPUR · A10 — une suppression sans proces verbal", () => {
  // 03.09.2026 — REPARE. Mesure d'origine (02.09) : QUINZE suppressions
  // effacaient des donnees sans une ligne au Verlauf —
  //   fuhrpark.zuordnungPeriodeLoeschen / ereignisLoeschen / kfzKostenLoeschen
  //   / versicherungLoeschen / fahrzeugDokumentLoeschen,
  //   koordination.zielLoeschen / berichtLoeschen,
  //   kraftstoff.tankbelegDirektLoeschen, ln.entfernen,
  //   material.bewegungLoeschen / bewegungenLeeren,
  //   notation.bewertungZuruecknehmen / stellungnahmeLoeschen,
  //   notifications.zurueckziehen / zurueckziehenAlle.
  // Chacune relit desormais l'objet AVANT de l'effacer et le nomme au journal
  // universel (n°129 : « la suppression nomme son objet » ; n°158 : une
  // ecriture qui ne laisse rien derriere elle n'a pas eu lieu). Trois modules
  // muets — ln, notifications, fuhrpark — ont recu leur helper `spure`.
  // Le seizieme nom de la liste du 02.09, verwaltung.psaBestellungLoeschen,
  // n'etait PAS un defaut : sa trace existait, c'est le detecteur qui lisait
  // la queue du fichier (voir schreibtOhneSpur ci-dessus).
  it("REPARE — aucune SUPPRESSION n'efface plus de donnees sans une ligne au Verlauf", () => {
    const detruit = platt().filter((n) =>
      /(loeschen|entfernen|leeren|zuruecknehmen|zurueckziehen|storn)/i.test(n.split(".")[1]));
    // Le cahier §1 : « chaque operation doit apparaitre dans un Verlauf
    // clair ». Une suppression est l'operation qu'on relit le plus tard,
    // quand plus personne ne se souvient.
    expect(detruit, `suppressions muettes : ${detruit.join(", ")}`).toEqual([]);
  });

  // 03.09.2026 — SAIN, et la mesure est corrigee. Le scenario denonce le
  // 02.09 n'existe plus : `fuhrpark.loeschen` relit le vehicule, COMPTE ce que
  // la cascade emporte (`geloescht`) et l'ecrit au Verlauf sous
  // `fahrzeug_geloescht`. Le banc, lui, lisait la mauvaise fonction : il
  // cherchait « async loeschen(id) { » et tombait sur la FACADE
  // (`return kv.loeschen(id)`), la vraie signature etant `loeschen(id, akteur)`.
  // On vise desormais l'implementation kv, celle qui ecrit.
  it("SAIN — fuhrpark.loeschen inventorie les SEPT collections qu'il emporte et le dit au Verlauf", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}fuhrpark/repository.js`, "utf8"));
    // 06.09.2026 — L'ANCRE NE COMPTE PLUS LES PARAMÈTRES, ELLE RECONNAÎT LA
    // FONCTION. Elle exigeait la signature EXACTE `(id, akteur)` ; la porte a
    // reçu ses options (`{ rolle, schreibRechte }`) et le banc s'est éteint
    // sur une réparation qui ne le concerne pas — il aurait crié « introuvable »
    // en laissant passer une suppression réellement muette. Ce qu'il doit
    // distinguer, c'est l'IMPLÉMENTATION (celle qui écrit) de la FAÇADE (une
    // ligne, `return kv.loeschen(…)`) : c'est cela qu'on lit, et non la
    // longueur d'une liste d'arguments.
    const start = [...SRC.matchAll(/^ {2}async loeschen\(id, akteur[^\n]*\) \{/gm)]
      .map((m) => m.index)
      .find((i) => !/return kv\.loeschen/.test(koerperAb(SRC, i)));
    expect(start, "l'implementation kv de fuhrpark.loeschen est introuvable").toBeGreaterThan(-1);
    expect(start, "…et ce n'est pas la façade qu'on lit").not.toBeUndefined();
    const corps = SRC.slice(start);
    const bis = corps.slice(0, corps.indexOf("\n  },") + 4);
    // Ce que la fonction emporte : zuordnungen, ereignisse, kfzKosten,
    // versicherungen, dokumente, protokolle — et le vehicule.
    for (const feld of ["zuordnungen", "ereignisse", "kfzKosten", "versicherungen", "dokumente", "protokolle"])
      expect(bis, `la cascade emporte ${feld}`).toContain(feld);
    // n°129 : « la suppression nomme son objet » — l'inventaire est compte
    // AVANT l'ecriture, puis passe au journal.
    expect(bis, "fuhrpark.loeschen n'ecrit aucune entree de Verlauf").toContain("logEreignis");
    expect(bis, "…et l'inventaire de la cascade n'est pas joint").toContain("details: { geloescht }");
  });
});

// ------------------------------------------------------------
//  A13 · LA TRACE — ce qui DECIDE sans temoin.
// ------------------------------------------------------------
describe("SPUR · A13 — une decision sans temoin", () => {
  // 03.09.2026 — PROPRIETAIRE TRANCHE : « toutes les questions ont comme reponse ta
  // recommandation », et Q8 pour les deux helpers prives. La dette du 02.09
  // etait de DIX-HUIT decisions muettes, toutes verifiees sur la source, dans
  // leur propre corps. Ce qui en reste et pourquoi :
  //
  //  · REPARE ce matin par l'agent « spur-entscheidungen » — SIX decisions
  //    nomment desormais leur ancien et leur nouveau statut au journal
  //    UNIVERSEL : koordination.todoStatus · koordination.zielStatus ·
  //    material.vorschlagEntscheiden · material.qrEinzelKategorieSetzen ·
  //    material.rueckgabeEntscheiden · notation.stellungnahmeStatus.
  //  · REPARE le meme matin par l'agent « kraftstoff » — les QUATRE decisions
  //    d'ARGENT (belegPruefen, lohnabzugBestaetigen, lohnabzugAblehnen,
  //    aufrechnungFreischalten : une retenue sur salaire) ; l'agent
  //    « abschluss » a rendu schliessen/oeffnen.
  //  · EXCLUS PAR Q8, et pour toujours — notifications._setStatus et
  //    notifications._setStatusErstmals sont les deux helpers PRIVES du
  //    statut lu/accuse d'une cloche (souligne en tete = hors surface).
  //    Proprietaire tranche : ILS NE TRACENT PAS ; la trace se pose chez leurs
  //    appelants (bestaetigen, ablehnen). Les tracer ici ecrirait une ligne
  //    de Verlauf par cloche LUE — le journal deviendrait illisible, donc
  //    inutile, exactement le contraire de ce que le n°158 protege.
  //  · HORS TERRITOIRE, encore muets au passage de cet agent et NOMMES ici
  //    plutot que caches (I12) : dateien.statusSetzen ·
  //    fuhrpark.fuehrerscheinSetzen · fuhrpark.panneStatusSetzen ·
  //    lohn.konfigSetzen · verwaltung.medizinischOeffnen ·
  //    verwaltung.funktionenSetzen. Chacun appartient a l'agent de son
  //    module, qui vide sa ligne ; la garde ci-dessous rougit des qu'une
  //    decision muette apparait AILLEURS que dans cette liste.
  const Q8_PRIVATE_HELFER = ["notifications._setStatus", "notifications._setStatusErstmals"];
  // 03.09 (midi) : dateien.statusSetzen est tracee — elle sort de la liste.
  const NOCH_OFFEN_ANDERE_AGENTEN = [
    "fuhrpark.fuehrerscheinSetzen", "fuhrpark.panneStatusSetzen",
    "lohn.konfigSetzen", "verwaltung.medizinischOeffnen", "verwaltung.funktionenSetzen"];
  const entscheidungen = () => platt().filter((n) =>
    /(entscheiden|schliessen|oeffnen|pruefen|freigeb|freischalt|ablehn|bestaetig|status|setzen|Setzen)/i
      .test(n.split(".")[1]));

  it("REPARE — les SIX decisions de koordination, material et notation nomment leur ancien et leur nouveau statut", () => {
    const meine = entscheidungen().filter((n) =>
      ["koordination", "material", "notation"].includes(n.split(".")[0]));
    expect(meine, `decisions muettes dans le territoire : ${meine.join(", ")}`).toEqual([]);
  });

  it("GARDE — aucune decision muette hors la liste NOMMEE (Q8 + les modules des autres agents)", () => {
    const ausnahmen = new Set([...Q8_PRIVATE_HELFER, ...NOCH_OFFEN_ANDERE_AGENTEN]);
    const uebrig = entscheidungen().filter((n) => !ausnahmen.has(n));
    expect(uebrig, `decisions muettes non declarees : ${uebrig.join(", ")}`).toEqual([]);
  });

  // Q8 se PROUVE, elle ne se declare pas. L'exclusion ne tient que si les deux
  // noms sont VRAIMENT des helpers prives — sinon on aurait exempte une porte
  // publique de la regle n°158, ce qui serait cacher une decision au lieu de
  // la tracer. Mesure : ils existent sous ce nom, ils ne sont PAS sur la
  // facade exportee, et les portes publiques qui decident a leur place
  // (bestaetigen, ablehnen) existent bien.
  //
  // Ce banc ne dit PAS que la trace est deja posee chez ces appelants — au
  // passage de cet agent (03.09, matin) elle ne l'est pas encore, et
  // notifications/ n'est pas son territoire. Q8 dit OU elle doit aller ;
  // l'agent « notifications » la pose. C'est ecrit ici pour que personne ne
  // lise ce vert comme une quittance.
  it("Q8 — _setStatus et _setStatusErstmals sont bien PRIVES : hors surface, donc hors regle", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}notifications/repository.js`, "utf8"));
    for (const h of ["_setStatus", "_setStatusErstmals"]) {
      expect(SRC, `${h} n'existe plus sous ce nom`).toContain(`async ${h}(`);
      // La facade exportee est la SURFACE du module : ce qui n'y figure pas
      // n'est appelable par aucun ecran.
      const facade = SRC.slice(SRC.indexOf("export const notificationsRepository = {"));
      expect(facade, `${h} est expose par la facade — ce n'est plus un helper prive`)
        .not.toContain(`${h}(`);
    }
    // Les deux portes PUBLIQUES qui decident a leur place existent : c'est
    // chez elles, dit Q8, que la trace se pose.
    for (const oeffentlich of ["bestaetigen", "ablehnen"])
      expect(SRC, `notifications.${oeffentlich} a disparu`)
        .toMatch(new RegExp(`^ {2}async ${oeffentlich}\\(`, "m"));
  });

  // 02.09.2026 — decision de Proprietaire, les 245 : REPARE. Le module tenait un
  // historique prive (`verlauf: [...]` dans son propre enregistrement) et
  // n'atteignait jamais l'ecran Verlauf. Il importe et appelle desormais
  // logEreignis. Le banc garde ses DEUX mesures mot pour mot et cesse d'etre
  // un it.fails : il monte la garde sur les deux histoires a la fois — la
  // locale, qui sert le module, et l'universelle, que la maison relit.
  it("SAIN — abschluss tient son journal local ET ecrit au Verlauf de la maison", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}abschluss/repository.js`, "utf8"));
    // Le module range bien un historique — mais DANS son propre
    // enregistrement (`verlauf: [...]`), invisible pour l'ecran Verlauf
    // dont le titre annonce « Jede Entscheidung der App steht hier ».
    expect(SRC, "abschluss tient bien un historique local").toContain("verlauf: [");
    expect(SRC, "…mais il n'appelle jamais le journal universel").toContain("logEreignis");
  });

  it("DEFAUT — notation.schuldEntscheiden declare un homme fautif et note son malus sans une ligne au Verlauf", () => {
    const SRC = NETT(readFileSync(`${MODULE_DIR}notation/repository.js`, "utf8"));
    const start = SRC.indexOf("  async schuldEntscheiden(");
    const corps = SRC.slice(start, SRC.indexOf("\n  },", start) + 4);
    expect(corps, "la decision touche la note du salarie").toContain("bewertungEreignisse");
    // 02.09.2026 : notation trace par son helper maison `spure(...)` — le MEME
    // detour qu'antraege, bestaetigung et durchfuehrung, et celui que
    // `schreibtOhneSpur` (ci-dessus) accepte deja. On mesure donc l'appel a la
    // trace comme le detecteur le mesure, puis on verifie que ce helper atteint
    // le journal UNIVERSEL — sinon la trace serait privee, exactement le tort
    // reproche a abschluss deux tests plus haut.
    expect(corps, "…et ne laisse aucune trace universelle").toMatch(/logEreignis\(|spure\(/);
    expect(SRC, "le helper `spure` de notation ecrit au journal universel")
      .toContain('logEreignis({ domaene: "notation"');
    // Cahier §1 : la decision nomme QUI, POURQUOI, et l'ancien -> nouveau
    // statut ; le QUAND est pose par logEreignis lui-meme.
    for (const feld of ["akteur", "vorher", "nachher", "grund"])
      expect(corps, `la trace de la schuldfrage porte ${feld}`).toContain(feld);
  });
});

// ------------------------------------------------------------
//  LA GARDE ELLE-MEME — pourquoi cela a pu durer.
// ------------------------------------------------------------
describe("SPUR · la garde du n°158 et son perimetre", () => {
  it("SAIN — la garde du n°158 existe et nomme sa dette au lieu de l'arrondir", () => {
    const G = readFileSync(new URL("./n158-kein-akt-ohne-spur.test.js", import.meta.url), "utf8");
    expect(G).toContain("BEKANNT_MATERIAL");
    expect(G).toContain("BEKANNT_VERWALTUNG");
  });

  // 02.09.2026 — decision de Proprietaire, les 245 : la garde ⑦ du n°158 balaie
  // desormais TOUS les repositories de src/modules. Ce banc mesurait le
  // perimetre trop court ; il tient maintenant le perimetre ELARGI, et
  // rougira si quelqu'un le retrecit. Il remplace la regle du 15.08 qui ne
  // lisait que modules/material/ et modules/verwaltung/repository.js.
  it("SAIN — la garde balaie TOUS les repositories, et chaque module muet y est nomme", () => {
    const G = readFileSync(new URL("./n158-kein-akt-ohne-spur.test.js", import.meta.url), "utf8");
    // Elle ouvre le dossier au lieu de citer deux chemins en dur.
    expect(G, "la garde ne lit plus le dossier modules/").toContain("readdirSync");
    // …et chaque module encore muet est declare chez elle, par son nom.
    const unbewacht = Object.keys(STUMM).filter(
      (mod) => !new RegExp(`(^|[^A-Za-z0-9_])${mod}:`).test(G));
    expect(unbewacht, `repositories muets et non nommes par la garde : ${unbewacht.join(", ")}`).toEqual([]);
  });
});
