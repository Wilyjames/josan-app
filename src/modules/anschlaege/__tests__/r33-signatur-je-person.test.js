// R3.3 · Inhaber-Entscheid — SIGNATUR JE PERSON.
//  Das Büro signierte unter « d: » + VORNAME der Sitzung : zwei Annas im Büro
//  teilten eine Lesebestätigung. Neu : d: + E-Mail. Übergang (Koordinator) :
//  eine alte « d:Vorname »-Signatur gilt nur, wenn der Vorname im Haus
//  eindeutig ist — sonst « bitte erneut bestätigen ».
import { it, expect } from "vitest";
import { dispoLeser, hatGueltigGelesen, ungeleseneAnzahl, offeneLeser, leserAdresse } from "../logic.js";

const profile = {
  "anna.k@josan.de": { drole: "einsatzleiter", name: "Anna Klein" },
  "anna.w@josan.de": { drole: "lohn", name: "Anna Weber" },
  "bert@josan.de": { drole: "einsatzleiter", name: "Bert Sommer" },
};
const Q = { dispoProfile: profile, mitarbeiter: [], droles: ["einsatzleiter", "lohn"] };
const a = { id: "an1", titel: "PSA", text: "…", zielgruppe: ["dispo"], ts: "2026-10-01T08:00:00Z" };

it("die Schlüssel : E-Mail heute, alter Vorname nur wenn eindeutig", () => {
  const anna = dispoLeser({ email: "Anna.K@josan.de", name: "Anna", drole: "einsatzleiter" }, Q);
  expect(anna.id).toBe("d:anna.k@josan.de");
  expect(anna.frueher).not.toContain("d:anna");
  const bert = dispoLeser({ email: "bert@josan.de", name: "Bert", drole: "einsatzleiter" }, Q);
  expect(bert.id).toBe("d:bert@josan.de");
  expect(bert.frueher).toContain("d:bert");
  // ohne E-Mail bleibt alles wie vorher
  expect(dispoLeser({ name: "Bert" }, Q)).toEqual({ id: "d:bert", frueher: [] });
});

it("Anna Weber hat NICHT gelesen, nur weil Anna Klein « d:anna » signiert hat", () => {
  const les = { an1: { "d:anna": "2026-10-02T09:00:00Z" } };
  const w = dispoLeser({ email: "anna.w@josan.de", name: "Anna", drole: "lohn" }, Q);
  expect(hatGueltigGelesen(a, les, [w.id, ...w.frueher])).toBe(false);
  expect(ungeleseneAnzahl([a], les, [w.id, ...w.frueher])).toBe(1);
  // auch Anna Klein muss erneut bestätigen : die alte Signatur ist mehrdeutig
  const k = dispoLeser({ email: "anna.k@josan.de", name: "Anna", drole: "einsatzleiter" }, Q);
  expect(hatGueltigGelesen(a, les, [k.id, ...k.frueher])).toBe(false);
});

it("Bert behält seine alte Signatur ; nach neuer Signatur zählt die E-Mail", () => {
  const b = dispoLeser({ email: "bert@josan.de", name: "Bert", drole: "einsatzleiter" }, Q);
  expect(hatGueltigGelesen(a, { an1: { "d:bert": "2026-10-02T09:00:00Z" } }, [b.id, ...b.frueher])).toBe(true);
  expect(hatGueltigGelesen(a, { an1: { "d:bert@josan.de": "2026-10-02T09:00:00Z" } }, [b.id, ...b.frueher])).toBe(true);
});

it("die Liste « ohne Lesebestätigung » folgt derselben Regel", () => {
  const adr = leserAdresse("dispo:lohn", Q);
  expect(adr.schluessel).not.toContain("d:anna");
  expect(adr.schluessel).toContain("d:anna.w@josan.de");
  expect(leserAdresse("dispo:einsatzleiter", Q).schluessel).toContain("d:bert");
  const les = { an1: { "d:anna": "2026-10-02T09:00:00Z", "d:bert": "2026-10-02T09:00:00Z" } };
  const offen = offeneLeser({ ...a, zielgruppe: ["einsatzleiter", "lohn"] }, les, Q).map((p) => p.an);
  expect(offen).toContain("dispo:lohn");
});

it("die Sitzung trägt die E-Mail, und das Brett signiert über dispoLeser", async () => {
  const { setVerlaufAkteur, verlaufAkteur } = await import("../../../lib/verlauf.js");
  setVerlaufAkteur({ name: "Anna", rolle: "lohn", drole: "lohn", email: "anna.w@josan.de" });
  expect(verlaufAkteur().email).toBe("anna.w@josan.de");
  setVerlaufAkteur({ name: "Bert", rolle: "x", drole: "einsatzleiter" });
  expect(verlaufAkteur().email).toBeUndefined();
  setVerlaufAkteur(null);
  const app = (await import("../../../__tests__/t36/appMitMsgsView.js")).appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)
  // RECALAGE MOTIVÉ — T44 · 41 C8 (décision M6 du 16.11.2026, 17:37Z ; même geste
  // quà `src/lib/__tests__/w3f-fichen-nach-dem-profil.test.js` l.136, qui épinglait
  // le même texte). L'appel porte un champ de plus, le `maId` de l'acteur, derrière
  // la clé `verlauf:akteur_ma_id` (livrée ÉTEINTE). L'assertion d'avant épinglait le
  // TEXTE EXACT jusqu'au `});` final : tout champ ajouté la cassait, même un champ
  // éteint qui ne pose rien. Elle est RECALÉE, pas affaiblie —
  //  · l'e-mail reste ACCROCHÉ à `droles:droleList,` : il ne peut pas avoir
  //    glissé ailleurs dans le fichier (①) ;
  //  · le `});` final reste épinglé, avec ce qui le précède désormais vraiment (②) —
  //    donc un champ ajouté en SILENCE casse encore ce banc, exactement comme avant.
  // Ce que ce banc ne peut pas dire, parce qu'il LIT le source sans l'exécuter : que
  // le champ reste absent sous AUS et n'apparaît que sous AN. Cela est mesuré là où
  // ça s'exécute — `src/__tests__/u-app3-f-1111/verlauf-akteur-buero-maid.test.js`,
  // qui évalue CETTE ligne d'App.jsx avec la clé éteinte puis allumée.
  expect(app).toMatch(/droles:droleList,email:account\?\.email\|\|""/);   // ①
  expect(app).toMatch(/email:account\?\.email\|\|"",\.\.\.\(akteurMaIdAn\(\)\?\{maId:account\?\.mitarbeiter_id\|\|""\}:\{\}\)\}\);/);   // ②
  expect(app).toMatch(/const dl=dispoLeser\(\{email:\(a&&a\.email\)\|\|"",name:n,drole\},\{dispoProfile:dispoProfiles\}\);/);
  expect(app).toMatch(/return \{istDispo:true,drole,id:dl\.id,frueher:dl\.frueher,/);
  expect(app).not.toMatch(/id:n\?\("d:"\+slug\(n\)\):\("drole:"\+drole\)/);
});
