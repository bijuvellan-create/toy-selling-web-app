const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || "Something went wrong";

  if (err.name === "CastError" && err.kind === "ObjectId") {
    status = 404;
    message = "The requested item could not be found";
  }

  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "value";
    message = `That ${field} is already in use`;
  }

  if (err.name === "ValidationError") {
    status = 422;
    message = Object.values(err.errors)[0]?.message || "Validation failed";
  }

  if (err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Images must be smaller than 5MB" : err.message;
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(`[error] ${status} ${req.method} ${req.originalUrl} - ${message}`);
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== "production" && status >= 500 ? { stack: err.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
