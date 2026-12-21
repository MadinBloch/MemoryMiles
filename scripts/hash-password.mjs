import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 12) {
  console.error('Usage: node scripts/hash-password.mjs "a-password-of-12-or-more-characters"');
  process.exit(1);
}
console.log(await bcrypt.hash(password, 12));
