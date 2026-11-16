// ============================================================
//  KV-DROITS (LAUF 4) — un banc par règle KV de la session Mitarbeiter que le
//  balayage C.aud-droits (29baf9425, BALAYAGE-REGLES-KV.md) désigne, points 1,
//  2, 4, 5 et 6. Chaque « ROUGE » échoue sans les deux migrations du lot
//  (KVD_ROT=1) ; chaque « LÉGITIME » reste vert dans les deux mondes : le geste
//  réel de l'écran MA passe.
//  Droits de PRODUCTION, interrupteurs MA scharf, upsert REST direct ou part
//  (app_state_eigen_schreiben) comme le client. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, setzen, wert, als, code, teil, lesen, aendern, ROT } from "./_basis.js";

let db;
const P = (name, id, f = "300") => [f, name, "", "", id, ""];
const WOCHE = { tag: "KW44", monday: "2026-10-26T00:00:00.000Z", blocks: [
  { a: "Nord, Hauptstr. 1", t: ["Nord", "", "", "", "", "", ""], d: [["07:00", "Kunde A"], null, null, null, null, null, null],
    p: [[P("Anna Arndt", "anna-a", "150 SA")], [P("Jan Weber", "jan-w1")]] },
  { a: "Süd, Weg 2", t: ["Süd", "", "", "", "", "", ""], d: [["06:00", "Kunde B"], null, null, null, null, null, null],
    p: [[P("Bert Brandt", "bert-b")]] }] };
const UNTERKUNFT = { unterkuenfte: [
  { id: "uk1", name: "Haus Nord", adresse: "Nordweg 1", kontakt: "0151-9", plaetze: 4, kostenMonat: 1200, notiz: "intern",
    belegungen: [{ id: "b1", maId: "anna-a", name: "Anna Arndt", von: "2026-10-01", bis: "2026-12-31" },
                 { id: "b2", maId: "bert-b", name: "Bert Brandt", von: "2026-10-01", bis: "2026-12-31", notiz: "zahlt bar" }] },
  { id: "uk2", name: "Haus Süd", adresse: "Südweg 2", kontakt: "0151-8",
    belegungen: [{ id: "b3", maId: "jan-w1", name: "Jan Weber", von: "2026-11-01", bis: "2026-11-30" }] }] };

beforeAll(async () => {
  db = await weltAufbauen();
  await setzen(db, {
    "app:stammdaten": { mitarbeiter: [
      { id: "anna-a", name: "Anna Arndt", email: "anna@kvd.test" }, { id: "bert-b", name: "Bert Brandt", email: "bert@kvd.test" },
      { id: "jan-w1", name: "Jan Weber", email: "jan1@kvd.test" }, { id: "jan-w2", name: "Jan Weber", email: "jan2@kvd.test" }] },
    "plan:index": ["KW44"],
    "plan:week:KW44": WOCHE,
    "state:unterkunft": UNTERKUNFT,
    "state:hinweise": { "0_0": "Tor A, Schlüssel beim Polier", "0_1": "Code 1234 — nur für Bert" },
    "state:ist": { "KW44_1_0_0": { von: "06:00", bis: "14:00", maId: "bert-b", name: "Bert Brandt", st: "offen" } },
    "state:wa": { "KW44_Bert Brandt": { st: "ok", ts: "2026-10-25T10:00:00Z" } },
    "chat:konv:k-bert": { messages: [{ id: "n1", vonId: "bert-b", text: "Hallo" }] },
    "chat:konv:k-anna": { messages: [{ id: "n2", vonId: "anna-a", text: "Hallo" }] },
    "state:chatindex": ["k-alt"],
    "file:f-bert": { name: "bert.pdf", data: "x" },
    "file:f-anna": { name: "anna.pdf", data: "y" },
    "state:fileindex": ["f-alt"],
    "state:material": { inventar: [], rueckgaben: [], verbrauch: [], audit: [], bewegungen: [
      { id: "bw1", artikelId: "a1", typ: "ausgabe", menge: 2, wer: "Lager Lutz", empfaenger: "Jan Weber", empfaengerId: "jan-w1", ts: "2026-10-26T08:00:00Z" }] },
    "state:nichtkonformitaeten": [
      { id: "nk1", titel: "Absperrung fehlt", erfasstVon: "Lager Lutz", erfasstRolle: "lager",
        erklaerungen: [{ id: "e1", maId: "jan-w1", name: "Jan Weber", frage: "Warum?", antwort: null, antwortAm: null }] }],
    "state:fahrgemeinschaft_probleme": { probleme: [{ id: "fp1", typ: "sonstiges", text: "Auto zu klein", von: "Jan Weber", ts: "2026-10-26T06:00:00Z" }] },
  });
  await db.exec("set session_replication_role = replica");
  for (const [key, n] of [["file:f-bert", 2], ["file:f-anna", 1]]) {
    await db.query("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2) on conflict do nothing",
      [key, `00000000-0000-4000-8000-00000611cd0${n}`]).catch(() => {});
  }
  await db.exec("set session_replication_role = origin");
}, 900000);
afterAll(async () => db && db.close());

