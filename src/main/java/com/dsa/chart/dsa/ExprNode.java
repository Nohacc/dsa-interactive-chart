package com.dsa.chart.dsa;

/**
 * Abstract node for the Binary Expression Tree (AST).
 * Uses OOP polymorphism so each node evaluates itself cleanly.
 */
public abstract class ExprNode {
    public abstract double evaluate(double x, CustomHashTable<String, Double> vars);
    public abstract String label();
    public ExprNode left() { return null; }
    public ExprNode right() { return null; }

    /** Constant numeric literal (e.g., 3.14). */
    public static class NumberNode extends ExprNode {
        private final double value;
        public NumberNode(double value) { this.value = value; }
        @Override public double evaluate(double x, CustomHashTable<String, Double> vars) { return value; }
        @Override public String label() { return (value == (long) value) ? String.valueOf((long) value) : String.valueOf(value); }
    }

    /** Variable or named constant (x, a, b, pi, e). */
    public static class VariableNode extends ExprNode {
        private final String name;
        public VariableNode(String name) { this.name = name; }
        @Override public double evaluate(double x, CustomHashTable<String, Double> vars) {
            if ("x".equals(name)) return x;
            Double val = (vars != null) ? vars.get(name) : null;
            return (val != null) ? val : Double.NaN;
        }
        @Override public String label() { return name; }
    }

    /** Unary operator (currently unary negation '-'). */
    public static class UnaryOpNode extends ExprNode {
        private final String op;
        private final ExprNode operand;
        public UnaryOpNode(String op, ExprNode operand) { this.op = op; this.operand = operand; }
        @Override public double evaluate(double x, CustomHashTable<String, Double> vars) {
            double v = operand.evaluate(x, vars);
            return "-".equals(op) ? -v : v;
        }
        @Override public String label() { return "u" + op; }
        @Override public ExprNode left() { return operand; }
    }

    /** Binary operator (+, -, *, /, ^). */
    public static class BinaryOpNode extends ExprNode {
        private final String op;
        private final ExprNode left, right;
        public BinaryOpNode(String op, ExprNode left, ExprNode right) {
            this.op = op; this.left = left; this.right = right;
        }
        @Override public double evaluate(double x, CustomHashTable<String, Double> vars) {
            double a = left.evaluate(x, vars);
            double b = right.evaluate(x, vars);
            return switch (op) {
                case "+" -> a + b;
                case "-" -> a - b;
                case "*" -> a * b;
                case "/" -> b == 0.0 ? Double.NaN : a / b;
                case "^" -> Math.pow(a, b);
                default -> Double.NaN;
            };
        }
        @Override public String label() { return op; }
        @Override public ExprNode left() { return left; }
        @Override public ExprNode right() { return right; }
    }

    /** Built-in unary math function (sin, cos, tan, sqrt, abs, ln, log, exp, ...). */
    public static class MathFuncNode extends ExprNode {
        private final String func;
        private final ExprNode arg;
        public MathFuncNode(String func, ExprNode arg) { this.func = func; this.arg = arg; }
        @Override public double evaluate(double x, CustomHashTable<String, Double> vars) {
            double v = arg.evaluate(x, vars);
            return switch (func) {
                case "sin" -> Math.sin(v);
                case "cos" -> Math.cos(v);
                case "tan" -> Math.tan(v);
                case "asin" -> Math.asin(v);
                case "acos" -> Math.acos(v);
                case "atan" -> Math.atan(v);
                case "sqrt" -> v < 0 ? Double.NaN : Math.sqrt(v);
                case "abs" -> Math.abs(v);
                case "ln" -> v <= 0 ? Double.NaN : Math.log(v);
                case "log" -> v <= 0 ? Double.NaN : Math.log10(v);
                case "exp" -> Math.exp(v);
                default -> Double.NaN;
            };
        }
        @Override public String label() { return func + "()"; }
        @Override public ExprNode left() { return arg; }
    }
}
