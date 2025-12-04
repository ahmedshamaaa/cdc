
package com.example.stockexchange.service;

import com.example.stockexchange.model.Stock;
import com.example.stockexchange.repo.StockRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class StockService {

    private final StockRepository repo;

    public StockService(StockRepository repo){
        this.repo = repo;
    }

    public List<Stock> list(){ return repo.findAll(); }

    public Stock create(Stock s){
        return repo.save(s);
    }

    public Stock updatePrice(Long id, BigDecimal p){
        Stock s = repo.findById(id).orElseThrow();
        s.setCurrentPrice(p);
        return repo.save(s);
    }

    public void delete(Long id){
        repo.deleteById(id);
    }
}
