package com.sistema.backend.controller;

import com.sistema.backend.model.*;
import com.sistema.backend.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepo;
    private final AppUserRepository userRepo;
    private final DeliveryZoneRepository zoneRepo;

    public OrderController(OrderRepository orderRepo,
                           AppUserRepository userRepo,
                           DeliveryZoneRepository zoneRepo) {
        this.orderRepo = orderRepo;
        this.userRepo = userRepo;
        this.zoneRepo = zoneRepo;
    }

    @GetMapping
    public List<Order> getAllOrders(@RequestParam(required = false) String userId) {
        if (userId != null && !userId.isBlank()) {
            return orderRepo.findByUserIdOrderByCreatedAtDesc(userId);
        }
        return orderRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public Order createOrder(@RequestBody CreateOrderRequest req) {
        Order order = new Order();
        long nextNumber = orderRepo.count() + 1;
        order.setId(String.format("#ORD-%04d", nextNumber));

        if (req.userId != null && !req.userId.isBlank()) {
            userRepo.findById(req.userId).ifPresent(order::setUser);
        }
        if (req.district != null && !req.district.isBlank()) {
            zoneRepo.findById(req.district).ifPresent(order::setDistrict);
        }

        order.setCustomer(req.customer);
        order.setPhone(req.phone);
        order.setEmail(req.email);
        order.setAddress(req.address);
        order.setDeliveryFee(req.deliveryFee);
        order.setSubtotal(req.subtotal);
        order.setNotes(req.notes != null ? req.notes : "");
        order.setPayment(req.payment);
        order.setPaymentReference(req.paymentReference);
        order.setPaymentDeadline(req.paymentDeadline);
        order.setStatus(OrderStatus.PENDIENTE);
        order.setCreatedAt(OffsetDateTime.now());
        order.setTotal(req.total);

        if (req.items != null) {
            for (OrderItemDto itemDto : req.items) {
                OrderItem item = new OrderItem();
                item.setOrder(order);
                item.setName(itemDto.name);
                item.setQuantity(itemDto.quantity);
                item.setPrice(itemDto.price);
                item.setNote(itemDto.note != null ? itemDto.note.trim() : "");
                order.getItems().add(item);
            }
        }

        return orderRepo.save(order);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable String id, @RequestBody StatusUpdateRequest req) {
        Order order = orderRepo.findById(id).orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }
        if (req.status == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "El estado del pedido es obligatorio"));
        }

        OrderStatus newStatus = OrderStatus.fromDbValue(req.status);
        boolean kitchenCompletion = order.getStatus() == OrderStatus.PREPARANDO
                && newStatus == OrderStatus.LISTO_PARA_DELIVERY;
        boolean deliveryPickup = order.getStatus() == OrderStatus.LISTO_PARA_DELIVERY
                && newStatus == OrderStatus.EN_CAMINO;

        if (kitchenCompletion || deliveryPickup) {
            String incompleteMessage = kitchenCompletion
                    ? "Esta orden aun no puede pasar a delivery porque esta incompleta"
                    : "Esta orden aun no puede ser entregada porque esta incompleta";
            if (!hasMatchingItemQuantities(order, req.itemQuantities)) {
                return ResponseEntity.badRequest().body(Map.of("message", incompleteMessage));
            }

            order.getItems().forEach(item -> {
                Integer quantity = req.itemQuantities.get(String.valueOf(item.getId()));
                if (kitchenCompletion) {
                    item.setPreparedQuantity(quantity);
                } else {
                    item.setReceivedQuantity(quantity);
                }
            });
            if (kitchenCompletion) {
                order.setKitchenReview(false);
            } else {
                order.setDeliveryReview(false);
            }
        }

        order.setStatus(newStatus);
        return ResponseEntity.ok(orderRepo.save(order));
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<?> markForReview(
            @PathVariable String id, @RequestBody ReviewRequest req) {
        Order order = orderRepo.findById(id).orElse(null);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }

        boolean kitchenReview = "kitchen".equalsIgnoreCase(req.stage)
                && order.getStatus() == OrderStatus.PREPARANDO;
        boolean deliveryReview = "delivery".equalsIgnoreCase(req.stage)
                && order.getStatus() == OrderStatus.LISTO_PARA_DELIVERY;
        if (!kitchenReview && !deliveryReview) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "La orden ya no está en la etapa que requiere revisión"));
        }
        if (!hasValidItemQuantities(order, req.itemQuantities)
                || !hasMismatchedItemQuantity(order, req.itemQuantities)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Ingresa las cantidades completas para revisar la orden"));
        }

        order.getItems().forEach(item -> {
            Integer quantity = req.itemQuantities.get(String.valueOf(item.getId()));
            if (kitchenReview) {
                item.setPreparedQuantity(quantity);
            } else {
                item.setReceivedQuantity(quantity);
            }
        });
        if (kitchenReview) {
            order.setKitchenReview(true);
        } else {
            order.setDeliveryReview(true);
        }
        return ResponseEntity.ok(orderRepo.save(order));
    }

    private boolean hasMatchingItemQuantities(Order order, Map<String, Integer> quantities) {
        if (!hasValidItemQuantities(order, quantities)) {
            return false;
        }
        return order.getItems().stream().allMatch(item ->
                quantities.get(String.valueOf(item.getId())).equals(item.getQuantity()));
    }

    private boolean hasValidItemQuantities(Order order, Map<String, Integer> quantities) {
        if (quantities == null || quantities.size() != order.getItems().size()) {
            return false;
        }
        Set<String> itemIds = new HashSet<>();
        for (OrderItem item : order.getItems()) {
            String itemId = String.valueOf(item.getId());
            Integer enteredQuantity = quantities.get(itemId);
            if (enteredQuantity == null || enteredQuantity < 0) {
                return false;
            }
            itemIds.add(itemId);
        }
        return itemIds.containsAll(quantities.keySet());
    }

    private boolean hasMismatchedItemQuantity(Order order, Map<String, Integer> quantities) {
        return order.getItems().stream().anyMatch(item ->
                !quantities.get(String.valueOf(item.getId())).equals(item.getQuantity()));
    }

    // --- Request DTOs ---
    public static class CreateOrderRequest {
        public String userId;
        public String customer;
        public String phone;
        public String email;
        public String address;
        public String district;
        public BigDecimal deliveryFee;
        public BigDecimal subtotal;
        public String notes;
        public String payment;
        public String paymentReference;
        public OffsetDateTime paymentDeadline;
        public BigDecimal total;
        public List<OrderItemDto> items;
    }

    public static class OrderItemDto {
        public String name;
        public Integer quantity;
        public BigDecimal price;
        public String note;
    }

    public static class StatusUpdateRequest {
        public String status;
        public Map<String, Integer> itemQuantities;
    }

    public static class ReviewRequest {
        public String stage;
        public Map<String, Integer> itemQuantities;
    }
}
