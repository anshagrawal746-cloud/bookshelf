package com.bookshelf.dto.user;

import com.bookshelf.entity.Role;

public class ChangeRoleRequest {

    private Role role;

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}