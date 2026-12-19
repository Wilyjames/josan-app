// ============================================================
//  K-AUSF-ECHT (compte 3, 19.12.2026) — l'écran d'exécution (V2Ausfuehrung.jsx, concept:v2_ausfuehrung_1218) sur des dossiers
//  RÉELLEMENT stockés : arbre ENTIER des migrations (PGlite, _welt.js), AUCUN serveur simulé. Les appels de l'écran et des
//  gestes de la Vernetzung (jaSagen, neinSagen, rueckgaengigMachen, stufeHandeln, auftraegeLesen) partent vers les VRAIES
//  fonctions SQL (zwilling_entscheidung_*, zwilling_auftrag_*), comme le compte de la Geschäftsführung (chefin) ; le dossier est
//  stocké et décidé par speicher.js (dossierSpeichern, entscheiden), le chemin de l'app.
//   ① Ja → l'ordre v2dossier passe faellig → ausgefuehrt au serveur ; le geste a écrit UNE fois ; l'écran relit « Ausgeführt » ;
//   ② Nein → l'ordre est « abgelehnt » au serveur ; aucune écriture ; l'écran dit « Nicht ausgeführt » et « Neu entscheiden » ;
//   ③ Rückgängig : rien avant la confirmation ; l'écran dit ce qu'il restaure (« Nimmt zurück … · Bleibt … ») ; puis le geste
//      défait son écriture et l'ordre est « rueckgaengig » au serveur ;
//   ④ un seul exécuteur : aucun ordre de plus que les dossiers décidés ; Mitarbeiter : « Entscheidungen nicht gelesen ».
//  Le geste est un geste TÉMOIN (il écrit dans une liste du banc) : la Vernetzung n'en connaît pas d'autre sans module métier.
//  DONNÉES INVENTÉES (comptes de banc). Aucune paie, aucun nom, aucun montant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { weltAufbauen, KONTEN } from "../../../../../__tests__/m2-s-droits/_welt.js";
import { VERNETZUNG_SCHALTER } from "../../../../../lib/vernetzung/stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../../../../../lib/vernetzung/leser.js";
import { gesteRegistrieren, gesteVon, _bancGestenLeeren } from "../../../../../lib/vernetzung/gesten.js";
import { stufeHandeln, jaSagen, neinSagen, rueckgaengigMachen } from "../../../../../lib/vernetzung/ausfuehren.js";
import { SPEICHER_SCHALTER, dossierSpeichern, entscheiden } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_SCHALTER } from "../schalter.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";

const J = (x) => JSON.stringify(x);
const KARTE = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
const ABLAUF = "D9.kausf.zeuge";
const GESTE = "kausf.erinnern";
let db;
let geschrieben = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
  on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert]);

/** Un appel au serveur comme le client de l'app (supabase.rpc) : les arguments par leur nom, le compte connecté par ses claims.
 *  Erreur → { fehler, code } (même forme que echtesRpc de l'écran et rpc de la Vernetzung). */
const rpcAls = (konto) => async (name, args = {}) => {
  if (!/^[a-z_]+$/.test(name)) throw new Error(`nom refusé : ${name}`);
  const keys = Object.keys(args).filter((k) => args[k] !== undefined);
  const sql = `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`;
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, keys.map((k) => args[k])))[0].r;
    await db.exec("commit");
    return r == null ? { fehler: true, code: "" } : r;
  } catch (e) { await db.exec("rollback"); return { fehler: true, code: String(e.code || "") }; }
};
const RPC = rpcAls("chefin");
/** Les portes de la Vernetzung (src/lib/vernetzung/ausfuehren.js AUFTRAG_PORTEN), branchées sur la vraie base. */
const PORTEN = Object.freeze({
  anlegen: (a) => RPC("zwilling_auftrag_anlegen", a), lesen: (a = {}) => RPC("zwilling_auftraege_lesen", a),
  ja: (a) => RPC("zwilling_auftrag_ja", a), nein: (a) => RPC("zwilling_auftrag_nein", a),
  erledigt: (a) => RPC("zwilling_auftrag_erledigt", a), rueckgaengig: (a) => RPC("zwilling_auftrag_rueckgaengig", a),
});
/** Les services de l'écran : forme de ECHTE_DIENSTE (V2Ausfuehrung.jsx), sur la vraie base. */
const dienste = (rpc = RPC) => ({ rpc, gesteVon, ja: (a) => jaSagen(a, {}, PORTEN), nein: (a) => neinSagen(a, "", PORTEN),
  rueckgaengig: (a) => rueckgaengigMachen(a, {}, PORTEN),
  auftragLesen: async (id) => { const l = await PORTEN.lesen({ p_status: ["ausgefuehrt"] }); return Array.isArray(l) ? l.find((x) => x && x.id === id) || null : null; } });

