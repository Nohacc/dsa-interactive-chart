package com.dsa.chart.dsa;

import java.util.ArrayList;
import java.util.List;

/**
 * Separate-Chaining Hash Table with dynamic resizing (load factor > 0.75).
 * Stores math constants/parameters (pi, e, a, b) and caches parsed ASTs.
 * Time Complexity: O(1) average for put/get/remove; O(n) worst-case.
 */
public class CustomHashTable<K, V> {
    private static class Entry<K, V> {
        K key;
        V value;
        Entry<K, V> next;
        Entry(K key, V value, Entry<K, V> next) {
            this.key = key;
            this.value = value;
            this.next = next;
        }
    }

    private Entry<K, V>[] buckets;
    private int size;

    @SuppressWarnings("unchecked")
    public CustomHashTable(int initialCapacity) {
        buckets = (Entry<K, V>[]) new Entry[Math.max(8, initialCapacity)];
    }

    public CustomHashTable() { this(16); }

    private int indexFor(K key, int capacity) {
        return (key.hashCode() & 0x7fffffff) % capacity;
    }

    public void put(K key, V value) {
        if ((size + 1.0) / buckets.length > 0.75) resize();
        int idx = indexFor(key, buckets.length);
        for (Entry<K, V> e = buckets[idx]; e != null; e = e.next) {
            if (e.key.equals(key)) {
                e.value = value;
                return;
            }
        }
        buckets[idx] = new Entry<>(key, value, buckets[idx]);
        size++;
    }

    public V get(K key) {
        int idx = indexFor(key, buckets.length);
        for (Entry<K, V> e = buckets[idx]; e != null; e = e.next) {
            if (e.key.equals(key)) return e.value;
        }
        return null;
    }

    public boolean containsKey(K key) { return get(key) != null; }

    public int size() { return size; }

    public void clear() {
        for (int i = 0; i < buckets.length; i++) buckets[i] = null;
        size = 0;
    }

    public List<K> keys() {
        List<K> result = new ArrayList<>(size);
        for (Entry<K, V> head : buckets) {
            for (Entry<K, V> e = head; e != null; e = e.next) result.add(e.key);
        }
        return result;
    }

    @SuppressWarnings("unchecked")
    private void resize() {
        Entry<K, V>[] old = buckets;
        buckets = (Entry<K, V>[]) new Entry[old.length * 2];
        for (Entry<K, V> head : old) {
            for (Entry<K, V> e = head; e != null; e = e.next) {
                int idx = indexFor(e.key, buckets.length);
                buckets[idx] = new Entry<>(e.key, e.value, buckets[idx]);
            }
        }
    }
}
