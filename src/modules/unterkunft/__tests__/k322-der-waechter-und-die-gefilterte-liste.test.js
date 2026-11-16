// ============================================================
//  01.10.2026 — WORTLAUT 322, TROISIÈME TEMPS : LE VEILLEUR.
//
//  PROPRIETAIRE : « le prüfung se fait automatiquement et selectionne les
//  canditats.. ensuite un examen se fait humainement..en hintergrund ».
//
//  CE BANC TIENT LE PIÈGE QUI M'A ARRÊTÉ EN ÉCRIVANT LE VEILLEUR, et c'est
//  celui qui aurait fait le plus de dégâts en silence.
//
//  L'écran filtre les candidats retirés (`.filter((k) => !k.entfernt)`), et
//  c'est juste POUR L'ÉCRAN : on ne montre pas ce qui a été écarté. Mais le
//  veilleur a besoin de la liste ENTIÈRE, parce que c'est précisément un
//  candidat `entfernt` qui doit NE PAS revenir. Lui passer la liste filtrée
//  réinscrirait chaque nuit tout ce qu'un homme a écarté la veille — et cela
//  aurait l'air de marcher.
//
//  Le premier cas MONTRE le dégât, pour qu'il soit écrit noir sur blanc ; les
//  suivants tiennent le contrat du veilleur sur son source, avec leur témoin,
//  parce qu'un banc qui lit du source sans témoin peut passer à vide (leçon du
//  jour, quatre fois rencontrée).
//
//  CE QUI N'EST PAS ENCORE MESURÉ, et je ne le ferai pas passer pour mesuré :
//  le composant n'est pas RENDU dans un banc, et il n'est pas encore monté
//  dans la coque (la ligne d'hôte est remise à la fenêtre intégratrice). La
//  preuve d'écran reste due.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kandidatenAuswahl, PRUEFUNG_AKTEUR } from "../pruefung.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };
const fall = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tageInFolge: { von: "2026-09-28", bis: "2026-09-30", laenge: 3 },
  orientierung: "unterkunft_pruefen", motiv: ["450,00 € Tank für 3 Tage"],
  stand: "kandidat", plzStufe: "fern", signalFamilien: ["kosten"],
  _start: "90402 Nürnberg", _ziel: "68159 Mannheim Hbf", ...o });

const ECARTE = { id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  von: "2026-09-28", bis: "2026-09-30", quelle: "automatisch",
  entfernt: true, entferntGrund: "Er fährt mit Berta mit" };

const SRC = readFileSync(new URL("../components/UnterkunftWaechter.jsx", import.meta.url), "utf8");

/** LE SOURCE SANS SES COMMENTAIRES.
 *
 *  Pris sur le fait, pour la troisième fois de la journée : mon assertion
 *  « le veilleur ne filtre pas les retirés avant de juger » rougissait sur le
 *  COMMENTAIRE qui explique justement ce piège (« l'écran filtre les candidats
 *  retirés… »). Un compteur qui lit les commentaires comme du code fabrique des
 *  constats faux, et c'est exactement ce qui m'est arrivé ce soir avec les
 *  `!important` de styles.js. On juge le CODE. */
const CODE = (() => {
  let dedans = false;
  return SRC.split("\n").map((l) => {
    let t = l, sortie = "";
    for (;;) {
      if (dedans) { const f = t.indexOf("*/"); if (f < 0) return ""; t = t.slice(f + 2); dedans = false; }
      const o = t.indexOf("/*");
      if (o < 0) { sortie += t; break; }
      sortie += t.slice(0, o); t = t.slice(o + 2); dedans = true;
    }
    const i = sortie.indexOf("//");
    return i < 0 ? sortie : sortie.slice(0, i);
  }).join("\n");
})();

describe("La liste filtrée est le piège, et voici le dégât qu'elle ferait", () => {
  it("avec la liste ENTIÈRE, le candidat écarté ne revient pas", () => {
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: [ECARTE], praemissen: PORTANT });
    expect(r.anlegen).toEqual([]);
  });

  it("avec la liste FILTRÉE comme l'écran la lit, il revient — et c'est le dégât", () => {
    // La démonstration, écrite exprès : ce n'est pas un comportement voulu,
    // c'est ce qui arriverait si le veilleur lisait la liste de l'écran.
    const commeLEcran = [ECARTE].filter((k) => !k.entfernt);
    const r = kandidatenAuswahl({ faelle: [fall()], kandidaten: commeLEcran, praemissen: PORTANT });
    expect(r.anlegen, "l'homme devrait l'écarter chaque jour, sans jamais en finir")
      .toHaveLength(1);
  });
});

