class AppError extends Error {
  constructor(message, statusCode) {
    // 1. Call the parent class (Error) constructor to set the error message
    super(message);

    // 2. Set custom HTTP properties on the error object
    this.statusCode = statusCode;
    
    // Set status to 'fail' for 4xx client errors (e.g. 400, 404) and 'error' for 5xx server issues
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';

    // 3. Mark this error as operational (predicted client error, not a code crash)
    this.isOperational = true;

    // 4. Capture the exact file line stack trace where the error occurred
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
