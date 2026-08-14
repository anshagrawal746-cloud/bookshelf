import { ROLES } from './constants';

export function getRoleHomePath(role) {
  switch (role) {
    case ROLES.SELLER:
      return '/seller';
    case ROLES.ADMIN:
      return '/admin/users';
    default:
      return '/';
  }
}
