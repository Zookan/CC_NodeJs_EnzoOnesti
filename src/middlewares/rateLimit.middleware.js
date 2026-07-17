const buckets = new Map();

function createRateLimiter({ windowMs = 60_000, max = 20, keyPrefix = "" }) {
  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = buckets.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > bucket.resetAt) {
      bucket.count = 0;
      bucket.resetAt = now + windowMs;
    }

    bucket.count += 1;
    buckets.set(key, bucket);

    if (bucket.count > max) {
      return res.status(429).json({
        message: "Trop de requetes. Reessayez dans quelques instants.",
      });
    }

    return next();
  };
}

const authRateLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 15,
  keyPrefix: "auth",
});

module.exports = { authRateLimiter, createRateLimiter };
