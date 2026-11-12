// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  CAS REJOUE — R17 : « "Erinnerung" ne reveille pas : le journal de statut
//  sait POSER un lu, pas le RETIRER » (logic.js `wendeStatusAn`,
//  `gelesen_am: s.g || n.gelesen_am`).
//  Verdict du 02.09 : REFUTE, rendu en LISANT `aktionenFuer`. Le banc voisin
//  (agenten-r17-schlummern-und-quittung.test.js) fixe la FONCTION PURE ; il ne
//  rejoue pas le chemin. Ici, on tente de produire l'etat denonce — « la
//  notification tombe dans Infos et ne reemerge jamais » — par les portes
//  reelles, bout a bout.
//
//  PORTES ESSAYEES (aucune donnee posee a la main dans le magasin) :
//    · seedeDemoNotifications()  — la porte « Demo laden » depuis un compte
//      reel : c'est ELLE qui ecrit dans state:notifv2 les notifications qui
//      portent leur PROPRE `gelesen_am` (dn09/dn10/mn05), la seule matiere
//      capable de faire mordre le defaut ;
//    · _kvBackend.list(who)      — le chemin qui tourne en production ;
//    · aktionenFuer(n)           — les boutons que l'ecran offre VRAIMENT ;
//    · _kvBackend.erinnern(...)  — le geste accuse, joue sur CHAQUE cloche qui
//      porte reellement le bouton ;
//    · gruppiere(list)           — la section ou la cloche la range apres.
//
//  RESULTAT MESURE : l'etat ne se produit par aucune de ces portes. Aucune
//  cloche qui porte deja son `gelesen_am` n'offre « Erinnerung », et celles
//  qui l'offrent reemergent bien apres le snooze. Le banc reste comme
//  garde-fou : si la garde de `aktionenFuer` s'assouplit un jour, la boucle
//  ci-dessous produira le cas et rougira.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { aktionenFuer, istOffen, gruppiere } from "../logic.js";
import { _kvBackend, _resetDemo, seedeDemoNotifications } from "../repository.js";

const PROFILE = [
  { art: "ma", id: "m1" },
  { art: "ma", id: "dorian-hellmann" },
  { art: "dispo", drole: "master" },
  { art: "dispo", drole: "einsatzleiter" },
  { art: "dispo", drole: "lohn" },
];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); // le chemin KV : celui qui tourne en production
  _resetDemo && _resetDemo();
  await seedeDemoNotifications(new Date());
});
afterEach(() => { setDemo(false); });

describe("R17 rejoue · « Erinnerung » par les portes reelles", () => {
  it("le banc a bien de la matiere : la porte « Demo laden » remplit state:notifv2 de cloches DEJA LUES", async () => {
    let gelesene = 0;
    for (const who of PROFILE)
      for (const n of await _kvBackend.list(who)) if (n.gelesen_am) gelesene++;
    expect(gelesene,
      "sans cloche portant son propre gelesen_am, le rejeu ne prouverait rien").toBeGreaterThan(0);
  });

  it("SAIN — aucune cloche qui porte deja son `gelesen_am` ne se voit offrir « Erinnerung »", async () => {
    for (const who of PROFILE) {
      for (const n of await _kvBackend.list(who)) {
        if (!n.gelesen_am) continue;
        if (istOffen(n)) continue; // kritisch sans accuse : elle reste « a traiter »
        expect(aktionenFuer(n).some((a) => a.kind === "snooze"),
          `${who.art}:${who.id || who.drole} · ${n.id} — deja lue, le bouton ne doit pas exister`)
          .toBe(false);
      }
    }
  });

  it("SAIN — chaque cloche qui offre REELLEMENT « Erinnerung » reemerge apres le snooze", async () => {
    let joue = 0;
    for (const who of PROFILE) {
      const liste = await _kvBackend.list(who);
      for (const n of liste) {
        if (!aktionenFuer(n).some((a) => a.kind === "snooze")) continue;
        joue++;
        await _kvBackend.erinnern(who, n.id, 3);
        const nach = (await _kvBackend.list(who)).find((x) => x.id === n.id);
        if (!nach) continue; // une cloche derivee peut disparaitre de la fenetre
        // La promesse exacte de `erinnern` (repository.js) : « repousse la
        // Frist ET remet la notif en NON-LUE ». C'est CE mot-la que le defaut
        // annonce disait avale par `wendeStatusAn`.
        expect(nach.gelesen_am,
          `${who.art}:${who.id || who.drole} · ${n.id} — snoozee, elle doit etre non-lue`)
          .toBeFalsy();
        // …et elle ne quitte pas la section ou la cloche la range.
        const { zuErledigen, infos } = gruppiere([nach]);
        expect(zuErledigen.length + infos.length).toBe(1);
      }
    }
    expect(joue, "aucun snooze joue : le rejeu n'aurait rien mesure").toBeGreaterThan(0);
  });

  it("SAIN — une cloche emise par l'app (sans `gelesen_am` propre), lue puis snoozee, redevient non-lue", async () => {
    const who = { art: "ma", id: "m1" };
    await _kvBackend.sende({
      id: "rejeu-r17", an: "ma:m1", typ: "nachricht", prioritaet: "wichtig",
      titel: "Rueckfrage", text: "Bitte melde dich.",
    });
    await _kvBackend.markGelesen(who, "rejeu-r17");
    const gelesen = (await _kvBackend.list(who)).find((x) => x.id === "rejeu-r17");
    expect(gelesen.gelesen_am, "la lecture doit d'abord etre posee").toBeTruthy();

    await _kvBackend.erinnern(who, "rejeu-r17", 3);
    const nach = (await _kvBackend.list(who)).find((x) => x.id === "rejeu-r17");
    expect(nach.gelesen_am, "le snooze RETIRE bien la lecture qu'il avait posee").toBeFalsy();
    expect(istOffen(nach)).toBe(true);
  });
});
