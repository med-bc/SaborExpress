package com.sistema.backend.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {
    @Id
    private String id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private AppUser user;

    @Column(nullable = false)
    private String customer;

    private String phone;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String address;

    @ManyToOne
    @JoinColumn(name = "district", referencedColumnName = "district")
    private DeliveryZone district;

    @Column(name = "delivery_fee", precision = 10, scale = 2)
    private BigDecimal deliveryFee;

    @Column(precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(nullable = false)
    private String notes = "";

    @Column(nullable = false)
    private String payment;

    @Column(name = "payment_reference")
    private String paymentReference;

    @Column(name = "payment_deadline")
    private OffsetDateTime paymentDeadline;

    @Column(nullable = false)
    private OrderStatus status;

    @Column(name = "kitchen_review", nullable = false)
    private Boolean kitchenReview = false;

    @Column(name = "delivery_review", nullable = false)
    private Boolean deliveryReview = false;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal total;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public Order() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public AppUser getUser() { return user; }
    public void setUser(AppUser user) { this.user = user; }
    public String getCustomer() { return customer; }
    public void setCustomer(String customer) { this.customer = customer; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public DeliveryZone getDistrict() { return district; }
    public void setDistrict(DeliveryZone district) { this.district = district; }
    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }
    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getPayment() { return payment; }
    public void setPayment(String payment) { this.payment = payment; }
    public String getPaymentReference() { return paymentReference; }
    public void setPaymentReference(String paymentReference) { this.paymentReference = paymentReference; }
    public OffsetDateTime getPaymentDeadline() { return paymentDeadline; }
    public void setPaymentDeadline(OffsetDateTime paymentDeadline) { this.paymentDeadline = paymentDeadline; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public Boolean getKitchenReview() { return kitchenReview; }
    public void setKitchenReview(Boolean kitchenReview) { this.kitchenReview = kitchenReview; }
    public Boolean getDeliveryReview() { return deliveryReview; }
    public void setDeliveryReview(Boolean deliveryReview) { this.deliveryReview = deliveryReview; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }
}