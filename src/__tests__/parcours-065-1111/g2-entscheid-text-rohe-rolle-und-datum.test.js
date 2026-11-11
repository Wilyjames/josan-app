// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) ; banc repris de a/parcours-065-1111
// (….rouge.test), assertions inchangées. Les cas titrés « ROUGE — » étaient rouges avant la correction ; ils sont verts.
// En-tête d'origine : ROUGE VOULU : la cloche de décision du Mitarbeiter dit « (chefin) » (identifiant technique, et rien d'autre
// quand la GF accorde sans notiz : le texte entier est « (chefin) ») ; la cloche « vom Lohn abziehen » dit
// « fällig 2026-11-15 » (date ISO brute) — à verdir par la correction dans src/modules/antraege/repository.js
// l. 600-606 (antragBearbeiten), l. 1003-1007 (genehmigungZuruecknehmen), l. 658-659 et l. 1219-1220.
//
// PARCOURS 065 (Geschäftsführung · Anträge), 11.11.2026, lu dans state:notifv2 du monde de banc après le clic
// « Genehmigen » de la GF sur un Vorschuss de 250,75 € :
//   ma:dorian-hellmann  « Vorschuss-Antrag genehmigt » | « (chefin)»
//   dispo:lohn          « Vorschuss genehmigt — vom Lohn abziehen » | « … — 250,75 € · fällig 2026-11-15 »
// Attendu : le nom du profil tel que l'écran le montre (DROLE_LABEL : « Geschäftsführung ») et la date
// au format de l'écran (« 15.11.2026 », berlinDatum).
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../../modules/antraege/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";

const MA = { art: "ma", id: "m1" };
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
const entscheid = async (id) => (await notificationsRepository.list(MA)).find((n) => n.id === "antrag-entscheid:" + id);

describe("PARCOURS 065 · G2 — les mots des cloches d'un Vorschuss décidé par la GF", () => {
  it("TÉMOIN (vert) — le Mitarbeiter reçoit bien sa cloche de décision", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "", bearbeitetVon: "chefin" });
    const n = await entscheid(a.id);
    expect(n && n.titel).toBe("Vorschuss-Antrag genehmigt");
  });

  it("ROUGE — accordé sans notiz : le texte nomme « Geschäftsführung », jamais l'identifiant « chefin »", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "", bearbeitetVon: "chefin" });
    const t = String((await entscheid(a.id)).text);
    expect(t).not.toMatch(/\bchefin\b/);
    expect(t).toContain("Geschäftsführung");
    expect(t, "pas d'espace en tête").toBe(t.trim());
  });

  it("ROUGE — refusé avec motif : « Begründung: … (Geschäftsführung) »", async () => {
    const a = await neuerVorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "abgelehnt", notiz: "Bitte mit Lohn klären", bearbeitetVon: "chefin" });
    const t = String((await entscheid(a.id)).text);
    expect(t).toContain("Begründung: Bitte mit Lohn klären.");
    expect(t).not.toMatch(/\bchefin\b/);
  });

  it("ROUGE — « vom Lohn abziehen » porte l'échéance au format de l'écran (TT.MM.JJJJ)", async () => {
    const a = await neuerVorschuss();
    const neu = await sonstigeAntraegeRepository.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "", bearbeitetVon: "chefin" });
    const n = (await notificationsRepository.list(LOHN)).find((x) => String(x.id).startsWith("antrag-lohn:" + a.id));
    expect(n, "la cloche du Lohn existe").toBeTruthy();
    expect(neu.abzugFaellig).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const [y, m, d] = neu.abzugFaellig.split("-");
    expect(n.text).not.toContain(neu.abzugFaellig);
    expect(n.text).toContain(`fällig ${d}.${m}.${y}`);
  });
});
