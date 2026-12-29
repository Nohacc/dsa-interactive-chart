package com.dsa.chart.dsa;

import java.util.ArrayList;
import java.util.List;

/**
 * Binary Search Tree (BST) keyed by String (case-insensitive).
 * Used to index the 167 HCMC wards alphabetically for fast lookup and prefix search.
 * Time Complexity: O(log n) average insert/search, O(n) in-order traversal.
 */
public class BinarySearchTree<V> {
    private static class Node<V> {
        String key;
        V value;
        Node<V> left, right;
        Node(String key, V value) { this.key = key; this.value = value; }
    }

    private Node<V> root;
    private int size;

    public void insert(String key, V value) {
        root = insertRec(root, key, value);
    }

    private Node<V> insertRec(Node<V> node, String key, V value) {
        if (node == null) { size++; return new Node<>(key, value); }
        int cmp = key.compareToIgnoreCase(node.key);
        if (cmp < 0) node.left = insertRec(node.left, key, value);
        else if (cmp > 0) node.right = insertRec(node.right, key, value);
        else node.value = value;
        return node;
    }

    public V search(String key) {
        Node<V> cur = root;
        while (cur != null) {
            int cmp = key.compareToIgnoreCase(cur.key);
            if (cmp == 0) return cur.value;
            cur = (cmp < 0) ? cur.left : cur.right;
        }
        return null;
    }

    /** In-order traversal collecting wards whose name contains query (sorted A-Z). */
    public List<V> searchContains(String query, int limit) {
        List<V> result = new ArrayList<>();
        String q = (query == null) ? "" : query.trim().toLowerCase();
        inOrderFilter(root, q, limit, result);
        return result;
    }

    private void inOrderFilter(Node<V> node, String q, int limit, List<V> out) {
        if (node == null || out.size() >= limit) return;
        inOrderFilter(node.left, q, limit, out);
        if (out.size() < limit && (q.isEmpty() || node.key.toLowerCase().contains(q))) {
            out.add(node.value);
        }
        inOrderFilter(node.right, q, limit, out);
    }

    public int size() { return size; }
}
