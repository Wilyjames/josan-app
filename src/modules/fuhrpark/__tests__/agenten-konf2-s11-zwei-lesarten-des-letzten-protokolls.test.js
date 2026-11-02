// ============================================================
//  S11 · CONFIRMATION KONF2, SECOND PASSAGE (05.09.2026, soir) —
//  DEUX LECTURES DE « LE DERNIER PROTOCOLE », ET ELLES SE CONTREDISAIENT.
//
//  D'OÙ ÇA VIENT. Le correctif de 20 h 13 (S11.fix.json, repariert[2]) a fait
//  entrer `letztesProtokoll` dans le périmètre de S11 : il lui a retiré les PV
//  révoqués, et depuis, cette fonction NE SERT PLUS SEULEMENT à savoir chez qui
//  est la voiture — elle décide de TROIS choses qu'un homme lit :
//    ① le plancher du compteur À LA PORTE (`protokollFehler` :
//       « Kilometerstand kann nicht zurückgehen (zuletzt N km) ») ;
//    ② le chiffre ÉCRIT sous le champ Kilometerstand du sheet
//       (`.fz-prot-kmvor`, « 📍 Zuletzt eingetragen: N km ») ;
//    ③ `startArt` — si le sheet s'ouvre sur ➡ Übernahme ou sur ↩ Rückgabe.
//  Le même fix l'a écrit noir sur blanc dans son `offen` : cette fonction lit
//  « plus récent » À L'HORLOGE, quand `protokollWiderrufen` a dû apprendre le
//  04.09 à le lire dans l'ORDRE DE CRÉATION. « Aucun cas mesuré », disait-il.
//  EN VOICI UN, et il est chiffré.
//
//  LE DÉFAUT. `sort` est STABLE (ES2019) : sur deux `ts` égaux il rend le
//  PREMIER du tableau — c'est-à-dire LE PLUS ANCIEN. Le retrait, lui, appelle
//  « plus récent » celui qui vient APRÈS dans la liste. Sur l'égalité que le
//  superviseur du 04.09 a mesurée en production (« deux PV du même véhicule
//  nés dans la même milliseconde »), la maison tenait donc DEUX RÉPONSES
//  OPPOSÉES à une seule question : chez qui est cette voiture, et à quel
//  compteur ? Conséquence directe, cellule ③ : LE COMPTEUR POUVAIT RECULER DE
//  60 000 KM sur un procès-verbal signé — exactement la famille du défaut du
//  02.09 (« il pouvait RECULER de 162 000 km »), rouverte par le bas.
//
//  LA RÉPARATION, À LA PORTE : une seule lecture, celle du retrait — le
//  dernier PV NON RÉVOQUÉ dans l'ordre du dossier. L'ordre du tableau EST
//  l'ordre de création (`protokollAnlegen` ajoute en queue,
//  `protokollWiderrufen` marque sur place, rien ne réordonne).
//
//  CE QUE CE BANC MESURE :
//   ① LA DIVERGENCE, sur la VRAIE porte — les deux fonctions désignent
//      désormais LE MÊME procès-verbal.
//   ② L'INVARIANT QUI LES RÉCONCILIE — `letztesProtokoll` désigne exactement
//      le PV pour lequel `protokollWiderrufen` ne trouve « aucun plus récent ».
//   ③ CE QUE LA DIVERGENCE COÛTAIT À S11 — le compteur qui recule à la porte,
//      et le chiffre FAUX écrit sous le champ (`.fz-prot-kmvor`).
//   ④ RIEN N'EST PERDU — l'ordre normal, le PV révoqué hors de l'état
//      (repariert[2] du même jour, non touché), `startArt`, la voiture nue.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { letztesProtokoll, protokollFehler } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import FahrzeugProtokollSheet from "../components/FahrzeugProtokollSheet.jsx";

const MANAGER = "P-KETTE-S11-K2B-FUHRPARK";
const TEMOIN = "P-KETTE-S11-K2B-TEMOIN";
const RECHT = { rolle: "fuhrpark" };
const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
const FZ = "fz-s11-k2b";

