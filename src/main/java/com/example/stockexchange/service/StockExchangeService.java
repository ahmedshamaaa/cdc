
package com.example.stockexchange.service;

import com.example.stockexchange.model.Stock;
import com.example.stockexchange.model.StockExchange;
import com.example.stockexchange.repo.StockExchangeRepository;
import com.example.stockexchange.repo.StockRepository;
import org.springframework.stereotype.Service;

@Service
public class StockExchangeService {

    private final StockExchangeRepository exRepo;
    private final StockRepository stRepo;

    public StockExchangeService(StockExchangeRepository exRepo, StockRepository stRepo){
        this.exRepo = exRepo;
        this.stRepo = stRepo;
    }

    public java.util.List<StockExchange> list(){
        return exRepo.findAll();
    }

    public StockExchange create(StockExchange e){
        return exRepo.save(e);
    }

    public StockExchange update(Long id, StockExchange u){
        StockExchange e = exRepo.findById(id).orElseThrow();

        e.setName(u.getName());
        e.setDescription(u.getDescription());

        if(u.isLiveInMarket() && e.getStocks().size() < 10)
            throw new RuntimeException("Exchange must have ≥ 10 stocks to be live");

        e.setLiveInMarket(u.isLiveInMarket());
        return exRepo.save(e);
    }

    public void delete(Long id){
        exRepo.deleteById(id);
    }

    public StockExchange addStock(Long exchId, Long stockId){
        StockExchange ex = exRepo.findById(exchId).orElseThrow();
        Stock s = stRepo.findById(stockId).orElseThrow();
        ex.getStocks().add(s);
        return exRepo.save(ex);
    }
    public StockExchange toggleLive(Long id) {
        StockExchange ex = exRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Exchange not found: " + id));
        ex.setLiveInMarket(!Boolean.TRUE.equals(ex.isLiveInMarket())); // flip boolean (handle null)
        return exRepo.save(ex);
    }
    public StockExchange removeStock(Long exchId, Long stockId){
        StockExchange ex = exRepo.findById(exchId).orElseThrow();
        Stock s = stRepo.findById(stockId).orElseThrow();
        ex.getStocks().remove(s);

        if(ex.getStocks().size() < 10)
            ex.setLiveInMarket(false);

        return exRepo.save(ex);
    }

    public StockExchange getById(Long id) {
       return exRepo.findById(id).orElseThrow(() -> new RuntimeException("Exchange not found: " + id));
    }
}
