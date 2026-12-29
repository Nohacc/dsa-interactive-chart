package com.dsa.chart.server;

import com.dsa.chart.dsa.CustomHashTable;
import com.dsa.chart.model.*;
import com.dsa.chart.model.ChartModel.BarQueryResult;
import com.dsa.chart.model.ChartModel.ScatterQueryResult;
import com.dsa.chart.pattern.ChartObserver.AuditLogObserver;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Built-in JDK HTTP server (zero external dependencies).
 * Serves static HTML/CSS/JS GUI and exposes JSON endpoints backed by Java DSA.
 */
public class ChartHttpServer {
    private final ChartModel model;
    private final AuditLogObserver auditLog = new AuditLogObserver();
    private final Path webRoot;

    public ChartHttpServer(Path csvPath, Path webRoot) throws IOException {
        this.model = new ChartModel(csvPath);
        this.model.addObserver(auditLog);
        this.webRoot = webRoot;
    }

    public void start(int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/", this::handleApi);
        server.createContext("/", this::handleStatic);
        server.setExecutor(null);
        server.start();
        System.out.println("Interactive Chart Server running at http://localhost:" + port);
    }

    private void handleApi(HttpExchange ex) throws IOException {
        String path = ex.getRequestURI().getPath();
        String query = ex.getRequestURI().getRawQuery();
        String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> data = SimpleJson.parseObject(body);

        try {
            synchronized (model) {
                switch (path) {
                    case "/api/state" -> sendJson(ex, 200, buildStateJson());
                    case "/api/chart/bar" -> sendJson(ex, 200, buildBarJson());
                    case "/api/chart/scatter" -> sendJson(ex, 200, buildScatterJson(data));
                    case "/api/wards" -> sendJson(ex, 200, buildWardSearchJson(query));
                    case "/api/series/toggle" -> {
                        String name = data.get("name");
                        if (name != null) model.toggleSeries(name);
                        sendJson(ex, 200, buildStateJson());
                    }
                    case "/api/filter" -> {
                        boolean desc = !"false".equalsIgnoreCase(data.getOrDefault("sortDesc", String.valueOf(model.isSortDesc())));
                        model.updateFilter(data.get("metric"), data.get("ward"), desc);
                        sendJson(ex, 200, buildStateJson());
                    }
                    case "/api/viewport" -> {
                        Viewport cur = model.getViewport();
                        Viewport next = new Viewport(
                            SimpleJson.getDouble(data, "xMin", cur.xMin),
                            SimpleJson.getDouble(data, "xMax", cur.xMax),
                            SimpleJson.getDouble(data, "yMin", cur.yMin),
                            SimpleJson.getDouble(data, "yMax", cur.yMax)
                        );
                        boolean record = !"false".equalsIgnoreCase(data.get("recordHistory"));
                        model.updateViewport(next, record);
                        sendJson(ex, 200, buildStateJson());
                    }
                    case "/api/undo" -> { model.undo(); sendJson(ex, 200, buildStateJson()); }
                    case "/api/redo" -> { model.redo(); sendJson(ex, 200, buildStateJson()); }
                    case "/api/reset" -> { model.resetDefaults(); sendJson(ex, 200, buildStateJson()); }
                    default -> sendJson(ex, 404, "{\"error\":\"Not found\"}");
                }
            }
        } catch (Exception e) {
            sendJson(ex, 400, "{\"error\":" + SimpleJson.quote(e.getMessage()) + "}");
        }
    }

    private String buildStateJson() {
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"totalListings\":").append(model.getTotalListings())
          .append(",\"totalWards\":").append(model.getTotalWards())
          .append(",\"startupSortMs\":").append(String.format(Locale.US, "%.2f", model.getStartupSortMs()))
          .append(",\"metric\":").append(SimpleJson.quote(model.getMetricKey()))
          .append(",\"wardFilter\":").append(SimpleJson.quote(model.getWardFilter()))
          .append(",\"sortDesc\":").append(model.isSortDesc());

        sb.append(",\"allSeries\":[");
        for (int i = 0; i < ChartModel.ALL_TYPES.length; i++) {
            if (i > 0) sb.append(',');
            String t = ChartModel.ALL_TYPES[i];
            sb.append("{\"name\":").append(SimpleJson.quote(t))
              .append(",\"color\":").append(SimpleJson.quote(ChartModel.TYPE_COLORS[i]))
              .append(",\"active\":").append(model.isSeriesActive(t)).append("}");
        }
        sb.append("]");

        Viewport v = model.getViewport();
        sb.append(",\"viewport\":{\"xMin\":").append(v.xMin).append(",\"xMax\":").append(v.xMax)
          .append(",\"yMin\":").append(v.yMin).append(",\"yMax\":").append(v.yMax).append("}");

        sb.append(",\"canUndo\":").append(model.getHistory().canUndo())
          .append(",\"canRedo\":").append(model.getHistory().canRedo())
          .append(",\"undoLabel\":").append(SimpleJson.quote(model.getHistory().undoLabel()))
          .append(",\"redoLabel\":").append(SimpleJson.quote(model.getHistory().redoLabel()));

