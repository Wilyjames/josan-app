// ============================================================
//  BLOC 27c — GLOBALE DEMO : LE SITE ENTIER, SANS TRACE (Wortlaut 68)
//
//  « le site doit fonctionner comme si cetait normal..mais les changement
//   ne zahlen que innerhalb la demo … lorsque lon va enlever le mode
//   demo..tout les donnes des test doivent ne pas etre cnsideres »
//
//  Deux promesses, testées ici l'une après l'autre :
//   A · FIDÉLITÉ — en démo, l'app est COMPLÈTE : les semaines, les
//       sidecars, les conversations, les pièces jointes et les avatars
//       qui existaient sont là (sinon « comme si c'était normal » est faux).
//   B · SANS TRACE — tout ce qu'on fait en démo reste dans le monde démo ;
//       à la sortie, le réel est exactement ce qu'il était.
//
//  Deux trous trouvés le 06.08 et corrigés ici :
//   · `foto:` n'était pas isolé → une photo de profil changée en démo
//     écrasait la vraie et lui survivait ;
//   · chats/fichiers/avatars n'étaient pas copiés à l'activation → la démo
//     s'ouvrait amputée (documents impossibles à ouvrir).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, istGlobalDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import {
  globalDemoStatus, globalDemoAktivieren, globalDemoDeaktivieren, werksReset,
  GLOBAL_DEMO_KEY,
} from "../modules/demo/global.js";
import { materialRepository } from "../modules/material/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";

const ADMIN = "Administrator";

/** L'état réel « avant », tel qu'une entreprise en production l'aurait. */
async function echteWeltAufbauen() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
  await sSet("plan:index", ["03.08-09.08"]);
  await sSet("plan:week:03.08-09.08", { tag: "03.08-09.08", blocks: [{ echt: true }] });
  await sSet("state:ln", { "03.08-09.08|0|0": { fileId: "f-echt" } });
  await sSet("state:chatindex", ["k1"]);
  await sSet("chat:konv:k1", [{ id: "m1", text: "echte Nachricht" }]);
  await sSet("state:fileindex", ["f-echt"]);
  await sSet("file:f-echt", { name: "LN_echt.pdf", data: "AAA" });
  await sSet("foto:ma-anna", "avatar-echt");
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setGlobalDemo(false);
  _resetDemo();
});
afterEach(() => setGlobalDemo(false));

