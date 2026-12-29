# 30-MINUTE PRESENTATION SCRIPT (ENGLISH)
## DATA STRUCTURES AND ALGORITHMS (IT013IU) — TOPIC #4: INTERACTIVE CHART

- **Target Duration:** 30 minutes (3 members, ~10 minutes each at a calm, clear speaking pace of ~130 words/minute plus live demo pauses).
- **Speaking Style:** Short, simple, natural English sentences that are easy to read aloud on video. Text inside square brackets `[...]` is a slide or screen cue — **do not read it aloud**.

### Team Schedule Overview

| Member | Student ID | Time Slot | Duration | Section Ownership |
| :--- | :---: | :---: | :---: | :--- |
| **Nguyễn Vũ Phương Nghi** | ITCSIU22282 | `00:00 – 10:00` | 10 min | Introduction, Dataset Context, Chart Rules, System Architecture, UML & 3 Design Patterns |
| **Nguyễn Nhật Huy** | ITDSIU25013 | `10:00 – 20:00` | 10 min | CSV Data Cleaning Audit, Java Code Walkthrough of 5 Data Structures & 2 Algorithms (`MergeSort`, `Binary Search`) |
| **Phùng Lê Minh Triết** | ITDSIU25054 | `20:00 – 30:00` | 10 min | Full Live Demo on Browser, Big-O Complexity & Real Benchmarks, Bugs Fixed, Git History, Limitations & Conclusion |

---

# PART 1 — NGUYỄN VŨ PHƯƠNG NGHI (`00:00 – 10:00` | 10 minutes)

## 1.1. Opening and Project Goal (`00:00 – 02:30`)

`[Show Slide 1: Cover slide — IT013IU Data Structures and Algorithms, Topic #4: Interactive Chart for HCMC Real Estate Listings, all 3 member names and Student IDs]`

**Nghi:**
Good morning, Dr. Tran Thanh Tung and everyone. My name is Nguyen Vu Phuong Nghi. Today, my team — including Nguyen Nhat Huy, Phung Le Minh Triet, and myself — will present our final group project for Data Structures and Algorithms. Our chosen topic is **Topic #4: Interactive Chart**.

`[Switch to Slide 2: Real-world dataset context — Ho Chi Minh City Real Estate after the 2025 ward merger]`

Instead of plotting a small toy dataset, we built our interactive chart on real housing data from Ho Chi Minh City. Starting in July 2025, under Resolution 1685, Ho Chi Minh City merged with Binh Duong and Ba Ria - Vung Tau into 168 new wards, communes, and special zones. Our group collected more than **51,300 real estate listings** across seven property types: Townhouse, Apartment, Land, Warehouse, Boarding House, Hotel, and Office.

When you have almost 50,000 rows like this, a static chart is almost useless. If you draw all 167 ward names on one bar chart at the same time, the labels overlap and nobody can read them. On a scatter plot, tens of thousands of listings turn into one solid cloud unless you can zoom in. That is why we need an **Interactive Chart** that supports smooth **Zoom in and Zoom out**, **Pan**, **Multiple Series** comparison, fast ward search, and instant ranking.

`[Switch to Slide 3: Project checklist matching Week 00 Slide 13 requirements]`

