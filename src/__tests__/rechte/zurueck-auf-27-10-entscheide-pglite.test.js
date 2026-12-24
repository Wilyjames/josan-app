// ============================================================
//  K1-RECHTE-27 · 30.10.2026 — LE RETOUR AU 27.10 SELON LES DÉCISIONS DU QCM
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md sur origin/docs/inhaber-entscheide ;
//  Koordinator #43 6527934779, 6527959803 « retire », Deploy 6527972049).
//
//  PGlite, en processus, aucune base touchée. Le monde : les migrations du
//  Stichtag ; AU Stichtag le Teamleiter porte schreiben.plan (pour K05.22) ;
//  puis le reste jusqu'à la tête (avec 20261031127000) ; puis, par l'ÉCRAN, un
//  menu QM retiré (C1.a) et une case de colonne du plan basculée (C1.f).
//   ① Vorschau : les trois décisions (C1.d.1, C1.d.4, K05.22), les colonnes du
//     plan restent (C1.f), les quatre interrupteurs comptés (C1.b, C1.c, C1.d.2,
//     C1.d.5), l'attente tient ;
//   ② l'attente : 15 retraits de plus à l'écran → Exit 2 « Zahlen weichen ab » ;
//   ③ --ja : exactement les décisions ; les spec sans « ma », state:fuhrpark,
//     l'e-mail et la matrice des Audit-Mappen comme au Stichtag ;
//   ④ C1.c : un menu retiré n'emporte plus le droit de lecture couplé ;
//   ⑤ C1.b : une session MA lit state:material entière (comme le 27.10) ;
//   ⑥ seconde Vorschau : 0 — même avec les propres lignes du lancement ;
//   ⑦ --rollback : de nouveau exactement aujourd'hui (lignes et interrupteurs) ;
//   ⑧ 20261031127000 : chat:konv:* lisible pour le MA sans participation ;
//   K1-RECHTE-27b (K1-PRÜFER-Q #43 6531020556, Befund 2 ; Inhaber : stopper si les chiffres
//   s'écartent, dans les DEUX sens) :
//   ①b MOINS de lignes qu'attendu → Exit 2 « zu wenige », rien écrit (Vorschau et --ja) ;
//   ⑥ sans --nachher, une seconde Vorschau à 0 s'écarte aussi → Exit 2 ;
//   ⑨ après le lancement : une ligne de moins changée qu'annoncé → Exit 2 avec le
//     chemin de retour (--rollback <id>), qui rend exactement aujourd'hui.
//   Rouge sur 26a405648 (seulement « > ») ; vert sur la tête.
//   et (Koordinator, Deploy #43 6529470853) : ce que l'ÉCRAN a posé ou retiré
//   « aujourd'hui » (après behaltenAb) RESTE — groupe à part ; un retrait du QCM
//   sur exactement cette ligne (K05.22) l'emporte et est marqué.
//  Rouge avant (7bbe44c26) : pas d'ENTSCHEIDE/SCHALTER (import rouge) ; les
//  colonnes du plan reviennent ; les interrupteurs n'existent pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lauf, SCHALTER, ENTSCHEIDE, ERWARTET, NACHHER, erwartungLesen, DROITS_FUITES_B1, KV_DROITS, LN_L123, NOTATION_BRETT, DOKU_MINEURS, LOT_L_1111, UK_PROBLEME_1112, P60B_BUERO_1119 } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";
import { LISTE, still, NIE, fehlerVon, welt } from "./_zurueck-welt.js";

