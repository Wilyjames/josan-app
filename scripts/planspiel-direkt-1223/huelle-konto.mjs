// K1 · 23.12.2026 — ce que la coque de l'app fait à la connexion, pour tout banc du direct : QUI est là (Akteur) et SES droits (rechteLaden).
// Sans l’Akteur, `folgen` échoue à chaque passage (« Rechte des Profils: nicht gelesen ») et VORG manque à motorwerte, motoren et rest. L’Akteur seul suffit souvent :
// src/supabase.js charge les droits en arrière-plan ; attendre rechteLaden évite de dépendre de cette course.
//   await kontoSetzen({ lade: B.lade, sb: B.sb, konto });   // konto : { id, name, drole }, avant le premier passage
export async function kontoSetzen({ lade, sb, konto, rechte = true }) {
  const [V, R] = await Promise.all([lade("/src/lib/verlauf.js"), lade("/src/lib/rechte.js")]);
  V.setVerlaufAkteur({ id: konto.id, name: konto.name || "Leitung (Übung)", rolle: "disposition", drole: konto.drole, droles: [konto.drole] }); R.setRechteProfil(konto.drole);
  if (rechte) { await R.rechteLaden(sb); if (!R.rechteGeladen()) throw new Error("Rechte nicht geladen"); }
}
