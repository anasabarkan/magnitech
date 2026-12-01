// Copie la base D1 distante (Cloudflare) dans la base D1 locale de wrangler.
// Usage : npm run db:pull   (nécessite `npx wrangler login` au préalable)
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync } from "node:fs";

const DB = "maghitech-db";
const dump = ".wrangler/remote-dump.sql";
const localD1 = ".wrangler/state/v3/d1";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

mkdirSync(".wrangler", { recursive: true });

console.log(`\n> Export de ${DB} (remote) vers ${dump}`);
run(`npx wrangler d1 export ${DB} --remote --output=${dump}`);

if (existsSync(localD1)) {
  const backup = `${localD1}.backup-${Date.now()}`;
  console.log(`\n> Sauvegarde de la base locale actuelle dans ${backup}`);
  renameSync(localD1, backup);
}

console.log(`\n> Import dans la base locale`);
run(`npx wrangler d1 execute ${DB} --local --file=${dump} --yes`);

console.log("\nTerminé : la base locale contient maintenant les données de production.");
