package com.sistema.backend.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

public enum Role {
    GUEST("guest"),
    CLIENT("client"),
    ADMIN("admin"),
    OPS("ops"),
    DELIVERY("delivery");

    private final String dbValue;

    Role(String dbValue) { this.dbValue = dbValue; }
    @com.fasterxml.jackson.annotation.JsonValue
    public String getDbValue() { return dbValue; }

    public static Role fromDbValue(String value) {
        if (value == null) return null;
        for (Role r : values()) {
            if (r.dbValue.equalsIgnoreCase(value)) return r;
        }
        throw new IllegalArgumentException("Unknown role: " + value);
    }

    @Converter(autoApply = true)
    public static class RoleConverter implements AttributeConverter<Role, String> {
        @Override
        public String convertToDatabaseColumn(Role attribute) {
            return attribute == null ? null : attribute.getDbValue();
        }
        @Override
        public Role convertToEntityAttribute(String dbData) {
            return fromDbValue(dbData);
        }
    }
}