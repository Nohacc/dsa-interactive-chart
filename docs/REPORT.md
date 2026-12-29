# DATA STRUCTURES AND ALGORITHMS (IT013IU)
## Group Project Report: Interactive Chart for Ho Chi Minh City Real Estate Listings

**University:** International University, Vietnam National University HCMC (HCMIU)  
**Course:** Data Structures and Algorithms (IT013IU)  
**Lecturer:** Dr. Tran Thanh Tung  
**Topic:** #4 Interactive Chart (Zoom In/Out and Multiple Series)  
**Submission Date:** `[INSERT SUBMISSION DATE]`  
**GitHub Repository:** `[INSERT GITHUB REPO URL]`

---

### Group Members and Task Division

| No. | Full Name | Student ID | Main Responsibilities | Contribution |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `[INSERT MEMBER 1 NAME]` | `[INSERT ID]` | System architecture, OOP class diagrams, 3 design patterns (`Factory`, `Command`, `Observer`), report writing | 33.3% |
| 2 | `[INSERT MEMBER 2 NAME]` | `[INSERT ID]` | CSV ward cleaning audit, Java data structures (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`), `MergeSort` and `Binary Search` | 33.3% |
| 3 | `[INSERT MEMBER 3 NAME]` | `[INSERT ID]` | Java HTTP server (`ChartHttpServer`, `SimpleJson`), HTML5 Canvas UI (`canvasRenderer.js`, `app.js`), testing and demo video | 33.3% |

---

## 1. Introduction

This report presents our group project for Data Structures and Algorithms (IT013IU). We selected Topic #4 (Interactive Chart) and built a web-based charting tool for real estate listings in Ho Chi Minh City. The dataset was collected after the 2025 administrative merger under Resolution 1685/NQ-UBTVQH15, covering nearly 50,000 property listings across 167 newly merged wards and communes.

Static charts break down quickly on a dataset of this size. If all 167 wards are drawn at once on one bar chart, the x-axis labels overlap and become unreadable. On a scatter plot, tens of thousands of listings collapse into one dense block unless the user can zoom into a smaller price or area range. To solve this, our chart lets users zoom in and out, pan across regions, toggle multiple property-type series, search wards by name, and re-rank all wards on demand.

The main goal of the project was to implement the underlying data structures and algorithms ourselves in Java without external libraries. Specifically, the project covers four concrete targets:

1. Support interactive **Zoom In/Out**, **Pan**, and **Multiple Series** across two synchronized chart views (Grouped Bar and Scatter Plot).
2. Write five custom data structures (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`) and two core algorithms (`MergeSort`, `Binary Search`) from scratch in Java.
3. Apply three OOP design patterns (`Factory`, `Command`, and `Observer`) in places where they simplify real features.
4. Build a clean GUI using plain HTML5 Canvas and Vanilla JavaScript served by the JDK built-in `HttpServer`, tracked with a structured Git commit history.

---

## 2. Dataset Preparation and Chart Rules

### 2.1 Cleaning the Raw CSV Dataset
We started with two CSV files: the raw scraped file `data_public.csv` and the ward-mapped file `data_public_new_ward.csv`. Both files had 51,304 rows and 28 identical original columns, with the second file adding one column named `Phường/Xã Mới`. Before wiring the file into Java, we wrote a Python script to check whether the new ward names actually matched the old addresses in `Location`. The check turned up three real problems.

First, 411 rows across 13 wards had mixed Unicode normalization (NFC vs. NFD). Words like `An Hội Tây`, `Bảy Hiền`, `Gò Vấp`, `Tân Bình`, `Tân Mỹ`, and `Xóm Chiếu` looked identical on screen, yet string comparison treated them as separate keys. That inflated the unique ward count from 166 to 179 and would have split those 13 wards into duplicate bars. We normalized every ward string to NFC.

Second, 192 rows across 30 old-ward pairs were mapped to the wrong new ward. In listings where the street field mentioned another ward (for example, `Đường 79, Phường Phước Long B, Phường Long Trường, Quận 9`), the original mapping script picked the first ward string instead of the administrative ward next to the district. Parsing the last ward segment before the district fixed all 192 mismatches.

