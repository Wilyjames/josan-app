// Tests du module notifications (P2) : regroupement, tri par deadline,
// filtre de période, compteur, temps relatifs et adapter KV state:hinweise.
import { describe, it, expect } from "vitest";
import {
  istOffen, gruppiere, vergleicheZuErledigen, filterePeriode,
  zaehleUngelesen, relZeit, relFrist, hinweiseZuNotifications, wendeStatusAn,
  passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel,
} from "../logic.js";
import { demoSeed, notifKey } from "../repository.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const NOW = new Date("2026-07-17T12:00:00Z");
const iso = (h) => new Date(NOW.getTime() + h * 3600000).toISOString();

const mk = (over = {}) => ({
  id: "n1", typ: "test", prioritaet: "info", titel: "T", text: "",
  created_at: iso(-1), gelesen_am: null, bestaetigt_am: null, ...over,
});

describe("istOffen — règles « Zu erledigen » (§5)", () => {
  it("kritisch reste ouverte tant que l'accusé manque, même lue", () => {
    expect(istOffen(mk({ prioritaet: "kritisch", gelesen_am: iso(-0.5) }))).toBe(true);
    expect(istOffen(mk({ prioritaet: "kritisch", bestaetigt_am: iso(-0.2) }))).toBe(false);
  });
  it("wichtig est ouverte tant que non lue", () => {
    expect(istOffen(mk({ prioritaet: "wichtig" }))).toBe(true);
    expect(istOffen(mk({ prioritaet: "wichtig", gelesen_am: iso(-0.5) }))).toBe(false);
  });
  it("info n'est jamais « à traiter »", () => {
    expect(istOffen(mk({ prioritaet: "info" }))).toBe(false);
  });
});

describe("gruppiere / vergleicheZuErledigen", () => {
  it("sépare Zu erledigen (ouvertes) et Infos (le reste)", () => {
    const { zuErledigen, infos } = gruppiere([
      mk({ id: "a", prioritaet: "kritisch" }),
      mk({ id: "b", prioritaet: "wichtig", gelesen_am: iso(-1) }),
      mk({ id: "c", prioritaet: "info" }),
    ]);
    expect(zuErledigen.map((n) => n.id)).toEqual(["a"]);
    expect(infos.map((n) => n.id).sort()).toEqual(["b", "c"]);
  });
  it("trie Zu erledigen par deadline croissante, sans deadline en dernier", () => {
    const { zuErledigen } = gruppiere([
      mk({ id: "spaet", prioritaet: "wichtig", deadline: iso(48) }),
      mk({ id: "ohne", prioritaet: "wichtig" }),
      mk({ id: "frueh", prioritaet: "kritisch", deadline: iso(2) }),
    ]);
    expect(zuErledigen.map((n) => n.id)).toEqual(["frueh", "spaet", "ohne"]);
  });
  it("à deadline égale : kritisch avant wichtig", () => {
    const a = mk({ id: "w", prioritaet: "wichtig", deadline: iso(5) });
    const b = mk({ id: "k", prioritaet: "kritisch", deadline: iso(5) });
    expect(vergleicheZuErledigen(a, b)).toBeGreaterThan(0);
    expect(vergleicheZuErledigen(b, a)).toBeLessThan(0);
  });
  it("les Infos sont triées de la plus récente à la plus ancienne", () => {
    const { infos } = gruppiere([
      mk({ id: "alt", created_at: iso(-50) }),
      mk({ id: "neu", created_at: iso(-1) }),
    ]);
    expect(infos.map((n) => n.id)).toEqual(["neu", "alt"]);
  });
});

