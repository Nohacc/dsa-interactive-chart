# DATA STRUCTURES AND ALGORITHMS (IT013IU)
## GROUP PROJECT REPORT: INTERACTIVE CHART — HO CHI MINH CITY REAL ESTATE ANALYTICS

**University:** International University — Vietnam National University, Ho Chi Minh City (HCMIU)  
**Course:** Data Structures and Algorithms (IT013IU)  
**Lecturer:** Dr. Tran Thanh Tung  
**Topic:** #4 — Interactive Chart (Zoom In/Out & Multiple Series)  
**Submission Date:** `[INSERT SUBMISSION DATE]`  
**GitHub Repository:** `[INSERT GITHUB REPO URL]`

---

### Group Members & Contribution Matrix

| No. | Full Name | Student ID | Primary Responsibilities | Contribution (%) |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `[INSERT MEMBER 1 NAME]` | `[INSERT ID]` | System architecture, OOP design, UML diagrams, 3 Design Patterns (Factory, Command, Observer), Report | 33.3% |
| 2 | `[INSERT MEMBER 2 NAME]` | `[INSERT ID]` | Data cleaning (CSV ward audit), Core Java DSA (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`, `MergeSort`, `BinarySearch`) | 33.3% |
| 3 | `[INSERT MEMBER 3 NAME]` | `[INSERT ID]` | Java HTTP API (`ChartHttpServer`, `SimpleJson`), Pure HTML5 Canvas GUI (`canvasRenderer.js`, `app.js`), Testing & Demo Video | 33.3% |

---

## 1. Introduction

### 1.1 Background and Motivation
Interactive data charts are essential tools for exploring large tabular datasets where static images cannot show both city-wide trends and fine-grained local details. Following Ho Chi Minh City's 2025 administrative restructuring (Resolution 1685/NQ-UBTVQH15), real estate listings collected across the city span **167 newly merged wards/communes** and nearly **50,000 listings** across 7 property types (`Nhà riêng`, `Căn hộ chung cư`, `Đất`, `Kho, nhà xưởng`, `Nhà trọ`, `Khách sạn`, `Văn phòng`).

Exploring a dataset of this scale interactively — zooming into specific area/price ranges, toggling multiple property-type series, searching wards by name, and ranking all 167 wards in real time — directly depends on choosing appropriate data structures and algorithms.

### 1.2 Project Objectives
This project implements Topic #4 (**Interactive Chart**) from the course syllabus with the following goals:
1. Build an interactive chart application supporting **Zoom In / Zoom Out**, **Pan**, and **Multiple Series** comparison without relying on any external charting or collection frameworks for core logic.
2. Implement core Data Structures and Algorithms from scratch in **Java** (the course language): `CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`, recursive **MergeSort**, and **Binary Search**.
3. Apply **three OOP Design Patterns** (**Factory**, **Command**, and **Observer**) with clean separation between backend DSA logic and frontend rendering.
4. Provide a smooth **Graphical User Interface (GUI)** using pure **HTML5 Canvas + Vanilla JavaScript** served by the JDK's built-in `HttpServer`, maintaining a structured **Git** commit history.

---

## 2. Dataset Preparation & Chart Rules

### 2.1 Dataset Overview and Cleaning
The raw dataset (`data_public_new_ward.csv`) contains **51,304** real estate listings in Ho Chi Minh City with 29 columns (`Title`, `Price`, `Area`, `Location`, `Property Type`, `Phường/Xã Mới`, etc.). Before loading the file into our Java engine, we audited `Phường/Xã Mới` against the original `Location` column and resolved three data-quality issues:

| Issue Identified | Affected Rows | Root Cause & Resolution |
| :--- | :---: | :--- |
| Unicode NFC vs. NFD duplicates | 411 rows (13 wards) | Ward names like `An Hội Tây`, `Bảy Hiền`, `Gò Vấp`, `Tân Bình`, `Tân Mỹ`, `Xóm Chiếu` appeared in both composed (NFC) and decomposed (NFD) Unicode forms, inflating unique ward count from 166 to 179. Normalized all strings to **NFC**. |
| Multi-ward `Location` mismatch | 192 rows (30 pairs) | Addresses containing street names with a different ward (e.g., `Đường 79, Phường Phước Long B, Phường Long Trường, Quận 9`) matched the first ward instead of the administrative ward closest to the district. Re-mapped using the last administrative ward segment. |
| Missing pre-2024 merged HCMC wards | 823 rows (48 old wards) | Legacy wards merged in 2021/2024 (e.g., `Phường 12, Quận 4`; `Phường Bình Khánh, Thủ Đức`; `Phường 13, Gò Vấp`) had blank `Phường/Xã Mới`. Completed mapping using official merger chains (Resolutions 1278 & 1685). |

After removing rows with missing ward labels (`1,610` district-only records), 12 non-HCMC records, and invalid `Price <= 0` or `Area <= 0` entries, the final cleaned dataset (`data/hcmc_listings.csv`) contains **49,658 valid listings** across **167 unique post-2025 wards**.

### 2.2 Interactive Chart Rules & Functional Specification
Our application operates in two synchronized chart modes, both supporting **Multiple Series** and **Zoom In / Zoom Out**:

1. **Multiple Series Rule:**
   - Each of the 7 property types is treated as an independent color-coded series stored in `ChartModel.activeSeries` (`DoublyLinkedList<String>`).
   - Default startup loads 3 active series: `Nhà riêng`, `Căn hộ chung cư`, and `Đất`.
   - At least one series must remain active at all times so the chart never enters an empty state by accident.
2. **Mode 1 — Grouped Bar Chart (Ward Comparison):**
   - Displays ranked wards along the X-axis and the selected metric (`Avg Price/m²`, `Avg Price`, `Avg Area`, or `Listing Count`) along the Y-axis.
   - Each ward displays side-by-side grouped bars corresponding to every active property-type series.
   - **Zoom In / Out:** Mouse wheel or `+` / `-` buttons adjust the visible window size between **4 and 35 wards** (`barCount`), allowing users to inspect top wards in detail or view broader rankings.
   - **Pan:** Dragging horizontally shifts `barStart` smoothly across all 167 ranked wards.
3. **Mode 2 — Scatter Plot (Area vs. Price):**
   - Plots individual listings with `X = Area (m²)` and `Y = Price (Billion VND)`, colored by property type.
   - Default viewport is `[0, 300] m² × [0, 30] Billion VND`.
   - **Zoom In / Out:** Mouse wheel zooms centered on the cursor position (`applyZoom(factor, pivotPx)`), enforcing lower bounds (`xMin >= 0`, `yMin >= 0`, minimum span `5 m² × 1 Billion VND`).
   - **Pan:** Dragging translates the viewport bounds and re-queries the Java backend via Binary Search.
   - **Discontinuity / Overload Rule:** When zoomed out over tens of thousands of points, each series is uniformly stride-sampled to at most 450 rendered dots per frame for 60 FPS smoothness; zooming in reveals exact individual listings.
4. **Adaptive Grid Rule (1–2–5 Scaling):**
   - Both modes compute axis tick intervals dynamically using the 1–2–5 rounding rule (`CanvasRenderer.niceStep`) so labels remain clean and non-overlapping at every zoom level.
5. **History & Filtering Rules:**
   - Every series toggle, metric/ward/sort filter change, and finalized zoom/pan action is wrapped in a `ChartCommand` and pushed to `undoStack`, clearing `redoStack`.
   - Typing in the Ward Search box queries `BinarySearchTree.searchContains(query, 20)` in alphabetical (in-order) order.

---

## 3. System Architecture & Object-Oriented Design

### 3.1 Hybrid Architecture (Java DSA Engine + HTML5 Canvas GUI)
To keep all core Data Structures and Algorithms in **Java** while providing a responsive 60 FPS interface (and meeting the JavaScript bonus criterion), the system uses a lightweight client-server architecture with **zero external dependencies**:

- **Backend (Pure Java, JDK 17+):** `Main` launches `ChartHttpServer` (built on `com.sun.net.httpserver.HttpServer`) on port `8080`. All CSV parsing, DSA indexing, sorting, searching, Undo/Redo state, and JSON serialization (`SimpleJson`) execute in Java.
- **Frontend (Pure HTML5 / CSS3 / Vanilla JS):** Served directly from `web/`. `CanvasRenderer` draws coordinate axes, grids, grouped bars, scatter points, and crosshairs directly onto `<canvas>` using the Canvas 2D API. `app.js` manages user input and communicates with Java over JSON REST endpoints (`/api/state`, `/api/chart/bar`, `/api/chart/scatter`, `/api/wards`, `/api/series/toggle`, `/api/filter`, `/api/viewport`, `/api/undo`, `/api/redo`, `/api/reset`).

### 3.2 Package Organization
```text
src/main/java/com/dsa/chart/
├── Main.java                       # Application entry point
├── dsa/                            # Custom Data Structures (from scratch)
│   ├── CustomStack.java
│   ├── CustomQueue.java
│   ├── DoublyLinkedList.java
│   ├── CustomHashTable.java
│   └── BinarySearchTree.java
├── algorithm/                      # Sorting & Searching Algorithms
│   └── DataAlgorithms.java
├── pattern/                        # 3 OOP Design Patterns
│   ├── ChartMetricFactory.java     # Factory Pattern
│   ├── ChartCommands.java          # Command Pattern
│   └── ChartObserver.java          # Observer Pattern
├── model/                          # Domain & Core State
│   ├── Listing.java
│   ├── WardStat.java
│   ├── Viewport.java
│   └── ChartModel.java
└── server/                         # Built-in HTTP Server & JSON Helper
    ├── SimpleJson.java
    └── ChartHttpServer.java
```

### 3.3 UML Class Diagrams

#### Figure 1: Core System & Model Architecture
```mermaid
classDiagram
    class Main {
        +main(String[] args) void
    }
    class ChartHttpServer {
        -ChartModel model
        -AuditLogObserver auditLog
        -Path webRoot
        +start(int port) void
        -handleApi(HttpExchange ex) void
        -handleStatic(HttpExchange ex) void
    }
    class ChartModel {
        -Listing[] sortedByArea
        -BinarySearchTree~WardStat~ wardTree
        -DoublyLinkedList~String~ activeSeries
        -DoublyLinkedList~ChartObserver~ observers
        -CommandManager history
        -Viewport viewport
        +queryBarData() BarQueryResult
        +queryScatterData(double, double, double, double, int) ScatterQueryResult
        +searchWards(String query) List~WardStat~
        +toggleSeries(String name) void
        +updateFilter(String metric, String ward, boolean desc) void
        +updateViewport(Viewport next, boolean record) void
        +undo() boolean
        +redo() boolean
    }
    class Listing {
        +String id
        +String ward
        +String propertyType
        +double price
        +double area
        +double pricePerM2
    }
    class WardStat {
        +String ward
        +int count
        +add(Listing item) void
        +avgPrice() double
        +avgArea() double
        +avgPricePerM2() double
    }
    class Viewport {
        +double xMin
        +double xMax
        +double yMin
        +double yMax
        +copy() Viewport
        +isValid() boolean
    }

    Main --> ChartHttpServer : starts
    ChartHttpServer --> ChartModel : queries & mutates
    ChartModel "1" *-- "*" Listing : sortedByArea
    ChartModel "1" *-- "1" Viewport : owns
    ChartModel --> WardStat : aggregates
```

#### Figure 2: Custom DSA & Design Patterns Class Diagram
```mermaid
classDiagram
    class CustomStack~T~ {
        -Node~T~ top
        -int size
        +push(T item) void
        +pop() T
        +peek() T
        +isEmpty() boolean
    }
    class CustomQueue~T~ {
        -Node~T~ head
        -Node~T~ tail
        -int size
        +enqueue(T item) void
        +dequeue() T
        +toList() List~T~
    }
    class DoublyLinkedList~T~ {
        -Node~T~ head
        -Node~T~ tail
        -int size
        +addLast(T item) void
        +remove(T item) boolean
        +indexOf(T item) int
    }
    class CustomHashTable~K, V~ {
        -Entry~K, V~[] buckets
        -int size
        +put(K key, V value) void
        +get(K key) V
        +keys() List~K~
        -resize() void
    }
    class BinarySearchTree~V~ {
        -Node~V~ root
        -int size
        +insert(String key, V value) void
        +search(String key) V
        +searchContains(String query, int limit) List~V~
    }

    class ChartCommand {
        <<interface>>
        +execute() void
        +undo() void
        +description() String
    }
    class CommandManager {
        -CustomStack~ChartCommand~ undoStack
        -CustomStack~ChartCommand~ redoStack
        +execute(ChartCommand cmd) void
        +undo() boolean
        +redo() boolean
    }
    class ToggleSeriesCommand
    class SetFilterCommand
    class SetViewportCommand

    class ChartObserver {
        <<interface>>
        +onChartChanged(String eventType, String detail) void
    }
    class AuditLogObserver {
        -CustomQueue~String~ logQueue
        +onChartChanged(String eventType, String detail) void
        +getLogs() List~String~
    }

    class ChartMetricFactory {
        +create(String key)$ MetricStrategy
    }
    class MetricStrategy {
        <<interface>>
        +key() String
        +label() String
        +unit() String
        +extract(WardStat stat) double
    }

    CommandManager *-- "2" CustomStack : undo/redo stacks
    ChartCommand <|.. ToggleSeriesCommand
    ChartCommand <|.. SetFilterCommand
    ChartCommand <|.. SetViewportCommand
    CommandManager o-- ChartCommand
    ChartObserver <|.. AuditLogObserver
    AuditLogObserver *-- CustomQueue : bounded FIFO log
    ChartMetricFactory ..> MetricStrategy : creates
```

### 3.4 Design Patterns Applied
1. **Factory Pattern (`ChartMetricFactory`):** Decouples metric selection from sorting and rendering. Calling `ChartMetricFactory.create(metricKey)` returns a `MetricStrategy` implementation (`pricePerM2`, `avgPrice`, `avgArea`, or `count`) encapsulating its display label, unit, and value extraction formula. Adding a new metric requires zero changes to `DataAlgorithms.mergeSortWards`.
2. **Command Pattern (`ChartCommands`):** Encapsulates every user state mutation (`ToggleSeriesCommand`, `SetFilterCommand`, `SetViewportCommand`) as an object implementing `execute()` and `undo()`. `CommandManager` maintains two `CustomStack<ChartCommand>` instances (`undoStack` and `redoStack`) to provide multi-step Undo/Redo cleanly.
3. **Observer Pattern (`ChartObserver`):** `ChartModel` acts as the Subject storing listeners in a `DoublyLinkedList<ChartObserver>`. Whenever series, filters, or viewport bounds change, `notifyObservers()` alerts `AuditLogObserver`, which records timestamped entries into a bounded FIFO `CustomQueue<String>` displayed live in the UI drawer.

---

## 4. Data Structures & Algorithms Implementation

### 4.1 Custom Data Structures (`com.dsa.chart.dsa`)

1. **`CustomStack<T>` (`CustomStack.java`):**
   - Implemented as a singly-linked list with a `top` pointer and `size` counter.
   - **Role:** Backs `undoStack` and `redoStack` inside `CommandManager`. Every `push`, `pop`, and `peek` runs in strict $O(1)$ time with no array resizing overhead.

2. **`CustomQueue<T>` (`CustomQueue.java`):**
   - Implemented as a singly-linked list maintaining both `head` and `tail` references.
   - **Role:** Used by `AuditLogObserver` as a bounded FIFO ring (max 15 events): when full, `dequeue()` evicts the oldest log in $O(1)$ before `enqueue()` appends the newest event in $O(1)$.

3. **`DoublyLinkedList<T>` (`DoublyLinkedList.java`):**
   - Generic doubly-linked list implementing `Iterable<T>` with bidirectional traversal in `nodeAt(index)` (starts from `head` if `index < size / 2`, otherwise from `tail`).
   - **Role:** Maintains the ordered list of active chart series (`activeSeries`) and registered `ChartObserver` instances (`observers`).

4. **`CustomHashTable<K, V>` (`CustomHashTable.java`):**
   - Separate-chaining hash table using an array of linked `Entry<K, V>` buckets (`initialCapacity = 16`, or `256` for 167 wards).
   - Hash index is computed via `(key.hashCode() & 0x7fffffff) % capacity`. When `(size + 1.0) / buckets.length > 0.75`, `resize()` doubles the bucket array and rehashes all entries.
   - **Role:** Powers real-time aggregation in `ChartModel.queryBarData()` and `loadCsv()`. Instead of nested loops comparing ward names across 49,658 listings, each listing updates its `WardStat` bucket in $O(1)$ average time.

5. **`BinarySearchTree<V>` (`BinarySearchTree.java`):**
   - Case-insensitive string-keyed BST (`compareToIgnoreCase`).
   - **Role:** Indexes all 167 wards alphabetically on startup. `search(key)` locates an exact ward in $O(\log w)$ average time, while `searchContains(query, limit)` performs an **in-order traversal** to return alphabetically sorted autocomplete suggestions as the user types.

### 4.2 Core Algorithms (`com.dsa.chart.algorithm.DataAlgorithms`)

1. **Recursive MergeSort (`mergeSortByArea` & `mergeSortWards`):**
   - Classic divide-and-conquer sort splitting the array at `mid = left + (right - left) / 2`, recursively sorting both halves, and merging them in linear time into a temporary buffer.
   - **Why MergeSort?** It guarantees $O(n \log n)$ worst-case performance (avoiding QuickSort's $O(n^2)$ degeneration on nearly-sorted or duplicate-heavy prices/areas) and is **stable**, keeping tie ordering consistent when switching sort direction.
   - Used in two places: (a) once at startup to sort all 49,658 `Listing` objects by `area` so Binary Search can run on them, and (b) on every Grouped Bar query to rank all 167 `WardStat` objects by the selected `MetricStrategy`.

2. **Binary Search Range Slicing (`lowerBoundArea` & `upperBoundArea`):**
   - When the user zooms or pans in Scatter Plot mode over `[xMin, xMax]`, scanning all 49,658 listings is unnecessary.
   - `lowerBoundArea(sortedByArea, xMin)` finds the first index where `area >= xMin` in $O(\log n)$ (~16 comparisons for 49,658 items).
   - `upperBoundArea(sortedByArea, xMax)` finds the first index where `area > xMax` in $O(\log n)$.
   - `ChartModel.queryScatterData()` then iterates strictly over `[lo, hi)`, cutting work dramatically when zoomed in.

---

## 5. Time & Space Complexity Analysis

Let $n = 49{,}658$ (total listings), $w = 167$ (unique wards), $s \le 7$ (active property-type series), and $k$ be the number of listings inside a zoomed area range `[xMin, xMax]`.

| Operation | Underlying DSA / Algorithm | Time Complexity | Space Complexity | Measured Runtime |
| :--- | :--- | :---: | :---: | :---: |
| Startup CSV Index & Area Sort | `CustomHashTable` + `MergeSort` + `BST` | $O(n \log n)$ | $O(n + w)$ | **8.10 ms** (MergeSort) |
| Grouped Bar Aggregation & Ranking | `CustomHashTable` + `MergeSort` | $O(n + w \log w)$ | $O(s \cdot w)$ | **10.66 ms** (166 wards) |
| Scatter Plot Zoom / Pan Query | `Binary Search` (`lowerBound` / `upperBound`) | $O(\log n + k)$ | $O(k)$ | **2.58 ms** ($k = 23{,}258$) |
| Exact Ward Lookup | `BinarySearchTree.search` | $O(\log w)$ avg / $O(w)$ worst | $O(1)$ | < 0.05 ms |
| Ward Autocomplete (Sorted A–Z) | `BinarySearchTree` In-Order Traversal | $O(w)$ | $O(h)$ recursion stack | < 0.20 ms |
| Toggle Series / Add Observer | `DoublyLinkedList` | $O(s)$ lookup, $O(1)$ append | $O(1)$ | < 0.01 ms |
| Undo / Redo Action | `CommandManager` (`CustomStack` × 2) | $O(1)$ | $O(1)$ per command | < 0.01 ms |
| Record Observer Audit Event | `AuditLogObserver` (`CustomQueue`) | $O(1)$ | $O(1)$ (capped at 15) | < 0.01 ms |

### Key Analytical Observations
- **Why Binary Search matters during interactive zoom:** For $n = 49{,}658$, finding the range bounds `[lo, hi)` takes at most $2 \times \lceil \log_2(49{,}658) \rceil = 32$ comparisons. As the user zooms deeper into a specific house size (e.g., `50–80 m²`), $k$ shrinks proportionally and response latency drops below 1–2 ms, keeping mouse-wheel zoom fluid.
- **Why Hash Table beats linear ward lookup:** Without `CustomHashTable`, aggregating 49,658 listings across 167 wards via linear array search would require up to $49{,}658 \times 167 \approx 8.3 \times 10^6$ string comparisons per request. Separate chaining with load factor $\le 0.75$ reduces this to ~1.2 comparisons per listing on average.

---

## 6. System Demonstration & Git Workflow

### 6.1 Graphical User Interface Walkthrough
Below are the key screens demonstrating all mandatory and bonus features:

1. **Main Dashboard — Grouped Bar Chart (Multiple Series + Zoom/Pan):**  
   Shows top HCMC wards ranked by `Avg Price / m²` with side-by-side color-coded bars for `Nhà riêng`, `Căn hộ chung cư`, and `Đất`, alongside live Java DSA metrics in the bottom-left sidebar.  
   `[INSERT SCREENSHOT: Main Grouped Bar Chart showing multiple property-type series and live DSA metrics]`

2. **Zoomed-In & Panned Scatter Plot (Area vs. Price + Hover Crosshair):**  
   Demonstrates mouse-wheel zooming into `[40, 120] m² × [2, 10] Billion VND` powered by Binary Search (`lowerBoundArea` / `upperBoundArea`), with live crosshair lines and hover inspection tooltip showing Ward, Property Type, Area, Price, and Price/m².  
   `[INSERT SCREENSHOT: Zoomed Scatter Plot with hover tooltip and BinarySearch slice count]`

3. **BST Ward Search, Undo/Redo, Ranked Table & Observer Event Log Drawer:**  
   Shows alphabetical autocomplete results from `BinarySearchTree`, the active Undo/Redo toolbar buttons, and the bottom drawer displaying the MergeSort-ranked ward table and `AuditLogObserver` FIFO queue.  
   `[INSERT SCREENSHOT: Ward Search autocomplete dropdown and open Table / Observer Event Log drawer]`

4. **Exported Chart PNG:**  
   Demonstrates the client-side `canvas.toDataURL("image/png")` export feature.  
   `[INSERT SCREENSHOT: Exported PNG chart image]`

### 6.2 Git Version Control History
The project uses Git from initial setup with modular commits separating DSA core structures, backend/data pipeline, frontend Canvas UI, and bug fixes:

```text
a0eca0f fix(server): enforce Locale.US numbers and UTF-16 unicode JSON decoding
04cc484 feat(ui): build pure HTML5 Canvas interactive chart GUI and README
eaeee89 feat(backend): add HCMC cleaned dataset, BST, MergeSort, BinarySearch, Design Patterns, and HTTP API
f21d863 feat(dsa): implement CustomStack, CustomQueue, DoublyLinkedList, CustomHashTable, and BinaryExpressionTree
```

`[INSERT SCREENSHOT: GitHub repository Commits History page showing contributions from all 3 team members]`

---

## 7. Testing, Limitations & Future Improvements

### 7.1 Verification & Edge Cases Tested
All backend endpoints and DSA invariants were verified through automated end-to-end API testing (`python3` HTTP client against live `ChartHttpServer`):
- **Startup Load & Sort:** Confirmed `49,658` listings loaded and `167` unique wards indexed in `8.10 ms`.
- **Locale Safety Fix:** Caught and resolved a subtle bug where macOS Vietnamese locale (`vi_VN`) caused `String.format("%.2f", ...)` to output commas (`8,30`) instead of decimal dots in JSON. Enforced `Locale.US` across all numeric formatters and added `\uXXXX` Unicode escape decoding in `SimpleJson`.
- **Command Undo/Redo Integrity:** Verified toggling series and applying filters (`metric=avgPrice`, `ward=Sài Gòn`), reverting cleanly via `/api/undo`, and re-applying via `/api/redo`.
- **Boundary Protection:** Enforced minimum 1 active series (cannot hide the last remaining series) and non-negative coordinate bounds (`xMin >= 0`, `yMin >= 0`) during extreme zoom/pan.

### 7.2 Limitations & Future Improvements
1. **Unbalanced BST Worst Case:** Although HCMC ward keys arrive in hash-table order (resulting in near-balanced height in practice), replacing `BinarySearchTree` with an **AVL Tree** or **Red-Black Tree** would guarantee $O(\log w)$ even under sorted insertion.
2. **Raw Listing Price Outliers:** A small number of scraped real estate listings contain user input typos (e.g., entering 5.5 billion VND as `5,500,000` million VND), which skew arithmetic mean `Avg Price / m²` in a few wards. Adding a **Median** metric (using Quickselect $O(n)$ or sorted arrays) or an IQR outlier-filter toggle would improve statistical robustness.
3. **2D Spatial Indexing:** Currently Binary Search slices along the X-axis (`area`) and filters `price` linearly inside `[lo, hi)`. Introducing a **QuadTree** or **KD-Tree** would optimize simultaneous 2D bounding-box queries for datasets scaling past millions of records.

---

## 8. Conclusion

This project successfully delivered a complete **Interactive Chart** application grounded in real Ho Chi Minh City real estate data (`49,658` listings across `167` newly merged wards). By combining a zero-dependency **Java DSA engine** (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`, `MergeSort`, and `BinarySearch`), **three OOP Design Patterns** (`Factory`, `Command`, `Observer`), and a smooth **pure HTML5 Canvas / Vanilla JavaScript GUI**, the system satisfies all mandatory syllabus requirements while achieving sub-11 ms query latency on nearly 50,000 records.

---

## 9. References
1. Robert Lafore, *Data Structures and Algorithms in Java* (2nd Edition), Sams Publishing, 2002.
2. Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein, *Introduction to Algorithms* (3rd Edition), MIT Press, 2009.
3. Tran Thanh Tung, *Data Structures and Algorithms (IT013IU) Lecture Slides (Weeks 00–10)*, International University — VNU-HCMC.
4. Standing Committee of the National Assembly of Vietnam, *Resolution No. 1685/NQ-UBTVQH15 (June 16, 2025)* on the arrangement of commune-level administrative units of Ho Chi Minh City.
