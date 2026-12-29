# PRESENTATION SCRIPT (~22 MINUTES — UNDER 30-MIN LIMIT)
## DATA STRUCTURES AND ALGORITHMS (IT013IU) — TOPIC #4: INTERACTIVE CHART

- **Target Length:** ~22 minutes total (about 7–8 minutes per person, safely under the 30-minute limit).
- **Reading Style:** Short sentences, easy English words, natural pace. Text inside `[...]` is for slides or screen actions — **do not read it aloud**.

### Team Schedule

| Member | Student ID | Time | Duration | Main Topic |
| :--- | :---: | :---: | :---: | :--- |
| **Nguyễn Vũ Phương Nghi** | ITCSIU22282 | `00:00 – 07:00` | ~7 min | Intro, Dataset, Chart Rules, Architecture, 3 Design Patterns |
| **Nguyễn Nhật Huy** | ITDSIU25013 | `07:00 – 14:30` | ~7.5 min | Data Cleaning, 5 Java Data Structures, MergeSort & Binary Search |
| **Phùng Lê Minh Triết** | ITDSIU25054 | `14:30 – 22:30` | ~8 min | Live Demo, Big-O & Runtime, Bugs Fixed, Git, Limits & Ending |

---

# PART 1 — NGUYỄN VŨ PHƯƠNG NGHI (`00:00 – 07:00` | ~7 minutes)

## 1.1. Intro & Problem (`00:00 – 01:45`)

`[Show Slide 1: Cover slide with course name, Topic #4, and 3 member names + IDs]`

**Nghi:**
Good morning, Mr. Tung and everyone. My name is Nguyen Vu Phuong Nghi. Today, my team — Nguyen Nhat Huy, Phung Le Minh Triet, and I — will present our DSA project: **Interactive Chart**.

`[Switch to Slide 2: HCMC Real Estate dataset overview]`

We built our chart using real housing data from Ho Chi Minh City. After the July 2025 ward merger, the city has 168 new wards and communes. Our data has over **51,300 listings** across 7 property types, such as Townhouse, Apartment, Land, and Warehouse.

With almost 50,000 rows, a normal static chart does not work. The ward names overlap, and the dots pile up into one big block. Users need an interactive chart to **zoom in and out**, **pan**, compare **multiple series**, and search wards quickly.

`[Switch to Slide 3: Project checklist]`

