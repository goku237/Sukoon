(async () => {})();

// Dummy admin check middleware (replace with real logic)
export function adminOnly(req, res, next) {
	// Example: check req.user.role === 'admin' (assumes auth middleware sets req.user)
	// For now, allow all (for demo)
	// TODO: Replace with real admin check
	next();
}
