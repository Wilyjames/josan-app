// ============================================================
//  LAUF 4 · D3 SECONDE FENÊTRE (contre-mesure) · LA FAMILLE DU FAUX VERT
//  N'ATTEINT PAS MES TROIS PORTES — MESURÉ, PAS DÉDUIT.
//
//  LE CONSTAT DE K2. Un geste peut être compté VERT alors que rien ne s'est
//  passé : le repli du banc (`aufrufer.mjs`, voie 3, « la porte reçoit
//  l'eingabe comme unique argument objet ») donne L'ENVELOPPE à une porte qui
//  attend LA VALEUR. Le cas mesuré par K2 :
//  `notificationsRepository.zurueckziehenAlle` reçoit `{ids: […]}` au lieu du
//  tableau, `Array.isArray` est faux, la porte rend `{entfernt: 0}` SANS
//  lever, et le banc lit « ok ». Trois portes de mes domaines avaient la même
//  FORME — un seul paramètre dont le nom est la seule clef du geste :
//  `verwaltungRepository.psaBestellungLiefern(id)`,
//  `fuhrparkRepository.speichern(fahrzeug)`,
//  `materialRepository.inventarSpeichern(artikel)`.
//
//  LA QUESTION EST « RIEN NE PASSE, OU ÇA PASSE ? », pas « y a-t-il un motif
//  de refus ? ». Mesure du 15.10.2026, chaque porte JOUÉE sur le magasin en
//  mémoire (MEM/DEMO), avec son témoin contraire :
//
//    porte                          | témoin (la valeur) | l'enveloppe
//    -------------------------------|--------------------|-------------------
//    fuhrpark.speichern             | REND, magasin CHANGE | LÈVE « Kennzeichen ist Pflicht », magasin inchangé
//    material.inventarSpeichern     | REND, magasin CHANGE | LÈVE « Name ist Pflicht », magasin inchangé
//    verwaltung.psaBestellungLiefern| REND, magasin CHANGE | LÈVE « Bestellung nicht gefunden », magasin inchangé
//
//  VERDICT : AUCUNE DES TROIS N'EST DANS LA FAMILLE. Les trois refusent avec
//  un motif nommé et n'écrivent rien. Un refus qui lève ne peut pas fabriquer
//  un faux vert : le banc le lit comme un refus, pas comme « ok ». La famille
//  du faux vert exige qu'une porte RENDE une valeur bénigne sans lever — ce
//  que fait `zurueckziehenAlle` avec son `{entfernt: 0}`, et qu'aucune de ces
//  trois ne fait.
//
//  CE BANC N'OUVRE AUCUN CHANTIER. COORD a retiré ces trois portes de ma file
//  le 15.10, pour un motif plus fort encore : l'écran ne passe JAMAIS
//  d'enveloppe à ces portes, et une porte n'est pas défectueuse sur une entrée
//  qu'elle ne reçoit jamais — le repli est à K2, qui le corrige. Ce banc garde
//  la MESURE qui le confirme par un second chemin, et il tient la règle que
//  COORD a gardée : une porte qui reçoit ce qu'elle ne sait pas lire refuse
//  avec motif, elle ne rend pas zéro en silence. Si ces trois portes changent
//  un jour, c'est ici qu'on le verra.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");
const { materialRepository } = await import("../../modules/material/repository.js");
const { verwaltungRepository } = await import("../../modules/verwaltung/repository.js");

/** Joue un appel et rend l'issue nue : a-t-il levé, et le magasin a-t-il bougé ? */
async function sonde(appel) {
  const avant = JSON.stringify(S.MEM);
  try {
    const valeur = await appel();
    return { issue: "REND", valeur, change: JSON.stringify(S.MEM) !== avant };
  } catch (e) {
    return { issue: "LEVE", message: (e && e.message) || String(e),
      change: JSON.stringify(S.MEM) !== avant };
  }
}

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("La valeur passe, l'enveloppe est refusée — et le refus se voit", () => {
  it("fuhrparkRepository.speichern : témoin REND et écrit ; l'enveloppe LÈVE et n'écrit rien", async () => {
    const t = await sonde(() => fuhrparkRepository.speichern(
      { kennzeichen: "B-JO 1234", name: "Bus 1", typ: "bus" }));
    expect(t.issue).toBe("REND");
    expect(t.change).toBe(true);

    const e = await sonde(() => fuhrparkRepository.speichern(
      { fahrzeug: { kennzeichen: "B-JO 9999", name: "X", typ: "auto" } }));
    expect(e.issue).toBe("LEVE");
    expect(e.message).toMatch(/Kennzeichen ist Pflicht/);
    expect(e.change).toBe(false);
  });

  it("materialRepository.inventarSpeichern : témoin REND et écrit ; l'enveloppe LÈVE et n'écrit rien", async () => {
    const t = await sonde(() => materialRepository.inventarSpeichern(
      { name: "Schrauben 5x40", bestand: 10, einheit: "Stück" }));
    expect(t.issue).toBe("REND");
    expect(t.change).toBe(true);

    const e = await sonde(() => materialRepository.inventarSpeichern(
      { artikel: { name: "Schrauben 5x40", bestand: 10 } }));
    expect(e.issue).toBe("LEVE");
    expect(e.message).toMatch(/Name ist Pflicht/);
    expect(e.change).toBe(false);
  });

  it("verwaltungRepository.psaBestellungLiefern : témoin REND et écrit ; l'enveloppe LÈVE et n'écrit rien", async () => {
    const cree = await sonde(() => verwaltungRepository.psaBestellungSpeichern(
      { artikelName: "Helm", menge: 2, betrag: 80, datum: "2026-12-10", status: "offen" }));
    expect(cree.issue).toBe("REND");
    const id = cree.valeur.id;
    expect(typeof id).toBe("string");

    const t = await sonde(() => verwaltungRepository.psaBestellungLiefern(id));
    expect(t.issue).toBe("REND");
    expect(t.valeur.status).toBe("geliefert");
    expect(t.change).toBe(true);

    // Une seconde Bestellung, pour que l'enveloppe ne tombe pas sur une
    // commande déjà livrée (qui rend `b` sans rien écrire, par dessein).
    const deux = await sonde(() => verwaltungRepository.psaBestellungSpeichern(
      { artikelName: "Handschuhe", menge: 1, betrag: 12, datum: "2026-12-10", status: "offen" }));
    const e = await sonde(() => verwaltungRepository.psaBestellungLiefern({ id: deux.valeur.id }));
    expect(e.issue).toBe("LEVE");
    expect(e.message).toMatch(/Bestellung nicht gefunden/);
    expect(e.change).toBe(false);
  });

  it("LE TÉMOIN DE LA FAMILLE : `zurueckziehenAlle` rend bien 0 SANS lever, lui", async () => {
    // Le cas de K2, rejoué ici pour que la différence ne tienne pas à mon
    // montage : c'est CETTE forme qui fabrique un faux vert, et elle n'est pas
    // celle de mes trois portes. La porte appartient aux notifications (hors de
    // mes domaines) : ce banc la MESURE, il ne la corrige pas.
    const N = await import("../../modules/notifications/repository.js");
    const e = await sonde(() => N.notificationsRepository.zurueckziehenAlle({ ids: ["x", "y"] }));
    expect(e.issue).toBe("REND");
    expect(e.valeur).toMatchObject({ entfernt: 0 });
  });
});
