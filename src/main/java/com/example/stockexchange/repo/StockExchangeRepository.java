
package com.example.stockexchange.repo;

import com.example.stockexchange.model.StockExchange;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockExchangeRepository extends JpaRepository<StockExchange, Long> {}
