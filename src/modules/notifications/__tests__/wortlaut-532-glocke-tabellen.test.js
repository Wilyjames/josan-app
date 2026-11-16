// ============================================================
//  WORTLAUT 532, DOMAINE 2 — LA CLOCHE EN MODE « tables », CÔTÉ CLIENT.
//
//  La règle serveur (routage, réémission, retrait, garde des lignes) est tenue
//  par le banc PGlite `wortlaut-532-plan-woche-tabellen-pglite`. Ici : la
//  forme rendue aux écrans, l'ordre table PUIS copie du magasin, et les
//  contrats repris mot pour mot du backend kv.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], tabelle: [], fehler: null, uid: "u-532", rpc: {}, rpcFehler: {}, updateLeer: false }));

vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv") };
});

/** Un constructeur de requête qui retient la chaîne et rend la table simulée. */
function anfrage(tabelle) {
  const kette = { tabelle, schritte: [] };
  const b = new Proxy({}, {
    get(_, p) {
      if (p === "then") {
        faux.aufrufe.push({ art: "from", ...kette });
        const istUpdate = kette.schritte.some((s) => s[0] === "update");
        const bereich = kette.schritte.find((s) => s[0] === "range");
        const gelesen = bereich ? faux.tabelle.slice(bereich[1], bereich[2] + 1) : faux.tabelle;
        const r = faux.fehler ? { data: null, error: { message: faux.fehler } }
          : { data: istUpdate ? (faux.updateLeer ? [] : faux.tabelle).map((z) => ({ quelle_id: z.quelle_id })) : gelesen, error: null };
        return (ok) => Promise.resolve(r).then(ok);
      }
      return (...args) => { kette.schritte.push([p, ...args]); return b; };
    },
  });
  return b;
}
vi.mock("../../../supabase.js", () => ({
  supabase: {
    // 26.10.2026 (perf WP1) : `eigeneId` lit la session LOCALE (getSession), plus `getUser()` (réseau).
    auth: { getSession: async () => ({ data: { session: faux.uid ? { user: { id: faux.uid } } : null } }) },
    from: (t) => anfrage(t),
    rpc: async (nom, args) => {
      faux.aufrufe.push({ art: "rpc", nom, args, kvVorher: JSON.parse(globalThis.localStorage.getItem("state:notifv2") || "[]").length });
      if (faux.rpcFehler[nom]) return { data: null, error: faux.rpcFehler[nom] };
      return { data: faux.rpc[nom] ?? null, error: null };
    },
  },
}));

import { notificationsRepository, zeileAlsMeldung, _lesestandZuruecksetzen } from "../repository.js";

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.tabelle = []; faux.fehler = null; faux.uid = "u-532"; faux.rpc = {}; faux.rpcFehler = {}; faux.updateLeer = false;
  _lesestandZuruecksetzen();
});
afterEach(() => { delete globalThis.localStorage; });

const WHO = { art: "dispo", drole: "lnb" };
const ZEILE = { id: "r1", quelle_id: "dokument-zurueck-d1-lnb", an: "dispo:lnb", typ: "dokument_unterschrieben_zurueck",
  prioritaet: "wichtig", titel: "LN", text: "zurück", ziel: { view: "ln" }, deadline: null,
  daten: { dateiId: "f1", dokumentId: "d1" }, created_at: "2026-10-10T03:00:00.000Z",
  gelesen_am: null, bestaetigt_am: null, abgelehnt_am: null, ablehnung_grund: "falsche Woche" };

