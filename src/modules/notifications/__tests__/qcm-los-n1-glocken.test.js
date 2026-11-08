// ============================================================
//  QCM 30.10.2026 · LOS-N1 — DIE DREI ENTSCHEIDE DES INHABERS ZU DEN GLOCKEN.
//
//  Quelle: docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md (206 Fragen, alle
//  beantwortet; Antworttexte im Wortlaut der gewählten Option).
//
//   E1  « Qui peut envoyer une cloche à qui ? → Salarié seulement vers la
//        Dispo et vers lui-même ; pas d'écrasement entre expéditeurs »
//   E2  « Cloches « équipe » et « confirmation » en double → L'app seule, et
//        retirer les anciennes cloches du serveur »
//   E3  « Vieilles cloches → Archiver les infos après 30 jours, faire
//        remonter les alertes critiques après 7 jours »
//
//  Dazu die Auflage des Koordinators zu E1, weitergegeben von K1-QCM-LOS-D
//  (#36, 30.10.2026 20:11Z): die Notfall-Glocke des Mitarbeiters an den Sakra
//  (`typ = 'ma_notfall'`) ist die benannte Ausnahme — Sicherheit vor
//  Einschränkung.
//
//  KEIN DATUM IST FEST VERDRAHTET: jedes Alter wird aus `Date.now()` gerechnet
//  (`tag(n)`), damit die Bank in einem Jahr dieselbe Frage stellt.
//  Die beiden neuen Module werden GESCHÜTZT geladen: auf der Basis
//  `ad11ace5f` gibt es sie nicht, und jede ID soll an IHRER Zusicherung
//  scheitern, nicht am Laden der Datei.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../repository.js";
import { gruppiere, vergleicheZuErledigen } from "../logic.js";
import { zuweisungStatusNotif, zuweisungStatusId, zuweisungStatusWocheId } from "../ereignisse.js";

let ABS = {}, ALT = {};
try { ABS = await import("../absender.js"); } catch { /* auf der Basis noch nicht gebaut */ }
try { ALT = await import("../alter.js"); } catch { /* auf der Basis noch nicht gebaut */ }

const lies = (rel) => { try { return readFileSync(new URL(rel, import.meta.url), "utf8"); } catch { return ""; } };
const APP = lies("../../../legacy/App.jsx");
const ZENTRUM = lies("../components/NotificationCenter.jsx");
const BEFEHLE = lies("../../bestaetigung/befehle.js");
const BEST_HOOKS = lies("../../bestaetigung/hooks.js");
const MIG_E1 = lies("../../../../supabase/migrations/20261031123600_qcm_e1_glocke_absender_tor.sql");
const MIG_E2 = lies("../../../../supabase/migrations/20261031123601_qcm_e2_glocke_nur_aus_der_app.sql");
const ALT_QUELLE = lies("../alter.js");

const TAG_MS = 86400000;
/** Vor `n` Tagen — immer relativ zur Uhr des Laufs. */
const tag = (n) => new Date(Date.now() - n * TAG_MS).toISOString();

const MA = { name: "Ein Mitarbeiter", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "m01" };
const SAKRA = "ma:m02";
const BUERO = { name: "Die Planung", rolle: "Einsatzleitung", drole: "einsatzleiter" };

const mk = (over = {}) => ({ id: "n1", typ: "test", prioritaet: "info", titel: "T", text: "",
  created_at: tag(1), gelesen_am: null, bestaetigt_am: null, ...over });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(null);
});
afterAll(() => { setDemo(false); setVerlaufAkteur(null); });

