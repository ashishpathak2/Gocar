const { errorResponse } = require('../utils/apiResponse');

function notFoundHandler(req, res, next) {
  const err = new Error('Route not found');
  err.status = 404;
  next(err);
}

function globalErrorHandler(err, req, res, _next) {
  const status = err.status || 500;

  if (req.originalUrl.startsWith('/car-suggestions')) {
    return errorResponse(res, status === 500 ? 'Internal server error' : err.message, status);
  }

  if (status === 404) {
    req.flash('error', 'Page not found');
    return res.redirect(req.get('Referrer') || '/');
  }

  console.error(`[ERROR] ${req.method} ${req.originalUrl}`, err);
  req.flash('error', 'Something went wrong');
  return res.status(status).render('error');
}

module.exports = {
  notFoundHandler,
  globalErrorHandler,
};
