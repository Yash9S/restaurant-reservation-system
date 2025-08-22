import jwt from "jsonwebtoken";

const verifyToken = (req) => {
  const authHeader = req.headers.get("authorization");

  console.log(
    "Auth Test - Headers received:",
    Object.fromEntries(req.headers.entries())
  );

  if (!authHeader) {
    console.log("Auth Test - No authorization header");
    throw new Error("No authorization header");
  }

  if (!authHeader.startsWith("Bearer ")) {
    console.log("Auth Test - Invalid authorization format");
    throw new Error("Invalid authorization format");
  }

  const token = authHeader.substring(7);
  console.log(
    "Auth Test - Token received:",
    token ? token.substring(0, 20) + "..." : "None"
  );

  // Check JWT_SECRET exists
  if (!process.env.JWT_SECRET) {
    console.error("Auth Test - JWT_SECRET not found in environment variables");
    throw new Error("Server configuration error - JWT_SECRET missing");
  }

  console.log("Auth Test - JWT_SECRET available:", !!process.env.JWT_SECRET);
  console.log("Auth Test - JWT_SECRET value:", process.env.JWT_SECRET);

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Auth Test - Token verified successfully:", decoded);
    return decoded;
  } catch (error) {
    console.error("Auth Test - JWT verification failed:", error);
    throw error;
  }
};

export async function POST(req) {
  try {
    console.log("=== AUTH TEST ENDPOINT ===");
    const decoded = verifyToken(req);

    return Response.json({
      success: true,
      message: "Authentication successful",
      user: {
        id: decoded.id,
        email: decoded.email,
        role: decoded.role,
      },
    });
  } catch (error) {
    console.error("Auth test failed:", error);

    if (error.message.includes("JWT_SECRET")) {
      return Response.json(
        { success: false, message: "Server configuration error" },
        { status: 500 }
      );
    }

    return Response.json(
      {
        success: false,
        message: "Authentication failed",
        error: error.message,
      },
      { status: 401 }
    );
  }
}
