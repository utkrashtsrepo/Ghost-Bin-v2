# 🧪 Ghost Bin - Test Quick Reference

## Quick Commands

```bash
# Install dependencies
npm install

# Run all tests
npm run test:all

# Run unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e

# Watch mode
npm test

# UI mode
npm run test:ui

# Coverage
npm run test:unit -- --coverage

# Install Playwright browsers
npx playwright install
```

---

## Test Files

| Type | Location | Count |
|------|----------|-------|
| Unit | `tests/unit/*.test.js` | 2 files |
| Integration | `tests/integration/*.test.js` | 1 file |
| E2E | `tests/e2e/*.spec.js` | 3 files |

---

## Test Coverage

### Unit Tests (25 tests)

**utils.test.js:**
- ✅ formatBytes (6 tests)
- ✅ Password validation (3 tests)
- ✅ File validation (3 tests)
- ✅ ID generation (2 tests)

**encryption.test.js:**
- ✅ File encryption (6 tests)
- ✅ Filename encryption (4 tests)
- ✅ Large data encryption (1 test)

### Integration Tests (12 tests)

**server.test.js:**
- ✅ POST /api/upload (3 tests)
- ✅ GET /api/file/:id (3 tests)
- ✅ GET /api/download/:id (2 tests)
- ✅ File expiration (1 test)

### E2E Tests (15+ tests)

**upload.spec.js:**
- ✅ Upload page display
- ✅ Upload without password
- ✅ Upload with password
- ✅ Multiple files
- ✅ Button text changes
- ✅ Copy to clipboard

**download.spec.js:**
- ✅ Download page display
- ✅ Password prompt
- ✅ Wrong password rejection
- ✅ Correct password acceptance
- ✅ File download
- ✅ 404 handling

**workflow.spec.js:**
- ✅ Full encrypted workflow
- ✅ Full non-encrypted workflow
- ✅ Download limits
- ✅ File expiration

---

## Common Test Patterns

### Unit Test

```javascript
it('should do something', () => {
  const result = functionToTest(input);
  expect(result).toBe(expected);
});
```

### Integration Test

```javascript
it('should handle API request', async () => {
  const response = await request(app)
    .post('/api/endpoint')
    .send({ data: 'test' });
  
  expect(response.status).toBe(200);
});
```

### E2E Test

```javascript
test('should complete action', async ({ page }) => {
  await page.goto('/');
  await page.locator('#button').click();
  await expect(page.locator('#result')).toBeVisible();
});
```

---

## Debugging

```bash
# Debug unit tests
npx vitest --inspect-brk

# Debug E2E tests
npx playwright test --debug

# Run E2E in headed mode
npx playwright test --headed

# Run specific test
npx vitest tests/unit/utils.test.js
npx playwright test tests/e2e/upload.spec.js
```

---

## Expected Results

### All Tests Pass ✅

```
Unit Tests:        25 passed
Integration Tests: 12 passed
E2E Tests:         15+ passed
Total:            52+ tests passing
```

### Coverage Targets

- Statements: 80%+
- Branches: 75%+
- Functions: 80%+
- Lines: 80%+

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Tests timeout | Increase timeout in test |
| Port in use | `npx kill-port 5173` |
| Browser not found | `npx playwright install` |
| File not found | Use absolute paths |
| Flaky tests | Add proper waits |

---

## Before Committing

- [ ] `npm run test:all` passes
- [ ] No console errors
- [ ] Coverage meets targets
- [ ] New features tested
- [ ] Documentation updated

---

## CI/CD Integration

```yaml
# .github/workflows/test.yml
- run: npm install
- run: npm run test:unit
- run: npm run test:integration
- run: npx playwright install
- run: npm run test:e2e
```

---

**Quick Start:** `npm install && npm run test:all` 🚀
