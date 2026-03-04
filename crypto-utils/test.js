const { generateSalt, slowHash, computeFinalHash } = require("./hashing");

async function test() {
  const password = "TestPassword123!";
  const salt = generateSalt();

  const slow = await slowHash(password, salt);
  const final = computeFinalHash(slow);

  console.log("Salt (bytes16):", "0x" + salt.toString("hex"));
  console.log("Final Hash (bytes32):", final);
}

// call the async test function and keep the process alive until it finishes
// we also log a message so we know the promise resolved or rejected.
test()
  .then(() => console.log("test.js: completed successfully"))
  .catch(err => {
    console.error("test.js: error during test:", err);
  });
