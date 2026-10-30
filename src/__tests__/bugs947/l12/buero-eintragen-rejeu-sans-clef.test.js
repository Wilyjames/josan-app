// ============================================================
//  BUGS-947 / L12 — `bueroRepository.eintragen` : LE REJEU DE L'APPELANT QUI
//  NE FRAPPE AUCUNE CLEF.
//
//  D'OU VIENT CE BANC. Un FAUX VERT nomme par L15, et route jusqu'ici par la
//  coordination. Le registre declare cette porte VERTE sur DOUBLE CLICK en
//  citant le verrou de la Freigabe de la paie (`if (sperre) throw new
//  Error(sperre)`) — or ce verrou rend LA MEME chose aux deux clics : il ne
//  distingue pas un rejeu d'une saisie. Pendant ce temps `didem-13` ⑦ mesure
//  la limite de la vraie garde : « sans clef d'emetteur, deux saisies font
//  encore 8 heures ». Quatre heures de bureau devenaient huit heures
//  PAYABLES.
//
//  CE QUE CE BANC TIENT, ET QUI EST DEUX CHOSES OPPOSEES :
//
//   ① SANS CLEF, un rejeu a contenu identique dans la minute ne pose qu'UNE
//     ligne — la porte est publique et la paie ne peut pas dependre de la
//     politesse de l'appelant.
//   ② AVEC CLEF, deux clefs valent toujours DEUX lignes. C'est la garantie
//     de `didem-13` ⑥ (« un homme peut faire deux creneaux de bureau le meme
//     jour … deux envois = deux clefs = deux lignes »), mesuree la-bas avec
//     un contenu IDENTIQUE. Elle vit hors de mon perimetre et sera relue par
//     son lot ; je la REPOSE ICI pour qu'elle ne puisse pas disparaitre avec
//     la relecture de ce fichier. Une garde de contenu posee sur TOUS les
//     appelants aurait refuse une saisie legitime — c'est precisement la
//     regle que L15 a rejetee trois fois sur mesure, et c'est pourquoi la
//     mienne ne tire QUE faute de clef.
//
//  A blanc : MEM, mode demo, aucun reseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_KEY } from "../../../modules/lohn/buero.js";

const AKTEUR = "VT2609 Lohn · Sabine Krug";
/** La matinee de bureau de m04, le 26.11 : 08:00-12:00, et AUCUNE clef. */
const SAISIE = { maId: "m04", datum: "2026-11-26", von: "08:00", bis: "12:00",
  notiz: "Büro · Lohnabrechnung vorbereiten", akteur: AKTEUR };

const lignes = async () => ((await sGet(BUERO_KEY, [])) || []).filter((e) => !e.geloescht);
const heures = (l) => l.reduce((s, e) => s + (+e.stunden || 0), 0);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("① sans clef d'emetteur : un rejeu ne paie pas deux fois", () => {
  it("deux saisies identiques dans la minute = UNE ligne de 4 heures", async () => {
    await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.eintragen({ ...SAISIE });
    const l = await lignes();
    expect(l.length, `${l.length} ligne(s) de Bürotag pour une seule matinée`).toBe(1);
    expect(heures(l), `${heures(l)} heures payables pour une matinée de 4 h`).toBe(4);
  });

  it("…et la porte REND la ligne deja ecrite, sans erreur a l'appelant", async () => {
    const un = await bueroRepository.eintragen({ ...SAISIE });
    const deux = await bueroRepository.eintragen({ ...SAISIE });
    expect(deux.id, "le second envoi rend la MEME ligne").toBe(un.id);
  });

  it("…et la trace ne double pas non plus", async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.eintragen({ ...SAISIE });
    const j = (await verlaufListe()).filter((x) => x && x.aktion === "buero_erfasst");
    expect(j.length, `${j.length} lignes « buero_erfasst » pour une seule matinée`).toBe(1);
  });
});

