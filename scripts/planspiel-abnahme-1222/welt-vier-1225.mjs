// FONCTIONS-2 · 25.12.2026 — QUATRE ÉCRANS RESTAIENT VIDES DANS LE MONDE DE BANC : Übergabe-Protokolle, Kfz-Kosten, Rückzahlungen, Lexoffice.
// La semaine inventée de woche.mjs, plus de quoi les remplir, sur deux semaines (celle d'aujourd'hui et celle d'avant) pour voir aussi le choix de la semaine.
// Tout est inventé. Rien ne part : aucune clé Lexoffice, aucun envoi, les lignes « gesendet » sont écrites à la main.
//   import { weltVier } from "./welt-vier-1225.mjs"; const bank = await bankStarten({ karte, dist, welt: weltVier() });
import { HEUTE, NEUE } from "./woche.mjs";
const DATEI = "pa-vier-bild", PIX = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
export const weltVier = () => async (db) => {
  const inT = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString(); }, tag = (n) => inT(n).slice(0, 10);
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.query("update public.app_config set value = value || '{\"kraftstoff:mehrere_belege_1201\":\"an\"}'::jsonb where key = 'read_from'");   // comme en production : un Beleg en parties ; la carte vient après
  const hol = async (k) => { let v = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]?.value; while (typeof v === "string") v = JSON.parse(v); return v || {}; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  for (const d of [DATEI, 4, 5, 6, 7]) await setz("file:" + (d === DATEI ? d : `${DATEI}-${d}`), { name: "uebung.png", type: "image/png", data: PIX });   // un ticket, un fichier : la base refuse le même deux fois
  // ① ② Fuhrpark
  const f = await hol("state:fuhrpark"), wer = (i) => ({ maId: NEUE[i].id, maName: NEUE[i].name });
  const pv = (id, fz, i, art, km, wann, mehr = {}) => ({ id, fahrzeugId: `pa-fz-${fz}`, kennzeichen: `XX-UE ${99 + fz}`, ...wer(i), art, km, tank: "voll", zustand: "gut", maengel: null, bedingungen: null, bedingungenOk: true, schaedenUebernahme: false, ort: "Betrieb",
    selbstAbholung: false, mitarbeiterIdVorher: null, unterschriftId: DATEI, wer: NEUE[i].name, fotoIds: [], ts: inT(wann), clientRequestId: id, ...mehr });
  await setz("state:fuhrpark", { ...f,
    protokolle: [pv("pa-pv-1", 2, 0, "uebernahme", 41200, -9), pv("pa-pv-2", 2, 0, "rueckgabe", 41950, -2, { tank: "halb", zustand: "Gebrauchsspuren", maengel: "Kratzer an der hinteren linken Tür, etwa zehn Zentimeter, und die Innenleuchte über dem Fahrersitz geht nicht" }),
      pv("pa-pv-3", 2, 1, "uebernahme", 41950, -1, { fotoIds: [DATEI] }), pv("pa-pv-4", 6, 2, "uebernahme", 88010, -3, { selbstAbholung: true }), pv("pa-pv-5", 7, 3, "uebernahme", 12000, -8, { widerrufen: true, widerrufGrund: "Falsches Fahrzeug gewählt (Übung)", widerrufenAm: inT(-8), widerrufenVon: "Fuhrpark (Übung)" })],
    kfzKosten: [["kfz_steuer", 1, "Steuer Übungsjahr", 111.5, -2], ["reparatur", 5, "Reparatur nach der Panne: Lichtmaschine und Keilriemen, Werkstatt Erfunden", 222.25, -1], ["leasing", 6, "Rate Dezember (Übung)", 99, -3], ["versicherung", null, "Flottenvertrag (Übung)", 333, -9], ["sonstiges", 3, "", 12.4, -10]]
      .map(([art, fz, bezeichnung, betrag, wann], j) => ({ id: `pa-kk-${j + 1}`, art, fahrzeugId: fz ? `pa-fz-${fz}` : null, bezeichnung, betrag, datum: tag(wann), createdAt: inT(wann) })) });
  // ③ Rückzahlungen, ④ Belege pour Lexoffice
  const k = await hol("state:fuelreq"), A = k.anfragen.find((x) => x.id === "pa-kf-6");
  const fall = (j, i, wann, betrag, status) => ({ ...A, id: `pa-vf-${j}`, clientRequestId: `pa-vf-${j}`, ...{ maId: NEUE[i].id, name: NEUE[i].name }, status, createdAt: inT(wann), betragFreigegeben: betrag, betragVorschlag: betrag });
  const anf = [[1, 0, -2, 25, "angenommen"], [2, 1, -9, 40, "angenommen"], [3, 2, -8, 30, "angenommen"], [4, 3, -1, 52.4, "abgeschlossen"], [5, 4, -3, 61.1, "abgeschlossen"], [6, 0, -8, 47.9, "abgeschlossen"], [7, 1, -4, 33.3, "abgeschlossen"]];
  const bel = anf.slice(3).map(([j, , wann, betrag]) => { const datei = `${DATEI}-${j}`, kern = { dateien: [datei], betrag, ocrBetrag: betrag, status: "geprueft", createdAt: inT(wann), betragGeprueft: betrag, geprueftAm: inT(wann) };
    return { id: `pa-vb-${j}`, transaktionId: `pa-vt-${j}`, dateiId: datei, belegBetrag: betrag, betragGesendet: betrag, ocrStatus: null, erinnerungsStufe: 0, verbuchtDifferenz: 0, ...kern, teile: [{ id: `pa-vb-${j}-0`, dateienSha256: [], ocrTickets: [], ocrNichtGelesen: [], ...kern }] }; });
  const rz = (j, a, i, betrag, grund, status, wann, mehr = {}) => ({ id: `pa-rz-${j}`, anfrageId: `pa-vf-${a}`, ...wer(i), betrag, grund, status, createdAt: inT(wann), wer: "Kraftstoff (Übung)", ...mehr });
  await setz("state:fuelreq", { ...k, anfragen: [...k.anfragen, ...anf.map((x) => fall(...x))], transaktionen: [...k.transaktionen, ...anf.map(([j, , wann, betrag]) => ({ id: `pa-vt-${j}`, anfrageId: `pa-vf-${j}`, betrag, gesendetAm: inT(wann) }))], belege: [...k.belege, ...bel],
    rueckzahlungen: [rz(1, 1, 0, 25, "Schicht storniert", "offen", -1), rz(2, 2, 1, 40, "Nicht zur Schicht erschienen, das Geld war schon ausgegeben (Übung)", "erledigt", -8, { erledigtArt: "Überweisung (Übung)", erledigtAm: inT(-2), bearbeiter: "Kraftstoff (Übung)" }), rz(3, 3, 2, 30, "Schicht storniert", "offen", -8)] });
  const lex = async (j, status, mehr = {}) => { const [, , wann, betrag] = anf.find((x) => x[0] === j), z = { status, abgleich_am: inT(0), ...mehr }, n = Object.keys(z);
    await db.query(`insert into public.kraftstoff_lexoffice_belege (beleg_id, teil_id, voucher_nummer, betrag_gesendet, betrag_aktuell, beleg_datum, datei_ids, ${n.join(", ")}) values ($1, $2::text, public.kraftstoff_lexoffice_nummer($2::text, 10), $3, $3, $4, $5, ${n.map((_, q) => "$" + (q + 6)).join(", ")}) on conflict do nothing`, [`pa-vb-${j}`, `pa-vb-${j}-0`, betrag, tag(wann), [`${DATEI}-${j}`], ...Object.values(z)]); };
  const fehler = []; for (const x of [[4, "wartet_freigabe"], [5, "gesendet", { lexoffice_voucher_id: "00000000-0000-4000-8000-000000000005", gesendet_am: inT(-2) }], [6, "wartet_freigabe"]]) await lex(...x).catch((e) => fehler.push(`${x[1]}: ${e.message}`));
  const l = (await db.query("select status, count(*)::int n from public.kraftstoff_lexoffice_belege group by 1 order by 1")).rows;
  return `welt-vier: 5 Protokolle, 5 Kfz-Kosten, 3 Rückzahlungen, Lexoffice ${JSON.stringify(l)}${fehler.length ? " FEHLER " + fehler.join(" | ") : ""}`;
};
