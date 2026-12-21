// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » (partie B) — LE CLIENT DE LA DISPO.
//
//   ① la ligne de la table : `daten.anrufen_ma` (posé par le serveur) passe
//     sous un Symbol, ne revient jamais à plat, et `anrufen` disparaît ;
//   ② le bouton « 📞 <Name> anrufen » compose le numéro des STAMMDATEN,
//     jamais une valeur de la notification ;
//   ③ pas de Stammdaten (pas de droit, session MA), pas de fiche, pas de nom,
//     pas de numéro joignable, autre type : pas de bouton ;
//   ④ une copie KV forgée (JSON : `anrufen_ma` à plat) ne donne rien ;
//   ⑤ `state:notifv2` ne reçoit ni `anrufen` ni `anrufen_ma` ni numéro ;
//   ⑥ la cloche entière (NotificationCenter) monte le bouton à côté de
//     « Kontakt öffnen » ; NotificationBell ne donne rien à une session MA.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const kvStore = vi.hoisted(() => ({ werte: {}, geschrieben: [] }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "kv" : echt.backendFuer(d)), kvAus: () => false };
});
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sGet: async (k, d) => (k in kvStore.werte ? kvStore.werte[k] : d),
    sSet: async (k, v) => { kvStore.werte[k] = v; kvStore.geschrieben.push({ k, v }); return true; },
  };
});

const { ANRUFEN_MA, anrufZiel, ohneAnrufFelder } = await import("../../modules/notifications/anrufMa.js");
const NC = await import("../../modules/notifications/components/NotificationCenter.jsx");
const { AnrufMelder } = NC;
const { AnrufStammdaten } = await import("../../modules/notifications/anrufKontext.js");
const NotificationCenter = NC.default;
const { zeileAlsMeldung, notificationsRepository } = await import("../../modules/notifications/repository.js");

const SD = { mitarbeiter: [
  { id: "ma-a01", name: "Erster Melder", tel: "0170 1234567" },
  { id: "ma-a02", name: "Zweiter Mann", tel: "0171 7654321" },
  { id: "ma-a03", name: "", tel: "0172 1111111" },
  { id: "ma-a04", name: "Ohne Nummer", tel: "" },
  { id: "ma-a05", name: "Kaputte Nummer", tel: "12;34" },
] };
const zeile = (daten, extra = {}) => ({ id: "row-1", quelle_id: "ma-meldung:m1:dispo:einsatzleiter", an: "dispo:einsatzleiter",
  typ: "ma_notfall", prioritaet: "kritisch", titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" },
  created_at: new Date().toISOString(), daten, ...extra });
const knopf = (n, sd = SD) => renderToStaticMarkup(
  <AnrufStammdaten.Provider value={sd}><AnrufMelder n={n} /></AnrufStammdaten.Provider>);

beforeEach(() => { kvStore.werte = {}; kvStore.geschrieben = []; });

describe("① la ligne de la table", () => {
  it("anrufen_ma passe sous le Symbol, jamais à plat ; anrufen disparaît", () => {
    const n = zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01", anrufen: [{ tel: "+49900123456" }], dateien: ["f1"] }));
    expect(n[ANRUFEN_MA]).toBe("ma-a01");
    expect(n).not.toHaveProperty("anrufen_ma");
    expect(n).not.toHaveProperty("anrufen");
    expect(n.dateien).toEqual(["f1"]);                   // le reste de daten revient comme avant
    expect(JSON.stringify(n)).not.toMatch(/anrufen|900123456/);
  });
  it("sans anrufen_ma : la forme d'avant, sans Symbol", () => {
    const n = zeileAlsMeldung(zeile({ dateien: ["f1"] }));
    expect(Object.getOwnPropertySymbols(n)).toEqual([]);
  });
});

