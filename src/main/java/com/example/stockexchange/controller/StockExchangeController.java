
package com.example.stockexchange.controller;

import com.example.stockexchange.model.StockExchange;
import com.example.stockexchange.service.StockExchangeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exchanges")
public class StockExchangeController {

    private final StockExchangeService service;

    public StockExchangeController(StockExchangeService service){
        this.service = service;
    }

    @GetMapping
    public List<StockExchange> list(){
        return service.list();
    }

    @PostMapping
    public StockExchange create(@RequestBody StockExchange e){
        return service.create(e);
    }

    @PutMapping("/{id}")
    public StockExchange update(@PathVariable Long id, @RequestBody StockExchange e){
        return service.update(id, e);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id){
        service.delete(id);
    }

    @PostMapping("/{id}/stocks")
    public StockExchange addStock(@PathVariable Long id, @RequestBody StockId req){
        return service.addStock(id, req.stockId);
    }
    @PutMapping("/{id}/toggle")
    public StockExchange toggle(@PathVariable Long id){
        return service.toggleLive(id);
    }
    @GetMapping("/{id}")
    public StockExchange get(@PathVariable Long id) {
        return service.getById(id);
    }


    @DeleteMapping("/{id}/stocks/{sid}")
    public StockExchange remove(@PathVariable Long id, @PathVariable Long sid){
        return service.removeStock(id, sid);
    }

    record StockId(Long stockId){}
}
