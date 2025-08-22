// Debug script to test booking authentication
import jwt from "jsonwebtoken";

// Test JWT creation and verification
const JWT_SECRET = "your-super-secret-jwt-key-change-this-in-production";

// Create a test token (similar to what login creates)
const testPayload = {
  userId: 1,
  role: "customer",
  email: "test@test.com",
};

const token = jwt.sign(testPayload, JWT_SECRET, { expiresIn: "24h" });
console.log("Generated test token:", token);

// Test token verification
try {
  const decoded = jwt.verify(token, JWT_SECRET);
  console.log("Token verification successful:", decoded);
} catch (error) {
  console.error("Token verification failed:", error);
}

// Test authorization header format
const authHeader = `Bearer ${token}`;
console.log("Authorization header:", authHeader);

if (authHeader && authHeader.startsWith("Bearer ")) {
  const extractedToken = authHeader.substring(7);
  console.log("Extracted token matches?", extractedToken === token);
}
