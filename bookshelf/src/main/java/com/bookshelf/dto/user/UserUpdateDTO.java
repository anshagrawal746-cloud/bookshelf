package com.bookshelf.dto.user;

import jakarta.validation.constraints.Size;

public class UserUpdateDTO {

    private String name;

    @Size(max = 20)
    private String phone;

    private String location;

    public UserUpdateDTO() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}
