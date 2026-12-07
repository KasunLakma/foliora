import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

// Usage (PowerShell, use SINGLE quotes around the password so that characters like $ are not changed):
//   npx tsx prisma/set-password.ts someone@example.com 'a-new-long-password'
//
// Passwords are stored only as a one-way hash, so nobody (not you, not Claude) can read a password.
// The only fix for a forgotten password is to set a new one. The database is shared by your computer and the live site,
// so a password set here also works on the live site.

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const password = process.argv[3];

  if (!email || !password) {
    console.log("Usage: npx tsx prisma/set-password.ts someone@example.com 'a-new-password-of-10-or-more-characters'");
    return;
  }
  if (password.length < 10) {
    console.log(`The password has only ${password.length} characters. Use at least 10.`);
    return;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { status: true, platformRole: true, memberships: { select: { tenant: { select: { name: true, status: true } } } } },
  });
  if (!user) {
    console.log(`There is NO account with the email ${email}.`);
    console.log("Check the spelling, or look at the real email in the database (Neon console, table users).");
    return;
  }

  await prisma.user.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, 12) } });

  console.log(`Password changed for ${email}  (${password.length} characters).`);
  console.log(`Account status: ${user.status}${user.status === "ACTIVE" ? "" : "   <-- this account is not active, so it cannot sign in"}`);
  console.log(`Platform role : ${user.platformRole ?? "none"}`);
  for (const membership of user.memberships) {
    console.log(`Account       : ${membership.tenant.name} (${membership.tenant.status})`);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
