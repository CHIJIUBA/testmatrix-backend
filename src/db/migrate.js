#!/usr/bin/env node

/**
 * Migration Runner
 * Executes all migration files in sequential order
 * Usage: npm run migrate
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const migrationsDir = path.join(__dirname, 'migrations');

// Get all migration files sorted by name
const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((file) => file.endsWith('.ts'))
  .sort();

console.log('🔄 Starting database migrations...\n');

let successCount = 0;
let failedCount = 0;

for (const file of migrationFiles) {
  const filePath = path.join(migrationsDir, file);
  console.log(`Running migration: ${file}`);

  try {
    execSync(`ts-node "${filePath}"`, {
      stdio: 'inherit',
      cwd: path.join(__dirname, '..', '..'),
    });
    successCount++;
    console.log(`✅ ${file} completed\n`);
  } catch (error) {
    failedCount++;
    console.error(`❌ ${file} failed\n`);
    // Don't exit, continue with remaining migrations
  }
}

console.log('\n📊 Migration Summary:');
console.log(`   ✅ Successful: ${successCount}`);
console.log(`   ❌ Failed: ${failedCount}`);
console.log(`   📁 Total: ${migrationFiles.length}`);

if (failedCount > 0) {
  console.log('\n⚠️  Some migrations failed. Please check the errors above.');
  process.exit(1);
} else {
  console.log('\n🎉 All migrations completed successfully!');
  process.exit(0);
}
