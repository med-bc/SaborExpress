package com.sistema.backend.repository;

import com.sistema.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByActiveTrue();
    List<Product> findByCategoryName(String categoryName);
    List<Product> findByCategoryNameAndActiveTrue(String categoryName);
}