const handeln = (x) => stufeHandeln(x, { ablauf: { [ABLAUF]: 3 } }, PORTEN);
async function dossierDecide(id, objekt) {
  // la forme d'un dossier pur (entscheidung.js) : mandat, variantes, état de départ ; le geste de chaque variante à part (zumSpeichern)
  const d = { id, mandat: { objekt }, ausgang: { stichtag: 29000000, quellen: { wochenplan: "gelesen", fuhrpark: "nicht gelesen" }, fehlendeLesung: ["fuhrpark"] },
    varianten: [{ id: "var-erinnern", name: "Erinnern" }, { id: "var-abwarten", name: "Abwarten" }] };
  const s = await dossierSpeichern(d, { rpc: RPC, karte: KARTE, gesten: { "var-erinnern": { geste: GESTE, ablauf: ABLAUF } } });
  expect(s, `speichern ${id}`).toMatchObject({ lief: true });
  const e = await entscheiden(s.dossier, "var-erinnern", { handeln, rpc: RPC, karte: KARTE });
  expect(e, `entscheiden ${id}`).toMatchObject({ lief: true, wirkung: "wartet_ja" });
  return e.auftrag;
}
const auftragStatus = async (id) => (await q("select status from public.zwilling_auftraege where id = $1", [id]))[0].status;
/** La ligne d'un dossier (data-dossier) et un bouton DANS cette ligne. */
const zeileVon = (r, id) => r.finde((k) => k.tag === "li" && k.props["data-dossier"] === id)[0] || null;
const zeilenText = (r, id) => { const z = zeileVon(r, id); return z ? r.text(z) : ""; };
function knopf(r, id, label) {
  const z = zeileVon(r, id); if (!z) return null;
  const s = [...z.kinder];
  while (s.length) { const n = s.shift(); if (n && n.tag === "button" && r.text(n) === label) return n; if (n && n.kinder) s.push(...n.kinder); }
  return null;
}
/** Attendre que l'écran ait relu (la vraie base répond plus lentement qu'un serveur simulé). */
async function bis(el, f, n = 60) { let r = zeichnen(el); for (let i = 0; i < n && !f(r); i++) { await ruhe(); r = zeichnen(el); } return r; }

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [k, v] of [["zwilling:regler_1213", "an"], ["concept:vernetzung_1217", "an"], ["vernetzung:ausfuehrer_1217", "an"], [SPEICHER_SCHALTER, "an"], [AUSFUEHRUNG_SCHALTER, "an"]]) await schalter(k, v);
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', $1, 'alle', 3) on conflict do nothing", [ABLAUF]);
  _bancGestenLeeren();
  gesteRegistrieren({ id: GESTE, ablauf: ABLAUF, text: "Erinnerung senden", entwurf: () => ({ tage: 3 }),
    ausfuehren: async (x) => { geschrieben.push(x.tage); return { gesendet: 1 }; }, rueckgaengig: async () => { geschrieben.pop(); } });
  vernetzungLeserKarteSetzen((k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k));
}, 1_800_000);
afterEach(() => abbauen());
afterAll(async () => { vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); if (db) await db.close(); });

