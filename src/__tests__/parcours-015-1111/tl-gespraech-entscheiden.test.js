// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) : antragEntscheidetWirklich
// (src/modules/antraege/logic.js:949) exige l'écriture `abwesenheit` pour tout type sauf tausch/vorschuss — la ligne
// « Entscheidet » ne nomme plus le Teamleiter pour Gespräch/Sonstiges. Banc repris de a/parcours-015-1111
// (tl-gespraech-entscheiden.rouge.test.js), assertions inchangées. Le BOUTON de l'écran (App.jsx:13167, :13409) est au Lot C.
// ============================================================
//  PARCOURS 015 (11.11.2026) · Teamleiter · Anträge — F1.
//
//  JOUÉ DANS L'APP (build local, monde de banc PGlite, 390×844) : un
//  Mitarbeiter a demandé un « Mitarbeitergespräch » (typ gespraech, rangé
//  dans state:antraege). Le Teamleiter ouvre Anträge : la ligne porte
//  « → in Prüfung · Genehmigen · Ablehnen ». « Genehmigen » → « Ja,
//  genehmigen » : RIEN. Aucun message, la demande reste « Offen », la
//  console porte une erreur non rattrapée « Keine Berechtigung: Rolle
//  „Teamleiter“ darf im Bereich „Abwesenheiten“ nicht schreiben ».
//
//  CAUSE. Deux juges pour un même geste :
//   · le BOUTON (App.jsx darfEntscheiden l.13167, et sa copie exportée
//     `antragEntscheidetWirklich`, antraege/logic.js l.949) n'exige la porte
//     `abwesenheit` QUE pour urlaub et krank ;
//   · la PORTE qui écrit (`abwesenheitTor`, abwesenheit/repository.js l.311,
//     `torWache("abwesenheit")`) garde TOUTE la clef state:antraege — et le
//     serveur aussi (feldgruppe abwesenheit|zeitbefund|ganz sur
//     state:antraege, 20261108270100 l.482).
//  Le Teamleiter a perdu l'écriture `abwesenheit` le 24.10 (roles.js l.1543) :
//  le bouton lui promet une décision que la porte refuse.
//
//  CE QUE LE BANC MESURE (comportement, pas de regex) : pour chaque profil
//  et chaque type rangé dans state:antraege, si `antragEntscheidetWirklich`
//  dit « oui », la porte doit accepter la décision. Rouge : teamleiter ×
//  gespraech (et sonstige).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell, ALLE_PROFILE } from "../../lib/roles.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";
import { antragEntscheidetWirklich, antragZiel } from "../../modules/antraege/logic.js";

const antrag = (typ) => ({ id: "p015-" + typ, typ, status: "eingereicht", name: "Pia Probe",
  von: "2026-11-12", bis: "2026-11-12", erstellt: "2026-11-11T07:00:00.000Z" });
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };

async function porteAkzeptiert(drole, typ) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet(ABWESENHEIT_KEY, [antrag(typ)]);
  setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole });
  try {
    const r = await abwesenheitTor.entscheiden({ id: "p015-" + typ, status: "genehmigt", schreibe });
    const nachher = (await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === "p015-" + typ);
    return !!(r && r.ok) && nachher.status === "genehmigt";
  } catch { return false; }
}

beforeEach(() => { setDemo(true); setSchreibRechteAktuell(null); });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("Parcours 015 · F1 — le bouton « Genehmigen » et la porte jugent pareil", () => {
  it("① Teamleiter × Mitarbeitergespräch : le bouton est promis, la porte doit accepter", async () => {
    const promis = antragEntscheidetWirklich("teamleiter", "gespraech");
    const ok = await porteAkzeptiert("teamleiter", "gespraech");
    // Soit le bouton n'est pas montré (promis = false), soit la décision passe.
    expect({ promis, ok }, "le Teamleiter clique « Ja, genehmigen » et rien ne se passe").not.toEqual({ promis: true, ok: false });
  });

  it("② tous profils × tous types rangés dans state:antraege : aucune promesse refusée", async () => {
    const faux = [];
    for (const d of ALLE_PROFILE) for (const typ of ["urlaub", "krank", "gespraech", "sonstige"]) {
      if (!antragEntscheidetWirklich(d, typ)) continue;
      if (!await porteAkzeptiert(d, typ)) faux.push(`${d}×${typ}`);
    }
    expect(faux, "profils à qui l'écran montre « Genehmigen » mais que la porte refuse").toEqual([]);
  });

  it("③ la ligne « Entscheidung: … » ne nomme que des profils que la porte laisse passer", async () => {
    const faux = [];
    for (const d of antragZiel("gespraech").entscheiden) if (!await porteAkzeptiert(d, "gespraech")) faux.push(d);
    expect(faux).toEqual([]);
  });
});
