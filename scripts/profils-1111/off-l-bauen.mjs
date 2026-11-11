// PROFILS-1111 · off-l — fabrique le build de mesure (prod réel, Supabase = double local) : node scripts/profils-1111/off-l-bauen.mjs DIST
import path from "node:path";
import { bauen } from "./off-l-lib.mjs";
await bauen(path.resolve(process.argv[2]), { neu: true });
