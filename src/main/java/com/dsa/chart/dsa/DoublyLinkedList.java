package com.dsa.chart.dsa;

import java.util.Iterator;
import java.util.NoSuchElementException;

/**
 * Generic Doubly Linked List.
 * Stores active plotted functions and registered chart observers in order.
 * Time Complexity: addLast O(1), remove(item) O(n), get(i) O(n).
 */
public class DoublyLinkedList<T> implements Iterable<T> {
    private static class Node<T> {
        T data;
        Node<T> prev;
        Node<T> next;
        Node(T data) { this.data = data; }
    }

    private Node<T> head;
    private Node<T> tail;
    private int size;

    public void addLast(T item) {
        Node<T> node = new Node<>(item);
        if (tail == null) {
            head = tail = node;
        } else {
            tail.next = node;
            node.prev = tail;
            tail = node;
        }
        size++;
    }

    public void addAt(int index, T item) {
        if (index <= 0) {
            Node<T> node = new Node<>(item);
            if (head == null) { head = tail = node; }
            else { node.next = head; head.prev = node; head = node; }
            size++;
            return;
        }
        if (index >= size) { addLast(item); return; }
        Node<T> cur = nodeAt(index);
        Node<T> node = new Node<>(item);
        node.prev = cur.prev;
        node.next = cur;
        cur.prev.next = node;
        cur.prev = node;
        size++;
    }

    public boolean remove(T item) {
        for (Node<T> cur = head; cur != null; cur = cur.next) {
            if ((item == null && cur.data == null) || (item != null && item.equals(cur.data))) {
                unlink(cur);
                return true;
            }
        }
        return false;
    }

    public int indexOf(T item) {
        int i = 0;
        for (Node<T> cur = head; cur != null; cur = cur.next, i++) {
            if ((item == null && cur.data == null) || (item != null && item.equals(cur.data))) return i;
        }
        return -1;
    }

    public T get(int index) { return nodeAt(index).data; }
    public int size() { return size; }
    public boolean isEmpty() { return size == 0; }
    public void clear() { head = tail = null; size = 0; }

    private Node<T> nodeAt(int index) {
        if (index < 0 || index >= size) throw new IndexOutOfBoundsException("Index: " + index);
        Node<T> cur;
        if (index < size / 2) {
            cur = head;
            for (int i = 0; i < index; i++) cur = cur.next;
        } else {
            cur = tail;
            for (int i = size - 1; i > index; i--) cur = cur.prev;
        }
        return cur;
    }

    private void unlink(Node<T> node) {
        if (node.prev != null) node.prev.next = node.next; else head = node.next;
        if (node.next != null) node.next.prev = node.prev; else tail = node.prev;
        size--;
    }

    @Override
    public Iterator<T> iterator() {
        return new Iterator<T>() {
            private Node<T> cur = head;
            @Override public boolean hasNext() { return cur != null; }
            @Override public T next() {
                if (cur == null) throw new NoSuchElementException();
                T val = cur.data;
                cur = cur.next;
                return val;
            }
        };
    }
}
