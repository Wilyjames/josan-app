// S2 · 25.12.2026 — LA SUITE DE welt-auftraege.mjs : ce qui manquait encore pour que les derniers ordres de Wily aillent jusqu'à la base (dossiers, leçons, rapports avec une pièce,
// propositions, tâche dans les messages, fichiers des Leistungsnachweise, contrat et loyer d'une Unterkunft, Auftrag de la Geschäftsführung, compte d'heures en moins…). Tout est inventé.
// `fremdRest` : les fonctions du serveur que le banc n'a pas (E-Mail au Kunde, invitation, suppression d'un compte, traduction). Rien ne sort : chaque appel est seulement noté dans `FREMD`.
import { weltAuftraege } from "./welt-auftraege.mjs"; import { BAUSTELLEN, HEUTE, MONTAG, NEUE } from "./woche.mjs";
import { DOSSIER_STAND, dossierAnlegen } from "../../src/lib/smart/dossierBestand.js"; import { packWeek, unpackWeek } from "../../src/lib/woche.js"; import { lehreId } from "../../src/lib/erfahrung/lehren.js";
const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, inT = (n) => plus(HEUTE, n), vor = (h) => new Date(Date.now() - h * 36e5).toISOString(), p = (name) => NEUE.find((x) => x.name === name);
export const FREMD = []; let DB = null;
/** Eine Seite, eine Zeile : genug, damit die App eine echte PDF-Datei liest. */
async function pdf(text) { const { PDFDocument } = await import("pdf-lib"), d = await PDFDocument.create(), s = d.addPage([300, 200]); s.drawText(text.replace(/[^\x20-\x7e]/g, "-"), { x: 20, y: 100, size: 11 }); return `data:application/pdf;base64,${Buffer.from(await d.save()).toString("base64")}`; }

