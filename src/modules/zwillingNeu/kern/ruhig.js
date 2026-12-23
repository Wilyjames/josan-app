// ZWILLING NEU — LA LISTE NE BOUGE PAS SOUS LE DOIGT (réception C4-ABNAHME-3, 23.12.2026).
// Une carte déjà montrée garde sa place, avec son contenu d'aujourd'hui ; réglée, elle part. Ce qui arrive ensuite prend les places libres dessous ;
// quand il n'y en a plus, il est seulement compté (`neue`), et la personne le demande (« 3 neue anzeigen »). `eintraege` et les nombres ne changent pas.
import { VORN } from "./liste.js";

const teilt = (a, b) => { const da = new Set(a.ids.map((i) => i.toLowerCase())); return b.ids.some((i) => da.has(i.toLowerCase())); };

/** Le premier calcul court encore : seulement ce que la personne porte sûrement. Ce qui est à un autre, ou dont le porteur n'est pas lu, attend ; sinon il tiendrait la place de son propre travail. */
const vorlaeufig = (l) => !!l.stand && l.stand.rechnet && l.stand.gelesen == null;

/** @param alt  les cartes montrées jusqu'ici ; @param liste  ce que wasLiegtBei() rend maintenant → { vorn, neue, vorlaeufig } ; `vorlaeufig` et rien dans `vorn` : l'écran dit « wird geladen », pas « 0 von 7 » */
export function ruhigeVorn(alt, liste, n = VORN) {
  const kommt = vorlaeufig(liste) ? liste.vorn.filter((e) => e.meins === true) : liste.vorn, vorn = [], nimm = (e) => { if (e && !vorn.some((x) => x === e || teilt(x, e))) vorn.push(e); };
  // un cas calculé prend la place de sa Meldung : il se reconnaît à ses numéros (`ids`), pas à son id
  for (const a of alt) nimm(liste.vorn.find((e) => teilt(a, e)) || (liste.karten || liste.eintraege).find((e) => teilt(a, e)));
  for (const e of kommt) if (vorn.length < n) nimm(e);
  return { vorn, vorlaeufig: vorlaeufig(liste), neue: kommt.filter((e) => !vorn.some((x) => x === e || teilt(x, e))).length };
}

/** La mémoire d'un écran ouvert. Un autre profil, « neue anzeigen » ou un retour sur l'écran : l'ordre du moment. */
export function ruheNeu() {
  let wer = null, alt = [];
  return {
    neu() { alt = []; },
    zeigen(profil, liste) { if (wer !== profil) { wer = profil; alt = []; } const r = ruhigeVorn(alt, liste); alt = r.vorn; return { ...liste, ...r }; },
  };
}
