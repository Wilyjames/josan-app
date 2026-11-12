// ============================================================
//  K1 · 01.10.2026 — LE SEMIS DU REGISTRE : des quinze magasins aux fiches.
//  (Concept Datencenter, clause 267, version 3, §12 « Le semis » et §13.)
//
//  CE QUE LE CONCEPT EXIGE, mot pour mot : « Il se lance d'abord à blanc
//  (`--dry`), écrit en ajout pur, n'écrit jamais un blob entier par dessus
//  l'ancien (leçon de l'import Excel du 16.09), et tient une correspondance
//  durable entre l'identifiant historique (`quelleId`) et la `wurzel`. Le
//  rejouer ne crée ni document ni version ; il compte, source par source, les
//  pièces lues, inscrites et laissées à vérifier. Un échec partiel ne
//  s'annonce pas comme une production intacte : on compte ce qui a été
//  écrit. »
//
//  ============================================================
//  À BLANC PAR DÉFAUT. `dry` vaut VRAI tant que l'appelant ne dit pas le
//  contraire : un semis qu'on lance par curiosité ne doit rien écrire. Le
//  passage à blanc fait exactement le même calcul que le vrai, par les mêmes
//  fonctions du modèle, et rend le même rapport ; il n'appelle simplement
//  aucune porte.
//
//  LA CORRESPONDANCE EST CALCULÉE, PAS STOCKÉE À PART (`registerWurzel`) : le
//  même centre rend deux fois la même racine, donc un semis interrompu au
//  milieu ne produit pas de doublon au deuxième passage. C'est ce qui rend
//  inutile une table de correspondance qu'un échec partiel aurait pu laisser à
//  moitié écrite.
//
//  CE QU'IL NE DIT JAMAIS. Il ne dit pas « tout est inscrit » quand une source
//  n'a pas répondu : les sources illisibles de `stand()` entrent dans le
//  rapport (`quellen.fehlende`), et `vollstaendig` reste faux. Et il ne cache
//  pas ce qu'il n'a pas su rattacher : chaque pièce douteuse entre dans
//  `zuPruefen` avec son motif, au lieu d'être inscrite comme si de rien
//  n'était.
//
//  LES OCTETS NE BOUGENT PAS. Le semis n'écrit aucun `file:<id>` et ne
//  recalcule aucune empreinte : une empreinte absente le reste (le
//  Nachweis-Paket la déclare `nachgerechnet`), une empreinte posée au dépôt
//  n'est jamais remplacée (`ficheVereinen`).
//
//  AUCUNE SOURCE N'EST TOUCHÉE : le semis ne supprime aucun original et
//  n'écrit dans aucun des quinze magasins. Les anciennes formes restent
//  lisibles, et `sammleDokumente` continue de servir le centre tant que la
//  bascule de lecture n'est pas décidée (décision ① de le propriétaire).
// ============================================================
import { datencenterRepository } from "./repository.js";
import { registerRepository } from "./registerRepository.js";
import { leseDatencenter } from "../../lib/dokument/leser.js";
import { ausLeserEintrag, ficheVereinen, zeigerVereinen, normZeiger } from "../../lib/dokument/register.js";

/** Les motifs pour lesquels une pièce entre au registre MAIS reste à vérifier
 *  par un humain. Chacun est un fait lu, pas un soupçon. */
export const ZU_PRUEFEN_GRUND = {
  quelle_verloren: "Die Quelle dieser Datei ist verschwunden (Archiv eines gelöschten Kastens): sie wird über ihre Position NICHT wieder verbunden.",
  ohne_zeiger: "Kein Zuordnungspunkt: niemand weist dieses Dokument einem Objekt zu.",
  ohne_datei: "Eintrag ohne Datei.",
  zustand_uneinheitlich: "Dasselbe Dokument hat an verschiedenen Kästen verschiedene Stände.",
  ohne_leistungszeitraum: "Kein bekannter Leistungszeitraum: er wird nicht aus dem Ablagetag abgeleitet.",
};

const leerBericht = () => ({ gelesen: 0, neu: 0, ergaenzt: 0, unveraendert: 0, abgelehnt: [] });

/** Ce qu'un passage FERAIT, calculé contre le registre d'aujourd'hui, sans
 *  écrire une ligne. Les mêmes fonctions du modèle que les portes emploient,
 *  et UN SEUL parcours : les cartes portent l'état calculé au fur et à mesure,
 *  de sorte que deux copies d'un même papier (défaut C1), ou deux versions
 *  d'un même document, ne comptent pas deux fois pour un document neuf. */