describe("② et RIEN de legitime n'est refuse", () => {
  // La garantie de `didem-13` ⑥, reposee dans mon perimetre.
  // QCM W1D.1 (30.10.2026, Inhaber : « Refuser au serveur ») : deux créneaux
  // le même jour restent deux lignes — s'ils ne se chevauchent pas. La même
  // fenêtre sous deux clefs est un chevauchement, la porte la refuse.
  it("DEUX CLEFS valent deux lignes pour deux creneaux distincts ; la meme fenetre est refusee", async () => {
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: "ruf-a" });
    await bueroRepository.eintragen({ ...SAISIE, von: "13:00", bis: "17:00", clientRequestId: "ruf-b" });
    await expect(bueroRepository.eintragen({ ...SAISIE, clientRequestId: "ruf-c" })).rejects.toThrow(/überschneidet sich/);
    const l = await lignes();
    expect(l.length, "deux envois, deux clefs : deux lignes").toBe(2);
    expect(heures(l), "deux créneaux de 4 h").toBe(8);
  });

  it("la MEME clef vaut toujours une seule ligne", async () => {
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: "ruf-a" });
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: "ruf-a" });
    expect((await lignes()).length).toBe(1);
  });

  it("un seul champ qui differe est une saisie DIFFERENTE, et elle passe", async () => {
    // Quatre voisinages, un par champ de l'egalite : chacun doit passer.
    await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.eintragen({ ...SAISIE, von: "13:00", bis: "17:00" });
    // QCM W1D.1 : la notiz seule ne fait pas une seconde fenêtre — même créneau = chevauchement refusé
    await expect(bueroRepository.eintragen({ ...SAISIE, notiz: "Büro · Ablage" })).rejects.toThrow(/überschneidet sich/);
    await bueroRepository.eintragen({ ...SAISIE, datum: "2026-11-27" });
    await bueroRepository.eintragen({ ...SAISIE, maId: "m05" });
    const l = await lignes();
    expect(l.length, "quatre saisies distinctes restent quatre lignes").toBe(4);
  });

  it("une ligne JETEE ne bloque pas sa ressaisie : c'est une decision", async () => {
    const un = await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.loeschen(un.id, AKTEUR, "Tippfehler");
    await bueroRepository.eintragen({ ...SAISIE });
    const l = await lignes();
    expect(l.length, "la ressaisie après une mise à la corbeille entre").toBe(1);
    expect(heures(l)).toBe(4);
  });

  it("hors de la fenetre d'une minute, ce n'est plus un rejeu : la porte juge la saisie (QCM W1D.1 : meme creneau refuse)", async () => {
    const un = await bueroRepository.eintragen({ ...SAISIE });
    // On vieillit la ligne ecrite de deux minutes, dans le magasin lui-meme :
    // c'est le seul moyen a blanc de franchir la fenetre sans horloge truquee.
    const toutes = (await sGet(BUERO_KEY, [])) || [];
    await (await import("../../../lib/storage.js")).sSet(BUERO_KEY,
      toutes.map((e) => (e.id === un.id
        ? { ...e, ts: new Date(Date.parse(e.ts) - 120000).toISOString() } : e)));
    await expect(bueroRepository.eintragen({ ...SAISIE }), "deux minutes plus tard, ce n'est plus un rejeu rendu : c'est un chevauchement")
      .rejects.toThrow(/überschneidet sich/);
    const l = await lignes();
    expect(l.length).toBe(1);
    expect(heures(l)).toBe(4);
  });
});

describe("③ le verdict ne depend d'aucun fuseau", () => {
  // La porte est enveloppee par `seriellesRepository` : son `toString()` rend
  // l'enveloppe, pas le corps. On lit donc LA SOURCE, comme la maison le fait
  // partout (n°303 : les ecrans se mesurent a la source).
  it("la fenetre se juge sur des INSTANTS absolus, lu dans la source", () => {
    const src = readFileSync(new URL("../../../modules/lohn/buero.js", import.meta.url), "utf8");
    const i = src.indexOf("async eintragen({");
    expect(i, "`eintragen` introuvable dans buero.js").toBeGreaterThan(-1);
    const corps = src.slice(i, src.indexOf("\n  async ", i + 10));
    const j = corps.indexOf("if (!ruf) {");
    expect(j, "la garde sans clef a disparu de `eintragen`").toBeGreaterThan(-1);
    const garde = corps.slice(j, corps.indexOf("\n    }", j));
    // Des instants absolus, et aucune lecture de jour LOCAL : une frontiere de
    // minute ne se franchit pas a cause d'un fuseau.
    expect(garde).toMatch(/Date\.parse/);
    expect(garde, "aucune lecture de jour local dans la fenetre")
      .not.toMatch(/isoDay|berlinTag|getFullYear|getMonth|toLocale/);
    // Et la fenetre est bien UNE minute, nommee en clair.
    expect(garde).toMatch(/60000/);
  });
});
