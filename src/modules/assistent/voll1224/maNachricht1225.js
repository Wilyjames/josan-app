// 25.12.2026 — « als Nachricht » : sorti de ma5.js, ma5 (Tank, Material) et ma6 (le reste de la journée) s'appelaient l'un l'autre au chargement.
/** Une lecture manque (pas de réseau) : la phrase part telle quelle à la Disposition, qui la traite. Ce message-là sait attendre sur le téléphone. */
export async function alsNachricht(o, was) { const r = await (await import("./ma2.js")).nachrichtLesen(o); return { ...r, offen: [`${was} gerade nicht gelesen. Darum geht es als Nachricht an die Disposition.`, ...(r.offen || [])] }; }