function zaehlen(stuecke, registerAlt, zeigerAlt) {
  const fichen = new Map(registerAlt.map((f) => [f.wurzel, f]));
  const zeiger = new Map(zeigerAlt.map((z) => [z.id, z]));
  const d = leerBericht();
  const z = leerBericht();
  const jeQuelle = {};
  for (const s of stuecke) {
    const modul = (s.fiche.herkunft && s.fiche.herkunft.modul) || "ohne_modul";
    if (!jeQuelle[modul]) jeQuelle[modul] = leerBericht();
    const je = jeQuelle[modul];
    d.gelesen += 1; je.gelesen += 1;
    const erg = ficheVereinen(fichen.get(s.fiche.wurzel) || null, s.fiche);
    if (erg.neu) { d.neu += 1; je.neu += 1; }
    else if (erg.geaendert) { d.ergaenzt += 1; je.ergaenzt += 1; }
    else { d.unveraendert += 1; je.unveraendert += 1; }
    fichen.set(erg.fiche.wurzel, erg.fiche);
    for (const roh of s.zeiger) {
      z.gelesen += 1;
      const zz = normZeiger(roh);
      const e2 = zz ? zeigerVereinen(zeiger.get(zz.id) || null, zz) : null;
      if (!e2) { z.abgelehnt.push({ grund: "zeiger_rolle_unbekannt" }); continue; }
      if (e2.neu) z.neu += 1; else if (e2.geaendert) z.ergaenzt += 1; else z.unveraendert += 1;
      zeiger.set(e2.zeiger.id, e2.zeiger);
    }
  }
  return { dokumente: d, zeiger: z, jeQuelle };
}

/** Ce qui reste à vérifier, pièce par pièce, avec son motif. */
function zuPruefen(eintraege) {
  const out = [];
  for (const e of eintraege) {
    const gruende = [];
    if (e.herkunft && e.herkunft.quelleVerloren) gruende.push("quelle_verloren");
    if (!e.zeiger || !e.zeiger.length) gruende.push("ohne_zeiger");
    if (!e.dateien || !e.dateien.length) gruende.push("ohne_datei");
    if (e.zustand && e.zustand.bearbeitung === "uneinheitlich") gruende.push("zustand_uneinheitlich");
    if (!e.leistung) gruende.push("ohne_leistungszeitraum");
    if (!gruende.length) continue;
    out.push({
      quelleId: (e.herkunft && e.herkunft.quelleId) || e.wurzel,
      kategorie: e.kategorie,
      gruende: gruende.map((g) => ({ code: g, text: ZU_PRUEFEN_GRUND[g] })),
    });
  }
  return out;
}

/**
 *  LE SEMIS. `weeks` vient de l'appelant (le plan vit dans l'état de l'app,
 *  pas dans une clé que ce module pourrait lire seul) ; les quinze magasins
 *  sont lus par la porte du centre, celle que l'écran emploie.
 *
 *    registerSaen({ weeks, dry = true, von = null, jetzt = null })
 *
 *  Rend un rapport :
 *    { trocken, gelesenAm, quellen: { fehlende }, dokumente, zeiger,
 *      jeQuelle, zuPruefen, geschrieben, vollstaendig, fehler }
 *
 *  `quellen.fehlende` à `null` veut dire qu'on ne sait pas quelles sources ont
 *  répondu ; `[]` veut dire que toutes ont répondu. `vollstaendig` n'est vrai
 *  que si toutes les sources ont répondu ET que rien n'a été refusé : le semis
 *  ne s'annonce jamais complet sur une lecture partielle.
 */
