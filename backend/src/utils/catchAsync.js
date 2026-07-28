const catchAsync = (fn) => {
  return (req, res, next) => {
    // Execute the async controller function and catch any rejected promises,
    // automatically forwarding the error to the global Express handler using next()
    fn(req, res, next).catch(next);
  };
};

export default catchAsync;
