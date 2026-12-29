package com.dsa.chart.dsa;

import java.util.NoSuchElementException;

/**
 * Generic linked-list Stack (LIFO).
 * Used for Shunting-Yard operator stack, AST construction, and Undo/Redo history.
 * Time Complexity: push O(1), pop O(1), peek O(1).
 */
public class CustomStack<T> {
    private static class Node<T> {
        T data;
        Node<T> next;
        Node(T data, Node<T> next) {
            this.data = data;
            this.next = next;
        }
    }

    private Node<T> top;
    private int size;

    public void push(T item) {
        top = new Node<>(item, top);
        size++;
    }

    public T pop() {
        if (isEmpty()) throw new NoSuchElementException("Stack is empty");
        T item = top.data;
        top = top.next;
        size--;
        return item;
    }

    public T peek() {
        if (isEmpty()) throw new NoSuchElementException("Stack is empty");
        return top.data;
    }

    public boolean isEmpty() { return size == 0; }
    public int size() { return size; }
    public void clear() { top = null; size = 0; }
}
