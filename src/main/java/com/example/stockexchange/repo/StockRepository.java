
package com.example.stockexchange.repo;

import com.example.stockexchange.model.Stock;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockRepository extends JpaRepository<Stock, Long> {}
