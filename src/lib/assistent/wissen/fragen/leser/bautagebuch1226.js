// S2, 26.12.2026 — DAS BAUTAGEBUCH DER BAUSTELLEN : « Ist der Tagesbericht vom Tunnel von gestern da? » (335 Fragen der Leitung : k24, t22, v22).
// Der Einsatzleiter hat den Schirm (Dokumentation, Einsatzleitung, « Bautagebuch-Einträge der Baustellen ») ; der Tagesbericht des BÜROS (koo-f22) bleibt bei der Leitung. Ein Eintrag gilt für eine Baustelle und einen Tag, wie auf dem Schirm.
import { satz, zahlWort, zeitraum, schichtenIn, tagWort, txt, liste, einmal, nichtGelesen, istOrt } from "../werkzeug.js";
import { rechtOderStandard } from "../../../../rechteSpeicher.js";

const DOKU = { view: "dokumentation" }, PLAN = { view: "plan" }, SCHIRM = ["einsatzleiter", "chefin", "master"], HOECHSTENS = 20;
export const bauZeit = (f) => zeitraum(f, "woche");
const kl = (s) => txt(s).toLowerCase(), nenntSakra = (l) => einmal(l.filter((e) => /sakra|sicherungsaufsicht|(?:^|\s)SA$/i.test(txt(e.funktion))).map((e) => e.name));
export const BAUTAGEBUCH = {
  "dok-f9": {
    titel: "Bautagebuch der Baustellen", quelle: "Dokumentation (Bautagebuch-Einträge der Baustellen)", ansicht: "dokumentation", darf: (d) => SCHIRM.includes(d) && rechtOderStandard("baustellen.write", d, ["master", "chefin", "teamleiter", "einsatzleiter"]), braucht: ["plan", "bautagebuch"],
    leser(x) {
      const q = x.q.bautagebuch, z = bauZeit(x.f), o = { ziel: DOKU, max: HOECHSTENS, grenze: "Das ist das Bautagebuch der Baustellen. Die Tagesberichte des Büros liest die Geschäftsführung." };
      if (!Array.isArray(q)) return nichtGelesen("Bautagebuch", "", DOKU); if (z.von > x.heute) return satz(`${z.wort}: Diese Zeit kommt erst noch.`, [], o);
      const wo = x.f.baustelle ? `${x.f.baustelle}, ${z.wort}` : z.wort, da = liste(q).filter((e) => e.tag >= z.von && e.tag <= z.bis && istOrt(x, e.baustelle)).sort((a, b) => a.tag.localeCompare(b.tag) || a.baustelle.localeCompare(b.baustelle, "de"));
      const hat = new Set(da.map((e) => `${kl(e.baustelle)}|${e.tag}`)), plan = schichtenIn(x, z, { alle: true }).filter((e) => txt(e.baustelle) && e.iso <= x.heute && istOrt(x, e.baustelle)), tage = [...new Map(plan.map((e) => [`${kl(e.baustelle)}|${e.iso}`, e])).entries()].sort((a, b) => a[1].iso.localeCompare(b[1].iso) || txt(a[1].baustelle).localeCompare(txt(b[1].baustelle), "de"));
      const fehlt = tage.filter(([k]) => !hat.has(k)).map(([k, e]) => ({ e, sakra: nenntSakra(plan.filter((p) => `${kl(p.baustelle)}|${p.iso}` === k)) }));
      if (!da.length && !fehlt.length) return satz(`${wo}: Es steht keine Schicht im Plan und kein Eintrag im Bautagebuch.`, [], o);
      const daZeile = (e) => ({ text: `${tagWort(e.tag)}, ${e.baustelle}: da, von ${e.wer || "ohne Namen"}`, ziel: DOKU }), fehltZeile = ({ e, sakra }) => ({ text: `${tagWort(e.iso)}, ${txt(e.baustelle)}: fehlt${e.iso === x.heute ? " noch, der Tag läuft" : ""}${sakra.length ? `, Sakra ${sakra.join(" und ")}` : ""}`, ziel: PLAN });
      if (z.von === z.bis && x.f.baustelle) return da.length ? satz(`${wo}: Ja, der Eintrag im Bautagebuch ist da, von ${da[0].wer || "ohne Namen"}.`, liste(da[0].teile).map((t) => ({ text: t, ziel: DOKU })), o) : satz(`${wo}: Nein, im Bautagebuch fehlt der Eintrag${z.von === x.heute ? " noch" : ""}.${fehlt[0].sakra.length ? ` Schreiben sollte ihn ${fehlt[0].sakra.join(" oder ")}.` : ""}`, [], o);
      if (!fehlt.length) return satz(`${wo}: Es fehlt nichts, ${da.length === 1 ? "der eine Eintrag" : `alle ${da.length} Einträge`} im Bautagebuch ${da.length === 1 ? "ist" : "sind"} da.`, da.map(daZeile), o);
      return satz(`${wo}: ${zahlWort(fehlt.length, "Eintrag fehlt", "Einträge fehlen")} im Bautagebuch, ${da.length ? `${da.length} ${da.length === 1 ? "ist" : "sind"} da` : "noch keiner ist da"}.`, fehlt.map(fehltZeile), o);
    },
  },
};
