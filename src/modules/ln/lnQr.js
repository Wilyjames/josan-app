// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE QR DU LN « INFRAGO BÜRO » (clé ln:projekt_buero_1203, variante Büro seule).
//
//  Un petit QR (≈ 18 mm) dans la marge du bas, HORS du cadre Infrago, l'identifiant en clair dessous.
//  Contenu : `JOSAN-LN:<id>:v<version>` — aucune donnée de personne, aucune URL.
//  Au retour (le PDF signé du Bauüberwacher déposé au Postfach) : le QR lu rattache la pièce à CE LN par le
//  chemin de retour existant (`dokumentAblage.rueckgabe`) ; le LN-Manager confirme ensuite d'un clic
//  « Unterschrift Bauüberwacher vorhanden ✓ » (le geste existant « Als unterschrieben anerkennen »).
//  Aucun QR lisible → la Zuordnung manuelle d'aujourd'hui ; jamais deviné. Une version qui n'est pas la
//  version en vigueur → dit, et rien n'est rattaché ni confirmé d'office.
//
//  La partie PURE (texte, lecture, rattachement, matrice) se mesure sans navigateur ; `lnQrAusDatei` lit une
//  pièce dans le navigateur (pdf.js déjà chargé par l'app + jsqr déjà présent : aucune dépendance neuve).
// ============================================================
import QRCode from "qrcode";
import { aktuelleVersion, normDokument } from "../../lib/dokument/objekt.js";
import { lnNummerParse, LN_NUMMER_FELD } from "./lnNummerKern.js";

export const LN_QR_PRAEFIX = "JOSAN-LN";
export const LN_QR_TEXT = Object.freeze({
  angehaengt: "Rückgabe per QR dem Leistungsnachweis zugeordnet",
  bestaetigen: "Unterschrift Bauüberwacher vorhanden ✓",
  bestaetigt: "Unterschrift Bauüberwacher bestätigt",
  grund: "Unterschrift Bauüberwacher vorhanden (QR-Rückgabe)",
});
const txt = (v) => (v == null ? "" : String(v).trim());
const ID_MUSTER = /^[A-Za-z0-9._-]{1,120}$/;

/** Le texte du QR d'un document, ou null (sans id, ou id hors du jeu de caractères sûr). */
export function lnQrText(dok) {
  const id = txt(dok && dok.id);
  const v = Number(dok && dok.version);
  if (!ID_MUSTER.test(id) || !(v > 0) || !Number.isInteger(v)) return null;
  return `${LN_QR_PRAEFIX}:${id}:v${v}`;
}

/** Le numéro du LN Büro (`<Lettre>-<AAAA>-<NNNN>`, champ `rec.lnNummer` = LN_NUMMER_FELD, repli `felder.lnNr.wert` : ce que lit OF-2), ou null.
 *  La forme est jugée par `lnNummerParse` (lnNummerKern.js, la moitié DB du lot). */
export const LN_NUMMER_MUSTER = /^[A-Z]-\d{4}-\d{4,}$/;
export function lnNummerVon(dok) {
  const n = txt(dok && dok[LN_NUMMER_FELD]);
  if (lnNummerParse(n)) return n;
  const f = dok && dok.felder && dok.felder.lnNr;   // le même repli qu'OF-2 : felder.lnNr.wert
  const w = txt(f && typeof f === "object" ? f.wert : f);
  return lnNummerParse(w) ? w : null;
}

/** Le texte lisible SOUS le QR : « F-2026-0001 · v1 » quand le numéro existe, sinon « <id>:v<version> ».
 *  Le QR lui-même garde toujours l'id technique. */
export function lnQrUnterschrift(dok) {
  const t = lnQrText(dok);
  if (!t) return null;
  const nr = lnNummerVon(dok);
  return nr ? `${nr} · v${Number(dok.version)}` : t.slice(LN_QR_PRAEFIX.length + 1);
}

/** DokumentAnsicht › Rückgabe (décision M3) : un QR « JOSAN-LN » d'un AUTRE LN ou d'une autre version que le
 *  document ouvert → un AVERTISSEMENT seul (rien n'est bloqué, le rattachement reste celui d'aujourd'hui).
 *  Pas de QR, QR étranger, ou le même LN dans la même version → null. */
export function lnQrRueckgabeWarnung(qr, dok) {
  if (!qr || !dok) return null;
  const id = txt(dok.id), v = Number(dok.version);
  if (qr.id === id && Number(qr.version) === v) return null;
  return qr.id === id
    ? `Achtung: Der QR-Code der Datei gehört zur Fassung v${qr.version}, geöffnet ist v${v}.`
    : `Achtung: Der QR-Code der Datei gehört zu einem anderen Leistungsnachweis (${qr.id} · v${qr.version}).`;
}

