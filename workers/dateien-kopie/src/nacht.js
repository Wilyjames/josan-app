// La nuit des fichiers : le même cœur que le script à la main (speicher-kern.mjs), avec les limites d'un Worker. N'écrase rien ; n'efface que selon la durée réglée (AUFBEWAHREN_TAGE).
import { aufraeumen, kopieren, supabaseQuelle } from "../../../scripts/sicherung/speicher-kern.mjs";

// Un Worker a un nombre d'appels et une mémoire bornés : au plus 250 fichiers par nuit (le reste la nuit suivante), 20 Mo par fichier.
export const HOECHSTENS = 250, GRENZE = 20 * 1024 * 1024;

export function r2Fach(fach) {
  return {
    entfernen: (n) => fach.delete(n),
    async lesen(n) { const o = await fach.get(n); return o ? new Uint8Array(await o.arrayBuffer()) : null; },
    async legen(n, b) { const r = await fach.put(n, b, { onlyIf: new Headers({ "If-None-Match": "*" }), httpMetadata: { contentType: "application/octet-stream" } }); if (r === null) throw new Error("schon da"); },
    async liste(prefix) { const aus = []; let cursor; do { const s = await fach.list({ prefix, cursor }); for (const o of s.objects) aus.push(o.key); cursor = s.truncated ? s.cursor : null; } while (cursor); return aus; },
  };
}

export async function nachtDateien({ ref, konto, fach, tage = 0, oeffentlich, jetzt = new Date(), hoechstens = HOECHSTENS, grenze = GRENZE, holen = globalThis.fetch }) {
  if (!/^[a-z]{20}$/.test(ref || "")) throw new Error("SUPABASE_REF fehlt");
  if (!(konto && konto.oeffentlich && konto.email && konto.passwort)) throw new Error("Zugang des Kopie-Kontos fehlt");
  if (!Number.isInteger(tage) || (tage !== 0 && tage < 30)) throw new Error("AUFBEWAHREN_TAGE : 0 oder mindestens 30");
  const quelle = supabaseQuelle(ref, konto, (u, o) => holen(u, o)), ziel = r2Fach(fach);
  const r = await kopieren({ quelle, ziel, oeffentlich, ja: true, lauf: jetzt.toISOString().replace(/[:.]/g, "-"), hoechstens, grenze });
  const alarm = [];
  if (r.fehler) alarm.push(`${r.fehler} Fehler`);
  if (r.zu_gross) alarm.push(`${r.zu_gross} zu groß : von Hand kopieren`);
  if (r.anders_als_die_basis) alarm.push(`${r.anders_als_die_basis} anders als die Datenbank`);
  if (r.fehlt_im_speicher) alarm.push(`${r.fehlt_im_speicher} fehlen im Dateispeicher`);
  if (!r.objekte) alarm.push("keine Dateien gesehen");
  // la conservation seulement après une copie complète et sans alarme
  const ordnung = r.verzeichnis && !alarm.length ? await aufraeumen({ quelle, ziel, tage, jetzt, ja: true }) : null;
  if (ordnung && ordnung.bremse) alarm.push(ordnung.bremse);
  return { ...r, ordnung, alarm };
}
