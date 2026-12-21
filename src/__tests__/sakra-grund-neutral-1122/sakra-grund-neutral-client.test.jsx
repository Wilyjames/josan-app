// ============================================================
//  M8, 22.11.2026 (M3 temps) — BANC CLIENT du motif neutre : l'écran du Sakra (Zeiterfassung sicht="sakra") lu sur la
//  part que rend 20261122100000 sous read_from["sakra:grund_neutral_1122"] = "an" (grundId du collègue = « abwesend »).
//  Les données passent par le chemin réel de l'écran : zeitbefundAus (adapter.js l.270) → zeilenAus (zeiterfassung.js
//  l.250) → ZeiterfassungZeile (Zeiterfassung.jsx l.1278 lecture seule, l.1286 choix du Grund), rendu statique.
//   ① le Sakra, part AN : Dora « Nicht durchgeführt — Abwesend » (lecture seule ET choix), jamais « Krank gemeldet » ;
//   ② celui qui a le droit (la Dispo, sicht="durchfuehrung", ligne entière ; le Sakra sur la part d'aujourd'hui) :
//      « Krank gemeldet », comme avant, octet pour octet ;
//   ③ « abwesend » ne se choisit pas et ne s'écrit pas : pas un des AUSFALL_GRUENDE, refusé par ausfallGrundFehler ;
//   ④ la clé AUS (le serveur ne l'envoie pas) : l'écran d'aujourd'hui, inchangé.
//  SGN_ROT=1 n'a pas de sens ici : le rouge AVANT se lit sur le commit de base (① rouge : « Nicht durchgeführt » nu).
//  Aucun serveur, aucune écriture, aucun montant. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { unpackWeek, setBestaetigungsTor, setDurchfuehrung } from "../../lib/woche.js";
import { zeitbefundAus } from "../../modules/zeitbefund/adapter.js";
import { zeilenAus } from "../../modules/zeitbefund/zeiterfassung.js";
import { ZeiterfassungZeile } from "../../modules/zeitbefund/components/Zeiterfassung.jsx";
import { durchfuehrungLesen, GRUND_NEUTRAL } from "../../modules/zeitbefund/sakraRolleKnoepfe.js";
import { AUSFALL_GRUENDE, ausfallGrundFehler } from "../../modules/durchfuehrung/logic.js";
import { WOCHE_ROH, DIENSTAG, DORA, BERND, TEIL_AUS } from "../sakra-conf2-1122/_sakra-conf2-welt.js";
import { DURCH2, DURCH_AUS2, DURCH_AN2, neutral, NEUTRAL } from "./_sakra-grund-welt.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur({ name: "Sakra (erfunden)", drole: "" }); setSchreibRechteAktuell(null);
});
afterEach(() => { setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null); });

/** Les lignes de l'écran, lues sur une carte state:durchfuehrung donnée. */
function zeilen(durch, sicht) {
  const conf2 = TEIL_AUS["state:conf2"];
  setBestaetigungsTor({ conf: {}, conf2 });
  setDurchfuehrung(durch);
  const week = unpackWeek(JSON.parse(JSON.stringify(WOCHE_ROH)));
  const befunde = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: durch, antraege: [], conf: conf2, week });
  return zeilenAus({ zeitbefunde: befunde, klaerungen: [], sicht, heute: DIENSTAG, ...(sicht === "sakra" ? { eigenesTeam: "Baustelle A" } : {}) }) || [];
}
const zeileVon = (liste, p) => liste.find((r) => r.person.name === p.name);
/** La cellule Durchführung d'une ligne rendue (rolleAus = lecture seule du Sakra ; sinon le choix). */
function zelle(z, sicht, rolleAus) {
  const html = renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
    h("table", null, h("tbody", null, h(ZeiterfassungZeile, { z, darf: false, refus: "", laeuft: false, sicht, zelle: "", setZelle: () => {}, rolleAus,
      offen: "", setOffen: () => {}, onPraesenz: () => {}, onIst: () => {}, onDurchfuehrung: () => {}, onKorrektur: () => {},
      onHistorie: () => {}, onKlaerung: null, eigeneRolle: "" })))));
  const a = html.indexOf('class="ze-durch');
  return html.slice(a, html.indexOf("</td>", a));
}
/** Le texte affiché par le choix du Grund (le bouton de JosanWahl porte le libellé choisi). */
const grundText = (c) => { const a = c.indexOf('data-anker="ze-durch-grund"'); if (a < 0) return null; const s = c.slice(a); const m = s.match(/<span[^>]*title="([^"]*)"/); return m ? m[1] : null; };
const lesen = (c) => { const m = c.match(/data-anker="ze-durch-lesen">([^<]*)</); return m ? m[1] : null; };