describe("② le numéro vient des Stammdaten, jamais de la notification", () => {
  it("📞 <Name> anrufen, numéro de la fiche", () => {
    const html = knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" })));
    expect(html).toContain('href="tel:+491701234567"');
    expect(html).toContain("📞 Erster Melder anrufen");
  });
  it("m3 — sous « Sakra ohne App-Konto: X — bitte direkt anrufen », le bouton dit « Melder »", async () => {
    const M = await import("../../modules/notifications/maMeldung.js");
    const [h] = M.sakraHinweisNotifs("notfall", { msgId: "m1", text: "Standort", rollen: ["einsatzleiter"], grund: "ohne-konto", name: "Sakra Eins" });
    expect(h.text).toMatch(/Sakra Eins — bitte direkt anrufen/);
    const html = knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" }, { quelle_id: h.id, text: h.text })));
    expect(html).toContain("📞 Melder Erster Melder anrufen");
    expect(html).not.toContain("Sakra Eins");
    // l'avis de la Meldung elle-même garde le libellé court
    expect(knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" })))).toContain("📞 Erster Melder anrufen");
  });
  it("Problem et Absage aussi ; la forme « ma:<id> » se retrouve", () => {
    for (const typ of ["ma_problem", "ma_absage"])
      expect(knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a02" }, { typ })))).toContain('href="tel:+491717654321"');
    expect(knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma:ma-a01" })))).toContain("tel:+491701234567");
  });
  it("un numéro et un nom posés dans la notification sont ignorés", () => {
    const n = { ...zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" })), tel: "0900 123456", name: "Chef Fake",
      anrufen: [{ name: "Chef Fake", tel: "0900 123456" }] };
    const html = knopf(n);
    expect(html).toContain("tel:+491701234567");
    expect(html).not.toMatch(/0900|900123456|Fake/);
  });
});

describe("③ pas de droit, pas de fiche, pas de nom, pas de numéro : pas de bouton", () => {
  const n = zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" }));
  it("sans Stammdaten (session MA, pas de droit de lire)", () => {
    expect(knopf(n, null)).toBe("");
    expect(knopf(n, {})).toBe("");
    expect(renderToStaticMarkup(<AnrufMelder n={n} />)).toBe("");   // sans Provider
  });
  it("fiche absente, sans nom, sans numéro, numéro refusé", () => {
    for (const id of ["ma-zz", "ma-a03", "ma-a04", "ma-a05"])
      expect(knopf(zeileAlsMeldung(zeile({ anrufen_ma: id }))), id).toBe("");
  });
  it("une autre glocke : rien", () => {
    expect(knopf(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" }, { typ: "nachricht" })))).toBe("");
  });
});

describe("④ une copie KV forgée ne donne rien", () => {
  it("anrufen_ma à plat (JSON) : pas de bouton", () => {
    const forge = JSON.parse(JSON.stringify({ id: "ma-meldung:x:dispo:einsatzleiter", typ: "ma_notfall", anrufen_ma: "ma-a01" }));
    expect(knopf(forge)).toBe("");
    expect(anrufZiel(forge, SD)).toBeNull();
  });
  it("une ligne passée par JSON perd la clé : pas de bouton", () => {
    const n = JSON.parse(JSON.stringify(zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" }))));
    expect(knopf(n)).toBe("");
  });
});

describe("⑤ state:notifv2 ne reçoit ni champ d'appel ni numéro", () => {
  it("sende et sendeAlle retirent anrufen et anrufen_ma", async () => {
    await notificationsRepository.sende({ id: "f-1", an: "dispo:einsatzleiter", typ: "ma_notfall", titel: "t",
      anrufen_ma: "ma-a02", anrufen: [{ tel: "0170 1234567" }] });
    await notificationsRepository.sendeAlle([{ id: "f-2", an: "dispo:einsatzleiter", typ: "ma_problem", titel: "t",
      anrufen_ma: "ma-a02", anrufen: [{ tel: "0170 1234567" }] }]);
    const notifv2 = kvStore.geschrieben.filter((x) => x.k === "state:notifv2");
    expect(notifv2.length).toBeGreaterThan(0);
    const alles = JSON.stringify(notifv2.map((x) => x.v));
    expect(alles).toContain("f-1");
    expect(alles).toContain("f-2");
    expect(alles).not.toMatch(/anrufen|1701234567/);
  });
  it("ohneAnrufFelder rend le même objet quand il n'y a rien à retirer", () => {
    const n = { id: "x" };
    expect(ohneAnrufFelder(n)).toBe(n);
  });
});

describe("⑥ la cloche entière", () => {
  it("NotificationCenter monte le bouton à côté de « Kontakt öffnen »", () => {
    const n = zeileAlsMeldung(zeile({ anrufen_ma: "ma-a01" }));
    const html = renderToStaticMarkup(<AnrufStammdaten.Provider value={SD}>
      <NotificationCenter list={[n]} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onClose={() => {}} />
    </AnrufStammdaten.Provider>);
    expect(html).toContain("📞 Erster Melder anrufen");
    expect(html).toContain("tel:+491701234567");
    expect(html).toContain("Kontakt öffnen");
  });
  it("NotificationBell : une session MA ne reçoit jamais de Stammdaten", () => {
    const src = fs.readFileSync("src/modules/notifications/components/NotificationBell.jsx", "utf8");
    expect(src).toMatch(/<AnrufStammdaten\.Provider value=\{who && who\.art === "ma" \? null : stammdaten\}>/);
  });
  it("App.jsx : la cloche Dispo reçoit les Stammdaten, la cloche MA jamais", () => {
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    const glocken = app.match(/<NotificationBell [^\n]*/g) || [];
    expect(glocken.filter((z) => /stammdaten=\{data&&data\.stammdaten\}/.test(z))).toHaveLength(1);
    expect(glocken.find((z) => /stammdaten=/.test(z))).toMatch(/who=\{glockeWer\}/);
    expect(glocken.find((z) => /art:"ma"/.test(z))).not.toMatch(/stammdaten/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
