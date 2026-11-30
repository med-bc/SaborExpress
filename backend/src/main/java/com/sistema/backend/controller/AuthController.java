package com.sistema.backend.controller;

import com.sistema.backend.model.*;
import com.sistema.backend.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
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
        if (userRepo.existsByEmailIgnoreCase(req.email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "El correo ya está registrado"));
        }

        AppUser user = new AppUser();
        user.setId("user-" + UUID.randomUUID().toString().substring(0, 8));
        user.setName(req.name.trim());
        user.setEmail(req.email.trim().toLowerCase());
        user.setPhone(req.phone.trim());
        user.setPasswordHash(userRepo.hashPassword(req.password));
        user.setRole(Role.CLIENT);

        if (req.address != null && !req.address.isBlank()) {
            UserAddress addr = new UserAddress();
            addr.setUser(user);
            addr.setAddress(req.address.trim());
            addr.setIsPrimary(true);
            if (req.district != null && !req.district.isBlank()) {
                zoneRepo.findById(req.district).ifPresent(addr::setDistrict);
            }
            user.getAddresses().add(addr);
        }

        return ResponseEntity.ok(userRepo.save(user));
    }

    public static class LoginRequest {
        public String email;
        public String password;
    }

    public static class RegisterRequest {
        public String name;
        public String email;
        public String phone;
        public String address;
        public String district;
        public String password;
    }
}