// ============================================================
//  A · LA FIDÉLITÉ — « comme si c'était normal » (8)
// ============================================================
describe("A · en démo, l'app est COMPLÈTE", () => {
  it("A1 · le drapeau se lève et se lit partout", async () => {
    await echteWeltAufbauen();
    expect((await globalDemoStatus()).aktiv).toBe(false);
    await globalDemoAktivieren(ADMIN, "master");
    expect(istGlobalDemo()).toBe(true);
    expect((await globalDemoStatus()).aktiv).toBe(true);
    await globalDemoDeaktivieren(ADMIN, "master");
  });

  it("A2 · les SEMAINES du plan sont là (photographiées à l'activation)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect(await sGet("plan:index", null)).toEqual(["03.08-09.08"]);
      expect((await sGet("plan:week:03.08-09.08", null)).blocks[0].echt).toBe(true);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A3 · les SIDECARS métier sont là (state:ln …)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect((await sGet("state:ln", null))["03.08-09.08|0|0"].fileId).toBe("f-echt");
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A4 · les STAMMDATEN sont là — sans eux, aucun nom à l'écran", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect((await sGet("app:stammdaten", null)).mitarbeiter[0].name).toBe("Anna Muster");
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A5 · les CONVERSATIONS existantes sont lisibles (trou comblé le 06.08)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect(await sGet("chat:konv:k1", null)).toEqual([{ id: "m1", text: "echte Nachricht" }]);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A6 · les PIÈCES JOINTES s'ouvrent (LN, Belege, photos de chantier)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect((await sGet("file:f-echt", null)).name).toBe("LN_echt.pdf");
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A7 · les AVATARS sont là", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect(await sGet("foto:ma-anna", null)).toBe("avatar-echt");
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("A8 · l'acte est TRACÉ dans le journal RÉEL (allumer/éteindre la démo est une décision réelle)", async () => {
    await echteWeltAufbauen();
    const r = await globalDemoAktivieren(ADMIN, "master");
    expect(r.kopiert).toBeGreaterThan(0);
    await globalDemoDeaktivieren(ADMIN, "master");
    // Lu APRÈS la sortie : pendant la démo, le journal affiché est la photo
    // du réel — l'acte d'administration, lui, appartient au monde réel.
    const { verlaufListe } = await import("../lib/verlauf.js");
    const sys = await verlaufListe("system");
    const an = sys.find((e) => e.aktion === "demo_global_an");
    expect(an, "l'allumage est tracé").toBeTruthy();
    expect(an.details.dateien, "chats + fichiers + avatars comptés").toBeGreaterThan(0);
    expect(sys.some((e) => e.aktion === "demo_global_aus"), "l'extinction aussi").toBe(true);
  });
});

// ============================================================
//  B · SANS TRACE — le réel ressort intact (10)
// ============================================================
describe("B · ce qui se passe en démo RESTE en démo", () => {
  const inDerDemo = async (fn) => {
    await globalDemoAktivieren(ADMIN, "master");
    try { await fn(); } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  };

  it("B1 · un sidecar modifié en démo ne touche PAS le réel", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => { await sSet("state:ln", { nur: "demo" }); });
    expect((await sGet("state:ln", null))["03.08-09.08|0|0"].fileId).toBe("f-echt");
  });

  it("B2 · une SEMAINE modifiée en démo ne touche pas le plan réel", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => {
      await sSet("plan:week:03.08-09.08", { tag: "03.08-09.08", blocks: [{ demo: true }] });
    });
    expect((await sGet("plan:week:03.08-09.08", null)).blocks[0].echt).toBe(true);
  });

  it("B3 · une PHOTO DE PROFIL changée en démo ne remplace pas la vraie (le trou du 06.08)", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => { await sSet("foto:ma-anna", "avatar-demo"); });
    expect(await sGet("foto:ma-anna", null)).toBe("avatar-echt");
  });

  it("B4 · un FICHIER déposé en démo n'entre pas dans le vrai coffre", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => { await sSet("file:f-demo", { name: "Test.pdf", data: "ZZZ" }); });
    expect(await sGet("file:f-demo", null)).toBeNull();
    expect((await sGet("file:f-echt", null)).name, "…et le vrai reste").toBe("LN_echt.pdf");
  });

  it("B5 · un MESSAGE écrit en démo ne rejoint pas la vraie conversation", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => { await sSet("chat:konv:k1", [{ id: "m9", text: "Testnachricht" }]); });
    expect(await sGet("chat:konv:k1", null)).toEqual([{ id: "m1", text: "echte Nachricht" }]);
  });

  it("B6 · les STAMMDATEN modifiés en démo ne changent pas les vrais", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => {
      await sSet("app:stammdaten", { mitarbeiter: [{ id: "x", name: "Testperson" }] });
    });
    expect((await sGet("app:stammdaten", null)).mitarbeiter[0].name).toBe("Anna Muster");
  });

  it("B7 · un vrai MODULE écrit en démo (matériel) laisse le réel intact", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Echt-Artikel", bestand: 5, kategorie: "ATWS" });
    const vorher = (await materialRepository.uebersicht()).inventar.length;
    await inDerDemo(async () => {
      await materialRepository.inventarSpeichern({ rolle: "material", name: "Demo-Artikel", bestand: 99, kategorie: "ATWS" });
    });
    const nachher = await materialRepository.uebersicht();
    expect(nachher.inventar).toHaveLength(vorher);
    expect(nachher.inventar.some((x) => x.name === "Demo-Artikel"), "aucune trace du test").toBe(false);
    expect(nachher.inventar.some((x) => x.id === a.id), "le vrai article reste").toBe(true);
  });

  it("B8 · une TÂCHE créée en démo ne reste pas au réveil", async () => {
    await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "Echte Aufgabe", quelle: "selbst" });
    await inDerDemo(async () => {
      await koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "Demo-Aufgabe", quelle: "selbst" });
    });
    const { todos } = await koordinationRepository.uebersicht();
    expect(todos).toHaveLength(1);
    expect(todos[0].titel).toBe("Echte Aufgabe");
  });

  it("B9 · le DRAPEAU lui-même vit dans le réel (sinon on ne pourrait plus sortir)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    // écrit pendant la démo, il doit rester lisible APRÈS la sortie
    await globalDemoDeaktivieren(ADMIN, "master");
    const flag = await sGet(GLOBAL_DEMO_KEY, null);
    expect(flag.aktiv).toBe(false);
    expect(flag.von).toBe(ADMIN);
  });

  it("B10 · rallumer la démo REPHOTOGRAPHIE le réel — jamais les vieux tests", async () => {
    await echteWeltAufbauen();
    await inDerDemo(async () => { await sSet("state:ln", { alter: "test" }); });
    await sSet("state:ln", { "03.08-09.08|0|0": { fileId: "f-neu-echt" } }); // le réel a évolué
    await globalDemoAktivieren(ADMIN, "master");
    try {
      expect((await sGet("state:ln", null))["03.08-09.08|0|0"].fileId).toBe("f-neu-echt");
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });
});

