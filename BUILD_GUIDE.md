# 🏗️ Ghost Bin - Build Guide

## Quick Build

```bash
# Development build
npm run build

# Production deployment
npm run build && npm start
```

## Build Process

### 1. Development Build

```bash
npm run build
```

**What happens:**
- Vite bundles all assets
- CSS is minified and combined
- JavaScript is bundled and minified
- Files are output to `dist/` directory
- Assets are hashed for cache busting

**Output:**
```
dist/
├── index.html          # Main upload page
├── download.html       # Download page
└── assets/
    ├── index-[hash].css    # Combined styles
    ├── main-[hash].js      # Main app bundle
    ├── download-[hash].js  # Download page bundle
    └── index-[hash].js     # Vendor libraries (crypto-js, etc.)
```

### 2. Production Deployment

```bash
# Build for production
npm run build

# Start production server
npm start
```

**Production server:**
- Serves built files from `dist/`
- Handles API endpoints
- Manages file uploads/downloads
- Automatic cleanup

## Build Configuration

### Vite Configuration

The build uses Vite's default configuration with:
- **Entry points:** `index.html`, `download.html`
- **Output:** `dist/` directory
- **Minification:** Enabled
- **Source maps:** Disabled in production
- **Asset optimization:** Enabled

### Custom Configuration

Create `vite.config.js` for custom settings:

```javascript
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      input: {
        main: 'index.html',
        download: 'download.html'
      }
    }
  }
});
```

## Build Optimization

### File Sizes (Gzipped)

| File | Size | Description |
|------|------|-------------|
| index.html | 1.68 KB | Main page |
| download.html | 0.53 KB | Download page |
| CSS bundle | 2.64 KB | All styles |
| Main JS | 1.90 KB | Upload logic |
| Download JS | 2.67 KB | Download logic |
| Vendor JS | 26.58 KB | CryptoJS library |

**Total:** ~36 KB (gzipped)

### Performance Tips

1. **Enable gzip compression** on your server
2. **Set cache headers** for static assets
3. **Use CDN** for faster delivery
4. **Enable HTTP/2** for better performance

## Deployment Options

### Option 1: Simple Deployment

```bash
# Build
npm run build

# Copy dist/ to web server
cp -r dist/* /var/www/html/

# Start backend
npm start
```

### Option 2: Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

### Option 3: Static + API Deployment

**Frontend (Static):**
- Deploy `dist/` to Netlify, Vercel, or S3
- Configure redirects for SPA routing

**Backend (API):**
- Deploy server to Heroku, Railway, or VPS
- Update API endpoints in frontend

## Environment Variables

### Production Settings

```bash
# .env
NODE_ENV=production
PORT=3000
MAX_FILE_SIZE=104857600  # 100MB
UPLOAD_DIR=/tmp/uploads
```

### Build-time Variables

```bash
# Build with custom API URL
VITE_API_URL=https://api.ghostbin.com npm run build
```

## Build Verification

### Check Build Output

```bash
# List built files
ls -la dist/

# Check file sizes
du -h dist/*

# Verify HTML files
cat dist/index.html | grep -o 'assets/[^"]*'
```

### Test Built Version

```bash
# Serve built files locally
npx serve dist

# Or use production server
npm start
```

## Troubleshooting

### Common Issues

**Issue: Build fails with module errors**
```bash
# Solution: Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Issue: Assets not loading**
```bash
# Solution: Check base path in vite config
export default defineConfig({
  base: '/your-subdirectory/'
});
```

**Issue: Large bundle size**
```bash
# Solution: Analyze bundle
npm install --save-dev rollup-plugin-visualizer
# Add to vite.config.js and rebuild
```

### Build Analysis

```bash
# Install analyzer
npm install --save-dev rollup-plugin-visualizer

# Add to vite.config.js
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    visualizer({
      filename: 'dist/stats.html',
      open: true
    })
  ]
});

# Build and analyze
npm run build
```

## CI/CD Integration

### GitHub Actions

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm run test:all
      - run: npm run build
      
      - name: Deploy
        run: |
          # Deploy dist/ to your server
          rsync -avz dist/ user@server:/var/www/html/
```

## Performance Monitoring

### Lighthouse Scores

Target scores for built version:
- **Performance:** 90+
- **Accessibility:** 95+
- **Best Practices:** 90+
- **SEO:** 85+

### Bundle Analysis

Monitor bundle sizes:
- Keep vendor bundle < 30KB gzipped
- Keep app bundles < 5KB gzipped each
- Total initial load < 50KB gzipped

## Security Considerations

### Build Security

1. **Audit dependencies** before building
2. **Use lock files** for reproducible builds
3. **Scan for vulnerabilities** in dependencies
4. **Minimize exposed APIs** in production

```bash
# Security audit
npm audit
npm audit fix

# Check for outdated packages
npm outdated
```

## Maintenance

### Regular Tasks

- [ ] Update dependencies monthly
- [ ] Run security audits
- [ ] Monitor bundle sizes
- [ ] Test build process
- [ ] Update documentation

### Build Optimization

- [ ] Enable tree shaking
- [ ] Use dynamic imports for large features
- [ ] Optimize images and assets
- [ ] Configure proper caching headers
- [ ] Monitor Core Web Vitals

---

## Summary

**Ghost Bin build process:**
1. `npm run build` - Creates optimized production build
2. `npm start` - Serves built files with API backend
3. Total size: ~36KB gzipped
4. Ready for production deployment

**Build is working perfectly!** 🚀👻