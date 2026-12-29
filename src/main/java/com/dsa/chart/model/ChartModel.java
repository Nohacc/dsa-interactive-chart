package com.dsa.chart.model;

import com.dsa.chart.algorithm.DataAlgorithms;
import com.dsa.chart.dsa.BinarySearchTree;
import com.dsa.chart.dsa.CustomHashTable;
import com.dsa.chart.dsa.DoublyLinkedList;
import com.dsa.chart.pattern.ChartCommands.*;
import com.dsa.chart.pattern.ChartMetricFactory;
import com.dsa.chart.pattern.ChartMetricFactory.MetricStrategy;
import com.dsa.chart.pattern.ChartObserver;

import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Core Subject / Model for the HCMC Real Estate Interactive Chart.
 * Combines CustomHashTable, BinarySearchTree, DoublyLinkedList, MergeSort, BinarySearch,
 * CommandManager (2 CustomStacks), and ChartObserver list.
 */
public class ChartModel {
    public static final String[] ALL_TYPES = {
        "Nhà riêng", "Căn hộ chung cư", "Đất", "Kho, nhà xưởng", "Nhà trọ", "Khách sạn", "Văn phòng"
    };
    public static final String[] TYPE_COLORS = {
        "#38bdf8", "#f472b6", "#34d399", "#fbbf24", "#a78bfa", "#fb7185", "#2dd4bf"
    };

    private Listing[] sortedByArea = new Listing[0];
    private final BinarySearchTree<WardStat> wardTree = new BinarySearchTree<>();
    private final DoublyLinkedList<String> activeSeries = new DoublyLinkedList<>();
    private final DoublyLinkedList<ChartObserver> observers = new DoublyLinkedList<>();
    private final CommandManager history = new CommandManager();

    private String metricKey = "pricePerM2";
    private String wardFilter = "";
    private boolean sortDesc = true;
    private Viewport viewport = Viewport.defaultScatter();
    private double startupSortMs = 0;

    public ChartModel(Path csvPath) throws IOException {
        loadCsv(csvPath);
        resetDefaults();
    }

    public void addObserver(ChartObserver obs) { observers.addLast(obs); }

    private void notifyObservers(String event, String detail) {
        for (ChartObserver obs : observers) obs.onChartChanged(event, detail);
    }

    /** Loads cleaned HCMC CSV, sorts listings by area (MergeSort), and builds Ward BST. */
    private void loadCsv(Path csvPath) throws IOException {
        List<Listing> list = new ArrayList<>(50000);
        CustomHashTable<String, WardStat> globalWards = new CustomHashTable<>(256);

        try (BufferedReader br = Files.newBufferedReader(csvPath, StandardCharsets.UTF_8)) {
            br.readLine(); // skip header
            String line;
            while ((line = br.readLine()) != null) {
                String[] c = splitCsvLine(line);
                if (c.length < 9) continue;
                try {
                    Listing item = new Listing(
                        c[0], c[1], c[2],
                        Double.parseDouble(c[3]),
                        Double.parseDouble(c[4]),
                        Double.parseDouble(c[5]),
                        parseIntSafe(c[6]),
                        c[8]
                    );
                    list.add(item);
                    WardStat ws = globalWards.get(item.ward);
                    if (ws == null) {
                        ws = new WardStat(item.ward);
                        globalWards.put(item.ward, ws);
                    }
                    ws.add(item);
                } catch (NumberFormatException ignored) {}
            }
        }

        sortedByArea = list.toArray(new Listing[0]);
        long t0 = System.nanoTime();
        if (sortedByArea.length > 1) {
            DataAlgorithms.mergeSortByArea(sortedByArea, 0, sortedByArea.length - 1);
        }
        startupSortMs = (System.nanoTime() - t0) / 1_000_000.0;

        for (String w : globalWards.keys()) {
            wardTree.insert(w, globalWards.get(w));
        }
        System.out.printf(Locale.US, "Loaded %d listings across %d wards (MergeSort: %.1f ms)%n",
            sortedByArea.length, wardTree.size(), startupSortMs);
    }

