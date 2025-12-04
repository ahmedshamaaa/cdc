
package com.example.stockexchange.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "stocks")
public class Stock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    private String description;

    private BigDecimal currentPrice;

    private Instant lastUpdate;

    @JsonIgnore
    @ManyToMany(mappedBy = "stocks")
    private Set<StockExchange> exchanges = new HashSet<>();

    public Stock() {
    }

    public Stock(String name, String description, BigDecimal price) {
        this.name = name;
        this.description = description;
        this.currentPrice = price;
        this.lastUpdate = Instant.now();
    }

    public void setCurrentPrice(BigDecimal newPrice) {
        this.currentPrice = newPrice;
        this.lastUpdate = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getCurrentPrice() {
        return currentPrice;
    }

    public Instant getLastUpdate() {
        return lastUpdate;
    }

    public Set<StockExchange> getExchanges() {
        return exchanges;
    }

    public void setName(String n) {
        this.name = n;
    }

    public void setDescription(String d) {
        this.description = d;
    }
}
