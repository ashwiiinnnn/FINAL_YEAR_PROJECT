/**
 * Test suite for crypto utilities
 * Tests password validation, hashing, and verification
 */

const {
  validatePassword,
  generateSalt,
  saltToHex,
  hexToSalt,
  computeArgon2,
  computeKeccak256,
  computeFullHash,
  verifyPassword,
} = require("./hashing");

///////////////////////
// TEST UTILITIES
///////////////////////

function logSection(title) {
  console.log("\n" + "=".repeat(60));
  console.log(`  ${title}`);
  console.log("=".repeat(60));
}

function logTest(testName, passed) {
  const status = passed ? "✓ PASS" : "✗ FAIL";
  console.log(`  ${status}: ${testName}`);
}

///////////////////////
// TESTS
///////////////////////

async function runTests() {
  let totalTests = 0;
  let passedTests = 0;

  // Test 1: Password Validation
  logSection("Test 1: Password Validation");

  // Valid password
  let result = validatePassword("SecurePass123!");
  totalTests++;
  if (result.isValid) {
    passedTests++;
    logTest("Valid password accepted", true);
  } else {
    logTest("Valid password accepted", false);
    console.log(`    Error: ${result.error}`);
  }

  // Too short
  result = validatePassword("Short1!");
  totalTests++;
  if (!result.isValid && result.error.includes("at least 8")) {
    passedTests++;
    logTest("Too short password rejected", true);
  } else {
    logTest("Too short password rejected", false);
  }

  // No uppercase
  result = validatePassword("lowercase123!");
  totalTests++;
  if (!result.isValid && result.error.includes("uppercase")) {
    passedTests++;
    logTest("No uppercase rejected", true);
  } else {
    logTest("No uppercase rejected", false);
  }

  // No lowercase
  result = validatePassword("UPPERCASE123!");
  totalTests++;
  if (!result.isValid && result.error.includes("lowercase")) {
    passedTests++;
    logTest("No lowercase rejected", true);
  } else {
    logTest("No lowercase rejected", false);
  }

  // No digit
  result = validatePassword("NoDigits!@#$");
  totalTests++;
  if (!result.isValid && result.error.includes("digit")) {
    passedTests++;
    logTest("No digit rejected", true);
  } else {
    logTest("No digit rejected", false);
  }

  // No special character
  result = validatePassword("NoSpecial123");
  totalTests++;
  if (!result.isValid && result.error.includes("special")) {
    passedTests++;
    logTest("No special character rejected", true);
  } else {
    logTest("No special character rejected", false);
  }

  // Test 2: Salt Generation and Conversion
  logSection("Test 2: Salt Generation & Conversion");

  const salt = generateSalt();
  totalTests++;
  if (salt && salt.length === 16) {
    passedTests++;
    logTest("Salt generated with correct length (16 bytes)", true);
  } else {
    logTest("Salt generated with correct length (16 bytes)", false);
  }

  const saltHex = saltToHex(salt);
  totalTests++;
  if (saltHex.startsWith("0x") && saltHex.length === 34) {
    // 0x + 32 hex chars (16 bytes)
    passedTests++;
    logTest("Salt converted to hex correctly", true);
  } else {
    logTest("Salt converted to hex correctly", false);
  }

  const saltBack = hexToSalt(saltHex);
  totalTests++;
  if (saltBack.equals(salt)) {
    passedTests++;
    logTest("Hex salt converted back to buffer correctly", true);
  } else {
    logTest("Hex salt converted back to buffer correctly", false);
  }

  // Test 3: Full Hash Computation
  logSection("Test 3: Full Hash Computation (Argon2 → Keccak256)");

  const password = "TestPassword123!";
  console.log(`  Password: ${password}`);
  console.log(`  Salt: ${saltToHex(salt)}`);

  const hashes = await computeFullHash(password, salt);
  totalTests++;
  if (hashes.slowHash && hashes.finalHash) {
    passedTests++;
    logTest("Full hash computation successful", true);
    console.log(`  Slow Hash: ${hashes.slowHash.substring(0, 20)}...`);
    console.log(`  Final Hash: ${hashes.finalHash.substring(0, 20)}...`);
  } else {
    logTest("Full hash computation successful", false);
  }

  // Test 4: Password Verification (Same Password)
  logSection("Test 4: Password Verification (Same Password)");

  const isCorrect = await verifyPassword(password, salt, hashes.finalHash);
  totalTests++;
  if (isCorrect) {
    passedTests++;
    logTest("Same password verified correctly", true);
  } else {
    logTest("Same password verified correctly", false);
  }

  // Test 5: Password Verification (Different Password)
  logSection("Test 5: Password Verification (Different Password)");

  const wrongPassword = "WrongPassword123!";
  const isWrong = await verifyPassword(wrongPassword, salt, hashes.finalHash);
  totalTests++;
  if (!isWrong) {
    passedTests++;
    logTest("Wrong password rejected", true);
  } else {
    logTest("Wrong password rejected", false);
  }

  // Test 6: Hash Consistency
  logSection("Test 6: Hash Consistency (Same password and salt)");

  const hashes2 = await computeFullHash(password, salt);
  totalTests++;
  if (hashes2.finalHash === hashes.finalHash) {
    passedTests++;
    logTest("Same password and salt produce same hash", true);
  } else {
    logTest("Same password and salt produce same hash", false);
  }

  // Test 7: Hash Uniqueness
  logSection("Test 7: Hash Uniqueness (Different salts)");

  const salt2 = generateSalt();
  const hashes3 = await computeFullHash(password, salt2);
  totalTests++;
  if (hashes3.finalHash !== hashes.finalHash) {
    passedTests++;
    logTest("Different salts produce different hashes", true);
  } else {
    logTest("Different salts produce different hashes", false);
  }

  // Summary
  logSection("Test Summary");
  const passPercentage = Math.round((passedTests / totalTests) * 100);
  console.log(
    `  Passed: ${passedTests}/${totalTests} (${passPercentage}%)\n`
  );

  if (passedTests === totalTests) {
    console.log("  🎉 All tests passed!");
  } else {
    console.log(`  ⚠️  ${totalTests - passedTests} test(s) failed.`);
  }
}

///////////////////////
// RUN TESTS
///////////////////////

runTests()
  .then(() => {
    console.log("\n");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n✗ Test suite failed:", error.message);
    process.exit(1);
  });