describe("filterePeriode", () => {
  const liste = [
    mk({ id: "jetzt", created_at: iso(-2) }),           // aujourd'hui
    mk({ id: "gestern", created_at: iso(-30) }),        // hier (< 7 j)
    mk({ id: "vor20t", created_at: iso(-20 * 24) }),    // < 31 j
    mk({ id: "vor60t", created_at: iso(-60 * 24) }),    // au-delà
    mk({ id: "ohne", created_at: null }),               // sans date : jamais masquée
  ];
  it("'tag' = même jour calendaire", () => {
    expect(filterePeriode(liste, "tag", NOW).map((n) => n.id)).toEqual(["jetzt", "ohne"]);
  });
  it("'woche' = 7 jours glissants", () => {
    expect(filterePeriode(liste, "woche", NOW).map((n) => n.id)).toEqual(["jetzt", "gestern", "ohne"]);
  });
  it("'monat' = 31 jours glissants", () => {
    expect(filterePeriode(liste, "monat", NOW).map((n) => n.id))
      .toEqual(["jetzt", "gestern", "vor20t", "ohne"]);
  });
  it("'alle' (ou absent) ne filtre rien", () => {
    expect(filterePeriode(liste, "alle", NOW)).toHaveLength(5);
    expect(filterePeriode(liste, null, NOW)).toHaveLength(5);
  });
});

describe("zaehleUngelesen — badge de la cloche", () => {
  it("compte non-lues + kritisch sans accusé (lue mais non accusée compte)", () => {
    expect(zaehleUngelesen([
      mk({ id: "a" }),                                                    // non lue → 1
      mk({ id: "b", gelesen_am: iso(-1) }),                               // lue info → 0
      mk({ id: "c", prioritaet: "kritisch", gelesen_am: iso(-1) }),       // lue mais pas accusée → 1
      mk({ id: "d", prioritaet: "kritisch", gelesen_am: iso(-1), bestaetigt_am: iso(-1) }), // 0
    ])).toBe(2);
    expect(zaehleUngelesen(null)).toBe(0);
  });
});

describe("relZeit / relFrist", () => {
  it("échelle compacte : Jetzt / Min. / Std. / Tg. / date", () => {
    expect(relZeit(iso(-0.005), NOW)).toBe("Jetzt");
    expect(relZeit(iso(-0.5), NOW)).toBe("30 Min.");
    expect(relZeit(iso(-3), NOW)).toBe("3 Std.");
    expect(relZeit(iso(-2 * 24), NOW)).toBe("2 Tg.");
    expect(relZeit("2026-07-01T10:00:00Z", NOW)).toBe("01.07.");
    expect(relZeit(null, NOW)).toBe("");
  });
  it("relFrist : temps restant, ou überfällig quand la deadline est passée", () => {
    expect(relFrist(iso(6), NOW)).toEqual({ ueber: false, text: "6 Std." });
    expect(relFrist(iso(0.5), NOW)).toEqual({ ueber: false, text: "30 Min." });
    expect(relFrist(iso(3 * 24), NOW)).toEqual({ ueber: false, text: "3 Tg." });
    expect(relFrist(iso(-1), NOW)).toEqual({ ueber: true, text: "überfällig" });
    expect(relFrist(null, NOW)).toBeNull();
  });
});

describe("adapter KV — state:hinweise → notifications (lecture seule)", () => {
  const weeks = [{ monday: "2026-07-13T00:00:00.000Z", blocks: [
    { titles: ["Kaiserslautern Hbf", "", "", "", "", "", ""], addr: "Hbf KL" },
  ] }];
  it("mappe chaque Hinweis en notification info avec ziel plan+wi", () => {
    const out = hinweiseZuNotifications({ "0_0": "Zufahrt über Tor 3." }, weeks);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      id: "hinweis:0_0", prioritaet: "info", titel: "Baustellen-Hinweis",
      text: "Kaiserslautern Hbf — Zufahrt über Tor 3.",
      ziel: { view: "plan", wi: 0 },
    });
  });
  it("ignore les textes vides et les clés invalides ; tolère weeks absent", () => {
    const out = hinweiseZuNotifications({ "0_0": "  ", "x_y": "?", "1_2": "Helm Pflicht" }, null);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("hinweis:1_2");
    expect(out[0].text).toBe("#3 — Helm Pflicht");
  });
  it("wendeStatusAn applique le journal lu/accusé sans toucher au reste", () => {
    const [n] = wendeStatusAn(
      [mk({ id: "hinweis:0_0" })],
      { "hinweis:0_0": { g: "2026-07-17T09:00:00Z" } });
    expect(n.gelesen_am).toBe("2026-07-17T09:00:00Z");
    expect(n.bestaetigt_am).toBeNull();
  });
});