Third, 823 rows had a valid HCMC ward in `Location` but an empty `Phường/Xã Mới` cell. Most of these were legacy wards already merged in 2021 or 2024, such as `Phường 12, Quận 4` (333 rows), `Phường Bình Khánh, TP. Thủ Đức` (65 rows), and `Phường 13, Quận Gò Vấp` (50 rows). We mapped all 48 missing old wards using the official 2024 and 2025 merger chains (Resolutions 1278 and 1685).

| Cleaning Step | Rows Affected | Action Taken |
| :--- | :---: | :--- |
| Unicode NFD to NFC normalization | 411 | Merged 13 split ward names back into standard NFC strings |
| Multi-ward `Location` correction | 192 | Mapped using the administrative ward closest to the district |
| Missing pre-2024 HCMC wards | 823 | Filled 48 legacy wards via Resolutions 1278 and 1685 |
| Filtered out invalid/incomplete rows | 1,646 | Dropped 1,610 district-only rows, 12 non-HCMC rows, and `Price <= 0` or `Area <= 0` |

After cleaning, we exported `data/hcmc_listings.csv` with **49,658 valid listings** across **167 unique wards**. Stripping unused long text columns like raw listing descriptions shrank the file from 46 MB to 3.09 MB, which also kept Git fast and let Java load the entire file in a few milliseconds.

### 2.2 Chart Rules and Interaction Behavior
The application runs in two views that share the same filters, active series, and Undo/Redo history.

Both views follow the **Multiple Series** rule. Seven property types exist in the dataset (`Nhà riêng`, `Căn hộ chung cư`, `Đất`, `Kho, nhà xưởng`, `Nhà trọ`, `Khách sạn`, and `Văn phòng`), each assigned a fixed color in `ChartModel.TYPE_COLORS`. On startup, the three largest types (`Nhà riêng`, `Căn hộ chung cư`, `Đất`) are active. Users can toggle any series on or off from the left sidebar, except that the last remaining active series cannot be unchecked. Keeping at least one active series prevents accidental blank charts.

In **Grouped Bar mode**, each ward on the x-axis displays side-by-side bars for the active property types. Users can rank wards by four metrics: `Listing Count`, `Avg Price / m²`, `Avg Price`, or `Avg Area`, sorted either high-to-low or low-to-high. We set `Listing Count` as the startup metric because a few raw scraping typos in price-per-m² (discussed in Section 7.2) otherwise squash most wards into tiny bars on first load. Scrolling the mouse wheel or clicking `+`/`-` zooms the visible ward window between 4 and 35 wards (`barCount`), while dragging horizontally pans `barStart` across all 167 wards.

In **Scatter Plot mode**, each dot represents a listing with `Area (m²)` on the x-axis and `Price (B VND)` on the y-axis. The default viewport covers `[0, 300] m²` by `[0, 30] B VND`, which captures most urban housing listings. Scrolling zooms around the mouse cursor position while enforcing `xMin >= 0`, `yMin >= 0`, and a minimum box size of `5 m² × 1 B VND`. Dragging translates the viewport and triggers a fresh Binary Search query in Java. When a wide zoom level contains thousands of points, the backend stride-samples at most 450 points per series so Canvas stays responsive during dragging. Zooming closer reveals the individual listings directly.

Both charts calculate grid ticks using a 1-2-5 step rule (`CanvasRenderer.niceStep`) so axis numbers stay clean at every zoom level. Hovering displays a tooltip with exact numbers, and in Scatter Plot mode it also draws a dashed crosshair and highlights the nearest dot within 14 pixels.

---

## 3. System Architecture and Object-Oriented Design

### 3.1 Hybrid Java + HTML5 Canvas Architecture
Our course uses Java as its main language, while Slide 13 also awards bonus points for JavaScript and requires a GUI. Instead of using Swing with heavy layouts or moving all algorithms into JavaScript, we split the app cleanly down the middle.

The backend is pure Java (JDK 17+) with zero third-party dependencies. `Main` starts `ChartHttpServer` on port `8080` using `com.sun.net.httpserver.HttpServer`, which ships inside the standard JDK. All CSV loading, custom data structures, sorting, searching, Undo/Redo stacks, and JSON formatting (`SimpleJson`) run inside Java.

