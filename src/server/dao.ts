import { query } from './db.js';

export const UserDao = {
  async countUsers(): Promise<number> {
    const res = await query('SELECT count_users() as count');
    return parseInt(res.rows[0].count);
  },
  async createUser(name: string, email: string, passwordHash: string, role: string, active: boolean): Promise<number> {
    const res = await query('SELECT create_user_safe($1, $2, $3, $4, $5) as id', [name, email, passwordHash, role, active]);
    return res.rows[0].id;
  },
  async getUserByEmail(email: string) {
    const res = await query('SELECT * FROM get_user_by_email($1)', [email]);
    return res.rows[0];
  },
  async getUserById(id: number) {
    const res = await query('SELECT * FROM get_user_by_id($1)', [id]);
    return res.rows[0];
  },
  async getAllUsers() {
    const res = await query('SELECT * FROM get_all_users()');
    return res.rows;
  },
  async updateUser(id: number, name: string, email: string, role: string, active: boolean) {
    await query('SELECT update_user_safe($1, $2, $3, $4, $5)', [id, name, email, role, active]);
  },
  async updatePassword(id: number, passwordHash: string) {
    await query('SELECT update_user_password($1, $2)', [id, passwordHash]);
  },
  async deleteUser(id: number) {
    await query('SELECT delete_user($1)', [id]);
  }
};

export const RoleDao = {
  async getAllRoles() {
    const res = await query('SELECT * FROM get_all_roles()');
    return res.rows;
  },
  async getAllPermissions() {
    const res = await query('SELECT * FROM get_all_permissions()');
    return res.rows;
  },
  async getRolePermissions(roleId: number) {
    const res = await query('SELECT permission_id FROM get_role_permissions_fn($1)', [roleId]);
    return res.rows.map(r => r.permission_id);
  },
  async getRolePermissionsByName(roleName: string) {
    const res = await query('SELECT permission_name FROM get_permissions_by_role_name($1)', [roleName]);
    return res.rows.map(r => r.permission_name);
  },
  async createRole(name: string, description: string) {
    const res = await query('SELECT create_role($1, $2) as id', [name, description]);
    return res.rows[0].id;
  },
  async updateRole(id: number, name: string, description: string) {
    await query('SELECT update_role($1, $2, $3)', [id, name, description]);
  },
  async deleteRole(id: number) {
    await query('SELECT delete_role($1)', [id]);
  },
  async setRolePermissions(roleId: number, permissionIds: number[]) {
    await query('SELECT clear_role_permissions($1)', [roleId]);
    for (const pid of permissionIds) {
      await query('SELECT add_role_permission($1, $2)', [roleId, pid]);
    }
  }
};
