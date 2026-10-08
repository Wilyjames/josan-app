// ============================================================
//  08.10.2026 · WORTLAUT 484 — « ZU KLÄREN » AU DATENCENTER (lot D).
//
//  CE QUE LA DÉMO RACONTE ICI. Le Datencenter a trois regards : les pièces,
//  les dossiers par objet, et ce qui reste à clarifier. Le troisième ne se
//  remplit que si Josan a PROPOSÉ des rattachements qu'un humain doit
//  confirmer : « ce Tankbeleg appartient sans doute au chantier de Mannheim »,
//  « ce scan de Leistungsnachweis est probablement celui de Dorian Hellmann
//  pour mardi ». Sans proposition, le regard « Zu klären » s'ouvrait vide et
//  ne montrait rien de ce qu'il sait faire.
//
//  CE SEMIS N'INVENTE AUCUNE PROPOSITION. Il fait tourner LE PASSAGE de la
//  maison (`vorschlaegeErzeugen`), celui que la Nachführung du registre lance
//  après une pièce neuve, sur les pièces que les semis précédents ont posées
//  et sur les semaines de la démo. Ce que le passage trouve est posé par la
//  porte du registre (`zeigerSetzen`, herkunft « vorschlag »), non confirmé,
//  donc écarté de toute couverture tant que personne ne dit oui.
//
//  REJOUÉ, IL NE DOUBLE RIEN : l'identifiant d'un Zeiger se calcule, la porte
//  retrouve la proposition. Joué APRÈS « datencenter » (le registre).
// ============================================================
const VON = "Demo";

export async function seede(l) {
  const weeks = [l && l.w0, l && l.w1, l && l.w2].filter(Boolean);
  if (!weeks.length) return "keine Woche: nichts vorgeschlagen";
  const { vorschlaegeErzeugen } = await import("../../modules/datencenter/vorschlagLauf.js");
  const r = await vorschlaegeErzeugen({ weeks, von: VON });
  if (!r || r.aus) return "Vorschläge abgeschaltet";
  const teile = [`${r.gesetzt} Vorschlag/Vorschläge neu`, `${r.schon} schon da`, `${r.geprueft} Belege geprüft`];
  if (r.abgelehnt && r.abgelehnt.length) teile.push(`${r.abgelehnt.length} abgelehnt`);
  return teile.join(", ");
}
