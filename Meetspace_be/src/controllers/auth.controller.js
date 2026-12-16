
import * as AuthService from "../services/auth.service.js";

// Login Controller
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Call authentication service
    const result = await AuthService.loginUser({
      email: email.trim(),
      password
    });

    // Send login response
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });

  } catch (error) {
    next(error);
  }
};
