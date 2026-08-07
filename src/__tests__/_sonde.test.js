// ============================================================
//  G12 — NOTIFICATIONS, CHAT, AUFGABEN.
//  Mardi 11.08.2026, Fulda Hbf : une Schicht imminente, 10 tickets
//  manquants, 5 LN, une panne annoncée au chat, trois tâches.
// ============================================================
import { describe, it, expect } from "vitest";
import { bauWoche, radiographie, rechte, MONTAG } from "./_radiographie.js";
import {
  PRIO_RANG, passtZuWho, zielErreichbar, wirdGeliefert, sicheresZiel,
  istOffen, vergleicheZuErledigen, gruppiere, AKTION_KINDS, aktionenFuer,
  filterePeriode, zaehleUngelesen, relZeit, relFrist, hinweiseZuNotifications,
  wendeStatusAn,
} from "../modules/notifications/logic.js";
import {
  schichtKonvId, direktKonvId, schichtTeam, baustelleKonvId, baustelleTeam,
  baueChatNachricht, sortNachrichten, chatBilanz, partnerAus,
} from "../modules/chat/logic.js";
import {
  KOORD_ROLLEN, TODO_STATUS, TODO_QUELLE, TODO_PRIO, statusInfo, quelleInfo,
  prioInfo, todoFehler, istUeberfaellig, todosSortiert, todosFiltern,
  todosNachRolle, todoZusammenfassung, meinArbeitstag,
} from "../modules/koordination/logic.js";
import { setBestaetigungsTor } from "../lib/woche.js";

const P = (x) => JSON.stringify(x);
const JETZT = new Date("2026-08-11T10:00:00");

const N = (o) => ({ id: o.id, typ: o.typ || "info", prioritaet: o.prio || "info",
  an: o.an, titel: o.titel || o.id, text: o.text || "", ziel: o.ziel || null,
  created_at: o.created_at || "2026-08-11T08:00:00Z",
  gelesen_am: o.gelesen || null, bestaetigt_am: o.bestaetigt || null,
  deadline: o.deadline || null });

const LISTE = [
  N({ id: "n1", typ: "schicht_zuweisung", prio: "kritisch", an: "ma:m1",
    titel: "Schicht morgen 07:00", deadline: "2026-08-11T18:00:00Z", ziel: { tab: "schichten" } }),
  N({ id: "n2", typ: "tankbeleg_fehlt", prio: "wichtig", an: "dispo:kraftstoff",
    titel: "10 Tankbelege fehlen", ziel: { view: "fuel" } }),
  N({ id: "n3", typ: "ln_eskalation", prio: "wichtig", an: "dispo:lnb",
    titel: "5 LN offen auf Fulda Hbf", ziel: { view: "ln" } }),
  N({ id: "n4", typ: "kraftstoff_lohnabzug", prio: "wichtig", an: "dispo:lohn",
    titel: "Lohnabzug prüfen", ziel: { view: "lohn" } }),
  N({ id: "n5", typ: "info", prio: "info", an: "dispo",
    titel: "Plan aktualisiert", ziel: { view: "plan" }, gelesen: "2026-08-11T09:00:00Z" }),
  N({ id: "n6", typ: "antrag", prio: "wichtig", an: "dispo",
    titel: "Urlaubsantrag", ziel: { view: "antr" } }),
  N({ id: "n7", typ: "schicht_erinnerung", prio: "kritisch", an: "ma:*",
    titel: "Einsatz in 2 Stunden", deadline: "2026-08-11T09:00:00Z" }),
  N({ id: "n8", typ: "info", prio: "info", an: "ma:m2", titel: "Alte Info",
    created_at: "2026-06-01T08:00:00Z" }),
];

