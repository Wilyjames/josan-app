// OF-3 (M12, 03.12) — produit supabase/functions/_shared/einladungVorlagen.gen.js depuis supabase/email-templates/*.html :
// une fonction de bord déployée ne lit pas ce dossier. Banc : src/__tests__/of3-einladung/vorlagen-gleich.test.js (octet pour octet).
// Usage : node scripts/of3/einladung-vorlagen-gen.mjs
import fs from "node:fs";
import path from "node:path";
const wurzel = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const lies = (n) => fs.readFileSync(path.join(wurzel, "supabase/email-templates", n), "utf8");
const aus = `// GÉNÉRÉ par scripts/of3/einladung-vorlagen-gen.mjs — NE PAS MODIFIER À LA MAIN (banc : vorlagen-gleich).
// Copies exactes de supabase/email-templates/invite.html et reset-password.html (modèles des e-mails Supabase Auth).
export const EINLADUNG_HTML = ${JSON.stringify(lies("invite.html"))};
export const PASSWORT_HTML = ${JSON.stringify(lies("reset-password.html"))};
`;
fs.writeFileSync(path.join(wurzel, "supabase/functions/_shared/einladungVorlagen.gen.js"), aus);
console.log("einladungVorlagen.gen.js geschrieben");
