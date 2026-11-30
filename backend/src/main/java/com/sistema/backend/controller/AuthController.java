package com.sistema.backend.controller;

import com.sistema.backend.model.*;
import com.sistema.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository userRepo;
    private final DeliveryZoneRepository zoneRepo;

    public AuthController(AppUserRepository userRepo, DeliveryZoneRepository zoneRepo) {
        this.userRepo = userRepo;
        this.zoneRepo = zoneRepo;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        return userRepo.login(req.email, req.password)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("message", "Credenciales incorrectas")));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.name == null || req.name.isBlank()
                || req.email == null || req.email.isBlank()
                || req.phone == null || req.phone.isBlank()
                || req.password == null || req.password.length() < 6
                || req.address == null || req.address.trim().length() < 6
                || req.district == null || req.district.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Completa todos los campos obligatorios, incluida una dirección válida"));
        }
        DeliveryZone district = zoneRepo.findById(req.district.trim()).orElse(null);
        if (district == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Selecciona un distrito válido"));
        }
        if (userRepo.existsByEmailIgnoreCase(req.email.trim())) {
            return ResponseEntity.badRequest().body(Map.of("message", "El correo ya está registrado"));
        }

        AppUser user = new AppUser();
        user.setId("user-" + UUID.randomUUID().toString().substring(0, 8));
        user.setName(req.name.trim());
        user.setEmail(req.email.trim().toLowerCase());
        user.setPhone(req.phone.trim());
        user.setPasswordHash(userRepo.hashPassword(req.password));
        user.setRole(Role.CLIENT);

        UserAddress addr = new UserAddress();
        addr.setUser(user);
        addr.setAddress(req.address.trim());
        addr.setDistrict(district);
        addr.setIsPrimary(true);
        user.getAddresses().add(addr);

        return ResponseEntity.ok(userRepo.save(user));
    }

    @PostMapping("/profile/{id}/addresses")
    @Transactional
    public ResponseEntity<?> addAddress(
            @PathVariable String id, @RequestBody AddAddressRequest req) {
        AppUser user = userRepo.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        if (req.address == null || req.address.trim().length() < 6
                || req.district == null || req.district.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Ingresa una dirección completa y un distrito válido"));
        }
        DeliveryZone district = zoneRepo.findById(req.district.trim()).orElse(null);
        if (district == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Selecciona un distrito válido"));
        }

        UserAddress address = new UserAddress();
        address.setUser(user);
        address.setAddress(req.address.trim());
        address.setDistrict(district);
        address.setIsPrimary(user.getAddresses().isEmpty());
        user.getAddresses().add(address);
        return ResponseEntity.ok(userRepo.saveAndFlush(user));
    }

    @PutMapping("/profile/{id}")
    @Transactional
    public ResponseEntity<?> updateProfile(@PathVariable String id, @RequestBody ProfileUpdateRequest req) {
        AppUser user = userRepo.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }
        String email = req.email == null ? "" : req.email.trim().toLowerCase();
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ingresa un correo electrónico válido"));
        }
        if (userRepo.findByEmailIgnoreCase(email).filter(existing -> !existing.getId().equals(id)).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "El correo ya está registrado"));
        }
        if (req.phone == null || req.phone.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ingresa un número de teléfono"));
        }
        if (req.addresses == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "La lista de direcciones es obligatoria"));
        }
        if (req.addresses.stream().anyMatch(address -> address == null)) {
            return ResponseEntity.badRequest().body(Map.of("message", "La lista contiene una dirección no válida"));
        }
        long primaryCount = req.addresses.stream().filter(address -> Boolean.TRUE.equals(address.isPrimary)).count();
        if (!req.addresses.isEmpty() && primaryCount != 1) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Selecciona exactamente una dirección principal"));
        }
        if (req.addresses.stream().anyMatch(address ->
                address.address == null || address.address.trim().length() < 6)) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Todas las direcciones deben tener al menos 6 caracteres"));
        }
        if (req.addresses.stream().anyMatch(address -> address.district != null
                && !address.district.isBlank() && !zoneRepo.existsById(address.district))) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "El distrito de una dirección no es válido"));
        }
        Map<Long, UserAddress> existingAddresses = new HashMap<>();
        user.getAddresses().stream()
                .filter(address -> address.getId() != null)
                .forEach(address -> existingAddresses.put(address.getId(), address));
        Set<Long> submittedIds = new HashSet<>();
        for (AddressUpdateRequest address : req.addresses) {
            if (address.id != null
                    && (!existingAddresses.containsKey(address.id) || !submittedIds.add(address.id))) {
                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Una de las direcciones no pertenece a esta cuenta"));
            }
        }

        user.getAddresses().forEach(address -> address.setIsPrimary(false));
        userRepo.flush();

        user.getAddresses().removeIf(address ->
                address.getId() != null && !submittedIds.contains(address.getId()));
        for (AddressUpdateRequest addressRequest : req.addresses) {
            UserAddress address;
            if (addressRequest.id == null) {
                address = new UserAddress();
            } else {
                address = existingAddresses.get(addressRequest.id);
            }

            address.setUser(user);
            address.setAddress(addressRequest.address.trim());
            address.setIsPrimary(Boolean.TRUE.equals(addressRequest.isPrimary));
            if (addressRequest.district == null || addressRequest.district.isBlank()) {
                address.setDistrict(null);
            } else {
                DeliveryZone district = zoneRepo.findById(addressRequest.district).orElseThrow();
                address.setDistrict(district);
            }
            if (addressRequest.id == null) {
                user.getAddresses().add(address);
            }
        }

        user.setEmail(email);
        user.setPhone(req.phone.trim());

        return ResponseEntity.ok(userRepo.saveAndFlush(user));
    }

    @PostMapping("/password")
    public ResponseEntity<?> updatePassword(@RequestBody PasswordUpdateRequest req) {
        if (req.email == null || req.currentPassword == null
                || userRepo.login(req.email.trim(), req.currentPassword).isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "El correo o la contraseña actual son incorrectos"));
        }
        if (req.newPassword == null || req.newPassword.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "La nueva contraseña debe tener al menos 6 caracteres"));
        }

        AppUser user = userRepo.findByEmailIgnoreCase(req.email.trim()).orElseThrow();
        user.setPasswordHash(userRepo.hashPassword(req.newPassword));
        userRepo.save(user);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String newPassword = req.get("newPassword");

        if (email == null || email.isBlank() || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("message", "Datos inválidos para actualizar contraseña."));
        }

        return userRepo.findByEmailIgnoreCase(email.trim()).map(user -> {
            user.setPasswordHash(userRepo.hashPassword(newPassword));
            userRepo.save(user);
            return ResponseEntity.ok(Map.of("message", "Contraseña actualizada correctamente."));
        }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("message", "No existe una cuenta registrada con ese correo.")));
    }

    public static class LoginRequest {
        public String email;
        public String password;
    }

    public static class ProfileUpdateRequest {
        public String email;
        public String phone;
        public List<AddressUpdateRequest> addresses;
    }

    public static class AddressUpdateRequest {
        public Long id;
        public String address;
        public String district;
        public Boolean isPrimary;
    }

    public static class PasswordUpdateRequest {
        public String email;
        public String currentPassword;
        public String newPassword;
    }

    public static class RegisterRequest {
        public String name;
        public String email;
        public String phone;
        public String address;
        public String district;
        public String password;
    }

    public static class AddAddressRequest {
        public String address;
        public String district;
    }


}