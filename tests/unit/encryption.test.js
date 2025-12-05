import { describe, it, expect, beforeEach } from 'vitest';
import CryptoJS from 'crypto-js';

describe('Encryption Functions', () => {
  describe('File Encryption', () => {
    it('should encrypt file data with AES-256', () => {
      const testData = 'This is test file content';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      
      expect(encrypted).toBeDefined();
      expect(encrypted).not.toBe(testData);
      expect(encrypted.length).toBeGreaterThan(0);
    });

    it('should decrypt encrypted data with correct password', () => {
      const testData = 'This is test file content';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(testData);
    });

    it('should fail to decrypt with wrong password', () => {
      const testData = 'This is test file content';
      const password = 'TestPassword123';
      const wrongPassword = 'WrongPassword456';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, wrongPassword).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).not.toBe(testData);
      expect(decrypted).toBe('');
    });

    it('should handle empty password', () => {
      const testData = 'This is test file content';
      const password = '';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(testData);
    });

    it('should handle special characters in password', () => {
      const testData = 'This is test file content';
      const password = 'P@ssw0rd!#$%^&*()';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(testData);
    });

    it('should handle unicode characters in data', () => {
      const testData = 'Hello 世界 🌍 مرحبا';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(testData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(testData);
    });
  });

  describe('Filename Encryption', () => {
    it('should encrypt filename', () => {
      const filename = 'secret_document.pdf';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(filename, password).toString();
      
      expect(encrypted).toBeDefined();
      expect(encrypted).not.toBe(filename);
      expect(encrypted).not.toContain('secret');
      expect(encrypted).not.toContain('.pdf');
    });

    it('should decrypt filename with correct password', () => {
      const filename = 'secret_document.pdf';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(filename, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(filename);
    });

    it('should handle long filenames', () => {
      const filename = 'a'.repeat(255) + '.pdf';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(filename, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(filename);
    });

    it('should handle filenames with special characters', () => {
      const filename = 'file (1) [copy] #2.pdf';
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(filename, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(filename);
    });
  });

  describe('Large Data Encryption', () => {
    it('should handle large data (1MB)', () => {
      const largeData = 'x'.repeat(1024 * 1024); // 1MB
      const password = 'TestPassword123';
      
      const encrypted = CryptoJS.AES.encrypt(largeData, password).toString();
      const decrypted = CryptoJS.AES.decrypt(encrypted, password).toString(CryptoJS.enc.Utf8);
      
      expect(decrypted).toBe(largeData);
    });
  });
});
