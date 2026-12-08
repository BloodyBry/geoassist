export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error("Authentification requise");
      error.statusCode = 401;
      return next(error);
    }

    if (!roles.includes(req.user.role)) {
      const error = new Error("Accès interdit pour ce rôle");
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
}