/** LA MILLISECONDE PARTAGÉE — le cas que le superviseur du 04.09 a mesuré en
 *  production, et que ce banc rejoue à l'identique. */
const MEME_MS = "2026-09-05T18:30:00.000Z";
const KM_PRIS = 120000;   // PV n°1 — Übernahme
const KM_RENDU = 180000;  // PV n°2 — Rückgabe, 60 000 km plus loin

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: MANAGER, rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: FZ, kennzeichen: "P-KETTE-S11 K2B", name: "VW Caddy", typ: "auto",
      tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: null }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: { "p-kette-temoin": { nummer: "B-K2B", gueltigBis: IN_TAGEN(300), klassen: "B" } },
    protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
});

/** La charge EXACTE que `FahrzeugProtokollSheet.speichern` envoie. */
const chargeDuSheet = (p) => ({
  fahrzeugId: FZ, maId: "p-kette-temoin", maName: TEMOIN, art: "uebernahme",
  km: "", tank: "voll", zustand: "P-KETTE-S11-K2B — Konfirmation", maengel: "",
  bedingungen: "Schäden/Strafen", bedingungenOk: true, schaedenUebernahme: true,
  selbstAbholung: false, unterschriftId: "file:sig-k2b", wer: MANAGER, rolle: "fuhrpark",
  ...p });

const dossier = () => sGet(FUHRPARK_KEY, null);

/** DEUX PV NÉS DANS LA MÊME MILLISECONDE — posés par la VRAIE porte, puis
 *  ramenés à l'horodatage commun que la production a produit. C'est la seule
 *  chose que ce helper fabrique : le reste (ordre, contenu, état du véhicule)
 *  vient du dépôt lui-même. */
async function deuxPvDansLaMemeMilliseconde() {
  const pris = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_PRIS }));
  const rendu = await fuhrparkRepository.protokollAnlegen(
    chargeDuSheet({ art: "rueckgabe", km: KM_RENDU }));
  const S = await dossier();
  await sSet(FUHRPARK_KEY, { ...S,
    protokolle: S.protokolle.map((p) => ({ ...p, ts: MEME_MS })) });
  return { pris, rendu };
}

