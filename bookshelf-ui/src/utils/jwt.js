export function decodeJwt(token) {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return decoded;
  } catch {
    return null;
  }
}

export function getRoleFromToken(token) {
  const payload = decodeJwt(token);
  if (!payload) return null;
  if (payload.role) return payload.role;
  if (Array.isArray(payload.roles) && payload.roles.length > 0) {
    const role = payload.roles[0];
    return role.replace(/^ROLE_/, '');
  }
  if (Array.isArray(payload.authorities) && payload.authorities.length > 0) {
    const auth = payload.authorities[0];
    return auth.replace(/^ROLE_/, '');
  }
  return null;
}