describe("532 domaine 2 · la cloche lue dans la table", () => {
  it("une ligne revient dans la forme de la cloche : id d'émetteur, champs propres à plat, motif du refus", () => {
    const n = zeileAlsMeldung(ZEILE);
    expect(n).toMatchObject({ id: "dokument-zurueck-d1-lnb", an: "dispo:lnb", dateiId: "f1", dokumentId: "d1",
      ziel: { view: "ln" }, ablehnung_grund: "falsche Woche" });
  });

  it("la liste rend les lignes du compte, filtrées par la règle de la cloche", async () => {
    faux.tabelle = [ZEILE, { ...ZEILE, id: "r2", quelle_id: "x-el", an: "dispo:einsatzleiter" }];
    const l = await notificationsRepository.list(WHO);
    expect(l.map((n) => n.id)).toContain("dokument-zurueck-d1-lnb");
    expect(l.map((n) => n.id), "dispo:einsatzleiter n'est pas pour le profil lnb").not.toContain("x-el");
  });

  it("toute la liste, par pages : 2 500 avis ouverts reviennent tous (pas de borne qui cache les anciens)", async () => {
    faux.tabelle = Array.from({ length: 2500 }, (_, i) => ({ ...ZEILE, id: "r" + i, quelle_id: "q" + i }));
    const l = await notificationsRepository.list({ art: "dispo", drole: "lnb" });
    expect(l.filter((n) => n.id.startsWith("q")).length).toBe(2500);
    const seiten = faux.aufrufe.filter((x) => x.art === "from" && x.schritte.some((s) => s[0] === "range"));
    expect(seiten.length, "trois pages pleines puis une vide").toBe(4);
  });

  it("une erreur de lecture JETTE (531 : jamais une liste vide qui ferait sonner tout d'un coup)", async () => {
    faux.fehler = "boom";
    await expect(notificationsRepository.list(WHO)).rejects.toThrow(/notifications: boom/);
  });

  it("rien à lire : une liste LUE et vide", async () => {
    faux.tabelle = [];
    expect(await notificationsRepository.list({ art: "ma", id: "m1" })).toEqual([]);
  });
});

describe("532 domaine 2 · émission et retrait : la table d'abord, puis la copie", () => {
  it("sende : glocke_senden part AVANT l'écriture du magasin, et la copie suit", async () => {
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 2 };
    await notificationsRepository.sende({ id: "t1", an: "dispo:lnb", typ: "test", titel: "Titel" });
    const r = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_senden");
    expect(r, "la table est appelée").toBeTruthy();
    expect(r.args.p_liste.map((n) => n.id)).toEqual(["t1"]);
    expect(r.kvVorher, "le magasin n'était pas encore écrit").toBe(0);
    expect(JSON.parse(store["state:notifv2"]).map((n) => n.id), "la copie du magasin suit").toContain("t1");
  });

  it("zurueckziehenAlle : glocke_zurueckziehen, puis la copie", async () => {
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1 };
    await notificationsRepository.sende({ id: "t2", an: "dispo:lnb", typ: "test", titel: "Titel" });
    faux.rpc.glocke_zurueckziehen = 1;
    await notificationsRepository.zurueckziehenAlle(["t2"]);
    const r = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_zurueckziehen");
    expect(r.args.p_ids).toEqual(["t2"]);
    expect(JSON.parse(store["state:notifv2"]).map((n) => n.id)).not.toContain("t2");
  });
});

