package com.dsa.chart.dsa;

import java.util.NoSuchElementException;

/**
 * Generic linked-list Queue (FIFO).
 * Used for Shunting-Yard Postfix (RPN) output queue and bounded event log.
 * Time Complexity: enqueue O(1), dequeue O(1), peek O(1).
 */
public class CustomQueue<T> {
    private static class Node<T> {
        T data;
        Node<T> next;
        Node(T data) { this.data = data; }
    }

    private Node<T> head;
    private Node<T> tail;
    private int size;

    public void enqueue(T item) {
        Node<T> node = new Node<>(item);
        if (tail == null) {
            head = tail = node;
        } else {
            tail.next = node;
            tail = node;
        }
        size++;
    }

    public T dequeue() {
        if (isEmpty()) throw new NoSuchElementException("Queue is empty");
        T item = head.data;
        head = head.next;
        if (head == null) tail = null;
        size--;
        return item;
    }

    public T peek() {
        if (isEmpty()) throw new NoSuchElementException("Queue is empty");
        return head.data;
    }

    public boolean isEmpty() { return size == 0; }
    public int size() { return size; }
    public void clear() { head = tail = null; size = 0; }

    /** Non-destructive snapshot into an array list for serialization/logging. */
    public java.util.List<T> toList() {
        java.util.List<T> result = new java.util.ArrayList<>(size);
        for (Node<T> cur = head; cur != null; cur = cur.next) {
            result.add(cur.data);
        }
        return result;
    }
}
