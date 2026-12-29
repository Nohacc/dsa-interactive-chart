package com.dsa.chart.pattern;

import com.dsa.chart.dsa.CustomStack;
import com.dsa.chart.model.ChartModel;
import com.dsa.chart.model.Viewport;

/**
 * Command Pattern (+5 bonus pts).
 * Encapsulates chart actions (Toggle Series, Change Filter, Zoom/Pan) for Undo/Redo via two CustomStacks.
 */
public class ChartCommands {

    public interface ChartCommand {
        void execute();
        void undo();
        String description();
    }

    public static class CommandManager {
        private final CustomStack<ChartCommand> undoStack = new CustomStack<>();
        private final CustomStack<ChartCommand> redoStack = new CustomStack<>();

        public void execute(ChartCommand cmd) {
            cmd.execute();
            undoStack.push(cmd);
            redoStack.clear();
        }

        public boolean undo() {
            if (undoStack.isEmpty()) return false;
            ChartCommand cmd = undoStack.pop();
            cmd.undo();
            redoStack.push(cmd);
            return true;
        }

        public boolean redo() {
            if (redoStack.isEmpty()) return false;
            ChartCommand cmd = redoStack.pop();
            cmd.execute();
            undoStack.push(cmd);
            return true;
        }

        public boolean canUndo() { return !undoStack.isEmpty(); }
        public boolean canRedo() { return !redoStack.isEmpty(); }
        public String undoLabel() { return undoStack.isEmpty() ? "" : undoStack.peek().description(); }
        public String redoLabel() { return redoStack.isEmpty() ? "" : redoStack.peek().description(); }
        public void clear() { undoStack.clear(); redoStack.clear(); }
    }

    public static class ToggleSeriesCommand implements ChartCommand {
        private final ChartModel model;
        private final String seriesName;
        public ToggleSeriesCommand(ChartModel model, String seriesName) {
            this.model = model; this.seriesName = seriesName;
        }
        @Override public void execute() { model.toggleSeriesDirect(seriesName); }
        @Override public void undo() { model.toggleSeriesDirect(seriesName); }
        @Override public String description() { return "Toggle " + seriesName; }
    }

    public static class SetFilterCommand implements ChartCommand {
        private final ChartModel model;
        private final String oldMetric, newMetric, oldWard, newWard;
        private final boolean oldDesc, newDesc;

        public SetFilterCommand(ChartModel model, String oldMetric, String newMetric,
                                String oldWard, String newWard, boolean oldDesc, boolean newDesc) {
            this.model = model;
            this.oldMetric = oldMetric; this.newMetric = newMetric;
            this.oldWard = oldWard; this.newWard = newWard;
            this.oldDesc = oldDesc; this.newDesc = newDesc;
        }
        @Override public void execute() { model.setFilterDirect(newMetric, newWard, newDesc); }
        @Override public void undo() { model.setFilterDirect(oldMetric, oldWard, oldDesc); }
        @Override public String description() { return "Filter (" + newMetric + ")"; }
    }

    public static class SetViewportCommand implements ChartCommand {
        private final ChartModel model;
        private final Viewport before, after;
        public SetViewportCommand(ChartModel model, Viewport before, Viewport after) {
            this.model = model; this.before = before.copy(); this.after = after.copy();
        }
        @Override public void execute() { model.setViewportDirect(after); }
        @Override public void undo() { model.setViewportDirect(before); }
        @Override public String description() { return "Zoom / Pan"; }
    }
}
