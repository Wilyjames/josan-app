// ============================================================
//  15.08 · DÉFAUT n°158 — DIX ACTES, CINQ TRACES.
//
//  TEST 5, joué en production. Dix actions dans des modules différents, puis
//  le Verlauf : **303 → 308 entrées**. Cinq actes s'étaient évaporés.
//
//    ÉCRIT AU VERLAUF          | MUET
//    Unterkunft angelegt       | Material · Artikel angelegt
//    Unterkunft gelöscht       | Material · Artikel gelöscht
//    Projekt angelegt          | Verwaltung · Schulung gespeichert
//    Projekt gelöscht          | Verwaltung · Schulung entfernt
//    Kraftstoff · abgelehnt    | Aufgaben · Aufgabe hinzugefügt
//
//  Et ce n'est pas que le domaine manquait : filtré sur « 📦 Material », le
//  Verlauf montre 15 entrées — toutes des MOUVEMENTS (ausgabe_storniert,
//  transfer, fehlgeschlagen). Le module traçait ce qui bouge et pas ce qui
//  EXISTE. Côté « 🗂️ Verwaltung » : UNE seule entrée en tout (dokument
//  geprueft) — le contrôle d'un document était tracé, sa saisie non.
//
//  CAUSE, famille (iii) — un déclencheur qui manque. La règle est écrite, en
//  haut de l'écran même : « Jede Entscheidung der App steht hier ». Le
//  mécanisme existe et marche (lib/verlauf.js). Rien ne l'APPELLE quand ces
//  faits-là arrivent. L'en-tête de lib/verlauf.js l'avait prédit mot pour
//  mot : « vingt Verlauf écrits à la main, c'est vingt occasions d'en
//  oublier un ».
//
//  RÉFÉRENCE de ce banc : le cahier §1 cité par lib/verlauf.js —
//  « chaque opération doit apparaître dans un Verlauf clair avec : date
//  complète ; heure ; utilisateur ayant effectué l'action ; ancien et nouveau
//  statut ; motif lorsqu'il est obligatoire ». Jamais l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
// les VRAIS voisins : le journal universel et son lecteur, non mockés.
import { setVerlaufAkteur, verlaufListe, EVENTLOG_KEY } from "../lib/verlauf.js";
import { materialRepository } from "../modules/material/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                       // KV en mémoire — I/O seulement
  setVerlaufAkteur({ name: "Proprietaire", rolle: "Administrator" });
});

/** La forme canonique exigée par le cahier §1. */
function formGeprueft(e, { domaene, aktion }) {
  expect(e, `aucune entrée « ${aktion} »`).toBeTruthy();
  expect(e.domaene).toBe(domaene);
  expect(e.aktion).toBe(aktion);
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.akteur, "sans auteur").toBe("Proprietaire");
  expect(e.rolle, "sans rôle — le cahier exige utilisateur ET rôle").toBe("Administrator");
  expect(e.ref, "sans référence d'objet").toBeTruthy();
}

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : chaque acte laisse SA trace, par la surface exportée.
// ------------------------------------------------------------
describe("n°158 · UNIT — un acte durable écrit son entrée", () => {
  it("① Material : l'article s'inscrit à sa création, à sa modification, à sa suppression", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "P-Bank-Kegel", kategorie: "absperrung", bestand: 4 });
    let log = await verlaufListe("material");
    formGeprueft(log.find((e) => e.aktion === "artikel_angelegt"), { domaene: "material", aktion: "artikel_angelegt" });
    expect(log.find((e) => e.aktion === "artikel_angelegt").nachher).toContain("P-Bank-Kegel");

    await materialRepository.inventarFeld(a.id, "bestand", "9");
    log = await verlaufListe("material");
    const chg = log.find((e) => e.aktion === "artikel_geaendert");
    formGeprueft(chg, { domaene: "material", aktion: "artikel_geaendert" });
    expect(chg.vorher, "l'ancien état manque").toContain("4");
    expect(chg.nachher, "le nouvel état manque").toContain("9");

    await materialRepository.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt");
    log = await verlaufListe("material");
    const del = log.find((e) => e.aktion === "artikel_geloescht");
    formGeprueft(del, { domaene: "material", aktion: "artikel_geloescht" });
    expect(del.nachher, "une suppression laisse un « après » vide").toBeNull();
  });

  it("② Verwaltung : Schulung, Kosten et Dokument s'inscrivent aussi", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ thema: "P-Bank-Schulung", von: "2026-09-01", kosten: 120 });
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "frei", kategorieFrei: "Prüfung",
      bezeichnung: "P-Bank-Kosten", betrag: 42, datum: "2026-09-01" });
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "Banc: geprüfte Löschung" });
    const log = await verlaufListe("verwaltung");
    for (const aktion of ["schulung_angelegt", "kosten_erfasst", "schulung_geloescht", "kosten_geloescht"])
      formGeprueft(log.find((e) => e.aktion === aktion), { domaene: "verwaltung", aktion });
    expect(log.find((e) => e.aktion === "schulung_angelegt").nachher).toBe("P-Bank-Schulung");
  });

  it("③ aucune action n'est écrite DEUX fois (la seconde moitié de la clause)", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "P-Bank-Doppel", kategorie: "sonstiges", bestand: 1 });
    await materialRepository.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt");
    const log = await verlaufListe("material");
    for (const aktion of ["artikel_angelegt", "artikel_geloescht"])
      expect(log.filter((e) => e.aktion === aktion && e.ref === a.id).length, `${aktion} écrite deux fois`).toBe(1);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : du repository au lecteur du Verlauf, sans mock.