export const weltRest = () => async (db) => {
  DB = db; const satz = await weltAuftraege()(db), fehler = []; await db.query("select set_config('request.jwt.claims', '', false)");
  const hol = async (k, leer) => { const r = (await db.query("select value from public.app_state where key = $1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : leer; };
  const setz = (k, v) => db.query("insert into public.app_state (key, value, version) values ($1, $2, 900001) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
  const konto = async (drole) => (await db.query("select id, email from public.profiles where drole = $1 order by created_at limit 1", [drole])).rows[0];

  // ---- Dossiers : eins offen, eins mit einer Lösung, die auf die Bestätigung wartet ----
  let D = []; for (const [id, ort, text, loesung] of [["wa-f1", BAUSTELLEN[0].name, "Absperrung fehlt noch (Übung)", false], ["wa-f2", BAUSTELLEN[1].name, "Zufahrt gesperrt (Übung)", true]]) { const r = dossierAnlegen(D, { fakt: { id, regel: "uebung", schwere: "orange", text, besitzer: "einsatzleiter", baustelle: ort, tag: HEUTE }, profil: "einsatzleiter", wer: "Leitung (Übung)", rolle: "einsatzleiter", jetzt: vor(30) }); D = r.liste.map((d) => (d.faktId === id && loesung ? { ...d, faktDa: false, loesung: { art: "fakt_weg", festgestelltAm: vor(5) } } : d)); } await setz("state:dossiers", D); if (!DOSSIER_STAND) fehler.push("Dossiers");

  // ---- Lektionen : eine gilt, eine ist geschlossen ----
  const lehre = (text, kunde, zu) => ({ id: lehreId({ bereich: "material", geltung: { kunde }, text }), text, bereich: "material", geltung: { kunde }, aktion: null, quelle: { verlaufIds: ["wa-v-1"], dokumente: [], faelle: [] }, autor: "Leitung (Übung)", autorRolle: "chefin", am: vor(400), ereignisse: zu ? [{ art: "geschlossen", am: vor(100), wer: "Leitung (Übung)", grund: "erledigt (Übung)" }] : [] });
  await setz("state:lehren", [lehre("Funkgeräte vorher laden", "Kunde Eins", false), lehre("Gerüst früher bestellen", "Kunde Zwei", true)]);

  // ---- Statistik : ein offener Vorschlag, eine Maßnahme in Umsetzung ----
  const v = (id, massnahme, status) => ({ id, baustelle: BAUSTELLEN[0].name, problem: "Zu viele Leerfahrten (Übung)", massnahme, verantwortlich: "Enno Sandmark", bereich: "fahrzeug", kostenAktuell: 20, potenzialKosten: 20, potenzialErloes: 0, frist: inT(20), vertrauen: "mittel", status, erreicht: null, wirkung: null, erstelltAm: vor(200), verlauf: [{ status, ts: vor(200), von: "Leitung (Übung)" }] });
  await setz("state:statistik_entscheidungen", { entscheidungen: [v("wa-se-1", "Bus tauschen", "Vorgeschlagen"), v("wa-se-2", "Absperrung sammeln", "In Umsetzung")] });

  // ---- Berichte und Nachrichten ----
  const leiter = await konto("einsatzleiter"), qm = await konto("qm"), k = await hol("state:koordination", {}); k.berichte = [...(k.berichte || []), ...[["wa-be-1", "chefin", "Wochenbericht Leitung"], ["wa-be-2", "qm", "Rundgang Musterstadt"]].map(([id, abteilung, titel]) => ({ id, titel, text: "Alles im Soll (Übung)", abteilung, typ: "woche", datum: inT(-1), autor: "Leitung (Übung)", status: "neu", createdAt: vor(26), anlagen: [{ id: `${id}-a`, dateiId: `${id}-datei`, dateiName: "foto_uebung.pdf", groesse: 900, typ: "application/pdf", ts: vor(26), von: "Leitung (Übung)" }] }))];
  k.todos = [...(k.todos || []), { id: "tba-uebung-0001", titel: "Belege sortieren", beschreibung: "Übung", besitzerRolle: "einsatzleiter", status: "zugewiesen", zugewiesenVon: "chefin", deadline: inT(3), quelle: "zugewiesen", createdAt: vor(20) }]; await setz("state:koordination", k);
  const m = await hol("state:dispomsgs", []); m.push({ id: "wa-dm-1", from: qm.email, fromId: qm.id, fromName: "QM (Übung)", to: [leiter.email], toIds: [leiter.id], cc: [], art: "aufgabe", titel: "Plan prüfen", text: "Plan prüfen", ts: vor(8), readBy: [qm.email], aufgabe: { id: "wa-dma-1", am: vor(8), status: "offen", titel: "Plan prüfen" } }); await setz("state:dispomsgs", m);
  for (const [id, n] of [["wa-be-1-datei", "foto_uebung.pdf"], ["wa-be-2-datei", "foto_uebung.pdf"]]) await setz(`file:${id}`, { name: n, data: await pdf("Bericht (Uebung)") });

  // ---- Auftrag der Geschäftsführung an die Einsatzleitung ----
  const sql = async (q, a) => { try { await db.query(q, a); } catch (e) { fehler.push(e.message.slice(0, 120)); } };
  await sql("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ('einsatzleitung', 'einsatzleiter') on conflict do nothing"); await sql("insert into public.tagesbericht_personen (profil_id) values ($1) on conflict do nothing", [leiter.id]);
  await sql("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', $2)", [leiter.id, inT(-60)]); await sql("insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist) values ('tba-uebung-0001', 'einsatzleitung', 'einsatzleiter', now() + interval '3 days')");
  // ---- eine Unterweisung, die das QM und die Geschäftsführung verwalten ----
  await sql("with g as (insert into public.team_gruppen (name, typ, erstellt_von) values ('Sicherheit am Gleis (Übung)', 'unterweisung', $1) returning id) insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) select id, $1, true from g", [qm.id]); await sql("insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) select id, $1, true from public.team_gruppen where typ = 'unterweisung'", [(await konto("chefin")).id]);
  // ---- was der Zwilling heute Nacht allein täte ; eine abgelehnte Meldung ; ein Tagesbericht mit einer früheren Angabe ----
  await sql("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis) values ('wa-nacht-1', 'verwaltung.unterlageAnfordern', 'D4.verwaltung.unterlagen', 'verwaltung.unterlageAnfordern', '{\"name\": \"Enno Sandmark\"}'::jsonb, 2, 'einspruch_frist', now() + interval '4 hours')");
  await sql("insert into public.notifications (empfaenger_id, typ, titel, text, an, abgelehnt_am, ablehnung_grund) values ($1, 'aufgabe', 'Plan prüfen (Übung)', 'Bitte den Plan prüfen', 'dispo:einsatzleiter', now() - interval '3 hours', 'keine Zeit')", [leiter.id]);
  await sql("insert into public.tagesbericht_tage (profil_id, datum, status, version, korrekturen) values ($1, $2, 'buero', 2, $3)", [leiter.id, inT(-2), JSON.stringify([{ art: "status", vorher: "krank", am: vor(40) }])]);
  // ---- ein unbekannter Name ab nächster Woche, ein offener Planungsfall ----
  const mo2 = plus(MONTAG, 7), so2 = plus(mo2, 6), t2 = (iso) => iso.slice(8, 10) + "." + iso.slice(5, 7), wk = `plan:week:${t2(mo2)}-${t2(so2)}.${so2.slice(2, 4)}`, R2 = await hol(wk, null), W2 = R2 && unpackWeek(R2); if (W2 && W2.blocks) { const z = structuredClone(W2.blocks[0].pers[0]); z.perDay = z.perDay.map((x, d) => (d === 2 ? { ...x, gemeldet: "Tarek Unbekannt", maId: null, abgerechnet: "", abMaId: null } : { ...x, gemeldet: "", maId: null, abgerechnet: "", abMaId: null })); W2.blocks[0].pers.push(z); await setz(wk, packWeek(W2)); } else fehler.push("Woche " + wk);
  await setz("state:planungsfaelle", [{ id: "wa-pf-1", maId: p("Elif Übungsberg").id, name: "Elif Übungsberg", grund: "Schicht abgelehnt (Übung)", tag: wk.slice(10), status: "offen", createdAt: vor(9) }]);

  // ---- Leistungsnachweise : die Dateien der letzten zwei Wochen, und der Vordruck je Kunde ----
  const ln = await hol("state:ln", {}); for (const e of Object.values(ln)) if (e && e.fileId && e.fileId.slice(6, 16) >= plus(MONTAG, -7)) await setz(`file:${e.fileId}`, { name: e.fname, data: await pdf(e.fname) });
  const s = await hol("app:stammdaten", {}); s.kundenStammdaten = [...(s.kundenStammdaten || []).filter((x) => !/^Kunde (?:Eins|Zwei|Drei)$/.test(x.name)), ...["Kunde Eins", "Kunde Zwei", "Kunde Drei"].map((name) => ({ name, lnwTyp: "FWD" }))]; s.vertragsWochenstunden = { ...(s.vertragsWochenstunden || {}), [p("Alba Testmann").id]: [{ ab: "2026-01-01", stunden: 10 }], [p("Dario Beispiel").id]: [{ ab: "2026-01-01", stunden: 10 }], [p("Cleo Musterfeld").id]: [{ ab: "2026-01-01", stunden: 60 }] }; await setz("app:stammdaten", s);

  // ---- Kraftstoff : bezahlt für eine Schicht, in der die Person nicht steht ----
  const f = await hol("state:fuelreq", {}), a = (f.anfragen || []).find((x) => x.id === "wa-kf-cleo"), tt = (iso) => iso.slice(8, 10) + "." + iso.slice(5, 7), so = plus(MONTAG, 6), tag = `${tt(MONTAG)}-${tt(so)}.${so.slice(2, 4)}`;
  // ein ganz normaler Beleg : lange Strecke, passender Betrag (für « Gib alle unauffälligen Belege frei »)
  const nor = f.anfragen.find((x) => x.id === "wa-kf-alba"), nk = nor && f.transaktionen.find((x) => x.anfrageId === nor.id), nb = nk && f.belege.find((x) => x.transaktionId === nk.id), nl = p("Falk Demowski"); if (nb) { f.anfragen.push({ ...nor, id: "wa-kf-falk", clientRequestId: "wa-kf-falk", maId: nl.id, name: nl.name, maName: nl.name, kmEinfach: 120, kmBerechnet: 240, betragVorschlag: 20, besonderheit: false, besonderheitGrund: "", createdAt: vor(30) }); f.transaktionen.push({ ...nk, id: "wa-kt-falk", anfrageId: "wa-kf-falk", gesendetAm: vor(29) }); f.belege.push({ ...nb, id: "wa-kb-falk", transaktionId: "wa-kt-falk", maId: nl.id, maName: nl.name, belegBetrag: 20, ocrBetrag: 20, createdAt: vor(26) }); await setz("state:fuelreq", f); }
  if (a) { a.schichtId = `${tag}_3_1_0`; await setz("state:fuelreq", f); } else fehler.push("Kraftstoff ohne Anfrage");

  // ---- Unterkunft : ein laufender Vertrag mit einem Schlüssel, eine offene Miete ----
  await setz("state:unterkunft_vertraege", { vertraege: [{ id: "wa-uv-1", unterkunftId: "pa-uk-2", vermieter: "Vermietung (Übung)", von: inT(-90), bis: "", betrag: 240, nebenkosten: 0, status: "Aktiv", schluessel: [{ id: "wa-sl-1", bezeichnung: "Schlüssel 1", inhaberMaId: p("Bruno Probst-Probe").id, inhaber: "Bruno Probst-Probe", am: inT(-5) }], createdAt: vor(2000) }] });
  await setz("state:unterkunft_zahlungen", { zahlungen: [{ id: "wa-uz-1", unterkunftId: "pa-uk-2", vertragId: "wa-uv-1", monat: HEUTE.slice(0, 7), betragSoll: 20, betragIst: null, status: "Offen", faelligAm: inT(-10), createdAt: vor(300) }] });
  const fp = await hol("state:fuhrpark", {}); fp.ereignisse.push({ id: "wa-fpe-9", fahrzeugId: "pa-fz-3", typ: "unfall", datum: inT(-3), beschreibung: "Unfall (Übung): Stoßstange, niemand verletzt", kosten: 0, createdAt: vor(70) }); for (const n of ["Elif Übungsberg", "Nico Versuch"]) fp.fuehrerscheine[p(n).id] = { id: `wa-fs-${p(n).id}`, maId: p(n).id, nummer: "UEB-3001", klassen: "B", gueltigBis: inT(900), geprueftAm: vor(700), createdAt: vor(3000) }; await setz("state:fuhrpark", fp);

  // ---- 25.12, dritte Runde : Namen der Konten (Unterweisung), Versicherung, Angaben zum Datenschutz, der unbekannte Name auch in den Tabellen ----
  const SD = await hol("app:stammdaten", {}), alle = [...(SD.mitarbeiter || [])]; for (const [n, v] of [["Alba Testmann", "geringfuegig_36"], ["Dario Beispiel", "geringfuegig_36"], ["Cleo Musterfeld", "vollzeit_168"]]) { const m = alle.find((x) => x && x.name === n); if (m) m.vertrag = v; } await setz("app:stammdaten", SD); for (const m of alle) if (m && m.id && m.name) await sql("update public.profiles set name = $2 where mitarbeiter_id = $1 and name is null", [m.id, m.name]);
  { const F = await hol("state:fuhrpark", {}); F.versicherungen = [...(F.versicherungen || []), { id: "wa-vs-1", fahrzeugId: "pa-fz-3", versicherer: "Versicherung (Übung)", versicherungsnummer: "UEB-VS-1", von: inT(-200), bis: inT(160), status: "aktiv", createdAt: vor(4000) }]; await setz("state:fuhrpark", F); }
  // ---- ein abgeschlossener Monat (Oktober), ein Scan ohne Baustelle ----
  { const A = await hol("state:monatsabschluss", {}); A["2026-10"] = { monat: "2026-10", status: "geschlossen", geschlossenAm: vor(900), geschlossenVon: "Leitung (Übung)", am: vor(900), von: "Leitung (Übung)" }; await setz("state:monatsabschluss", A); }
  { const { LNW_VORLAGE_ID } = await import("../../src/lib/lnwVordruck.js"), D = await hol("state:dokumente", []); D.push({ id: "wa-scan-1", vorlage: LNW_VORLAGE_ID("FWD"), vorlageVersion: "1", version: 1, zustand: "zurück erhalten", eingang: { dateiId: "wa-scan-1-datei", name: "scan_uebung.pdf", am: vor(20) }, baustelle: null, zeitraum: null, felder: {}, tabellen: {}, erstelltAm: vor(20), erstelltVon: "LN (Übung)" }); await setz("state:dokumente", D); await setz("file:wa-scan-1-datei", { name: "scan_uebung.pdf", data: await pdf("Scan (Uebung)") }); }
  { const V = await hol("state:fahrgemeinschaft_vorschlaege", {}); await setz("state:fahrgemeinschaft_vorschlaege", { ...V, vorschlaege: (V.vorschlaege || []).map((x) => (x.id === "pa-fgv-1" ? { ...x, datum: plus(MONTAG, 8) } : x)) }); }
  await sql("insert into public.tagesbericht_hinweis_angaben (id, verantwortlich, kontakt, auftragsverarbeiter, rechtsgrundlagen, freigabe, freigabe_am, version, fassung) values (1, 'Übung', 'Büro (Übung)', 'keiner (Übung)', 'Übung', 'Leitung (Übung)', $1, 1, 1) on conflict (id) do nothing", [inT(-30)]);
  if (W2 && W2.blocks) { const roh = await hol(wk, null); if (roh) { const m1 = await konto("master"); await sql("delete from public.plan_wochen where tag = $1", [wk.slice(10)]); await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: m1.id, role: "authenticated" })]); await sql("select public.plan_woche_schreiben($1, $2::jsonb, null)", [wk.slice(10), JSON.stringify(roh)]); await db.query("select set_config('request.jwt.claims', '', false)"); } }

  const sp = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]; for (const x of Object.keys((sp && sp.value) || {})) await db.query("select public.kv_spiegel_angleichen($1, true)", [x]).catch((e) => fehler.push(x + ": " + e.message.slice(0, 80)));
  return `${satz} · welt-rest${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`;
};

