// ============================================================
//  P101 (train 42, reste client) · M6.a2-droits, 14.11.2026 —
//  UN 42501 DE DÉBIT N'EST PAS UN « PAS LE DROIT ».
//
//  La migration 20261113433740 (A21) pose trg_15_a21_teamchat_garde : sous
//  read_from["chat:teamchat_id_drossel"] = "an", plus de N envois du chat
//  d'équipe en 60 s → raise 'Team-Chat : zu viele Nachrichten in einer
//  Minute (höchstens %)' avec errcode 42501. fehlerKlartext traduisait TOUT
//  42501 par la phrase de droit : le Mitarbeiter freiné lisait « Dafür fehlt
//  deinem Profil das nötige Recht », et irait demander un droit qu'il a.
//
//  Sous la MÊME clé que le serveur (AUS = le texte d'aujourd'hui, mot pour
//  mot) : le 42501 de débit, reconnu à son message exact, dit le débit. Tout
//  autre 42501 (l'id d'un autre, un vrai refus) garde la phrase de droit.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { sendeFehlerText } from "../../modules/chat/sendeFehler.js";
import { TEAMCHAT_ID_SCHALTER } from "../../modules/chat/gruppen.js";

const MIG = readFileSync(new URL("../../../supabase/migrations/20261113433740_a21_teamchat_id_und_drossel.sql", import.meta.url), "utf8");
// Le texte du raise, pris DANS la migration (pas recopié) : « % » = N.
const RAISE_DROSSEL = (MIG.match(/raise exception '(Team-Chat : zu viele[^']*)'/) || [])[1];
const RAISE_ID = (MIG.match(/raise exception '(Team-Chat : die Nachrichten-Id[^']*)'/) || [])[1];
const drossel = (n) => ({ code: "42501", message: RAISE_DROSSEL.replace("%", String(n)) });
const AN = () => schalterLeserSetzen(() => ({ [TEAMCHAT_ID_SCHALTER]: "an" }));
const RECHT = /fehlt deinem Profil das nötige Recht/;

afterEach(() => schalterLeserSetzen(null));

describe("P101 · le texte et la clé sont ceux du serveur", () => {
  it("① la migration porte les deux raise 42501 que ce banc rejoue", () => {
    expect(RAISE_DROSSEL).toBe("Team-Chat : zu viele Nachrichten in einer Minute (höchstens %)");
    expect(RAISE_ID).toBe("Team-Chat : die Nachrichten-Id muss mit der Konto-Id beginnen");
    expect(MIG).toMatch(/höchstens %\)', v_n using errcode = '42501'/);
  });
  it("② la clé lue est celle de la migration et de gruppen.js", () => {
    expect(TEAMCHAT_ID_SCHALTER).toBe("chat:teamchat_id_drossel");
    expect(MIG).toMatch(/v_rf ->> 'chat:teamchat_id_drossel'/);
    const src = readFileSync(new URL("../../lib/fehlerKlartext.js", import.meta.url), "utf8");
    expect((src.match(/"chat:teamchat_id_drossel"/g) || []).length).toBe(1);
  });
});

describe("P101 · AUS : le texte d'aujourd'hui, mot pour mot", () => {
  it("③ sans carte : le 42501 de débit dit encore le droit (comme hier)", () => {
    expect(fehlerKlartext(drossel(20))).toMatch(RECHT);
  });
  it("④ une autre valeur que « an » (ein, aus, true) : comme hier", () => {
    for (const v of ["ein", "aus", "true", "AN"]) {
      schalterLeserSetzen(() => ({ [TEAMCHAT_ID_SCHALTER]: v }));
      expect(fehlerKlartext(drossel(20))).toMatch(RECHT);
    }
  });
  it("⑤ un lecteur qui jette : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(fehlerKlartext(drossel(20))).toMatch(RECHT);
  });
});

describe("P101 · AN : le débit se dit", () => {
  it("⑥ le 42501 de débit dit le débit, avec N, et ne parle pas de droit", () => {
    AN();
    const t = fehlerKlartext(drossel(20));
    expect(t).not.toMatch(/Recht/);
    expect(t).toMatch(/Zu viele Nachrichten in einer Minute/);
    expect(t).toMatch(/höchstens 20/);
    expect(t).toMatch(/warten/);
    expect(fehlerKlartext(drossel(7))).toMatch(/höchstens 7/);
  });
  it("⑦ aussi sans code (texte seul, préfixe de fonction compris)", () => {
    AN();
    expect(fehlerKlartext(RAISE_DROSSEL.replace("%", "20"))).toMatch(/Zu viele Nachrichten in einer Minute \(höchstens 20\)/);
    expect(fehlerKlartext(new Error("senden: " + RAISE_DROSSEL.replace("%", "20")))).not.toMatch(/Recht/);
  });
  it("⑧ tout AUTRE 42501 garde la phrase de droit (id d'un autre, refus RLS, code seul)", () => {
    AN();
    expect(fehlerKlartext({ code: "42501", message: RAISE_ID })).toMatch(RECHT);
    expect(fehlerKlartext({ code: "42501", message: "new row violates row-level security policy" })).toMatch(RECHT);
    expect(fehlerKlartext({ code: "42501", message: "" })).not.toMatch(/Zu viele/);
    expect(fehlerKlartext({ code: "42501", message: "zu viele Nachrichten" })).toMatch(RECHT);
  });
  it("⑨ le fil du chat (sendeFehlerText) dit « Nicht gesendet — » puis le débit", () => {
    AN();
    expect(sendeFehlerText(drossel(20))).toMatch(/^Nicht gesendet — Zu viele Nachrichten in einer Minute \(höchstens 20\)/);
  });
});
