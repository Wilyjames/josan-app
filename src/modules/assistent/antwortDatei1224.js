// WILY · DIE ANTWORT ALS PDF (A5, 24.12.2026) — was auf dem Schirm steht, kommt aufs Blatt : der Satz, die Zeilen, die Quelle und die Grenze. Nichts dazu, nichts neu gelesen. Der Tipp der Person macht die Datei, nie Wily allein.
import { txt } from "./handelnBueroHilfe.js";

const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** Der Aufbau des Blattes ; ohne Browser prüfbar. */
export function antwortBlatt(f, frage, D) {
  const S = ((f && f.saetze) || []).filter((s) => txt(s && s.text)), kopf = S.find((s) => s.kopf) || S[0], zeilen = S.filter((s) => s !== kopf && s.block), rest = S.filter((s) => s !== kopf && !s.block); const quelle = txt((kopf || {}).quelleText);
  const titel = gross(txt(frage).replace(/[?!.]+$/u, "")) || "Auskunft", teile = zeilen.map((s) => { const m = /^([^:]{2,60}):\s+(.+)$/u.exec(txt(s.text)); return m ? [m[1], m[2]] : [txt(s.text), ""]; }), zwei = teile.some((t) => t[1]);
  return D.neuesDokument({ titel: titel.length > 70 ? `${titel.slice(0, 69)}…` : titel, meta: quelle ? [["Quelle", quelle]] : [], dateiname: `Wily_${titel.replace(/[^\p{L}\d]+/gu, "_").slice(0, 50).replace(/^_+|_+$/gu, "")}.pdf`,
    bloecke: [kopf ? D.textBlock(txt(kopf.text)) : null, teile.length ? D.tabelleBlock({ kopf: zwei ? ["Was", "Angabe"] : ["Eintrag"], zeilen: zwei ? teile : teile.map((t) => [t[0]]), ausrichtung: zwei ? ["l", "l"] : ["l"] }) : null, ...rest.map((s) => D.textBlock(txt(s.text), "hinweis"))] });
}
async function speichern(f, frage) {
  const [D, { pdfBytes }, { dateiAusgeben }] = await Promise.all([import("../../lib/export/dokument.js"), import("../../lib/export/pdf.js"), import("../../lib/dateiAusgabe.js")]); const dok = antwortBlatt(f, frage, D);
  await dateiAusgeben({ blob: new Blob([await pdfBytes(dok)], { type: "application/pdf" }), name: dok.dateiname });
}
/** Verlangt der Satz eine Datei, trägt die Antwort den Knopf dafür. */
export const mitDatei = (f, e, frage) => (f && e && e.alsDatei && f.art === "antwort" ? { ...f, gesten: [{ id: "als-pdf", art: "tun", text: "Als PDF speichern", tun: () => speichern(f, frage) }, ...(f.gesten || [])] } : f);
