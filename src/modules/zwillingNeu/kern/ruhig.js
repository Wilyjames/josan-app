// ZWILLING NEU — LA LISTE NE BOUGE PAS SOUS LE DOIGT (réception C4-ABNAHME-3, 23.12.2026).
// Une carte déjà montrée garde sa place, avec son contenu d'aujourd'hui ; réglée, elle part. Ce qui arrive ensuite prend les places libres dessous ;
// quand il n'y en a plus, il est seulement compté (`neue`), et la personne le demande (« 3 neue anzeigen »). `eintraege` et les nombres ne changent pas.
import { istLeitung } from "../../planspiel1215/host/plan1222/profile/istLeitung.js";
import { VORN } from "./liste.js";

/** Pendant le premier calcul, trois cartes au plus de ce que la personne ne porte pas ; les autres places restent pour ce que le calcul apporte. */
const SOFORT = 3;
const teilt = (a, b) => { const da = new Set(a.ids.map((i) => i.toLowerCase())); return b.ids.some((i) => da.has(i.toLowerCase())); };

/** Le premier calcul court encore : ce que la personne porte sûrement, puis trois faits communs qu'elle voit avec d'autres (K11, 23.12 : lus à 0,6 s, ils attendaient le calcul, 3 s au téléphone).
 *  Ceux-là ne tiennent jamais la place de son propre travail : dès qu'il arrive, ils la rendent. Ce dont le porteur n'est pas lu (meins : null) attend toujours. */
const vorlaeufig = (l) => !!l.stand && l.stand.rechnet && l.stand.gelesen == null;

/** @param platz  le premier calcul vient de finir : les cartes d'un autre, montrées en attendant, cèdent la place ; @param alt  les cartes montrées jusqu'ici ; @param liste  ce que wasLiegtBei() rend maintenant → { vorn, neue, vorlaeufig } ; `vorlaeufig` et rien dans `vorn` : l'écran dit « wird geladen », pas « 0 von 7 » */
export function ruhigeVorn(alt, liste, n = VORN, leitung = false, platz = false) {
  const kommt = !vorlaeufig(liste) ? liste.vorn : leitung ? liste.vorn.filter((e) => e.meins === true || e.dringend).slice(0, SOFORT) : [...liste.vorn.filter((e) => e.meins === true), ...liste.vorn.filter((e) => e.meins === false).slice(0, SOFORT)], vorn = [], nimm = (e) => { if (e && !vorn.some((x) => x === e || teilt(x, e))) vorn.push(e); };
  // un cas calculé prend la place de sa Meldung : il se reconnaît à ses numéros (`ids`), pas à son id
  const alle = liste.karten || liste.eintraege, hier = (f) => liste.vorn.find(f) || alle.find(f), sammel = (a) => a.anzahl > 1 && a.art === "meldung" && !a.fall;
  // « Offene Leistungsnachweise: 16 » : après la lecture complète, les mêmes choses ont d'autres numéros ; la carte du même sujet garde la place
  // … mais si elle mesure maintenant autre chose (« … der Woche: 16 », puis « Bestätigte Schichten ohne …: 4 »), l'ancienne reste telle quelle et la nouvelle vient dessous, ou sous « neue anzeigen »
  const thema = (e) => e.gruppe || String(e.was).split(":")[0], gleich = (a) => { const e = hier((x) => x.regel === a.regel && thema(x) === thema(a)) || hier((x) => x.regel === a.regel); return e && thema(e) !== thema(a) ? a : e; };
  for (const a of alt) nimm(hier((e) => teilt(a, e)) || (sammel(a) ? gleich(a) : null));
  // son propre travail d'abord : une carte d'un autre, la dernière montrée, lui rend sa place (jamais comptée sous « neue anzeigen »)
  const frei = () => { if (vorn.length < n) return true; const i = vorn.findLastIndex((e) => e.meins === false); if (leitung || i < 0) return false; vorn.splice(i, 1); return true; }, da = (e) => vorn.some((x) => x === e || teilt(x, e));
  for (const e of kommt) if (!da(e) && (vorn.length < n || (platz && e.meins !== false && frei()))) nimm(e);
  return { vorn, vorlaeufig: vorlaeufig(liste), neue: kommt.filter((e) => !vorn.some((x) => x === e || teilt(x, e))).length };
}

/** La mémoire d'un écran ouvert. Un autre profil, « neue anzeigen » ou un retour sur l'écran : l'ordre du moment. */
export function ruheNeu() {
  let wer = null, alt = [], erst = false;   // erst : ce qui est montré date d'avant la fin du premier calcul
  return {
    neu() { alt = []; },
    zeigen(profil, liste) { if (wer !== profil) { wer = profil; alt = []; erst = false; } const r = ruhigeVorn(alt, liste, VORN, istLeitung(profil), erst); alt = r.vorn; erst = r.vorlaeufig; return { ...liste, ...r }; },
  };
}