// ------------------------------------------------------------
//  ① LA DIVERGENCE — deux fonctions, une seule question
// ------------------------------------------------------------
describe("S11/KONF2b · ① « le dernier protocole » ne peut avoir qu'une réponse", () => {
  it("sur deux PV de la même milliseconde, l'état est le DERNIER CRÉÉ — pas le premier du tableau", async () => {
    const { pris, rendu } = await deuxPvDansLaMemeMilliseconde();
    const S = await dossier();

    // L'ordre du dossier EST l'ordre de création : la porte ajoute en queue.
    expect(S.protokolle.map((p) => p.id),
      "protokollAnlegen ajoute en queue — l'invariant sur lequel tout repose")
      .toEqual([pris.id, rendu.id]);
    expect(new Set(S.protokolle.map((p) => p.ts)).size,
      "les deux PV portent bien le MÊME horodatage").toBe(1);

    expect(letztesProtokoll(S.protokolle, FZ).id,
      "le tri à l'horloge rendait le PLUS ANCIEN (sort est stable sur l'égalité)")
      .toBe(rendu.id);
    expect(letztesProtokoll(S.protokolle, FZ).km).toBe(KM_RENDU);
  });

  it("et la porte du retrait dit la MÊME chose : le premier n'est plus révocable, le second l'est", async () => {
    const { pris, rendu } = await deuxPvDansLaMemeMilliseconde();

    // Ce que `protokollWiderrufen` appelle « plus récent » depuis le 04.09.
    await expect(fuhrparkRepository.protokollWiderrufen(pris.id, "Irrtum", MANAGER, RECHT))
      .rejects.toThrow(/neueres Protokoll/);

    // Le second, lui, part — et c'est exactement celui que `letztesProtokoll`
    // désignait à la ligne d'avant. Une seule réponse, deux portes.
    const w = await fuhrparkRepository.protokollWiderrufen(rendu.id, "Irrtum", MANAGER, RECHT);
    expect(w.widerrufen).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② L'INVARIANT — écrit une fois, vérifié sur tout le dossier
// ------------------------------------------------------------
describe("S11/KONF2b · ② l'invariant qui réconcilie les deux lectures", () => {
  it("`letztesProtokoll` désigne EXACTEMENT le PV que le retrait accepte de révoquer", async () => {
    await deuxPvDansLaMemeMilliseconde();
    const S = await dossier();
    const liste = S.protokolle;
    const dernier = letztesProtokoll(liste, FZ);

    for (const p of liste) {
      // La lecture du retrait, mot pour mot (repository.js) : « plus récent »
      // = vient APRÈS dans la liste, non révoqué, même véhicule.
      const pos = liste.findIndex((x) => x.id === p.id);
      const spaeter = liste.find((x, i) => i > pos && !x.widerrufen && x.fahrzeugId === p.fahrzeugId);
      expect(!spaeter, `« aucun plus récent » et « c'est le dernier » doivent coïncider (${p.id})`)
        .toBe(p.id === dernier.id);
    }
  });

  it("l'invariant tient encore APRÈS un retrait — le dernier redevient celui d'avant", async () => {
    const { pris, rendu } = await deuxPvDansLaMemeMilliseconde();
    await fuhrparkRepository.protokollWiderrufen(rendu.id, "Falsches Fahrzeug", MANAGER, RECHT);

    const S = await dossier();
    expect(S.protokolle.find((x) => x.id === rendu.id).widerrufen,
      "on ne supprime rien — le PV reste, marqué").toBe(true);
    expect(letztesProtokoll(S.protokolle, FZ).id,
      "l'état retombe sur le PV d'avant, celui qui n'a jamais été retiré").toBe(pris.id);

    // Et le retrait du premier devient possible : plus rien après lui.
    const w = await fuhrparkRepository.protokollWiderrufen(pris.id, "Aussi une erreur", MANAGER, RECHT);
    expect(w.widerrufen).toBe(true);
    expect(letztesProtokoll((await dossier()).protokolle, FZ),
      "plus aucun PV ne fait l'état — la voiture est nue").toBeNull();
  });
});

// ------------------------------------------------------------
//  ③ CE QUE LA DIVERGENCE COÛTAIT — un compteur qui recule, un chiffre faux
// ------------------------------------------------------------
describe("S11/KONF2b · ③ le compteur reculait de 60 000 km sur un PV SIGNÉ", () => {
  it("LA PORTE refuse désormais le compteur du PV réellement le plus récent", async () => {
    await deuxPvDansLaMemeMilliseconde();
    const S = await dossier();

    // La lecture à l'horloge désignait le PV d'Übernahme (120 000 km) : un
    // nouveau PV à 130 000 passait — alors que la voiture est rentrée à
    // 180 000. Le procès-verbal SIGNÉ inscrivait un compteur qui recule.
    expect(protokollFehler(chargeDuSheet({ km: 130000 }), S.protokolle),
      "un compteur inférieur au dernier relevé ne doit JAMAIS passer")
      .toMatch(new RegExp(`zuletzt ${KM_RENDU} km`));

    // À la porte pour de vrai, pas seulement dans la fonction.
    await expect(fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 130000 })))
      .rejects.toThrow(new RegExp(`zuletzt ${KM_RENDU} km`));

    // Ce qui AVANCE passe toujours — la porte n'est pas devenue muette.
    const neuf = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_RENDU + 12 }));
    expect(neuf.km).toBe(KM_RENDU + 12);
  });

  it("L'ÉCRAN écrit le bon chiffre sous le champ Kilometerstand", async () => {
    await deuxPvDansLaMemeMilliseconde();
    const S = await dossier();
    const html = renderToStaticMarkup(createElement(FahrzeugProtokollSheet, {
      fahrzeug: { id: FZ, kennzeichen: "P-KETTE-S11 K2B", name: "VW Caddy", tuevBis: IN_TAGEN(300) },
      fp: { protokolle: S.protokolle, fuehrerscheine: {} },
      mitarbeiter: [{ id: "p-kette-temoin", name: TEMOIN }],
      wer: MANAGER, rolle: "fuhrpark", toast: () => {}, onClose: () => {},
    }));

    expect(html, "le plancher du compteur doit être écrit AVANT la signature")
      .toContain("fz-prot-kmvor");
    expect(html, "l'homme lisait 120 000 et se faisait refuser à 180 000")
      .toContain(String(KM_RENDU));
    expect(html.slice(html.indexOf("fz-prot-kmvor"), html.indexOf("fz-prot-kmvor") + 200),
      "le chiffre du PV le plus ancien n'a rien à faire sous le champ")
      .not.toContain(String(KM_PRIS));
  });
});

