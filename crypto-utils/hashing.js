console.log("STEP 1: Script started");

const argon2 = require("argon2");
const { keccak256 } = require("ethers");
const crypto = require("crypto");

console.log("STEP 2: Modules loaded");

// Generate 16-byte random salt
function generateSalt() {
  return crypto.randomBytes(16);
}

async function runTest() {
  try {
    console.log("STEP 3: Generating salt...");
    const salt = generateSalt();

    console.log("STEP 4: Running Argon2...");
    const slow = await argon2.hash("TestPassword123!", {
      type: argon2.argon2id,
      salt: salt,
      raw: true
    });

    console.log("STEP 5: Argon2 done");

    const final = keccak256(slow);

    console.log("Salt:", "0x" + salt.toString("hex"));
    console.log("Slow Hash:", "0x" + slow.toString("hex"));
    console.log("Final Hash:", final);

  } catch (err) {
    console.error("ERROR OCCURRED:");
    console.error(err);
  }
}

// call runTest and make sure Node waits for it to finish
// wrapping in an async IIFE or using then() keeps the process alive while
// the promise is pending. Without this, Node could exit before the
// argon2 hash completes and you'd see no output at all.
runTest()
  .then(() => console.log("STEP 6: Completed runTest"))
  .catch(err => {
    console.error("Unhandled error in runTest:", err);
  });
