// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) ; banc repris de a/parcours-065-1111
// (….rouge.test), assertions inchangées. Les cas titrés « ROUGE — » étaient rouges avant la correction ; ils sont verts.
// En-tête d'origine : ROUGE VOULU : après la décision (genehmigt / abgelehnt) d'un Vorschuss, la cloche « Neuer Vorschuss-Antrag »
// reste chez Geschäftsführung, Lohn, master et Verwaltung, en tête (« → ALS NÄCHSTES ») — à verdir par la
// correction dans src/modules/antraege/repository.js (antragBearbeiten, l. 589-660 : retirer antragGlockenIds(id)
// dès que le statut quitte beantragt/pruefung/rueckfrage).
//
// PARCOURS 065 (Geschäftsführung · Anträge), 11.11.2026, mesuré au navigateur (monde de banc local) :
// le Vorschuss 250,75 € accordé puis refusé par la GF, la cloche ouverte montre toujours
// « → ALS NÄCHSTES · Neuer Vorschuss-Antrag » avec « Öffnen » vers une carte qui n'a plus rien à décider.
// La règle de la maison (§11.1, en-tête de notifications/aufraeumen.js) : « la notification disparaît quand le
// problème est résolu » — et « le retrait unitaire est déjà branché » ; il manque ici.
// Banc de COMPORTEMENT : le vrai dépôt démo, le vrai magasin de cloches.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../modules/antraege/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const GF = { art: "dispo", drole: "chefin" };
const LOHN = { art: "dispo", drole: "lohn" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
  setVerlaufAkteur({ name: "GF Test", drole: "chefin" });
});
afterEach(() => setVerlaufAkteur(null));

const neuerVorschuss = () => sonstigeAntraegeRepository.antragStellen({
  mitarbeiterId: "m1", name: "Erfunden Eins", typ: "vorschuss", betrag: 250.75, grund: "Kaution" });
const offeneAntragGlocken = async (who, id) =>
  (await notificationsRepository.list(who)).filter((n) => String(n.id).split(":")[0] === "antrag" && String(n.id).split(":")[1] === id);

describe("PARCOURS 065 · G1 — la cloche « Neuer Vorschuss-Antrag » survit à la décision", () => {
  it("TÉMOIN (vert) — tant que le Vorschuss attend, la GF et le Lohn ont leur cloche", async () => {
    const a = await neuerVorschuss();
    expect((await offeneAntragGlocken(GF, a.id)).length).toBeGreaterThan(0);
    expect((await offeneAntragGlocken(LOHN, a.id)).length).toBeGreaterThan(0);
  });

  it("ROUGE — accordé par la GF : plus aucune cloche « Neuer Vorschuss-Antrag » chez la GF ni chez le Lohn", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "", bearbeitetVon: "chefin" });
    expect((await offeneAntragGlocken(GF, a.id)).map((n) => n.titel), "GF : rien à décider").toEqual([]);
    expect((await offeneAntragGlocken(LOHN, a.id)).map((n) => n.titel), "Lohn : rien à décider").toEqual([]);
  });

  it("ROUGE — refusé par la GF (avec motif) : plus aucune cloche « Neuer Vorschuss-Antrag »", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "Bitte mit Lohn klären", bearbeitetVon: "chefin" });
    expect((await offeneAntragGlocken(GF, a.id)).map((n) => n.titel)).toEqual([]);
    expect((await offeneAntragGlocken(LOHN, a.id)).map((n) => n.titel)).toEqual([]);
  });

  it("TÉMOIN (vert) — « In Prüfung » ne tranche rien : la cloche reste", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "pruefung", notiz: "", bearbeitetVon: "chefin" });
    expect((await offeneAntragGlocken(GF, a.id)).length).toBeGreaterThan(0);
  });
});
