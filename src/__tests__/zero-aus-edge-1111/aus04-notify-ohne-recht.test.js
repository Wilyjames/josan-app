// ============================================================
//  ZERO-AUS edge · AUS-04 (audit serveur 11.11.2026) — un profil Disposition
//  SANS AUCUN DROIT (rollen_von → aucune ligne role_permissions) diffusait à
//  `ma:*` ou à `konto:<autre>` en kritisch. Critère = celui du retrait.
//  Interrupteur app_config read_from["notify.ohne_recht_nur_eigene"] :
//   · AUS (ou illisible) : comme aujourd'hui ;
//   · EIN : `ma:*` (toute prio) et `konto:<autre>` en kritisch → 403 lisible ;
//           son propre konto, `dispo`, konto:<autre> en info : comme avant ;
//           un profil Dispo AVEC droits : comme avant.
//  Joue le code LIVRÉ (harnais m2-s-edge). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { ladeFunktion, anfrage, ENV } from "../m2-s-edge/_welt.js";

const uid = (n) => "abababab-abab-4bab-8bab-" + String(n).padStart(12, "0");
const LEER = uid(1), VOLL = uid(2), ANDERER = uid(3);
const EIN = { "notify.ohne_recht_nur_eigene": "ein" };

function welt({ schalter = {}, configFehler = false, rollenFehler = false } = {}) {
  const profile = {
    [LEER]: { id: LEER, aktiv: true, role: "disposition", mitarbeiter_id: null },
    [VOLL]: { id: VOLL, aktiv: true, role: "disposition", mitarbeiter_id: null },
  };
  const rollen = { [LEER]: ["testrolle_ohne_zeilen"], [VOLL]: ["einsatzleiter"] };
  const w = { env: ENV, jwts: { "J-LEER": LEER, "J-VOLL": VOLL } };
  w.tabellen = {
    profiles: async (a) => {
      const perId = a.filter.find((f) => f.startsWith("eq id "));
      if (a.einzel && perId) return { data: [profile[perId.slice(6)]].filter(Boolean) };
      return { data: [{ id: ANDERER }, { id: uid(4) }] };
    },
    notifications: async () => ({ data: null, count: 0 }),
    app_config: async () => (configFehler ? { error: { message: "x" } } : { data: [{ value: { ...schalter } }] }),
    role_permissions: async (a) => {
      const inF = a.filter.find((f) => f.startsWith("in rolle "));
      const gefragt = inF ? JSON.parse(inF.slice(9)) : [];
      return { data: gefragt.includes("einsatzleiter") ? [{ rolle: "einsatzleiter" }] : [] };
    },
  };
  w.rpc = {
    notification_upsert: async () => ({ data: "id" }),
    rollen_von: async (a) => (rollenFehler ? { error: { message: "x" } } : { data: rollen[a.p_uid] || [] }),
  };
  return w;
}
const avis = (o = {}) => ({ titel: "Banc-Titel", text: "Banc-Text", typ: "nachricht", id: "banc-aus04", ...o });
const ruf = async (w, body, jwt) => (await ladeFunktion("notify"))(w)(anfrage(avis(body), { jwt }));
const geschrieben = (w) => w.log.filter((l) => l.art === "rpc" && l.name === "notification_upsert").length;

describe("AUS-04 · interrupteur AUS : comme aujourd'hui", () => {
  it("Dispo sans droit → ma:* et konto:<autre> kritisch : 200", async () => {
    for (const w of [welt(), welt({ schalter: { "notify.ohne_recht_nur_eigene": "aus" } }), welt({ schalter: EIN, configFehler: true })]) {
      expect((await ruf(w, { an: "ma:*", prioritaet: "kritisch" }, "J-LEER")).status).toBe(200);
      expect((await ruf(w, { an: "konto:" + ANDERER, prioritaet: "kritisch" }, "J-LEER")).status).toBe(200);
    }
  });
});

describe("AUS-04 · interrupteur EIN", () => {
  it("Dispo sans droit → ma:* (info comme kritisch) : 403 lisible, rien écrit", async () => {
    for (const prioritaet of ["info", "kritisch"]) {
      const w = welt({ schalter: EIN });
      const r = await ruf(w, { an: "ma:*", prioritaet }, "J-LEER");
      expect(r.status).toBe(403);
      const j = await r.json();
      expect(j.grund).toBe("ohne_recht");
      expect(j.error).toMatch(/keine Rechte/);
      expect(geschrieben(w)).toBe(0);
    }
  });
  it("Dispo sans droit → konto:<autre> kritisch : 403 ; en info : 200", async () => {
    const w = welt({ schalter: EIN });
    expect((await ruf(w, { an: "konto:" + ANDERER, prioritaet: "kritisch" }, "J-LEER")).status).toBe(403);
    expect(geschrieben(w)).toBe(0);
    expect((await ruf(w, { an: "konto:" + ANDERER, prioritaet: "info" }, "J-LEER")).status).toBe(200);
  });
  it("Dispo sans droit → son propre konto kritisch, dispo kritisch : 200", async () => {
    const w = welt({ schalter: EIN });
    expect((await ruf(w, { an: "konto:" + LEER, prioritaet: "kritisch" }, "J-LEER")).status).toBe(200);
    expect((await ruf(w, { an: "dispo", prioritaet: "kritisch" }, "J-LEER")).status).toBe(200);
  });
  it("rollen_von en erreur = sans droit (même critère que le retrait) : 403", async () => {
    const w = welt({ schalter: EIN, rollenFehler: true });
    expect((await ruf(w, { an: "ma:*" }, "J-VOLL")).status).toBe(403);
  });
  it("Dispo AVEC droits → ma:* kritisch, konto:<autre> kritisch : 200", async () => {
    const w = welt({ schalter: EIN });
    expect((await ruf(w, { an: "ma:*", prioritaet: "kritisch" }, "J-VOLL")).status).toBe(200);
    expect((await ruf(w, { an: "konto:" + ANDERER, prioritaet: "kritisch" }, "J-VOLL")).status).toBe(200);
  });
});