// ============================================================
//  E1 ① — « Salarié seulement vers la Dispo et vers lui-même »
// ============================================================
describe("E1 ① das Ziel: die Disposition, er selbst, und wen der Sachverhalt nennt", () => {
  it("① die Disposition ist offen — `dispo` und `dispo:<drole>`", () => {
    const abs = ABS.absender(MA);
    expect(abs).toMatchObject({ art: "ma", maId: "m01", marke: "ma:m01" });
    expect(ABS.zielFehler({ an: "dispo" }, abs)).toBe(null);
    expect(ABS.zielFehler({ an: "dispo:einsatzleiter" }, abs)).toBe(null);
    expect(ABS.zielFehler({ an: "dispo:verwaltung" }, abs)).toBe(null);
  });

  it("② er selbst ist immer offen — auch für eine Glocke, die er selbst verfasst", () => {
    const abs = ABS.absender(MA);
    expect(ABS.zielFehler({ an: "ma:m01" }, abs)).toBe(null);
    expect(ABS.zielFehler({ an: "ma:m01", typ: "mitteilung" }, abs)).toBe(null);
  });

  it("③ der Rundruf, ein Konto und eine unbekannte Adressform werden VERWEIGERT, und der Refus nennt die Adresse", () => {
    const abs = ABS.absender(MA);
    for (const an of ["ma:*", "ma:", "konto:00000000-0000-4000-8000-000000000001", "chat:k1", "m02"]) {
      const f = ABS.zielFehler({ an, typ: "nachricht" }, abs);
      expect(f, an).toBeTruthy();
      expect(f).toContain(an);
      expect(f).toContain("der Sachverhalt nennt");
    }
  });

  it("③ bis — eine SELBST VERFASSTE Glocke an einen fremden Mann wird verweigert, und der Refus nennt den Typ", () => {
    const abs = ABS.absender(MA);
    expect(ABS.SELBST_VERFASSTE_TYPEN).toEqual(["mitteilung", "anschlag"]);
    for (const typ of ABS.SELBST_VERFASSTE_TYPEN) {
      const f = ABS.zielFehler({ an: SAKRA, typ }, abs);
      expect(f, typ).toBeTruthy();
      expect(f).toContain(typ);
      expect(f).toContain(SAKRA);
    }
  });

  it("③ ter — was die APP aus dem Sachverhalt adressiert, geht durch: Schichttausch und Fahrgemeinschaft", () => {
    const abs = ABS.absender(MA);
    /* Die beiden Familien, die der Inhaber selbst bestellt hat. Gemessen am
       Nachbarlauf: eine Verweigerung hier ist im Betrieb STUMM (`melde()` mit
       try/catch, fahrgemeinschaft/repository.js:597, antraege:1374) — der
       Fahrer erführe nie, dass sein Mitfahrer abgesagt hat. */
    for (const typ of ["tausch_anfrage", "tausch_kollege",
      "fahrgemeinschaft_geaendert", "fahrgemeinschaft_empfang"])
      expect(ABS.zielFehler({ an: SAKRA, typ }, abs), typ).toBe(null);
  });

  it("④ ein Büro-Profil ändert sich NICHT — wer gestern schicken durfte, schickt weiter", () => {
    const abs = ABS.absender(BUERO);
    expect(abs).toMatchObject({ art: "dispo", drole: "einsatzleiter" });
    for (const an of ["ma:m02", "ma:*", "konto:x", "dispo:chefin"])
      expect(ABS.zielFehler({ an, typ: "mitteilung" }, abs), an).toBe(null);
  });

  it("⑤ ohne Sitzung wird nicht geurteilt (Bank, Saat, Serverrückspiel)", () => {
    expect(ABS.absender(null)).toBe(null);
    expect(ABS.absender({})).toBe(null);
    expect(ABS.zielFehler({ an: "ma:*" }, ABS.absender(null))).toBe(null);
  });

  it("⑥ ohne Empfänger urteilt weiterhin `pruefeEmpfaenger`, nicht dieses Tor", () => {
    const abs = ABS.absender(MA);
    expect(ABS.zielFehler({ an: "" }, abs)).toBe(null);
    expect(ABS.zielFehler({}, abs)).toBe(null);
  });

  it("⑦ ein Mitarbeiter ohne eigene Kennung: die Disposition bleibt offen, der Rundruf nicht", () => {
    const abs = ABS.absender({ ...MA, maId: "" });
    expect(abs).toMatchObject({ art: "ma", maId: null, marke: null });
    expect(ABS.zielFehler({ an: "dispo" }, abs)).toBe(null);
    expect(ABS.zielFehler({ an: "ma:*" }, abs)).toBeTruthy();
    expect(ABS.zielFehler({ an: "ma:m01", typ: "mitteilung" }, abs)).toBeTruthy();
  });
});

