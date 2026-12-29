# DSA Interactive Chart — HCMC Real Estate Analytics

Group Project for **Data Structures and Algorithms (IT013IU — International University, HCMIU)**.
Topic #4: **Interactive Chart** (Zoom in/out, Multiple Series, GUI, Git History, 3 Design Patterns, Java DSA Engine + Vanilla JS HTML5 Canvas).

## 1. Quick Start (Zero External Dependencies)
Only **Java JDK 17+** is required (no Maven, Gradle, or Node.js).

```bash
chmod +x run.sh
./run.sh
```

Or compile and run manually:
```bash
mkdir -p build
find src/main/java -name "*.java" > build/sources.txt
javac -d build @build/sources.txt
java -cp build com.dsa.chart.Main
```

Then open your browser at: **http://localhost:8080**

## 2. Dataset
- Source: Cleaned Ho Chi Minh City real estate listings (`data/hcmc_listings.csv`, **49,658 listings** across **167 post-2025 merged wards**).
- Pre-cleaning fixed 411 Unicode NFD/NFC duplicates (13 split wards), 192 multi-ward location mismatches, and 823 unmapped pre-2024 HCMC wards.

## 3. Data Structures, Algorithms & Design Patterns (100% Pure Java)
- **`CustomHashTable<K, V>`** (`dsa/CustomHashTable.java`): O(1) average grouping & aggregation by `Phường/Xã Mới` and property type.
- **`BinarySearchTree<V>`** (`dsa/BinarySearchTree.java`): O(log n) alphabetical ward lookup & live search autocomplete.
- **`DoublyLinkedList<T>`** (`dsa/DoublyLinkedList.java`): Manages active chart series and registered observers.
- **`CustomStack<T>`** (`dsa/CustomStack.java`): Dual Undo/Redo command stacks.
- **`CustomQueue<T>`** (`dsa/CustomQueue.java`): Bounded FIFO audit log queue.
- **`DataAlgorithms`** (`algorithm/DataAlgorithms.java`): Recursive **MergeSort** O(n log n) for area indexing & ward ranking + **Binary Search** O(log n) (`lowerBoundArea` / `upperBoundArea`) for zoomed scatter range queries.
- **3 Design Patterns:** **Factory** (`ChartMetricFactory`), **Command** (`ChartCommands`), **Observer** (`ChartObserver`).

## 4. Git Workflow for the 3-Member Team
```bash
# Link to your group's GitHub repository:
git remote add origin https://github.com/<your-org>/<your-repo>.git
git push -u origin main

# Each member can create a feature branch for their own commits:
git checkout -b feat/member1-report
git add docs/REPORT.md && git commit -m "docs: add group report and UML diagrams"
git push -u origin feat/member1-report
```