export async function registerSaen({ weeks = [], dry = true, von = null, jetzt = null, module = null, quellen: nurQuellen = null } = {}) {
  const am = jetzt || new Date().toISOString();
  // 26.10.2026 · W2 P02 — `quellen` (facultatif) : les SEULES sources que ces
  // modules lisent (`K2_DOMAENEN[].quellen`). La Nachführung Kraftstoff lisait
  // les seize magasins (dont `state:dokumente`, plusieurs Mo) pour garder les
  // pièces `tb`/`anf`, toutes nées dans `state:fuelreq` : une lecture au lieu
  // de seize. `vollstaendig` et `quellen.fehlende` se rapportent alors à ce
  // sous-ensemble (`quellen.nichtGelesen` nomme le reste, qui n'est pas vide).
  const [quellen, einstellungen, statusOverlay] = await Promise.all([
    datencenterRepository.quellen(Array.isArray(nurQuellen) && Array.isArray(module) && module.length ? { nur: nurQuellen } : undefined),
    datencenterRepository.einstellungen(),
    datencenterRepository.bearbStatusList(),
  ]);
  // LES DEUX CÔTÉS DE LA COUCHE D'AFFICHAGE. `papierkorb` n'est pas un
  // « avec la corbeille » : il CHOISIT un côté (`wendeOverlayAn` garde les
  // pièces dont l'état d'effacement vaut le drapeau). Le semis lit donc les
  // deux, parce qu'une pièce que l'affichage a mise de côté existe toujours et
  // que son identité entre au registre comme les autres : la corbeille est un
  // état de l'affichage, pas une suppression (clause 22).
  const gemeinsam = { quellen, weeks, einstellungen, statusOverlay: statusOverlay || {} };
  const sichtbar = leseDatencenter({ ...gemeinsam, papierkorb: false });
  const korb = leseDatencenter({ ...gemeinsam, papierkorb: true });
  // K2 · UN DOMAINE À LA FOIS (mission K2 ① : « jamais plus d'un à la
  // fois »). `module` restreint le semis aux pièces de ces modules d'origine
  // (`tb`, `anf` pour les Tankbelege) ; `null` garde le semis complet de K1.
  // Le préfixe d'origine est lu, jamais la catégorie : la couche d'affichage
  // peut reclasser une pièce, elle ne change pas d'où elle vient.
  const nurModule = Array.isArray(module) && module.length ? new Set(module) : null;
  const eintraege = [...sichtbar.eintraege, ...korb.eintraege]
    .filter((e) => !nurModule || (e.herkunft && nurModule.has(e.herkunft.modul)));
  const stand = sichtbar.stand;

  const stuecke = eintraege.map((e) => ausLeserEintrag(e, { jetzt: am, von })).filter(Boolean);
  const registerAlt = await registerRepository.liste();
  const zeigerAlt = await registerRepository.zeiger();

  // LE COMPTE, TOTAL ET PAR SOURCE, toujours calculé : c'est lui que le
  // rapport montre, à blanc comme en vrai.
  const vorab = zaehlen(stuecke, registerAlt, zeigerAlt);

  const bericht = {
    trocken: !!dry,
    gelesenAm: am,
    module: nurModule ? [...nurModule] : null,
    quellen: { fehlende: stand.fehlendeQuellen,
      nichtGelesen: quellen && quellen._stand && Array.isArray(quellen._stand.nichtGelesen) ? quellen._stand.nichtGelesen.slice() : [] },
    jeQuelle: vorab.jeQuelle,
    zuPruefen: zuPruefen(eintraege),
    geschrieben: false,
    vollstaendig: false,
    fehler: null,
  };

  if (dry) {
    const aus = { ...bericht, dokumente: vorab.dokumente, zeiger: vorab.zeiger };
    aus.vollstaendig = Array.isArray(stand.fehlendeQuellen) && stand.fehlendeQuellen.length === 0
      && !aus.dokumente.abgelehnt.length && !aus.zeiger.abgelehnt.length;
    return aus;
  }

  // LE VRAI PASSAGE. Les fiches d'abord, les Zeiger ensuite : un lien vers une
  // fiche absente serait un lien vers rien. Un échec se RAPPORTE avec ce qui
  // avait déjà été écrit — jamais comme une production intacte.
  let dokumente;
  try {
    dokumente = await registerRepository.ablegenViele(stuecke.map((s) => s.fiche), { von, jetzt: am });
  } catch (e) {
    return { ...bericht, dokumente: leerBericht(), zeiger: leerBericht(),
      fehler: { nach: "dokumente", text: String((e && e.message) || e) } };
  }
  let zeiger;
  try {
    zeiger = await registerRepository.zeigerSetzenViele(stuecke.flatMap((s) => s.zeiger), { von, jetzt: am });
  } catch (e) {
    return { ...bericht, dokumente, zeiger: leerBericht(), geschrieben: true,
      fehler: { nach: "zeiger", text: String((e && e.message) || e) } };
  }
  const aus = { ...bericht, dokumente, zeiger, geschrieben: true };
  aus.vollstaendig = Array.isArray(stand.fehlendeQuellen) && stand.fehlendeQuellen.length === 0
    && !dokumente.abgelehnt.length && !zeiger.abgelehnt.length;
  return aus;
}

/** Le rapport en une ligne lisible, pour un journal ou une console. Il nomme
 *  ce qui manque au lieu de n'annoncer que les succès. */
export function saatZeile(b) {
  if (!b) return "";
  const d = b.dokumente || leerBericht();
  const z = b.zeiger || leerBericht();
  const fehlende = b.quellen && b.quellen.fehlende;
  return [
    b.trocken ? "SEMIS À BLANC" : (b.geschrieben ? "SEMIS ÉCRIT" : "SEMIS SANS ÉCRITURE"),
    `documents ${d.gelesen} lus · ${d.neu} inscrits · ${d.ergaenzt} complétés · ${d.unveraendert} inchangés`,
    `Zeiger ${z.gelesen} lus · ${z.neu} posés · ${z.ergaenzt} complétés · ${z.unveraendert} inchangés`,
    `à vérifier ${(b.zuPruefen || []).length}`,
    `refusés ${d.abgelehnt.length + z.abgelehnt.length}`,
    fehlende == null ? "sources : on ne sait pas" : (fehlende.length ? `sources illisibles : ${fehlende.join(", ")}` : "toutes les sources ont répondu"),
    b.fehler ? `ÉCHEC après ${b.fehler.nach} : ${b.fehler.text}` : null,
  ].filter(Boolean).join(" · ");
}
