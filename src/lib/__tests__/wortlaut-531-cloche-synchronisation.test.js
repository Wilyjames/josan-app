// ============================================================
//  10.10.2026 · Wortlaut 531 — « arrange la cloche interne, la
//  synchronisation, notification dans l app ».
//
//  ① LA SYNCHRONISATION : une rafale du temps réel relit TOUTES ses clés, et
//     plus seulement la dernière ; canal mort, un relevé des clés qui ont
//     bougé toutes les vingt secondes ; un seul canal pour tous les abonnés.
//  ② LA CLOCHE : une arrivée se reconnaît (ce qui était là au chargement n'en
//     est pas une), la cloche bouge, une carte s'ouvre, le titre de l'onglet
//     porte le nombre de non lus.
//  ③ SYSTEM-HEALTH : la carte « Synchronisation / Echtzeit » lit le canal.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  echtzeitSammler, relesenAuftrag, abgleichNoetig, aenderungsAbgleich,
  ABGLEICH_MS, ABGLEICH_MARGE_MS,
} from "../echtzeitAbgleich.js";
import { neueAnkuenfte, ankunftSchluessel, titelMitZahl } from "../../modules/notifications/ankunft.js";
import { synchroStatus } from "../../modules/diagnose/logic.js";

const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const SUPA = lies("src/supabase.js");
const BELL = lies("src/modules/notifications/components/NotificationBell.jsx");
const DIAG = lies("src/modules/diagnose/components/DiagnoseView.jsx");

describe("531 ① — la rafale du temps réel garde toutes ses clés", () => {
  it("trois écritures d'un même geste : les trois clés sont relues", () => {
    const s = echtzeitSammler();
    s.add({ key: "state:antraege" });
    s.add({ key: "state:notifv2" });
    s.add({ key: "state:eventlog" });
    s.add({ key: "state:notifv2" });
    const r = s.nimm();
    expect(r.tout).toBe(false);
    expect(r.keys.sort()).toEqual(["state:antraege", "state:eventlog", "state:notifv2"]);
    expect(s.leer(), "le collecteur se vide en rendant").toBe(true);
  });

  it("un changement sans clé veut dire « tout relire », comme avant", () => {
    const s = echtzeitSammler();
    s.add({ key: "plan:week:12.10.26" });
    s.add({});
    expect(s.nimm().tout).toBe(true);
  });

  it("l'ancienne forme { key } de la relecture ciblée (n°460 ③) reste lue", () => {
    expect(relesenAuftrag({ key: "app:stammdaten" })).toEqual({ tout: false, keys: ["app:stammdaten"] });
    expect(relesenAuftrag({})).toEqual({ tout: true, keys: [] });
    expect(relesenAuftrag(undefined)).toEqual({ tout: true, keys: [] });
    expect(relesenAuftrag({ tout: false, keys: ["a", "b"] })).toEqual({ tout: false, keys: ["a", "b"] });
    expect(relesenAuftrag({ tout: true, keys: ["a"] }).tout).toBe(true);
  });

  it("App.jsx passe par le collecteur, et l'ancien minuteur qui ne gardait que le dernier changement est parti", () => {
    expect(APP).toMatch(/const rafale=echtzeitSammler\(\);/);
    expect(APP).toMatch(/rafale\.add\(change\)/);
    expect(APP).toMatch(/refresh\(rafale\.nimm\(\)\)/);
    expect(APP).not.toMatch(/setTimeout\(\(\)=>refresh\(change\),180\)/);
    // La relecture d'une semaine se fait pour CHAQUE semaine de la rafale.
    expect(APP).toMatch(/for\(const tag of wochenTags\)/);
    expect(APP).toMatch(/if\(!\(tout\|\|keys\.has\(k\)\)\|\|kuerzlichGeschrieben\(k\)\)return;/);
  });
});

