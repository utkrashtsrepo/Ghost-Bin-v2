import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('File Download', () => {
  let uploadedFileId;
  let encryptedFileId;
  const testPassword = 'TestPassword123';

  test.beforeAll(async ({ browser }) => {
    // Upload a non-encrypted file for testing
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto('/');

    const testFilePath = path.join(__dirname, 'download-test.txt');
    fs.writeFileSync(testFilePath, 'Download test content');

    const fileInput = page.locator('#file-input');
    await fileInput.setInputFiles(testFilePath);
    await page.locator('#upload-btn').click();

    await expect(page.locator('#result-section')).toBeVisible({ timeout: 10000 });
    const shareLink = await page.locator('#share-link').inputValue();
    uploadedFileId = shareLink.split('/').pop();

    fs.unlinkSync(testFilePath);
    await context.close();

    // Upload an encrypted file for testing
    const context2 = await browser.newContext();
    const page2 = await context2.newPage();
    await page2.goto('/');

    const testFilePath2 = path.join(__dirname, 'download-test-encrypted.txt');
    fs.writeFileSync(testFilePath2, 'Encrypted download test');

    const fileInput2 = page2.locator('#file-input');
    await fileInput2.setInputFiles(testFilePath2);
    await page2.locator('#password').fill(testPassword);
    await page2.locator('#upload-btn').click();

    await expect(page2.locator('#result-section')).toBeVisible({ timeout: 15000 });
    const shareLink2 = await page2.locator('#share-link').inputValue();
    encryptedFileId = shareLink2.split('/').pop();

    fs.unlinkSync(testFilePath2);
    await context2.close();
  });

  test('should display download page for non-encrypted file', async ({ page }) => {
    await page.goto(`/download/${uploadedFileId}`);

    // Should show file info immediately
    await expect(page.locator('h2')).toContainText('File(s) Ready');
    await expect(page.locator('.file-name')).toBeVisible();
    await expect(page.locator('#download-btn')).toBeVisible();
    
    // Should NOT show password prompt
    await expect(page.locator('#download-password')).not.toBeVisible();
  });

  test('should display password prompt for encrypted file', async ({ page }) => {
    await page.goto(`/download/${encryptedFileId}`);

    // Should show password prompt
    await expect(page.locator('h2')).toContainText('Encrypted Files Ready');
    await expect(page.locator('#download-password')).toBeVisible();
    await expect(page.locator('#verify-btn')).toBeVisible();
    
    // Should NOT show filenames yet
    await expect(page.locator('.file-name')).not.toBeVisible();
  });

  test('should reject wrong password', async ({ page }) => {
    await page.goto(`/download/${encryptedFileId}`);

    // Enter wrong password
    await page.locator('#download-password').fill('WrongPassword');
    await page.locator('#verify-btn').click();

    // Should show error
    await expect(page.locator('.notification')).toBeVisible();
    await expect(page.locator('.notification')).toContainText('Incorrect password');
    
    // Filenames should still be hidden
    await expect(page.locator('.file-name')).not.toBeVisible();
  });

  test('should accept correct password and show files', async ({ page }) => {
    await page.goto(`/download/${encryptedFileId}`);

    // Enter correct password
    await page.locator('#download-password').fill(testPassword);
    await page.locator('#verify-btn').click();

    // Should show filenames after verification
    await expect(page.locator('.file-name')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#download-btn')).toBeVisible();
    await expect(page.locator('h2')).toContainText('File(s) Ready');
  });

  test('should download non-encrypted file', async ({ page }) => {
    await page.goto(`/download/${uploadedFileId}`);

    // Wait for page to load
    await expect(page.locator('#download-btn')).toBeVisible();

    // Start download
    const downloadPromise = page.waitForEvent('download');
    await page.locator('#download-btn').click();
    
    const download = await downloadPromise;
    expect(download).toBeDefined();
  });

  test('should show 404 for non-existent file', async ({ page }) => {
    await page.goto('/download/nonexistent123');

    await expect(page.locator('h2')).toContainText('File not found');
  });

  test('should show download count', async ({ page }) => {
    await page.goto(`/download/${uploadedFileId}`);

    // Check downloads remaining is displayed
    await expect(page.locator('.info-item')).toContainText('Downloads remaining');
  });

  test('should show expiration time', async ({ page }) => {
    await page.goto(`/download/${uploadedFileId}`);

    // Check expiration is displayed
    await expect(page.locator('.info-item')).toContainText('Expires');
  });
});
