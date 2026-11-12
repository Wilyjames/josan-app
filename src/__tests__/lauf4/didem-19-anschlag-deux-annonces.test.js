// ============================================================
//  LAUF 4 · D-IDEM ⑲ · PORTE `anschlaegeRepository.erstellen`
//  AUCUNE GARDE : `src/modules/anschlaege/repository.js:72`
//  CE QUE LE SECOND GESTE DOUBLE — MESURÉ AVANT LE CORRECTIF : **2 annonces**
//  identiques au tableau pour UN clic. Et ce n'est pas seulement du bruit :
//   · chacune réclame sa Lesebestätigung à TOUTE la maison — une signature de
//     plus par personne, pour rien ;
//   · chacune pousse la rétention `.slice(-MAX)` de la porte, qui ÉVINCE une
//     annonce ancienne **avec ses quittances** (R16 A10, l.96-105). Un doublon
//     coûte donc une annonce VRAIE à l'autre bout de la liste.
//  LE GESTE QUI LES DOUBLE : le même formulaire envoyé deux fois — double clic
//  sur « Veröffentlichen », F5 pendant l'envoi, rejeu de la file hors-ligne.
//
//  C'EST LA PORTE SŒUR DE `anschlaegeRepository.loeschen`, déjà fermée par
//  D-IDEM (banc ⑫). Les deux ne se corrigent PAS de la même façon, et c'est
//  le point intéressant : au retrait, la clef ne peut pas vivre sur
//  l'enregistrement (il n'existe plus), donc elle vit dans un anneau borné sur
//  le magasin. ICI l'enregistrement NAÎT : la clef vit SUR LUI, l'idiome de la
//  maison, aucun registre séparé à tenir.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026 :
//  `src/modules/anschlaege/repository.js:88`.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { anschlaegeRepository } from "../../modules/anschlaege/repository.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "anschlaegeRepository.erstellen";
const LIGNE = "src/modules/anschlaege/repository.js:88";

const ANNONCE = { titel: "Betriebsversammlung", text: "Freitag 14 Uhr, Halle 2",
  von: "le propriétaire", vonRolle: "master", zielgruppe: null };
const RUF = "ruf-aushang-2026-10-15-betriebsversammlung";

const annonces = async () => ((await anschlaegeRepository.list()).items) || [];

describe(`LAUF 4 · D-IDEM ⑲ · ${PORTE} — une annonce publiée deux fois fait deux annonces`, () => {
  beforeEach(() => monde());

  it("① SANS CLEF : le second envoi ne publie plus — l'accusation est RETOURNÉE", async () => {
    // 15.10.2026 — cette clause était le témoin de l'accusation : sans clef,
    // 2 annonces pour un clic, les MÊMES mots sous deux ids. 17.10.2026
    // (train 4) : la porte a reçu la garde de contenu de la maison (la forme
    // que le propriétaire a tranchée pour buero, 14-16.10) — l'égalité de contenu
    // ENTIÈRE dans la minute, en sautant les pièces à clef. Le rejeu sans
    // clef retombe sur l'annonce déjà écrite, et le second départ se NOMME.
    const { deux } = await deuxFois(anschlaegeRepository.erstellen, { ...ANNONCE });
    const a = await annonces();
    expect(a.length, `${PORTE} : sans clef, ${a.length} annonce(s) pour un clic`).toBe(1);
    expect(deux.wiederholung, "et le second départ se nomme").toBe(true);
    expect(deux.anschlag.id, "l'annonce rendue est celle déjà écrite").toBe(a[0].id);
  });

  it("② LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE annonce", async () => {
    await deuxFois(anschlaegeRepository.erstellen, { ...ANNONCE, clientRequestId: RUF });
    const a = await annonces();
    expect(a.length, `${PORTE} (${LIGNE}) : ${a.length} annonce(s) pour un seul envoi`).toBe(1);
    expect(a[0].titel).toBe("Betriebsversammlung");
  });

  it("③ ET L'APPELANT N'EST PAS REFUSÉ : il reçoit l'annonce déjà écrite, nommée", async () => {
    // Forme (a), mot pour mot : « le second envoi est IGNORÉ — aucune erreur
    // rendue, aucun second effet, le premier envoi fait foi ». L'écran qui
    // enchaîne sur `r.anschlag.id` (la cloche, `anschlagZiel`) continue donc
    // de travailler sur la BONNE annonce.
    const un = await anschlaegeRepository.erstellen({ ...ANNONCE, clientRequestId: RUF });
    const deux = await anschlaegeRepository.erstellen({ ...ANNONCE, clientRequestId: RUF });
    expect(deux.anschlag.id, "la même annonce est rendue").toBe(un.anschlag.id);
    expect(deux.wiederholung, "et le second départ se NOMME").toBe(true);
  });

  it("④ ET LA RÉTENTION NE MANGE PLUS UNE ANNONCE POUR RIEN", async () => {
    // Le cœur du grief : une place de la liste perdue, c'est une annonce
    // ancienne évincée AVEC ses quittances. Un doublon en consommait une.
    await anschlaegeRepository.erstellen({ titel: "Ancienne", text: "à garder",
      von: "le propriétaire", vonRolle: "master", clientRequestId: `${RUF}-vieille` });
    await deuxFois(anschlaegeRepository.erstellen, { ...ANNONCE, clientRequestId: RUF });
    const a = await annonces();
    expect(a.length, "deux annonces au total, pas trois").toBe(2);
    expect(a.map((x) => x.titel), "et l'ancienne est toujours là")
      .toEqual(["Ancienne", "Betriebsversammlung"]);
  });

  it("⑤ ET LA TRACE NE DOUBLE PAS — y compris celle de l'éviction", async () => {
    await deuxFois(anschlaegeRepository.erstellen, { ...ANNONCE, clientRequestId: RUF });
    const j = await journal("anschlaege", "verdraengt");
    expect(j.length, `${j.length} ligne(s) « verdraengt » pour un seul envoi`).toBe(0);
  });

  it("⑥ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux publications voulues restent deux annonces", async () => {
    // Le même texte republié volontairement — un rappel la veille, par exemple.
    await anschlaegeRepository.erstellen({ ...ANNONCE, clientRequestId: `${RUF}-a` });
    await anschlaegeRepository.erstellen({ ...ANNONCE, clientRequestId: `${RUF}-b` });
    expect(await annonces()).toHaveLength(2);
  });

  it("⑦ ET LES GARDES DE LA MAISON PARLENT TOUJOURS AVANT LA CLEF", async () => {
    // Le rôle sans droit d'écriture `anschlaege` (S72, la matrice : le
    // `statistiker` n'est pas des huit profils qui gèrent les Aushänge).
    await expect(anschlaegeRepository.erstellen({ ...ANNONCE, vonRolle: "statistiker",
      clientRequestId: RUF })).rejects.toThrow("Diese Rolle darf keine Aushänge verwalten");
    // Et l'annonce VIDE : écran ET réseau refusent le même vide (R16 A5) — la
    // porte rend `{ leer: true }`, elle n'écrit pas, et la clef n'y change rien.
    const vide = await anschlaegeRepository.erstellen({ ...ANNONCE, titel: "", text: "  ",
      clientRequestId: RUF });
    expect(vide.leer, "l'annonce vide reste nommée vide").toBe(true);
    expect(await annonces()).toHaveLength(0);
  });
});
