package com.dsa.chart.pattern;

import com.dsa.chart.dsa.CustomQueue;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Observer Pattern (+5 bonus pts).
 * ChartModel notifies registered observers whenever functions, variables, or viewport change.
 */
public interface ChartObserver {
    void onChartChanged(String eventType, String detail);

    /** Concrete Observer: keeps a bounded FIFO CustomQueue of recent chart events. */
    class AuditLogObserver implements ChartObserver {
        private static final int MAX_EVENTS = 15;
        private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("HH:mm:ss");
        private final CustomQueue<String> logQueue = new CustomQueue<>();

        @Override
        public void onChartChanged(String eventType, String detail) {
            String entry = "[" + LocalTime.now().format(FMT) + "] " + eventType + ": " + detail;
            if (logQueue.size() >= MAX_EVENTS) logQueue.dequeue();
            logQueue.enqueue(entry);
        }

        public List<String> getLogs() {
            return logQueue.toList();
        }
    }
}