describe("531 ① — canal mort : le relevé des clés qui ont bougé", () => {
  it("seulement onglet visible ET canal pas vivant", () => {
    expect(abgleichNoetig({ kanal: { status: "SUBSCRIBED" } })).toBe(false);
    expect(abgleichNoetig({ kanal: { status: "CHANNEL_ERROR" } })).toBe(true);
    expect(abgleichNoetig({ kanal: { status: "CHANNEL_ERROR" }, versteckt: true })).toBe(false);
    expect(abgleichNoetig({ kanal: null })).toBe(true);
    expect(ABGLEICH_MS).toBe(20_000);
  });

  it("le premier relevé note l'état sans rien relire ; ensuite seule la clé changée revient", () => {
    const a = aenderungsAbgleich();
    expect(a.aufnehmen([
      { key: "plan:week:12.10.26", version: 257, updated_at: "2026-10-10T08:00:00.000Z" },
      { key: "state:notifv2", version: 40, updated_at: "2026-10-10T08:01:00.000Z" },
    ])).toEqual([]);
    expect(a.aufnehmen([
      { key: "plan:week:12.10.26", version: 257, updated_at: "2026-10-10T08:00:00.000Z" },
      { key: "state:notifv2", version: 41, updated_at: "2026-10-10T08:02:00.000Z" },
      { key: "state:antraege", version: 3, updated_at: "2026-10-10T08:02:01.000Z" },
    ])).toEqual(["state:notifv2", "state:antraege"]);
  });

  it("sans colonne version, c'est l'heure qui juge", () => {
    const a = aenderungsAbgleich();
    a.aufnehmen([{ key: "k", updated_at: "2026-10-10T08:00:00.000Z" }]);
    expect(a.aufnehmen([{ key: "k", updated_at: "2026-10-10T08:00:00.000Z" }])).toEqual([]);
    expect(a.aufnehmen([{ key: "k", updated_at: "2026-10-10T08:05:00.000Z" }])).toEqual(["k"]);
  });

  it("l'instant demandé repart de la dernière écriture lue, moins la marge (horloges des navigateurs)", () => {
    const a = aenderungsAbgleich();
    const jetzt = Date.parse("2026-10-10T09:00:00.000Z");
    expect(a.seit(jetzt)).toBe(new Date(jetzt - ABGLEICH_MARGE_MS).toISOString());
    a.aufnehmen([{ key: "k", version: 1, updated_at: "2026-10-10T08:30:00.000Z" }]);
    expect(a.seit(jetzt)).toBe(new Date(Date.parse("2026-10-10T08:30:00.000Z") - ABGLEICH_MARGE_MS).toISOString());
  });

  it("App.jsx ne relève que canal mort, et n'y relit que les clés changées", () => {
    expect(APP).toMatch(/abgleichNoetig\(\{kanal:kanalZustand\("app_state_rt"\)/);
    expect(APP).toMatch(/for\(const k of abgleich\.aufnehmen\(zeilen\)\)planifie\(\{key:k\}\);/);
    expect(APP).toMatch(/clearInterval\(ta\)/);
    expect(SUPA).toMatch(/async aenderungenSeit\(seit\)/);
    expect(SUPA, "le relevé ne lit aucune valeur").toMatch(/"key,version,updated_at"/);
  });
});

describe("531 ① — un seul canal temps réel pour tous les abonnés", () => {
  it("le second abonné ne rouvre pas le canal, et le départ d'un abonné ne le ferme pas pour les autres", () => {
    const i = SUPA.indexOf("  subscribe(onChange) {");
    expect(i).toBeGreaterThan(0);
    const corps = SUPA.slice(i, SUPA.indexOf("async aenderungenSeit", i));
    expect(corps).toMatch(/echtzeitHoerer\.add\(onChange\)/);
    expect(corps).toMatch(/if \(!echtzeitKanal\) \{/);
    // A6 26.12 : la boucle porte un nom, l'écho de sa propre écriture (lib/eigenesEcho1226.js) passe par la même
    expect(corps).toMatch(/echtzeitMelden\(change\);/);
    expect(SUPA).toMatch(/function echtzeitMelden\(change\) \{.*for \(const h of \[\.\.\.echtzeitHoerer\]\)/);
    // Le canal ne se ferme qu'au départ du DERNIER abonné.
    expect(corps).toMatch(/!echtzeitHoerer\.delete\(onChange\) \|\| echtzeitHoerer\.size \|\| !echtzeitKanal/);
  });
});

describe("531 ② — la cloche reconnaît une arrivée", () => {
  const a = { id: "a", titel: "LN unterschrieben", created_at: "2026-10-10T08:00:00.000Z" };
  const b = { id: "b", titel: "Antrag", created_at: "2026-10-10T08:05:00.000Z" };

  it("ce qui était là au chargement n'est pas une arrivée", () => {
    const r = neueAnkuenfte(null, [a, b]);
    expect(r.neu).toEqual([]);
    expect(r.gesehen.size).toBe(2);
  });

  it("une cloche neue non lue arrive ; une cloche lue n'arrive pas", () => {
    const g = neueAnkuenfte(null, [a]).gesehen;
    const lu = { id: "c", titel: "x", created_at: "2026-10-10T08:06:00.000Z", gelesen_am: "2026-10-10T08:06:01.000Z" };
    const r = neueAnkuenfte(g, [a, b, lu]);
    expect(r.neu.map((n) => n.id)).toEqual(["b"]);
  });

  it("une cloche REMPLACÉE (même id, nouvelle émission) est une nouvelle information", () => {
    const g = neueAnkuenfte(null, [a]).gesehen;
    const a2 = { ...a, text: "Noch offen: 1.", created_at: "2026-10-10T08:10:00.000Z" };
    expect(neueAnkuenfte(g, [a2]).neu.map((n) => n.id)).toEqual(["a"]);
    expect(ankunftSchluessel(a)).not.toBe(ankunftSchluessel(a2));
  });

  it("plusieurs arrivées : la plus récente d'abord, et l'ensemble reçu n'est pas modifié", () => {
    const g = neueAnkuenfte(null, []).gesehen;
    const r = neueAnkuenfte(g, [a, b]);
    expect(r.neu.map((n) => n.id)).toEqual(["b", "a"]);
    expect(g.size).toBe(0);
  });

  it("le titre de l'onglet porte le nombre de non lus, sans jamais s'empiler", () => {
    expect(titelMitZahl("Josan Cockpit", 3)).toBe("(3) Josan Cockpit");
    expect(titelMitZahl("(3) Josan Cockpit", 4)).toBe("(4) Josan Cockpit");
    expect(titelMitZahl("(4) Josan Cockpit", 0)).toBe("Josan Cockpit");
    expect(titelMitZahl("Josan Cockpit", 150)).toBe("(99+) Josan Cockpit");
    expect(titelMitZahl("(99+) [TEST] Wily", 2)).toBe("(2) [TEST] Wily");
  });

  it("la cloche bouge, la carte s'ouvre sous elle, et la vue empruntée ne sonne pas pour un autre", () => {
    expect(BELL).toMatch(/neueAnkuenfte\(gesehen, list\)/);
    expect(BELL).toMatch(/if \(gesehen && quittiert && !open && r\.neu\.length\)/);
    expect(BELL).toMatch(/" ruft-" \+ \(ruf\.nr % 2\)/);
    expect(BELL).toMatch(/data-anker="schale-glocke-ruf"/);
    expect(BELL).toMatch(/tt\("Neue Benachrichtigung"\)/);
    expect(BELL).toMatch(/document\.title = titelMitZahl\(document\.title, anzahl\)/);
    // Les lignes que la charte 4B et la coque lisent au caractère près.
    expect(BELL).toContain('<i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>');
    expect(BELL).toMatch(/const anzahl = zaehleUngelesen\(list\);/);
  });
});

describe("531 ③ — la carte System-Health lit le canal temps réel", () => {
  it("sans canal (démo, mode local, appel d'avant) : la carte rend ce qu'elle rendait", () => {
    const vorher = synchroStatus({ mode: "team", demo: false, backend: "kv", letzteMessung: "x" });
    expect(vorher.kanalLabel).toBeUndefined();
    expect(vorher.stufe).toBe("ok");
    const demo = synchroStatus({ mode: "team", demo: true, kanal: { status: "CHANNEL_ERROR" } });
    expect(demo.kanalLabel).toBeUndefined();
  });

  it("canal vivant : vert, « verbunden » ; canal refusé : avertissement, « unterbrochen »", () => {
    const ok = synchroStatus({ mode: "team", kanal: { status: "SUBSCRIBED", seit: "2026-10-10T08:00:00.000Z", wiederholungen: 0 } });
    expect(ok.stufe).toBe("ok");
    expect(ok.kanalLabel).toBe("verbunden");
    expect(ok.abgleichLabel).toBe("nicht nötig (Echtzeit)");
    const tot = synchroStatus({ mode: "team", kanal: { status: "CHANNEL_ERROR", seit: "2026-10-10T08:00:00.000Z", wiederholungen: 4 } });
    expect(tot.stufe).toBe("warn");
    expect(tot.kanalLabel).toBe("unterbrochen");
    expect(tot.kanalVersuche).toBe(4);
    expect(tot.abgleichLabel).toBe("alle 20 s, nur geänderte Einträge");
    const neu = synchroStatus({ mode: "team", kanal: null });
    expect(neu.stufe, "un canal pas encore annoncé n'est pas un canal mort").toBe("ok");
    expect(neu.kanalLabel).toBe("noch nicht verbunden");
  });

  it("l'écran passe bien le canal à la carte", () => {
    expect(DIAG).toMatch(/kanal: kanalZustand\("app_state_rt"\)/);
    expect(DIAG).toMatch(/data-anker="diagnose\.echtzeit\.kanal"/);
  });
});

// 15.10.2026 — urgence « plus Echtzeit, très lente » : règle ③.
import { invalidierungFuer, ECHTZEIT_LEISE, ECHTZEIT_ZIELE } from "../echtzeitAbgleich.js";

describe("15.10 ③ — une rafale ne relance que les requêtes qu'elle concerne", () => {
  it("« tout relire » relance tout, comme avant", () => {
    expect(invalidierungFuer({ tout: true, keys: ["state:eventlog"] }).alle).toBe(true);
    expect(invalidierungFuer({}).alle).toBe(false);
  });
  it("le journal ne relance que le Verlauf ; la cloche, que les notifications", () => {
    const r = invalidierungFuer({ tout: false, keys: ["state:eventlog", "state:notifv2", "state:notifstatus"] });
    expect(r.alle).toBe(false);
    // 26.10.2026, PERF WP3 : l'union du Postfach a sa propre racine, que ses deux sources relancent.
    expect(r.queryKeys).toEqual([["eventlog"], ["notifications"], ["postfach", "union"]]);
  });
  it("la présence, la sentinelle et les archives ne relancent rien", () => {
    const r = invalidierungFuer({ tout: false, keys: ["plan:praesenz:12.10-18.10.26", "state:sentinelle", "state:eventlog_archiv_tag_2026-10-07", "state:eventlog_archiv_stand"] });
    expect(r).toEqual({ alle: false, queryKeys: [] });
  });
  it("une clé inconnue garde le comportement d'avant : tout relire", () => {
    // W2 P04 (26.10.2026) : `state:material` et `plan:week:*` ont désormais leurs
    // lecteurs (carte générée) ; une clé que le code ne nomme nulle part reste inconnue.
    // 28.10.2026 · EXT-31 P04 (Entscheid Koordinator #38) : une clé inconnue ne relit plus tout — sa famille ou rien ; `tout` relit tout.
    expect(invalidierungFuer({ tout: false, keys: ["state:eventlog", "state:w2_nirgends_genannt"] })).toEqual({ alle: false, queryKeys: [["eventlog"]] });
    expect(invalidierungFuer({ tout: false, keys: ["plan:w2_nirgends_genannt"] }).alle).toBe(false);
  });
  it("les clés leises et les cibles sont écrites noir sur blanc", () => {
    expect(ECHTZEIT_LEISE).toContain("plan:praesenz:");
    expect(Object.keys(ECHTZEIT_ZIELE)).toContain("state:eventlog");
  });
});
