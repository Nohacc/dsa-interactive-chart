package com.dsa.chart.pattern;

import com.dsa.chart.model.WardStat;

/**
 * Factory Pattern (+5 bonus pts).
 * Creates MetricStrategy objects with English units to extract and format chart metrics.
 */
public class ChartMetricFactory {

    public interface MetricStrategy {
        String key();
        String label();
        String unit();
        double extract(WardStat stat);
    }

    public static MetricStrategy create(String key) {
        String k = (key == null) ? "count" : key;
        return switch (k) {
            case "avgPrice" -> new MetricStrategy() {
                @Override public String key() { return "avgPrice"; }
                @Override public String label() { return "Average Price"; }
                @Override public String unit() { return "B VND"; }
                @Override public double extract(WardStat s) { return s.avgPrice() / 1000.0; }
            };
            case "avgArea" -> new MetricStrategy() {
                @Override public String key() { return "avgArea"; }
                @Override public String label() { return "Average Area"; }
                @Override public String unit() { return "m²"; }
                @Override public double extract(WardStat s) { return s.avgArea(); }
            };
            case "pricePerM2" -> new MetricStrategy() {
                @Override public String key() { return "pricePerM2"; }
                @Override public String label() { return "Average Price / m²"; }
                @Override public String unit() { return "M VND/m²"; }
                @Override public double extract(WardStat s) { return s.avgPricePerM2(); }
            };
            default -> new MetricStrategy() {
                @Override public String key() { return "count"; }
                @Override public String label() { return "Listing Count"; }
                @Override public String unit() { return "listings"; }
                @Override public double extract(WardStat s) { return s.count; }
            };
        };
    }
}
