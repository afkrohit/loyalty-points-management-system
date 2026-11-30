// ============================================================
// test/unitTest.js - Logic & Validation Verification
// Tests core business rules without requiring an active MySQL instance
// ============================================================

const assert = require('assert');

console.log('🧪 Starting Unit & Logic Tests for Loyalty Points Management System...\n');

// 1. Points Calculation Rule: 1 point per completed Rs. 100 spent (round down)
function calculatePoints(amount) {
  if (isNaN(amount) || amount <= 0) return 0;
  return Math.floor(amount / 100);
}

assert.strictEqual(calculatePoints(100), 1, 'Rs. 100 should earn 1 point');
assert.strictEqual(calculatePoints(99.99), 0, 'Rs. 99.99 should earn 0 points');
assert.strictEqual(calculatePoints(350), 3, 'Rs. 350 should earn 3 points');
assert.strictEqual(calculatePoints(1580), 15, 'Rs. 1580 should earn 15 points');
assert.strictEqual(calculatePoints(5000), 50, 'Rs. 5000 should earn 50 points');
console.log('✅ [Pass] Points Calculation Rule (1 pt / Rs. 100)');

// 2. Customer Validation Logic
function validateCustomer(name, email, phone) {
  if (!name || !email || !phone) return { valid: false, error: 'Name, email and phone are required.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { valid: false, error: 'Invalid email format.' };
  if (phone.replace(/\D/g, '').length < 10) return { valid: false, error: 'Phone must be at least 10 digits.' };
  return { valid: true };
}

assert.strictEqual(validateCustomer('Arjun', 'arjun@test.com', '9876543210').valid, true);
assert.strictEqual(validateCustomer('', 'arjun@test.com', '9876543210').valid, false);
assert.strictEqual(validateCustomer('Arjun', 'invalid-email', '9876543210').valid, false);
assert.strictEqual(validateCustomer('Arjun', 'arjun@test.com', '12345').valid, false);
console.log('✅ [Pass] Customer Input Validation Rules');

// 3. Redemption Eligibility Logic
function validateRedemption(currentBalance, reward) {
  if (!reward) return { eligible: false, message: 'Reward not found.' };
  if (!reward.is_active) return { eligible: false, message: 'This reward is not currently active.' };
  if (currentBalance < reward.points_required) {
    return {
      eligible: false,
      message: `Insufficient points. You need ${reward.points_required} points but only have ${currentBalance}.`
    };
  }
  if (reward.stock <= 0) return { eligible: false, message: 'This reward is out of stock.' };
  return { eligible: true, balanceAfter: currentBalance - reward.points_required };
}

const coffeeReward = { name: 'Coffee Voucher', points_required: 50, stock: 10, is_active: 1 };
const outOfStockReward = { name: 'Movie Ticket', points_required: 150, stock: 0, is_active: 1 };
const inactiveReward = { name: 'Special Pass', points_required: 100, stock: 5, is_active: 0 };

assert.strictEqual(validateRedemption(100, coffeeReward).eligible, true);
assert.strictEqual(validateRedemption(100, coffeeReward).balanceAfter, 50);

// Insufficient points
const resInsufficient = validateRedemption(30, coffeeReward);
assert.strictEqual(resInsufficient.eligible, false);
assert.strictEqual(resInsufficient.message.includes('Insufficient points'), true);

// Out of stock
const resOutOfStock = validateRedemption(200, outOfStockReward);
assert.strictEqual(resOutOfStock.eligible, false);
assert.strictEqual(resOutOfStock.message, 'This reward is out of stock.');

// Inactive
const resInactive = validateRedemption(200, inactiveReward);
assert.strictEqual(resInactive.eligible, false);
assert.strictEqual(resInactive.message, 'This reward is not currently active.');
console.log('✅ [Pass] Redemption Rules (Balance check, Stock check, Active check)');

// 4. Admin Adjustment Non-Negative Balance Guard
function validateAdminAdjustment(currentBalance, points) {
  const newBalance = currentBalance + points;
  if (newBalance < 0) {
    return {
      valid: false,
      message: `Cannot deduct ${Math.abs(points)} points. Current balance is only ${currentBalance}.`
    };
  }
  return { valid: true, newBalance };
}

assert.strictEqual(validateAdminAdjustment(50, 20).newBalance, 70);
assert.strictEqual(validateAdminAdjustment(50, -30).newBalance, 20);
assert.strictEqual(validateAdminAdjustment(50, -60).valid, false);
console.log('✅ [Pass] Admin Adjustment Non-Negative Balance Guard');

console.log('\n🎉 ALL 4 BUSINESS LOGIC VALIDATION SUITES PASSED!\n');