// ------------------------------------------------------------
//  ④ RIEN N'EST PERDU — les acquis du même jour tiennent
// ------------------------------------------------------------
describe("S11/KONF2b · ④ ce que la nouvelle lecture ne casse pas", () => {
  it("l'ordre normal (horodatages croissants) rend le même dernier qu'avant", async () => {
    const pris = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_PRIS }));
    const rendu = await fuhrparkRepository.protokollAnlegen(
      chargeDuSheet({ art: "rueckgabe", km: KM_RENDU }));
    const S = await dossier();
    expect(S.protokolle.find((p) => p.id === pris.id).ts <= S.protokolle.find((p) => p.id === rendu.id).ts,
      "les horodatages sont bien croissants dans le cas ordinaire").toBe(true);
    expect(letztesProtokoll(S.protokolle, FZ).id).toBe(rendu.id);
  });

  it("un PV RÉVOQUÉ reste hors de l'état — repariert[2] du même jour, intact", async () => {
    const faute = await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: 999999 }));
    await fuhrparkRepository.protokollWiderrufen(faute.id, "Falsche Zahl getippt", MANAGER, RECHT);
    const S = await dossier();
    expect(S.protokolle.find((x) => x.id === faute.id).widerrufen).toBe(true);
    expect(letztesProtokoll(S.protokolle, FZ),
      "un PV révoqué ne verrouille plus le compteur POUR TOUJOURS").toBeNull();
    // Et la voiture revit : le compteur réel repasse la porte.
    expect((await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_PRIS }))).km).toBe(KM_PRIS);
  });

  it("un véhicule SANS aucun protocole n'a pas d'état — et un autre véhicule ne le lui donne pas", async () => {
    await fuhrparkRepository.protokollAnlegen(chargeDuSheet({ km: KM_PRIS }));
    const S = await dossier();
    expect(letztesProtokoll(S.protokolle, "fz-un-autre"),
      "le dernier PV d'une voiture ne déteint pas sur la voisine").toBeNull();
    expect(letztesProtokoll([], FZ)).toBeNull();
    expect(letztesProtokoll(null, FZ), "un dossier vide ne lève rien").toBeNull();
  });

  it("`startArt` suit la même lecture : après la Rückgabe la plus récente, le sheet propose l'ÜBERNAHME", async () => {
    await deuxPvDansLaMemeMilliseconde();
    const S = await dossier();
    const html = renderToStaticMarkup(createElement(FahrzeugProtokollSheet, {
      fahrzeug: { id: FZ, kennzeichen: "P-KETTE-S11 K2B", name: "VW Caddy", tuevBis: IN_TAGEN(300) },
      fp: { protokolle: S.protokolle, fuehrerscheine: {} },
      mitarbeiter: [{ id: "p-kette-temoin", name: TEMOIN }],
      wer: MANAGER, rolle: "fuhrpark", toast: () => {}, onClose: () => {},
    }));
    const i = html.indexOf("seg2");
    expect(html.slice(i, i + 400),
      "le sheet proposait la RÜCKGABE d'une voiture déjà rentrée")
      .toMatch(/class="on"[^<]*>➡/);
  });
});