describe("Le veilleur tient son contrat", () => {
  it("il lit la liste ENTIÈRE des candidats, retirés compris", () => {
    // Le témoin d'abord : si l'appel disparaît, le cas le dit.
    // 14.11.2026 (UK-08, audit 08-B4) : le veilleur ne lit plus la clé une SECONDE fois par
    // `kandidatenListe()` — il passe par `beides()` sous la clé partagée et trie par `select`.
    // Le contrat ne bouge pas : `ukKandidatenAus` rend la liste ENTIÈRE, retirés compris.
    expect(SRC, "le veilleur ne lit plus les candidats").toMatch(/ukKandidatenAus/);
    expect(SRC, "il ne lit plus la clé des décisions deux fois").toMatch(/beides\(\)/);
    // Et il ne filtre pas les retirés AVANT de juger.
    const avantLeJugement = CODE.slice(0, CODE.indexOf("pruefungLauf({"));
    expect(avantLeJugement.length, "l appel au tour est introuvable").toBeGreaterThan(200);
    expect(avantLeJugement).not.toMatch(/!k\.entfernt/);
    // Le nom de la variable le DIT, pour que la prochaine main hésite.
    expect(SRC).toMatch(/kandidatenAlle/);
  });

  it("il écrit sous l'acteur automatique, jamais sous un nom d'homme", () => {
    expect(SRC).toMatch(/kandidatHinzufuegen\(k, PRUEFUNG_AKTEUR\)/);
    expect(SRC).toMatch(/akteur: PRUEFUNG_AKTEUR/);
    expect(PRUEFUNG_AKTEUR).toBe("Automatische Prüfung");
  });

  it("il n'engage RIEN : aucune porte de réservation ni de décision", () => {
    // Le cœur de la clause : la Prüfung est automatique, l'acte qui engage
    // l'argent reste un clic d'homme.
    for (const verboten of ["entscheidungFesthalten", "zuordnungRepository.anlegen",
      "unterkunftRepository.anlegen", "zahlungErfassen", "parameterSetzen"])
      expect(SRC, `le veilleur ne doit pas appeler ${verboten}`).not.toMatch(new RegExp(verboten));
  });

  it("il ne touche qu'à SES cloches, et il les retire dans le même tour", () => {
    expect(SRC).toMatch(/sendeAlle\(lot\)/);
    expect(SRC).toMatch(/raeumeAuf\(\{ praefix: UK_PRUEFUNG_PRAEFIX/);
    expect(SRC).toMatch(/sollIds: lot\.map/);
    // Une cloche s'adresse au MÉTIER qui examine, jamais à une personne.
    expect(SRC).toMatch(/an: "dispo:unterkunft"/);
  });

  it("il ne tourne pas en rond : la signature ne contient pas l'heure", () => {
    const bloc = SRC.slice(SRC.indexOf("const signatur = ["), SRC.indexOf("zuletzt.current = signatur"));
    expect(bloc.length, "la signature est introuvable : ce cas ne mesure plus rien")
      .toBeGreaterThan(40);
    // Une signature qui contient l'heure change à chaque tour et ne garde rien.
    expect(bloc).not.toMatch(/lauf\.am|Date\.now|toISOString/);
    // Elle porte ce que le tour a DÉCIDÉ.
    expect(bloc).toMatch(/lauf\.anlegen/);
    expect(bloc).toMatch(/lauf\.entfernen/);
  });

  it("un tour qui n'a rien lu sort avant d'écrire", () => {
    const i = SRC.indexOf("praemissen.tragfaehig");
    const j = SRC.indexOf("kandidatHinzufuegen");
    expect(i, "la garde des prémisses est introuvable").toBeGreaterThan(-1);
    expect(i, "la garde doit venir AVANT la première écriture").toBeLessThan(j);
    // Et une liste de candidats non lue ne vaut pas une liste vide.
    expect(SRC).toMatch(/kandidatenAlle === null/);
  });

  it("il ne rend rien : c'est un veilleur, pas un écran", () => {
    expect(SRC).toMatch(/return null;/);
  });
});