describe("K-AUSF-ECHT · l'écran d'exécution sur des dossiers réellement stockés", () => {
  let aJa; let aNein;
  it("① deux dossiers stockés et décidés par speicher.js : ordres v2dossier « wartet_ja » au serveur ; l'écran les lit", async () => {
    aJa = await dossierDecide("ent-00000000000000a1", "Baustelle A");
    aNein = await dossierDecide("ent-00000000000000a2", "Baustelle B");
    expect(aJa.schluessel).toBe("v2dossier:ent-00000000000000a1:var-erinnern");
    expect(await auftragStatus(aJa.id)).toBe("wartet_ja");
    expect(await auftragStatus(aNein.id)).toBe("wartet_ja");
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: KARTE, adresse: "" });
    const r = await bis(el, (x) => x.allesText().includes("Baustelle B"));
    const t = r.allesText();
    for (const s of ["Ausführung der Entscheidungen", "Baustelle A", "Baustelle B", "Gewählt: Erinnern", "nicht gelesen: fuhrpark"]) expect(t).toContain(s);
    expect(r.finde((k) => k.tag === "button" && r.text(k) === "Ja, ausführen").length).toBe(2);
    expect(r.finde((k) => k.tag === "button" && r.text(k) === "Nein").length).toBe(2);
  });
  it("② Ja (Baustelle A) → ausgefuehrt au serveur, une écriture ; Nein (Baustelle B) → abgelehnt au serveur, aucune écriture", async () => {
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: KARTE, adresse: "" });
    let r = await bis(el, (x) => x.allesText().includes("Baustelle B"));
    await knopf(r, "ent-00000000000000a1", "Ja, ausführen").props.onClick();
    r = await bis(el, (x) => x.allesText().includes("Ausgeführt."));
    expect(await auftragStatus(aJa.id)).toBe("ausgefuehrt");
    expect(await auftragStatus(aNein.id)).toBe("wartet_ja");   // l'autre dossier n'a pas bougé
    expect(geschrieben).toEqual([3]);
    expect(zeilenText(r, "ent-00000000000000a1")).toContain("Ausgeführt am");
    await knopf(r, "ent-00000000000000a2", "Nein").props.onClick();
    r = await bis(el, (x) => x.allesText().includes("Abgelehnt."));
    expect(await auftragStatus(aNein.id)).toBe("abgelehnt");
    expect(geschrieben).toEqual([3]);   // Nein : aucune écriture métier
    expect(zeilenText(r, "ent-00000000000000a2")).toContain("Nicht ausgeführt");
    expect(zeilenText(r, "ent-00000000000000a2")).toContain("Neu entscheiden");
  });
  it("③ Rückgängig : rien avant la confirmation, dit ce qu'il restaure ; puis le geste défait et l'ordre est rueckgaengig au serveur", async () => {
    const aus = aJa;
    const el = createElement(V2Ausfuehrung, { dienste: dienste(), karte: KARTE, adresse: "" });
    let r = await bis(el, (x) => !!knopf(x, "ent-00000000000000a1", "Rückgängig …"));
    expect(knopf(r, "ent-00000000000000a2", "Rückgängig …")).toBe(null);   // un ordre refusé ne se défait pas
    await knopf(r, "ent-00000000000000a1", "Rückgängig …").props.onClick();
    r = await bis(el, (x) => x.allesText().includes("Nimmt zurück"));
    expect(geschrieben).toEqual([3]);   // rien avant la confirmation
    expect(await auftragStatus(aus.id)).toBe("ausgefuehrt");
    expect(r.allesText()).toContain("Nimmt zurück: Erinnerung senden · Bleibt: nicht gelesen");
    await knopf(r, "ent-00000000000000a1", "Ja, zurücknehmen").props.onClick();
    r = await bis(el, (x) => x.allesText().includes("Rückgängig gemacht"));
    expect(geschrieben).toEqual([]);
    expect(await auftragStatus(aus.id)).toBe("rueckgaengig");
    expect(r.allesText()).toContain("Rückgängig gemacht");
  });
  it("④ un seul exécuteur : autant d'ordres v2dossier que de dossiers décidés ; Mitarbeiter : « Entscheidungen nicht gelesen »", async () => {
    expect((await q("select count(*)::int n from public.zwilling_auftraege where schluessel like 'v2dossier:%'"))[0].n).toBe(2);
    const el = createElement(V2Ausfuehrung, { dienste: dienste(rpcAls("ma")), karte: KARTE, adresse: "" });
    const r = await bis(el, (x) => !x.allesText().includes("Wird geladen"));
    expect(r.allesText()).toContain("Entscheidungen nicht gelesen");
    expect(r.allesText()).not.toMatch(/Baustelle A|Baustelle B/);
  });
});
