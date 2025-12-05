# 🔐 Ghost Bin - Security Guide

## Security Architecture

### Encryption Model

**Client-Side Encryption (E2EE)**
```
User's Browser → Encrypt with AES-256 → Upload Encrypted → Server Storage
                      ↓
                  Password
                      ↓
              (Never sent to server)
```

**Decryption Flow**
```
Download Link → Server sends encrypted data → User enters password → 
Browser decrypts → Original file → Auto-delete from server
```

### Key Security Principles

1. **Zero-Knowledge Architecture**
   - Server never has access to encryption keys
   - Passwords never transmitted to server
   - Files encrypted before upload
   - Server only stores encrypted blobs

2. **Defense in Depth**
   - Client-side encryption (primary)
   - Time-based expiration (secondary)
   - Download limits (tertiary)
   - Automatic cleanup (quaternary)

3. **Minimal Data Retention**
   - Files deleted after download
   - No permanent storage
   - Memory-only metadata
   - No user tracking

## Encryption Details

### Algorithm: AES-256
- **Type**: Advanced Encryption Standard
- **Key Size**: 256-bit
- **Mode**: CBC (Cipher Block Chaining)
- **Library**: CryptoJS
- **Strength**: Military-grade encryption

### Password Handling
```javascript
// Password never leaves browser
const encrypted = CryptoJS.AES.encrypt(fileData, password);

// Only encrypted data uploaded
uploadToServer(encrypted);

// Password required for decryption
const decrypted = CryptoJS.AES.decrypt(encryptedData, password);
```

## Threat Model

### What Ghost Bin Protects Against

✅ **Server Compromise**
- Even if server is hacked, files are encrypted
- Attacker cannot decrypt without passwords
- No plaintext data on server

✅ **Network Interception**
- Files already encrypted before transmission
- MITM attacks see only encrypted data
- Passwords never transmitted

✅ **Unauthorized Access**
- Files require password to decrypt
- Download limits prevent brute force
- Time expiration limits exposure window

✅ **Data Leaks**
- No permanent storage
- Automatic deletion
- No user accounts or profiles

### What Ghost Bin Does NOT Protect Against

❌ **Weak Passwords**
- User must choose strong passwords
- No password strength enforcement (by design)
- Weak passwords can be brute-forced offline

❌ **Compromised Endpoints**
- If sender's device is compromised, files can be intercepted
- If receiver's device is compromised, decrypted files exposed
- Keyloggers can capture passwords

❌ **Social Engineering**
- Users can be tricked into sharing passwords
- Phishing attacks on link/password sharing
- No protection against user mistakes

❌ **Metadata Leakage**
- File names visible to server
- File sizes visible to server
- Upload/download times logged
- IP addresses in server logs

## Best Practices

### For Senders

**Password Security**
```
✅ DO:
- Use strong, unique passwords (12+ characters)
- Include uppercase, lowercase, numbers, symbols
- Use password generator if possible
- Share password via different channel than link

❌ DON'T:
- Reuse passwords
- Use dictionary words
- Share password in same message as link
- Use predictable patterns
```

**Sharing Strategy**
```
✅ DO:
- Send link via email
- Send password via SMS/phone call
- Use short expiration times
- Set download limit to 1 for sensitive files

❌ DON'T:
- Send both link and password together
- Use long expiration for sensitive data
- Allow unlimited downloads
- Share publicly
```

### For Receivers

**Download Security**
```
✅ DO:
- Verify sender identity before downloading
- Use secure device for sensitive files
- Delete files after use
- Scan files with antivirus

❌ DON'T:
- Download from unknown senders
- Use public computers for sensitive files
- Share received files without permission
- Keep files longer than necessary
```

## Production Deployment

### Essential Security Measures

**1. HTTPS/TLS**
```nginx
# Use HTTPS for all connections
server {
    listen 443 ssl http2;
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
}
```

**2. Rate Limiting**
```javascript
// Prevent brute force attacks
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

**3. CAPTCHA Protection**
```javascript
// Prevent automated attacks
import { verifyCaptcha } from './captcha';

