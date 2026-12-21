// L8 P-V2-KANAL-ORT · 21.12.2026 (C3) — le pied du lieu « Kommunikation » (registre host/innenPied1221.js). Clé planspiel:v2_kanal_ort_1221.
import { kanalOrtAn, KANAL_ORT } from "../kanalOrt1221.js";
export const passt = (id) => (id != null && String(id).trim() === KANAL_ORT ? { ort: KANAL_ORT } : null);
export const an = (k) => (k ? kanalOrtAn(k) : kanalOrtAn());
export const laden = () => import("../KanalOrt1221.jsx").then((m) => m.KanalOrt);
/** Le profil du Planspiel (celui de la ville) : le droit de l'écran Tausch se juge sur lui. */
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null });
