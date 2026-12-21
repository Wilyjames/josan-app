// u-app1-d (11.11) — repris de l'ancienne a/u-app1-1111 @c82f0b0a41 (non fondu), P002-4 et P062. Rouge sur la prod c074bf6fbd.
// P002-4 : TRANCHÉ sans interrupteur — la porte serveur refuse déjà (42501, décision n° 5) ; la question est celle du Plan maDesign2 (useLnDigitalAn).
// P002-4 (décision n° 5) — l'ancien MaPlan offrait « digital erfasst ✓ » alors que la porte serveur le
// refusait à chaque tap. Attendu : le bouton n'est offert que si `lnMaDigitalErlaubt()` a répondu true.
// TRANCHÉ P062 — `saveIst` enregistrait sans rien demander une Ist-Zeit qui passe minuit alors que la
// Schicht ne le fait pas (Beginn / Ende inversés) ou qui dépasse la borne plausible. Attendu : l'app
// demande (« So speichern? »), elle ne bloque pas — la même règle `istRueckfrage` que Zeiterfassung.jsx.
import { describe, it, expect } from "vitest";
import { APP, zeileNr, ausfuehren, klammerAb } from "../lot-c-app-1111/_app.js";
import { istRueckfrage } from "../../modules/zeitbefund/zeiterfassung.js";

describe("u-app1-d · P002-4 — M3 08.12 : « digital erfasst ✓ » retiré (ordre de la propriétaire : digital n'existe plus)", () => {
  it("l'ancien MaPlan n'offre plus le bouton, et n'écrit plus « digital »", () => {
    const tout = APP.join("\n");
    expect(tout).not.toContain('{tt("digital erfasst ✓")}</button>');
    expect(tout).not.toContain("lnDigitalOk&&<button");
    expect(tout).not.toContain('[key]:{st:"digital"');
  });
});

describe("u-app1-d · TRANCHÉ P062 — saveIst demande avant d'enregistrer une Ist-Zeit improbable", () => {
  const a = zeileNr("const saveIst=async(e,dd,von,bis)=>{");
  const kopf = APP.slice(a, a + 2).join("\n");   // la garde nurLesen + la ligne HH:MM (et la question)
  async function saveIst(e, von, bis, antwort) {
    const fragen = [], toasts = [];
    const fn = ausfuehren(`${kopf}\n return "weiter"; };\nreturn saveIst;`, {
      nurLesen: false, sperrHinweis: () => "gesperrt", istHM: (x) => /^\d\d:\d\d$/.test(x), toast: (t) => { toasts.push(t); return "toast"; }, tt: (x) => x,
      istRueckfrage, frage: async (o) => { fragen.push(o); return antwort; },
    });
    return { r: await fn(e, null, von, bis), fragen, toasts };
  }
  const tag = { von: "07:00", bis: "15:00" };
  it("15:00 → 07:00 pour une Schicht 07:00–15:00 : on demande ; « non » n'enregistre rien", async () => {
    const { r, fragen } = await saveIst(tag, "15:00", "07:00", false);
    expect(fragen.length).toBe(1);
    expect(fragen[0].text).toBe(istRueckfrage(tag, "15:00", "07:00"));
    expect(fragen[0].okLabel).toBe("So speichern");
    expect(r).toBe(false);   // AUDIT2-1113 PATCH-A2-ma-19 (OUI M1 08:29Z) : « non » → saveIst le dit (false) ; rien n'est enregistré (les attentes ci-dessus)
  });
  it("« So speichern » : la saisie continue (l'app ne bloque pas)", async () => {
    expect((await saveIst(tag, "15:00", "07:00", true)).r).toBe("weiter");
  });
  it("une Ist-Zeit ordinaire : aucune question", async () => {
    const { r, fragen } = await saveIst(tag, "07:05", "15:10", false);
    expect(fragen).toEqual([]);
    expect(r).toBe("weiter");
  });
  it("une Schicht de nuit au plan : passer minuit ne se demande pas", async () => {
    expect((await saveIst({ von: "20:00", bis: "04:30" }, "20:00", "04:45", false)).fragen).toEqual([]);
  });
  it("le format HH:MM reste vérifié avant", async () => {
    const { r, fragen, toasts } = await saveIst(tag, "7", "15:00", true);
    expect(toasts).toEqual(["Zeiten im Format HH:MM"]); expect(fragen).toEqual([]); expect(r).toBe("toast");
  });
});
