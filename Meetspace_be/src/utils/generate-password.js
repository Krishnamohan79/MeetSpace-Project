import bcrypt from "bcrypt";

const password = "Ravi@123";

const hash = await bcrypt.hash(password, 10);

console.log("Generated hash:", hash);
console.log("Hash length:", hash.length);