To match all requirements from the Week 00 syllabus, our project delivers four main parts:
- First, all core interactive chart features: **Zoom in/out**, **Pan**, and **Multiple Series** on a clean graphical user interface.
- Second, five custom data structures written from scratch in **Java** — `CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, and `BinarySearchTree` — plus two core algorithms: **MergeSort** and **Binary Search**. We did not use any external charting libraries or Java collection helpers for the core logic.
- Third, three OOP **Design Patterns** — **Factory**, **Command**, and **Observer** — used directly to solve real problems in our app.
- Fourth, a clean **Git** commit history and a pure **HTML5 Canvas + Vanilla JavaScript** frontend.

---

## 1.2. Chart Rules and System Architecture (`02:30 – 05:30`)

`[Switch to Slide 4: Chart Rules — Two chart modes and interaction rules]`

Next, let me explain our **Chart Rules** so it is clear how the application behaves. Our chart has two views that share the same filters, active series, and Undo/Redo history.

The first view is the **Grouped Bar Chart**, which ranks and compares wards. The x-axis shows the new wards, and the y-axis shows one of four metrics in English units: **Listing Count** in `listings`, **Average Price per square meter** in `M VND/m²`, **Average Price** in `B VND` (billion VND), and **Average Area** in `m²`. Inside each ward, colored bars stand side by side for each active property type. When two or more property types are checked, the chart also draws a dark **`Overall (Rank)`** line connecting the wards. This line makes it obvious right away that MergeSort is sorting strictly in order by the ward's overall score, while the colored bars below break down each property type. We also enforce one safety rule: at least one property type must stay checked so the user can never clear the chart by mistake. Scrolling the mouse wheel zooms the visible window between **4 wards** and **35 wards**, and dragging left or right pans across all 167 wards.

The second view is the **Scatter Plot**, which plots `Area (m²)` on the x-axis against `Price (B VND)` on the y-axis. By default, the viewport starts at `0 to 300 m²` and `0 to 30 B VND`, where most city homes sit. Scrolling zooms around the mouse pointer, and our bounds rule prevents negative area or negative price. When zoomed far out over tens of thousands of listings, the backend takes up to 450 evenly spaced points per series so dragging stays smooth; zooming closer reveals the individual listings directly.

Both charts compute axis tick spacing using a clean **1–2–5 rule** in `CanvasRenderer.niceStep()`, so the grid numbers stay readable at every zoom level.

`[Switch to Slide 5: Hybrid Architecture — Pure Java Backend + Pure HTML5 Canvas Frontend]`

Now let's look at our system architecture. Because Java is the main language of this course, we kept 100% of our data structures, algorithms, and design patterns in **pure Java** with zero external dependencies. Instead of adding Maven or Spring Boot, we use Java's built-in `HttpServer` on port `8080` together with our own 100-line `SimpleJson` helper. Anyone with a Java JDK installed can compile and run the project with a single command: `./run.sh`.

On the frontend, our files in the `web/` folder use plain HTML, CSS, and Vanilla JavaScript with the **HTML5 Canvas 2D API**. Whenever the user zooms, pans, searches a ward, or clicks Undo, the browser sends a small JSON request to our Java server. Java runs the DSA logic and returns the exact numbers for the canvas to draw.

---

## 1.3. OOP Class Diagrams and 3 Design Patterns (`05:30 – 10:00`)

`[Switch to Slide 6: Figure 1 — Core Application & Model UML Class Diagram]`

We organized the Java source code into five clean packages: `dsa`, `algorithm`, `pattern`, `model`, and `server`. Looking at Figure 1, `Main` simply launches `ChartHttpServer`. `ChartHttpServer` talks to `ChartModel`, which is the central state object. `ChartModel` holds the sorted `Listing[]` array, the `BinarySearchTree` of wards, the `DoublyLinkedList` of active series, the current `Viewport`, the `CommandManager`, and the list of `ChartObserver` listeners. This keeps HTTP routing completely separate from our data structures.

`[Switch to Slide 7: Figure 2 — Custom DSA & 3 Design Patterns UML Class Diagram]`
`[Open the IDE and show the three files in pattern/: ChartMetricFactory.java, ChartCommands.java, ChartObserver.java]`

Now I will walk through the three **Design Patterns** directly in our code and explain why each one helps.

`[Open src/main/java/com/dsa/chart/pattern/ChartMetricFactory.java]`

**First is the Factory Pattern** in `ChartMetricFactory.java`. Our bar chart supports four metrics: `count`, `pricePerM2`, `avgPrice`, and `avgArea`. Without a factory, both `MergeSort` and our JSON builder would need repeated `if-else` blocks to pick the right formula and unit string. Instead, we define a small `MetricStrategy` interface with four methods: `key()`, `label()`, `unit()`, and `extract(WardStat)`. `ChartMetricFactory.create(key)` returns the right strategy object. Inside `DataAlgorithms.mergeSortWards()`, the sort only calls `metric.extract(arr[i])` without knowing which metric is active. If we want to add a fifth metric later, we only add one case inside this factory.

`[Open src/main/java/com/dsa/chart/pattern/ChartCommands.java]`

**Second is the Command Pattern** in `ChartCommands.java`, which powers multi-step **Undo and Redo**. Every user action that changes chart state is wrapped inside an object implementing `ChartCommand` with `execute()`, `undo()`, and `description()`. We have three concrete commands:
- `ToggleSeriesCommand` turns a property type on or off.
- `SetFilterCommand` saves both the old and new metric, ward filter, and sort order.
- `SetViewportCommand` saves the viewport bounds before and after a zoom or pan.

Inside `CommandManager`, we use two instances of our own `CustomStack<ChartCommand>`: `undoStack` and `redoStack`. When a command runs, we push it onto `undoStack` and clear `redoStack`. When the user clicks Undo, we pop from `undoStack`, call `cmd.undo()`, and push it onto `redoStack`. Every Undo and Redo step takes $O(1)$ time.

`[Open src/main/java/com/dsa/chart/pattern/ChartObserver.java]`

**Third is the Observer Pattern** in `ChartObserver.java`. We wanted a live event log so the user can see every action recorded in real time. Instead of putting logging code inside every method of `ChartModel`, `ChartModel` acts as the Subject and calls `notifyObservers(event, detail)` whenever the state changes. `AuditLogObserver` implements `ChartObserver`, receives each notification, and pushes a timestamped line into a bounded `CustomQueue<String>` of up to 15 events.

That finishes my section on architecture and OOP design. Next, I will hand over to **Nguyen Nhat Huy** to explain our CSV data cleaning and walk through our Java data structures and algorithms.

---

# PART 2 — NGUYỄN NHẬT HUY (`10:00 – 20:00` | 10 minutes)

## 2.1. Auditing and Cleaning the CSV Dataset (`10:00 – 12:00`)

`[Switch to Slide 8: Table 1 — Data cleaning summary for data_public_new_ward.csv]`

**Huy:**
Thank you, Nghi. Good morning everyone, my name is Nguyen Nhat Huy. In this second part, I will cover how we cleaned the Ho Chi Minh City ward dataset, and then walk through the Java code for our five custom data structures and two core algorithms.

Before loading our data into Java, we compared the original file `data_public.csv` with the ward-mapped file `data_public_new_ward.csv`, both having **51,304 rows**. All 28 original columns matched 100%, and the new file added one column named `Phường/Xã Mới`. However, when we wrote a Python script to audit every row, we found three serious data problems that would have broken our charts:

- **Problem 1 — Unicode NFC vs. NFD duplicates (411 rows across 13 wards):** Ward names like `An Hội Tây`, `Bảy Hiền`, `Gò Vấp`, `Tân Bình`, `Tân Mỹ`, and `Xóm Chiếu` looked identical to the human eye, but were stored in two different Unicode forms. Because of that, the computer split 13 wards into 26 separate groups and jumped the total count from 166 to 179. We normalized every ward name to standard **NFC**.
- **Problem 2 — Wrong ward mapping when `Location` had two ward names (192 rows):** Some street addresses included another ward name near the front, such as `Đường 79, Phường Phước Long B, Phường Long Trường, Quận 9`. The old script grabbed the first ward (`Phước Long B`) instead of the real administrative ward next to the district (`Long Trường`). We fixed this by always reading the last ward segment right before the district.
- **Problem 3 — Missing legacy HCMC wards (823 rows across 48 old wards):** Older wards that were already merged in 2021 or 2024 — like `Phường 12, Quận 4` (333 rows), `Phường Bình Khánh, Thủ Đức` (65 rows), and `Phường 13, Gò Vấp` (50 rows) — were left blank. We mapped all 48 of them using the official 2024 and 2025 resolutions.

After dropping incomplete district-only rows and invalid zero prices or areas, we saved a clean, compact file `data/hcmc_listings.csv` with **49,658 valid listings** across **167 unique wards**. Removing long text descriptions also shrank the file from 46 MB down to 3.09 MB so Java loads it in milliseconds.

---

## 2.2. Java Code Walkthrough: Stack, Queue, DoublyLinkedList, and HashTable (`12:00 – 15:00`)

`[Open folder src/main/java/com/dsa/chart/dsa/ in the IDE]`

Now let me open our `dsa` package and explain the data structures we built from scratch.

`[Open CustomStack.java and CustomQueue.java]`

First are **`CustomStack<T>`** and **`CustomQueue<T>`**.
- We implemented `CustomStack` as a singly-linked list with a `top` pointer and a `size` field. Calling `push(item)` creates a new node pointing to the old `top`, and `pop()` returns `top.data` and moves `top` to `top.next`. Using a linked list keeps `push`, `pop`, and `peek` strictly $O(1)$ without ever resizing an array. As Nghi showed, two stacks back our Undo/Redo history.
- `CustomQueue` is also a singly-linked list, keeping both `head` and `tail` pointers so `enqueue` at the tail and `dequeue` at the head both run in $O(1)$. `AuditLogObserver` uses this queue as a 15-item FIFO log: once the queue reaches 15 entries, it removes the oldest entry from the front before adding the new one at the back.

`[Open DoublyLinkedList.java]`

Next is **`DoublyLinkedList<T>`**. Each node holds `prev` and `next` pointers, and the class implements `Iterable<T>` so we can loop over it cleanly with `for-each`. Inside `nodeAt(index)`, if the target index is in the first half, we walk forward from `head`; if it is in the second half, we walk backward from `tail`, cutting average traversal steps in half. `ChartModel` uses this list to store active property-type series and registered observers.

`[Open CustomHashTable.java and point to indexFor(), put(), get(), and resize()]`

Our fourth structure — and the workhorse behind our bar chart — is **`CustomHashTable<K, V>`**.
We implemented **Separate Chaining** using an array of linked `Entry<K, V>` buckets.
- In `indexFor(key, capacity)`, we compute `(key.hashCode() & 0x7fffffff) % capacity`. The bitmask `& 0x7fffffff` is important because Java's `hashCode()` can return a negative integer; clearing the sign bit guarantees a safe non-negative array index.
- In `put(key, value)`, we check the load factor: whenever `(size + 1.0) / buckets.length > 0.75`, `resize()` doubles the bucket array and rehashes all entries so bucket chains stay very short.
- In `ChartModel.queryBarData()`, we initialize the ward hash table with 256 buckets so all 167 wards fit without resizing. Grouping 49,658 listings takes one linear scan where each `overall.get(item.ward)` runs in $O(1)$ average time. Without a hash table, checking ward names linearly in an array would take up to 8.3 million string comparisons per query.

---

## 2.3. Java Code Walkthrough: Binary Search Tree (`15:00 – 17:30`)

`[Open BinarySearchTree.java and highlight insertRec(), search(), and searchContains()]`

Our fifth custom data structure is **`BinarySearchTree<V>`**, which indexes all 167 Ho Chi Minh City wards for the sidebar search box.

Each node stores a ward name string as its key and the ward's `WardStat` object as its value.
- On startup, after the hash table finishes grouping the CSV rows, `ChartModel` inserts every ward into `wardTree` using `compareToIgnoreCase`. Smaller names go to the left child and larger names go to the right child.
- Exact lookup in `search(key)` walks down the tree iteratively in $O(\log w)$ average time.
- For the live autocomplete dropdown when the user types a few letters like `"Sài"` or `"Thủ"`, we wrote `searchContains(query, limit)` using **in-order traversal** (`left -> node -> right`). The nice benefit of in-order traversal on a BST is that matching wards automatically come out sorted alphabetically from A to Z without needing any extra sort.

---

## 2.4. Java Code Walkthrough: MergeSort and Binary Search (`17:30 – 20:00`)

`[Open src/main/java/com/dsa/chart/algorithm/DataAlgorithms.java]`

Finally, let me explain our two algorithms in `DataAlgorithms.java`: **MergeSort** and **Binary Search**.

`[Point to mergeSortByArea() and mergeSortWards()]`

First is recursive **MergeSort**. We use it in two places:
1. `mergeSortByArea(Listing[] arr, int left, int right)` runs once at startup to sort all **49,658 listings** by area in ascending order.
2. `mergeSortWards(WardStat[] arr, int left, int right, MetricStrategy metric, boolean desc)` runs on every bar chart query to rank all 167 wards by the selected metric.

Both methods find the midpoint using `left + (right - left) / 2` to avoid integer overflow, recursively sort both halves, and merge them into a temporary array `temp`. Here we made a deliberate trade-off: MergeSort uses $O(n)$ extra memory for `temp`, while in-place QuickSort uses less memory. We still chose MergeSort because housing areas repeat very often — thousands of listings have 50, 80, or 100 square meters. Basic QuickSort can slow down toward $O(n^2)$ on heavy duplicates, whereas MergeSort always guarantees $O(n \log n)$ and keeps equal items stable.

`[Point to lowerBoundArea() and upperBoundArea()]`

Second is **Binary Search** (`lowerBoundArea` and `upperBoundArea`), which runs on the `sortedByArea` array we prepared at startup.
When the user zooms the Scatter Plot into houses between `40 m²` and `120 m²`, we do not want to scan all 49,658 rows from index 0. Instead, `ChartModel.queryScatterData()` calls:
- `lowerBoundArea(sortedByArea, 40)` to jump straight to the first index where `area >= 40`.
- `upperBoundArea(sortedByArea, 120)` to find the first index where `area > 120`.

Each Binary Search cuts the array in half every step, so on 49,658 rows it takes at most **16 comparisons** to find each bound. Then the loop only checks rows inside `[lo, hi)`, making interactive zoom and pan fast.

That wraps up the DSA backend. Now I will pass the screen to **Phung Le Minh Triet** for our live demo and final evaluation.

---

# PART 3 — PHÙNG LÊ MINH TRIẾT (`20:00 – 30:00` | 10 minutes)

## 3.1. Live Application Demo (`20:00 – 25:30`)

`[Switch to Terminal inside the dsa-interactive-chart folder]`

**Triet:**
Thank you, Huy. Hello Dr. Tung and everyone, my name is Phung Le Minh Triet. I will now run our program live, demonstrate every interactive feature on the browser, and then go over our Big-O benchmarks, bugs we fixed, and limitations.

`[Run ./run.sh in Terminal; point to the console line "Loaded 49658 listings across 167 wards (MergeSort: ~8 ms)"]`

As you can see in the terminal, running `./run.sh` compiles all Java files with `javac` and starts the local server on port `8080` with zero external packages. Right away it prints: **49,658 listings loaded across 167 wards**, and **MergeSort** sorted the whole dataset by area in about **8 milliseconds**.

`[Open Safari at http://localhost:8080 in full screen]`

Here is our main interface, **HCMC Real Estate Chart**. All units and labels are in English: `listings`, `M VND/m²`, `B VND`, and `m²`. Across the top bar we have the **Grouped Bar / Scatter Plot** switch, Zoom `- / Reset / +`, **Undo / Redo**, **Table & Log**, and **Export PNG**. On the left sidebar we have the **Property Types** checkboxes, the **Metric & Ranking** controls, the **Ward Search (BST)** box, and the live **Java DSA Engine** panel at the bottom left showing real execution time in milliseconds.

**First, let's test the Grouped Bar Chart:**
`[Point to the 3 default colored bar series — Blue (Townhouse), Orange (Apartment), Green (Land) — and the dark Overall (Rank) line]`
On startup, the chart ranks wards by **Listing Count** across our three biggest series: Townhouse in blue, Apartment in orange, and Land in green. Look at the dark **`Overall (Rank)`** line across the top of the bars — it slopes smoothly downward from `Long Trường` and `Tân Hưng` to `Hiệp Bình`, showing that MergeSort is strictly ordered by total listings while the bars underneath show the breakdown by property type.

`[Hover over 2–3 wards so the bar value numbers and dark tooltip appear]`
When I move the mouse over a ward, the exact numbers appear above each bar and the dark tooltip shows the overall count along with each active series.

`[Check "Warehouse" (purple) and uncheck "Land" (green) in the left sidebar]`
Now I will enable **Warehouse** and turn off **Land**. The bars and the top-right legend update immediately. If I uncheck everything down to one last series, the chart keeps that last series active so the screen never goes blank.

`[Change Metric dropdown from "Listing Count" to "Average Price / m² (M VND/m²)", point briefly to the Bà Điểm outlier spike, then switch back to "Listing Count" and toggle "Order: High to Low" -> "Low to High"]`
Next, I switch the metric to **Average Price / m²**. `ChartMetricFactory` switches to the `pricePerM2` strategy and `MergeSort` re-ranks all 166 wards in around 10 to 15 milliseconds. Notice one interesting real-world detail here: `Bà Điểm` shoots up because a few raw listings had mistyped price digits. That is why we chose `Listing Count` as the default startup metric for a balanced opening view, while keeping the raw price data untouched and honest. Now I switch back to `Listing Count` and flip the sort order to `Low to High` and back.

`[Use the mouse wheel on the bar chart to Zoom In to 6 wards, Zoom Out to 24 wards, then click-and-drag horizontally to Pan across wards]`
Using the mouse wheel, I can **Zoom In** down to 6 wards for clear reading, or **Zoom Out** past 20 wards for a wider view. Clicking and dragging left or right **pans** smoothly across all 166 wards, and the bottom label updates the current ward range in real time.

**Second, let's switch to the Scatter Plot:**
`[Click "Scatter Plot" on the top segmented toggle]`
In this view, every dot is a real listing: area in `m²` on the x-axis and price in `B VND` on the y-axis. You can immediately see Ho Chi Minh City's market pattern: orange **Apartment** dots cluster tightly around `55 to 85 m²` and `2.5 to 6 B VND`, blue **Townhouse** dots rise steeply with area, and green **Land** dots spread across larger plots.

`[Move the mouse over the dots to show the dashed crosshair, the two black axis coordinate badges, the hover ring, and the dark tooltip]`
When I hover over the plot, dashed crosshair lines follow the cursor, two dark coordinate labels track the exact area and price on both axes, and the nearest point lights up with a tooltip showing the ward, area, price, and unit price.

`[Place cursor near 80 m², 5 B VND and scroll to Zoom In deeply to ~40–120 m² x 2–10 B VND, then drag to Pan]`
Now I scroll to **Zoom In** around 80 square meters. Look at the **Java DSA Engine** panel at the bottom left: **Binary Search** slices down to just the visible area range and returns the matching points in just a few milliseconds.

**Third, let's test BST Ward Search, Undo/Redo, Data Table & Log, and Export PNG:**
`[Type "Sài" in "Search 167 wards..." -> click "Sài Gòn" -> then click "All"]`
Typing `"Sài"` triggers in-order search on our **BinarySearchTree** and suggests `Sài Gòn`. Clicking it filters the chart to Sai Gon ward only. Clicking `All` clears the filter.

`[Click "Undo" twice on the top bar, then click "Redo" once]`
Clicking **Undo** twice pops the previous commands from `undoStack` and restores both the ward filter and zoom viewport. Clicking **Redo** re-applies the action from `redoStack`.

`[Click "Table & Log" -> show "Ranked Ward Table", then click "Observer Event Log"]`
Opening the bottom drawer shows the MergeSort-ranked table of top 30 wards in the first tab. Switching to **Observer Event Log** displays the live `CustomQueue` inside `AuditLogObserver`, listing every `SERIES`, `FILTER`, `VIEWPORT`, `UNDO`, and `REDO` event with timestamps.

`[Click the blue "Export PNG" button at the top right]`
Finally, clicking **Export PNG** downloads the current canvas directly as a clean `.png` image file.

---

## 3.2. Big-O Complexity, Benchmarks, and Bugs We Fixed (`25:30 – 28:00`)

`[Switch to Slide 9: Table 2 — Time Complexity, Space Complexity, and Measured Runtime]`

Let me summarize our Time and Space Complexity with $n = 49,658$ listings, $w = 167$ wards, and $k$ listings inside the zoomed area range:
- **Startup CSV sort:** `MergeSort` takes $O(n \log n)$ time and $O(n)$ temporary space, measured at **8.10 ms**.
- **Grouped Bar query:** `CustomHashTable` aggregation takes $O(n)$ average time and `MergeSort` ranks 167 wards in $O(w \log w)$, giving $O(n + w \log w)$ total — measured at **5 to 11 ms**.
- **Scatter Plot zoom/pan:** `Binary Search` finds both bounds in $O(\log n)$ (at most 32 comparisons) and scans $k$ items in the slice, giving $O(\log n + k)$ — measured at **2.58 ms** when $k = 23,258$.
- **Undo/Redo and Audit Log:** Both `CustomStack` and `CustomQueue` operations run in $O(1)$ time.

`[Switch to Slide 10: Real bugs found during testing and how we fixed them]`

During testing, we also ran into three real bugs that taught us a lot:
1. On macOS with Vietnamese locale (`vi_VN`), Java's `String.format("%.2f")` printed decimal commas like `8,30` instead of `8.30`, which broke JSON parsing. We fixed every formatter to use `Locale.US` and added `\uXXXX` Unicode decoding in `SimpleJson`.
2. When we first set `Average Price / m²` as the startup metric, one mistyped listing in `Bà Điểm` stretched the y-axis to 40,000 and squashed all other wards flat. Switching the default startup metric to `Listing Count` made the first view clear without deleting real rows.
3. When multiple series were enabled in `Low to High` order, individual colored bars could look taller than the next ward even though wards were sorted by their overall weighted average. Adding the **`Overall (Rank)`** trend line solved that visual confusion immediately.

---

## 3.3. Git History, Limitations, and Conclusion (`28:00 – 30:00`)

`[Switch to Slide 11: Git commit history screenshot]`

For version control, we tracked every step in Git with clear, modular commits covering core DSA classes, cleaned dataset and backend APIs, the Canvas GUI, the `Locale.US` fix, UI refinements, the `Overall (Rank)` trend line, and documentation.

`[Switch to Slide 12: Honest Limitations and Future Improvements]`

Looking honestly at our current system, there are four limitations we would improve in future versions:
1. **Outliers skew mean prices:** Mistyped prices pull arithmetic averages up in a few wards. Adding a **Median** option or an IQR outlier filter toggle would make price comparison more reliable.
2. **Wide-zoom scatter dragging:** When zoomed out past `2,000 m²`, rapid mouse dragging sends many scatter requests in a row. Debouncing drag requests with a temporary canvas preview would make panning smoother on older laptops.
3. **Unbalanced BST and small-screen labels:** Upgrading `BinarySearchTree` to an **AVL Tree** would guarantee $O(\log w)$ even if keys were inserted in sorted order, and skipping every second x-axis label above 24 bars would keep narrow screens clean.
4. **2D spatial indexing:** Binary Search currently slices along the x-axis (`area`) and checks `price` linearly. Scaling up to millions of listings would benefit from a **KD-Tree** or **QuadTree** to prune both axes together.

`[Switch to Slide 13: Thank You & Q&A]`

To wrap up, our team built a complete, zero-dependency **Interactive Chart** application for 49,658 Ho Chi Minh City real estate listings across 167 merged wards, powered by five custom Java data structures, MergeSort, Binary Search, three OOP design patterns, and a pure HTML5 Canvas interface.

Thank you, Dr. Tran Thanh Tung and everyone, for listening. We are happy to answer any questions!

---

# QUICK VIVA Q&A CHEAT SHEET (DO NOT READ IN VIDEO)

1. **Why didn't you use Java's built-in `HashMap`, `Stack`, or `LinkedList`?**  
   → To practice the core goal of DSA: building node pointers (`top`, `head`, `tail`), separate chaining with 0.75 load-factor resizing, recursive BST traversal, and MergeSort ourselves.
2. **Why choose `MergeSort` over `QuickSort`?**  
   → Housing areas have many duplicate values (50, 80, 100 m²). MergeSort guarantees $O(n \log n)$ even in the worst case and stays stable, trading $O(n)$ temporary memory for predictable speed.
3. **Why write `(key.hashCode() & 0x7fffffff) % capacity` in `CustomHashTable`?**  
   → Java's `hashCode()` can return negative integers (even `Integer.MIN_VALUE`). Masking with `0x7fffffff` clears the sign bit so the bucket index is always between `0` and `capacity - 1`.
4. **Why does one colored bar sometimes look taller than the next ward when sorting Low to High?**  
   → Because MergeSort sorts each ward by its weighted **Overall** metric (shown by the dark `Overall (Rank)` line), while individual bars show each property type separately.
5. **How easy is it to add a new ranking metric?**  
   → Thanks to **Factory Pattern** (`ChartMetricFactory`), we just add one new `MetricStrategy` case in `ChartMetricFactory.java` and one `<option>` in `index.html`, with zero edits to `MergeSort` or `CanvasRenderer`.