describe("seed démo & clé de cache", () => {
  it("le seed est varié : ≥ 10 notifications, 3 priorités, Dispo + MA", () => {
    const seed = demoSeed(NOW);
    expect(seed.length).toBeGreaterThanOrEqual(10);
    expect(new Set(seed.map((n) => n.prioritaet))).toEqual(new Set(["info", "wichtig", "kritisch"]));
    expect(seed.some((n) => n.an === "dispo")).toBe(true);
    expect(seed.some((n) => n.an === "ma:*")).toBe(true);
    expect(seed.some((n) => String(n.an).startsWith("ma:") && n.an !== "ma:*")).toBe(true);
    // Chaque notification navigue quelque part et a un id unique.
    expect(seed.every((n) => n.ziel && (n.ziel.view || n.ziel.tab))).toBe(true);
    expect(new Set(seed.map((n) => n.id)).size).toBe(seed.length);
  });
  it("notifKey distingue chaque profil Dispo et chaque Mitarbeiter", () => {
    expect(notifKey({ art: "dispo", drole: "master" })).toBe("dispo:master");
    expect(notifKey({ art: "dispo", drole: "kraftstoff" })).toBe("dispo:kraftstoff");
    expect(notifKey({ art: "ma", id: "daniel-hebinger" })).toBe("ma:daniel-hebinger");
  });
});

describe("routage strict par profil (Wortlaut 17.07, commit 4a23046)", () => {
  it("une notification de domaine n'atteint QUE son profil — jamais tous les Dispo", () => {
    const tank = { an: "dispo:kraftstoff", typ: "tankbeleg_fehlt" };
    expect(passtZuWho(tank, { art: "dispo", drole: "kraftstoff" })).toBe(true);
    for (const drole of ["master", "chefin", "einsatzleiter", "lohn", "lnb", "material", "statistiker"])
      expect(passtZuWho(tank, { art: "dispo", drole })).toBe(false);
  });
  it("le tronc commun an:'dispo' reste visible pour chaque profil Dispo", () => {
    const plan = { an: "dispo", typ: "schicht_kritisch" };
    expect(passtZuWho(plan, { art: "dispo", drole: "master" })).toBe(true);
    expect(passtZuWho(plan, { art: "dispo", drole: "kraftstoff" })).toBe(true);
  });
  it("un profil Dispo ne voit jamais les notifications MA (et inversement)", () => {
    expect(passtZuWho({ an: "ma:*" }, { art: "dispo", drole: "master" })).toBe(false);
    expect(passtZuWho({ an: "dispo:kraftstoff" }, { art: "ma", id: "daniel-hebinger" })).toBe(false);
    expect(passtZuWho({ an: "ma:daniel-hebinger" }, { art: "ma", id: "daniel-hebinger" })).toBe(true);
    expect(passtZuWho({ an: "ma:daniel-hebinger" }, { art: "ma", id: "teddy-noumsi" })).toBe(false);
  });
  it("le seed démo applique la règle : Tank→kraftstoff, LN→lnb, Lohn→lohn", () => {
    const seed = demoSeed(NOW);
    expect(seed.find((n) => n.typ === "tankbeleg_fehlt").an).toBe("dispo:kraftstoff");
    expect(seed.find((n) => n.typ === "ln_eskalation").an).toBe("dispo:lnb");
    expect(seed.find((n) => n.id === "dn08").an).toBe("dispo:lohn");
    // Un profil non concerné (Lohn) ne reçoit pas la notification Tank.
    const fuerLohn = seed.filter((n) => passtZuWho(n, { art: "dispo", drole: "lohn" }));
    expect(fuerLohn.some((n) => n.typ === "tankbeleg_fehlt")).toBe(false);
    expect(fuerLohn.some((n) => n.typ === "ln_eskalation")).toBe(false);
  });
});

