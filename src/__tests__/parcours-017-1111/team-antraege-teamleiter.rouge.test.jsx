// ROUGE VOULU : dans Team › Anträge, le Teamleiter lit « Du entscheidest: Urlaub / Abwesenheit, Krankmeldung (AU) … » et le compteur « Anträge 3 » compte Urlaub et Krank, alors que l'écran Anträge ne lui donne aucun bouton (décision du 24.10 : il n'écrit plus `abwesenheit`) — à verdir par la correction dans src/modules/dispoteam/komm/kommRubriken.js (l. 218, antragFuerMich) et src/modules/dispoteam/komm/KommRubriken.jsx (l. 109, AntraegePanel)
// ============================================================
//  PARCOURS 017 (11.11.2026) · Teamleiter · Team. Vu dans l'app (monde de banc local, compte
//  teamleiter) : rail « Anträge 3 », panneau « Du entscheidest: Urlaub …, Krankmeldung (AU) … »,
//  « Urlaub: …, Teamleiter, … · Krankmeldung: …, Teamleiter, … » ; l'écran Anträge (App.jsx
//  darfEntscheiden / antragZiel) : « ⏳ Entscheidung: Einsatzleitung · Geschäftsführung ·
//  Administrator », aucun bouton. Deux vérités pour la même question. La source juste est
//  antraege/logic.js antragEntscheidetWirklich (bancs audit1011-*). Données ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { antragFuerMich } from "../../modules/dispoteam/komm/kommRubriken.js";
import { AntraegePanel } from "../../modules/dispoteam/komm/KommRubriken.jsx";
import { antragEntscheidetWirklich } from "../../modules/antraege/logic.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const jetzt = Date.parse("2026-11-11T09:00:00Z");
const A = [
  { id: "u1", typ: "urlaub", name: "Bea Beispiel", status: "eingereicht", erstellt: "2026-11-11T08:00:00Z", von: "2026-11-20", bis: "2026-11-20", detail: "Urlaub" },
  { id: "k1", typ: "krank", name: "Carl Muster", status: "eingereicht", erstellt: "2026-11-11T07:00:00Z", von: "2026-11-11", bis: "2026-11-11", detail: "Krank" },
  { id: "t1", typ: "tausch", name: "Dana Probe", status: "beantragt", erstellt: "2026-11-11T06:00:00Z", detail: "Tausch" },
];
const text = (drole) => renderToStaticMarkup(<AntraegePanel antraege={A} drole={drole} jetzt={jetzt} onOeffnen={() => {}} />).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Parcours 017 · Team › Anträge dit ce que le profil décide VRAIMENT", () => {
  it("① le compteur du rail (antragFuerMich) = la porte de l'écran Anträge (antragEntscheidetWirklich), pour chaque profil et chaque type", () => {
    const ecarts = [];
    for (const d of ALLE_PROFILE) for (const a of A) if (antragFuerMich(a, d) !== antragEntscheidetWirklich(d, a.typ)) ecarts.push(d + "/" + a.typ);
    expect(ecarts).toEqual([]);
  });
  it("② Teamleiter : « Anträge » compte le seul Tausch qu'il décide (1), pas Urlaub ni Krank", () => {
    expect(A.filter((a) => antragFuerMich(a, "teamleiter")).map((a) => a.typ)).toEqual(["tausch"]);
  });
  it("③ Teamleiter : le panneau ne dit pas « Du entscheidest: Urlaub … Krankmeldung » et ne le nomme pas parmi leurs décideurs", () => {
    const t = text("teamleiter");
    const satz = (t.match(/Du entscheidest:[^.]*\./) || [""])[0];
    expect(satz).not.toMatch(/Urlaub|Krankmeldung/);
    expect(t).not.toMatch(/Urlaub[^·]*: [^·]*Teamleiter/);
    expect(t).not.toMatch(/Krankmeldung[^·]*: [^·]*Teamleiter/);
  });
  it("④ témoin : la Geschäftsführung décide toujours Urlaub et Krank, l'Einsatzleitung Krank (rien n'est retiré)", () => {
    expect(antragFuerMich(A[0], "chefin")).toBe(true);
    expect(antragFuerMich(A[1], "chefin")).toBe(true);
    expect(antragFuerMich(A[1], "einsatzleiter")).toBe(true);
    expect(text("chefin")).toMatch(/Du entscheidest:[^.]*Urlaub/);
  });
});
