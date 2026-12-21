// ============================================================
//  r33 · Etappe 3 — admin-accounts : QM liest die Zugänge, schreibt nichts.
//
//  Staging-Rundgang 3.2 : QM (Inhaber : alle Menüs nur lesend) bekam von der
//  Edge-Funktion 403. Entscheid der Koordination (a) : `list` öffnet sich über
//  `ansicht.diagnose` (Administrator, QM — System-Health liest dieselbe Liste),
//  NICHT über `ansicht.konto` (das jedes Dispo-Profil trägt). Kein neues Recht.
//  Schreibende Aktionen bleiben 403 ; der Schirm zeigt QM keine Schreibknöpfe.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { darfZugaengeLesen } from "../zugaengeLesen.js";

const EDGE = readFileSync(new URL("../../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

/** Die reine Entscheidung, aus der Edge-Funktion geschnitten und ohne Typen gespielt. */
async function kontoTorAusDerEdge() {
  const von = EDGE.indexOf("// ---- kontoTor");
  const bis = EDGE.indexOf("// ---- /kontoTor");
  expect(von, "der Block kontoTor steht in admin-accounts/index.ts").toBeGreaterThan(0);
  const js = (await transformWithOxc(EDGE.slice(von, bis), "kontoTor.ts", { lang: "ts" })).code
    .replace(/export (const|function) /g, "$1 ");
  return new Function(js + "\nreturn { kontoTor, LESE_AKTIONEN };")();
}

const SCHREIBEND = ["invite", "reinvite", "setRole", "setDroles", "resetPassword", "setActive", "delete"];

describe("die Edge-Entscheidung", async () => {
  const { kontoTor } = await kontoTorAusDerEdge();
  const qm = (action) => kontoTor({ action, isAdmin: false, darfEinladen: false, darfLesen: action === "list" });

  it("QM liest : list → ok", () => {
    expect(qm("list")).toBe("ok");
  });
  it("QM schreibt : jede schreibende Aktion → 403, auch wenn das Leserecht gesetzt wäre", () => {
    for (const a of SCHREIBEND) {
      expect(qm(a), a).toBe("403");
      expect(kontoTor({ action: a, isAdmin: false, darfEinladen: false, darfLesen: true }), a + " mit Leserecht").toBe("403");
    }
  });
  it("Verwaltung lädt ein wie bisher ; ohne jedes Recht : 403", () => {
    expect(kontoTor({ action: "invite", isAdmin: false, darfEinladen: true, darfLesen: false })).toBe("ok");
    expect(kontoTor({ action: "list", isAdmin: false, darfEinladen: false, darfLesen: false })).toBe("403");
    expect(kontoTor({ action: "delete", isAdmin: true, darfEinladen: false, darfLesen: false })).toBe("ok");
  });
  it("die Tür liest ansicht.diagnose — nicht ansicht.konto — und entscheidet über kontoTor", () => {
    expect(EDGE).toContain('rechtFuer("ansicht.diagnose"');
    expect(EDGE).not.toContain('rechtFuer("ansicht.konto"');
    expect(EDGE).toContain("if (kontoTor({ action, isAdmin, darfEinladen, darfLesen }) !== \"ok\")");
  });
});

describe("wer die Zugangsliste lesend sieht", () => {
  afterEach(() => setRechteZeilen([]));
  it("aus role_permissions : Administrator und QM ja, Fahrgemeinschaft nein", () => {
    setRechteZeilen([{ rolle: "administrator", permission: "ansicht.diagnose" },
      { rolle: "qualitaetsmanagement", permission: "ansicht.diagnose" },
      { rolle: "fahrgemeinschaft", permission: "ansicht.konto" }]);
    expect(darfZugaengeLesen("qm")).toBe(true);
    expect(darfZugaengeLesen("master")).toBe(true);
    expect(darfZugaengeLesen("fahrgemeinschaft")).toBe(false);
    expect(darfZugaengeLesen("")).toBe(false);
  });
});

describe("Mein Konto : QM sieht die Liste, aber keine Schreibknöpfe", () => {
  const LESE = '{kontenLesen&&<Sec n="🔐" t="TEAM & ROLLEN"';
  it("die Liste lädt für den Lesenden und hat eine eigene Sektion", () => {
    expect(APP).toContain("const kontenLesen=!isAdmin&&darfZugaengeLesen(drole);");
    // 04.11.2026 · AUD-D01-G1-012 : la même porte, la liste gardée 60 s (lib/kontenCache.js).
    expect(APP).toContain("kontenJetzt.current={darf:isAdmin||kontenLesen,schl:kontenSchl,laden:loadKonten};const kontenAnfordern=useCallback(()=>{kontenGesehen.current=true;const j=kontenJetzt.current;if(!j.darf||kontenAngefragt.current===j.schl)return;kontenAngefragt.current=j.schl;const c=kontenAusCache(j.schl);if(c)setKonten(c);else{setKonten(null);j.laden();}},[]);");   // AUD-D01-G1-012 (2e moitié, 04.11.2026) : même lecture (cache 60 s, droit isAdmin||kontenLesen), déclenchée à l'entrée en vue de TEAM & ROLLEN (SichtAnker) au lieu du montage
    expect(APP).toContain(LESE);
  });
  it("die lesende Sektion trägt keinen Knopf und keinen Klick — nur E-Mail, Rolle, Status", () => {
    const i = APP.indexOf(LESE);
    const sec = APP.slice(i, APP.indexOf("</Sec>", i));
    expect(sec).toContain('data-testid="konto-zugaenge-nur-lesen"');
    expect(sec).toContain("roleKonten.map(p=>");
    expect(sec).not.toMatch(/<button|onClick|openRollen|resetPw|toggleActive|deleteAcc|inviteRole/);
  });
  it("die verwaltende Sektion bleibt die des Administrators (unverändert)", () => {
    expect(APP).toContain('{isAdmin&&<Sec n="🔐" t="TEAM & ROLLEN"');
  });
});