app.post('/api/upload', async (req, res) => {
  const captchaValid = await verifyCaptcha(req.body.captcha);
  if (!captchaValid) {
    return res.status(400).json({ error: 'Invalid CAPTCHA' });
  }
  // ... rest of upload logic
});
```

**4. Content Security Policy**
```javascript
// Prevent XSS attacks
app.use((req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'"
  );
  next();
});
```

**5. Secure Headers**
```javascript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: true,
  xssFilter: true,
  noSniff: true,
  referrerPolicy: { policy: 'no-referrer' }
}));
```

### Infrastructure Security

**File System**
```bash
# Restrict upload directory permissions
chmod 700 /path/to/uploads
chown appuser:appuser /path/to/uploads

# Use separate partition for uploads
mount -o noexec,nosuid /dev/sdb1 /path/to/uploads
```

**Firewall Rules**
```bash
# Only allow necessary ports
ufw allow 443/tcp  # HTTPS
ufw allow 22/tcp   # SSH (from specific IPs only)
ufw enable
```

**Monitoring**
```javascript
// Log security events
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'security.log' })
  ]
});

// Log suspicious activity
app.use((req, res, next) => {
  logger.info({
    ip: req.ip,
    method: req.method,
    path: req.path,
    timestamp: new Date()
  });
  next();
});
```

## Security Checklist

### Development
- [ ] Use HTTPS in production
- [ ] Implement rate limiting
- [ ] Add CAPTCHA protection
- [ ] Set secure headers
- [ ] Enable CORS properly
- [ ] Validate all inputs
- [ ] Sanitize file names
- [ ] Limit file sizes
- [ ] Use environment variables for secrets

### Deployment
- [ ] Use strong server passwords
- [ ] Keep software updated
- [ ] Configure firewall
- [ ] Set up monitoring
- [ ] Enable logging
- [ ] Regular backups (of code, not files)
- [ ] Disaster recovery plan
- [ ] Security audit

### Operations
- [ ] Monitor logs regularly
- [ ] Review access patterns
- [ ] Update dependencies
- [ ] Patch vulnerabilities
- [ ] Test disaster recovery
- [ ] Review security policies
- [ ] Train users on security

## Vulnerability Reporting

If you discover a security vulnerability in Ghost Bin:

1. **Do NOT** open a public issue
2. Email security details privately
3. Include:
   - Description of vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)
4. Allow reasonable time for fix before disclosure

## Security Limitations

### Known Limitations

**1. Password Strength**
- No enforced password requirements
- Users can choose weak passwords
- No password strength meter (by design for simplicity)

**2. Metadata Exposure**
- File names visible to server
- File sizes visible to server
- Upload/download times logged

**3. Memory Storage**
- Metadata lost on server restart
- No persistent database
- Files become inaccessible after restart

**4. No Authentication**
- Anyone can upload files
- No user accounts
- No upload quotas per user

### Mitigation Strategies

**For Password Weakness**
- Educate users on password security
- Provide password generation tool
- Show password strength indicator
- Recommend password managers

**For Metadata Exposure**
- Use generic file names
- Pad file sizes
- Implement metadata encryption
- Use Tor for anonymity

**For Memory Storage**
- Use Redis for persistence
- Implement database backup
- Add file recovery mechanism
- Document restart procedures

## Compliance Considerations

### GDPR Compliance
- ✅ No personal data collected
- ✅ No user tracking
- ✅ Automatic data deletion
- ✅ No data retention
- ⚠️ IP addresses in logs (configure log retention)

### HIPAA Compliance
- ⚠️ Additional measures needed for healthcare data
- ⚠️ Audit logs required
- ⚠️ Access controls needed
- ⚠️ Business associate agreement required

### PCI DSS Compliance
- ❌ Not suitable for credit card data
- ❌ Additional security controls needed
- ❌ Compliance audit required

## Conclusion

Ghost Bin provides strong security through client-side encryption, but security is a shared responsibility. Users must:

1. Choose strong passwords
2. Share passwords securely
3. Use appropriate expiration times
4. Verify recipient identity
5. Use HTTPS in production

For production use with highly sensitive data, implement additional security measures as outlined in this guide.

---

**Remember**: Security is only as strong as its weakest link. Stay vigilant! 🔐
