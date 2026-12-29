package com.dsa.chart.model;

/** Represents one HCMC real estate listing loaded from CSV. */
public class Listing {
    public final String id;
    public final String ward;         // Phường/Xã Mới (post-2025 merger)
    public final String propertyType; // Đất, Nhà riêng, Căn hộ chung cư, ...
    public final double price;        // Million VND (triệu VNĐ)
    public final double area;         // Square meters (m2)
    public final double pricePerM2;   // Million VND / m2
    public final int bedrooms;
    public final String position;

    public Listing(String id, String ward, String propertyType,
                   double price, double area, double pricePerM2,
                   int bedrooms, String position) {
        this.id = id;
        this.ward = ward;
        this.propertyType = propertyType;
        this.price = price;
        this.area = area;
        this.pricePerM2 = pricePerM2;
        this.bedrooms = bedrooms;
        this.position = position;
    }
}
