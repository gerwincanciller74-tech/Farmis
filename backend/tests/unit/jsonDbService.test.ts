import { JsonDbService } from '../../src/services/jsonDbService';
import { FinanceService } from '../../src/services/financeService';
import { ReportService } from '../../src/services/reportService';
import { InputService } from '../../src/services/inputService';
import { LivestockService } from '../../src/services/livestockService';

/**
 * FarmMIS Unit Tests for Static JSON Database, Concurrency, and Validations
 */
export async function runUnitTests() {
  console.log('--- Starting FarmMIS Unit & Stress Tests ---');
  let passed = 0;
  let failed = 0;

  try {
    // 1. Test reading users.json
    const users = await JsonDbService.read('users');
    if (Array.isArray(users) && users.length > 0) {
      console.log('✓ PASS: JsonDbService reads users successfully');
      passed++;
    } else {
      console.error('✗ FAIL: users list is empty or not an array');
      failed++;
    }

    // 2. Test reading categories
    const categories = await FinanceService.getCategories();
    if (categories.some((c: any) => c.name === 'Crop Sales')) {
      console.log('✓ PASS: FinanceService retrieves categories correctly');
      passed++;
    } else {
      console.error('✗ FAIL: Crop Sales category missing');
      failed++;
    }

    // 3. Test ReportService aggregation calculations (including pregnancy summary)
    const summary = await ReportService.getSummary(1);
    if (
      summary &&
      typeof summary.netProfit === 'number' &&
      summary.totalFarms > 0 &&
      typeof summary.pregnantLivestock === 'number'
    ) {
      console.log(
        `✓ PASS: ReportService calculated summary correctly (Farms: ${summary.totalFarms}, Pregnant: ${summary.pregnantLivestock}, Net Profit: ₱${summary.netProfit})`
      );
      passed++;
    } else {
      console.error('✗ FAIL: Report summary invalid calculation');
      failed++;
    }

    // 4. Test Concurrency: Run 5 concurrent writes to a test collection without data loss
    const concurrentWrites = Array.from({ length: 5 }, (_, i) =>
      JsonDbService.create('testConcurrency', {
        label: `Worker ${i}`,
        timestamp: Date.now(),
      })
    );
    const createdItems = await Promise.all(concurrentWrites);
    const verifyItems = await JsonDbService.read('testConcurrency');

    if (verifyItems.length >= 5 && createdItems.length === 5) {
      console.log('✓ PASS: Concurrency stress test passed: 5 parallel writes serialized cleanly with atomic queue');
      passed++;
      // Clean up test file records
      await JsonDbService.write('testConcurrency', []);
    } else {
      console.error('✗ FAIL: Concurrency writes resulted in lost records');
      failed++;
    }

    // 5. Test Inventory Over-Deduction Prevention
    let deductionBlocked = false;
    try {
      await InputService.recordUsage({
        farmId: 1,
        cropId: 1,
        inputId: 1,
        quantityUsed: 9999999, // Exceeds stock
      });
    } catch (err: any) {
      if (err.message.includes('Insufficient inventory stock')) {
        deductionBlocked = true;
      }
    }

    if (deductionBlocked) {
      console.log('✓ PASS: Boundary validation blocked over-deduction beyond stock');
      passed++;
    } else {
      console.error('✗ FAIL: Over-deduction was not blocked');
      failed++;
    }

    // 6. Test Pregnancy Monitoring Validation (Male animal rejected)
    let maleBlocked = false;
    try {
      await LivestockService.addPregnancyRecord({
        livestockId: 2, // BOV-002 Thunder (Male)
        breedingDate: '2026-06-01',
      });
    } catch (err: any) {
      if (err.message.toLowerCase().includes('female')) {
        maleBlocked = true;
      }
    }

    if (maleBlocked) {
      console.log('✓ PASS: Pregnancy monitoring validation rejected male livestock');
      passed++;
    } else {
      console.error('✗ FAIL: Male livestock was not rejected by pregnancy validation');
      failed++;
    }
  } catch (error) {
    console.error('✗ FAIL: Unit test threw exception:', error);
    failed++;
  }

  console.log(`--- Unit Tests Finished: ${passed} Passed, ${failed} Failed ---`);
  return { passed, failed };
}
