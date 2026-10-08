// Vite du worktree josan-513 : le cache vit dans le worktree, pas dans le
// node_modules partagé par jonction (Vite etouffe par les worktrees).
import base from "../../../vite.config.js";
export default { ...base, cacheDir: "C:/Users/wilfr/AppData/Local/Temp/josan-513/.vite-513" };
