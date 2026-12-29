package com.dsa.chart.model;

/** Aggregated statistics for one ward (computed via CustomHashTable). */
public class WardStat {
    public final String ward;
    public int count;
    public double sumPrice;
    public double sumArea;
    public double sumPricePerM2;

    public WardStat(String ward) {
        this.ward = ward;
    }

    public void add(Listing item) {
        count++;
        sumPrice += item.price;
        sumArea += item.area;
        sumPricePerM2 += item.pricePerM2;
    }

    public double avgPrice() { return count == 0 ? 0 : sumPrice / count; }
    public double avgArea() { return count == 0 ? 0 : sumArea / count; }
    public double avgPricePerM2() { return count == 0 ? 0 : sumPricePerM2 / count; }
}
