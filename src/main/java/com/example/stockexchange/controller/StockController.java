
package com.example.stockexchange.controller;

import com.example.stockexchange.model.Stock;
import com.example.stockexchange.service.StockService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/stocks")
public class StockController {

    private final StockService service;

    public StockController(StockService service){
        this.service = service;
    }

    @GetMapping
    public List<Stock> list(){
        return service.list();
    }

    @PostMapping
    public Stock create(@RequestBody Stock s){
        return service.create(s);
    }

    @PutMapping("/{id}/price")
    public Stock updatePrice(@PathVariable Long id, @RequestBody Price p){
        return service.updatePrice(id, p.price);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){
        service.delete(id);
    }

    record Price(BigDecimal price) {}
}