const W = welt();
// K1-RECHTE-27b : die Erwartung gilt GENAU ; dieses Fixture hat 1 Zeile ohne Code (Menü QM am Schirm, vor behaltenAb), sonst die Zahlen von ERWARTET
const ERW = erwartungLesen("journalSchirm=1");
const MA = "00000000-0000-4000-8000-0000027c1b01";
const ohneDispo = (v) => { if (!v || !v.spec) return ohneLD1(v); const s = { ...v.spec }; delete s.dispo; return ohneLD1({ ...v, spec: s }); };
// LAUF4 lohn-droits L-D1 (07.11.2026, 20261107152500) : la projection de state:monatsabschluss retire, APRÈS le Stichtag,
// les EUR par personne de LN-ABGLEICH (décision postérieure, comme QCM C3 b). On retire ici EXACTEMENT ces ajouts :
// le reste doit être le Stichtag à l'identique (le Rückweg ne touche pas cette spec).
const LD1_NOTIZ = "W4 27.10.2026 + LAUF4 lohn-droits L-D1 07.11.2026 : ";
const LD1_PFADE = [["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "azkEinbehalten"], ["*", "schnappschuss", "lohn", "jeMitarbeiter", "*", "ausgleich"],
  ["*", "schnappschuss", "bereitsAusgezahlt", "jeMitarbeiter"], ["*", "schnappschuss", "bereitsAusgezahlt", "brutto"]];
function ohneLD1(v) {
  if (!v || typeof v.notiz !== "string" || !v.notiz.startsWith(LD1_NOTIZ) || !v.spec || !Array.isArray(v.spec.ohne)) return v;
  const weg = new Set(LD1_PFADE.map((x) => JSON.stringify(x)));
  return { ...v, notiz: "W4 27.10.2026 : statut du mois pour tous ; le brut par personne pour lohn.betraege_lesen, les totaux pour abschluss.summen_lesen. Ecrite par abschluss.write (qui lit la ligne).",
    spec: { ...v.spec, ohne: v.spec.ohne.map((o) => ({ ...o, pfade: o.pfade.filter((x) => !weg.has(JSON.stringify(x))) })) } };
}
const alsMa = async (sql, p = []) => {
  await W.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA, role: "authenticated" })]);
  try { return (await W.db.query(sql, p)).rows; } finally { await W.db.query("select set_config('request.jwt.claims', '', false)"); }
};

