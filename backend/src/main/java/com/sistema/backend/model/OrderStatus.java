package com.sistema.backend.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

public enum OrderStatus {
    PENDIENTE("Pendiente"),
    PREPARANDO("Preparando"),
    LISTO_PARA_DELIVERY("Listo para delivery"),
    EN_CAMINO("En camino"),
    ENTREGADO("Entregado");

    private final String dbValue;

    OrderStatus(String dbValue) { this.dbValue = dbValue; }
    @com.fasterxml.jackson.annotation.JsonValue
    public String getDbValue() { return dbValue; }

    public static OrderStatus fromDbValue(String value) {
        if (value == null) return null;
        for (OrderStatus s : values()) {
            if (s.dbValue.equalsIgnoreCase(value)) return s;
        }
        throw new IllegalArgumentException("Unknown status: " + value);
    }

    @Converter(autoApply = true)
    public static class OrderStatusConverter implements AttributeConverter<OrderStatus, String> {
        @Override
        public String convertToDatabaseColumn(OrderStatus attribute) {
            return attribute == null ? null : attribute.getDbValue();
        }
        @Override
        public OrderStatus convertToEntityAttribute(String dbData) {
            return fromDbValue(dbData);
        }
    }
}