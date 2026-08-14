// ============================================================
//  Dynamische Einsatzsteuerung 360° — logique pure.
//  Rien ici ne lit le réseau, ne lit le KV, ni ne connaît React.
//
//  E0 · U0.1 — L'IDENTIFIANT SUR LA SCHICHT.
//
//  Constat ③ du concept : une Schicht désigne les gens par leur NOM.
//  `perDay[d].gemeldet` est une chaîne, et tout croisement 360° (Unterkunft
//  par `maId`, Fahrzeug par `mitarbeiterId`, Notation par `maId`) passe par
//  `maByName` — un `find` qui rend TOUJOURS le premier homonyme. Deux
//  Thomas Müller, et le coût, le lit et la note d'un homme partent chez
//  l'autre, sans un mot.
//
//  La règle, telle que le prérequis 1 l'écrit : « Écrire les deux, lire
//  l'identifiant d'abord, retomber sur le nom pour l'ancien. » Donc :
//   · à l'ÉCRITURE, l'identifiant est posé à côté du nom — mais seulement
//     quand le nom désigne une personne et une seule. Poser le premier
//     homonyme cimenterait le défaut au lieu de le corriger ;
//   · à la LECTURE, l'identifiant prime ; à défaut le nom sert encore,
//     parce qu'aucune semaine enregistrée n'est migrée ;
//   · quand la lecture ne peut pas trancher, elle LE DIT. Un rapprochement
//     incertain qui se présente comme certain est pire que pas de
//     rapprochement du tout.
// ============================================================
import { clean } from "../../lib/format.js";

// Deux champs portent un nom, donc deux portent un identifiant. La
// convention de `weekEinsaetze` est reprise telle quelle : `abgerechnet`
// prime sur `gemeldet` — c'est la personne EFFECTIVE de la ligne.
export const ID_FELD = { gemeldet: "maId", abgerechnet: "abMaId" };
export const NAMENSFELDER = ["abgerechnet", "gemeldet"];

const norm = (x) => clean(x).toLowerCase();

// Tous les Mitarbeiter qui portent ce nom. Pluriel volontaire : c'est la
// seule façon de savoir qu'on ne sait pas.
export function maSuchen(sd, name) {
  const n = norm(name);
  if (!n) return [];
  return ((sd && sd.mitarbeiter) || []).filter((m) => m && norm(m.name) === n);
}

export function maNachId(sd, id) {
  const i = clean(id);
  if (!i) return null;
  return ((sd && sd.mitarbeiter) || []).find((m) => m && m.id === i) || null;
}

// L'identifiant qu'on a le droit d'écrire pour ce nom : celui d'une
// personne unique, ou rien. Jamais « le premier des deux ».
export function idFuerName(sd, name) {
  const t = maSuchen(sd, name);
  return t.length === 1 ? t[0].id : "";
}

// ------------------------------------------------------------
//  DÉSIGNER LEQUEL — mesuré à l'écran le 14.08, défaut n°152.
//
//  Poser l'identifiant seulement quand le nom est univoque revient à
//  l'écrire exactement quand il ne sert à rien, et jamais quand il sert.
//  Le trou n'était pas dans la règle d'écriture : il était dans l'ÉCRAN.
//  La liste `k2-manames` proposait « Daniel Hebinger » deux fois, à
//  l'octet près — le planificateur n'avait aucun moyen de dire lequel.
//
//  Donc la liste distingue. Un nom porté par une seule personne reste
//  EXACTEMENT ce qu'il était (rien ne change pour 99 % des lignes) ; un
//  nom partagé reçoit un discriminant, et le choix écrit l'identifiant.
//  La cellule, elle, garde le nom nu : aucun lecteur par nom ne bouge.
// ------------------------------------------------------------
export const TRENNER = " · ";

// De quoi distinguer deux personnes du même nom, aux yeux d'un humain qui
// planifie : d'abord d'où elles partent, sinon leur numéro, sinon leur
// identifiant. Jamais rien qui ne soit déjà affiché ailleurs dans l'app.
export function unterscheider(ma) {
  const start = clean(ma && ma.start);
  if (start) return clean(start.split(",").pop()) || start;
  const tel = clean(ma && ma.tel);
  if (tel) return tel;
  return clean(ma && ma.id);
}