/** Der Server-Teil, der in der Bank fehlt. @returns Antwort oder null (dann antwortet die Bank wie immer). */
export async function fremdRest({ method, pfad, body }) {
  if (method !== "POST" || !pfad.startsWith("/functions/v1/")) return null; let b; try { b = JSON.parse(body || "{}"); } catch { b = {}; } const gut = (x) => ({ status: 200, body: JSON.stringify(x) }), name = pfad.slice(14);
  if (name === "ln-mail") { const l = FREMD.some((x) => x[0] === "ln-mail" && x[1] === "senden") ? { versand: { am: new Date().toISOString() } } : {}; FREMD.push([name, b.aktion]);
    return b.aktion === "vorschau" ? gut({ ok: true, periode: { zeitraum: "14.12.2026 – 20.12.2026" }, lns: [{ id: "wa-lnm-1", nummer: "F-12", freigegeben: true, ...l }], vorschau: { betreff: "Leistungsnachweise KW 51 (Übung)", empfaenger: { an: ["kunde@example.com"], cc: [], bcc: [] } } }) : gut({ ok: true, gesendet: 1 }); }
  if (name === "admin-accounts" && ["invite", "reinvite", "delete"].includes(b.action)) { FREMD.push([name, b.action]); return gut({ ok: true, id: "00000000-0000-4000-8000-00000000f999" }); }
  if (name === "admin-accounts" && ["setActive", "setDroles"].includes(b.action) && DB) { FREMD.push([name, b.action]); await DB.query("select set_config('request.jwt.claims', '', false)"); await DB.exec("reset role");
    if (b.action === "setActive") await DB.query("update public.profiles set aktiv = $2 where id = $1", [b.userId, b.aktiv]); else await DB.query("update public.profiles set droles = $2, drole = $3 where id = $1", [b.userId, b.droles, b.droles[0] || null]); return gut({ ok: true }); }
  if (name === "assistent-ki" && b.ziel) { FREMD.push([name, "uebersetzen"]); return gut({ text: `[${b.ziel}] ${b.text}` }); }
  return null;
}
