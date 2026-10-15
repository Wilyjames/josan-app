// ============================================================
//  LAUF 4 · D1 · LE MONDE SE REMET — OU LE BANC N'A PLUS DE PASSÉ.
//
//  15.10.2026 — CE BANC MESURE MA PROPRE POSE DE CE MATIN.
//
//  Le 15.10 j'ai posé, dans `notifications/repository.js`, le refus d'un
//  objet qui n'est pas un avis : `sende` ET `sendeAlle` LÈVENT, avec motif
//  nommé. Les bancs ont verdi, la suite est passée, et je l'ai poussé.
//
//  CE QUE JE N'AVAIS PAS MESURÉ : `sendeAlle` est AUSSI la porte par
//  laquelle LE PASSÉ REVIENT. `zustandSetzen` (banc/sandkasten.mjs:78)
//  remet les avis de l'instantané par un seul `sendeAlle`. Or les
//  instantanés PORTENT DÉJÀ des non-avis — écrits avant que la porte
//  refuse quoi que ce soit : 3 le 26.11, jusqu'à 9 à partir du 04.12,
//  217 en tout sur les 29 instantanés. Mon refus les rencontre à la
//  remise, lève, et la remise MEURT.
//
//  LE CHIFFRE NU, mesuré avant toute correction : 28 instantanés sur 29 ne
//  se remettent plus. Seul le premier (25.11, qui ne porte aucun non-avis)
//  survit. Un jour du banc se rejoue « depuis l'instantané de la veille »
//  (sandkasten.mjs, en-tête) : j'ai donc rendu le passé du banc illisible
//  pour 28 jours sur 29, pour empêcher l'écriture de 9 entrées que
//  personne ne peut lire.
//
//  UN REFUS QUI TUE LE PORTEUR DU PASSÉ N'EST PAS UNE GARDE, C'EST UNE
//  PANNE. Et mon banc `d1-20` était VERT pendant ce temps : il comptait
//  les refus et les cris, et un refus qui tue la remise est, pour lui, un
//  refus de plus et un cri de moins. UN BANC QUI COMPTE LES REFUS NE
//  MESURE PAS CE QUE LE REFUS A COÛTÉ.
//
//  ÉTAT ATTENDU : ROUGE avant la correction (28 remises qui lèvent),
//  VERT après. Ce banc NE SE DÉSARME PAS ensuite : il devient la garde qui
//  empêche qu'une garde de la cloche reprenne le passé du banc en otage.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zustandSetzen, zustandNehmen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const RACINE = path.resolve(import.meta.dirname, "../../../docs/AUTOPILOT/VT2609/LAUF-4");
const INSTANTANES = fs.readdirSync(RACINE)
  .filter((f) => /^SCHNAPPSCHUSS-BANC-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
const lire = (f) => JSON.parse(fs.readFileSync(path.join(RACINE, f), "utf8"));
const clean = (s) => typeof s === "string" && s.trim() !== "";
const estAvis = (n) => !!n && typeof n === "object" && !Array.isArray(n) && clean(n.an);

describe("D1 · le monde du banc se remet", () => {
  it("① ANTI-CREUX — il y a bien 29 instantanés, et ils portent tous un état à remettre", () => {
    expect(INSTANTANES.length, "aucun instantané lu : un zéro sans témoin").toBeGreaterThanOrEqual(29);
    for (const f of INSTANTANES) {
      const j = lire(f);
      expect(j.zustand && typeof j.zustand.mem, `${f} : pas de magasin`).toBe("object");
      expect(Array.isArray(j.zustand.meldungen), `${f} : pas de liste d'avis`).toBe(true);
    }
  });

  it("② LES NON-AVIS DÉJÀ DANS LE PASSÉ — relevé nommé, pas supposé", () => {
    const table = INSTANTANES.map((f) => {
      const m = lire(f).zustand.meldungen;
      const mauvais = m.filter((n) => !estAvis(n));
      return { jour: f.slice(19, 29), avis: m.length, nonAvis: mauvais.length,
        enveloppe: mauvais.filter((n) => n && n.n && typeof n.n === "object" && clean(n.n.an)).length };
    });
    const porteurs = table.filter((t) => t.nonAvis);
    // Le relevé est la preuve : il doit être vrai, pas seulement non vide.
    expect(table[0], "le premier jour ne porte aucun non-avis").toMatchObject({ nonAvis: 0 });
    expect(porteurs.length, "les jours qui portent un non-avis").toBe(INSTANTANES.length - 1);
    // ━━━ 15.10.2026 · LE RELEVÉ A CHANGÉ, ET CE N'EST PAS L'APP ━━━
    //  217 sur l'arbre d'avant le train 98. Sur le socle `8a7c0a57e`, qui a
    //  fondu `l4c-k2` : 117. CENT non-avis ont disparu parce que K2 a REMPLI
    //  le monde du banc — ce n'est pas l'app qui a guéri, c'est la mesure qui
    //  a cessé d'être aveugle (COORD, mot pour mot).
    //
    //  > UN RELEVÉ DE POPULATION N'EST PAS UNE PROPRIÉTÉ DU PROGRAMME : IL EST
    //  > DATÉ PAR L'ARBRE OÙ IL EST PRIS, ET IL SE REPREND, IL NE SE DÉFEND PAS.
    expect(table.reduce((s, t) => s + t.nonAvis, 0), "non-avis en tout").toBe(117);
    //  Et le pire jour avec : 9 avant le train 98, 5 sur le socle `8a7c0a57e`.
    //  Les deux chiffres du même relevé bougent ensemble, par la même cause.
    expect(Math.max(...table.map((t) => t.nonAvis)), "le pire jour").toBe(5);
  });

  it("③ CHAQUE INSTANTANÉ SE REMET — aucune remise ne lève", async () => {
    const morts = [];
    for (const f of INSTANTANES) {
      try { await zustandSetzen(lire(f).zustand); }
      catch (e) { morts.push(f.slice(19, 29) + " : " + String((e && e.message) || e).slice(0, 120)); }
    }
    expect(morts, "des instantanés ne se remettent plus — le banc n'a plus de passé").toEqual([]);
  });

  it("④ CE QUE LE MONDE PORTE APRÈS LA REMISE : tous les avis, et AUCUN non-avis", async () => {
    const j = lire("SCHNAPPSCHUSS-BANC-2026-11-26.json");
    const attendus = j.zustand.meldungen.filter(estAvis);
    await zustandSetzen(j.zustand);
    const dans = await notificationsRepository.meldungenVomTyp(null);
    expect(dans.length, "le monde remis porte les avis de l'instantané").toBe(attendus.length);
    expect(dans.filter((n) => !estAvis(n)).map((n) => n.id),
      "un non-avis a été re-déposé : la garde n'a pas mordu à la remise").toEqual([]);
    // Et le magasin du plan est revenu avec : la remise n'est pas partielle.
    const z = await zustandNehmen();
    expect(Object.keys(z.mem).filter((k) => k.startsWith("plan:week:")),
      "les semaines du plan sont revenues").toEqual(["plan:week:23.11-29.11.26"]);
  });

  it("⑤ LA GARDE MORD TOUJOURS SUR UNE ÉMISSION NEUVE — un non-avis ne s'écrit pas", async () => {
    await zustandSetzen(lire("SCHNAPPSCHUSS-BANC-2026-11-25.json").zustand);
    const avant = (await notificationsRepository.meldungenVomTyp(null)).length;
    let motif = null;
    try { await notificationsRepository.sende({ id: "d1-26-orphelin", typ: "x", titel: "Sans adresse" }); }
    catch (e) { motif = String(e && e.message); }
    expect(motif, "l'émetteur d'un non-avis est averti par le motif de son refus").toMatch(/ohne Empfänger/);
    const apres = await notificationsRepository.meldungenVomTyp(null);
    expect(apres.length, "rien n'a été écrit").toBe(avant);
    expect(apres.map((n) => n.id)).not.toContain("d1-26-orphelin");
  });

  it("⑥ UN LOT NE MEURT PLUS POUR UN DE SES MEMBRES — les valides passent, le non-avis est nommé", async () => {
    await zustandSetzen(lire("SCHNAPPSCHUSS-BANC-2026-11-25.json").zustand);
    const avant = (await notificationsRepository.meldungenVomTyp(null)).map((n) => n.id);
    const lot = [
      { id: "d1-26-bon-1", an: "dispo", typ: "x", titel: "A" },
      { id: "d1-26-mauvais", typ: "x", titel: "B" },                      // sans destinataire
      { n: { id: "d1-26-enveloppe", an: "ma:m01", typ: "x" }, akteur: "qqn" }, // l'enveloppe d'appel
      { id: "d1-26-bon-2", an: "ma:m01", typ: "x", titel: "C" },
    ];
    await notificationsRepository.sendeAlle(lot);
    const ids = (await notificationsRepository.meldungenVomTyp(null)).map((n) => n.id);
    expect(ids, "le premier valide est écrit").toContain("d1-26-bon-1");
    expect(ids, "le valide qui SUIT le non-avis est écrit aussi — le lot n'est pas mort en route").toContain("d1-26-bon-2");
    expect(ids, "le non-avis n'est pas écrit").not.toContain("d1-26-mauvais");
    expect(ids, "l'avis imbriqué dans l'enveloppe n'est pas déballé non plus").not.toContain("d1-26-enveloppe");
    expect(ids.length, "deux entrées de plus, pas quatre").toBe(avant.length + 2);
  });
});
