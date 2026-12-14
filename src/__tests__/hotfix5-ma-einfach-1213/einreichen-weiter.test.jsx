// ============================================================
//  J2 · 13.12.2026 (Z1, concept ch. 6) — après un Einreichen : « wer bearbeitet / was passiert jetzt ».
//   ① chaque statut a sa phrase (le statut du serveur, rien d'inventé) ; qui décide = antragZiel(typ).entscheiden ;
//   ② la Krankmeldung n'en a pas (santé) ; aucun mot de bureau ;
//   ③ clé AUS : la carte « Gesendet » d'hier, octet pour octet ; AN : une ligne de plus sous la carte.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { wasPassiertJetzt } from "../../modules/maTeamB1/wasPassiertJetzt.js";
import { gesendetGruppen } from "../../modules/maTeamB1/gesendetGruppen.js";
import TeamGesendet from "../../modules/maTeamB1/TeamGesendet.jsx";
import { antragZiel } from "../../modules/antraege/logic.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { BUERO_WOERTER } from "../../modules/maHeute/components/DeinStand.jsx";

const A = [
  { id: "u1", typ: "urlaub", status: "eingereicht", von: "2026-12-21", bis: "2026-12-23", name: "Enno", erstellt: "2026-12-13T08:00:00Z" },
  { id: "u2", typ: "urlaub", status: "genehmigt", von: "2026-11-02", name: "Enno", erstellt: "2026-11-01T08:00:00Z" },
  { id: "t1", typ: "tausch", status: "kollege", name: "Enno", erstellt: "2026-12-12T08:00:00Z" },
  { id: "s1", typ: "sonstige", status: "rueckfrage", name: "Enno", erstellt: "2026-12-11T08:00:00Z", bearbeitungNotiz: "Welche Größe?" },
  { id: "v1", typ: "vorschuss", status: "abgelehnt", name: "Enno", erstellt: "2026-12-10T08:00:00Z", bearbeitungNotiz: "Erst nächsten Monat" },
  { id: "k1", typ: "krank", status: "eingereicht", von: "2026-12-13", name: "Enno", erstellt: "2026-12-13T06:00:00Z" },
];
const ich = (a) => a.name === "Enno";
const an = (v) => schalterLeserSetzen(() => (v ? { "ma:zwilling_einfach_1213": "an" } : {}));
afterEach(() => schalterLeserSetzen(null));

describe("① une phrase par statut", () => {
  it("gesendet : chez qui, qui décide (les profils qui décident vraiment), et « Du bekommst hier Bescheid »", () => {
    const wer = antragZiel("urlaub").entscheiden.map((d) => DROLE_LABEL[d]);
    const s = wasPassiertJetzt(A[0]);
    expect(s.startsWith("Entscheidet: ")).toBe(true);   // « An <Stelle> » est déjà sur la carte
    expect(s).toMatch(/oder Administrator\. Du bekommst hier Bescheid\.$/);   // l'administrateur en dernier
    for (const w of wer) expect(s).toContain(w);
    expect(s.endsWith("Du bekommst hier Bescheid.")).toBe(true);
  });
  it("kollege, rückfrage, genehmigt, abgelehnt : la suite en une phrase", () => {
    expect(wasPassiertJetzt(A[2])).toMatch(/^Wartet auf die Zusage deines Kollegen\./);
    expect(wasPassiertJetzt(A[3])).toBe("Rückfrage — bitte im Team antworten. Danach geht es weiter.");
    expect(wasPassiertJetzt(A[1])).toBe("Genehmigt — die Tage sind für dich frei. Nichts mehr zu tun.");
    expect(wasPassiertJetzt(A[4])).toBe("Abgelehnt — Fragen dazu? Schreib im Team.");
    expect(wasPassiertJetzt({ typ: "urlaub", status: "pruefung" })).toMatch(/^Wird gerade geprüft \(.+\)\. Du bekommst hier Bescheid\.$/);
  });
});

describe("② santé et mots", () => {
  it("Krankmeldung : aucune phrase ; rien d'inconnu ne casse", () => {
    expect(wasPassiertJetzt(A[5])).toBe(null);
    expect(wasPassiertJetzt(null)).toBe(null);
    expect(wasPassiertJetzt({ typ: "zzz", status: "eingereicht" })).toBe("Du bekommst hier Bescheid.");
  });
  it("aucun mot de bureau, aucun code", () => {
    for (const a of A) { const s = wasPassiertJetzt(a) || ""; for (const b of BUERO_WOERTER) expect(s, b).not.toContain(b); expect(s).not.toMatch(/undefined|null|_/); }
  });
});

describe("③ la clé", () => {
  it("AUS : gesendetGruppen et la carte sont ceux d'hier (aucun champ « weiter »)", () => {
    an(false);
    const g = gesendetGruppen(A, ich);
    expect(g.flatMap((x) => x.eintraege).some((k) => "weiter" in k)).toBe(false);
    expect(renderToStaticMarkup(createElement(TeamGesendet, { gruppen: g }))).not.toContain("ma-team-b1.weiter");
  });
  it("AN : une ligne par envoi (sauf Krank), visible sous la carte", () => {
    an(true);
    const g = gesendetGruppen(A, ich);
    const k = g.flatMap((x) => x.eintraege);
    expect(k.filter((x) => x.weiter).map((x) => x.id).sort()).toEqual(["s1", "t1", "u1", "u2", "v1"]);
    const h = renderToStaticMarkup(createElement(TeamGesendet, { gruppen: g }));
    expect((h.match(/data-anker="ma-team-b1.weiter"/g) || []).length).toBe(5);
    expect(h).toContain("Du bekommst hier Bescheid.");
  });
});