// ============================================================
//  E1 ① — die BENANNTE AUSNAHME (Auflage des Koordinators)
// ============================================================
describe("E1 ① die Notfall-Glocke an den Sakra ist die benannte Ausnahme", () => {
  it("⑧ die Notfall-Glocke geht durch, eine selbst verfasste Glocke an denselben Sakra wird abgelehnt", () => {
    const abs = ABS.absender(MA);
    expect(ABS.NOTFALL_TYP).toBe("ma_notfall");
    expect(ABS.zielFehler({ an: SAKRA, typ: "ma_notfall" }, abs)).toBe(null);
    /* Die Auflage verlangt „eine andere Glocke an den Sakra wird abgelehnt".
       Sie ging von der wörtlichen Lesart aus; belegt wird sie hier mit der
       Glocke, die ein MENSCH verfasst und selbst adressiert — genau die, die
       der Entscheid meint (siehe Kopf von `absender.js`). */
    expect(ABS.zielFehler({ an: SAKRA, typ: "mitteilung" }, abs)).toBeTruthy();
    expect(ABS.zielFehler({ an: SAKRA, typ: "anschlag" }, abs)).toBeTruthy();
  });

  it("⑨ die Ausnahme öffnet keinen Rundruf: `ma:*` bleibt der Disposition", () => {
    const abs = ABS.absender(MA);
    expect(ABS.zielFehler({ an: "ma:*", typ: "ma_notfall" }, abs)).toBeTruthy();
    expect(ABS.zielFehler({ an: "ma:", typ: "ma_notfall" }, abs)).toBeTruthy();
    expect(ABS.zielFehler({ an: "konto:x", typ: "ma_notfall" }, abs)).toBeTruthy();
  });

  it("⑩ die Ausnahme hängt am TYP, und die Tür ist eine VERBOTSliste — beides steht im Klartext", () => {
    const q = lies("../absender.js");
    expect(q).toContain('export const NOTFALL_TYP = "ma_notfall"');
    expect(q).toContain("Sicherheit vor Einschränkung");
    expect(q).toContain("VERBOTSLISTE IST UND KEINE ERLAUBNISLISTE");
    /* Die Messung, die diese Form erzwungen hat, steht bei der Tür — nicht
       nur im Faden: wer sie morgen enger zieht, liest zuerst, was das kostet. */
    expect(q).toContain("antraege/repository.js:407");
    expect(q).toContain("fahrgemeinschaft/");
    expect(q).toMatch(/ein Refus dort ist im Betrieb STUMM/i);
  });
});

// ============================================================
//  E1 — das TOR, dort wo jede Glocke durchgeht
// ============================================================
describe("E1 das Tor steht vor `sende` und `sendeAlle`", () => {
  it("⑪ `sende` weist die selbst verfasste Glocke an einen Fremden ab, die Disposition nicht", async () => {
    setVerlaufAkteur(MA);
    await expect(notificationsRepository.sende({ id: "x1", an: "ma:m02", typ: "mitteilung", titel: "Hallo" }))
      .rejects.toThrow(/der Sachverhalt nennt/);
    const ok = await notificationsRepository.sende({ id: "m01-x2", an: "dispo:einsatzleiter", typ: "nachricht", titel: "Hallo" });
    expect(ok).toMatchObject({ id: "m01-x2", an: "dispo:einsatzleiter" });
  });

  it("⑪ bis — der Schichttausch an den genannten Kollegen kommt durch das Tor", async () => {
    setVerlaufAkteur(MA);
    const r = await notificationsRepository.sende({ id: "tausch-anfrage:a1", an: "ma:m02",
      typ: "tausch_anfrage", prioritaet: "wichtig", titel: "Schichttausch — deine Zusage fehlt" });
    expect(r).toMatchObject({ an: "ma:m02", typ: "tausch_anfrage" });
  });

  it("⑫ `sendeAlle` weist das Lot ab, sobald EINE Glocke verboten ist — eine verschwiegene Glocke wäre schlimmer", async () => {
    setVerlaufAkteur(MA);
    await expect(notificationsRepository.sendeAlle([
      { id: "m01-a", an: "dispo", typ: "nachricht", titel: "A" },
      { id: "m01-b", an: "ma:*", typ: "nachricht", titel: "B" },
    ])).rejects.toThrow(/der Sachverhalt nennt/);
  });

  it("⑬ die Notfall-Glocke kommt durch das Tor", async () => {
    setVerlaufAkteur(MA);
    const r = await notificationsRepository.sende({ id: "ma-notfall:m01:m02", an: SAKRA,
      typ: "ma_notfall", prioritaet: "kritisch", titel: "Notfall" });
    expect(r).toMatchObject({ an: SAKRA, typ: "ma_notfall" });
  });

  it("⑭ das Büro schickt weiter an jeden — das Tor nimmt niemandem etwas weg", async () => {
    setVerlaufAkteur(BUERO);
    const r = await notificationsRepository.sende({ id: "b1", an: "ma:m02", typ: "schicht_zuweisung", titel: "Neue Schicht" });
    expect(r).toMatchObject({ an: "ma:m02" });
  });
});

