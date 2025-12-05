# 🧪 Ghost Bin - Testing Documentation

## Test Suite Overview

Ghost Bin includes comprehensive testing at three levels:
1. **Unit Tests** - Individual function testing
2. **Integration Tests** - API and server testing
3. **End-to-End Tests** - Full user workflow testing

---

## 📦 Installation

Install test dependencies:

```bash
npm install
```

This will install:
- `vitest` - Unit test framework
- `@vitest/ui` - Visual test UI
- `jsdom` - DOM simulation
- `supertest` - HTTP testing
- `playwright` - E2E testing
- `@playwright/test` - Playwright test runner

---

## 🚀 Running Tests

### All Tests

```bash
npm run test:all
```

Runs unit tests, integration tests, and E2E tests sequentially.

### Unit Tests

```bash
npm run test:unit
```

Runs all unit tests with verbose output.

### Integration Tests

```bash
npm run test:integration
```

Runs server and API integration tests.

### End-to-End Tests

```bash
npm run test:e2e
```

Runs Playwright E2E tests in all browsers.

### Watch Mode

```bash
npm test
```

Runs tests in watch mode (re-runs on file changes).

### UI Mode

```bash
npm run test:ui
```

Opens Vitest UI for interactive testing.

---

## 📁 Test Structure

```
tests/
├── setup.js                    # Test configuration
├── unit/                       # Unit tests
│   ├── utils.test.js          # Utility function tests
│   └── encryption.test.js     # Encryption tests
├── integration/               # Integration tests
│   └── server.test.js        # Server API tests
└── e2e/                       # End-to-end tests
    ├── upload.spec.js        # Upload workflow tests
    ├── download.spec.js      # Download workflow tests
    └── workflow.spec.js      # Complete workflow tests
```

---

## 🧪 Unit Tests

### What's Tested

**Utility Functions:**
- `formatBytes()` - File size formatting
- Password validation
- File size validation
- ID generation

**Encryption:**
- AES-256 encryption/decryption
- Filename encryption
- Password handling
- Special characters
- Large data encryption

### Running Unit Tests

```bash
npm run test:unit
```

### Example Output

```
✓ tests/unit/utils.test.js (15)
  ✓ Utility Functions (15)
    ✓ formatBytes (6)
      ✓ should format 0 bytes
      ✓ should format bytes
      ✓ should format kilobytes
      ✓ should format megabytes
      ✓ should format gigabytes
      ✓ should handle decimal values
    ✓ Password Validation (3)
    ✓ File Validation (3)
    ✓ ID Generation (2)

✓ tests/unit/encryption.test.js (10)
  ✓ Encryption Functions (10)
    ✓ File Encryption (6)
    ✓ Filename Encryption (4)

Test Files  2 passed (2)
Tests  25 passed (25)
```

---

## 🔗 Integration Tests

### What's Tested

**Server Endpoints:**
- `POST /api/upload` - File upload
- `GET /api/file/:id` - File info retrieval
- `GET /api/download/:id` - File download

**Features:**
- Encrypted file upload
- Non-encrypted file upload
- Multiple file upload
- Download counter
- File expiration
- Error handling

### Running Integration Tests

```bash
npm run test:integration
```

### Example Output

```
✓ tests/integration/server.test.js (12)
  ✓ Server Integration Tests (12)
    ✓ POST /api/upload (3)
      ✓ should upload non-encrypted file
      ✓ should upload encrypted file
      ✓ should handle multiple files
    ✓ GET /api/file/:id (3)
      ✓ should get file info for non-encrypted file
      ✓ should get file info for encrypted file
      ✓ should return 404 for non-existent file
    ✓ GET /api/download/:id (2)
      ✓ should download file and decrement counter
      ✓ should return 404 after download limit reached
    ✓ File Expiration (1)
      ✓ should return 404 for expired file

Test Files  1 passed (1)
Tests  12 passed (12)
```

---

## 🎭 End-to-End Tests

### What's Tested

**Upload Workflow:**
- File selection
- Password optional/required
- Button text changes
- Progress indicators
- Result display
- Link generation

**Download Workflow:**
- Password verification
- Filename visibility
- File download
- Error handling
- Download limits

**Complete Workflows:**
- Encrypted file sharing
- Non-encrypted file sharing
- Download limits enforcement
- File expiration

### Running E2E Tests

```bash
npm run test:e2e
```

### Running Specific Browser

```bash
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Running in UI Mode

```bash
npx playwright test --ui
```

### Example Output

```
Running 15 tests using 3 workers

  ✓ [chromium] › upload.spec.js:8:3 › File Upload › should display upload page correctly
  ✓ [chromium] › upload.spec.js:15:3 › File Upload › should upload file without password
  ✓ [chromium] › upload.spec.js:40:3 › File Upload › should upload file with password
  ✓ [chromium] › download.spec.js:45:3 › File Download › should display download page
  ✓ [chromium] › download.spec.js:55:3 › File Download › should display password prompt
  ✓ [chromium] › workflow.spec.js:8:3 › Complete Workflow › should complete full workflow

  15 passed (45s)