describe("motif neutre · ① l'écran du Sakra sur la part AN : « Abwesend », jamais le vrai motif", () => {
  for (const [nom, teil] of [["n°81 AUS", neutral(DURCH_AUS2)], ["n°81 AN", neutral(DURCH_AN2)]]) {
    it(`${nom} : Dora — lecture seule « Nicht durchgeführt — Abwesend »`, () => {
      const z = zeileVon(zeilen(teil, "sakra"), DORA);
      expect(z.durchfuehrung).toMatchObject({ status: "nicht_durchgefuehrt", grundId: NEUTRAL });
      expect(durchfuehrungLesen(z.durchfuehrung)).toBe("Nicht durchgeführt — Abwesend");
      const c = zelle(z, "sakra", true);
      expect(lesen(c)).toBe("Nicht durchgeführt — Abwesend");
      expect(c).not.toMatch(/Krank/);
    });
    it(`${nom} : Dora et Bernd — le choix du Grund (clé ze:sakra_rolle_knoepfe_aus AUS) montre « Abwesend », pas « — wählen — »`, () => {
      for (const p of [DORA, BERND]) {
        const c = zelle(zeileVon(zeilen(teil, "sakra"), p), "sakra", false);
        expect(grundText(c), p.name).toBe("Abwesend");
      }
    });
  }
});

describe("motif neutre · ② celui qui a le droit voit « Krank gemeldet », comme avant", () => {
  it("la Dispo (sicht « durchfuehrung », ligne entière) : choix « Krank gemeldet » pour Dora, « Nicht erschienen » pour Bernd", () => {
    const l = zeilen(DURCH2, "durchfuehrung");
    expect(grundText(zelle(zeileVon(l, DORA), "durchfuehrung", false))).toBe("Krank gemeldet");
    expect(grundText(zelle(zeileVon(l, BERND), "durchfuehrung", false))).toBe("Nicht erschienen (ohne Abmeldung)");
    expect(durchfuehrungLesen(zeileVon(l, DORA).durchfuehrung)).toBe("Nicht durchgeführt — Krank gemeldet");
  });
  it("le Sakra sur la part d'aujourd'hui (clé AUS) : « Krank gemeldet », lecture seule et choix", () => {
    const z = zeileVon(zeilen(DURCH_AUS2, "sakra"), DORA);
    expect(lesen(zelle(z, "sakra", true))).toBe("Nicht durchgeführt — Krank gemeldet");
    expect(grundText(zelle(z, "sakra", false))).toBe("Krank gemeldet");
  });
});

describe("motif neutre · ③ « abwesend » s'affiche, il ne se choisit pas et ne s'écrit pas", () => {
  it("pas un des AUSFALL_GRUENDE ; ausfallGrundFehler le refuse ; l'option n'apparaît que si la ligne le porte, et désactivée", () => {
    expect(GRUND_NEUTRAL).toEqual({ id: NEUTRAL, label: "Abwesend" });
    expect(AUSFALL_GRUENDE.some((g) => g.id === NEUTRAL)).toBe(false);
    expect(ausfallGrundFehler("nicht_durchgefuehrt", NEUTRAL)).toBe("Unbekannter Grund");
    const mit = zelle(zeileVon(zeilen(neutral(DURCH_AUS2), "sakra"), DORA), "sakra", false);
    const ohne = zelle(zeileVon(zeilen(DURCH_AUS2, "sakra"), DORA), "sakra", false);
    expect(ohne).not.toMatch(/Abwesend/);
    expect(grundText(mit)).toBe("Abwesend");
  });
});

describe("motif neutre · ④ clé AUS : l'écran d'aujourd'hui, au caractère près", () => {
  it("sans « abwesend » venu du serveur, aucune cellule Durchführung (Sakra, Dispo ; lecture seule et choix) ne le montre : rien ne naît côté client", () => {
    for (const sicht of ["sakra", "durchfuehrung"]) {
      for (const p of [DORA, BERND]) {
        const z = zeileVon(zeilen(sicht === "sakra" ? DURCH_AUS2 : DURCH2, sicht), p);
        expect(z.durchfuehrung.grundId).not.toBe(NEUTRAL);
        for (const r of [true, false]) expect(zelle(z, sicht, r)).not.toMatch(/Abwesend/);
      }
    }
  });
});
