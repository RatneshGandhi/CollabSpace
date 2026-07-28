// Format errors sent during development - includes stack traces for debugging
const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack,
  });
};

// Format errors sent to production clients - hides sensitive stack details
const sendErrorProd = (err, res) => {
  // 1. Operational, trusted error: send user-friendly message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    // 2. Programming or unknown error (e.g. database disconnect, third-party API crash)
    // Log the actual crash details for developers to fix later
    console.error('CRITICAL DATABASE/SERVER BUG 💥:', err);

    // Send generic response to user, shielding system internals
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong on our server.',
    });
  }
};

export const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    sendErrorProd(err, res);
  }
};
