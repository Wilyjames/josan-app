// ============================================================
//  04.09.2026, ronde 7 — BANC DE CONSTRUCTION · S97 « ABANDONNER UNE SAISIE
//  RETENUE, SANS LA PERDRE » (ronde-6-offen, [app-jsx] ligne 12).
//
//  CE QUI ÉTAIT MESURÉ. « AUCUNE PORTE N'ABANDONNE une entrée retenue de la
//  file : storage.js n'expose que `ausstandBestaetigen` (rejouer) et
//  `ausstandErledigt` (interne, non exporté). » Une saisie que le serveur a
//  REFUSÉE pour de bon (403 / contrainte violée) ne repartira jamais :
//  la reconfirmer la fait refuser une seconde fois, et le bandeau
//  « n Änderungen warten » reste allumé pour toujours.
//
//  LES CINQ CONDITIONS DE LA MAISON, jouées une par une :
//   ① le geste n'est offert que là où il a un sens — une entrée RETENUE ;
//   ② le MOTIF est obligatoire ;
//   ③ la ligne de Verlauf (vorher → nachher, acteur, motif) est écrite, et
//     écrite AVANT le retrait : journal muet ⇒ rien n'est retiré ;
//   ④ une suppression est une CORBEILLE, jamais un `delete` sec : la pièce
//     porte une écriture que personne n'a lue — elle se récupère ;
//   ⑤ rien ne se retire tant que le dépôt n'a pas été écrit (quota plein).
//
//  Aucune source n'est lue : on joue les PORTES sur un vrai `storage.js`
//  monté à neuf, avec un serveur qu'on peut faire refuser, et on demande
//  ensuite au magasin — et au Verlauf — ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const SCHLUESSEL = "state:lohn";

/** Un « mode équipe » qu'on peut faire refuser clé par clé. */
function umgebung() {
  const platte = new Map();
  const server = new Map();
  const zustand = { verweigert: null, offline: false, platteVoll: false };
  vi.stubGlobal("localStorage", {
    getItem: (k) => (platte.has(k) ? platte.get(k) : null),
    setItem: (k, v) => {
      if (zustand.platteVoll) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; }
      platte.set(k, String(v));
    },
    removeItem: (k) => platte.delete(k),
  });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    storage: {
      async get(k) {
        if (zustand.offline) throw new Error("kein Netz");
        return server.has(k) ? { value: server.get(k) } : null;
      },
      async set(k, v) {
        if (zustand.offline) throw new Error("kein Netz");
        if (zustand.verweigert === k) { const e = new Error("RLS"); e.status = 403; throw e; }
        server.set(k, v);
      },
    },
  });
  return { platte, server, zustand };
}

let U;
beforeEach(() => { U = umgebung(); vi.resetModules(); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const laden = async () => {
  const S = await import("../storage.js");
  const V = await import("../verlauf.js");
  return { S, V };
};

/** L'état exact que le propriétaire a à l'écran : une saisie que le serveur a dit NON. */
async function verweigerteEingabe(S, wert = { grundlohn: 14.5 }) {
  U.zustand.verweigert = SCHLUESSEL;
  await expect(S.sSet(SCHLUESSEL, wert), "un 403 doit remonter à l'appelant").rejects.toThrow();
  U.zustand.verweigert = null;
  const e = S.ausstehendeSchreibungen().find((x) => x.key === SCHLUESSEL);
  expect(e, "la saisie refusée doit attendre dans la file").toBeTruthy();
  expect(e.grund).toBe("verweigert");
  // 22.10.2026 (le propriétaire : « tout automatiquement, sans OK ») : elle n'attend
  // plus un geste ; le prochain envoi la retente une fois, puis la pose seul à
  // la corbeille. La corbeille à la main, ci-dessous, reste ouverte.
  expect(e.wartetAufBestaetigung).toBe(false);
  return e;
}

describe("le constat qui a motivé la construction", () => {
  it("avant la porte, rejouer était le SEUL geste — et il refait refuser", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    // `ausstandBestaetigen` existe et ne fait que relâcher : la file reste pleine.
    expect(S.ausstandBestaetigen(SCHLUESSEL)).toBe(true);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "la reconfirmation ne vide rien : elle relâche").toContain(SCHLUESSEL);
  });
});

describe("② le motif est obligatoire — abandonner une saisie est une décision", () => {
  it("sans motif : refus explicite, et la file ne bouge pas d'un octet", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    const avant = U.platte.get("ausstand:schreiben");
    for (const g of [undefined, null, "", "   "]) {
      const r = await S.ausstandVerwerfen(SCHLUESSEL, g);
      expect(r.ok, `« ${String(g)} » n'est pas un motif`).toBe(false);
      expect(r.fehler).toMatch(/Grund ist Pflicht/);
    }
    expect(U.platte.get("ausstand:schreiben")).toBe(avant);
    expect(S.verworfeneSchreibungen(), "rien n'est parti au Papierkorb").toEqual([]);
  });
});

