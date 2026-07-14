export const migrationSql = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS permissions (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
  permission_id INTEGER REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

-- Init default roles and permissions
INSERT INTO roles (name, description) VALUES ('admin', 'Administrador del sistema'), ('user', 'Usuario regular') ON CONFLICT DO NOTHING;
INSERT INTO permissions (name, description) VALUES ('users.view', 'Ver usuarios'), ('users.manage', 'Gestionar usuarios'), ('roles.view', 'Ver roles'), ('roles.manage', 'Gestionar roles') ON CONFLICT DO NOTHING;

-- Map all permissions to admin role by default
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p WHERE r.name = 'admin'
ON CONFLICT DO NOTHING;

-- PL/pgSQL function to create a user safely
CREATE OR REPLACE FUNCTION create_user_safe(
    p_name VARCHAR, 
    p_email VARCHAR, 
    p_password VARCHAR, 
    p_role VARCHAR,
    p_active BOOLEAN
) RETURNS integer AS $$
DECLARE
    new_user_id integer;
BEGIN
    INSERT INTO users (name, email, password, role, active)
    VALUES (p_name, p_email, p_password, p_role, p_active)
    RETURNING id INTO new_user_id;
    
    RETURN new_user_id;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to update a user safely
CREATE OR REPLACE FUNCTION update_user_safe(
    p_id integer,
    p_name VARCHAR, 
    p_email VARCHAR, 
    p_role VARCHAR,
    p_active BOOLEAN
) RETURNS boolean AS $$
BEGIN
    UPDATE users 
    SET name = p_name, 
        email = p_email, 
        role = p_role, 
        active = p_active
    WHERE id = p_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to update user password
CREATE OR REPLACE FUNCTION update_user_password(
    p_id integer,
    p_password VARCHAR
) RETURNS boolean AS $$
BEGIN
    UPDATE users 
    SET password = p_password
    WHERE id = p_id;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to delete user
CREATE OR REPLACE FUNCTION delete_user(
    p_id integer
) RETURNS boolean AS $$
BEGIN
    DELETE FROM users WHERE id = p_id;
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to get user by email
CREATE OR REPLACE FUNCTION get_user_by_email(
    p_email VARCHAR
) RETURNS TABLE(id integer, name VARCHAR, email VARCHAR, password VARCHAR, role VARCHAR, active BOOLEAN, created_at TIMESTAMP) AS $$
BEGIN
    RETURN QUERY SELECT u.id, u.name, u.email, u.password, u.role, u.active, u.created_at FROM users u WHERE u.email = p_email AND u.active = true;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to get user by id
CREATE OR REPLACE FUNCTION get_user_by_id(
    p_id integer
) RETURNS TABLE(id integer, name VARCHAR, email VARCHAR, role VARCHAR, active BOOLEAN) AS $$
BEGIN
    RETURN QUERY SELECT u.id, u.name, u.email, u.role, u.active FROM users u WHERE u.id = p_id;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to get all users
CREATE OR REPLACE FUNCTION get_all_users() 
RETURNS TABLE(id integer, name VARCHAR, email VARCHAR, role VARCHAR, active BOOLEAN, created_at TIMESTAMP) AS $$
BEGIN
    RETURN QUERY SELECT u.id, u.name, u.email, u.role, u.active, u.created_at FROM users u ORDER BY u.id DESC;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL function to count users
CREATE OR REPLACE FUNCTION count_users() RETURNS integer AS $$
DECLARE
    user_count integer;
BEGIN
    SELECT count(*) INTO user_count FROM users;
    RETURN user_count;
END;
$$ LANGUAGE plpgsql;

-- PL/pgSQL for Roles
CREATE OR REPLACE FUNCTION get_all_roles()
RETURNS TABLE(id integer, name VARCHAR, description TEXT) AS $$
BEGIN
    RETURN QUERY SELECT r.id, r.name, r.description FROM roles r ORDER BY r.id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_all_permissions()
RETURNS TABLE(id integer, name VARCHAR, description TEXT) AS $$
BEGIN
    RETURN QUERY SELECT p.id, p.name, p.description FROM permissions p ORDER BY p.id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_role_permissions_fn(p_role_id integer)
RETURNS TABLE(permission_id integer) AS $$
BEGIN
    RETURN QUERY SELECT rp.permission_id FROM role_permissions rp WHERE rp.role_id = p_role_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION create_role(p_name VARCHAR, p_description TEXT)
RETURNS integer AS $$
DECLARE
    new_id integer;
BEGIN
    INSERT INTO roles (name, description) VALUES (p_name, p_description) RETURNING id INTO new_id;
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_role(p_id integer, p_name VARCHAR, p_description TEXT)
RETURNS boolean AS $$
BEGIN
    UPDATE roles SET name = p_name, description = p_description WHERE id = p_id;
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION delete_role(p_id integer)
RETURNS boolean AS $$
BEGIN
    DELETE FROM roles WHERE id = p_id;
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql;

-- Helper to clear role permissions
CREATE OR REPLACE FUNCTION clear_role_permissions(p_role_id integer)
RETURNS boolean AS $$
BEGIN
    DELETE FROM role_permissions WHERE role_id = p_role_id;
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Helper to add role permission
CREATE OR REPLACE FUNCTION add_role_permission(p_role_id integer, p_permission_id integer)
RETURNS boolean AS $$
BEGIN
    INSERT INTO role_permissions (role_id, permission_id) VALUES (p_role_id, p_permission_id) ON CONFLICT DO NOTHING;
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Get all permission names for a given role name
CREATE OR REPLACE FUNCTION get_permissions_by_role_name(p_role_name VARCHAR)
RETURNS TABLE(permission_name VARCHAR) AS $$
BEGIN
    RETURN QUERY 
    SELECT p.name 
    FROM permissions p
    JOIN role_permissions rp ON p.id = rp.permission_id
    JOIN roles r ON rp.role_id = r.id
    WHERE r.name = p_role_name;
END;
$$ LANGUAGE plpgsql;
`;
