package com.sistema.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "menu_categories")
public class MenuCategory {
    @Id
    private String name;

    @Column(nullable = false)
    private Boolean active = true;

    public MenuCategory() {}

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}