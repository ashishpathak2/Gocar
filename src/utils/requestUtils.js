const parseInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const sanitizeText = (value = '') => value.toString().trim().replace(/[<>$]/g, '');

const getPagination = (page, limit, maxLimit = 50) => {
  const currentPage = Math.max(parseInteger(page, 1), 1);
  const pageLimit = Math.min(Math.max(parseInteger(limit, 12), 1), maxLimit);
  const skip = (currentPage - 1) * pageLimit;
  return { currentPage, pageLimit, skip };
};

module.exports = {
  parseInteger,
  sanitizeText,
  getPagination,
};
