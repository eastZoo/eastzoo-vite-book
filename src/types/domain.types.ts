// ────────────────────────────────────────────────────────────
// 공통
// ────────────────────────────────────────────────────────────

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ────────────────────────────────────────────────────────────
// Auth
// ────────────────────────────────────────────────────────────

export interface LoginRequest {
  userId: string;
  password: string;
}

/**
 * POST /api/auth/login 응답 data
 *
 * - accessToken: 프론트엔드 메모리에 보관 (15분 유효)
 * - Refresh Token은 서버가 HttpOnly Cookie로 자동 설정 (응답 body에 없음)
 * - user.role: 서버의 RoleType ('ADMIN' | 'MANAGER' | 'DEVELOPER')
 */
export interface LoginData {
  accessToken: string;
  user: LoginUser;
}

/** POST /api/auth/login 응답의 user 필드 */
export interface LoginUser {
  id: string;       // UUID
  email: string;
  name: string;
  role: string;     // 'ADMIN' | 'MANAGER' | 'DEVELOPER'
}

/**
 * GET /api/auth/me 응답 data (실제 백엔드)
 *
 * role은 서버의 RoleType 문자열 ('ADMIN' | 'MANAGER' | 'DEVELOPER').
 */
export interface MeData {
  id: string;
  email: string;
  name: string;
  role: string;
  roleDescription?: string;
  isActive?: boolean;
}

// ────────────────────────────────────────────────────────────
// Menu
// ────────────────────────────────────────────────────────────

/** GET /api/auth/menus 응답의 메뉴 아이템 */
export interface MenuItemData {
  oid: string;
  title: string;
  icon?: string;
  depth: number;
  parentId: string;
  path?: string;
  sortRef?: number;
}

/** GET /api/auth/menus 응답의 권한 아이템 */
export interface PermissionData {
  pmsId: string;
  pmsGroup: string;
  pmsMenuName: string;
  pmsMenuActive: number;
  pmsMenuInsert: number;
  pmsMenuUpdate: number;
  pmsMenuDelete: number;
  pmsMenuRead: number;
}

/** GET /api/auth/menus 응답 data */
export interface MenusData {
  menus: MenuItemData[];
  permissions: PermissionData[];
}
