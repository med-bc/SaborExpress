package com.sistema.backend.controller;

import com.sistema.backend.model.*;
import com.sistema.backend.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final ProductRepository productRepo;
    private final MenuCategoryRepository categoryRepo;
    private final DeliveryZoneRepository zoneRepo;
    private final PaymentMethodRepository paymentRepo;

    public CatalogController(ProductRepository productRepo,
                             MenuCategoryRepository categoryRepo,
                             DeliveryZoneRepository zoneRepo,
                             PaymentMethodRepository paymentRepo) {
        this.productRepo = productRepo;
        this.categoryRepo = categoryRepo;
        this.zoneRepo = zoneRepo;
        this.paymentRepo = paymentRepo;
    }

    // --- Public and Customesr Endpoints ---
    @GetMapping("/products")
    public List<Product> getActiveProducts() {
        return productRepo.findByActiveTrue();
    }

    @GetMapping("/categories")
    public List<MenuCategory> getActiveCategories() {
        return categoryRepo.findByActiveTrue();
    }

    @GetMapping("/delivery-zones")
    public List<DeliveryZone> getDeliveryZones() {
        return zoneRepo.findAll();
    }

    @GetMapping("/payment-methods")
    public List<PaymentMethod> getActivePaymentMethods() {
        return paymentRepo.findByActiveTrue();
    }

    // --- Admin Endpoints ---
    @GetMapping("/products/all")
    public List<Product> getAllProducts() {
        return productRepo.findAll();
    }

    @GetMapping("/categories/all")
    public List<MenuCategory> getAllCategories() {
        return categoryRepo.findAll();
    }

    @GetMapping("/payment-methods/all")
    public List<PaymentMethod> getAllPaymentMethods() {
        return paymentRepo.findAll();
    }

    @PostMapping("/products")
    public Product saveProduct(@RequestBody Product product) {
        return productRepo.save(product);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/categories/{name}/toggle")
    public ResponseEntity<MenuCategory> toggleCategory(@PathVariable String name) {
        return categoryRepo.findById(name).map(cat -> {
            cat.setActive(!cat.getActive());
            return ResponseEntity.ok(categoryRepo.save(cat));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/payment-methods/{name}/toggle")
    public ResponseEntity<PaymentMethod> togglePaymentMethod(@PathVariable String name) {
        return paymentRepo.findById(name).map(pm -> {
            pm.setActive(!pm.getActive());
            return ResponseEntity.ok(paymentRepo.save(pm));
        }).orElse(ResponseEntity.notFound().build());
    }

     @PostMapping("/categories")
    public MenuCategory saveCategory(@RequestBody MenuCategory category) {
        if (category.getActive() == null) category.setActive(true);
        return categoryRepo.save(category);
    }

    @PostMapping("/payment-methods")
    public PaymentMethod savePaymentMethod(@RequestBody PaymentMethod pm) {
        if (pm.getActive() == null) pm.setActive(true);
        return paymentRepo.save(pm);
    }
}