// ============================================================
//  C · LES GARDES (4)
// ============================================================
describe("C · les gardes du mode démo global", () => {
  it("C1 · SEUL l'Administrator allume et éteint", async () => {
    await expect(globalDemoAktivieren("Lohn", "lohn")).rejects.toThrow(/Nur der Administrator/);
    await expect(globalDemoDeaktivieren("Chefin", "chefin")).rejects.toThrow(/Nur der Administrator/);
  });

  it("C2 · le WERKSRESET refuse de tourner pendant la démo (il vise le réel)", async () => {
    await echteWeltAufbauen();
    await globalDemoAktivieren(ADMIN, "master");
    try {
      await expect(werksReset(ADMIN, "master")).rejects.toThrow(/Erst die globale Demo ausschalten/);
    } finally { await globalDemoDeaktivieren(ADMIN, "master"); }
  });

  it("C3 · éteindre PUIS rallumer ne perd rien du réel", async () => {
    await echteWeltAufbauen();
    for (let i = 0; i < 3; i++) {
      await globalDemoAktivieren(ADMIN, "master");
      await sSet("state:ln", { runde: i });
      await globalDemoDeaktivieren(ADMIN, "master");
    }
    expect((await sGet("state:ln", null))["03.08-09.08|0|0"].fileId).toBe("f-echt");
  });

  it("C4 · hors démo, aucune clé « demo: » ne se glisse dans les lectures normales", async () => {
    await echteWeltAufbauen();
    await inDerDemoSchreiben();
    // après la sortie : la lecture normale ne voit QUE le réel
    expect((await sGet("state:ln", null))["03.08-09.08|0|0"].fileId).toBe("f-echt");
    // et l'espace démo existe toujours, à part (il sera re-photographié)
    expect(await sGet("demo:state:ln", null)).toBeTruthy();

    async function inDerDemoSchreiben() {
      await globalDemoAktivieren(ADMIN, "master");
      await sSet("state:ln", { demo: true });
      await globalDemoDeaktivieren(ADMIN, "master");
    }
  });
});

// ============================================================
//  D · LE CIRCUIT DES NOTIFICATIONS DANS LA DÉMO GLOBALE (06.08 —
//  « verifie que tout fonctionne bien dans le globale demo »).
//  En démo globale le backend NOTIFICATIONS est le vrai chemin KV
//  (DEMO local = false) : les clés state:notifv2/notifstatus passent
//  par le préfixe demo: comme tout le reste. La cloche doit MARCHER
//  dans la démo — et ne jamais salir la vraie.
// ============================================================
describe("D · les notifications marchent EN démo — sans salir le réel", () => {
  it("D1 · envoyée en démo : la cloche démo la voit, le vrai magasin reste vierge", async () => {
    const { notificationsRepository, KV_NOTIF_V2_KEY } = await import("../modules/notifications/repository.js");
    setDemo(false); // chemin KV — celui de l'exploitation
    try {
      await echteWeltAufbauen();
      await sSet(KV_NOTIF_V2_KEY, [{ id: "echt-1", an: "ma:ma-anna", titel: "echte Notif" }]);
      await globalDemoAktivieren(ADMIN, "master");
      await notificationsRepository.sende({ id: "demo-1", an: "ma:ma-anna", typ: "schicht_zuweisung", titel: "Demo-Schicht" });
      const inDemo = await notificationsRepository.list({ art: "ma", id: "ma-anna" });
      expect(inDemo.some((n) => n.id === "demo-1"), "la cloche démo sonne").toBe(true);
      await globalDemoDeaktivieren(ADMIN, "master");
      const echt = await sGet(KV_NOTIF_V2_KEY, []);
      expect(echt.map((n) => n.id), "le réel n'a QUE la sienne").toEqual(["echt-1"]);
    } finally { setDemo(true); setGlobalDemo(false); }
  });

  it("D2 · lue en démo : le vrai statut de lecture ne bouge pas", async () => {
    const { notificationsRepository, KV_NOTIF_V2_KEY, KV_STATUS_KEY } = await import("../modules/notifications/repository.js");
    setDemo(false);
    try {
      await echteWeltAufbauen();
      await sSet(KV_NOTIF_V2_KEY, [{ id: "echt-1", an: "ma:ma-anna", titel: "echte Notif" }]);
      await sSet(KV_STATUS_KEY, {});
      await globalDemoAktivieren(ADMIN, "master");
      await notificationsRepository.markGelesen({ art: "ma", id: "ma-anna" }, "echt-1");
      await globalDemoDeaktivieren(ADMIN, "master");
      expect(await sGet(KV_STATUS_KEY, {}), "au réveil, rien n'est marqué lu").toEqual({});
    } finally { setDemo(true); setGlobalDemo(false); }
  });
});
