# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Measures Implemented

### Authentication & Authorization

- **Firebase Authentication** with phone number OTP
- **Custom Claims** for role-based access (admin, rider, restaurant)
- **Session Management** with secure token handling
- **Guest Mode** with limited permissions

### Database Security

- **Firestore Security Rules** with strict access control
- **Field-level validation** for data integrity
- **Rate limiting** to prevent abuse
- **Input sanitization** to prevent injection attacks

### Storage Security

- **File type validation** (images only)
- **File size limits** (5MB max)
- **Path-based access control**
- **Virus scanning** (recommended for production)

### API Security

- **Cloud Functions** with authentication checks
- **Rate limiting** on all endpoints
- **Input validation** on all requests
- **CORS configuration**

### Client-Side Security

- **XSS Protection** with DOMPurify
- **CSRF Protection** with Firebase tokens
- **Content Security Policy** headers
- **Secure HTTP headers**

## Reporting a Vulnerability

If you discover a security vulnerability, please:

1. **DO NOT** open a public issue
2. Email security@raahi.pk with details
3. Include steps to reproduce
4. Allow 48 hours for initial response
5. Allow 7 days for vulnerability assessment

## Security Checklist for Production

### Pre-Deployment

- [ ] All Firebase security rules deployed
- [ ] Environment variables secured
- [ ] No hardcoded secrets in code
- [ ] HTTPS enabled
- [ ] CSP headers configured
- [ ] Error handling implemented
- [ ] Logging and monitoring enabled

### Post-Deployment

- [ ] Regular security audits
- [ ] Monitor error logs
- [ ] Update dependencies monthly
- [ ] Review access logs
- [ ] Test security rules quarterly

## Best Practices

### For Developers

1. Never commit `.env` files
2. Use parameterized queries
3. Validate all inputs
4. Sanitize user-generated content
5. Use HTTPS for all API calls
6. Implement proper error handling
7. Log security events

### For Administrators

1. Enable 2FA on Firebase account
2. Regularly review user permissions
3. Monitor Cloud Functions usage
4. Set up billing alerts
5. Backup data regularly
6. Review security rules periodically

## Security Contacts

- Security Team: security@raahi.pk
- Emergency: +92-XXX-XXXXXXX
