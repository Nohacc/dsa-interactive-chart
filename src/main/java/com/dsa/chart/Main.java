package com.dsa.chart;

import com.dsa.chart.server.ChartHttpServer;
import java.nio.file.Paths;

/** Entry point for the DSA Interactive Chart application. */
public class Main {
    public static void main(String[] args) throws Exception {
        int port = (args.length > 0) ? Integer.parseInt(args[0]) : 8080;
        ChartHttpServer server = new ChartHttpServer(
            Paths.get("data/hcmc_listings.csv").toAbsolutePath(),
            Paths.get("web").toAbsolutePath()
        );
        server.start(port);
    }
}
