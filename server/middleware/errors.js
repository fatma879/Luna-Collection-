// Lets us write async routes without try/catch in each one
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// One place that turns any error into a clean JSON answer
const errorHandler = (err, req, res, next) => {
  console.error(err.message);
  if (err.name === "CastError") return res.status(404).json({ message: "Not found" });
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors).map((e) => e.message).join(", ");
    return res.status(400).json({ message });
  }
  if (err.code === 11000) return res.status(400).json({ message: "This already exists" });
  res.status(500).json({ message: "Something went wrong" });
};

module.exports = { asyncHandler, errorHandler };