```

---

## 📊 Test Coverage

### Viewing Coverage

```bash
npm run test:unit -- --coverage
```

### Coverage Report

Coverage reports are generated in:
- `coverage/index.html` - HTML report
- `coverage/coverage-final.json` - JSON report

### Target Coverage

| Metric | Target | Current |
|--------|--------|---------|
| Statements | 80% | TBD |
| Branches | 75% | TBD |
| Functions | 80% | TBD |
| Lines | 80% | TBD |

---

## 🐛 Debugging Tests

### Unit Tests

```bash
# Run specific test file
npx vitest tests/unit/encryption.test.js

# Run specific test
npx vitest -t "should encrypt file data"

# Debug mode
npx vitest --inspect-brk
```

### Integration Tests

```bash
# Run with verbose output
npm run test:integration -- --reporter=verbose

# Run specific test
npx vitest tests/integration/server.test.js -t "should upload"
```

### E2E Tests

```bash
# Debug mode
npx playwright test --debug

# Headed mode (see browser)
npx playwright test --headed

# Specific test
npx playwright test tests/e2e/upload.spec.js

# With trace
npx playwright test --trace on
```

---

## 📝 Writing New Tests

### Unit Test Template

```javascript
import { describe, it, expect } from 'vitest';

describe('Feature Name', () => {
  describe('Function Name', () => {
    it('should do something', () => {
      // Arrange
      const input = 'test';
      
      // Act
      const result = functionToTest(input);
      
      // Assert
      expect(result).toBe('expected');
    });
  });
});
```

### Integration Test Template

```javascript
import { describe, it, expect } from 'vitest';
import request from 'supertest';

describe('API Endpoint', () => {
  it('should handle request', async () => {
    const response = await request(app)
      .post('/api/endpoint')
      .send({ data: 'test' });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('result');
  });
});
```

### E2E Test Template

```javascript
import { test, expect } from '@playwright/test';

test('should complete user action', async ({ page }) => {
  await page.goto('/');
  
  await page.locator('#element').click();
  
  await expect(page.locator('#result')).toBeVisible();
});
```

---

## 🔍 Test Scenarios

### Unit Test Scenarios

✅ **Covered:**
- Byte formatting (all sizes)
- Password validation (empty, whitespace, valid)
- File size validation (zero, valid, oversized)
- Encryption/decryption (basic, wrong password, special chars)
- Filename encryption (basic, long names, special chars)

### Integration Test Scenarios

✅ **Covered:**
- File upload (encrypted, non-encrypted, multiple)
- File info retrieval (encrypted, non-encrypted, not found)
- File download (basic, counter decrement, limit reached)
- File expiration (expired files return 404)

### E2E Test Scenarios

✅ **Covered:**
- Upload without password
- Upload with password
- Multiple file upload
- Button text changes
- Password verification (correct, incorrect)
- Filename visibility (hidden, revealed)
- File download
- Download limits
- Complete workflows

---

## 🎯 Test Best Practices

### Do's ✅

- Write descriptive test names
- Test one thing per test
- Use arrange-act-assert pattern
- Clean up test files
- Mock external dependencies
- Test edge cases
- Test error conditions

### Don'ts ❌

- Don't test implementation details
- Don't write flaky tests
- Don't skip cleanup
- Don't hardcode values
- Don't test third-party code
- Don't write dependent tests

---

## 🚨 Common Issues

### Issue: Tests Timeout

**Solution:**
```javascript
// Increase timeout
test('slow test', async ({ page }) => {
  test.setTimeout(60000); // 60 seconds
  // ... test code
});
```

### Issue: File Not Found

**Solution:**
```javascript
// Use absolute paths
const testFile = path.join(__dirname, 'test-file.txt');
```

### Issue: Port Already in Use

**Solution:**
```bash
# Kill process on port
npx kill-port 5173
npx kill-port 3000
```

### Issue: Browser Not Installed

**Solution:**
```bash
npx playwright install
```

---

## 📈 Continuous Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm run test:unit
      - run: npm run test:integration
      - run: npx playwright install
      - run: npm run test:e2e
```

---

## 📊 Test Reports

### HTML Report (E2E)

```bash
npx playwright show-report
```

### JSON Report (Unit)

```bash
npm run test:unit -- --reporter=json --outputFile=test-results.json
```

### Coverage Report

```bash
npm run test:unit -- --coverage
open coverage/index.html
```

---

## 🔄 Test Maintenance

### Regular Tasks

- [ ] Update tests when features change
- [ ] Remove obsolete tests
- [ ] Add tests for new features
- [ ] Review test coverage
- [ ] Fix flaky tests
- [ ] Update test dependencies

### Monthly Review

- Review test execution time
- Check for duplicate tests
- Update test documentation
- Review coverage reports
- Optimize slow tests

---

## 📚 Resources

### Documentation

- [Vitest Docs](https://vitest.dev/)
- [Playwright Docs](https://playwright.dev/)
- [Supertest Docs](https://github.com/visionmedia/supertest)

### Tutorials

- [Testing Best Practices](https://testingjavascript.com/)
- [E2E Testing Guide](https://playwright.dev/docs/intro)
- [Unit Testing Guide](https://vitest.dev/guide/)

---

## 🎓 Test Checklist

Before committing:

- [ ] All tests pass
- [ ] New features have tests
- [ ] Coverage meets targets
- [ ] No console errors
- [ ] Tests are documented
- [ ] Cleanup is handled
- [ ] Edge cases covered

---

**Happy Testing!** 🧪👻
