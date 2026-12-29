package com.dsa.chart.dsa;

/**
 * Binary Expression Tree (AST) representing a parsed math function y = f(x).
 * Evaluation and formatting use recursion (O(k) where k = number of AST nodes).
 */
public class BinaryExpressionTree {
    private final ExprNode root;

    public BinaryExpressionTree(ExprNode root) {
        this.root = root;
    }

    public ExprNode getRoot() { return root; }

    /** Recursively evaluates f(x) given variable bindings in the hash table. */
    public double evaluate(double x, CustomHashTable<String, Double> vars) {
        if (root == null) return Double.NaN;
        double y = root.evaluate(x, vars);
        return Double.isFinite(y) ? y : Double.NaN;
    }

    /** Formats the tree recursively for the live DSA Inspector panel. */
    public String formatTree() {
        StringBuilder sb = new StringBuilder();
        buildAscii(root, "", true, sb);
        return sb.toString().trim();
    }

    private void buildAscii(ExprNode node, String prefix, boolean isTail, StringBuilder sb) {
        if (node == null) return;
        sb.append(prefix).append(isTail ? "└── " : "├── ").append(node.label()).append("\n");
        ExprNode l = node.left();
        ExprNode r = node.right();
        String childPrefix = prefix + (isTail ? "    " : "│   ");
        if (l != null && r != null) {
            buildAscii(l, childPrefix, false, sb);
            buildAscii(r, childPrefix, true, sb);
        } else if (l != null) {
            buildAscii(l, childPrefix, true, sb);
        } else if (r != null) {
            buildAscii(r, childPrefix, true, sb);
        }
    }
}
