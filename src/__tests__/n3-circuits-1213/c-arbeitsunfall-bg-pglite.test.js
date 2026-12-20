// ============================================================
//  Z1 · LOT N3 (13.12.2026) — CIRCUIT (c) : Arbeitsunfall → Verbandbuch → déclaration BG (§ 193 SGB VII, 3 jours).
//  Logique de l'app (cloches de la déclaration, état du Verbandbuch, règle de file) + serveur PGlite (20261213200200).
//  DONNÉES INVENTÉES. Correction prouvée : HAUT 9 (business:bg_unfallanzeige_frist_1213), sans aucun détail médical.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import * as F from "../../data/backendFlag.js";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { unfallGlocken, unfallStand } from "../../modules/arbeitsunfall/logic.js";
import { bgFristListe } from "../../modules/arbeitsunfall/bgFrist1213.js";
import { entscheidungenFuer, zaehlerFuerMenue, regelVon } from "../../lib/entscheidungen.js";
import { istOffen } from "../../modules/notifications/logic.js";

afterEach(() => F._readFromFuerBank({}));
const MED = /hergang|körperteil|koerperteil|arbeitsunf(ä|ae)hig|knie|hand|verletz|bruch|diagnos/i;
const U = (id, o = {}) => ({ id, profil: KONTEN.ma.sub, ma_id: "anna-a", ma_name: "Test Anna", unfall_am: "2026-12-08T07:40:00Z", baustelle: "Test Gleis 4",
  hergang: "Test Sturz von der Leiter", koerperteil: "Knie links", erste_hilfe: true, arbeitsunfaehig: true, ...o });
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (obj) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(obj)]);
const einfuegen = (u) => q(`insert into public.arbeitsunfaelle (id, profil, ma_id, ma_name, unfall_am, baustelle, hergang, koerperteil, erste_hilfe, arbeitsunfaehig)
  values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`, [u.id, u.profil, u.ma_id, u.ma_name, u.unfall_am, u.baustelle, u.hergang, u.koerperteil, u.erste_hilfe, u.arbeitsunfaehig]);
const ticken = async (jetzt) => (await q("select public.n3_bg_frist_ticken($1::timestamptz) r", [jetzt]))[0].r;
const glocken = () => q("select n.an, n.quelle_id, n.prioritaet::text p, n.titel, n.text, n.ziel, n.zurueckgezogen_am, p.drole from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.typ = 'arbeitsunfall_bg_frist' order by 2, p.drole");
const offen = async () => (await glocken()).filter((x) => !x.zurueckgezogen_am);
const ID1 = "00000000-0000-4000-8000-00000000c001", ID2 = "00000000-0000-4000-8000-00000000c002", ID3 = "00000000-0000-4000-8000-00000000c003";

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await einfuegen(U(ID1));                                         // arbeitsunfähig, sans décision BG
  await einfuegen(U(ID2, { arbeitsunfaehig: false }));             // pas d'AU : pas de BG-Frist
  await einfuegen(U(ID3, { unfall_am: "2026-12-12T10:00:00Z" }));  // plus récent
}, 600000);
afterAll(async () => { await db?.close(); });

describe("(c) ① la déclaration : cloches sans rien de médical, état du Verbandbuch", () => {
  it("Verwaltung (Verbandbuch) et Einsatzleitung (plan), wichtig, comptent ; l'état dit « BG-Unfallanzeige prüfen »", () => {
    const g = unfallGlocken({ id: ID1, ma_name: "Test Anna", baustelle: "Test Gleis 4", unfall_am: "2026-12-08T07:40:00Z" });
    expect(g.map((n) => [n.an, n.prioritaet, n.ziel.view])).toEqual([["dispo:verwaltung", "wichtig", "medizinisch"], ["dispo:einsatzleiter", "wichtig", "plan"]]);
    for (const n of g) { expect(istOffen(n)).toBe(true); expect(MED.test(n.text)).toBe(false); }
    expect(unfallStand(U(ID1)).key).toBe("bg_offen");
    expect(unfallStand({ ...U(ID1), bg_anzeige: "nicht_noetig", bearbeitet_am: "2026-12-09" }).key).toBe("erledigt");
  });
});

