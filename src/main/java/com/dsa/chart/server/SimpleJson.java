package com.dsa.chart.server;

import java.util.HashMap;
import java.util.Map;

/**
 * Tiny zero-dependency JSON utility for flat API request objects and response building.
 */
public class SimpleJson {

    /** Parses a flat JSON object {"key":"val","num":1.5,"flag":true} into a Map<String, String>. */
    public static Map<String, String> parseObject(String json) {
        Map<String, String> map = new HashMap<>();
        if (json == null) return map;
        String s = json.trim();
        if (s.length() < 2 || s.charAt(0) != '{') return map;

        int i = 1, n = s.length() - 1;
        while (i < n) {
            while (i < n && (Character.isWhitespace(s.charAt(i)) || s.charAt(i) == ',')) i++;
            if (i >= n || s.charAt(i) != '"') break;
            int[] nextIdx = new int[1];
            String key = readString(s, i, nextIdx);
            i = nextIdx[0];
            while (i < n && (Character.isWhitespace(s.charAt(i)) || s.charAt(i) == ':')) i++;
            if (i >= n) break;

            String val;
            if (s.charAt(i) == '"') {
                val = readString(s, i, nextIdx);
                i = nextIdx[0];
            } else {
                int start = i;
                while (i < n && s.charAt(i) != ',' && s.charAt(i) != '}') i++;
                val = s.substring(start, i).trim();
            }
            map.put(key, val);
        }
        return map;
    }

    private static String readString(String s, int startQuote, int[] nextIdx) {
        StringBuilder sb = new StringBuilder();
        int i = startQuote + 1;
        while (i < s.length()) {
            char c = s.charAt(i++);
            if (c == '\\' && i < s.length()) {
                char esc = s.charAt(i++);
                switch (esc) {
                    case 'n' -> sb.append('\n');
                    case 't' -> sb.append('\t');
                    case 'u' -> {
                        if (i + 4 <= s.length()) {
                            sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16));
                            i += 4;
                        }
                    }
                    case '"', '\\', '/' -> sb.append(esc);
                    default -> sb.append(esc);
                }
            } else if (c == '"') {
                break;
            } else {
                sb.append(c);
            }
        }
        nextIdx[0] = i;
        return sb.toString();
    }

    public static String quote(String raw) {
        if (raw == null) return "null";
        StringBuilder sb = new StringBuilder("\"");
        for (int i = 0; i < raw.length(); i++) {
            char c = raw.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> sb.append(c);
            }
        }
        return sb.append('"').toString();
    }

    public static String num(double v) {
        return Double.isFinite(v) ? String.valueOf(v) : "null";
    }

    public static double getDouble(Map<String, String> m, String key, double fallback) {
        try { return m.containsKey(key) ? Double.parseDouble(m.get(key)) : fallback; }
        catch (NumberFormatException e) { return fallback; }
    }

    public static int getInt(Map<String, String> m, String key, int fallback) {
        try { return m.containsKey(key) ? (int) Double.parseDouble(m.get(key)) : fallback; }
        catch (NumberFormatException e) { return fallback; }
    }
}
