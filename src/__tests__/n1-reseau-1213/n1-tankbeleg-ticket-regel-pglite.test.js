// ============================================================
//  N1 (13.12.2026, lot réseau) — LA RÈGLE « TICKET » DU GARDE trg_11_tankbeleg_doppel « QUI NE SE DÉCLENCHE JAMAIS ».
//  Constat du premier passage : un ticket { ticketNr, station } envoyé deux fois ne refusait pas. Cause trouvée :
//  tankbeleg_doppel_gelesen(t, feld) (20261027120000) vaut NULL — pas « vrai » — quand le ticket n'a PAS de clé
//  « unsicher » (jsonb_typeof(NULL) = 'array' → NULL, et « not (NULL and …) » → NULL). Le miroir client
//  (doppelbeleg.js gelesen) compte, lui, un champ lu sans « unsicher ».
//  Verdict : PAS un défaut réel aujourd'hui — chaque ticket de l'app naît dans ocrFelderAusText (kraftstoff/logic.js,
//  depuis le Bloc 16, août, avant le garde d'octobre), qui pose TOUJOURS « unsicher » (tableau, vide si tout est lu) ;
//  aucun autre écrivain de ocrTickets dans src/. Le premier passage testait des tickets sans « unsicher » : c'est le
//  banc qui était faux. Aucune migration. Ce banc épingle les deux faits :
//  ① un ticket de l'OCR (unsicher: []) déjà envoyé par un collègue : la règle « ticket » refuse (écriture réelle 23514,
//     et le pré-contrôle 20261213600200 rend rang « ticket ») ; « einkauf » (même date, station, montant, litres) aussi ;
//  ② un champ marqué « unsicher » ne compte pas (voulu, des deux côtés) ;
//  ③ la divergence latente, épinglée : sans clé « unsicher », serveur NULL / client vrai — si un écrivain sans
//     « unsicher » apparaît un jour, ④ rougit et dit où corriger (tankbeleg_doppel_gelesen) ;
//  ④ ocrFelderAusText pose toujours « unsicher » (tableau), sur un ticket lisible comme sur un texte vide.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { gelesen } from "../../modules/kraftstoff/doppelbeleg.js";
import { ocrFelderAusText } from "../../modules/kraftstoff/logic.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message, detail: e.detail }; }
}
const OCR = { ticketNr: "4711", station: "Tankstelle Nord", datum: "2026-12-07", betrag: 61.2, menge: 34.5, unsicher: [] };
const F = {
  anfragen: [{ id: "an-b", maId: "bernd-b", name: "Bernd Baum", status: "beleg_erhalten" }, { id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "ausgezahlt" }],
  transaktionen: [{ id: "tx-b", anfrageId: "an-b", maId: "bernd-b", betrag: 60 }, { id: "tx-a", anfrageId: "an-a", maId: "anna-a", betrag: 60 }],
  belege: [{ id: "be-b", transaktionId: "tx-b", dateiId: "d-b", dateien: ["d-b"], dateienSha256: [], belegBetrag: 61.2, ocrTickets: [OCR], status: "eingereicht" }],
  bewegungen: [], konten: {}, chats: [],
};
const pruefe = (beleg) => als("ma", "select public.kraftstoff_beleg_doppel_vorpruefen($1::jsonb) r", [J(beleg)]);
const neuerBeleg = (tickets) => ({ transaktionId: "tx-a", dateiId: "d-a", dateien: ["d-a"], dateienSha256: [], belegBetrag: 61.2, ocrTickets: tickets });

beforeAll(async () => {
  db = await weltAufbauen({});
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ eigen_eintrag: "ein" })]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [J({ firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [J(F)]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("N1 · la règle « ticket » du garde des doublons de Tankbeleg", () => {
  it("① ticket de l'OCR (unsicher: []) déjà envoyé : « ticket » refuse (écriture réelle et pré-contrôle) ; « einkauf » aussi", async () => {
    expect(await pruefe(neuerBeleg([{ ...OCR }]))).toEqual({ doppelt: true, rang: "ticket", gegen: ["be-b"] });
    const teil = await als("ma", "select public.app_state_eigen_lesen('state:fuelreq') r");
    const S = JSON.parse(teil.value);
    const neu = { ...S, belege: [...S.belege, { id: "be-a", ...neuerBeleg([{ ...OCR }]), status: "eingereicht" }] };
    const r = await als("ma", "select public.app_state_eigen_schreiben_eintrag('state:fuelreq', $1, $2::bigint, $3) r", [J(neu), Number(teil.version), teil.value]);
    expect(r && r.code, J(r)).toBe("23514");
    expect(r.detail).toMatch(/be-a → be-b \(ticket\)/);
    expect(await pruefe(neuerBeleg([{ ...OCR, ticketNr: "9999" }]))).toEqual({ doppelt: true, rang: "einkauf", gegen: ["be-b"] });
    expect(await pruefe(neuerBeleg([{ ...OCR, ticketNr: "9999", menge: 20 }]))).toEqual({ doppelt: false });
  });

  it("② un champ marqué « unsicher » ne compte pas — des deux côtés", async () => {
    const t = { ...OCR, unsicher: ["ticketNr"] };
    expect(gelesen(t, "ticketNr")).toBe(false);
    expect((await q("select public.tankbeleg_doppel_gelesen($1::jsonb, 'ticketNr') r", [J(t)]))[0].r).toBe(false);
    expect(await pruefe(neuerBeleg([{ ...OCR, unsicher: ["ticketNr", "menge"], menge: 20 }]))).toEqual({ doppelt: false });
  });

  it("③ la divergence latente, épinglée : sans clé « unsicher », serveur NULL / client vrai", async () => {
    const ohne = { ticketNr: "4711", station: "Tankstelle Nord" };
    expect(gelesen(ohne, "ticketNr")).toBe(true);
    expect((await q("select public.tankbeleg_doppel_gelesen($1::jsonb, 'ticketNr') r", [J(ohne)]))[0].r).toBeNull();
    expect((await q("select public.tankbeleg_doppel_gelesen($1::jsonb, 'ticketNr') r", [J({ ...ohne, unsicher: [] })]))[0].r).toBe(true);
  });

  it("④ chaque ticket de l'app naît avec « unsicher » (ocrFelderAusText) ; aucun autre écrivain de ocrTickets", () => {
    const lesbar = ocrFelderAusText("ARAL Tankstelle Nord\nBeleg-Nr. 4711\n07.12.2026 08:14\nDiesel 34,50 l\nSumme EUR 61,20");
    expect(Array.isArray(lesbar.unsicher)).toBe(true);
    expect(Array.isArray(ocrFelderAusText("").unsicher)).toBe(true);
    expect(Array.isArray(ocrFelderAusText(null).unsicher)).toBe(true);
    const ocr = fs.readFileSync("src/modules/kraftstoff/ocr.js", "utf8");
    expect(ocr).toMatch(/tickets\.push\(\{ datei: f\.name, seite: istPdf \? i \+ 1 : null, \.\.\.felder \}\)/);
  });
});