describe("G12", () => {
  it("mesure", async () => {
    const L = [];
    const say = (k, v) => L.push(k + " = " + (typeof v === "string" ? v : P(v)));
    setBestaetigungsTor(null);

    // ---------- 1. À QUI ARRIVE QUOI ----------
    const profile = ["master", "einsatzleiter", "lohn", "lnb", "kraftstoff", "material",
      "fuhrpark", "verwaltung", "teamleiter", "chefin", "statistiker", "projektmanager"];
    for (const drole of profile) {
      const who = { art: "dispo", drole };
      const zu = LISTE.filter((n) => wirdGeliefert(n, who)).map((n) => n.id);
      say("liefert." + drole, zu.length ? zu.join(",") : "nichts");
    }
    for (const ma of [{ art: "ma", id: "m1" }, { art: "ma", id: "m2" }, { art: "ma", id: "m9" }])
      say("liefert.MA_" + ma.id, LISTE.filter((n) => wirdGeliefert(n, ma)).map((n) => n.id).join(",") || "nichts");
    say("passtZuWho.broadcastMA", `ma:* an m9 -> ${passtZuWho(LISTE[6], { art: "ma", id: "m9" })}`);
    say("passtZuWho.gezielt", `ma:m1 an m2 -> ${passtZuWho(LISTE[0], { art: "ma", id: "m2" })}`);

    // ---------- 2. LE CLIC NE DOIT JAMAIS ÊTRE MORT ----------
    for (const drole of ["kraftstoff", "material", "lnb", "statistiker"]) {
      const who = { art: "dispo", drole };
      say("ziel." + drole, LISTE.filter((n) => wirdGeliefert(n, who))
        .map((n) => `${n.id}:${n.ziel ? (n.ziel.view || n.ziel.tab) : "—"}->${(sicheresZiel(n, who) || {}).view || (sicheresZiel(n, who) || {}).tab || "—"}`).join(" · "));
    }
    say("zielErreichbar.verbotene", zielErreichbar({ ziel: { view: "lohn" } }, { art: "dispo", drole: "material" }));
    say("zielErreichbar.MA", zielErreichbar({ ziel: { tab: "schichten" } }, { art: "ma", id: "m1" }));
    say("zielErreichbar.ohneZiel", zielErreichbar({ ziel: null }, { art: "dispo", drole: "material" }));

    // ---------- 3. CE QUI BLOQUE ET CE QUI N'EN A PAS L'AIR ----------
    say("prioRang", P(PRIO_RANG));
    say("istOffen.kritischOhneAccuse", istOffen(LISTE[0]));
    say("istOffen.kritischMitAccuse", istOffen({ ...LISTE[0], bestaetigt_am: "x" }));
    say("istOffen.wichtigUngelesen", istOffen(LISTE[1]));
    say("istOffen.wichtigGelesen", istOffen({ ...LISTE[1], gelesen_am: "x" }));
    say("istOffen.info", istOffen(LISTE[4]));
    const g = gruppiere(LISTE);
    say("gruppiere.zuErledigen", g.zuErledigen.map((n) => `${n.id} (${n.prioritaet}${n.deadline ? " Frist" : ""})`));
    say("gruppiere.infos", g.infos.map((n) => n.id));
    say("badge", zaehleUngelesen(LISTE));
    say("badge.allesGelesen", zaehleUngelesen(LISTE.map((n) => ({ ...n, gelesen_am: "x", bestaetigt_am: "x" }))));

    // ---------- 4. LES ACTIONS PROPOSÉES ----------
    say("aktionKinds", AKTION_KINDS);
    for (const typ of ["schicht_zuweisung", "tankbeleg_fehlt", "ln_eskalation",
      "kraftstoff_lohnabzug", "schicht_erinnerung", "unbekannter_typ"]) {
      const a = aktionenFuer({ typ, ziel: { view: "plan" } }, { art: "ma", id: "m1" });
      say("aktionen." + typ, (a || []).map((x) => `${x.label} [${x.kind}${x.prim ? " prim" : ""}]`).join(" · ") || "keine");
    }

    // ---------- 5. LE TEMPS ----------
    say("relZeit", ["2026-08-11T09:59:30Z", "2026-08-11T07:30:00Z", "2026-08-11T02:00:00Z",
      "2026-08-09T08:00:00Z", "2026-07-12T08:00:00Z"]
      .map((t) => `${t.slice(5, 16)} -> ${relZeit(t, new Date("2026-08-11T10:00:00Z"))}`));
    say("relFrist.zukunft", P(relFrist("2026-08-11T16:00:00Z", new Date("2026-08-11T10:00:00Z"))));
    say("relFrist.gleich", P(relFrist("2026-08-11T10:30:00Z", new Date("2026-08-11T10:00:00Z"))));
    say("relFrist.vorbei", P(relFrist("2026-08-11T09:00:00Z", new Date("2026-08-11T10:00:00Z"))));
    say("relFrist.ohne", relFrist(null));
    say("periode.tag", filterePeriode(LISTE, "tag", JETZT).length);
    say("periode.woche", filterePeriode(LISTE, "woche", JETZT).length);
    say("periode.monat", filterePeriode(LISTE, "monat", JETZT).length);
    say("periode.alle", filterePeriode(LISTE, "alle", JETZT).length);

    // ---------- 6. APRÈS UN RELOAD ----------
    const status = { n1: { g: "2026-08-11T10:05:00Z", b: "2026-08-11T10:06:00Z" },
      n2: { g: "2026-08-11T10:07:00Z" } };
    const nachReload = wendeStatusAn(LISTE, status);
    say("reload.n1", `gelesen ${!!nachReload[0].gelesen_am} · bestaetigt ${!!nachReload[0].bestaetigt_am} · offen ${istOffen(nachReload[0])}`);
    say("reload.n2", `gelesen ${!!nachReload[1].gelesen_am} · offen ${istOffen(nachReload[1])}`);
    say("reload.badge", zaehleUngelesen(nachReload));
    say("reload.keinDoppel", `${LISTE.length} vorher -> ${nachReload.length} nachher`);
    // les Hinweise du plan deviennent des infos EN LECTURE SEULE
    const hin = hinweiseZuNotifications({ "0_0": "Sperrung Gleis 2", "0_1": "", "9_9": "x" },
      [{ monday: MONTAG, blocks: [{ titles: ["Fulda Hbf"] }, { titles: ["Kassel"] }] }]);
    say("hinweise", hin.map((h) => `${h.id} · ${h.prioritaet} · ${h.text} -> ${P(h.ziel)}`));

    // ---------- 7. LE CHAT ----------
    const week = { tag: "KW33", monday: MONTAG, blocks: [{ addr: "x",
      titles: ["Fulda Hbf", "Fulda Hbf", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-16:00", anr: "A-4712" }, { uhrzeit: "07:00-16:00", anr: "A-4712" }, {}, {}, {}, {}, {}],
      pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Anna" }, {}, {}, {}, {}, {}] },
        { perDay: [{ funktion: "100 SI", gemeldet: "Bertan" }, {}, {}, {}, {}, {}, {}] },
        { perDay: [{}, { funktion: "100 SI", gemeldet: "Carlos" }, {}, {}, {}, {}, {}] }],
      mat: [] }] };
    say("konvId.schicht", schichtKonvId("KW33", 0, 0));
    say("konvId.baustelle", baustelleKonvId("KW33", 0));
    const dA = direktKonvId("s_kw33_b0_t0", "Anna", "Bertan"), dB = direktKonvId("s_kw33_b0_t0", "Bertan", "Anna");
    say("konvId.direkt", dA + " == " + dB + " ? " + (dA === dB));
    say("schichtTeam.tag0", schichtTeam(week, 0, 0).map((x) => x.name || x));
    say("schichtTeam.tag1", schichtTeam(week, 0, 1).map((x) => x.name || x));
    say("baustelleTeam", baustelleTeam(week, 0).map((x) => x.name + " (" + x.funktion + ")"));
    let msgN = 6;
    const msgs = [
      baueChatNachricht({ vonId: "m2", vonName: "Bertan", text: "Fahrzeug springt nicht an", ts: "2026-08-11T0" + (msgN++) + ":00:00Z" }),
      baueChatNachricht({ vonId: "m1", vonName: "Anna", text: "Ich melde es der EL", ts: "2026-08-11T0" + (msgN++) + ":00:00Z" }),
      baueChatNachricht({ vonId: "el", vonName: "Einsatzleitung", text: "Ersatzwagen kommt 08:30", ts: "2026-08-11T0" + (msgN++) + ":00:00Z" }),
    ];
    say("chat.nachricht", P(msgs[0]).slice(0, 200));
    say("chat.sortiert", sortNachrichten({ messages: [...msgs].reverse() }).map((m) => m.vonName + " " + m.ts.slice(11, 16)));
    say("chat.bilanz.fuerAnna", P(chatBilanz({ messages: msgs }, "m1")));
    say("chat.bilanz.ohneMich", P(chatBilanz({ messages: msgs })));
    say("chat.partner", P(partnerAus(schichtTeam(week, 0, 0), "Anna")));

    // ---------- 8. LES TÂCHES ----------
    say("koordRollen", KOORD_ROLLEN.map((r) => (typeof r === "string" ? r : r.id || P(r))));
    say("todoStatus", TODO_STATUS);
    say("todoQuelle", TODO_QUELLE);
    say("todoPrio", TODO_PRIO);
    say("statusInfo", TODO_STATUS.map((s) => `${s}: ${(statusInfo(s) || {}).label || "?"}`));
    say("quelleInfo", TODO_QUELLE.map((q) => `${q}: ${(quelleInfo(q) || {}).label || "?"}`));
    say("prioInfo", TODO_PRIO.map((p) => `${p}: ${(prioInfo(p) || {}).label || "?"}`));
    const todos = [
      { id: "t1", titel: "Tankbelege einsammeln", status: "offen", prioritaet: "kritisch",
        deadline: "2026-08-10T12:00:00Z", besitzerRolle: "kraftstoff", quelle: "auto_vorschlag" },
      { id: "t2", titel: "LN Fulda nachfassen", status: "in_arbeit", prioritaet: "wichtig",
        deadline: "2026-08-14T12:00:00Z", besitzerRolle: "lnb", quelle: "zugewiesen" },
      { id: "t3", titel: "Ersatzwagen bestellen", status: "blockiert", prioritaet: "kritisch",
        deadline: "2026-08-11T12:00:00Z", besitzerRolle: "fuhrpark", quelle: "selbst", blockiertGrund: "wartet auf LN" },
      { id: "t4", titel: "Monat abschliessen", status: "erledigt", prioritaet: "info",
        deadline: "2026-08-31T12:00:00Z", besitzerRolle: "lohn", quelle: "selbst" },
      { id: "t5", titel: "Ohne Verantwortlichen", status: "offen", prioritaet: "wichtig",
        deadline: "2026-08-20T12:00:00Z", besitzerRolle: "", quelle: "auto_vorschlag" },
    ];
    say("todoFehler.ohneTitel", todoFehler({ status: "offen" }));
    say("todoFehler.ok", todoFehler(todos[0]));
    say("ueberfaellig", todos.map((t) => `${t.id}: ${istUeberfaellig(t, JETZT)}`));
    say("sortiert", todosSortiert(todos).map((t) => `${t.id} (${t.prioritaet}/${t.status})`));
    say("filtern.offen", todosFiltern(todos, { status: "offen" }).map((t) => t.id));
    say("filtern.rolle", todosFiltern(todos, { rolle: "kraftstoff" }).map((t) => t.id));
    say("filtern.kritisch", todosFiltern(todos, { prioritaet: "kritisch" }).map((t) => t.id));
    say("nachRolle", todosNachRolle(todos).map((g) => g.rolle + ": " + g.liste.length + " (offen " + g.offen + ", ueberfaellig " + g.ueberfaellig + ")"));
    say("zusammenfassung", P(todoZusammenfassung(todos, JETZT)).slice(0, 260));
    say("meinArbeitstag", P(meinArbeitstag(todos, JETZT)).slice(0, 320));
    say("ohneVerantwortlichen", todos.filter((t) => !t.besitzerRolle).map((t) => t.id));
    say("todoFehler.ohneEmpfaenger", todoFehler({ titel: "X" }));
    say("todoFehler.falscheRolle", todoFehler({ titel: "X", besitzerRolle: "nixgibts" }));

    // ---------- 9. L'APP AUTOUR ----------
    const wk = bauWoche({ baustelle: "Kaiserslautern Hbf", tage: [1],
      leute: [{ funktion: "150 SA", gemeldet: "Anna" }, { funktion: "150 SA", gemeldet: "Bertan" },
        { funktion: "100 SI", gemeldet: "Carlos" }] });
    const TS = "2026-08-09T10:00:00.000Z";
    const conf2 = { KW33_Anna: { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: TS } } },
      KW33_Bertan: { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: TS } } },
      KW33_Carlos: { schichten: { "b0:t1:p2": { st: "bestaetigt", ts: TS } } } };
    const r = await radiographie(wk, { conf2 });
    for (const k of ["einsatzplanung", "lohn", "bestaetigung", "durchfuehrung", "ln", "rechnung",
      "projekte", "statistik", "statistikDetail", "material", "materialQr", "fahrgemeinschaft",
      "fuhrpark", "abschluss", "chat", "sync", "ruhig"]) say("app." + k, r[k]);
    for (const k of Object.keys(r.profil)) say("profil." + k, r.profil[k]);
    say("dispo", r.dispo);

    // ---------- 10. LES DROITS ----------
    say("recht.chat", rechte("chat"));
    say("recht.koordination", rechte("koordination"));
    say("recht.aufgaben", rechte("aufgaben"));

    console.log("###G12###\n" + L.join("\n") + "\n###END###");
    expect(LISTE.length).toBe(8);
  });
});