describe("① seule une entrée RETENUE s'abandonne", () => {
  it("ce qui attend le RÉSEAU repart tout seul : on refuse de le jeter", async () => {
    const { S } = await laden();
    U.zustand.offline = true;
    await S.sSet(SCHLUESSEL, { grundlohn: 15 });   // tunnel : grund « netz »
    U.zustand.offline = false;
    expect(S.ausstehendeSchreibungen()[0].grund).toBe("netz");
    const r = await S.ausstandVerwerfen(SCHLUESSEL, "ich lasse es");
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/geht von selbst/);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "une saisie que rien ne menace reste dans la file").toContain(SCHLUESSEL);
  });

  it("une clé qui n'attend pas ne fabrique pas une ligne muette", async () => {
    const { S } = await laden();
    const r = await S.ausstandVerwerfen("state:gibt-es-nicht", "warum auch immer");
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/wartet nicht mehr/);
    expect(S.verworfeneSchreibungen()).toEqual([]);
  });
});

describe("④ la corbeille — une saisie que personne n'a lue ne se `delete` pas", () => {
  it("l'abandon sort de la file ET entre au Papierkorb, avec son motif", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S, { grundlohn: 14.5 });
    const r = await S.ausstandVerwerfen(SCHLUESSEL, "Der Satz war falsch getippt", "Anna (Lohn)");
    expect(r.ok, r.fehler).toBe(true);

    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "la file doit être libérée").not.toContain(SCHLUESSEL);
    const korb = S.verworfeneSchreibungen();
    expect(korb.length, "l'entrée doit être AU Papierkorb, pas nulle part").toBe(1);
    expect(korb[0].key).toBe(SCHLUESSEL);
    expect(korb[0].grund).toBe("Der Satz war falsch getippt");
    expect(korb[0].verworfenVon).toBe("Anna (Lohn)");
    expect(korb[0].verworfenAm).toBeTruthy();
    // et la VALEUR tapée est toujours là, sur le disque — c'est tout l'objet.
    expect(U.platte.get("ausstand:papierkorb")).toContain("14.5");
  });

  it("le Papierkorb SURVIT au rechargement de l'app (c'est un dépôt, pas un cache)", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe");
    vi.resetModules();
    const S2 = await import("../storage.js");   // l'app redémarre, même disque
    expect(S2.verworfeneSchreibungen().map((x) => x.key)).toEqual([SCHLUESSEL]);
  });

  it("wiederherstellen : la saisie revient dans la file, avec sa cause — et le prochain envoi la retente seul (22.10)", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    await S.ausstandVerwerfen(SCHLUESSEL, "zu schnell entschieden");
    const r = await S.ausstandWiederherstellen(SCHLUESSEL, "Anna");
    expect(r.ok, r.fehler).toBe(true);
    const e = S.ausstehendeSchreibungen().find((x) => x.key === SCHLUESSEL);
    expect(e, "la saisie doit être revenue").toBeTruthy();
    expect(e.grund, "elle revient avec SA cause").toBe("verweigert");
    expect(e.wartetAufBestaetigung, "plus aucun OK à donner : le prochain envoi la retente une fois").toBe(false);
    expect(S.verworfeneSchreibungen(), "et elle n'est plus dans les deux endroits à la fois").toEqual([]);
  });

  it("une saisie PLUS RÉCENTE sur la même clé n'est pas écrasée par la corbeille", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S, { grundlohn: 14.5 });
    await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe");
    await verweigerteEingabe(S, { grundlohn: 16 });   // quelqu'un a retapé depuis
    const r = await S.ausstandWiederherstellen(SCHLUESSEL);
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/neuere Eingabe/);
    expect(S.verworfeneSchreibungen().length, "la corbeille garde ce qu'elle porte").toBe(1);
  });

  it("restaurer ce qui n'est pas au Papierkorb se dit, au lieu de se taire", async () => {
    const { S } = await laden();
    const r = await S.ausstandWiederherstellen("state:nichts");
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/Papierkorb/);
  });
});

