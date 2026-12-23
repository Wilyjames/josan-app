// ============================================================
//  V9a (17.12.2026, B5) — LES ZUGÄNGE PAR LA PORTE admin-accounts SORTIE DE LA FENÊTRE (lib/adminTuer.js).
//  Sous la clé ADMIN_TUER_SCHALTER (AUS) seulement, plan.js enregistre ces gestes PAR-DESSUS les siens (même id) :
//   · Zugang aktivieren/deaktivieren ↔ l'inverse (4) ; Rollen speichern ↔ les rôles d'avant (4, le serveur refuse une
//     liste périmée) ;
//   · Zugang einladen (3 : le courrier parti ne se rappelle pas) ; Zugang löschen (3 : définitif) ;
//   · le Passwort reste à 1 (le Zwilling ne connaît ni ne donne un mot de passe) — inchangé, dans planReprise.js.
//  Clé AUS : rien n'est enregistré ici, les gestes restent ceux de V6.reprise (plafond 1, raison KONTO_DEMO).
// ============================================================
import { zugangAktivSetzen, zugangRollenSetzen, zugangEinladen, zugangLoeschen } from "../../adminTuer.js";
import { wer } from "../wer.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const nein = (v) => ["nein", "false", "0", "aus"].includes(txt(v).toLowerCase());
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";
const konto = (c) => ({ userId: txt(c.userId || c.id), email: txt(c.email), name: txt(c.name) });

export const ZUGANG_TUER = Object.freeze({
  "pl.app.zugangEntziehen.zugangAktivUmschalten": {
    entwurf: (c) => ({ ...konto(c), aktiv: nein(c.aktiv) ? "nein" : "ja" }),
    ausfuehren: async (e, ctx) => zugangAktivSetzen({ ...e, aktiv: e.aktiv !== "nein" }, wer(ctx)),
    rueckgaengig: async (e, ctx) => { await zugangAktivSetzen({ ...e, aktiv: e.aktiv === "nein" }, wer(ctx)); },
  },
  "pl.app.zugangVergeben.rollenSpeichern": {
    entwurf: (c) => ({ ...konto(c), droles: liste(c.droles).join(","), vorher: liste(c.vorher).join(",") }),
    ausfuehren: async (e, ctx) => zugangRollenSetzen({ ...e, droles: liste(e.droles), vorher: liste(e.vorher) }, wer(ctx)),
    rueckgaengig: async (e, ctx) => { await zugangRollenSetzen({ ...e, droles: liste(e.vorher), vorher: liste(e.droles) }, wer(ctx)); },
  },
  "pl.app.zugangVergeben.zugangEinladen": {
    entwurf: (c) => ({ email: txt(c.email), drole: txt(c.drole) || "einsatzleiter" }),
    ausfuehren: async (e) => { await zugangEinladen(e); return { email: e.email }; },
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
  "pl.app.zugangEntziehen.zugangLoeschen": {
    entwurf: (c) => konto(c),
    ausfuehren: async (e, ctx) => zugangLoeschen(e, wer(ctx)),
    deckel: 3, deckelGrund: UNWIDERRUF,
  },
});

/** Les gestes V9a, bâtis sur ceux du domaine (id, Ablauf, pas, texte). */
export function zugangTuerGesten(basis) {
  return Object.entries(ZUGANG_TUER).map(([id, s]) => { const b = basis.find((g) => g.id === id);
    return Object.freeze({ id, ablauf: b.ablauf, schritt: b.schritt, text: b.text, ...s }); });
}