describe("K1-RECHTE-27 · Zugänge wie am 27.10. nach den Entscheiden des Inhabers", () => {
  beforeAll(async () => {
    W.db = await W.bauen(LISTE, { amStichtag: "insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan') on conflict do nothing;" });
    await W.alsSchirm(`
      delete from public.role_permissions where rolle = 'qualitaetsmanagement'
        and permission in (select permission from public.role_permissions where rolle = 'qualitaetsmanagement' and permission like 'ansicht.%' order by permission limit 1);
      update public.plan_spalten_rechte set darf_schreiben = not darf_schreiben
       where (rolle, spalte) = (select rolle, spalte from public.plan_spalten_rechte order by rolle, spalte limit 1);`);
    await W.db.exec(`insert into public.app_state (key, value) values ('state:material', '{"artikel":[{"id":"a1"}],"bewegungen":[]}'),
        ('chat:konv:fremd_k1r27', '{"nachrichten":[{"von":"Bert Beispiel","text":"x"}]}')
      on conflict (key) do update set value = excluded.value;
      insert into auth.users (id, email) values ('${MA}', 'ma@k1r27.test') on conflict do nothing;
      insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ('${MA}', 'ma@k1r27.test', 'mitarbeiter', 'm-27', 'Anna Muster', true)
        on conflict (id) do nothing;`);
    // « heute in der App » (6529470853) : alles ab hier am Schirm bleibt
    W.heuteAb = (await W.q("select clock_timestamp() as t"))[0].t.toISOString();
    await W.alsSchirm(`
      delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'ansicht.unterkunft';
      insert into public.role_permissions (rolle, permission) values ('lohn', 'sonder.antrag_sonstige');
      delete from public.role_permissions where rolle = 'teamleiter' and permission = 'schreiben.plan';
      insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan');`);
    W.SH = { rp: await W.rp(), psr: await W.psr(), std: await W.std(), schalter: await W.schalter() };
  }, 600000);
  afterAll(async () => { if (W.db) await W.db.close(); });
  let vorschau, sicherung;

  it("① Vorschau : drei Entscheide, Plan-Spalten bleiben, vier Schalter gezählt, Erwartung passt", async () => {
    expect(W.S27.rp).toContain("teamleiter|schreiben.plan");
    expect(W.S27.rp).toContain("geschaeftsfuehrung|ansicht.unterkunft");
    vorschau = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: ERW, log: still });
    expect(vorschau.diff.entscheide.map((e) => [e.id, e.k, e.soll, e.heute])).toEqual([
      ["C1.d.1", "einsatzleiter|sonder.antrag_sonstige", true, false],
      ["C1.d.4", "qualitaetsmanagement|schreiben.dossier", true, false],
      ["K05.22", "teamleiter|schreiben.plan", false, true]]);   // der Retrait trifft eine heute gesetzte Zeile : markiert
    // « heute in der App gesetzt, bleibt » : eigene Gruppe, die Rückkehr überschreibt sie nicht
    expect(vorschau.diff.heute).toEqual([{ k: "geschaeftsfuehrung|ansicht.unterkunft", da: false }, { k: "lohn|sonder.antrag_sonstige", da: true }]);
    expect(vorschau.diff.zurueck).not.toContain("geschaeftsfuehrung|ansicht.unterkunft");
    expect(vorschau.diff.faellt).not.toContain("lohn|sonder.antrag_sonstige");
    expect(vorschau.zaehlung).toMatchObject({ qcmEntscheide: 3, qcmRetraits: 1, heuteBleibt: 2, heuteDa: 1, heuteWeg: 1, standard: 3, qcmSchalter: 34 });
    // K4-RECHTE-ZURUECK-2 : 25 statt 29 Code-Zeilen auf dem Zugkopf b0df45d7a — K05.4b
    // (20261031123700) hält 37 einsatzplaner-Zeilen als Retrait zurück, darunter die 3
    // einsatzplaner|*.daten_lesen, die vorher mitgezählt haben ; lohn|verwaltung.daten_lesen
    // gibt QCM R1 heute schon zurück (FEHLER 69, « R1 geht vor »).
    expect(vorschau.zaehlung.rueckkehr).toBe(25 + vorschau.erwartung.ohneCode);
    expect(vorschau.diff.psr).toEqual([]);
    expect(vorschau.diff.psrBleibt).toHaveLength(1);
    expect(Object.fromEntries(SCHALTER.map((s) => [s.id, vorschau.diff.schalter[s.id].length]))).toEqual({ "C1.c": 19, "C1.b": 13, "C1.d.2": 1, "C1.d.5": 1 });
    expect(vorschau.erwartung.abweichungen).toEqual([]);
    expect(vorschau.erwartung.code).toBe(25);
    expect(vorschau.erwartung.ohneCode).toBe(ERW.journalSchirm);
    expect(vorschau.hinweise).toEqual([]);
    expect(vorschau.probe).toEqual({ codeNichtJournal: [], journalNichtCode: [] });
    expect([await W.rp(), await W.psr(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.schalter]);
  });

  it("①b weniger Zeilen als erwartet → Exit 2 « zu wenige », nichts geschrieben (Vorschau und --ja)", async () => {
    // die Zahlen von Prod (14 ohne Code) gegen dieses Fixture (1) : zu wenige
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, log: still }));
    expect(e && e.exit).toBe(2);
    expect(e.message).toMatch(/Zahlen weichen von der Erwartung ab.*ohne Code \(Schirm\) 1 < 14 \(zu wenige\)/);
    expect(e.message).toMatch(/Rückweg/);
    expect(e.bericht.erwartung.abweichungen).toEqual([`Journal, Zeilen ohne Code (Schirm) 1 < ${ERWARTET.journalSchirm} (zu wenige)`]);
    // ein Schalter mit einer Zeile weniger als benannt
    const e2 = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: erwartungLesen("journalSchirm=1,C1.c=20"), log: still }));
    expect(e2 && e2.exit).toBe(2);
    expect(e2.bericht.erwartung.abweichungen).toEqual(["Schalter C1.c 19 < 20 (zu wenige)"]);
    // --ja mit der Prüfsumme der Vorschau : hält VOR dem Schreiben an
    const e3 = await fehlerVon(lauf(W.exec, { modus: "ja", stichtag: W.stichtag, behaltenAb: W.heuteAb, pruefsumme: vorschau.pruefsumme, gross: true,
      erwartet: erwartungLesen("journalSchirm=1,entscheide=4"), log: still }));
    expect(e3 && e3.exit).toBe(2);
    expect(e3.bericht.erwartung.abweichungen).toEqual(["Entscheide 3 < 4 (zu wenige)"]);
    expect(e3.bericht.geschrieben).toBe(false);
    expect([await W.rp(), await W.psr(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.schalter]);
    expect(Number((await W.q("select count(*) as n from public.sicherungen"))[0].n)).toBe(0);
  });

  it("② Erwartung : 15 weitere Entzüge am Schirm → Exit 2 « Zahlen weichen ab », nichts geschrieben", async () => {
    const weg = W.S27.rp.filter((k) => k.startsWith("statistiker|") && !k.includes("|ansicht.") && !k.endsWith(".daten_lesen")).slice(0, 15);
    expect(weg).toHaveLength(15);
    const werte = weg.map((k) => `('${k.split("|")[0]}', '${k.split("|")[1]}')`).join(", ");
    await W.alsSchirm(`delete from public.role_permissions where (rolle::text, permission) in (${werte});`);
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, log: still }));
    expect(e && e.exit).toBe(2);
    expect(e.message).toMatch(/Zahlen weichen von der Erwartung ab.*ohne Code/);
    await W.alsSchirm(`insert into public.role_permissions (rolle, permission) values ${werte};`);
    expect(await W.rp()).toEqual(W.SH.rp);
    expect(Number((await W.q("select count(*) as n from public.sicherungen"))[0].n)).toBe(0);
  });

  it("③ --ja : genau die Entscheide ; Spec ohne « ma », Fuhrpark, E-Mail und Audit-Mappen wie am Stichtag", async () => {
    vorschau = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: ERW, log: still });
    const b = await lauf(W.exec, { modus: "ja", stichtag: W.stichtag, behaltenAb: W.heuteAb, pruefsumme: vorschau.pruefsumme, gross: true, erwartet: ERW, log: still });
    expect(b.geschrieben).toBe(true);
    expect(b.nachDemLauf).toEqual([]);
    sicherung = b.sicherungId;
    const rp = await W.rp();
    for (const e of ENTSCHEIDE) expect(rp.includes(`${e.rolle}|${e.permission}`), e.id).toBe(e.soll);
    expect(rp, "heute gesetzt, bleibt").toContain("lohn|sonder.antrag_sonstige");
    expect(rp, "heute entzogen, bleibt weg").not.toContain("geschaeftsfuehrung|ansicht.unterkunft");
    expect(await W.psr()).toEqual(W.SH.psr);
    const sch = await W.schalter();
    expect(Object.values(sch["C1.c"]).every((v) => v === false)).toBe(true);
    expect(Object.entries(sch["C1.b"]).filter(([k, v]) => k !== "state:tankbelegzuordnung" && !DROITS_FUITES_B1.includes(k) && !KV_DROITS.includes(k) && !LN_L123.includes(k) && !NOTATION_BRETT.includes(k) && !DOKU_MINEURS.includes(k) && !LOT_L_1111.includes(k) && !UK_PROBLEME_1112.includes(k) && !P60B_BUERO_1119.includes(k) && v.spec && "ma" in v.spec)).toEqual([]);   // 03.11 : la part MA de tankbelegzuordnung (20261103160000) n'est pas une projection C1.b — elle reste
    // t24 · notation-brett (20261107132500 ③) resserre APRÈS le Stichtag la part MA de state:notation (notenVorschlaege : les siennes) ;
    // le Rückweg ne la rouvre pas (même règle que B1, KV-DROITS, LN-L123) : elle reste celle de 132500, sans « ma » de plus.
    const NACH_STICHTAG_ENGER = ["state:notation", "state:fuelreq", ...LOT_L_1111];   // train 33 : + state:fuelreq (20261111422100, S-FLOTTE-03)   // lot L (20261111111300) : state:monatsabschluss, la part MA = le statut seul
    for (const [k, v] of Object.entries(W.S27.schalter["C1.b"])) if (!NACH_STICHTAG_ENGER.includes(k) && k !== "state:antraege" && k !== "app:stammdaten") expect([k, ohneDispo(sch["C1.b"][k])]).toEqual([k, v]);   // state:antraege : acte de registre 17.11 ci-dessous ; app:stammdaten : acte de registre 24.11 ci-dessous
    // ACTE DE REGISTRE (HOTFIX 24.11.2026, ordre direct du propriétaire) — 20261124130000 déplace APRÈS le Stichtag le seul chemin
    // mitarbeiter[*fremd].vertrag (la Vertragsart, aucun montant) de la règle « lohn.betraege_lesen|personal.select|mitarbeiter.write »
    // vers une règle à lui, ouverte en plus à plan.anlegen, et ajoute une phrase de notiz. Le Rückweg ne la défait pas.
    // Remis à sa place (le ROLLBACK de la migration, mot pour mot) et la phrase ôtée, app:stammdaten est le Stichtag à l'identique.
    { const ist = sch["C1.b"]["app:stammdaten"];
      const ALT = "lohn.betraege_lesen|personal.select|mitarbeiter.write", NEU = ALT + "|plan.anlegen", VERTRAG = ["mitarbeiter", "*fremd", "vertrag"];
      const neu = (ist.spec.ohne || []).filter((r) => r && r.recht === NEU);
      expect(neu).toEqual([{ recht: NEU, pfade: [VERTRAG] }]);
      const ohne = ist.spec.ohne.filter((r) => !(r && r.recht === NEU)).map((r) => {
        if (!r || r.recht !== ALT) return r;
        expect(r.pfade.some((p) => JSON.stringify(p) === JSON.stringify(VERTRAG))).toBe(false);
        const i = r.pfade.findIndex((p) => JSON.stringify(p) === JSON.stringify(["mitarbeiter", "*fremd", "steuerklasse"]));
        expect(i).toBeGreaterThanOrEqual(0);
        return { ...r, pfade: [...r.pfade.slice(0, i + 1), VERTRAG, ...r.pfade.slice(i + 1)] };
      });
      const ohne1124 = { ...ist, spec: { ...ist.spec, ohne }, notiz: String(ist.notiz).replace(/ · 24\.11\.2026 HOTFIX : mitarbeiter\[\*fremd\]\.vertrag \(Vertragsart\) lisible aussi par plan\.anlegen \(Einsatzleiter, Planung nach Vertrag\)\.$/, "") };
      expect(["app:stammdaten", ohneDispo(ohne1124)]).toEqual(["app:stammdaten", W.S27.schalter["C1.b"]["app:stammdaten"]]); }
    // ACTE DE REGISTRE (17.11.2026, décision de M6) — 20261118090000 (le motif d'un Antrag reste à son auteur et à son décideur)
    // resserre APRÈS le Stichtag state:antraege : elle n'ajoute QUE trois règles « ohne » marquées motiv1117 (urlaub, gespraech,
    // sonstige ; jetons antraege.motiv_*, sautées tant que read_from["antraege:motiv_nur_entscheider"] n'est pas « an »).
    // Le Rückweg ne les retire pas. Ôtées ces trois règles, state:antraege est le Stichtag à l'identique.
    { const ist = sch["C1.b"]["state:antraege"];
      const motiv = (ist.spec.ohne || []).filter((r) => r && r.motiv1117);
      expect(motiv.map((r) => [r.wenn && r.wenn.typ, r.recht, r.durch])).toEqual([["urlaub", "antraege.motiv_urlaub", "state:antraege"], ["gespraech", "antraege.motiv_sonstige", "state:antraege"], ["sonstige", "antraege.motiv_sonstige", "state:antraege"]]);
      // ACTE DE REGISTRE (24.12.2026, A5) — 20261223520000 (Restfelder) resserre encore APRÈS le Stichtag, dans la règle « krank » : treize champs de texte d'un autre,
      // au même droit (personal.gesundheit_lesen). Ôtés ces treize champs, rien d'autre, la règle est celle du Stichtag.
      const REST1223 = [["antragGrund"], ["entscheidGrund"], ["zurueckGrund"], ["aenderung", "grund"], ["aenderung", "entscheidGrund"], ["kommentar"], ["begruendung"], ["text"], ["thema"], ["notiz"], ["dateien"], ["rueckfrage"], ["antwort"]].map((p) => JSON.stringify(["*fremd", ...p]));
      const krank = ist.spec.ohne.filter((r) => r && r.recht === "personal.gesundheit_lesen" && r.wenn && r.wenn.typ === "krank"); expect(krank.length).toBe(1);
      expect(krank[0].pfade.map((p) => JSON.stringify(p)).filter((p) => REST1223.includes(p)).sort()).toEqual([...REST1223].sort());
      const ohneRest = (r) => (r === krank[0] ? { ...r, pfade: r.pfade.filter((p) => !REST1223.includes(JSON.stringify(p))) } : r);
      const ohneMotiv = { ...ist, spec: { ...ist.spec, ohne: ist.spec.ohne.filter((r) => !(r && r.motiv1117)).map(ohneRest) } };
      expect(["state:antraege", ohneDispo(ohneMotiv)]).toEqual(["state:antraege", W.S27.schalter["C1.b"]["state:antraege"]]); }
    for (const k of NACH_STICHTAG_ENGER) expect(String(sch["C1.b"][k] && sch["C1.b"][k].notiz), k).toContain(k === "state:notation" ? "de ses propositions" : k === "state:fuelreq" ? "(20261111422100)" : "LOT L 11.11.2026");
    // A.mig (train 32) : la note ne suffit pas — lot L n'ajoute QUE la part « ma » (statut seul) et sa clé d'interrupteur ;
    // ôtées ces deux clés et la phrase « LOT L », state:monatsabschluss est le Stichtag (à L-D1 près), à l'identique.
    { const ist = sch["C1.b"]["state:monatsabschluss"];
      expect(ist.spec.ma).toEqual({ ohne: [{ pfade: [["*", "schnappschuss"]], recht: "lohn.betraege_lesen" }], schreiben: "nein" });
      expect(ist.spec.ma_schalter).toBe("monatsabschluss_ma_nur_status");
      const s = { ...ist.spec }; delete s.ma; delete s.ma_schalter;
      const ohneLotL = { ...ist, spec: s, notiz: String(ist.notiz).replace(/ · LOT L 11\.11\.2026 : .*$/, "") };
      expect(["state:monatsabschluss", ohneDispo(ohneLotL)]).toEqual(["state:monatsabschluss", W.S27.schalter["C1.b"]["state:monatsabschluss"]]); }
    // ACTE DE REGISTRE (A.mig, 12.11.2026, train 33 ; modèle t24) — 20261111422100 (S-FLOTTE-03 / P023-D1) resserre APRÈS le Stichtag
    // state:fuelreq : elle n'ajoute QUE la clé « einsatzleitung_ohne » (lue par app_state_eigen_spec_von seulement pour l'Einsatzleitung,
    // derrière kraftstoff:geld_einsatzleitung_maske) et une phrase de notiz. Le Rückweg ne la rouvre pas. Ôtées cette clé et cette phrase,
    // state:fuelreq est le Stichtag à l'identique ; aucune autre assertion n'est touchée.
    { const ist = sch["C1.b"]["state:fuelreq"];
      expect(Array.isArray(ist.spec.einsatzleitung_ohne) && ist.spec.einsatzleitung_ohne.length > 0).toBe(true);
      expect("ma" in ist.spec).toBe(false);
      const s = { ...ist.spec }; delete s.einsatzleitung_ohne; s.teile = (s.teile || []).filter((t) => t.feld !== "wochenArchiv");   // M2.reste-non-fait (20261112431150, Wortlaut 523 ①) : la part MA reçoit APRÈS le Stichtag le seul teil « wochenArchiv » (ses semaines archivées, lecture seule) ; sa phrase de notiz suit celle de 422100 (ôtée par la même expression) ; le reste : le Stichtag à l'identique
      const ohne422100 = { ...ist, spec: s, notiz: String(ist.notiz).replace(/ · S-FLOTTE-03 \/ P023-D1 11\.11\.2026 \(20261111422100\) : .*$/, "") };
      expect(["state:fuelreq", ohneDispo(ohne422100)]).toEqual(["state:fuelreq", W.S27.schalter["C1.b"]["state:fuelreq"]]); }
    // K4-RECHTE-ZURUECK-2 : QCM C3 b (20261031138200) legt nach dem Stichtag zwei Zeilen an.
    // Ihre Spec hat kein « ma », der Rückweg fasst sie nicht an — und darf sie nicht löschen :
    // ohne sie zeigte state:buerokonfig den Fixgehalt je Person wieder (Entscheid nach dem 27.10.).
    expect(Object.keys(sch["C1.b"]).filter((k) => !(k in W.S27.schalter["C1.b"])).sort())
      .toEqual(["state:bueroabschluss", "state:buerokonfig", "state:tankbelegzuordnung", ...DROITS_FUITES_B1, ...KV_DROITS, ...LN_L123, ...NOTATION_BRETT, ...DOKU_MINEURS, ...UK_PROBLEME_1112, ...P60B_BUERO_1119, "state:lohnfreigabe"].sort());   // T45.3 19.11 : + state:buero (20261119100100, part MA née après le Stichtag)   // M1.ba-01 12.11 : + state:unterkunft_probleme (20261113432590 ex-418420, clé née après le Stichtag)   // 06.11 : + DROITS-FUITES B1 (20261106120000), KV-DROITS et ln-l123 (20261107192600) (20261108100000, idem) ;   // 03.11 : + 20261103160000 (part MA de ses Belege, après le Stichtag ; le Rückweg ne la touche pas)   // t25 : + DOKU_MINEURS (doku-mineurs D-3, 20261107115200) ; 14.11.2026 P04 (L-D7 v2, 20261113433000, décision M4 13:37Z) : la ligne state:lohnfreigabe naît APRÈS le Stichtag — même cas que QCM C3 b (buerokonfig, bueroabschluss) : le Rückweg la laisse   // 06.11 : + DROITS-FUITES B1 (20261106120000), KV-DROITS et ln-l123 (20261107192600) (20261108100000, idem) ;   // 03.11 : + 20261103160000 (part MA de ses Belege, après le Stichtag ; le Rückweg ne la touche pas)   // t25 : + DOKU_MINEURS (doku-mineurs D-3, 20261107115200)
    expect(sch["C1.d.2"]).toEqual(W.S27.schalter["C1.d.2"]);
    expect(sch["C1.d.5"]).toEqual(W.S27.schalter["C1.d.5"]);
  });

  it("④ C1.c : ein entzogenes Menü nimmt das gekoppelte Leserecht nicht mehr mit", async () => {
    expect((await W.rp())).toContain("lohn|notation.daten_lesen");
    const menue = (await W.q("select permission from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.notation'")).length;
    if (!menue) await W.db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'ansicht.notation')");
    await W.db.exec("delete from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.notation'");
    expect(await W.rp()).toContain("lohn|notation.daten_lesen");
    if (menue) await W.db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'ansicht.notation')");
  });

  it("⑤ C1.b : die MA-Sitzung liest state:material ganz, wie am 27.10.", async () => {
    expect((await alsMa("select public.app_state_ma_sitzung() as m"))[0].m).toBe(true);
    expect((await alsMa("select public.app_state_lesbar('state:material') as l"))[0].l).toBe(true);
  });

  it("⑥ zweite Vorschau (--nachher) : 0 Änderungen, keine Abweichung (auch mit den eigenen Zeilen des Laufs) ; ohne --nachher : Exit 2", async () => {
    const v2 = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: NACHHER, log: still });
    expect(v2.diff.anzahl).toBe(0);
    expect(v2.diff.entscheide).toEqual([]);
    expect(v2.erwartung.abweichungen).toEqual([]);
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: ERW, log: still }));
    expect(e && e.exit).toBe(2);
    expect(e.bericht.erwartung.abweichungen).toContain("Journal, Code-Zeilen 0 < 25 (zu wenige)");
  });

  it("⑦ --rollback : wieder genau heute — Zeilen, Plan-Spalten, Standard und Schalter", async () => {
    const rv = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, log: still });
    expect(rv.geschrieben).toBe(false);
    const b = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, pruefsumme: rv.pruefsumme, gross: true, log: still });
    expect(b.geschrieben).toBe(true);
    expect(b.nachDemLauf).toEqual([]);
    expect([await W.rp(), await W.psr(), await W.std(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.std, W.SH.schalter]);
    expect((await alsMa("select public.app_state_lesbar('state:material') as l"))[0].l, "die Projektion ist wieder da").toBe(false);
  });

  it("⑧ 20261031127000 : chat:konv:* nicht mehr verborgen (C1.b) — unter S1 EIN liest der MA nur seine Fäden", async () => {
    expect((await alsMa("select public.app_state_ma_verborgen('chat:konv:fremd_k1r27') as v"))[0].v).toBe(false);
    // S1 (03.11.2026, 20261103180290 EIN, brief S1 validé par le coordinateur) : 127000 ne cache plus le fil
    // (ma_verborgen = false, ci-dessus), mais la liste blanche du MA exige la participation — un fil
    // EXISTANT d'autrui est refusé (un fil neuf, absent, reste ouvert).
    expect((await alsMa("select public.app_state_lesbar('chat:konv:fremd_k1r27') as l"))[0].l).toBe(false);
  });

  it("⑨ nach dem Lauf eine Zeile weniger geändert als gezählt → Exit 2 mit dem Rückweg ; der Rückweg gibt genau heute", async () => {
    expect([await W.rp(), await W.schalter()]).toEqual([W.SH.rp, W.SH.schalter]);
    const v = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, erwartet: ERW, log: still });
    expect(v.diff.entscheide.map((x) => x.id)).toContain("K05.22");
    // nach dem Schreiben kommt teamleiter|schreiben.plan wieder (wie ein Trigger oder ein zweiter Schreiber) : eine Änderung weniger
    const sabotiert = { lesen: W.exec.lesen, schreiben: async (sql) => { await W.exec.schreiben(sql);
      await W.db.exec("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan') on conflict do nothing"); } };
    const e = await fehlerVon(lauf(sabotiert, { modus: "ja", stichtag: W.stichtag, behaltenAb: W.heuteAb, pruefsumme: v.pruefsumme, gross: true, erwartet: ERW, log: still }));
    expect(e && e.exit).toBe(2);
    const id = e.bericht.sicherungId;
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(e.message).toMatch(/Nach dem Lauf weichen die Zahlen ab/);
    expect(e.message).toContain(`Rückweg : --rollback ${id}`);
    const n = v.diff.zurueck.length + v.diff.faellt.length;
    expect(e.bericht.nachDemLauf).toEqual([`role_permissions geändert ${n - 1} < ${n} (zu wenige)`, "vom Ziel fehlen noch 1 Zeile(n)"]);
    // der angebotene Rückweg
    const rv = await lauf(W.exec, { modus: "rollback", sicherungId: id, log: still });
    const r = await lauf(W.exec, { modus: "rollback", sicherungId: id, pruefsumme: rv.pruefsumme, gross: true, log: still });
    expect(r.nachDemLauf).toEqual([]);
    expect([await W.rp(), await W.psr(), await W.std(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.std, W.SH.schalter]);
  });
});