The frontend lives in `web/` (`index.html`, `style.css`, `canvasRenderer.js`, `app.js`) and uses plain HTML5 Canvas 2D with no charting libraries. User interactions send lightweight JSON requests to Java endpoints (`/api/state`, `/api/chart/bar`, `/api/chart/scatter`, `/api/wards`, `/api/series/toggle`, `/api/filter`, `/api/viewport`, `/api/undo`, `/api/redo`, `/api/reset`) and redraw the canvas from the returned data. Anyone with a JDK installed can compile and run the whole app with `./run.sh`.

```text
src/main/java/com/dsa/chart/
├── Main.java                       # Starts HTTP server on localhost:8080
├── dsa/                            # Custom data structures written from scratch
│   ├── CustomStack.java
│   ├── CustomQueue.java
│   ├── DoublyLinkedList.java
│   ├── CustomHashTable.java
│   └── BinarySearchTree.java
├── algorithm/
│   └── DataAlgorithms.java         # MergeSort and Binary Search
├── pattern/
│   ├── ChartMetricFactory.java     # Factory Pattern
│   ├── ChartCommands.java          # Command Pattern + Undo/Redo Manager
│   └── ChartObserver.java          # Observer Pattern + AuditLogObserver
├── model/
│   ├── Listing.java
│   ├── WardStat.java
│   ├── Viewport.java
│   └── ChartModel.java
└── server/
    ├── SimpleJson.java
    └── ChartHttpServer.java
```

### 3.2 UML Class Diagrams

#### Figure 1: Main Application and Model Classes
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

    Main --> ChartHttpServer : launches
    ChartHttpServer --> ChartModel : calls API methods
    ChartModel "1" *-- "*" Listing : sortedByArea
    ChartModel "1" *-- "1" Viewport : current bounds
    ChartModel --> WardStat : aggregates
```

#### Figure 2: Custom Data Structures and Design Patterns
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

    CommandManager *-- "2" CustomStack : undo/redo
    ChartCommand <|.. ToggleSeriesCommand
    ChartCommand <|.. SetFilterCommand
    ChartCommand <|.. SetViewportCommand
    CommandManager o-- ChartCommand
    ChartObserver <|.. AuditLogObserver
    AuditLogObserver *-- CustomQueue : FIFO log
    ChartMetricFactory ..> MetricStrategy : creates
```

### 3.3 Design Patterns in Practice
We added three design patterns where they directly reduced repeated code in `ChartModel` and `DataAlgorithms`.

**Factory Pattern (`ChartMetricFactory.java`):** The grouped bar chart ranks wards by four metrics (`count`, `pricePerM2`, `avgPrice`, `avgArea`). Without a factory, both `DataAlgorithms.mergeSortWards` and `ChartHttpServer.buildBarJson` would need separate `switch` blocks to read the right field and unit string. `ChartMetricFactory.create(key)` returns an object implementing `MetricStrategy` (`key()`, `label()`, `unit()`, and `extract(WardStat)`). `MergeSort` simply compares `metric.extract(arr[i])` against `metric.extract(arr[j])`. Adding a fifth metric later only requires adding one branch in the factory.

**Command Pattern (`ChartCommands.java`):** To support multi-step Undo and Redo, every user state change is wrapped in a `ChartCommand` with `execute()`, `undo()`, and `description()`. We implemented three concrete commands: `ToggleSeriesCommand`, `SetFilterCommand`, and `SetViewportCommand`. `CommandManager` stores executed commands on `undoStack` and undone commands on `redoStack`, both backed by our own `CustomStack<ChartCommand>`. When a new action runs, `redoStack.clear()` discards the stale redo branch.

**Observer Pattern (`ChartObserver.java`):** Rather than hardcoding logging calls inside every setter of `ChartModel`, `ChartModel` keeps a `DoublyLinkedList<ChartObserver>` and calls `notifyObservers(event, detail)` whenever series, filters, or viewport bounds change. `AuditLogObserver` registers itself at server startup and stores the 15 most recent timestamped events in a `CustomQueue<String>`. The frontend renders that queue inside the bottom drawer so anyone testing the app can watch state events happen in order.

---

## 4. Data Structures and Algorithms Implementation

### 4.1 Custom Data Structures (`com.dsa.chart.dsa`)

We wrote `CustomStack<T>` (`CustomStack.java`) as a singly-linked list with a `top` reference and `size` counter. It backs `undoStack` and `redoStack` in `CommandManager`. A linked stack was simpler here than an array-backed stack because `push` and `pop` always take $O(1)$ without needing capacity resizing.

