// Tests du module notifications (P2) : regroupement, tri par deadline,
// filtre de période, compteur, temps relatifs et adapter KV state:hinweise.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import {
  istOffen, gruppiere, vergleicheZuErledigen, filterePeriode,
  zaehleUngelesen, relZeit, relFrist, hinweiseZuNotifications, wendeStatusAn,
  passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel,
  aktionenFuer, AKTION_KINDS,
} from "../logic.js";
import { demoSeed, notifKey, notificationsRepository, _resetDemo } from "../repository.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { setDemo } from "../../../lib/storage.js";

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
    expect(notifKey({ art: "ma", id: "dorian-hellmann" })).toBe("ma:dorian-hellmann");
  });
});

describe("routage strict par profil (Wortlaut 17.07, commit 4a23046)", () => {
  it("une notification de domaine n'atteint QUE son profil — jamais tous les Dispo", () => {
    const tank = { an: "dispo:kraftstoff", typ: "tankbeleg_fehlt" };
    expect(passtZuWho(tank, { art: "dispo", drole: "kraftstoff" })).toBe(true);
    for (const drole of ["chefin", "einsatzleiter", "lohn", "lnb", "material", "statistiker"])
      expect(passtZuWho(tank, { art: "dispo", drole })).toBe(false);
    // n°59 — l'Administrator est la seule exception : il ouvre tous les écrans,
    // il voit tout le Dispo. Aucun autre profil n'a ce droit.
    expect(passtZuWho(tank, { art: "dispo", drole: "master" })).toBe(true);
  });
  it("n°59 · l'exception s'arrête à l'Administrator — et ne touche pas les MA", () => {
    const tank = { an: "dispo:kraftstoff", typ: "tankbeleg_fehlt" };
    expect(passtZuWho(tank, { art: "ma", id: "dorian-hellmann" })).toBe(false);
    // l'inverse aussi : ce qui appartient à une personne ne monte pas chez l'Admin
    expect(passtZuWho({ an: "ma:*" }, { art: "dispo", drole: "master" })).toBe(false);
    expect(passtZuWho({ an: "ma:dorian-hellmann" }, { art: "dispo", drole: "master" })).toBe(false);
  });
  it("le tronc commun an:'dispo' reste visible pour chaque profil Dispo", () => {
    const plan = { an: "dispo", typ: "schicht_kritisch" };
    expect(passtZuWho(plan, { art: "dispo", drole: "master" })).toBe(true);
    expect(passtZuWho(plan, { art: "dispo", drole: "kraftstoff" })).toBe(true);
  });
  it("un profil Dispo ne voit jamais les notifications MA (et inversement)", () => {
    expect(passtZuWho({ an: "ma:*" }, { art: "dispo", drole: "master" })).toBe(false);
    expect(passtZuWho({ an: "dispo:kraftstoff" }, { art: "ma", id: "dorian-hellmann" })).toBe(false);
    expect(passtZuWho({ an: "ma:dorian-hellmann" }, { art: "ma", id: "dorian-hellmann" })).toBe(true);
    expect(passtZuWho({ an: "ma:dorian-hellmann" }, { art: "ma", id: "timon-neuber" })).toBe(false);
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
    // 'antr' (Anträge, incl. Tausch/Vorschuss depuis 18.07) existe chez
    // master/chefin/einsatzleiter/teamleiter/verwaltung/lohn → eux seuls le reçoivent.
    // audit 10.11 Écrans m10 (décision A) — verrou réécrit, aussi strict : « Ersatz prüfen » est une tâche de la
    // Disposition, la cloche de la Lohnbuchhaltung ne la montre plus ; un autre avis du tronc vers 'antr' lui reste.
    for (const drole of ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung"])
      expect(wirdGeliefert(antrag, { art: "dispo", drole })).toBe(true);
    expect(wirdGeliefert(antrag, { art: "dispo", drole: "lohn" })).toBe(false);
    expect(wirdGeliefert({ ...antrag, typ: "antrag_info" }, { art: "dispo", drole: "lohn" })).toBe(true);
    for (const drole of ["statistiker", "kraftstoff", "material", "lnb", "fuhrpark"])
      expect(wirdGeliefert(antrag, { art: "dispo", drole })).toBe(false);
  });

  it("tronc commun 'plan' reste livré à TOUS (A4 : plan dans tous les allow)", () => {
    // audit 10.11 Écrans m10 (décision A) — verrou réécrit, aussi strict : le tronc 'plan' va à TOUS, sauf une tâche
    // de la Disposition (DISPO_AUFGABE_TYPEN) chez la Lohnbuchhaltung.
    const plan = { an: "dispo", typ: "schicht_kritisch", ziel: { view: "plan" } };
    for (const drole of DROLES) expect(wirdGeliefert(plan, { art: "dispo", drole })).toBe(drole !== "lohn");
    for (const drole of DROLES) expect(wirdGeliefert({ ...plan, typ: "woerterbuch_entschieden" }, { art: "dispo", drole })).toBe(true);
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

// ============================================================
//  REFINEMENT #11 — registre typ → Handlungen contextuelles.
// ============================================================
describe("aktionenFuer — registre typ → actions (Wortlaut 18.07 l.48/58/122)", () => {
  const keys = (n) => aktionenFuer(n).map((a) => a.key);
  const kind = (n, key) => aktionenFuer(n).find((a) => a.key === key);

  it("Schicht zugewiesen (MA) → Bestätigen / Ablehnen + Erinnerung", () => {
    const n = mk({ typ: "schicht_zuweisung", prioritaet: "wichtig", ziel: { tab: "plan" } });
    expect(keys(n)).toEqual(["best", "ab", "snooze"]);
    expect(kind(n, "best")).toMatchObject({ kind: "bestaetigen", label: "Bestätigen", prim: true });
    expect(kind(n, "ab")).toMatchObject({ kind: "ablehnen", label: "Ablehnen" });
    expect(kind(n, "snooze")).toMatchObject({ kind: "snooze", label: "Erinnerung" });
  });

  it("Schicht geändert (kritisch) → Neu bestätigen sert d'accusé (§5), pas de doublon", () => {
    const n = mk({ typ: "schicht_aenderung", prioritaet: "kritisch", ziel: { tab: "plan" } });
    expect(keys(n)).toEqual(["best", "ab", "snooze"]);
    expect(kind(n, "best")).toMatchObject({ kind: "bestaetigen", label: "Neu bestätigen" });
    // pas d'accusé « Zur Kenntnis genommen » ajouté puisqu'un bestaetigen existe déjà.
    expect(keys(n)).not.toContain("ack");
  });

  it("LN abgelehnt (MA) → Korrigieren & neu hochladen ouvre l'upload LN pré-positionné", () => {
    const n = mk({ typ: "ln_abgelehnt", prioritaet: "wichtig", ziel: { tab: "antr", bereich: "ln" } });
    expect(keys(n)).toEqual(["korr", "snooze"]);
    expect(kind(n, "korr")).toMatchObject({
      kind: "nav", label: "Korrigieren & neu hochladen", ziel: { tab: "antr", bereich: "ln" },
    });
  });

  it("Beleg fehlt (MA) → Tankbeleg hochladen ouvre le Bereich Kraftstoff", () => {
    const n = mk({ typ: "beleg_fehlt", prioritaet: "wichtig", ziel: { tab: "antr", bereich: "kraftstoff" } });
    expect(keys(n)).toEqual(["up", "snooze"]);
    expect(kind(n, "up")).toMatchObject({
      kind: "nav", label: "Tankbeleg hochladen", ziel: { tab: "antr", bereich: "kraftstoff" },
    });
  });

  it("Baustelle storniert (MA) → Zur Kenntnis (bestaetigen inline)", () => {
    const n = mk({ typ: "baustelle_storniert", prioritaet: "wichtig", ziel: { tab: "plan" } });
    expect(keys(n)).toEqual(["ok", "snooze"]);
    expect(kind(n, "ok")).toMatchObject({ kind: "bestaetigen", label: "Zur Kenntnis" });
  });

  it("kritisch sans action spécifique → accusé « Zur Kenntnis genommen » garanti (§5)", () => {
    const n = mk({ typ: "schicht_kritisch", prioritaet: "kritisch", ziel: { view: "plan" } });
    expect(keys(n)).toEqual(["ack", "open", "snooze"]);
    expect(kind(n, "ack")).toMatchObject({ kind: "bestaetigen", label: "Zur Kenntnis genommen" });
    // vue cible propagée sur le repli « Öffnen ».
    expect(kind(n, "open")).toMatchObject({ kind: "nav", ziel: { view: "plan" } });
  });

  it("kritisch déjà accusée → plus d'accusé ni de snooze (rien à traiter)", () => {
    const n = mk({
      typ: "x", prioritaet: "kritisch", ziel: { view: "plan" },
      gelesen_am: iso(-1), bestaetigt_am: iso(-1),
    });
    expect(keys(n)).toEqual(["open"]);
  });

  it("repli « Öffnen » quand aucune action mais une cible ; snooze seulement si en attente", () => {
    const offen = mk({ typ: "unbekannt", prioritaet: "info", ziel: { view: "finanzen" } });
    expect(keys(offen)).toEqual(["open", "snooze"]); // non lue → snooze
    const gelesen = mk({ typ: "unbekannt", prioritaet: "info", ziel: { view: "finanzen" }, gelesen_am: iso(-1) });
    expect(keys(gelesen)).toEqual(["open"]); // lue + info → ni « à traiter » ni snooze
  });

  it("aucune cible et aucun registre → aucune action ; n null → []", () => {
    expect(aktionenFuer(mk({ typ: "unbekannt", prioritaet: "info", ziel: null, gelesen_am: iso(-1) }))).toEqual([]);
    expect(aktionenFuer(null)).toEqual([]);
  });

  it("chaque action porte une nature connue (kind ∈ AKTION_KINDS)", () => {
    for (const n of demoSeed(NOW))
      for (const a of aktionenFuer(n)) expect(AKTION_KINDS).toContain(a.kind);
  });

  it("le seed MA expose les 3 Handlungen de la recette (Schicht/LN/Beleg)", () => {
    const seed = demoSeed(NOW);
    const byId = (id) => seed.find((n) => n.id === id);
    expect(aktionenFuer(byId("mn01")).map((a) => a.kind)).toEqual(["bestaetigen", "ablehnen", "snooze"]);
    expect(aktionenFuer(byId("mn04")).some((a) => a.kind === "nav" && a.ziel.bereich === "ln")).toBe(true);
    expect(aktionenFuer(byId("mn11")).some((a) => a.kind === "nav" && a.ziel.bereich === "kraftstoff")).toBe(true);
    // les trois ciblent le Mitarbeiter par défaut de la recette (?dev=ma).
    for (const id of ["mn04", "mn11"]) expect(byId(id).an).toBe("ma:dorian-hellmann");
  });
});

// ============================================================
//  REFINEMENT #11 — exécution des Handlungen (backend démo).
// ============================================================
describe("exécution des Handlungen — repository démo", () => {
  const who = { art: "ma", id: "dorian-hellmann" };
  const holen = async (id) => (await notificationsRepository.list(who)).find((n) => n.id === id);

  beforeEach(() => { setDemo(true); _resetDemo(); });
  afterAll(() => { setDemo(false); _resetDemo(); });

  it("bestaetigen : la notif passe erledigt (lue + accusée)", async () => {
    await notificationsRepository.bestaetigen(who, "mn01");
    const n = await holen("mn01");
    expect(n.bestaetigt_am).toBeTruthy();
    expect(n.gelesen_am).toBeTruthy();
    expect(istOffen(n)).toBe(false);
  });

  it("ablehnen : consigne le refus et sort la notif de « Zu erledigen »", async () => {
    expect(istOffen(await holen("mn01"))).toBe(true);
    await notificationsRepository.ablehnen(who, "mn01", "kann nicht");
    const n = await holen("mn01");
    expect(n.abgelehnt_am).toBeTruthy();
    expect(n.ablehnung_grund).toBe("kann nicht");
    expect(istOffen(n)).toBe(false);
  });

  it("erinnern (snooze) : repousse la Frist et fait ré-émerger la notif en non-lue", async () => {
    const avant = await holen("mn05"); // info, déjà lue dans le seed
    expect(avant.gelesen_am).toBeTruthy();
    await notificationsRepository.erinnern(who, "mn05");
    const apres = await holen("mn05");
    expect(apres.gelesen_am).toBeNull();
    expect(new Date(apres.deadline).getTime()).toBeGreaterThan(Date.now());
  });
});