describe("③ la ligne de Verlauf — avant → après, l'acteur, le motif (n°158)", () => {
  it("l'abandon est ÉCRIT au journal, relu par le lecteur RÉEL de l'écran", async () => {
    const { S, V } = await laden();
    V.setVerlaufAkteur({ name: "Anna", rolle: "Lohnbuchhaltung" });
    await verweigerteEingabe(S);
    await S.ausstandVerwerfen(SCHLUESSEL, "Der Satz war falsch getippt", "Anna (Lohn)");

    const spur = (await V.verlaufListe("system")).find((e) => e.aktion === "ausstand_verworfen");
    expect(spur, "aucune ligne au Verlauf pour l'abandon").toBeTruthy();
    expect(spur.vorher, "l'état d'AVANT est la cause de la retenue").toBe("verweigert");
    expect(spur.nachher).toBe("verworfen");
    expect(spur.grund).toBe("Der Satz war falsch getippt");
    expect(spur.akteur, "l'acteur est une PERSONNE, jamais un rôle").toBe("Anna (Lohn)");
    expect(spur.ref, "la ligne NOMME la clé abandonnée").toBe(SCHLUESSEL);
  });

  it("la restauration a SA ligne — les deux gestes se relisent", async () => {
    const { S, V } = await laden();
    await verweigerteEingabe(S);
    await S.ausstandVerwerfen(SCHLUESSEL, "zu schnell");
    await S.ausstandWiederherstellen(SCHLUESSEL, "Anna");
    const spur = (await V.verlaufListe("system")).find((e) => e.aktion === "ausstand_wiederhergestellt");
    expect(spur).toBeTruthy();
    expect(spur.nachher).toBe("wartet");
    expect(spur.ref).toBe(SCHLUESSEL);
  });

  it("JOURNAL MUET ⇒ RIEN N'EST RETIRÉ : on ne jette pas ce qu'on n'a pas pu dire", async () => {
    const { S, V } = await laden();
    await verweigerteEingabe(S);
    // Le journal tombe (le serveur refuse la clé du Verlauf, elle seule).
    U.zustand.verweigert = V.EVENTLOG_KEY;
    const r = await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe");
    expect(r.ok, "un abandon sans trace n'est pas un abandon").toBe(false);
    expect(r.fehler).toMatch(/Verlauf nicht erreichbar/);
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "la saisie doit être RESTÉE dans la file").toContain(SCHLUESSEL);
    expect(S.verworfeneSchreibungen(), "et rien au Papierkorb").toEqual([]);
  });
});

describe("⑤ le disque plein — le dépôt d'abord, le retrait ensuite", () => {
  it("quota plein : la saisie reste dans la file, et on le DIT", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    U.zustand.platteVoll = true;
    const r = await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe");
    expect(r.ok).toBe(false);
    expect(r.fehler).toMatch(/Papierkorb/);
    U.zustand.platteVoll = false;
    expect(S.ausstehendeSchreibungen().map((x) => x.key),
      "rien n'a été retiré puisque rien n'a été déposé").toContain(SCHLUESSEL);
  });
});

describe("R24/A10⑧ — LE PAPIERKORB APPARTIENT AU COMPTE, PAS AU TÉLÉPHONE", () => {
  /** Le même environnement, mais l'hôte SAIT qui est connecté. */
  const mitKonto = (wer) => { window.storage.kontoId = () => wer; };

  it("ce qu'un AUTRE a abandonné n'est ni montré, ni restaurable", async () => {
    const { S } = await laden();
    mitKonto("osman@josan");
    await verweigerteEingabe(S, { grundlohn: 14.5 });
    await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe", "Osman");
    expect(S.verworfeneSchreibungen().map((x) => x.key),
      "Osman voit ce qu'il a abandonné").toEqual([SCHLUESSEL]);

    // le téléphone change de main
    mitKonto("ibrahim@josan");
    expect(S.verworfeneSchreibungen(),
      "Ibrahim ne doit pas voir la saisie d'Osman").toEqual([]);
    const r = await S.ausstandWiederherstellen(SCHLUESSEL, "Ibrahim");
    expect(r.ok, "et surtout il ne la remet pas dans SA file").toBe(false);
    expect(r.fehler).toMatch(/anderen Konto/);

    // …et rien n'a été jeté : Osman la retrouve
    mitKonto("osman@josan");
    expect(S.verworfeneSchreibungen().map((x) => x.key)).toEqual([SCHLUESSEL]);
  });

  it("sans compte connu, rien n'est marqué et rien n'est filtré (mode local, page d'hier)", async () => {
    const { S } = await laden();
    await verweigerteEingabe(S);
    await S.ausstandVerwerfen(SCHLUESSEL, "Fehleingabe");
    expect(S.verworfeneSchreibungen().map((x) => x.key)).toEqual([SCHLUESSEL]);
    expect((await S.ausstandWiederherstellen(SCHLUESSEL)).ok).toBe(true);
  });
});

describe("ce que la construction ne change PAS", () => {
  it("les portes d'avant répondent exactement comme avant", async () => {
    const { S } = await laden();
    await S.sSet("state:plan", { woche: "KW30" });
    expect(U.server.get("state:plan")).toContain("KW30");
    expect(S.ausstehendeSchreibungen(), "rien en attente quand le réseau est là").toEqual([]);
    expect(S.ausstandBestaetigen("state:plan"),
      "une clé qui n'attend pas ne se reconfirme pas").toBe(false);
  });
});
