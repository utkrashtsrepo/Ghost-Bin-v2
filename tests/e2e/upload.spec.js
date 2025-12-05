import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('File Upload', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display upload page correctly', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Ghost Bin');
    await expect(page.locator('.upload-area')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#upload-btn')).toBeDisabled();
  });

  test('should upload file without password', async ({ page }) => {
    // Create a test file
    const testFilePath = path.join(__dirname, 'test-file.txt');
    fs.writeFileSync(testFilePath, 'This is a test file');

    // Upload file
    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles(testFilePath);

    // Wait for file to be selected
    await expect(page.locator('.upload-text')).toContainText('1 file(s) selected');
    await expect(page.locator('#upload-btn')).toBeEnabled();
    await expect(page.locator('#upload-btn-text')).toContainText('Upload Files');

    // Click upload
    await page.locator('#upload-btn').click();

    // Wait for upload to complete
    await expect(page.locator('#result-section')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('h2')).toContainText('File Encrypted & Uploaded!');
    
    // Check that share link is generated
    const shareLink = await page.locator('#share-link').inputValue();
    expect(shareLink).toContain('/download/');

    // Password reminder should NOT be visible
    const passwordReminder = page.locator('#password-reminder');
    await expect(passwordReminder).not.toBeVisible();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should upload file with password', async ({ page }) => {
    // Create a test file
    const testFilePath = path.join(__dirname, 'test-file-encrypted.txt');
    fs.writeFileSync(testFilePath, 'This is a secret file');

    // Upload file
    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles(testFilePath);

    // Enter password
    await page.locator('#password').fill('TestPassword123');

    // Wait for button text to change
    await expect(page.locator('#upload-btn-text')).toContainText('Encrypt & Upload');
    await expect(page.locator('.upload-text')).toContainText('Will be encrypted');

    // Click upload
    await page.locator('#upload-btn').click();

    // Wait for encryption and upload
    await expect(page.locator('#progress-section')).toBeVisible();
    await expect(page.locator('#progress-text')).toContainText('Encrypting');

    // Wait for completion
    await expect(page.locator('#result-section')).toBeVisible({ timeout: 15000 });
    
    // Password reminder SHOULD be visible
    const passwordReminder = page.locator('#password-reminder');
    await expect(passwordReminder).toBeVisible();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should upload multiple files', async ({ page }) => {
    // Create test files
    const testFile1 = path.join(__dirname, 'test-file-1.txt');
    const testFile2 = path.join(__dirname, 'test-file-2.txt');
    fs.writeFileSync(testFile1, 'Test file 1');
    fs.writeFileSync(testFile2, 'Test file 2');

    // Upload files
    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles([testFile1, testFile2]);

    // Check status
    await expect(page.locator('.upload-text')).toContainText('2 file(s) selected');

    // Upload
    await page.locator('#upload-btn').click();

    // Wait for completion
    await expect(page.locator('#result-section')).toBeVisible({ timeout: 10000 });

    // Cleanup
    fs.unlinkSync(testFile1);
    fs.unlinkSync(testFile2);
  });

  test('should show correct button text based on password', async ({ page }) => {
    // Create a test file
    const testFilePath = path.join(__dirname, 'test-file-button.txt');
    fs.writeFileSync(testFilePath, 'Test content');

    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles(testFilePath);

    // Without password
    await expect(page.locator('#upload-btn-text')).toContainText('Upload Files');

    // With password
    await page.locator('#password').fill('test');
    await expect(page.locator('#upload-btn-text')).toContainText('Encrypt & Upload');

    // Clear password
    await page.locator('#password').clear();
    await expect(page.locator('#upload-btn-text')).toContainText('Upload Files');

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should copy share link to clipboard', async ({ page, context }) => {
    // Grant clipboard permissions
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    // Create and upload a test file
    const testFilePath = path.join(__dirname, 'test-file-copy.txt');
    fs.writeFileSync(testFilePath, 'Test content');

    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles(testFilePath);
    await page.locator('#upload-btn').click();

    // Wait for result
    await expect(page.locator('#result-section')).toBeVisible({ timeout: 10000 });

    // Click copy button
    await page.locator('#copy-btn').click();

    // Check button text changed
    await expect(page.locator('#copy-btn')).toContainText('Copied!');

    // Cleanup
    fs.unlinkSync(testFilePath);
  });
});