`CustomQueue<T>` (`CustomQueue.java`) uses a singly-linked list with `head` and `tail` pointers so `enqueue` and `dequeue` both run in $O(1)$. `AuditLogObserver` uses it as a bounded FIFO buffer (`MAX_EVENTS = 15`): once `logQueue.size() >= 15`, it calls `dequeue()` to drop the oldest entry before calling `enqueue()` for the new one.

`DoublyLinkedList<T>` (`DoublyLinkedList.java`) stores the active property-type series (`activeSeries`) and observer list (`observers`) in `ChartModel`. It implements `Iterable<T>` so the rest of the codebase can loop over it cleanly with `for-each`. Inside `nodeAt(index)`, it walks forward from `head` if `index < size / 2` and backward from `tail` otherwise.

`CustomHashTable<K, V>` (`CustomHashTable.java`) handles grouping and aggregation across all 49,658 listings. We implemented separate chaining with an `Entry<K, V>[] buckets` array. Bucket indices are computed with `(key.hashCode() & 0x7fffffff) % capacity`. Masking with `0x7fffffff` clears the sign bit because Java's `hashCode()` can return negative integers. Whenever `(size + 1.0) / buckets.length > 0.75`, `resize()` doubles the bucket array and rehashes every entry. In `ChartModel.queryBarData()`, we initialize the ward hash table with capacity 256 so all 167 wards fit without resizing during a query. We chose separate chaining over open addressing because deletion and rehashing are less error-prone, even though each `Entry` allocates a small wrapper object.

`BinarySearchTree<V>` (`BinarySearchTree.java`) indexes all 167 wards by name using `compareToIgnoreCase`. After startup aggregation finishes, `ChartModel.loadCsv()` inserts each `(wardName, WardStat)` pair into `wardTree`. Exact lookup uses an iterative `search(key)` loop. For the sidebar search bar, `searchContains(query, 20)` runs an in-order traversal (`left -> node -> right`), which returns matching ward suggestions already sorted alphabetically A-Z without an extra sort step.

### 4.2 Sorting and Searching Algorithms (`DataAlgorithms.java`)

We implemented recursive **MergeSort** in two methods: `mergeSortByArea(Listing[] arr, int left, int right)` and `mergeSortWards(WardStat[] arr, int left, int right, MetricStrategy metric, boolean desc)`. Both split at `mid = left + (right - left) / 2` to avoid integer overflow, sort each half recursively, and merge into a temporary array `temp` before copying back with `System.arraycopy`.

Choosing MergeSort over QuickSort involved a clear memory-for-predictability trade-off. MergeSort allocates temporary arrays during merging ($O(n)$ extra space), whereas in-place QuickSort uses $O(\log n)$ stack space. However, real estate datasets contain thousands of repeated area values (such as 50 m², 80 m², and 100 m²). A naive QuickSort risks degrading toward $O(n^2)$ on heavy duplicates, while MergeSort guarantees $O(n \log n)$ in every case and stays stable when ranking wards with equal values.

For Scatter Plot zoom and pan queries, `DataAlgorithms` provides two **Binary Search** helpers: `lowerBoundArea(sortedByArea, xMin)` finds the first index where `area >= xMin`, and `upperBoundArea(sortedByArea, xMax)` finds the first index where `area > xMax`. Because `sortedByArea` is sorted once at startup, every zoom or pan request in `ChartModel.queryScatterData()` jumps straight to the `[lo, hi)` slice in $O(\log n)$ time instead of scanning all 49,658 listings from index 0.

---

## 5. Time and Space Complexity Analysis

Let $n = 49{,}658$ be the total number of listings, $w = 167$ be the number of unique wards, $s \le 7$ be the number of active property-type series, and $k$ be the number of listings inside the zoomed area interval `[xMin, xMax]`.

