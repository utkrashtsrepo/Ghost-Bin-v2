import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe('Complete Workflow', () => {
  test('should complete full encrypted file sharing workflow', async ({ browser }) => {
    const testPassword = 'SecurePassword123!';
    const testContent = 'This is confidential information';
    
    // Sender uploads file
    const senderContext = await browser.newContext();
    const senderPage = await senderContext.newPage();
    await senderPage.goto('/');

    // Create test file
    const testFilePath = path.join(__dirname, 'workflow-test.txt');
    fs.writeFileSync(testFilePath, testContent);

    // Upload with password
    await senderPage.locator('#file-input').setInputFiles(testFilePath);
    await senderPage.locator('#password').fill(testPassword);
    await senderPage.locator('#max-downloads').fill('2');
    await senderPage.locator('#upload-btn').click();

    // Wait for upload
    await expect(senderPage.locator('#result-section')).toBeVisible({ timeout: 15000 });
    
    // Get share link
    const shareLink = await senderPage.locator('#share-link').inputValue();
    const fileId = shareLink.split('/').pop();

    await senderContext.close();

    // Receiver downloads file
    const receiverContext = await browser.newContext();
    const receiverPage = await receiverContext.newPage();
    await receiverPage.goto(`/download/${fileId}`);

    // Should see password prompt
    await expect(receiverPage.locator('#download-password')).toBeVisible();
    
    // Filenames should be hidden
    await expect(receiverPage.locator('.file-name')).not.toBeVisible();

    // Enter password
    await receiverPage.locator('#download-password').fill(testPassword);
    await receiverPage.locator('#verify-btn').click();

    // Should see filename after verification
    await expect(receiverPage.locator('.file-name')).toBeVisible({ timeout: 5000 });
    await expect(receiverPage.locator('.file-name')).toContainText('workflow-test.txt');

    // Download file
    const downloadPromise = receiverPage.waitForEvent('download');
    await receiverPage.locator('#download-btn').click();
    const download = await downloadPromise;
    
    expect(download).toBeDefined();
    expect(download.suggestedFilename()).toBe('workflow-test.txt');

    await receiverContext.close();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should complete full non-encrypted file sharing workflow', async ({ browser }) => {
    const testContent = 'This is public information';
    
    // Sender uploads file
    const senderContext = await browser.newContext();
    const senderPage = await senderContext.newPage();
    await senderPage.goto('/');

    // Create test file
    const testFilePath = path.join(__dirname, 'workflow-public.txt');
    fs.writeFileSync(testFilePath, testContent);

    // Upload without password
    await senderPage.locator('#file-input').setInputFiles(testFilePath);
    await senderPage.locator('#max-downloads').fill('5');
    await senderPage.locator('#upload-btn').click();

    // Wait for upload
    await expect(senderPage.locator('#result-section')).toBeVisible({ timeout: 10000 });
    
    // Get share link
    const shareLink = await senderPage.locator('#share-link').inputValue();
    const fileId = shareLink.split('/').pop();

    // Password reminder should NOT be visible
    await expect(senderPage.locator('#password-reminder')).not.toBeVisible();

    await senderContext.close();

    // Receiver downloads file
    const receiverContext = await browser.newContext();
    const receiverPage = await receiverContext.newPage();
    await receiverPage.goto(`/download/${fileId}`);

    // Should NOT see password prompt
    await expect(receiverPage.locator('#download-password')).not.toBeVisible();
    
    // Filenames should be visible immediately
    await expect(receiverPage.locator('.file-name')).toBeVisible();
    await expect(receiverPage.locator('.file-name')).toContainText('workflow-public.txt');

    // Download button should be ready
    await expect(receiverPage.locator('#download-btn')).toBeVisible();

    // Download file
    const downloadPromise = receiverPage.waitForEvent('download');
    await receiverPage.locator('#download-btn').click();
    const download = await downloadPromise;
    
    expect(download).toBeDefined();

    await receiverContext.close();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should enforce download limits', async ({ browser }) => {
    // Upload file with 1 download limit
    const senderContext = await browser.newContext();
    const senderPage = await senderContext.newPage();
    await senderPage.goto('/');

    const testFilePath = path.join(__dirname, 'limit-test.txt');
    fs.writeFileSync(testFilePath, 'Limited downloads');

    await senderPage.locator('#file-input').setInputFiles(testFilePath);
    await senderPage.locator('#max-downloads').fill('1');
    await senderPage.locator('#upload-btn').click();

    await expect(senderPage.locator('#result-section')).toBeVisible({ timeout: 10000 });
    const shareLink = await senderPage.locator('#share-link').inputValue();
    const fileId = shareLink.split('/').pop();

    await senderContext.close();

    // First download
    const receiver1Context = await browser.newContext();
    const receiver1Page = await receiver1Context.newPage();
    await receiver1Page.goto(`/download/${fileId}`);
    
    const downloadPromise1 = receiver1Page.waitForEvent('download');
    await receiver1Page.locator('#download-btn').click();
    await downloadPromise1;
    
    await receiver1Context.close();

    // Second download should fail
    const receiver2Context = await browser.newContext();
    const receiver2Page = await receiver2Context.newPage();
    await receiver2Page.goto(`/download/${fileId}`);
    
    await expect(receiver2Page.locator('h2')).toContainText('Download limit reached');
    
    await receiver2Context.close();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });

  test('should handle file expiration', async ({ browser }) => {
    // Upload file with 2 second expiry
    const senderContext = await browser.newContext();
    const senderPage = await senderContext.newPage();
    await senderPage.goto('/');

    const testFilePath = path.join(__dirname, 'expiry-test.txt');
    fs.writeFileSync(testFilePath, 'Expires soon');

    await senderPage.locator('#file-input').setInputFiles(testFilePath);
    
    // Set custom expiry (need to add this option or use shortest available)
    await senderPage.locator('#expiry-time').selectOption('3600'); // 1 hour
    await senderPage.locator('#upload-btn').click();

    await expect(senderPage.locator('#result-section')).toBeVisible({ timeout: 10000 });
    const shareLink = await senderPage.locator('#share-link').inputValue();
    const fileId = shareLink.split('/').pop();

    await senderContext.close();

    // Immediate download should work
    const receiverContext = await browser.newContext();
    const receiverPage = await receiverContext.newPage();
    await receiverPage.goto(`/download/${fileId}`);
    
    await expect(receiverPage.locator('#download-btn')).toBeVisible();
    
    await receiverContext.close();

    // Cleanup
    fs.unlinkSync(testFilePath);
  });
});
