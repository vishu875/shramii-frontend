import "dotenv/config";

const jwtSecret = process.env.JWT_SECRET;
const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
if (!jwtSecret) {
  throw new Error("JWT_SECRET is required. Copy server/.env.example to server/.env.");
}
if (Boolean(razorpayKeyId) !== Boolean(razorpayKeySecret)) {
  throw new Error("Set both RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET, or leave both unset.");
}
if (razorpayKeyId && !razorpayKeyId.startsWith("rzp_test_")) {
  throw new Error("Shramii accepts Razorpay test-mode keys only.");
}

export const config = {
  port: Number(process.env.PORT ?? 3001),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "2h",
  razorpayKeyId,
  razorpayKeySecret,
};