describe("A5 — routage strict + jamais de clic mort", () => {
  const DROLES = ["master", "chefin", "einsatzleiter", "statistiker", "kraftstoff", "lohn", "material", "lnb"];

  it("zielErreichbar : Dispo n'ouvre que les vues de son allow ; MA toujours", () => {
    expect(zielErreichbar({ ziel: { view: "antr" } }, { art: "dispo", drole: "material" })).toBe(false);
    expect(zielErreichbar({ ziel: { view: "plan" } }, { art: "dispo", drole: "material" })).toBe(true);
    expect(zielErreichbar({ ziel: { view: "fuel" } }, { art: "dispo", drole: "statistiker" })).toBe(false);
    expect(zielErreichbar({ ziel: { tab: "plan" } }, { art: "ma", id: "x" })).toBe(true);
    expect(zielErreichbar({}, { art: "dispo", drole: "material" })).toBe(true); // sans cible
  });

  it("tronc commun (an:'dispo') : livré seulement aux profils qui peuvent ouvrir la cible", () => {
    const antrag = { an: "dispo", typ: "antrag_krank", ziel: { view: "antr" } };
    // 'antr' n'existe que chez einsatzleiter/master/chefin → eux seuls le reçoivent.
    for (const drole of ["master", "chefin", "einsatzleiter"])
      expect(wirdGeliefert(antrag, { art: "dispo", drole })).toBe(true);
    for (const drole of ["statistiker", "kraftstoff", "lohn", "material", "lnb"])
      expect(wirdGeliefert(antrag, { art: "dispo", drole })).toBe(false);
  });

  it("tronc commun 'plan' reste livré à TOUS (A4 : plan dans tous les allow)", () => {
    const plan = { an: "dispo", typ: "schicht_kritisch", ziel: { view: "plan" } };
    for (const drole of DROLES) expect(wirdGeliefert(plan, { art: "dispo", drole })).toBe(true);
  });

  it("domaine ciblé (an:'dispo:<drole>') : toujours livré même si la vue n'est pas la sienne", () => {
    // Kraftstoff-Freigabe überwacht par le Statistiker (n'a pas 'fuel').
    const freigabe = { an: "dispo:statistiker", typ: "kraftstoff_freigabe", ziel: { view: "fuel" } };
    expect(wirdGeliefert(freigabe, { art: "dispo", drole: "statistiker" })).toBe(true);
    // mais un autre profil ne le reçoit pas (ciblage strict).
    expect(wirdGeliefert(freigabe, { art: "dispo", drole: "material" })).toBe(false);
  });

  it("sicheresZiel : vue autorisée → inchangée ; vue interdite → repli autorisé", () => {
    // Statistiker clique une notif 'fuel' → replié sur un écran de coûts autorisé.
    const z = sicheresZiel({ ziel: { view: "fuel" } }, { art: "dispo", drole: "statistiker" });
    expect(z.view).toBe("finanzen");
    expect(DISPO_ALLOW.statistiker).toContain(z.view);
    // Vue déjà autorisée : renvoyée telle quelle (avec wi conservé).
    expect(sicheresZiel({ ziel: { view: "plan", wi: 2 } }, { art: "dispo", drole: "material" }))
      .toEqual({ view: "plan", wi: 2 });
    // MA : ziel inchangé.
    expect(sicheresZiel({ ziel: { tab: "profil" } }, { art: "ma", id: "x" })).toEqual({ tab: "profil" });
  });

  it("AUCUNE notif du seed ne mène à un clic mort, pour aucun profil Dispo", () => {
    const seed = demoSeed(NOW);
    for (const drole of DROLES) {
      const who = { art: "dispo", drole };
      for (const n of seed.filter((x) => wirdGeliefert(x, who))) {
        const z = sicheresZiel(n, who);
        if (z && z.view) expect(DISPO_ALLOW[drole]).toContain(z.view);
      }
    }
  });
});