| Operation | DSA / Algorithm Used | Time Complexity | Space Complexity | Measured Time |
| :--- | :--- | :---: | :---: | :---: |
| Startup CSV sort by area | `DataAlgorithms.mergeSortByArea` | $O(n \log n)$ | $O(n)$ | **8.10 ms** |
| Grouped Bar aggregation + ranking | `CustomHashTable` + `mergeSortWards` | $O(n + w \log w)$ | $O(s \cdot w)$ | **10.66 ms** |
| Scatter Plot zoom / pan query | `lowerBoundArea` + `upperBoundArea` | $O(\log n + k)$ | $O(k)$ | **2.58 ms** ($k = 23{,}258$) |
| Exact ward lookup | `BinarySearchTree.search` | $O(\log w)$ avg, $O(w)$ worst | $O(1)$ | < 0.05 ms |
| Ward autocomplete (A-Z) | `BinarySearchTree.searchContains` | $O(w)$ | $O(h)$ recursion stack | < 0.20 ms |
| Toggle series / add observer | `DoublyLinkedList` | $O(s)$ search, $O(1)$ append | $O(1)$ | < 0.01 ms |
| Undo / Redo action | `CommandManager` (`CustomStack` × 2) | $O(1)$ | $O(1)$ per command | < 0.01 ms |
| Log chart event | `AuditLogObserver` (`CustomQueue`) | $O(1)$ | $O(1)$ (capped at 15) | < 0.01 ms |

Two measurements stood out during testing. First, grouping 49,658 listings across 166 active wards and sorting them took only **10.66 ms** in Java. Doing that same grouping with linear array lookups instead of `CustomHashTable` would have required up to $49{,}658 \times 167 \approx 8.3$ million string comparisons on every filter change. Second, on the Scatter Plot query for `[40, 120] m²`, Binary Search located both bounds in at most $2 \times \lceil \log_2(49{,}658) \rceil = 32$ comparisons and returned the matching points in **2.58 ms**. As the user zooms into a tighter range like `[50, 70] m²`, $k$ shrinks further and latency drops close to 1 ms.

---

## 6. System Demonstration and Git History

### 6.1 Application Screenshots
The frontend uses a clean analytical layout (`HCMC Real Estate Chart`) with all metrics and units labeled in English (`listings`, `M VND/m²`, `B VND`, `m²`), property-type checkboxes and BST ward search on the left sidebar, and zoom/history controls on the top bar.

1. **Grouped Bar Chart (Startup View, Multiple Series, Zoom & Pan):**  
   Displays the top wards ranked by `Listing Count (listings)` with color-coded bars for `Townhouse`, `Apartment`, and `Land`, along with live Java DSA runtime stats in the bottom-left sidebar.  
   `[INSERT SCREENSHOT: Grouped Bar Chart showing multiple series and Java DSA runtime stats]`

2. **Scatter Plot (Zoomed Area vs. Price, Crosshair & Tooltip):**  
   Shows the Binary Search sliced scatter view for `[0, 300] m² × [0, 30] B VND` with live axis coordinate labels, crosshair, and hover tooltip.  
   `[INSERT SCREENSHOT: Scatter Plot with hover crosshair, tooltip, and BinarySearch slice readout]`

3. **BST Ward Search, Undo/Redo, and Data Drawer:**  
   Shows alphabetical autocomplete suggestions from `BinarySearchTree`, active Undo/Redo controls, and the bottom drawer with the MergeSort-ranked ward table and `AuditLogObserver` queue.  
   `[INSERT SCREENSHOT: Ward Search dropdown and bottom drawer showing Ranked Table / Observer Log]`

4. **Exported PNG Output:**  
   Shows a chart downloaded directly from the `<canvas>` element via `Export PNG`.  
   `[INSERT SCREENSHOT: Exported PNG file]`

### 6.2 Git Commit History
We tracked every stage in Git with modular commits separating DSA classes, backend APIs, UI updates, bug fixes, and documentation:

```text
92e4be6 style(ui): redesign dashboard with architectural light theme and polished canvas rendering
6580c28 docs(script): add 30-minute presentation script divided evenly across 3 members
e800eb5 docs(report): write complete academic project report with UML diagrams and Big-O analysis
a0eca0f fix(server): enforce Locale.US numbers and UTF-16 unicode JSON decoding
04cc484 feat(ui): build pure HTML5 Canvas interactive chart GUI and README
eaeee89 feat(backend): add HCMC cleaned dataset, BST, MergeSort, BinarySearch, Design Patterns, and HTTP API
f21d863 feat(dsa): implement CustomStack, CustomQueue, DoublyLinkedList, CustomHashTable, and BinaryExpressionTree
```

`[INSERT SCREENSHOT: GitHub repository Commits History showing commits from all 3 team members]`

