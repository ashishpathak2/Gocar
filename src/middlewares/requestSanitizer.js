const sanitize = (payload = {}) => {
  if (Array.isArray(payload)) {
    return payload.map(sanitize);
  }

  if (payload && typeof payload === 'object') {
    return Object.entries(payload).reduce((acc, [key, value]) => {
      const safeKey = key.replace(/[$.]/g, '');
      acc[safeKey] = sanitize(value);
      return acc;
    }, {});
  }

  if (typeof payload === 'string') {
    return payload.trim();
  }

  return payload;
};

function requestSanitizer(req, _res, next) {
  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  next();
}

module.exports = { requestSanitizer };