    public void resetDefaults() {
        activeSeries.clear();
        activeSeries.addLast("Nhà riêng");
        activeSeries.addLast("Căn hộ chung cư");
        activeSeries.addLast("Đất");
        metricKey = "pricePerM2";
        wardFilter = "";
        sortDesc = true;
        viewport = Viewport.defaultScatter();
        history.clear();
        notifyObservers("RESET", "Default 3 series & viewport restored");
    }

    // --- Command-backed actions ---

    public void toggleSeries(String name) {
        history.execute(new ToggleSeriesCommand(this, name));
    }

    public void updateFilter(String newMetric, String newWard, boolean newDesc) {
        String m = (newMetric != null && !newMetric.isBlank()) ? newMetric : metricKey;
        String w = (newWard != null) ? newWard.trim() : wardFilter;
        history.execute(new SetFilterCommand(this, metricKey, m, wardFilter, w, sortDesc, newDesc));
    }

    public void updateViewport(Viewport next, boolean recordHistory) {
        if (next == null || !next.isValid()) return;
        if (recordHistory) history.execute(new SetViewportCommand(this, viewport, next));
        else setViewportDirect(next);
    }

    public boolean undo() {
        boolean ok = history.undo();
        if (ok) notifyObservers("UNDO", "Reverted last action");
        return ok;
    }

    public boolean redo() {
        boolean ok = history.redo();
        if (ok) notifyObservers("REDO", "Re-applied action");
        return ok;
    }

    // --- Direct mutators called by Commands ---

    public void toggleSeriesDirect(String name) {
        if (activeSeries.indexOf(name) >= 0) {
            if (activeSeries.size() > 1) { // keep at least 1 active series
                activeSeries.remove(name);
                notifyObservers("SERIES", "Hidden: " + name);
            }
        } else {
            activeSeries.addLast(name);
            notifyObservers("SERIES", "Shown: " + name);
        }
    }

    public void setFilterDirect(String metric, String ward, boolean desc) {
        this.metricKey = metric;
        this.wardFilter = ward;
        this.sortDesc = desc;
        notifyObservers("FILTER", metric + " | " + (desc ? "DESC" : "ASC") + (ward.isEmpty() ? "" : " | " + ward));
    }

    public void setViewportDirect(Viewport v) {
        this.viewport = v.copy();
        notifyObservers("VIEWPORT", String.format(Locale.US, "Area[%.0f..%.0f] Price[%.1f..%.1f]",
            v.xMin, v.xMax, v.yMin, v.yMax));
    }

    // --- DSA Queries ---

    public boolean isSeriesActive(String type) {
        return activeSeries.indexOf(type) >= 0;
    }

    public static String colorOf(String type) {
        for (int i = 0; i < ALL_TYPES.length; i++) {
            if (ALL_TYPES[i].equals(type)) return TYPE_COLORS[i];
        }
        return "#94a3b8";
    }

    /**
     * Groups filtered listings by Ward + Series using CustomHashTable,
     * then ranks wards using MergeSort.
     */
    public BarQueryResult queryBarData() {
        long t0 = System.nanoTime();
        MetricStrategy strategy = ChartMetricFactory.create(metricKey);
        CustomHashTable<String, WardStat> overall = new CustomHashTable<>(256);
        CustomHashTable<String, CustomHashTable<String, WardStat>> bySeries = new CustomHashTable<>(16);

        for (String s : activeSeries) bySeries.put(s, new CustomHashTable<>(256));

        int matched = 0;
        for (Listing item : sortedByArea) {
            if (!isSeriesActive(item.propertyType)) continue;
            if (!wardFilter.isEmpty() && !item.ward.equalsIgnoreCase(wardFilter)) continue;
            matched++;

            WardStat ws = overall.get(item.ward);
            if (ws == null) { ws = new WardStat(item.ward); overall.put(item.ward, ws); }
            ws.add(item);

            CustomHashTable<String, WardStat> sMap = bySeries.get(item.propertyType);
            WardStat sws = sMap.get(item.ward);
            if (sws == null) { sws = new WardStat(item.ward); sMap.put(item.ward, sws); }
            sws.add(item);
        }

        List<String> keys = overall.keys();
        WardStat[] ranked = new WardStat[keys.size()];
        for (int i = 0; i < keys.size(); i++) ranked[i] = overall.get(keys.get(i));

        if (ranked.length > 1) {
            DataAlgorithms.mergeSortWards(ranked, 0, ranked.length - 1, strategy, sortDesc);
        }
        double ms = (System.nanoTime() - t0) / 1_000_000.0;
        return new BarQueryResult(ranked, bySeries, strategy, matched, ms);
    }

