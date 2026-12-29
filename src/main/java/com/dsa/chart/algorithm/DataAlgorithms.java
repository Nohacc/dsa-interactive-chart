package com.dsa.chart.algorithm;

import com.dsa.chart.model.Listing;
import com.dsa.chart.model.WardStat;
import com.dsa.chart.pattern.ChartMetricFactory.MetricStrategy;

/**
 * Core Sorting & Searching algorithms implemented from scratch:
 * 1) Recursive MergeSort O(n log n) for Listing[] (by area) and WardStat[] (by metric).
 * 2) Binary Search O(log n) lowerBound / upperBound for fast zoomed range queries.
 */
public class DataAlgorithms {

    /** Sorts listings in ascending order of area using recursive MergeSort: O(n log n). */
    public static void mergeSortByArea(Listing[] arr, int left, int right) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSortByArea(arr, left, mid);
        mergeSortByArea(arr, mid + 1, right);
        mergeListings(arr, left, mid, right);
    }

    private static void mergeListings(Listing[] arr, int left, int mid, int right) {
        Listing[] temp = new Listing[right - left + 1];
        int i = left, j = mid + 1, k = 0;
        while (i <= mid && j <= right) {
            temp[k++] = (arr[i].area <= arr[j].area) ? arr[i++] : arr[j++];
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, left, temp.length);
    }

    /** Sorts ward statistics by chosen MetricStrategy using recursive MergeSort: O(w log w). */
    public static void mergeSortWards(WardStat[] arr, int left, int right, MetricStrategy metric, boolean desc) {
        if (left >= right) return;
        int mid = left + (right - left) / 2;
        mergeSortWards(arr, left, mid, metric, desc);
        mergeSortWards(arr, mid + 1, right, metric, desc);
        mergeWards(arr, left, mid, right, metric, desc);
    }

    private static void mergeWards(WardStat[] arr, int left, int mid, int right, MetricStrategy metric, boolean desc) {
        WardStat[] temp = new WardStat[right - left + 1];
        int i = left, j = mid + 1, k = 0;
        while (i <= mid && j <= right) {
            double vi = metric.extract(arr[i]);
            double vj = metric.extract(arr[j]);
            boolean takeLeft = desc ? (vi >= vj) : (vi <= vj);
            temp[k++] = takeLeft ? arr[i++] : arr[j++];
        }
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= right) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, left, temp.length);
    }

    /** Binary Search: returns first index i where arr[i].area >= targetArea. Time: O(log n). */
    public static int lowerBoundArea(Listing[] arr, double targetArea) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid].area < targetArea) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    /** Binary Search: returns first index i where arr[i].area > targetArea. Time: O(log n). */
    public static int upperBoundArea(Listing[] arr, double targetArea) {
        int lo = 0, hi = arr.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (arr[mid].area <= targetArea) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }
}
