const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = res.statusCode >= 400 ? res.statusCode : 500;
  let message = err.message || 'Something went wrong';

  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    status = 404;
    message = 'Record not found';
  }
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }
  if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `That ${field} is already registered`;
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'Image is too large (maximum 5 MB)';
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === 'development' && status >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
