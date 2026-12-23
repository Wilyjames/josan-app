// ZWILLING NEU — LA LISTE NE BOUGE PAS SOUS LE DOIGT (réception C4-ABNAHME-3, 23.12.2026).
// Une carte déjà montrée garde sa place, avec son contenu d'aujourd'hui ; réglée, elle part. Ce qui arrive ensuite prend les places libres dessous ;
// quand il n'y en a plus, il est seulement compté (`neue`), et la personne le demande (« 3 neue anzeigen »). `eintraege` et les nombres ne changent pas.
import { istLeitung } from "../../planspiel1215/host/plan1222/profile/quellen1222.js";
import { VORN } from "./liste.js";

/** La direction ne porte presque rien elle-même : pendant le premier calcul, les plus urgentes de sa file, et deux places restent pour ce que le calcul apporte. */
const SOFORT = 3;
const teilt = (a, b) => { const da = new Set(a.ids.map((i) => i.toLowerCase())); return b.ids.some((i) => da.has(i.toLowerCase())); };

/** Le premier calcul court encore : seulement ce que la personne porte sûrement. Ce qui est à un autre, ou dont le porteur n'est pas lu, attend ; sinon il tiendrait la place de son propre travail. */
const vorlaeufig = (l) => !!l.stand && l.stand.rechnet && l.stand.gelesen == null;

/** @param alt  les cartes montrées jusqu'ici ; @param liste  ce que wasLiegtBei() rend maintenant → { vorn, neue, vorlaeufig } ; `vorlaeufig` et rien dans `vorn` : l'écran dit « wird geladen », pas « 0 von 7 » */
export function ruhigeVorn(alt, liste, n = VORN, leitung = false) {
  const kommt = !vorlaeufig(liste) ? liste.vorn : leitung ? liste.vorn.filter((e) => e.meins === true || e.dringend).slice(0, SOFORT) : liste.vorn.filter((e) => e.meins === true), vorn = [], nimm = (e) => { if (e && !vorn.some((x) => x === e || teilt(x, e))) vorn.push(e); };
  // un cas calculé prend la place de sa Meldung : il se reconnaît à ses numéros (`ids`), pas à son id
  const alle = liste.karten || liste.eintraege, hier = (f) => liste.vorn.find(f) || alle.find(f), sammel = (a) => a.anzahl > 1 && a.art === "meldung" && !a.fall;
  // « Offene Leistungsnachweise: 16 » : après la lecture complète, les mêmes choses ont d'autres numéros ; la carte du même sujet garde la place
  // … mais si elle mesure maintenant autre chose (« … der Woche: 16 », puis « Bestätigte Schichten ohne …: 4 »), l'ancienne reste telle quelle et la nouvelle vient dessous, ou sous « neue anzeigen »
  const thema = (e) => String(e.was).split(":")[0], gleich = (a) => { const e = hier((x) => x.regel === a.regel); return e && thema(e) !== thema(a) ? a : e; };
  for (const a of alt) nimm(hier((e) => teilt(a, e)) || (sammel(a) ? gleich(a) : null));
  for (const e of kommt) if (vorn.length < n) nimm(e);
  return { vorn, vorlaeufig: vorlaeufig(liste), neue: kommt.filter((e) => !vorn.some((x) => x === e || teilt(x, e))).length };
}

/** La mémoire d'un écran ouvert. Un autre profil, « neue anzeigen » ou un retour sur l'écran : l'ordre du moment. */
export function ruheNeu() {
  let wer = null, alt = [];
  return {
    neu() { alt = []; },
    zeigen(profil, liste) { if (wer !== profil) { wer = profil; alt = []; } const r = ruhigeVorn(alt, liste, VORN, istLeitung(profil)); alt = r.vorn; return { ...liste, ...r }; },
  };
}
