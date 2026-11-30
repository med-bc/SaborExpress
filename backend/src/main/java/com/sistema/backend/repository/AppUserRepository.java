package com.sistema.backend.repository;

import com.sistema.backend.model.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, String> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);

    @Query(value = "SELECT * FROM app_user WHERE LOWER(email) = LOWER(:email) AND password_hash = extensions.crypt(:password, password_hash)", nativeQuery = true)
    Optional<AppUser> login(@Param("email") String email, @Param("password") String password);

    @Query(value = "SELECT extensions.crypt(:password, extensions.gen_salt('bf'))", nativeQuery = true)
    String hashPassword(@Param("password") String password);
}
