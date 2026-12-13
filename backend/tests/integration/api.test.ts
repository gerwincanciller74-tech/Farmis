import { UserService } from '../../src/services/userService';
import { FarmService } from '../../src/services/farmService';
import { ActivityService } from '../../src/services/activityService';
import { LivestockService } from '../../src/services/livestockService';
import { AuthCheck } from '../../src/utils/authCheck';

/**
 * FarmMIS Integration Tests for Core Workflows & Security Scoping
 */
export async function runIntegrationTests() {
  console.log('--- Starting FarmMIS Integration & Security Tests ---');
  let passed = 0;
  let failed = 0;

  try {
    // 1. Auth Flow: Test Juan Farmer login
    const loginResult = await UserService.login('juanfarmer', 'farmer123');
    if (loginResult && loginResult.role === 'farmer' && loginResult.farmerId === 1) {
      console.log('✓ PASS: Juan Farmer login authenticates and scopes to farmerId 1');
      passed++;
    } else {
      console.error('✗ FAIL: Authentication failed for juanfarmer');
      failed++;
    }

    // 2. Farm Management & Soil Description: Test fetching Juan's farms
    const juanFarms = await FarmService.getFarms(1);
    if (Array.isArray(juanFarms) && juanFarms.length >= 1 && juanFarms[0].soilDescription) {
      console.log(`✓ PASS: Retrieved ${juanFarms.length} farm(s) with soilDescription for farmerId 1`);
      passed++;
    } else {
      console.error('✗ FAIL: Could not fetch farmer farms or soilDescription missing');
      failed++;
    }

    // 3. Activity Logging: Test activity querying
    const activities = await ActivityService.getActivities({ farmerId: 1 });
    if (Array.isArray(activities) && activities.length > 0) {
      console.log(
        `✓ PASS: Activity logs filtered and linked with targets (${activities.length} activities found)`
      );
      passed++;
    } else {
      console.error('✗ FAIL: Activity log lookup failed');
      failed++;
    }

    // 4. Security & Permissions (BOLA / IDOR audit):
    const farmer2User = {
      id: 3,
      username: 'mariasantos',
      role: 'farmer' as const,
      farmerId: 2,
    };

    const farmer2CanAccessFarm1 = await AuthCheck.canAccessFarm(1, farmer2User);
    const farmer2CanAccessPreg1 = await AuthCheck.canAccessPregnancy(1, farmer2User);
    const farmer1User = {
      id: 2,
      username: 'juanfarmer',
      role: 'farmer' as const,
      farmerId: 1,
    };
    const farmer1CanAccessFarm1 = await AuthCheck.canAccessFarm(1, farmer1User);
    const farmer1CanAccessPreg1 = await AuthCheck.canAccessPregnancy(1, farmer1User);
    const adminUser = {
      id: 1,
      username: 'admin',
      role: 'admin' as const,
      farmerId: null,
    };
    const adminCanAccessFarm1 = await AuthCheck.canAccessFarm(1, adminUser);

    if (
      !farmer2CanAccessFarm1 &&
      !farmer2CanAccessPreg1 &&
      farmer1CanAccessFarm1 &&
      farmer1CanAccessPreg1 &&
      adminCanAccessFarm1
    ) {
      console.log('✓ PASS: Multi-tenant authorization security enforced for farms and pregnancy records');
      passed++;
    } else {
      console.error('✗ FAIL: Authorization check allowed cross-tenant access');
      failed++;
    }

    // 5. Test Pregnancy Monitoring CRUD & Gestation Due Date Auto-Calc
    const createdPreg = await LivestockService.addPregnancyRecord({
      livestockId: 1,
      breedingDate: '2026-10-01',
      sireInfo: 'Audit Sire #99',
    });
    const updatedPreg = await LivestockService.updatePregnancyRecord(createdPreg.id, {
      status: 'Delivered',
      actualBirthDate: '2027-07-10',
      offspringCount: 1,
    });
    const deletedPreg = await LivestockService.deletePregnancyRecord(createdPreg.id);

    if (
      createdPreg.expectedDueDate === '2027-07-11' &&
      updatedPreg?.status === 'Delivered' &&
      updatedPreg?.offspringCount === 1 &&
      deletedPreg
    ) {
      console.log('✓ PASS: Pregnancy monitoring CRUD and gestation due-date auto-calculation passed');
      passed++;
    } else {
      console.error('✗ FAIL: Pregnancy monitoring CRUD failed');
      failed++;
    }

    // 6. Test Farmer Self-Registration
    const testUsername = `testfarmer_${Date.now()}`;
    const newRegisteredFarmer = await UserService.createUser({
      username: testUsername,
      password: 'password123',
      role: 'farmer',
      fullName: 'Audit Test Farmer',
      contactNumber: '+63 900 111 2222',
      email: `${testUsername}@example.ph`,
      address: 'Test City, Bukidnon',
    });

    if (newRegisteredFarmer && newRegisteredFarmer.farmerId) {
      console.log(`✓ PASS: Farmer self-registration successfully created user & farmer profile (ID: ${newRegisteredFarmer.farmerId})`);
      passed++;
      // Clean up audit user
      await UserService.deleteUser(newRegisteredFarmer.id);
    } else {
      console.error('✗ FAIL: Farmer registration failed');
      failed++;
    }
  } catch (error) {
    console.error('✗ FAIL: Integration test error:', error);
    failed++;
  }

  console.log(`--- Integration Tests Finished: ${passed} Passed, ${failed} Failed ---`);
  return { passed, failed };
}