describe("532 domaine 2 · statut et retours", () => {
  it("une cloche dérivée du Planning (hinweis:) garde son statut au magasin, pas en table", async () => {
    await notificationsRepository.markGelesen(WHO, "hinweis:0_1");
    expect(faux.aufrufe.some((x) => x.art === "from" && x.tabelle === "notifications")).toBe(false);
    expect(store["state:notifstatus"]).toBeTruthy();
  });

  // r33 · Inhaber-Entscheid : le « lu » vaut PAR PROFIL (glocke_lesestand,
  // migration 20261029130200), sur les seules lignes du compte.
  it("une cloche de la table se lit pour le PROFIL actif (glocke_lesestand), sans toucher la ligne", async () => {
    faux.tabelle = [ZEILE];
    faux.rpc.glocke_lesestand = [{ quelle_id: "dokument-zurueck-d1-lnb", geaendert: true }];
    await notificationsRepository.markGelesen(WHO, "dokument-zurueck-d1-lnb");
    const r = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_lesestand");
    expect(r.args).toEqual({ p_profil: "dispo:lnb", p_quelle_ids: ["dokument-zurueck-d1-lnb"], p_gelesen: true, p_an: null });
    expect(faux.aufrufe.some((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update"))).toBe(false);
  });

  it("serveur sans la migration 130200 : une cloche de la table se lit sur SA ligne (update sur quelle_id, seulement si non lue)", async () => {
    faux.tabelle = [ZEILE];
    faux.rpcFehler.glocke_lesestand = { code: "PGRST202", message: "Could not find the function public.glocke_lesestand" };
    await notificationsRepository.markGelesen(WHO, "dokument-zurueck-d1-lnb");
    const u = faux.aufrufe.find((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update"));
    expect(u.schritte.find((s) => s[0] === "update")[1]).toHaveProperty("gelesen_am");
    expect(u.schritte).toContainEqual(["eq", "quelle_id", "dokument-zurueck-d1-lnb"]);
    expect(u.schritte).toContainEqual(["is", "gelesen_am", null]);
  });

  it("le rappel repousse la Frist et remet la cloche en non lue, sur SA ligne", async () => {
    faux.tabelle = [ZEILE];
    const r = await notificationsRepository.erinnern(WHO, "dokument-zurueck-d1-lnb", 3);
    expect(r.ok).toBe(true);
    const u = faux.aufrufe.find((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update"));
    const patch = u.schritte.find((s) => s[0] === "update")[1];
    expect(patch).toMatchObject({ deadline: r.bis });
    expect(u.schritte).toContainEqual(["eq", "quelle_id", "dokument-zurueck-d1-lnb"]);
    // r33 : non lue pour le PROFIL actif
    const l = faux.aufrufe.find((x) => x.art === "rpc" && x.nom === "glocke_lesestand");
    expect(l.args).toEqual({ p_profil: "dispo:lnb", p_quelle_ids: ["dokument-zurueck-d1-lnb"], p_gelesen: false, p_an: null });
  });

  it("corriger le motif d'un refus : comparaison-échange sur la phrase lue, collision refusée", async () => {
    faux.tabelle = [{ ...ZEILE, bestaetigt_am: "2026-10-10T04:00:00.000Z", abgelehnt_am: "2026-10-10T04:00:00.000Z" }];
    const r = await notificationsRepository.ablehnungGrundKorrigieren(WHO, "dokument-zurueck-d1-lnb",
      { neuerGrund: "falscher Kunde", grund: "Tippfehler" });
    expect(r.ok).toBe(true);
    const u = faux.aufrufe.find((x) => x.art === "from" && x.schritte.some((s) => s[0] === "update"));
    expect(u.schritte, "l'écriture ne vaut que sur la phrase lue").toContainEqual(["eq", "ablehnung_grund", "falsche Woche"]);
    faux.updateLeer = true;
    await expect(notificationsRepository.ablehnungGrundKorrigieren(WHO, "dokument-zurueck-d1-lnb",
      { neuerGrund: "x", grund: "y" })).rejects.toThrow(/zwischenzeitlich geändert/);
  });

  it("une cloche seulement accusée n'a pas de motif à corriger", async () => {
    faux.tabelle = [{ ...ZEILE, bestaetigt_am: "2026-10-10T04:00:00.000Z", abgelehnt_am: null }];
    await expect(notificationsRepository.ablehnungGrundKorrigieren(WHO, "dokument-zurueck-d1-lnb",
      { neuerGrund: "x", grund: "y" })).rejects.toThrow("Diese Meldung wurde nicht abgelehnt");
  });

  it("un retour sans motif est refusé avec la phrase de la maison", async () => {
    await expect(notificationsRepository.markUngelesen(WHO, "dokument-zurueck-d1-lnb", { grund: "" }))
      .rejects.toThrow("Ohne Begründung ist keine Korrektur möglich");
  });
});
