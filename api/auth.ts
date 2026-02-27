import type { VercelRequest, VercelResponse } from "@vercel/node";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { getDb } from "../server/db";
import { v4 as uuidv4 } from "uuid";

const db = getDb("auth");
const JWT_SECRET = process.env.JWT_SECRET || "palestine-secret-key";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const path = req.url?.split("?")[0] || "";

    // ✅ Register
    if (path.endsWith("/register") && req.method === "POST") {
      const { email, password } = (req.body ?? {}) as {
        email?: string;
        password?: string;
      };

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const id = uuidv4();

      try {
        db.prepare("INSERT INTO users (id, email, password) VALUES (?, ?, ?)").run(
          id,
          email,
          hashedPassword
        );

        const userDb = getDb("user");
        userDb
          .prepare(
            "INSERT INTO profiles (user_id, username, display_name) VALUES (?, ?, ?)"
          )
          .run(
            id,
            email.split("@")[0] + Math.floor(Math.random() * 1000),
            email.split("@")[0]
          );

        return res.status(201).json({ message: "User registered successfully" });
      } catch {
        return res.status(400).json({ error: "Email already exists" });
      }
    }

    // ✅ Login
    if (path.endsWith("/login") && req.method === "POST") {
      const { email, password } = (req.body ?? {}) as {
        email?: string;
        password?: string;
      };

      if (!email || !password) {
        return res.status(400).json({ error: "Email and password required" });
      }

      const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.json({
        token,
        user: { id: user.id, email: user.email, role: user.role },
      });
    }

    // ❌ Not Found
    return res.status(404).json({ error: "Not found" });
  } catch (error) {
    console.error("Auth Route Error:", error);
    return res.status(500).json({ error: "Failed to process request" });
  }
}