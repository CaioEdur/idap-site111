import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { prisma } from "../db/client.js";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, email: user.email, name: user.name, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn as jwt.SignOptions["expiresIn"] }
  );
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : undefined;
  const cookieToken = (req as Request & { cookies?: Record<string, string> }).cookies?.cms_token;
  const token = bearer || cookieToken;

  if (!token) {
    res.status(401).json({ error: "Não autenticado" });
    return;
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
    req.user = {
      id: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role || "admin"),
    };
    next();
  } catch {
    res.status(401).json({ error: "Token inválido ou expirado" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    void (async () => {
      try {
        if (!req.user) {
          res.status(401).json({ error: "Não autenticado" });
          return;
        }
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user || !user.active || user.role !== "admin") {
          res.status(403).json({ error: "Acesso restrito a administradores" });
          return;
        }
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
        next();
      } catch (err) {
        next(err);
      }
    })();
  });
}
