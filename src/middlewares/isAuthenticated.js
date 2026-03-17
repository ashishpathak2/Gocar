const { verifyToken } = require('../utils/generateJwtToken');

function getSessionUserId(req) {
  return req.session?.localUserId || req.session?.passport?.user?._id || req.session?.passport?.user;
}

function isAuthenticated(req, res, next) {
  const sessionUserId = getSessionUserId(req);

  if (req.isAuthenticated?.() || sessionUserId) {
    return next();
  }

  const token = req.cookies?.uid;
  if (token) {
    try {
      verifyToken(token);
      return next();
    } catch (_error) {
      res.clearCookie('uid');
    }
  }

  req.flash('error', 'Please login.');
  return res.redirect(req.get('Referrer') || '/');
}

function isAdminAuthenticated(req, res, next) {
  if (req.session?.adminId) {
    return next();
  }
  req.flash('error', 'Page not found');
  return res.redirect(req.get('Referrer') || '/');
}

module.exports = {
  isAuthenticated,
  isAdminAuthenticated,
};