---

## 7. Testing, Limitations, and Future Work

### 7.1 Bugs Found During Testing
Running automated API checks and inspecting screenshots in Chrome caught three concrete bugs that we fixed before submission.

First, on macOS configured with Vietnamese locale (`vi_VN`), `String.format("%.2f", ...)` printed decimal commas (`8,30`) instead of dots (`8.30`). That broke JSON parsing immediately on `/api/state`. We fixed every formatter in `ChartHttpServer` and `ChartModel` to pass `Locale.US` explicitly.

Second, our Python test script sent Vietnamese ward filters using escaped UTF-16 JSON sequences like `"S\u00e0i G\u00f2n"`, which our initial `SimpleJson.readString()` did not decode. Adding a 5-line `case 'u'` handler fixed Unicode decoding for any JSON client.

Third, when we first opened the Grouped Bar chart with `Avg Price / m²` as the startup metric, one raw scraping typo in `Bà Điểm` (a house entered at 37 billion VND/m²) stretched the y-axis to `40.0k` and flattened all other wards to near-zero height. Rather than silently deleting rows from the dataset, we changed the default startup metric to `Listing Count` so the opening view is balanced, while keeping `Avg Price / m²` available in the dropdown.

### 7.2 Honest Limitations and Future Improvements
While the project meets all course requirements, several real limitations showed up during use:

1. **Outliers skew mean price metrics:** Because `WardStat` computes arithmetic averages (`sumPricePerM2 / count`), a handful of mistyped listings (for instance, typing 5.5 billion VND as `5,500,000` million VND) pull the average up in wards like `Bà Điểm` and `Thông Tây Hội`. Adding a **Median** option (via Quickselect or sorting per ward) or an IQR outlier-filter checkbox would make price comparisons much cleaner.
2. **Scatter Plot drag latency on very wide zooms:** When zoomed out past `2,000 m²`, each mousemove during dragging still fires an HTTP call to `/api/chart/scatter`. Even though Java answers in 3-7 ms, rapid dragging can queue several fetches in a row. Debouncing drag fetches with a temporary client-side canvas transform preview would make panning smoother on slower laptops.
3. **Unbalanced BST worst case:** `BinarySearchTree` works well right now because ward keys are inserted in hash-table bucket order, keeping tree height short. If keys were ever loaded from an alphabetically sorted list, the tree would degrade into a linked list ($O(w)$ search). Replacing it with an **AVL Tree** would guarantee $O(\log w)$ regardless of input order.
4. **X-axis label crowding on small screens:** When zooming out to 30-35 wards on a narrow laptop window (under 1000 px wide), angled Vietnamese ward names with accents sit close together at the bottom of the bar chart. Auto-skipping every second tick label above 24 visible bars would prevent crowding.
5. **1D Binary Search vs. 2D Spatial Index:** Right now Binary Search filters `area` (x-axis) in $O(\log n)$ and scans `price` (y-axis) linearly inside `[lo, hi)`. If the dataset grew from 50,000 rows to several million rows, a **KD-Tree** or **QuadTree** would be needed to prune both axes together.

---

## 8. Conclusion

Our group built a working Interactive Chart application for 49,658 Ho Chi Minh City real estate listings across 167 merged wards. Every core data structure (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`) and algorithm (`MergeSort`, `Binary Search`) was written from scratch in Java and paired with three OOP design patterns (`Factory`, `Command`, `Observer`) and a plain HTML5 Canvas interface. Benchmark results show startup sorting in 8.10 ms, full ward aggregation in 10.66 ms, and Binary Search scatter slicing in 2.58 ms, confirming that choosing the right data structures keeps interactive visualization fast even without external frameworks.

---

## 9. References
1. Robert Lafore, *Data Structures and Algorithms in Java* (2nd Edition), Sams Publishing, 2002.
2. Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein, *Introduction to Algorithms* (3rd Edition), MIT Press, 2009.
3. Tran Thanh Tung, *Data Structures and Algorithms (IT013IU) Lecture Slides (Weeks 00-10)*, International University, VNU-HCMC.
4. Standing Committee of the National Assembly of Vietnam, *Resolution No. 1685/NQ-UBTVQH15 (June 16, 2025)* on the arrangement of commune-level administrative units of Ho Chi Minh City.