describe(`KV-DROITS ${ROT ? "(monde SANS le lot)" : "(monde avec le lot)"}`, () => {
  // ---------------------------------------------------------------- point 1
  it("P1 ROUGE : state:unterkunft — Anna ne lit ni la ligne entière ni le séjour de Bert", async () => {
    const s = await als(db, "anna", () => lesen(db, "state:unterkunft"));
    const roh = JSON.stringify(s.zeile || {}) + JSON.stringify(s.teil || {});
    expect(s.zeile, "la ligne entière reste lisible par REST").toBeNull();
    expect(roh).not.toContain("bert-b");
    expect(roh).not.toContain("Haus Süd");
    expect(roh).not.toContain("kostenMonat");
  });
  it("P1 LÉGITIME : Anna lit SA maison, son séjour, l'adresse et le contact", async () => {
    const s = await als(db, "anna", () => lesen(db, "state:unterkunft"));
    const liste = (s.zeile || s.teil).unterkuenfte;
    const nord = liste.find((u) => u.id === "uk1");
    expect(nord).toMatchObject({ name: "Haus Nord", adresse: "Nordweg 1", kontakt: "0151-9" });
    expect(nord.belegungen.map((b) => b.id)).toContain("b1");
  });
  it("P1 HOMONYME : jan-w2 ne reçoit pas le séjour de jan-w1 (même nom)", async () => {
    const s = await als(db, "jan2", () => lesen(db, "state:unterkunft"));
    const roh = JSON.stringify(s.zeile || s.teil || {});
    expect(roh).not.toContain("b3");
  });

  // ---------------------------------------------------------------- point 2
  it("P2 ROUGE : state:hinweise — Anna ne lit pas le Hinweis d'un Kasten où elle n'est pas", async () => {
    const s = await als(db, "anna", () => lesen(db, "state:hinweise"));
    expect(s.zeile, "la ligne entière reste lisible par REST").toBeNull();
    expect(JSON.stringify(s.teil || {})).not.toContain("1234");
  });
  it("P2 LÉGITIME : Anna lit le Hinweis de son Kasten (0_0)", async () => {
    const s = await als(db, "anna", () => lesen(db, "state:hinweise"));
    expect((s.zeile || s.teil)["0_0"]).toBe("Tor A, Schlüssel beim Polier");
  });

  // ---------------------------------------------------------------- point 4
  it("P4 (tient déjà, 20261104080000) : state:ist — la Sakra ne libère pas (st « ok ») l'Ist-Zeit d'un collègue", async () => {
    // Anna est Sakra (150) du bloc 0 jour 0 ; Jan (jan-w1) y travaille : KW44_0_0_1.
    const c = await als(db, "anna", () => aendern(db, "state:ist", (v) => ({ ...v,
      "KW44_0_0_1": { von: "07:00", bis: "19:00", maId: "jan-w1", name: "Jan Weber", st: "ok" } })));
    expect(c, "st « ok » = Ist tranchée pour la paie (lohn.js istMarke) : seul un profil sonder.ist_freigabe la pose").toBe("42501");
  });
  it("P4 ROUGE : state:ist — la MA ne libère pas sa propre Ist-Zeit (abgleich « ok »)", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:ist", (v) => ({ ...v, "KW44_0_0_0": { von: "07:00", bis: "18:00", maId: "anna-a", abgleich: "ok" } })));
    expect(c).toBe("42501");
  });
  it("P4 ROUGE : state:ist — « st » écrit «  ok » (espace) se lit « ok » au Lohn (clean) : refusé", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:ist", (v) => ({ ...v, "KW44_0_0_0": { von: "07:00", bis: "18:00", maId: "anna-a", st: " ok" } })));
    expect(c).toBe("42501");
  });
  it("P4 ROUGE : state:ist — une case « ok » de la Dispo : la MA n'en change pas la pause", async () => {
    await setzen(db, { "state:ist": { ...(await wert(db, "state:ist")), "KW44_0_0_0": { von: "07:00", bis: "16:00", pause: 60, maId: "anna-a", st: "ok" } } });
    const c = await als(db, "anna", () => aendern(db, "state:ist", (t) => ({ ...t, "KW44_0_0_0": { ...t["KW44_0_0_0"], pause: 0 } })));
    const v = await wert(db, "state:ist");
    const rest0 = { ...v }; delete rest0["KW44_0_0_0"];
    await setzen(db, { "state:ist": rest0 });
    expect(c).toBe("42501");
  });
  it("P4 LÉGITIME : la Sakra saisit l'Ist de son équipe (st « offen »), puis la sienne", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:ist", (v) => ({ ...v,
      "KW44_0_0_1": { von: "07:00", bis: "16:00", maId: "jan-w1", name: "Jan Weber", st: "offen", ts: "2026-10-26T16:00:00Z" },
      "KW44_0_0_0": { von: "07:00", bis: "16:00", maId: "anna-a", name: "Anna Arndt", st: "offen", ts: "2026-10-26T16:00:00Z" } })));
    expect(c).toBe("ok");
  });
  it("P4 ROUGE : state:wa (norm) — une graphie voisine d'une clé d'autrui n'entre pas", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:wa", (v) => ({ ...v, "KW44_bert  brandt": { st: "abgelehnt", ts: "2026-10-25T09:00:00Z" } })));
    expect(c, "norm ne doit admettre que le Nachzug (renommage, même valeur)").toBe("42501");
  });
  it("P4 LÉGITIME : state:wa (norm) — le Nachzug de SA clé (même valeur sous la graphie normalisée) passe", async () => {
    const alt = await wert(db, "state:wa");
    await setzen(db, { "state:wa": { ...alt, "KW44_ANNA  ARNDT": { st: "ok", ts: "2026-10-25T08:00:00Z" } } });
    const c = await als(db, "anna", () => aendern(db, "state:wa", (v) => {
      const n = { ...v }; const w = n["KW44_ANNA  ARNDT"]; delete n["KW44_ANNA  ARNDT"]; return { ...n, "KW44_Anna Arndt": w };
    }));
    expect(c).toBe("ok");
    await setzen(db, { "state:wa": alt });
  });

  // ---------------------------------------------------------------- point 5
  it("P5 ROUGE : state:chatindex — Anna n'inscrit pas le fil d'un autre", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:chatindex", (v) => [...v, "k-bert"]));
    expect(c).toBe("42501");
  });
  it("P5 LÉGITIME : Anna inscrit son fil (chatIndexEintragen)", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:chatindex", (v) => [...v, "k-anna"]));
    expect(c).toBe("ok");
  });
  it("P5 ROUGE : state:fileindex — Anna n'inscrit pas la pièce d'un autre", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:fileindex", (v) => [...v, { id: "f-bert", name: "bert.pdf" }]));
    expect(c).toBe("42501");
  });
  it("P5 LÉGITIME : Anna inscrit sa pièce (saveFile)", async () => {
    const c = await als(db, "anna", () => aendern(db, "state:fileindex", (v) => [...v, { id: "f-anna", name: "anna.pdf" }]));
    expect(c).toBe("ok");
  });
  it("P5 ROUGE : state:material.audit — Anna n'écrit pas une ligne de journal au nom de Bert", async () => {
    const c = await als(db, "anna", async () => {
      const v = (await lesen(db, "state:material")).teil;
      return code(teil(db, "state:material", { ...v, audit: [...(v.audit || []), { id: "au1", aktion: "material_verbrauch_erfasst", wer: "Bert Brandt", ts: "2026-10-26T09:00:00Z" }] }));
    });
    expect(c).toBe("42501");
  });
  it("P5 LÉGITIME : Anna journalise son propre geste matériel", async () => {
    const c = await als(db, "anna", async () => {
      const v = (await lesen(db, "state:material")).teil;
      return code(teil(db, "state:material", { ...v, audit: [...(v.audit || []), { id: "au2", aktion: "material_verbrauch_erfasst", wer: "Anna Arndt", ts: "2026-10-26T09:05:00Z" }] }));
    });
    expect(c).toBe("ok");
  });
  it("P5 ROUGE : state:eventlog_tag_* — même lecture KV rouverte (retour en dual), la MA n'ajoute rien au journal KV", async () => {
    const T = "state:eventlog_tag_2026-10-26";
    await setzen(db, { [T]: [{ id: "ev0", aktion: "plan_gesendet", akteur: "Dispo Dora", ts: "2026-10-26T07:00:00Z" }] });
    const zu = await db.query("delete from public.app_state_ma_leseliste where muster = 'state:eventlog*' returning muster, regel, notiz");
    try {
      const c = await als(db, "anna", () => aendern(db, T, (v) => [...(v || []), { id: "ev1", aktion: "lohn_freigegeben", akteur: "Lohn Lena", ts: "2026-10-26T10:00:00Z" }]));
      expect((await wert(db, T)).length, `MA → ${c}`).toBe(1);
    } finally {
      for (const z of zu.rows) await db.query("insert into public.app_state_ma_leseliste (muster, regel, notiz) values ($1, $2, $3)", [z.muster, z.regel, z.notiz]);
    }
  });

  // ---------------------------------------------------------------- point 6
  it("P6 ROUGE : material.bewegungen — l'homonyme jan-w2 ne touche pas la remise faite à jan-w1", async () => {
    const c = await als(db, "jan2", async () => {
      const v = (await lesen(db, "state:material")).teil;
      const bw = (v.bewegungen || []).map((b) => (b.id === "bw1" ? { ...b, menge: 0, bestaetigtAm: "2026-10-26T12:00:00Z" } : b));
      if (!bw.some((b) => b.id === "bw1")) bw.push({ ...(await wert(db, "state:material")).bewegungen[0], menge: 0 });
      return code(teil(db, "state:material", { ...v, bewegungen: bw }));
    });
    expect((await wert(db, "state:material")).bewegungen.find((b) => b.id === "bw1").menge, `homonyme → ${c}`).toBe(2);
  });
  it("P6 LÉGITIME : material.bewegungen — jan-w1 confirme SA remise", async () => {
    const c = await als(db, "jan1", async () => {
      const v = (await lesen(db, "state:material")).teil;
      const bw = (v.bewegungen || []).map((b) => (b.id === "bw1" ? { ...b, bestaetigtAm: "2026-10-26T12:00:00Z" } : b));
      return code(teil(db, "state:material", { ...v, bewegungen: bw }));
    });
    expect(c).toBe("ok");
  });
  it("P6 ROUGE : nichtkonformitaeten.erklaerungen — l'homonyme jan-w2 ne répond pas à la place de jan-w1", async () => {
    const v = await wert(db, "state:nichtkonformitaeten");
    const neu = [{ ...v[0], erklaerungen: [{ ...v[0].erklaerungen[0], antwort: "war ich nicht", antwortAm: "2026-10-26T12:00:00Z" }] }];
    const c = await als(db, "jan2", () => aendern(db, "state:nichtkonformitaeten", () => neu));
    expect(c).toBe("42501");
  });
  it("P6 LÉGITIME : nichtkonformitaeten.erklaerungen — jan-w1 répond à SA question", async () => {
    const v = await wert(db, "state:nichtkonformitaeten");
    const neu = [{ ...v[0], erklaerungen: [{ ...v[0].erklaerungen[0], antwort: "Gitter fehlte im Lager", antwortAm: "2026-10-26T12:00:00Z" }] }];
    const c = await als(db, "jan1", () => aendern(db, "state:nichtkonformitaeten", () => neu));
    expect(c).toBe("ok");
  });
  it("P6 (tient déjà) : fahrgemeinschaft_probleme — l'homonyme ne réécrit pas l'entrée de « Jan Weber » (nur_neu)", async () => {
    const c = await als(db, "jan2", async () => {
      const v = (await lesen(db, "state:fahrgemeinschaft_probleme")).teil || { probleme: [] };
      const pr = (v.probleme || []).map((p) => (p.id === "fp1" ? { ...p, text: "geändert" } : p));
      return code(teil(db, "state:fahrgemeinschaft_probleme", { ...v, probleme: pr }));
    });
    expect((await wert(db, "state:fahrgemeinschaft_probleme")).probleme[0].text, `homonyme → ${c}`).toBe("Auto zu klein");
  });
});