// ============================================================
//  E1 ② — « pas d'écrasement entre expéditeurs »
// ============================================================
describe("E1 ② kein Überschreiben zwischen Absendern", () => {
  it("⑮ die Antwort einer Schicht trägt die Kennung: zwei Gleichnamige schreiben zwei Glocken", () => {
    const gleich = { name: "Peter Müller", status: "bestaetigt", baustelle: "B01",
      tag: "23.11-29.11.26", schichtKey: "b2:t3:p0" };
    const a = zuweisungStatusNotif({ ...gleich, maId: "m01" });
    const b = zuweisungStatusNotif({ ...gleich, maId: "m02" });
    expect(a.id).toBeTruthy();
    expect(b.id).toBeTruthy();
    expect(a.id).not.toBe(b.id);
    expect(a.id).toContain("m01");
    expect(b.id).toContain("m02");
    // und ohne Kennung fällt sie auf den NAMEN zurück — genau das Loch
    expect(zuweisungStatusId({ ...gleich, maId: null }))
      .toBe(zuweisungStatusId({ ...gleich, maId: null }));
    expect(zuweisungStatusId({ ...gleich, maId: null })).toContain("Peter Müller");
  });

  it("⑯ die Wochen-Glocke kennt überhaupt keinen Namens-Rückfall", () => {
    expect(zuweisungStatusWocheId({ maId: "", tag: "23.11-29.11.26" })).toBe(null);
    expect(zuweisungStatusWocheId({ maId: "m01", tag: "23.11-29.11.26" }))
      .not.toBe(zuweisungStatusWocheId({ maId: "m02", tag: "23.11-29.11.26" }));
  });

  it("⑰ JEDER Aufrufer von `bestaetigungRepository.antwort` gibt die Kennung weiter", () => {
    // Auflage 2 (#36 6536585793, Befund B2): der AUSDRUCK wird gefordert, nicht
    // das Schlüsselwort. `/maId\s*:/` allein liess M5 (`maId:null` an
    // App.jsx:5209) durch — die Kennung war an einer von drei Stellen still
    // weg, und die Bank blieb grün. `||` oder `??` als Rückfall, damit eine
    // harmlose Umschreibung kein falsches Rot gibt.
    const KENNUNG = /maId:(ma\.id|e\.maId|\(z\.e&&z\.e\.maId\))(\|\||\?\?)null/;
    const EINZELN = [
      /maId:ma\.id(\|\||\?\?)null/,
      /maId:\(z\.e&&z\.e\.maId\)(\|\||\?\?)null/,
      /maId:e\.maId(\|\||\?\?)null/,
    ];
    const eng = (t) => t.replace(/\s+/g, "");
    const stellen = APP.split("bestaetigungRepository.antwort({").slice(1);
    expect(stellen.length).toBeGreaterThanOrEqual(3);
    for (const [i, st] of stellen.entries()) {
      const kopf = eng(st.slice(0, 400));
      expect(kopf, `App.jsx · Aufrufer ${i + 1} — der Ausdruck, nicht das Wort`).toMatch(KENNUNG);
      expect(kopf, `App.jsx · Aufrufer ${i + 1} — keine nackte Kennung`)
        .not.toMatch(/maId:(null|undefined|""|'')/);
    }
    // und jeder der drei Ausdrücke steht WIRKLICH da: so kann keine Stelle
    // still neutralisiert werden, indem sie den Ausdruck einer anderen borgt
    const APP_ENG = eng(APP);
    for (const [i, r] of EINZELN.entries()) {
      expect(APP_ENG, `Ausdruck ${i + 1} fehlt im Baum`).toMatch(r);
    }
    // die beiden Aufrufer, die sie schon hatten, bleiben belegt
    expect(BEFEHLE).toContain("maId: einsatz.maId || null");
    expect(BEST_HOOKS).toContain("maId: e.maId || null");
  });

  it("⑱ die Kennung ist KEIN zweites Tor — eine Glocke, um die niemand streitet, wird nicht verschwiegen", () => {
    const abs = ABS.absender(MA);
    const q = lies("../absender.js");
    // Ein Tor auf die Kennung würde die Antwort eines Mannes abweisen, dessen
    // Planzeile keine `maId` führt — und `melde()` verschluckt den Refus in
    // die Konsole (bestaetigung/repository.js:52). Also steht hier keines.
    expect(q).not.toMatch(/export function idFehler/);
    expect(q).toContain("um die NIEMAND streitet");
    expect(ABS.zielFehler({ an: "dispo", id: "zuweisung-status:Peter Müller:x" }, abs)).toBe(null);
    // Durchgesetzt wird die Regel an ihren beiden echten Stellen: an der
    // Ursache (⑮ ⑯ ⑰) und am Besitz, dort wo er BEKANNT ist — am Server.
    expect(MIG_E1).toMatch(/select\s+x\.absender_id\s+into\s+v_besitzer/);
  });

  it("⑲ der Server fragt VOR dem Schreiben, wem die Zeile gehört", () => {
    expect(MIG_E1).toContain("create or replace function public.glocke_senden(p_liste jsonb)");
    expect(MIG_E1).toMatch(/select\s+x\.absender_id\s+into\s+v_besitzer/);
    expect(MIG_E1).toContain("v_besitzer <> v_uid");
    expect(MIG_E1).toContain("'fremder_absender'");
    // die eigene Adresse wird nicht zweimal gerechnet
    expect(MIG_E1).toContain("public.glocke_profile_des_kontos(v_uid)");
    // und die Haus-Glocken der Wächter behalten ihre Bauart
    expect(MIG_E1).toContain("role = 'mitarbeiter'");
  });

  it("⑳ der Server zieht DIESELBE Grenze wie der Client — Verbotsliste und benannte Ausnahme", () => {
    expect(MIG_E1).toMatch(/v_an not like 'dispo:_%'/);
    expect(MIG_E1).toMatch(/v_typ = 'ma_notfall' and v_an like 'ma:_%'/);
    expect(MIG_E1).toContain("der Sachverhalt nennt");
    /* Die drei Verbote des Clients, Wort für Wort auch im Server: die
       Kontoform, die unbekannte Adressform, die selbst verfasste Glocke. */
    expect(MIG_E1).toMatch(/v_an like 'konto:%'/);
    expect(MIG_E1).toMatch(/v_an not like 'ma:_%'/);
    expect(MIG_E1).toMatch(/v_typ in \('mitteilung', 'anschlag'\)/);
    /* …und die Liste ist auf beiden Seiten dieselbe Liste. */
    const client = lies("../absender.js");
    const ausClient = /SELBST_VERFASSTE_TYPEN = Object\.freeze\(\[([^\]]*)\]\)/.exec(client);
    expect(ausClient, "SELBST_VERFASSTE_TYPEN steht im Client").toBeTruthy();
    const typen = ausClient[1].match(/"([a-z_]+)"/g).map((x) => x.replace(/"/g, ""));
    expect(typen).toEqual(["mitteilung", "anschlag"]);
    for (const t of typen) expect(MIG_E1, `Server kennt „${t}“`).toContain(`'${t}'`);
  });
});

// ============================================================
//  E2 — « L'app seule, et retirer les anciennes cloches du serveur »
// ============================================================
describe("E2 die doppelten Glocken „équipe\" und „confirmation\"", () => {
  it("㉑ der Trigger schickt keine dieser Glocken mehr", () => {
    expect(MIG_E2).toContain("create or replace function public.zuweisung_benachrichtigen()");
    expect(MIG_E2).not.toContain("benachrichtige_mitarbeiter(");
    expect(MIG_E2).not.toContain("benachrichtige_rolle(");
    expect(MIG_E2).not.toContain("'schicht_zuweisung', 'wichtig'");
  });

  it("㉒ die Relancen bleiben — ohne sie würde eine unbeantwortete Schicht nie wieder angemahnt", () => {
    const relancen = MIG_E2.split("bestaetigung_erinnerung_setzen(").length - 1;
    expect(relancen).toBeGreaterThanOrEqual(2);
    expect(MIG_E2).toMatch(/update public\.erinnerungen set aktiv = false/);
    expect(MIG_E2).toContain("drop trigger if exists trg_70_benachrichtigung on public.zuweisungen");
  });

  it("㉓ die dritte Familie wird NICHT angefasst — der Entscheid nennt zwei", () => {
    expect(MIG_E2).not.toContain("create or replace function public.schicht_storno_benachrichtigen");
    expect(MIG_E2).not.toContain("trg_70_storno_benachrichtigung");
  });

  it("㉔ die alten Server-Glocken werden ZURÜCKGEZOGEN, nicht gelöscht, und nur sie", () => {
    expect(MIG_E2).toContain("set zurueckgezogen_am = now()");
    expect(MIG_E2).not.toMatch(/delete\s+from\s+public\.notifications/i);
    expect(MIG_E2).toContain("where typ in ('schicht_zuweisung', 'schicht_geaendert', 'zuweisung_status')");
    expect(MIG_E2).toContain("and ref_tabelle = 'zuweisungen'");
    expect(MIG_E2).toContain("and absender_id is null");       // eine Glocke der App bleibt
    expect(MIG_E2).toContain("and zurueckgezogen_am is null");  // wiederholbar
  });

  it("㉕ und die App schickt sie weiter — „l'app seule\" heißt nicht „niemand\"", () => {
    const z = zuweisungStatusNotif({ name: "Peter", maId: "m01", status: "bestaetigt",
      baustelle: "B01", tag: "23.11-29.11.26", schichtKey: "b2:t3:p0" });
    expect(z).toMatchObject({ an: "dispo:einsatzleiter", typ: "zuweisung_status" });
    expect(z.titel).toContain("Peter");
  });
});

// ============================================================
//  E3 — « Archiver les infos après 30 jours, faire remonter les alertes
//         critiques après 7 jours »
// ============================================================
describe("E3 das Alter einer Glocke", () => {
  it("㉖ die beiden Schwellen stehen einmal, mit den Zahlen des Entscheids", () => {
    expect(ALT.INFO_ARCHIV_TAGE).toBe(30);
    expect(ALT.KRITISCH_HOCH_TAGE).toBe(7);
    // keine dritte Tages-Schwelle, die daneben rechnet
    const zahlen = [...ALT_QUELLE.matchAll(/_TAGE = (\d+)/g)].map((m) => m[1]);
    expect(zahlen.sort()).toEqual(["30", "7"]);
  });

  it("㉗ ohne lesbares Datum wird NICHT geurteilt", () => {
    expect(ALT.glockeAlterTage(mk({ created_at: null }))).toBe(null);
    expect(ALT.glockeAlterTage(mk({ created_at: "kein Datum" }))).toBe(null);
    expect(ALT.istArchivreif(mk({ created_at: null }))).toBe(false);
    expect(ALT.istHochzuholen(mk({ prioritaet: "kritisch", created_at: null }))).toBe(false);
  });

  it("㉘ ① nur Infos wandern ins Archiv, und erst nach dreißig Tagen", () => {
    expect(ALT.istArchivreif(mk({ prioritaet: "info", created_at: tag(31), gelesen_am: tag(30) }))).toBe(true);
    expect(ALT.istArchivreif(mk({ prioritaet: "info", created_at: tag(29), gelesen_am: tag(28) }))).toBe(false);
    // AUDIT-2 N1 : une Info NON LUE reste visible (le badge la compte)
    expect(ALT.istArchivreif(mk({ prioritaet: "info", created_at: tag(31) }))).toBe(false);
    expect(ALT.istArchivreif(mk({ prioritaet: "wichtig", created_at: tag(90) }))).toBe(false);
    expect(ALT.istArchivreif(mk({ prioritaet: "kritisch", created_at: tag(90) }))).toBe(false);
  });

  it("㉙ ② nur offene kritische Glocken kommen hoch, und erst nach sieben Tagen", () => {
    const krit = (over) => mk({ prioritaet: "kritisch", ...over });
    expect(ALT.istHochzuholen(krit({ created_at: tag(8) }))).toBe(true);
    expect(ALT.istHochzuholen(krit({ created_at: tag(6) }))).toBe(false);
    expect(ALT.istHochzuholen(krit({ created_at: tag(30), bestaetigt_am: tag(1) }))).toBe(false);
    expect(ALT.istHochzuholen(mk({ prioritaet: "wichtig", created_at: tag(90) }))).toBe(false);
    // `hoch` wird wie `wichtig` gelesen (n°344) und kommt also nicht hoch
    expect(ALT.istHochzuholen(mk({ prioritaet: "hoch", created_at: tag(90) }))).toBe(false);
  });

  it("㉚ der Hinweis am Eintrag sagt auf Deutsch, wie lange sie wartet", () => {
    const h = ALT.hochHinweis(mk({ prioritaet: "kritisch", created_at: tag(9) }));
    expect(h).toContain("Seit 9 Tagen");
    expect(h).toContain("bitte bestätigen");
    expect(ALT.hochHinweis(mk({ created_at: null }))).toBe(null);
  });

  it("㉛ das Archiv ist ein dritter Abschnitt — und nichts geht dabei verloren", () => {
    const liste = [
      mk({ id: "altinfo", prioritaet: "info", created_at: tag(40), gelesen_am: tag(39) }),
      mk({ id: "neueinfo", prioritaet: "info", created_at: tag(2) }),
      mk({ id: "altkrit", prioritaet: "kritisch", created_at: tag(20) }),
      mk({ id: "neukrit", prioritaet: "kritisch", created_at: tag(1), deadline: tag(-1) }),
      mk({ id: "wichtig", prioritaet: "wichtig", created_at: tag(3) }),
    ];
    const { zuErledigen, infos, archiv } = ALT.gruppiereMitArchiv(liste);
    expect(archiv.map((n) => n.id)).toEqual(["altinfo"]);
    expect(infos.map((n) => n.id)).toEqual(["neueinfo"]);
    // ② die hochgeholte steht ganz oben, VOR der Frist der jüngeren
    expect(zuErledigen[0].id).toBe("altkrit");
    expect(zuErledigen.map((n) => n.id)).toEqual(["altkrit", "neukrit", "wichtig"]);
    expect(zuErledigen.length + infos.length + archiv.length).toBe(liste.length);
  });

  it("㉜ ohne hochgeholte Glocke bleibt die Reihenfolge von `vergleicheZuErledigen` wörtlich dieselbe", () => {
    const liste = [
      mk({ id: "a", prioritaet: "kritisch", created_at: tag(1) }),
      mk({ id: "b", prioritaet: "wichtig", created_at: tag(2), deadline: tag(-2) }),
      mk({ id: "c", prioritaet: "info", created_at: tag(1) }),
    ];
    expect(ALT.gruppiereMitArchiv(liste).zuErledigen.map((n) => n.id))
      .toEqual(gruppiere(liste).zuErledigen.map((n) => n.id));
    expect([...liste].sort(vergleicheZuErledigen).length).toBe(3);
  });

  it("㉝ der Speicher-Eintrag wird NICHT angefasst — kein Feld, keine Kopie", () => {
    const alt = mk({ id: "altinfo", prioritaet: "info", created_at: tag(40), gelesen_am: tag(39) });
    const frisch = mk({ id: "neu", prioritaet: "info", created_at: tag(1) });
    const { infos, archiv } = ALT.gruppiereMitArchiv([alt, frisch]);
    expect(archiv[0]).toBe(alt);                 // dasselbe Objekt, keine Kopie
    expect(infos[0]).toBe(frisch);
    expect(Object.keys(alt)).not.toContain("archiviert");
    expect(Object.keys(alt)).not.toContain("hochgeholt");
    // und keine Marken-Tür, die niemand drückt
    expect(ALT_QUELLE).not.toMatch(/export function glockenAlter/);
    expect(ALT_QUELLE).toContain("eine Tür, die niemand");
  });

  it("㉞ und die Glocke zeigt es: dritter Abschnitt „Archiv\", der Hinweis am Eintrag", () => {
    expect(ZENTRUM).toContain('from "../alter.js"');
    expect(ZENTRUM).toContain("gruppiereMitArchiv(gefiltert, now)");
    expect(ZENTRUM).toContain('tt("Archiv")');
    expect(ZENTRUM).toContain('data-testid="glocke.archiv"');
    expect(ZENTRUM).toContain("istHochzuholen(n, now)");
    expect(ZENTRUM).toContain('data-testid="glocke.hochgeholt"');
    // der Abschnitt erscheint nur, wenn er etwas zu zeigen hat
    expect(ZENTRUM).toContain("{archiv.length > 0 && (");
    // Auflage 1 (#36 6536585793, Befund B1): der Knopf muss AUFMACHEN und die
    // Liste muss am Schalter hängen. Ohne diese zwei Zeilen überlebten M3
    // (Knopf ohne `onClick`) und M4 (`{false && archiv.map(…)}`) — das Archiv
    // wäre dauerhaft unerreichbar, und keine Bank sagte etwas.
    expect(ZENTRUM).toContain("onClick={() => setArchivOffen");
    expect(ZENTRUM).toContain("{archivOffen && archiv.map(");
  });
});