describe("(c) ② la règle de file BG-Frist (client) : Verwaltung, compte au menu, sans détail médical", () => {
  const vb = [U(ID1), U(ID2, { arbeitsunfaehig: false }), U(ID3, { unfall_am: "2026-12-12T10:00:00Z" }), U("x-arch", { archiviert_am: "2026-12-09" }), U("x-bg", { bg_anzeige: "erstattet" })];
  it("échéance = jour de l'accident + 3 ; dépassée → « abgelaufen » ; AU absente, archivée ou décidée → rien", () => {
    const l = bgFristListe(vb, "2026-12-13");
    expect(l.map((x) => [x.id, x.frist, x.stand])).toEqual([[`bg:${ID1}`, "2026-12-11", "überfällig"], [`bg:${ID3}`, "2026-12-15", "offen"]]);
    for (const x of l) expect(MED.test(JSON.stringify(x))).toBe(false);
  });
  it("AUS : rien ; AN : la Verwaltung reçoit deux faits, comptés sous « medizinisch » ; un profil sans l'écran : rien", () => {
    const src = bgFristListe(vb, "2026-12-13");
    const welt = { jetzt: "2026-12-13T09:00:00.000Z", bgAnzeigeFrist: src };
    expect(entscheidungenFuer("verwaltung", welt).some((e) => e.regel === "bg_anzeige_frist")).toBe(false);
    F._readFromFuerBank({ "business:bg_unfallanzeige_frist_1213": "an" });
    expect(entscheidungenFuer("verwaltung", welt).filter((e) => e.regel === "bg_anzeige_frist")).toHaveLength(2);
    expect(zaehlerFuerMenue("verwaltung", welt).medizinisch).toBe(2);
    expect(regelVon("bg_anzeige_frist").besitzer).toBe("verwaltung");
    expect(MED.test(regelVon("bg_anzeige_frist").text)).toBe(false);
    expect(entscheidungenFuer("fuhrpark", welt).some((e) => e.regel === "bg_anzeige_frist")).toBe(false);
    expect(entscheidungenFuer("einsatzleiter", welt).some((e) => e.regel === "bg_anzeige_frist")).toBe(false);
  });
});

describe("(c) ③ serveur : la cloche à échéance (n3_bg_frist_ticken)", () => {
  it("AUS : {lauf: aus}, rien écrit", async () => {
    expect(await ticken("2026-12-09T07:00:00Z")).toEqual({ lauf: "aus" });
    expect(await glocken()).toEqual([]);
  });
  it("J+1 : Verwaltung seule, wichtig ; aucun détail médical ; la GF pas encore", async () => {
    await schalter({ "business:bg_unfallanzeige_frist_1213": "an" });
    const r = await ticken("2026-12-09T07:00:00Z");
    expect([r.lauf, r.faelle]).toEqual(["gelaufen", 2]);
    const o = await offen();
    expect(new Set(o.map((x) => x.an))).toEqual(new Set(["dispo:verwaltung"]));
    expect(o.filter((x) => x.quelle_id === `bg-frist:${ID1}:verwaltung`).every((x) => x.p === "wichtig" && x.titel === "BG-Unfallanzeige prüfen (Frist 3 Tage)")).toBe(true);
    expect(o.find((x) => x.quelle_id === `bg-frist:${ID1}:verwaltung`).text).toBe("Arbeitsunfall vom 08.12.2026 · Test Gleis 4 — BG-Unfallanzeige bis 11.12.2026 entscheiden");
    for (const x of o) { expect(MED.test(x.text + x.titel)).toBe(false); expect(x.text).not.toContain("Test Anna"); expect(x.ziel).toEqual({ view: "medizinisch" }); expect(["verwaltung", "master", "chefin"]).toContain(x.drole); }
  });
  it("J+3 : la GF reçoit (kritisch) ; J+4 : Verwaltung « Frist abgelaufen », kritisch", async () => {
    await ticken("2026-12-11T07:00:00Z");
    const o = await offen();
    expect(o.filter((x) => x.quelle_id === `bg-frist:${ID1}:chefin`).map((x) => x.p)).toContain("kritisch");
    expect(o.some((x) => x.quelle_id === `bg-frist:${ID3}:chefin`)).toBe(false);
    await ticken("2026-12-12T07:00:00Z");
    const v = (await offen()).filter((x) => x.quelle_id === `bg-frist:${ID1}:verwaltung`);
    expect(v.every((x) => x.p === "kritisch" && x.titel === "BG-Unfallanzeige: Frist abgelaufen" && x.text.endsWith("Frist am 11.12.2026 abgelaufen"))).toBe(true);
  });
  it("la décision BG posée par la Verwaltung (porte du Verbandbuch) : les cloches de ce cas sont retirées, jamais effacées", async () => {
    await schalter({ "ma:arbeitsunfall": "an", "arbeitsunfall:bearbeitung_1130": "an" });
    const n0 = (await glocken()).length;
    expect(await als(db, "verwaltung", () => code(db.query("select public.verbandbuch_bearbeiten($1::uuid, 'nicht_noetig', null)", [ID1])))).toBe("ok");
    await ticken("2026-12-12T08:00:00Z");
    const z = await glocken();
    expect(z.length).toBe(n0);
    expect(z.filter((x) => x.quelle_id.startsWith(`bg-frist:${ID1}:`)).every((x) => x.zurueckgezogen_am)).toBe(true);
    expect(z.filter((x) => x.quelle_id.startsWith(`bg-frist:${ID3}:`)).some((x) => !x.zurueckgezogen_am)).toBe(true);
  });
  it("droits : personne n'appelle le tick ; l'inverse refuse tant que la clé est AN", async () => {
    for (const k of ["verwaltung", "chefin", "ma"]) expect(await als(db, k, () => code(db.query("select public.n3_bg_frist_ticken(now())")))).toBe("42501");
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200200_n3_bg_frist_inverse.sql"), "utf8");
    expect(await code(db.exec(inv))).toBe("55000");
  });
});
