// ============================================================
//  R05 · AXE A1 (les droits du lieu) + IV (« aucune porte ne passe par
//  dessus ») — LA CONDITION DU BÜROLOHN PASSAIT PAR-DESSUS LE VERROU.
//
//  CE QUI L'A FAIT NAITRE. La vague de rejeu du 03.09 (14 h) a nommé la
//  ligne : `src/modules/lohn/buero.js` — `konditionSetzen` était la SEULE
//  porte d'écriture du dépôt Büro qui ne demandait pas `wennOffen`. Les cinq
//  autres (`eintragen`, `loeschen`, `pruefen`, `monatPruefen`, et la pose du
//  verrou elle-même) le demandent.
//
//  POURQUOI C'EST DE L'ARGENT ET PAS DE LA FORME. `bueroLohnMonat` fait
//  ÉCRASER le calcul horaire par le Fixgehalt dès que `modus: "fix"` : poser
//  une condition après la clôture change la ventilation que l'écran du mois
//  CLOS présente, et personne n'a reçu de refus. Le dossier R5 (IV) l'écrit
//  en toutes lettres : « aucune porte ne passe par dessus » le verrou.
//
//  CE QUI EST MESURÉ ICI : le refus MOTIVÉ sur un mois clos, la levée qui
//  rend la porte, et le fait que rien ne s'est écrit pendant le refus (une
//  porte qui refuse et écrit quand même n'a rien refusé).
//
//  CE QUE CE BANC LAISSAIT OUVERT EST RÉPARÉ (03.09.2026). Le dossier R05
//  (VII, « ce qui reste ouvert », point 2) notait que `BueroTab.jsx` ne
//  passait pas son mois SÉLECTIONNÉ à `konditionSetzen` : la garde ci-dessous
//  protégeait donc le mois COURANT, pas le mois affiché, et un écran ouvert
//  sur un juillet clos laissait encore poser la condition. L'écran nomme
//  désormais son mois ; preuve verte dans
//  `agenten-reparatur-r05-buerotab-nennt-seinen-monat.test.js`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_KONFIG_KEY } from "../buero.js";
import { bueroLohnMonat } from "../buero.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const MONAT = "2026-08";
const laufend = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R05 A1 — la condition du Bürolohn et le verrou du mois", () => {
  it("mois CLOS -> la condition est refusée AVEC son motif", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await expect(
      bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro", MONAT)
    ).rejects.toThrow(`Büro-Monat ${MONAT} ist geschlossen.`);
  });

  it("le refus n'écrit RIEN — ni condition, ni ligne de Verlauf", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const avant = (await verlaufListe("lohn")).length;
    await expect(
      bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro", MONAT)
    ).rejects.toThrow();
    expect(await bueroRepository.konfigListe(), "aucune condition posée").toEqual({});
    expect((await verlaufListe("lohn")).length, "aucune ligne de trace").toBe(avant);
  });

  it("CONSÉQUENCE MESURÉE — sans la garde, le Fixgehalt réécrivait la paie d'un mois clos", async () => {
    // La démonstration du dommage : c'est bien le MONTANT du mois clos que la
    // condition déplaçait (2 400 € au lieu de 4 h × 15 €).
    const sd = { loehne: { m1: { std: 15 } } };
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen(MONAT, "Lohnbüro");
    const liste = await bueroRepository.liste();
    expect(bueroLohnMonat(liste, sd, MONAT, {}).m1.betrag).toBe(60);
    // Ce que la condition AURAIT fait si la porte l'avait laissée passer :
    expect(bueroLohnMonat(liste, sd, MONAT, { m1: { modus: "fix", fixgehalt: 2400 } }).m1.betrag).toBe(2400);
    // Et ce que la porte fait maintenant :
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await expect(bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 },
      "Lohnbüro", MONAT)).rejects.toThrow(/geschlossen/);
    expect(bueroLohnMonat(await bueroRepository.liste(), sd, MONAT,
      await bueroRepository.konfigListe()).m1.betrag, "le mois clos n'a pas bougé").toBe(60);
  });

  it("A3 — après la LEVÉE du verrou, la condition passe de nouveau", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await bueroRepository.monatOeffnen(MONAT, "Fixgehalt nachgetragen", "Chefin", "master");
    const k = await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 },
      "Lohnbüro", MONAT);
    expect(k).toMatchObject({ modus: "fix", fixgehalt: 2400 });
    // n°158 : l'écriture qui a eu lieu, elle, laisse sa ligne.
    expect((await verlaufListe("lohn")).some((e) => e.aktion === "buero_kondition")).toBe(true);
  });

  it("mois OUVERT -> rien ne change pour l'usage normal (la garde ne ferme pas ce qui était ouvert)", async () => {
    const k = await bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2500 }, "Lohnbüro");
    expect(k.fixgehalt).toBe(2500);
    expect((await bueroRepository.konfigListe()).m1.modus).toBe("fix");
  });

  it("SANS mois nommé, la condition vaut pour le mois COURANT — et ce mois-là est gardé", async () => {
    // Une condition posée aujourd'hui prend effet aujourd'hui : le mois où
    // l'on est est celui qu'elle change, donc celui que le verrou protège.
    const m = laufend();
    await sSet("state:bueroabschluss", { [m]: { monat: m, status: "geschlossen", von: "Lohnbüro" } });
    await expect(
      bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 2400 }, "Lohnbüro")
    ).rejects.toThrow(`Büro-Monat ${m} ist geschlossen.`);
    expect(await bueroRepository.konfigListe()).toEqual({});
  });

  it("KETTE — les SIX portes d'écriture du dépôt Büro demandent toutes le verrou", async () => {
    // La mesure de la vague : `konditionSetzen` était la seule exception.
    // On l'éprouve par le GESTE, pas par le texte : chacune refuse sur un
    // mois clos, avec le même motif.
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    const ein = (await bueroRepository.liste())[0];
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    const motif = new RegExp(`Büro-Monat ${MONAT} ist (bereits )?geschlossen`);
    await expect(bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-09`, stunden: 2 }))
      .rejects.toThrow(motif);
    await expect(bueroRepository.loeschen(ein.id, "Lohnbüro")).rejects.toThrow(motif);
    await expect(bueroRepository.pruefen(ein.id, "Lohnbüro")).rejects.toThrow(motif);
    await expect(bueroRepository.monatPruefen(MONAT, "Lohnbüro")).rejects.toThrow(motif);
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn")).rejects.toThrow(motif);
    await expect(bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 1 },
      "Lohnbüro", MONAT)).rejects.toThrow(motif);
  });

  it("le magasin n'a gardé AUCUNE condition orpheline après les refus", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    for (let i = 0; i < 3; i++) {
      await expect(bueroRepository.konditionSetzen("m1", { modus: "fix", fixgehalt: 100 + i },
        "Lohnbüro", MONAT)).rejects.toThrow();
    }
    expect(MEM[BUERO_KONFIG_KEY] === undefined || Object.keys(MEM[BUERO_KONFIG_KEY]).length === 0).toBe(true);
  });
});