Following the Week 00 slides, our project includes:
- Core features: Zoom in/out, Pan, Multiple Series, and a clean web GUI.
- Five data structures written from scratch in **Java** (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`) plus **MergeSort** and **Binary Search**.
- Three OOP design patterns (**Factory**, **Command**, **Observer**) and full **Git** commit history.

---

## 1.2. Chart Rules & System Setup (`01:45 – 03:45`)

`[Switch to Slide 4: Chart Rules — Grouped Bar and Scatter Plot]`

Our app has two chart modes that share the same filters and Undo/Redo history.

The first mode is **Grouped Bar**. It ranks wards on the x-axis by four English metrics: **Listing Count** (`listings`), **Average Price / m²** (`M VND/m²`), **Average Price** (`B VND`), and **Average Area** (`m²`). Each color bar shows one property type. When two or more types are checked, a dark **`Overall (Rank)`** line connects the wards so you can clearly see the MergeSort order. At least one type always stays checked so the chart never goes blank. Scrolling zooms between **4 and 35 wards**, and dragging pans across all 167 wards.

The second mode is **Scatter Plot**. It shows `Area (m²)` against `Price (B VND)`. Scrolling zooms at the mouse point and blocks negative numbers. When zoomed far out, Java samples up to 450 dots per type to keep dragging smooth. Zooming in shows the individual houses clearly.

`[Switch to Slide 5: Java Backend + HTML5 Canvas Frontend]`

For the setup, we use **zero external libraries**. All data structures and algorithms run in **pure Java** using the built-in `HttpServer` on port `8080` and our small `SimpleJson` class. The frontend in `web/` uses plain HTML, CSS, and JavaScript with the **HTML5 Canvas** API to draw every grid, bar, and dot ourselves.

---

## 1.3. UML & 3 Design Patterns (`03:45 – 07:00`)

`[Switch to Slide 6: UML Class Diagrams — Figure 1 and Figure 2]`

Our Java code has five packages: `dsa`, `algorithm`, `pattern`, `model`, and `server`. `Main` starts `ChartHttpServer`, which calls `ChartModel`. `ChartModel` holds the data, active series, viewport, Undo/Redo manager, and observers.

`[Open pattern/ folder in IDE: ChartMetricFactory.java, ChartCommands.java, ChartObserver.java]`

We used three design patterns to keep the code clean and easy to extend:

`[Show ChartMetricFactory.java]`
1. **Factory Pattern (`ChartMetricFactory`):** Our bar chart has four metrics. Instead of writing long `if-else` blocks everywhere, `ChartMetricFactory.create(key)` returns a `MetricStrategy` with its label, unit, and value getter. `MergeSort` just calls `metric.extract(ward)`. To add a new metric later, we only add one branch here.

`[Show ChartCommands.java]`
2. **Command Pattern (`ChartCommands`):** This powers **Undo and Redo**. Every user action — toggling a type (`ToggleSeriesCommand`), changing a filter (`SetFilterCommand`), or zooming (`SetViewportCommand`) — is saved as a command with `execute()` and `undo()`. `CommandManager` stores them in two `CustomStack` objects (`undoStack` and `redoStack`). Each Undo or Redo step runs in $O(1)$.

`[Show ChartObserver.java]`
3. **Observer Pattern (`ChartObserver`):** Whenever `ChartModel` changes, it calls `notifyObservers()`. `AuditLogObserver` listens to those updates and saves the last 15 events in a `CustomQueue` so users can see the live action log.

That is my part. Next, **Nguyen Nhat Huy** will explain our data cleaning and Java DSA code.

---

# PART 2 — NGUYỄN NHẬT HUY (`07:00 – 14:30` | ~7.5 minutes)

## 2.1. Cleaning the CSV Data (`07:00 – 08:30`)

`[Switch to Slide 7: Table 1 — Data cleaning fixes]`

**Huy:**
Thank you, Nghi. Hi everyone, I am Nguyen Nhat Huy. First, I will explain how we cleaned our data, and then I will show our Java data structures and algorithms.

We checked the raw file `data_public.csv` and the ward file `data_public_new_ward.csv` (51,304 rows). We found and fixed three real bugs in the new ward column:
1. **Unicode duplicates (411 rows, 13 wards):** Names like `Gò Vấp` and `Tân Bình` had two different Unicode forms (NFC and NFD), which split one ward into two bars. We normalized all text to **NFC**.
2. **Wrong ward when `Location` had two ward names (192 rows):** Some street names included another ward at the start. We fixed our script to always pick the last ward right next to the district.
3. **Missing old wards (823 rows, 48 wards):** Wards merged in 2021 or 2024 — like `Phường 12, Quận 4` — were left blank. We filled all of them using the official merger rules.

After removing empty rows and unused long text columns, we saved `data/hcmc_listings.csv` with **49,658 clean listings** across **167 wards** (only 3.1 MB).

---

## 2.2. Five Custom Data Structures in Java (`08:30 – 12:00`)

`[Open src/main/java/com/dsa/chart/dsa/ in IDE]`

Now let's look at the five data structures we wrote from scratch:

`[Show CustomStack.java and CustomQueue.java]`
1. **`CustomStack<T>`:** A singly-linked list with a `top` pointer. `push`, `pop`, and `peek` all run in $O(1)$. We use two stacks for Undo and Redo.
2. **`CustomQueue<T>`:** A linked list with `head` and `tail` pointers, so `enqueue` and `dequeue` both run in $O(1)$. `AuditLogObserver` uses it as a 15-item FIFO log.

`[Show DoublyLinkedList.java]`
3. **`DoublyLinkedList<T>`:** Each node links both forward (`next`) and backward (`prev`). Inside `nodeAt(index)`, we start from `head` or `tail` depending on which end is closer. It stores our active property types and observers.

`[Show CustomHashTable.java]`
4. **`CustomHashTable<K, V>`:** This is the key structure for our bar chart. We use **Separate Chaining** with linked buckets. We compute the index using `(key.hashCode() & 0x7fffffff) % capacity` so negative hash codes never crash the array. When the load factor goes above `0.75`, `resize()` doubles the bucket array. Grouping 49,658 listings into 167 wards takes only one scan with $O(1)$ average lookup per row. Without a hash table, checking ward names linearly would take over 8 million comparisons.

`[Show BinarySearchTree.java]`
5. **`BinarySearchTree<V>`:** Stores all 167 wards by name (`compareToIgnoreCase`). `search(key)` finds an exact ward in $O(\log w)$ average time. For the sidebar search box, `searchContains(query, 20)` runs an **in-order traversal** (`left -> root -> right`), so matching ward names come out sorted from A to Z automatically.

---

## 2.3. MergeSort and Binary Search (`12:00 – 14:30`)

`[Open src/main/java/com/dsa/chart/algorithm/DataAlgorithms.java]`

Finally, here are our two core algorithms in `DataAlgorithms.java`:

`[Point to mergeSortByArea() and mergeSortWards()]`
1. **Recursive MergeSort:** We run `mergeSortByArea` once at startup to sort all 49,658 listings by area, and `mergeSortWards` every time the user ranks the 167 wards. MergeSort splits the array in half, sorts both sides, and merges them into a temp array. Even though it uses $O(n)$ extra memory, we chose it over QuickSort because many houses share the same area (50, 80, or 100 m²). MergeSort always stays $O(n \log n)$ and never slows down to $O(n^2)$ on duplicates.

`[Point to lowerBoundArea() and upperBoundArea()]`
2. **Binary Search (`lowerBoundArea` & `upperBoundArea`):** When zooming in Scatter Plot mode (for example, `40 to 120 m²`), we do not scan all 49,658 rows. `lowerBoundArea` finds the first index with `area >= 40`, and `upperBoundArea` finds the first index with `area > 120`. Each search takes at most **16 steps** ($O(\log n)$), so Java only checks the rows inside `[lo, hi)`.

Next, **Phung Le Minh Triet** will run the live demo and share our results.

---

# PART 3 — PHÙNG LÊ MINH TRIẾT (`14:30 – 22:30` | ~8 minutes)

## 3.1. Live Demo (`14:30 – 19:00`)

`[Switch to Terminal inside dsa-interactive-chart and run ./run.sh]`

**Triet:**
Thank you, Huy. Hello Mr. Tung and everyone, I am Phung Le Minh Triet. Let's run the app live now.

When I run `./run.sh`, Java compiles all files and starts the server on port `8080`. Look at the log: **49,658 listings across 167 wards**, sorted by **MergeSort in about 8 milliseconds**.

`[Open Safari at http://localhost:8080]`

Here is **HCMC Real Estate Chart**. All units are in English (`listings`, `M VND/m²`, `B VND`, `m²`). At the bottom left, the **Java DSA Engine** box shows live runtime in milliseconds.

**First, Grouped Bar mode:**
`[Point to Blue (Townhouse), Orange (Apartment), Green (Land) bars and the dark Overall (Rank) line; hover over 1–2 wards]`
At startup, it ranks wards by **Listing Count** across Townhouse, Apartment, and Land. The dark **`Overall (Rank)`** line slopes smoothly down, showing the exact MergeSort order, while hovering shows the breakdown in a dark tooltip.

`[Check Warehouse and uncheck Land; then switch Metric to Average Price / m², show Bà Điểm briefly, then switch back to Listing Count]`
I can toggle **Warehouse** on and **Land** off, and the chart updates right away. If I switch the metric to **Average Price / m²**, MergeSort re-ranks all wards in about 10 milliseconds. Notice `Bà Điểm` spikes because of a few mistyped raw prices — that is why we start on `Listing Count` for a clean first view.

`[Scroll wheel to Zoom In to 6 wards, Zoom Out to 24 wards, then drag left/right to Pan]`
Scrolling the mouse wheel **zooms** between 4 and 35 wards, and dragging left or right **pans** smoothly across all 166 wards.

**Second, Scatter Plot mode:**
`[Click "Scatter Plot" on the top bar; move mouse over dots to show crosshair, black axis pills, and tooltip]`
Here each dot is a listing (`Area m²` vs. `Price B VND`). You can see orange Apartments around `55–85 m²`, blue Townhouses rising faster, and green Land spread wider. Hovering shows live coordinates on both axes and listing details.

`[Zoom In around 80 m², 5 B VND, then drag to Pan]`
When I zoom in around 80 square meters, look at the bottom-left box: **Binary Search** slices straight to the visible range in just a few milliseconds.

**Third, BST Search, Undo/Redo, Table & Log, Export PNG:**
`[Type "Sài" -> click "Sài Gòn" -> click "All" -> click Undo twice -> click Redo once -> open Table & Log (check both tabs) -> click Export PNG]`
Typing `"Sài"` uses our **BinarySearchTree** to suggest `Sài Gòn` and filters the view. Clicking **Undo** and **Redo** walks back and forward using our two `CustomStack`s. Opening **Table & Log** shows the MergeSort-ranked table and the live `CustomQueue` Observer log. Finally, **Export PNG** saves the chart image.

---

## 3.2. Big-O, Bugs Fixed, Git & Limits (`19:00 – 22:30`)

`[Switch to Slide 8: Table 2 — Big-O Complexity and Measured Runtime]`

Here is our complexity summary for $n = 49,658$ listings and $w = 167$ wards:
- **Startup MergeSort:** $O(n \log n)$ time, $O(n)$ space — **8.10 ms**.
- **Grouped Bar (`HashTable` + `MergeSort`):** $O(n + w \log w)$ — **5 to 11 ms**.
- **Scatter Plot (`Binary Search`):** $O(\log n + k)$ — **2.58 ms** for $k = 23,258$.
- **Undo/Redo (`CustomStack`) and Event Log (`CustomQueue`):** $O(1)$.

`[Switch to Slide 9: Real bugs we fixed & GitHub commit history]`

During testing, we caught and fixed three real issues:
1. Vietnamese macOS locale printed commas (`8,30`) instead of dots in JSON, so we enforced `Locale.US` and added `\uXXXX` decoding in `SimpleJson`.
2. Raw price typos in `Bà Điểm` flattened the bar chart, so we set `Listing Count` as the startup metric.
3. Multi-series bars sorted `Low to High` looked confusing without showing the ward's overall average, so we added the **`Overall (Rank)`** line.

All steps are tracked in Git on our public repository (`github.com/Nohacc/dsa-interactive-chart`).

`[Switch to Slide 10: Limitations & Thank You]`

Finally, four honest limits we would improve next:
1. Add a **Median** metric or outlier filter so mistyped prices do not pull averages up.
2. Debounce rapid dragging on very wide scatter zooms so older laptops stay smooth.
3. Upgrade `BinarySearchTree` to an **AVL Tree** for guaranteed $O(\log w)$ worst-case speed.
4. Use a **KD-Tree** for 2D filtering if the dataset grows to millions of rows.

Thank you, Mr. Tung and everyone, for listening. We are ready for your questions!

---

# QUICK VIVA Q&A (DO NOT READ IN VIDEO)

1. **Why not use Java's `HashMap` or `Stack`?**  
   → To build the pointers, separate chaining (0.75 load factor), BST, and MergeSort ourselves for DSA.
2. **Why `MergeSort` instead of `QuickSort`?**  
   → Areas repeat a lot (50, 80, 100 m²). MergeSort always stays $O(n \log n)$ and is stable.
3. **Why `& 0x7fffffff` in `CustomHashTable`?**  
   → `hashCode()` can be negative; `& 0x7fffffff` removes the sign bit for a valid array index.
4. **Why is one bar sometimes taller than the next ward in Low-to-High mode?**  
   → MergeSort sorts by the ward's **Overall** metric (the dark line), while colored bars show each type separately.
5. **How do you add a new metric?**  
   → Add one case in `ChartMetricFactory.java` and one `<option>` in `index.html` — no changes to `MergeSort`.