// Les entrées de la liste de noms. `wert` est ce que le champ reçoit ;
// `name` est ce qui finit dans la cellule.
export function namensListe(sd) {
  const alle = ((sd && sd.mitarbeiter) || []).filter((m) => m && clean(m.name));
  const zaehler = new Map();
  for (const m of alle) zaehler.set(norm(m.name), (zaehler.get(norm(m.name)) || 0) + 1);
  return alle.map((m) => {
    const name = clean(m.name);
    const mehrfach = (zaehler.get(norm(name)) || 0) > 1;
    const u = mehrfach ? unterscheider(m) : "";
    return { wert: u ? name + TRENNER + u : name, name, maId: m.id, mehrfach };
  });
}

// L'entrée de liste qui correspond exactement à ce qui a été saisi.
export function eintragFuerWert(sd, wert) {
  const w = norm(wert);
  if (!w) return null;
  return namensListe(sd).find((e) => norm(e.wert) === w) || null;
}

// Ce que le chemin d'écriture doit poser dans la cellule quand un champ de
// nom change. Effacer le nom efface l'identifiant : une cellule vide ne
// garde jamais la trace de qui l'occupait.
export function namensPatch(sd, feld, wert) {
  const idf = ID_FELD[feld];
  if (!idf) return { [feld]: wert };
  const v = clean(wert);
  if (!v) return { [feld]: "", [idf]: "" };
  // Une entrée choisie dans la liste désigne quelqu'un SANS ambiguïté —
  // c'est le seul chemin par lequel un homonyme peut être nommé.
  const e = eintragFuerWert(sd, v);
  if (e) return { [feld]: e.name, [idf]: e.maId };
  return { [feld]: wert, [idf]: idFuerName(sd, v) };
}

// La personne EFFECTIVE d'une cellule, et le degré de confiance qui va
// avec. `quelle` vaut :
//   "id"        — l'identifiant enregistré a désigné quelqu'un. Certain.
//   "name"      — pas d'identifiant : ancienne semaine, lue par le nom.
//   "unbekannt" — un nom est là, mais il ne désigne personne de sûr.
//   ""          — la cellule est vide.
export function personDerZelle(sd, zelle) {
  const z = zelle || {};
  const leer = { name: "", maId: "", ma: null, feld: "", quelle: "", eindeutig: true, grund: "" };

  const feld = NAMENSFELDER.find((f) => clean(z[f]));
  if (!feld) return leer;

  const name = clean(z[feld]);
  const maId = clean(z[ID_FELD[feld]]);

  if (maId) {
    const ma = maNachId(sd, maId);
    // Le repli sur le nom serait ici la faute exacte que ce module corrige :
    // l'identifiant ne désigne plus personne, donc le nom rendrait un
    // homonyme — avec l'assurance d'un enregistrement, en plus.
    if (!ma) {
      return { name, maId, ma: null, feld, quelle: "unbekannt", eindeutig: false,
        grund: "Mitarbeiter nicht mehr vorhanden" };
    }
    return { name, maId, ma, feld, quelle: "id", eindeutig: true, grund: "" };
  }

  const treffer = maSuchen(sd, name);
  if (!treffer.length) {
    return { name, maId: "", ma: null, feld, quelle: "unbekannt", eindeutig: false,
      grund: "Kein Mitarbeiter mit diesem Namen" };
  }
  if (treffer.length > 1) {
    // On rend quand même un candidat — éteindre la ligne ferait disparaître
    // un homme du plan — mais la ligne ne se présente plus comme sûre.
    // Le motif est une phrase FIXE et le nombre voyage à côté : une phrase
    // interpolée ne se traduit pas, et l'écran doit parler cinq langues.
    return { name, maId: treffer[0].id, ma: treffer[0], feld, quelle: "name", eindeutig: false,
      anzahl: treffer.length, grund: "Mehrere Mitarbeiter mit diesem Namen" };
  }
  return { name, maId: treffer[0].id, ma: treffer[0], feld, quelle: "name", eindeutig: true, grund: "" };
}

// Raccourci pour les appelants qui ne veulent que l'identifiant.
export const zellenMaId = (sd, zelle) => personDerZelle(sd, zelle).ma?.id || "";

// La cellule vide, en un seul endroit. Elle était écrite à la main dans six
// fichiers ; deux d'entre eux servent à EFFACER une case (`delP`, « Tag
// leeren ») et auraient laissé l'identifiant derrière eux — une case sans
// nom qui désigne encore quelqu'un. Un champ nouveau ne doit pas obliger à
// retrouver six littéraux.
export const leereZelle = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "" });
export const leereZeile = () => ({ perDay: Array(7).fill(null).map(() => leereZelle()) });
