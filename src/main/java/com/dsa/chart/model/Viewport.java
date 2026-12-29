package com.dsa.chart.model;

/** Visible chart bounds: Scatter (x = Area m2, y = Price Billion VND). */
public class Viewport {
    public double xMin, xMax, yMin, yMax;

    public Viewport(double xMin, double xMax, double yMin, double yMax) {
        this.xMin = xMin;
        this.xMax = xMax;
        this.yMin = yMin;
        this.yMax = yMax;
    }

    public static Viewport defaultScatter() {
        return new Viewport(0, 300, 0, 30);
    }

    public Viewport copy() {
        return new Viewport(xMin, xMax, yMin, yMax);
    }

    public boolean isValid() {
        return Double.isFinite(xMin) && Double.isFinite(xMax)
            && Double.isFinite(yMin) && Double.isFinite(yMax)
            && xMax > xMin && yMax > yMin;
    }
}
