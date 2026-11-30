package com.sistema.backend.controller;

import com.sistema.backend.model.*;
import com.sistema.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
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

     @PutMapping("/categories/{oldName}")
     @Transactional
     public ResponseEntity<?> updateCategory(
             @PathVariable String oldName, @RequestBody MenuCategory category) {
         MenuCategory existing = categoryRepo.findById(oldName).orElse(null);
         if (existing == null) {
             return ResponseEntity.notFound().build();
         }

         String newName = category.getName() == null ? "" : category.getName().trim();
         if (newName.isBlank()) {
             return ResponseEntity.badRequest().body(Map.of("message", "Ingresa un nombre para la categoría"));
         }
         if (!newName.equals(oldName) && categoryRepo.existsById(newName)) {
             return ResponseEntity.status(HttpStatus.CONFLICT)
                     .body(Map.of("message", "Ya existe una categoría con ese nombre"));
         }

         Boolean active = category.getActive() == null ? existing.getActive() : category.getActive();
         if (newName.equals(oldName)) {
             existing.setActive(active);
             return ResponseEntity.ok(categoryRepo.save(existing));
         }

         MenuCategory replacement = new MenuCategory();
         replacement.setName(newName);
         replacement.setActive(active);
         categoryRepo.saveAndFlush(replacement);

         List<Product> products = productRepo.findByCategoryName(oldName);
         products.forEach(product -> product.setCategory(replacement));
         productRepo.saveAllAndFlush(products);
         categoryRepo.delete(existing);
         return ResponseEntity.ok(replacement);
     }

     @PostMapping("/payment-methods")
     public PaymentMethod savePaymentMethod(@RequestBody PaymentMethod pm) {
         if (pm.getActive() == null) pm.setActive(true);
         return paymentRepo.save(pm);
     }

     @PutMapping("/payment-methods/{oldName}")
     @Transactional
     public ResponseEntity<?> updatePaymentMethod(
             @PathVariable String oldName, @RequestBody PaymentMethod method) {
         PaymentMethod existing = paymentRepo.findById(oldName).orElse(null);
         if (existing == null) {
             return ResponseEntity.notFound().build();
         }

         String newName = method.getName() == null ? "" : method.getName().trim();
         if (newName.isBlank()) {
             return ResponseEntity.badRequest().body(Map.of("message", "Ingresa un nombre para el método de pago"));
         }
         if (!newName.equals(oldName) && paymentRepo.existsById(newName)) {
             return ResponseEntity.status(HttpStatus.CONFLICT)
                     .body(Map.of("message", "Ya existe un método de pago con ese nombre"));
         }
         if (newName.equals(oldName)) {
             existing.setActive(method.getActive() == null ? existing.getActive() : method.getActive());
             return ResponseEntity.ok(paymentRepo.save(existing));
         }

         PaymentMethod replacement = new PaymentMethod();
         replacement.setName(newName);
         replacement.setActive(method.getActive() == null ? existing.getActive() : method.getActive());
         PaymentMethod saved = paymentRepo.save(replacement);
         paymentRepo.delete(existing);
         return ResponseEntity.ok(saved);
     }
}