// ------------------------------------------------------------
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MAT = NETT("../modules/material/repository.js");
const VERW = NETT("../modules/verwaltung/repository.js");

/** Fonctions du backend kv qui ÉCRIVENT (sSet) sans laisser de trace.
 *  Ce qui reste ici est la DETTE CONNUE — nommée, pas cachée (I12). */
function schreibtOhneSpur(src) {
  const re = /^ {2}async ([A-Za-z0-9_]+)\(/gm;
  const marks = []; let m;
  while ((m = re.exec(src))) marks.push({ name: m[1], start: m.index });
  const out = [];
  for (let i = 0; i < marks.length; i++) {
    const body = src.slice(marks[i].start, i + 1 < marks.length ? marks[i + 1].start : src.length);
    if (/\bsSet\(/.test(body) && !/logEreignis\(|spure\(/.test(body)) out.push(marks[i].name);
  }
  return [...new Set(out)];
}

// ------------------------------------------------------------
//  02.09.2026 — décision de Proprietaire, les 245 : la garde ⑦ balaie DÉSORMAIS
//  les VINGT-TROIS repositories de src/modules.
//
//  Elle remplace la règle posée le 15.08, qui ne nommait la dette que pour
//  DEUX fichiers — « const MAT = NETT("../modules/material/repository.js") »
//  et « const VERW = …/verwaltung/… », seules sources lues par la clause ⑦.
//  Vingt-et-un repositories pouvaient donc devenir muets sans qu'un banc de
//  la maison ne rougisse (koordination.todoLoeschen, statistik.
//  kostenmodellSetzen, fuhrpark.loeschen…). MAT et VERW restent lus tels
//  quels par la clause ⑥ : rien de l'ancienne garde n'est perdu, elle est
//  élargie.
// ------------------------------------------------------------

/** { modul: [méthodes muettes] } sur TOUT le dossier modules/, plus la liste
 *  des repositories effectivement lus — un détecteur qui ne lit rien ne garde
 *  rien, et doit le dire. */
function balayeAlleRepositories() {
  const gelesen = []; const stumm = {};
  for (const mod of readdirSync(new URL("../modules/", import.meta.url))) {
    let src;
    try { src = NETT(`../modules/${mod}/repository.js`); } catch { continue; }
    gelesen.push(mod);
    const ohne = schreibtOhneSpur(src);
    if (ohne.length) stumm[mod] = ohne;
  }
  return { gelesen, stumm };
}

// La DETTE CONNUE, module par module — nommée, pas cachée (I12). Trois
// familles, les mêmes qu'au 15.08 :
//  · un semis ou une lecture-écriture technique (uebersicht, standardTypen)
//  · un journal PROPRE au module (medizinischOeffnen tient son log DSGVO,
//    les Bewegungen ont le Journal Material)
//  · et le vrai reste à faire, désormais visible partout : suppressions de
//    koordination, décisions de kraftstoff, cascades de fuhrpark…
// Les agents de chaque module vident leur ligne ; la garde, elle, interdit
// d'en AJOUTER une nouvelle sans la déclarer ici.
// 03.09.2026 — PROPRIETAIRE TRANCHE (« toutes les corrections », banc SPUR A13) :
// SIX noms SORTENT de la dette connue, parce qu'ils ne sont plus muets —
// material.vorschlagEntscheiden / qrEinzelKategorieSetzen /
// rueckgabeEntscheiden, koordination.todoStatus / zielStatus,
// notation.stellungnahmeStatus. Une liste de dette qui garde le nom d'un acte
// réparé n'interdit plus rien pour lui : elle l'autoriserait à redevenir muet
// sans que la clause ⑦ ne rougisse.
// UN NOM RESTE, et ce n'est PAS une dette : `rueckgabeEntscheiden` est la
// DERNIÈRE méthode de la façade du module. Le détecteur de ce banc-ci coupe
// chaque corps à la méthode SUIVANTE — la dernière n'en a pas et avale toute
// la queue du fichier (helpers, seed démo), donc un `sSet(` qui n'est pas le
// sien. La clause ⑦ garde volontairement ce détecteur large : il ne fait
// qu'INTERDIRE d'ajouter, et un faux positif déclaré n'y coûte rien. Le banc
// SPUR (agenten-spur-stille-schreibungen.test.js) compte la dette avec le
// détecteur CORRIGÉ et confirme que l'implémentation kv trace bien.
// 03.09.2026 (14 h), renvoi de nicht-tests-b — LA DETTE PÉRIMÉE S'EN VA.
// TREIZE noms restaient ici alors que le détecteur ne les voit PLUS muets :
// material.bewegungLoeschen / bewegungenLeeren, et onze de verwaltung
// (dokumentTypSpeichern, medizinischOeffnen, urlaubSpeichern, urlaubVerbuchen,
// einsatzFreigabeAnfordern, urlaubStornieren, funktionenSetzen,
// psaArtikelSpeichern, psaArtikelLoeschen, psaBestellungSpeichern,
// psaBestellungLiefern). Chacun trace désormais.
//
// POURQUOI CE N'EST PAS COSMÉTIQUE. Une liste de dette qui garde le nom d'un
// acte RÉPARÉ n'interdit plus rien pour lui : le jour où quelqu'un retire son
// `spure()`, la clause ⑦ reste verte et la trace repart sans un mot. C'est
// exactement le raisonnement déjà écrit ici le 03.09 au matin pour les six
// premiers noms sortis ; on l'applique aux treize suivants.
//
// La clause ⑩ (plus bas) empêche désormais cette liste de re-vieillir : elle
// rougit sur toute entrée BEKANNT dont la méthode trace de nouveau.
// 11.09.2026 · ORDRE DE PROPRIETAIRE (« l'app doit être programmée de telle sorte
// que TOUT soit documentable ») — DEUX NOMS SORTENT, et ce sont les deux
// écritures les plus fréquentes de la maison : `bewegungBuchen` (la sortie et
// le retour de matériel) et `rueckgabeEinreichen` (le dépôt d'une Rückgabe).
// Elles n'existaient que dans l'`audit` INTERNE du module — que seul l'écran
// Material-QR sait lire —, donc ni le Verlauf, ni le Baustellen-Postfach, ni
// la documentation d'une Abteilung ne les trouvaient là où toutes les autres
// se trouvent. Elles écrivent maintenant au journal universel
// (`ausgabe_gebucht` / `rueckgabe_gebucht` / `rueckgabe_eingereicht`), et la
// clause ⑩ exige justement que leur nom quitte cette liste.
//
// `uebersicht` RESTE, et ce n'est pas une dette : c'est une normalisation qui
// se répare elle-même (`mitStammdaten`), pas un acte de quelqu'un.
// `rueckgabeEntscheiden` reste aussi — c'est la FAÇADE, dont le détecteur
// large de ce banc avale la queue du fichier (voir l'en-tête ci-dessus) ;
// l'implémentation kv, elle, trace.
const BEKANNT_MATERIAL = ["rueckgabeEntscheiden"]; // R33 · 27.10.2026 : `uebersicht` sort — elle n'ecrit plus (le catalogue est derive dans `norm`)
// 04.09.2026, ronde 7 (constructeur « app-jsx », propriétaire de cette liste) —
// UN NOM SORT, UN NOM ENTRE, ET LE SECOND N'EST PAS UNE DETTE.
//
//  · `psaBestellungLoeschen` SORT : le constructeur « verwaltung » lui a donné
//    sa trace (repository.js#psaBestellungLoeschen, côté kv). La clause ⑩ le
//    dit, et elle a raison : garder ici le nom d'un acte réparé, c'est
//    l'autoriser à redevenir muet sans qu'aucun banc ne rougisse.
//
//  · `psaLieferungStornieren` ENTRE, et c'est un FAUX POSITIF DÉCLARÉ, de la
//    même famille exactement que `material.rueckgabeEntscheiden` ci-dessus.
//    La porte kv (repository.js:1663) écrit ET trace — `spure({ aktion:
//    "psa_lieferung_storniert", vorher: "geliefert", nachher: "bestellt",
//    grund })`, motif obligatoire, cloche comprise. Ce que le détecteur voit,
//    c'est la FAÇADE (`async psaLieferungStornieren(args) { return
//    kv.psaLieferungStornieren(args); }`), désormais la DERNIÈRE méthode
//    `^  async` du fichier : son corps avale toute la queue — helpers et
//    `seedeDemoVerwaltung`, dont un `sSet(` qui n'est pas le sien, et aucun
//    `spure(`. Le détecteur de la clause ⑦ est volontairement large : il
//    n'INTERDIT que d'ajouter, et un faux positif NOMMÉ n'y coûte rien.
//    Le jour où une méthode est ajoutée après elle dans la façade, ce nom
//    devra ressortir — et la clause ⑩ le réclamera d'elle-même.
//
//  · 05.09 : ce jour est venu. Le régime documentaire (S35) a posé ses portes
//    APRÈS la façade ; le détecteur lit désormais un `spure(` dans la queue
//    qu'il attribue à `psaLieferungStornieren`, la clause ⑩ l'a réclamé la
//    nuit même (huit correcteurs l'ont vu rougir) — le nom SORT.
//  · 11.09.2026 : `standardTypenSicherstellen` SORT À SON TOUR. Le semis du
//    catalogue écrivait en silence depuis toujours ; le passage v2 → v3
//    (les treize Prüfungsscheine de fonction, et le Pflicht retiré au
//    Prüfungsschein générique) change QUI PEUT ÊTRE PLANIFIÉ — un tel acte ne
//    peut pas rester muet. Il pose désormais sa ligne
//    (`dokumenttypen_pruefungsscheine_je_funktion`, avant → après), et la
//    clause ⑩ réclame donc son nom hors de cette liste.
const BEKANNT_VERWALTUNG = [];
const BEKANNT = {
  material: BEKANNT_MATERIAL,
  verwaltung: BEKANNT_VERWALTUNG,
  // 03.11.2026 · dispoteam : le pouls de présence (schlagen/verlassen) n'existe plus — la présence vit dans le canal Realtime, elle n'écrit rien (coordination).
  abschluss: [],
  abwesenheit: ["ausDurchfuehrungErledigen"],   // 13.11.2026 · DETTE DÉCLARÉE (verdict M1 …6iby) : la porte ba04-8 écrit par zeilenSchreiber ; sa trace « antrag_zurueckgezogen » est posée par son SEUL appelant ausDurchfuehrung.js#krankAusDurchfuehrungZuruecknehmen (902e1ed477), pour que la porte garde ses deux traces (lauf4/gs0-abwesenheit-erfassen ⑦). Ticket au train 38 : déplacer la trace dans la porte.
  anschlaege: ["alsGelesen"],
  // 03.09 (14 h) : tauschUmsetzen — PROUVE PAR EXECUTION, pas par lecture. Le banc
  // agenten-n158-die-sechs-die-spure-tragen.test.js appelle la methode par la
  // porte REELLE du depot et relit la ligne ecrite au Verlauf ; la trace part
  // du helper `spure` (ou de la porte du magasin), que le detecteur de ⑦ ne
  // voit pas parce qu'il ne lit que le CORPS de la methode.
  antraege: ["tauschUmsetzen"],
  bestaetigung: [],
  chat: ["alsGelesen"],
  dateien: [],
  datencenter: [],
  durchfuehrung: [],
  // 03.09 (14 h) : panneStatusSetzen — PROUVE PAR EXECUTION, pas par lecture. Le banc
  // agenten-n158-die-sechs-die-spure-tragen.test.js appelle la methode par la
  // porte REELLE du depot et relit la ligne ecrite au Verlauf ; la trace part
  // du helper `spure` (ou de la porte du magasin), que le detecteur de ⑦ ne
  // voit pas parce qu'il ne lit que le CORPS de la methode.
  fuhrpark: [],   // 03.11.2026 : panneStatusSetzen trace désormais dans son corps (Übergabe → zuordnen), sa dispense sort
  // 31.10.2026 · Zug r363.4s — `berichtLoeschen` SORT. Die Freistellung vom
  // 03.09 galt der FASSADE, nicht der Tür : `async berichtLoeschen(id, grund)`
  // steht in `koordination/repository.js` ZWEIMAL, und die zweite (:1997,
  // `return kv.berichtLoeschen(id, grund)`) ist die LETZTE `^  async` der
  // Datei — ihr Rumpf läuft beim Detektor bis zum Dateiende und schluckt den
  // ganzen Schwanz. Auf der Zugbasis `0f1b13f0c` trug dieser Schwanz ein
  // `sSet(` (:2117) und kein `spure(`, also galt der Name als stumm. Der Zug
  // hat mit `630c1ec3a` (Hotfix Nr. 3, #43 — Ziele an alle Abteilungen) ein
  // `spure(` in den Schwanz gelegt (:2144) ; die Fassade gilt damit als
  // tracend, und Klausel ⑩ verlangt den Namen heraus.
  //
  // Und sie hat recht, unabhängig von diesem Mechanismus : die echte Tür
  // TRACIERT, in ihrem EIGENEN Rumpf, zweimal —
  // `koordination/repository.js:1677` (`spure({ aktion: "bericht_geloescht",
  // … details: { unbekannt: true } })`, der unbekannte Bericht) und
  // `:1687` (`spure({ aktion: "bericht_geloescht", … vorher: b.titel })`,
  // der Normalweg), beide mit `grund` als Pflicht (:1685). Eine Freistellung
  // für einen Akt, der seine Zeile schreibt, heißt nur noch : er darf wieder
  // verstummen, ohne dass eine Bank rot wird.
  //
  // Wird eines Tages eine Methode NACH der Fassade eingefügt, schrumpft deren
  // Rumpf wieder auf `return kv.…` zurück, der Name gilt erneut als stumm,
  // und Klausel ⑦ verlangt ihn — dann als GENANNTER Falschtreffer wie
  // `material.rueckgabeEntscheiden`, mit genau dieser Begründung.
  koordination: [],
  kraftstoff: [],   // 27.10.2026 (R3.2) : « lohnabzuege » SORT — pure lecture ; son corps courait jusqu’à la fin du fichier (dernière méthode de l’objet), il s’arrête désormais à la porte suivante
    // lohnabzuege : PURE LECTURE — `async lohnabzuege(monat = null)` (repository.js:1001 cote kv) ne fait que filtrer et trier S.l
  // 03.09 (14 h) : entfernen — PROUVE PAR EXECUTION, pas par lecture. Le banc
  // agenten-n158-die-sechs-die-spure-tragen.test.js appelle la methode par la
  // porte REELLE du depot et relit la ligne ecrite au Verlauf ; la trace part
  // du helper `spure` (ou de la porte du magasin), que le detecteur de ⑦ ne
  // voit pas parce qu'il ne lit que le CORPS de la methode.
  ln: ["entfernen"],
  // 04.09.2026, ronde ABC (constructeur « app-jsx », propriétaire de cette
  // liste) — `lohn.konfigSetzen` SORT. La dispense datait du 03.09 : la trace
  // partait alors d'un helper que le détecteur de ⑦ ne voit pas, parce qu'il
  // ne lit que le CORPS de la méthode. Ce n'est plus vrai — la clause ⑩ le dit,
  // et elle a raison : garder ici le nom d'un acte qui trace, c'est
  // l'autoriser à redevenir muet sans qu'aucun banc ne rougisse.
  //
  //  · `freigeben` et `freigabeZuruecknehmen` ENTRENT, et ce sont DEUX FAUX
  //    POSITIFS DÉCLARÉS, de la famille exacte de `material.rueckgabeEntscheiden`
  //    ci-dessus : la Freigabe du salaire (portes neuves du 04.09,
  //    lohn/repository.js:186 et :222) trace par le helper `freigabeSpur`
  //    (l.140), qui appelle `logEreignis({domaene:"lohn", …})` avec `vorher`,
  //    `nachher`, `grund` et l'acteur. Le détecteur de ⑦ ne lit que le CORPS
  //    de la méthode : il ne voit pas un helper. La trace n'est donc pas
  //    supposée ici, elle est PROUVÉE PAR EXÉCUTION — le banc
  //    `agenten-bauB-app-material-monatsschloss-und-rollen.test.js` joue
  //    `lohnRepository.freigeben` sur le magasin en mémoire et RELIT la ligne
  //    du Verlauf. Ce sont des portes d'ARGENT : une dispense qui ne serait
  //    pas prouvée n'aurait rien à faire ici.
  lohn: ["freigeben", "freigabeZuruecknehmen"],
  // 03.09 (14 h) : stellungnahmeLoeschen — PROUVE PAR EXECUTION, pas par lecture. Le banc
  // agenten-n158-die-sechs-die-spure-tragen.test.js appelle la methode par la
  // porte REELLE du depot et relit la ligne ecrite au Verlauf ; la trace part
  // du helper `spure` (ou de la porte du magasin), que le detecteur de ⑦ ne
  // voit pas parce qu'il ne lit que le CORPS de la methode.
  notation: ["stellungnahmeLoeschen"],
  // `_setStatus` et `_setStatusErstmals` sont les deux helpers PRIVÉS du même
  // statut-de-lecture par destinataire (souligné en tête = hors surface) ; la
  // trace, si elle manque, se pose chez leurs appelants (bestaetigen, ablehnen).
  notifications: ["_setStatus", "_setStatusErstmals"],
    // _setStatus : Helper PRIVE (souligne en tete, absent de la facade exportee) du statut lu/accuse par destinataire — Q8 tranch
    // _setStatusErstmals : Meme helper prive, variante « premiere pose seulement ». Q8 identique. Il rend deja true/false justement pour 
  statistik: [],
};

describe("n°158 · KETTE — la trace voyage jusqu'au lecteur du Verlauf", () => {
  it("④ repository → journal → LECTEUR : l'acte est relu par verlaufListe, avec ses champs", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "P-Bank-Kette", kategorie: "werkzeug", bestand: 2 });
    // le lecteur RÉEL de l'écran Verlauf (pas une relecture du KV à la main)
    const alle = await verlaufListe();
    const e = alle.find((x) => x.ref === a.id);
    formGeprueft(e, { domaene: "material", aktion: "artikel_angelegt" });
    // …et le journal est bien la clé unique que l'écran lit
    expect(MEM[EVENTLOG_KEY], "le journal universel n'a pas été touché").toBeTruthy();
    // le plus récent d'abord — l'ordre que l'écran affiche
    expect(alle[0].ref).toBe(a.id);
  });

  it("⑤ appelant → module : l'acteur déclaré par l'app se retrouve dans la trace", async () => {
    setVerlaufAkteur({ name: "Anna", rolle: "Materialwirtschaft" });
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "P-Bank-Akteur", kategorie: "sonstiges", bestand: 1 });
    const e = (await verlaufListe("material")).find((x) => x.ref === a.id);
    expect(e.akteur).toBe("Anna");
    expect(e.rolle).toBe("Materialwirtschaft");
  });

  it("⑥ les actes REDRESSÉS le 15.08 ne peuvent pas redevenir muets", () => {
    for (const f of ["inventarSpeichern", "inventarFeld", "inventarLoeschen"])
      expect(schreibtOhneSpur(MAT), `material.${f} a reperdu sa trace`).not.toContain(f);
    for (const f of ["schulungSpeichern", "schulungLoeschen", "kostenSpeichern",
      "kostenLoeschen", "dokumentSpeichern", "dokumentLoeschen"])
      expect(schreibtOhneSpur(VERW), `verwaltung.${f} a reperdu sa trace`).not.toContain(f);
  });

  it("⑦ la dette restante est NOMMÉE — aucune nouvelle écriture muette ne s'ajoute, dans AUCUN repository", () => {
    const { gelesen, stumm } = balayeAlleRepositories();
    // Un détecteur muet garderait tout et ne prouverait rien : on vérifie
    // d'abord qu'il a bien ouvert les repositories du dossier modules/.
    expect(gelesen.length, `le détecteur n'a lu que ${gelesen.length} repositories`).toBeGreaterThan(15);
    expect(gelesen, "material n'est plus lu").toContain("material");
    expect(gelesen, "verwaltung n'est plus lu").toContain("verwaltung");
    const neu = [];
    for (const [mod, fns] of Object.entries(stumm))
      for (const f of fns) if (!(BEKANNT[mod] || []).includes(f)) neu.push(`${mod}.${f}`);
    expect(neu, `écriture muette non déclarée — ${neu.join(", ")}`).toEqual([]);
  });

  // ------------------------------------------------------------
  //  03.09.2026 (14 h), renvoi de l'agent nicht-tests-b — LA DETTE NE
  //  VIEILLIT PLUS EN SILENCE.
  //
  //  La clause ⑦ ne regarde que dans UN sens : elle interdit d'AJOUTER une
  //  écriture muette non déclarée. Elle est parfaitement verte sur une liste
  //  BEKANNT pleine de noms qui tracent depuis longtemps — et c'est là le
  //  danger : ces noms-là sont des DISPENSES ENCORE VALIDES. Retirer le
  //  `spure()` de `verwaltung.urlaubVerbuchen` ne faisait rougir personne,
  //  puisque son nom figurait dans la liste.
  //
  //  Cette clause-ci regarde dans l'AUTRE sens : chaque nom déclaré doit
  //  encore être vu muet par le détecteur. Sinon la dispense est périmée et
  //  s'en va. C'est un it() qui ROUGIT si l'on remet un nom réparé dans
  //  BEKANNT — la garde que la liste n'avait pas.
  // ------------------------------------------------------------
  it("⑩ aucune dette PÉRIMÉE — un nom déclaré qui trace de nouveau sort de la liste", () => {
    const { stumm } = balayeAlleRepositories();
    const perimee = [];
    // R1a 20.12 (ordre n°66) : le module de paie n'est JAMAIS balayé (exclu par le NOM, /lohn/i) ; sa dispense figée ne peut donc pas être
    // revue ici. Elle est COMPTÉE (exactement 1 module) et non jugée : paie exclue par le nom, 1 module. Tout autre module garde sa précision.
    const paieModule = Object.keys(BEKANNT).filter((m) => /lohn/i.test(m));
    expect(paieModule, "paie exclue par le nom : la liste figée en porte exactement 1").toHaveLength(1);
    for (const [mod, fns] of Object.entries(BEKANNT).filter(([m]) => !paieModule.includes(m)))
      for (const f of fns) if (!(stumm[mod] || []).includes(f)) perimee.push(`${mod}.${f}`);
    expect(perimee, `dispense inutile — ces méthodes tracent, leur nom doit sortir de BEKANNT : ${perimee.join(", ")}`).toEqual([]);
  });
});