/** Lit un texte de QR : { id, version } ou null (tout autre QR, y compris celui du matériel). */
export function lnQrLesen(text) {
  const m = /^JOSAN-LN:([A-Za-z0-9._-]{1,120}):v([1-9]\d{0,5})$/.exec(txt(text));
  return m ? { id: m[1], version: Number(m[2]) } : null;
}

/** Le rattachement d'un QR lu aux documents rangés :
 *   { art: "treffer", dokument }                      la version du QR est celle en vigueur ;
 *   { art: "version_abweichend", dokument, aktuell, text }  connue, mais pas la version en vigueur ;
 *   { art: "zuordnen", grund }                        pas de QR, QR étranger, document inconnu → Zuordnung manuelle. */
export function lnQrZuordnung(qr, dokumente) {
  if (!qr || !txt(qr.id)) return { art: "zuordnen", grund: "kein_qr" };
  const liste = (Array.isArray(dokumente) ? dokumente : []).map(normDokument).filter(Boolean);
  const dok = liste.find((d) => d.id === qr.id) || null;
  if (!dok) return { art: "zuordnen", grund: "unbekanntes_dokument" };
  const aktuell = aktuelleVersion(liste, dok.wurzel || dok.id);
  if (!aktuell || aktuell.id !== dok.id || Number(dok.version) !== Number(qr.version)) {
    const av = aktuell ? aktuell.version : null;
    return { art: "version_abweichend", dokument: dok, aktuell,
      text: `QR-Code: Fassung v${qr.version} — aktuelle Fassung: ${av ? "v" + av : "unbekannt"}. Nicht automatisch zugeordnet.` };
  }
  return { art: "treffer", dokument: dok };
}

/** La matrice du QR (correction M) : { groesse, dunkel(zeile, spalte) }. */
export function lnQrMatrix(text) {
  const q = QRCode.create(txt(text), { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  return { groesse: n, dunkel: (r, c) => !!q.modules.get(r, c) };
}

/** Lit le QR « JOSAN-LN » d'une pièce déposée (`{ type, data: dataURL }` de prepFile), dans le navigateur :
 *  PDF → chaque page rendue par pdf.js sur un canvas ; image → le canvas directement ; puis jsqr.
 *  Rend le texte du premier QR « JOSAN-LN » trouvé, ou null (rien de lisible : la Zuordnung manuelle). */
export async function lnQrAusDatei(datei, { win = typeof window !== "undefined" ? window : null } = {}) {
  try {
    if (!win || !win.document || !datei || !txt(datei.data)) return null;
    const { default: jsQR } = await import("jsqr");
    const lesen = (canvas) => {
      const ctx = canvas.getContext("2d");
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const r = jsQR(img.data, img.width, img.height);
      return r && lnQrLesen(r.data) ? r.data : null;
    };
    const daten = txt(datei.data);
    if (/^data:application\/pdf/i.test(daten) || /pdf/i.test(txt(datei.type))) {
      const { pdfjsLaden } = await import("../../lib/pdfjsLaden.js");
      const pdfjs = await pdfjsLaden();
      const roh = Uint8Array.from(win.atob(daten.split(",")[1] || ""), (c) => c.charCodeAt(0));
      const doc = await pdfjs.getDocument({ data: roh }).promise;
      for (let i = 1; i <= Math.min(doc.numPages, 6); i += 1) {
        const page = await doc.getPage(i);
        const vp = page.getViewport({ scale: 3 });
        const canvas = win.document.createElement("canvas");
        canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport: vp, canvas }).promise;
        const t = lesen(canvas);
        if (t) return t;
      }
      return null;
    }
    if (/^data:image\//i.test(daten)) {
      const bild = await new Promise((ok, nein) => { const b = new win.Image(); b.onload = () => ok(b); b.onerror = nein; b.src = daten; });
      const canvas = win.document.createElement("canvas");
      canvas.width = bild.naturalWidth || bild.width; canvas.height = bild.naturalHeight || bild.height;
      canvas.getContext("2d").drawImage(bild, 0, 0);
      return lesen(canvas);
    }
    return null;
  } catch { return null; }
}

/** Le dépôt d'un retour au Postfach, QR d'abord. `lesen` = lnQrAusDatei (remplaçable au banc).
 *  { art: "treffer", dokument, r }  rattaché par la porte existante `ablage.rueckgabe` ;
 *  { art: "version_abweichend", text }  rien rattaché (l'appelant le dit puis suit le chemin manuel) ;
 *  { art: "zuordnen" }  chemin manuel d'aujourd'hui. */
export async function lnQrRueckgabeVersuchen({ datei, dokumente, ablage, von = null, lesen = lnQrAusDatei } = {}) {
  const z = lnQrZuordnung(lnQrLesen(await lesen(datei)), dokumente);
  if (z.art !== "treffer") return z;
  const d = z.dokument;
  const r = await ablage.rueckgabe(d.id, { datei, woche: txt(d.zeitraum && d.zeitraum.woche), version: d.version, von });
  return { art: "treffer", dokument: d, r };
}
