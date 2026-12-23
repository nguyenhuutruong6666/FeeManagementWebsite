const SKIP_FIELDS = new Set([
  'password',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'rulesJson',
]);

export const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const stripXss = (value) => {
  if (typeof value !== 'string') return value;
  return value
    // Remove <script>...</script> and <iframe>...</iframe> blocks
    .replace(/<\s*(script|iframe|object|embed|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    // Remove remaining HTML tags
    .replace(/<\/?[a-z][^>]*>/gi, '')
    // Neutralize javascript: / vbscript: / data:text/html URIs
    .replace(/(javascript|vbscript)\s*:/gi, '')
    // Remove inline event handlers like onclick=
    .replace(/\bon\w+\s*=\s*(['"]).*?\1/gi, '')
    .trim();
};

const sanitizeObject = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item));
  }
  if (obj && typeof obj === 'object') {
    const cleaned = {};
    for (const [key, val] of Object.entries(obj)) {
      if (SKIP_FIELDS.has(key)) {
        cleaned[key] = val;
      } else {
        cleaned[key] = sanitizeObject(val);
      }
    }
    return cleaned;
  }
  return stripXss(obj);
};

export const sanitizeMiddleware = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query);
  }
  next();
};
