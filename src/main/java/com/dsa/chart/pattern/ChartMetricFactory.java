package com.dsa.chart.pattern;

import com.dsa.chart.model.WardStat;

/**
 * Factory Pattern (+5 bonus pts).
 * Creates MetricStrategy objects to extract and format chart metrics cleanly.
 */
public class ChartMetricFactory {

    public interface MetricStrategy {
        String key();
        String label();
        String unit();
        double extract(WardStat stat);
    }

    public static MetricStrategy create(String key) {
        String k = (key == null) ? "pricePerM2" : key;
        return switch (k) {
            case "avgPrice" -> new MetricStrategy() {
                @Override public String key() { return "avgPrice"; }
                @Override public String label() { return "Avg Price"; }
                @Override public String unit() { return "Tỷ VNĐ"; }
                @Override public double extract(WardStat s) { return s.avgPrice() / 1000.0; }
            };
            case "avgArea" -> new MetricStrategy() {
                @Override public String key() { return "avgArea"; }
                @Override public String label() { return "Avg Area"; }
                @Override public String unit() { return "m²"; }
                @Override public double extract(WardStat s) { return s.avgArea(); }
            };
            case "count" -> new MetricStrategy() {
                @Override public String key() { return "count"; }
                @Override public String label() { return "Listing Count"; }
                @Override public String unit() { return "tin"; }
                @Override public double extract(WardStat s) { return s.count; }
            };
            default -> new MetricStrategy() {
                @Override public String key() { return "pricePerM2"; }
                @Override public String label() { return "Avg Price / m²"; }
                @Override public String unit() { return "Triệu/m²"; }
                @Override public double extract(WardStat s) { return s.avgPricePerM2(); }
            };
        };
    }
}