    /**
     * Uses Binary Search O(log n) on sortedByArea to slice listings inside [xMin, xMax]
     * and filters by y-range (billion VND), active series, and wardFilter.
     */
    public ScatterQueryResult queryScatterData(double xMin, double xMax, double yMin, double yMax, int maxPerSeries) {
        long t0 = System.nanoTime();
        int lo = DataAlgorithms.lowerBoundArea(sortedByArea, Math.max(0, xMin));
        int hi = DataAlgorithms.upperBoundArea(sortedByArea, xMax);

        CustomHashTable<String, List<Listing>> buckets = new CustomHashTable<>(16);
        for (String s : activeSeries) buckets.put(s, new ArrayList<>());

        int matched = 0;
        for (int i = lo; i < hi; i++) {
            Listing item = sortedByArea[i];
            double priceBillion = item.price / 1000.0;
            if (priceBillion < yMin || priceBillion > yMax) continue;
            if (!isSeriesActive(item.propertyType)) continue;
            if (!wardFilter.isEmpty() && !item.ward.equalsIgnoreCase(wardFilter)) continue;
            buckets.get(item.propertyType).add(item);
            matched++;
        }

        // Uniform stride downsampling if a series has > maxPerSeries visible points
        CustomHashTable<String, List<Listing>> sampled = new CustomHashTable<>(16);
        for (String s : activeSeries) {
            List<Listing> full = buckets.get(s);
            if (full.size() <= maxPerSeries) {
                sampled.put(s, full);
            } else {
                List<Listing> sub = new ArrayList<>(maxPerSeries);
                double step = (double) full.size() / maxPerSeries;
                for (int k = 0; k < maxPerSeries; k++) sub.add(full.get((int) (k * step)));
                sampled.put(s, sub);
            }
        }
        double ms = (System.nanoTime() - t0) / 1_000_000.0;
        return new ScatterQueryResult(sampled, matched, hi - lo, ms);
    }

    public List<WardStat> searchWards(String query) {
        return wardTree.searchContains(query, 20);
    }

    // --- Helpers & Getters ---

    private static String[] splitCsvLine(String line) {
        List<String> cols = new ArrayList<>(9);
        StringBuilder cur = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') inQuotes = !inQuotes;
            else if (c == ',' && !inQuotes) { cols.add(cur.toString()); cur.setLength(0); }
            else cur.append(c);
        }
        cols.add(cur.toString());
        return cols.toArray(new String[0]);
    }

    private static int parseIntSafe(String s) {
        try { return Integer.parseInt(s.trim()); } catch (Exception e) { return 0; }
    }

    public int getTotalListings() { return sortedByArea.length; }
    public int getTotalWards() { return wardTree.size(); }
    public double getStartupSortMs() { return startupSortMs; }
    public DoublyLinkedList<String> getActiveSeries() { return activeSeries; }
    public String getMetricKey() { return metricKey; }
    public String getWardFilter() { return wardFilter; }
    public boolean isSortDesc() { return sortDesc; }
    public Viewport getViewport() { return viewport; }
    public CommandManager getHistory() { return history; }

    public record BarQueryResult(
        WardStat[] ranked,
        CustomHashTable<String, CustomHashTable<String, WardStat>> bySeries,
        MetricStrategy metric,
        int matchedCount,
        double queryMs
    ) {}

    public record ScatterQueryResult(
        CustomHashTable<String, List<Listing>> seriesPoints,
        int matchedCount,
        int binarySearchSlice,
        double queryMs
    ) {}
}