        sb.append(",\"logs\":[");
        List<String> logs = auditLog.getLogs();
        for (int i = 0; i < logs.size(); i++) {
            if (i > 0) sb.append(',');
            sb.append(SimpleJson.quote(logs.get(i)));
        }
        sb.append("]}");
        return sb.toString();
    }

    private String buildBarJson() {
        BarQueryResult res = model.queryBarData();
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"metricLabel\":").append(SimpleJson.quote(res.metric().label()))
          .append(",\"unit\":").append(SimpleJson.quote(res.metric().unit()))
          .append(",\"matchedCount\":").append(res.matchedCount())
          .append(",\"queryMs\":").append(String.format(Locale.US, "%.2f", res.queryMs()))
          .append(",\"activeSeries\":[");

        int sIdx = 0;
        for (String s : model.getActiveSeries()) {
            if (sIdx++ > 0) sb.append(',');
            sb.append("{\"name\":").append(SimpleJson.quote(s))
              .append(",\"color\":").append(SimpleJson.quote(ChartModel.colorOf(s))).append("}");
        }

        sb.append("],\"wards\":[");
        WardStat[] ranked = res.ranked();
        for (int i = 0; i < ranked.length; i++) {
            WardStat w = ranked[i];
            if (i > 0) sb.append(',');
            sb.append("{\"ward\":").append(SimpleJson.quote(w.ward))
              .append(",\"value\":").append(String.format(Locale.US, "%.2f", res.metric().extract(w)))
              .append(",\"count\":").append(w.count)
              .append(",\"avgPrice\":").append(String.format(Locale.US, "%.2f", w.avgPrice() / 1000.0))
              .append(",\"avgArea\":").append(String.format(Locale.US, "%.1f", w.avgArea()))
              .append(",\"avgPricePerM2\":").append(String.format(Locale.US, "%.1f", w.avgPricePerM2()))
              .append(",\"seriesValues\":[");
            int j = 0;
            for (String s : model.getActiveSeries()) {
                if (j++ > 0) sb.append(',');
                CustomHashTable<String, WardStat> map = res.bySeries().get(s);
                WardStat sw = (map != null) ? map.get(w.ward) : null;
                sb.append(sw == null ? "0" : String.format(Locale.US, "%.2f", res.metric().extract(sw)));
            }
            sb.append("]}");
        }
        sb.append("]}");
        return sb.toString();
    }

    private String buildScatterJson(Map<String, String> data) {
        Viewport v = model.getViewport();
        double xMin = SimpleJson.getDouble(data, "xMin", v.xMin);
        double xMax = SimpleJson.getDouble(data, "xMax", v.xMax);
        double yMin = SimpleJson.getDouble(data, "yMin", v.yMin);
        double yMax = SimpleJson.getDouble(data, "yMax", v.yMax);

        ScatterQueryResult res = model.queryScatterData(xMin, xMax, yMin, yMax, 450);
        StringBuilder sb = new StringBuilder("{");
        sb.append("\"matchedCount\":").append(res.matchedCount())
          .append(",\"binarySearchSlice\":").append(res.binarySearchSlice())
          .append(",\"queryMs\":").append(String.format(Locale.US, "%.2f", res.queryMs()))
          .append(",\"series\":[");

        int sIdx = 0;
        for (String s : model.getActiveSeries()) {
            if (sIdx++ > 0) sb.append(',');
            sb.append("{\"name\":").append(SimpleJson.quote(s))
              .append(",\"color\":").append(SimpleJson.quote(ChartModel.colorOf(s)))
              .append(",\"points\":[");
            List<Listing> pts = res.seriesPoints().get(s);
            if (pts != null) {
                for (int i = 0; i < pts.size(); i++) {
                    Listing l = pts.get(i);
                    if (i > 0) sb.append(',');
                    sb.append("[").append(String.format(Locale.US, "%.1f", l.area))
                      .append(",").append(String.format(Locale.US, "%.2f", l.price / 1000.0))
                      .append(",").append(SimpleJson.quote(l.ward))
                      .append(",").append(String.format(Locale.US, "%.1f", l.pricePerM2)).append("]");
                }
            }
            sb.append("]}");
        }
        sb.append("]}");
        return sb.toString();
    }

    private String buildWardSearchJson(String rawQuery) {
        String q = "";
        if (rawQuery != null && rawQuery.startsWith("q=")) {
            q = URLDecoder.decode(rawQuery.substring(2), StandardCharsets.UTF_8);
        }
        List<WardStat> matches = model.searchWards(q);
        StringBuilder sb = new StringBuilder("{\"wards\":[");
        for (int i = 0; i < matches.size(); i++) {
            WardStat w = matches.get(i);
            if (i > 0) sb.append(',');
            sb.append("{\"ward\":").append(SimpleJson.quote(w.ward))
              .append(",\"count\":").append(w.count)
              .append(",\"avgPricePerM2\":").append(String.format(Locale.US, "%.1f", w.avgPricePerM2())).append("}");
        }
        sb.append("]}");
        return sb.toString();
    }

    private void handleStatic(HttpExchange ex) throws IOException {
        String reqPath = ex.getRequestURI().getPath();
        if ("/".equals(reqPath)) reqPath = "/index.html";
        Path file = webRoot.resolve(reqPath.substring(1)).normalize();
        if (!file.startsWith(webRoot) || !Files.exists(file) || Files.isDirectory(file)) {
            sendBytes(ex, 404, "text/plain", "Not found".getBytes(StandardCharsets.UTF_8));
            return;
        }
        String mime = reqPath.endsWith(".html") ? "text/html; charset=utf-8"
            : reqPath.endsWith(".css") ? "text/css; charset=utf-8"
            : reqPath.endsWith(".js") ? "application/javascript; charset=utf-8"
            : "application/octet-stream";
        sendBytes(ex, 200, mime, Files.readAllBytes(file));
    }

    private void sendJson(HttpExchange ex, int status, String json) throws IOException {
        sendBytes(ex, status, "application/json; charset=utf-8", json.getBytes(StandardCharsets.UTF_8));
    }

    private void sendBytes(HttpExchange ex, int status, String contentType, byte[] body) throws IOException {
        ex.getResponseHeaders().set("Content-Type", contentType);
        ex.sendResponseHeaders(status, body.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(body); }
    }
}
