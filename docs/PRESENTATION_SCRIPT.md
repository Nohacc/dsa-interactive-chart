# KỊCH BẢN THUYẾT TRÌNH VIDEO 30 PHÚT
## ĐỒ ÁN MÔN DATA STRUCTURES AND ALGORITHMS (IT013IU) — INTERACTIVE CHART

- **Thời lượng mục tiêu:** 30 phút (tốc độ đọc tự nhiên ~130 từ/phút, đã tính thời gian chuyển slide, mở code và thao tác Live Demo).
- **Nhóm thực hiện:** 3 thành viên (chia đều mỗi người 10 phút).
- **Quy ước trong kịch bản:** Nội dung trong ngoặc vuông `[...]` là chỉ dẫn thao tác màn hình, chuyển slide hoặc mở file code — **không đọc thành tiếng**.

### Bảng phân bổ thời gian tổng quan

| Thành viên | Khung giờ | Thời lượng | Phần phụ trách chính |
| :--- | :---: | :---: | :--- |
| **Thành viên 1** (`[TÊN TV1]`) | `00:00 – 10:00` | 10 phút | Mở đầu, Bài toán & Dataset TP.HCM, Chart Rules, Kiến trúc hệ thống, UML Class Diagrams & 3 Design Patterns |
| **Thành viên 2** (`[TÊN TV2]`) | `10:00 – 20:00` | 10 phút | Làm sạch dữ liệu CSV, Giải thích code 5 cấu trúc dữ liệu Java (`Stack`, `Queue`, `DoublyLinkedList`, `HashTable`, `BST`) & 2 thuật toán (`MergeSort`, `Binary Search`) |
| **Thành viên 3** (`[TÊN TV3]`) | `20:00 – 30:00` | 10 phút | Live Demo toàn bộ ứng dụng, Phân tích độ phức tạp Big-O & Benchmark, Lỗi thực tế & Git History, Hạn chế & Kết luận |

---

# PHẦN 1 — THÀNH VIÊN 1 (`00:00 – 10:00` | 10 phút)

## 1.1. Mở đầu & Giới thiệu bài toán (`00:00 – 02:30`)

`[Hiển thị Slide 1: Trang bìa — Tên môn học IT013IU, Tên đề tài "Interactive Chart — HCMC Real Estate Analytics", danh sách 3 thành viên và MSSV]`

**Thành viên 1:**
Xin chào thầy Trần Thanh Tùng và các bạn. Mình là `[TÊN TV1]`, đại diện cho nhóm gồm ba thành viên là mình, bạn `[TÊN TV2]` và bạn `[TÊN TV3]`. Hôm nay nhóm mình xin trình bày đồ án môn Data Structures and Algorithms với đề tài số 4: **Interactive Chart** — Biểu đồ tương tác phân tích dữ liệu bất động sản Thành phố Hồ Chí Minh.

`[Chuyển Slide 2: Bối cảnh bài toán & Yêu cầu đề bài]`

Trước hết, tại sao nhóm mình lại chọn xây dựng Interactive Chart trên bộ dữ liệu thực tế thay vì chỉ vẽ vài điểm dữ liệu giả lập nhỏ lẻ? Như thầy và các bạn đã biết, từ tháng 7 năm 2025 theo Nghị quyết 1685 của Ủy ban Thường vụ Quốc hội, TP.HCM đã thực hiện sáp nhập đơn vị hành chính cấp xã xuống còn 168 phường, xã và đặc khu mới. Nhóm mình thu thập được bộ dữ liệu thực tế hơn **51.300 tin đăng bất động sản** trên toàn địa bàn TP.HCM, bao gồm 7 loại hình như Nhà riêng, Căn hộ chung cư, Đất, Kho nhà xưởng, Nhà trọ, Khách sạn và Văn phòng.

Với gần 50.000 dòng dữ liệu như vậy, nếu chỉ xuất một biểu đồ ảnh tĩnh bình thường thì người xem gần như không thể nhìn thấy gì cả — chữ ở trục ngang sẽ chồng chéo lên nhau, còn các điểm dữ liệu thì dính chặt thành một khối. Do đó, người dùng cần một **Interactive Chart** cho phép phóng to, thu nhỏ — tức là **Zoom in / Zoom out**, kéo thả xem vùng khác (**Pan**), bật tắt so sánh nhiều nhóm dữ liệu cùng lúc (**Multiple Series**), tìm kiếm nhanh theo tên phường mới, và xếp hạng tức thì theo giá hoặc diện tích.

Và để mọi thao tác tương tác đó phản hồi gần như ngay lập tức trên gần 50.000 dòng dữ liệu mà không bị giật lag, cốt lõi đằng sau chính là việc chọn đúng **Data Structures** và **Algorithms** — đây cũng chính là mục tiêu lớn nhất mà môn DSA hướng tới.

`[Chuyển Slide 3: Mục tiêu & Tóm tắt các yêu cầu đã hoàn thành theo Syllabus]`

Đối chiếu với yêu cầu trên slide tuần 00 của môn học, nhóm mình đã hoàn thành đầy đủ toàn bộ các hạng mục bắt buộc và hướng tới các tiêu chí điểm thưởng:
- Thứ nhất, cài đặt đầy đủ chức năng cốt lõi: **Zoom in/out**, **Pan**, và **Multiple Series** trên giao diện đồ họa (**GUI**).
- Thứ hai, tự viết 100% từ đầu bằng **Java** toàn bộ 5 cấu trúc dữ liệu (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`) và 2 thuật toán trọng tâm (`MergeSort` và `Binary Search`), không dùng thư viện biểu đồ ngoài.
- Thứ ba, áp dụng 3 **Design Patterns** thực tế gồm **Factory**, **Command** và **Observer**, quản lý lịch sử mã nguồn bằng **Git**, và kết hợp giao diện **HTML5 Canvas + Vanilla JavaScript** cho trải nghiệm mượt mà.

---

## 1.2. Quy tắc biểu đồ (Chart Rules) & Kiến trúc hệ thống (`02:30 – 05:30`)

`[Chuyển Slide 4: Chart Rules — Quy tắc hoạt động của 2 chế độ biểu đồ]`

Tiếp theo, mình xin trình bày phần **Chart Rules** — tức là các quy tắc vận hành của biểu đồ tương tác mà nhóm đã thiết kế. Ứng dụng của nhóm gồm hai chế độ biểu đồ đồng bộ với nhau:

Chế độ thứ nhất là **Grouped Bar Chart** dùng để so sánh và xếp hạng các phường mới. Trục ngang hiển thị các phường đã được sắp xếp, còn trục dọc hiển thị chỉ số mà người dùng chọn như Giá trung bình trên mét vuông, Giá trung bình theo tỷ đồng, Diện tích trung bình hoặc Số lượng tin đăng. Trong mỗi phường, các cột màu nằm cạnh nhau đại diện cho từng loại hình bất động sản đang được bật — đây chính là tính năng **Multiple Series**. Nhóm đặt ra một quy tắc an toàn là hệ thống luôn giữ tối thiểu 1 series đang bật để biểu đồ không bao giờ rơi vào trạng thái trống do bấm nhầm. Khi người dùng cuộn chuột hoặc bấm nút cộng trừ để Zoom in/out ở chế độ Bar Chart, cửa sổ hiển thị sẽ co giãn linh hoạt từ **4 phường** để soi chi tiết cho đến **35 phường** để nhìn tổng quan; còn khi giữ chuột kéo ngang, người dùng có thể lướt mượt qua toàn bộ 167 phường.

Chế độ thứ hai là **Scatter Plot** thể hiện tương quan giữa **Diện tích** ở trục X và **Giá bán tính bằng tỷ đồng** ở trục Y. Mặc định khi mở lên, khung nhìn — hay gọi là `Viewport` — sẽ đặt ở vùng `[0, 300] m²` và `[0, 30] tỷ VNĐ`, là vùng tập trung đa số nhà ở đô thị. Khi người dùng cuộn con lăn chuột để Zoom, tâm phóng to sẽ bám đúng vào vị trí con trỏ chuột theo tỉ lệ tương đối, đồng thời hệ thống khóa biên không âm (`xMin >= 0`, `yMin >= 0`) vì diện tích và giá nhà không thể âm. Một quy tắc quan trọng nữa là khi nhìn ở góc rất rộng chứa hàng chục nghìn điểm, backend sẽ lấy mẫu đều tối đa 450 điểm mỗi series để khung hình giữ được 60 FPS; nhưng ngay khi bạn phóng to vào một khu vực cụ thể, các điểm tin đăng thực tế sẽ hiện ra đầy đủ và chi tiết hơn.

Ngoài ra, cả hai chế độ đều dùng quy tắc chia bước trục thích nghi **1–2–5** trong hàm `niceStep()` của `CanvasRenderer`, giúp các vạch lưới và nhãn số tự động làm tròn đẹp dù bạn đang phóng to ở mức 10 mét vuông hay thu nhỏ ra 10.000 mét vuông.

`[Chuyển Slide 5: Kiến trúc hệ thống Hybrid — Java Backend + HTML5 Canvas Frontend]`

Về mặt kiến trúc phần mềm, nhóm mình lựa chọn mô hình **Client–Server nhẹ chạy hoàn toàn nội bộ (Zero Dependencies)**.
- Ở phía **Backend**, toàn bộ phần xử lý dữ liệu, cấu trúc dữ liệu, thuật toán và Design Patterns đều viết bằng **Java thuần**. Thay vì kéo thêm Spring Boot hay Maven nặng nề, nhóm dùng trực tiếp `com.sun.net.httpserver.HttpServer` có sẵn trong JDK để mở một server nhỏ ở cổng `8080`, kèm lớp `SimpleJson` tự viết chỉ khoảng 100 dòng. Nhờ vậy, bất kỳ máy nào cài sẵn Java JDK là biên dịch và chạy được ngay trong 1 câu lệnh, không cần tải bất kỳ thư viện ngoài nào.
- Ở phía **Frontend**, giao diện nằm trong thư mục `web/` gồm `index.html`, `style.css`, `canvasRenderer.js` và `app.js`, viết hoàn toàn bằng **JavaScript thuần và HTML5 Canvas 2D API**, không dùng Chart.js hay D3.js. Khi người dùng tương tác Zoom, Pan, Lọc hay Undo/Redo, JavaScript gửi request JSON sang Java backend; Java thực thi các thuật toán DSA rồi trả kết quả JSON về cho Canvas vẽ lại.

---

## 1.3. Thiết kế OOP, UML Class Diagrams & 3 Design Patterns (`05:30 – 10:00`)

`[Chuyển Slide 6: Sơ đồ UML Class Diagram tổng thể của dự án]`

Để quản lý code rõ ràng và dễ bảo trì cho nhóm 3 người, nhóm chia mã nguồn Java thành 5 package riêng biệt: `dsa`, `algorithm`, `pattern`, `model`, và `server`.
Nhìn vào sơ đồ Class Diagram tổng thể ở đây, lớp `Main` chỉ có nhiệm vụ khởi chạy `ChartHttpServer`. `ChartHttpServer` giữ một đối tượng trung tâm là `ChartModel` — đây là bộ não lưu mảng `Listing[] sortedByArea`, cây tìm kiếm `BinarySearchTree<WardStat> wardTree`, danh sách `DoublyLinkedList<String> activeSeries`, trạng thái khung nhìn `Viewport`, bộ quản lý lịch sử `CommandManager`, và danh sách các `ChartObserver`. Thiết kế này tách biệt hoàn toàn lớp giao tiếp HTTP khỏi lớp nghiệp vụ dữ liệu.

`[Chuyển Slide 7: Sơ đồ UML của 3 Design Patterns — Factory, Command, Observer]`
`[Mở IDE/Editor lần lượt 3 file: ChartMetricFactory.java, ChartCommands.java, ChartObserver.java]`

Bây giờ mình sẽ mở trực tiếp mã nguồn để trình bày 3 **Design Patterns** mà nhóm áp dụng, và giải thích rõ tại sao mỗi pattern đều giải quyết một vấn đề cụ thể chứ không phải gắn vào cho có.

`[Mở file src/main/java/com/dsa/chart/pattern/ChartMetricFactory.java]`

**Đầu tiên là Factory Pattern** trong lớp `ChartMetricFactory`. Biểu đồ cột của nhóm hỗ trợ 4 chỉ số đo khác nhau: `pricePerM2`, `avgPrice`, `avgArea`, và `count`. Nếu viết theo kiểu thông thường, cả hàm sắp xếp `MergeSort`, hàm tạo JSON, lẫn giao diện đều phải lặp đi lặp lại rất nhiều khối `if-else` kiểm tra chuỗi `metricKey`. Thay vào đó, nhóm định nghĩa interface `MetricStrategy` gồm bốn hàm: `key()`, `label()`, `unit()`, và `extract(WardStat s)`. Lớp `ChartMetricFactory.create(key)` sẽ đóng vai trò nhà máy trả về đúng đối tượng chiến lược tương ứng. Nhờ vậy, khi đưa vào `DataAlgorithms.mergeSortWards()`, thuật toán MergeSort chỉ cần gọi `metric.extract(arr[i])` mà không cần quan tâm đang sắp xếp theo giá hay diện tích. Sau này muốn thêm chỉ số thứ 5, ta chỉ cần thêm đúng 1 nhánh trong Factory mà không phải sửa thuật toán sắp xếp.

`[Mở file src/main/java/com/dsa/chart/pattern/ChartCommands.java]`

**Thứ hai là Command Pattern** trong `ChartCommands.java`, dùng để xây dựng tính năng **Undo / Redo** nhiều bước. Mọi thao tác làm thay đổi trạng thái biểu đồ của người dùng đều được đóng gói thành một đối tượng cài đặt interface `ChartCommand` có hai phương thức `execute()` và `undo()`. Cụ thể nhóm có 3 lệnh:
- `ToggleSeriesCommand` để bật hoặc tắt một loại hình bất động sản.
- `SetFilterCommand` lưu lại cặp giá trị cũ và mới của metric, tên phường đang lọc và chiều sắp xếp.
- `SetViewportCommand` lưu lại bản sao `Viewport` trước và sau khi người dùng Zoom hoặc Pan.

Lớp `CommandManager` bên trong sử dụng chính hai ngăn xếp `CustomStack<ChartCommand>` tự cài đặt là `undoStack` và `redoStack`. Khi một lệnh chạy, nó được `push` vào `undoStack` và xóa sạch `redoStack`. Khi bấm Undo, ta `pop` khỏi `undoStack`, gọi `cmd.undo()`, rồi `push` sang `redoStack`. Toàn bộ thao tác Undo/Redo đều diễn ra trong $O(1)$ và code cực kỳ gọn gàng.

`[Mở file src/main/java/com/dsa/chart/pattern/ChartObserver.java]`

**Thứ ba là Observer Pattern** trong `ChartObserver.java`. Nhóm muốn có một bảng nhật ký hoạt động theo thời gian thực để người dùng và giảng viên thấy rõ hệ thống vừa xử lý sự kiện gì khi Zoom, Lọc hay Undo. Thay vì để `ChartModel` tự quản lý giao diện log, `ChartModel` chỉ đóng vai trò **Subject**, giữ một `DoublyLinkedList<ChartObserver>` và gọi `notifyObservers(event, detail)` mỗi khi dữ liệu thay đổi. Lớp `AuditLogObserver` cài đặt `ChartObserver` sẽ lắng nghe thông báo đó và ghi lại dấu thời gian vào một hàng đợi giới hạn 15 phần tử dùng `CustomQueue<String>`. Khi hàng đợi đầy 15 dòng, nó tự `dequeue()` dòng cũ nhất trước khi `enqueue()` dòng mới nhất.

Đó là toàn bộ phần kiến trúc tổng thể và thiết kế hướng đối tượng của nhóm. Tiếp theo, mình xin nhường phần trình bày lại cho bạn `[TÊN TV2]` để đi sâu vào quá trình làm sạch dữ liệu và phân tích chi tiết các cấu trúc dữ liệu, thuật toán Java mà nhóm đã tự cài đặt.

---

# PHẦN 2 — THÀNH VIÊN 2 (`10:00 – 20:00` | 10 phút)

## 2.1. Kiểm tra & Làm sạch dữ liệu CSV (`10:00 – 12:00`)

`[Chuyển Slide 8: Quy trình kiểm tra & làm sạch dữ liệu BĐS TP.HCM]`

**Thành viên 2:**
Cảm ơn phần trình bày của `[TÊN TV1]`. Xin chào thầy và các bạn, mình là `[TÊN TV2]`. Phần của mình sẽ tập trung vào hai nội dung chính: cách nhóm xử lý sạch bộ dữ liệu TP.HCM trước khi nạp vào ứng dụng, và chi tiết mã nguồn của 5 cấu trúc dữ liệu cùng 2 thuật toán cốt lõi trong Java.

Trước khi bắt tay vào vẽ biểu đồ, nhóm mình tiến hành kiểm tra đối chiếu giữa file dữ liệu gốc `data_public.csv` và file đã gắn nhãn phường mới `data_public_new_ward.csv` gồm **51.304 dòng**. Kết quả kiểm tra phát hiện ra 3 lỗi dữ liệu rất đáng chú ý mà nếu bỏ qua sẽ làm sai lệch hoàn toàn biểu đồ:

- **Lỗi thứ nhất là lệch bảng mã Unicode NFC và NFD:** Có tới **411 dòng** thuộc **13 phường** — ví dụ như `An Hội Tây`, `Bảy Hiền`, `Gò Vấp`, `Tân Bình`, `Tân Mỹ`, `Xóm Chiếu` — nhìn bằng mắt thường giống hệt nhau nhưng thực chất tồn tại dưới hai dạng ký tự khác nhau là dấu dựng sẵn và dấu tổ hợp. Điều này làm số phường duy nhất bị phình từ 166 lên 179 và sẽ tách một phường thành hai cột riêng trên biểu đồ. Nhóm đã chuẩn hóa toàn bộ về chuẩn **NFC**.
- **Lỗi thứ hai là map nhầm phường ở 192 dòng:** Nhiều địa chỉ có tên đường ghi kèm phường khác ở đầu chuỗi, ví dụ `Đường 79, Phường Phước Long B, Phường Long Trường, Quận 9`. Cách map cũ bắt nhầm phường xuất hiện đầu tiên thay vì phường hành chính nằm sát Quận là `Phường Long Trường`. Nhóm đã viết script lấy đúng phân đoạn phường đứng cuối cùng sát Quận để chuẩn hóa lại.
- **Lỗi thứ ba là 823 dòng có ghi rõ phường cũ nhưng bị bỏ trống cột phường mới:** Đây chủ yếu là các phường cũ đã sáp nhập từ đợt năm 2021 và 2024 như `Phường 12 Quận 4` (333 dòng), `Phường Bình Khánh TP. Thủ Đức` (65 dòng), hay `Phường 13 Gò Vấp` (50 dòng). Nhóm đã đối chiếu theo chuỗi sáp nhập của Nghị quyết 1278 và Nghị quyết 1685 để điền đủ 100% các phường này.

Sau khi lọc bỏ các dòng không có phường hoặc có giá/diện tích không hợp lệ, nhóm xuất ra file gọn `data/hcmc_listings.csv` gồm **49.658 tin đăng sạch** thuộc **167 phường/xã mới** với dung lượng chỉ khoảng 3 MB, giúp Java đọc và lập chỉ mục cực nhanh chỉ trong vài chục mili-giây.

---

## 2.2. Giải thích Code 4 Cấu trúc dữ liệu: Stack, Queue, DoublyLinkedList & HashTable (`12:00 – 15:00`)

`[Mở thư mục src/main/java/com/dsa/chart/dsa/ trong IDE]`

Bây giờ mình sẽ mở trực tiếp mã nguồn trong package `com.dsa.chart.dsa` để giải thích từng cấu trúc dữ liệu mà nhóm tự cài đặt từ đầu.

`[Mở file CustomStack.java và CustomQueue.java]`

Đầu tiên là hai cấu trúc tuyến tính cơ bản từ tuần 4 là **`CustomStack<T>`** và **`CustomQueue<T>`**.
- Với `CustomStack<T>`, nhóm cài đặt bằng danh sách liên kết đơn với con trỏ `top` và biến `size`. Khi gọi `push(item)`, ta tạo một `Node` mới trỏ `next` về `top` cũ rồi cập nhật `top`. Khi gọi `pop()`, ta lấy dữ liệu ở `top` và dời `top = top.next`. Nhờ dùng danh sách liên kết, cả `push`, `pop` và `peek` đều đạt chuẩn $O(1)$ tuyệt đối và không lo tràn mảng khi người dùng thao tác Undo/Redo liên tục.
- Tương tự, `CustomQueue<T>` duy trì hai con trỏ `head` và `tail`. Hàm `enqueue(item)` nối node mới vào sau `tail`, còn `dequeue()` tách node ở `head` ra — cả hai đều chạy trong $O(1)$. Cấu trúc này phục vụ trực tiếp cho `AuditLogObserver` để lưu 15 sự kiện gần nhất theo đúng cơ chế vào trước ra trước (FIFO).

`[Mở file DoublyLinkedList.java]`

Tiếp theo là **`DoublyLinkedList<T>`** thuộc kiến thức tuần 5. Mỗi `Node` có hai liên kết `prev` và `next`, lớp cũng cài đặt `Iterable<T>` để có thể duyệt sạch sẽ bằng vòng lặp `for-each`. Một điểm tối ưu nhỏ nhóm viết trong hàm `nodeAt(index)` là nếu `index < size / 2` thì duyệt từ `head`, ngược lại thì duyệt ngược từ `tail`, giúp giảm một nửa số bước nhảy trung bình. Trong dự án, `DoublyLinkedList` được dùng để quản lý danh sách `activeSeries` (các loại hình BĐS đang bật) và danh sách `observers` trong `ChartModel`.

`[Mở file CustomHashTable.java, cuộn tới các hàm indexFor(), put(), get(), và resize()]`

Cấu trúc thứ tư — và cũng là cấu trúc chịu tải lớn nhất khi tổng hợp biểu đồ cột — là **`CustomHashTable<K, V>`** thuộc kiến thức tuần 10.
Nhóm cài đặt bảng băm theo phương pháp **Separate Chaining** (nối kết chuỗi): bên trong có một mảng `Entry<K, V>[] buckets`, mỗi phần tử trong mảng là đầu của một danh sách liên kết chứa các cặp khóa–giá trị có cùng chỉ số băm.
- Hàm `indexFor(key, capacity)` tính chỉ số bucket bằng công thức `(key.hashCode() & 0x7fffffff) % capacity`. Phép toán bit `& 0x7fffffff` rất quan trọng vì `hashCode()` trong Java có thể trả về số âm; dùng mặt nạ bit này sẽ đảm bảo chỉ số luôn không âm trước khi chia lấy dư.
- Trong hàm `put(key, value)`, trước khi chèn ta kiểm tra hệ số tải **Load Factor**: nếu `(size + 1.0) / buckets.length > 0.75`, bảng băm sẽ tự gọi `resize()` để nhân đôi kích thước mảng bucket và băm lại (rehash) toàn bộ phần tử, giữ cho độ dài chuỗi va chạm luôn rất ngắn.
- Trong `ChartModel.queryBarData()`, khi cần gom nhóm gần 50.000 tin đăng theo 167 phường mới và từng loại hình BĐS, ta chỉ cần duyệt một lượt qua mảng tin đăng, mỗi tin gọi `overall.get(item.ward)` để cộng dồn `count`, `sumPrice`, `sumArea`, `sumPricePerM2` trong thời gian trung bình $O(1)$. Nếu không có Hash Table mà đi dò tìm tuyến tính tên phường trong mảng, mỗi lần đổi bộ lọc sẽ tốn tới hơn 8 triệu phép so sánh chuỗi.

---

## 2.3. Giải thích Code Binary Search Tree (`15:00 – 17:30`)

`[Mở file BinarySearchTree.java, chỉ vào insertRec(), search() và inOrderFilter()]`

Cấu trúc dữ liệu thứ năm là **`BinarySearchTree<V>`** thuộc kiến thức tuần 8, được dùng để đánh chỉ mục toàn bộ 167 phường/xã mới của TP.HCM cho tính năng tìm kiếm và gợi ý phường trực tiếp trên thanh sidebar.

Mỗi `Node` trong cây lưu khóa `key` là tên phường, giá trị `value` là đối tượng `WardStat`, cùng hai nhánh con `left` và `right`.
- Khi khởi động ứng dụng, sau khi `CustomHashTable` tổng hợp xong 167 phường, `ChartModel` duyệt qua các khóa và chèn vào `wardTree` bằng `insert(key, value)`. Hàm đệ quy `insertRec` so sánh tên phường không phân biệt hoa thường bằng `compareToIgnoreCase`: nhỏ hơn thì rẽ trái, lớn hơn thì rẽ phải, bằng nhau thì cập nhật giá trị.
- Hàm `search(key)` dùng vòng lặp đi từ `root` xuống lá để tìm chính xác một phường trong độ phức tạp trung bình $O(\log w)$.
- Đặc biệt, để làm chức năng gợi ý (autocomplete) khi người dùng gõ vài ký tự như `"Sài"` hay `"Thảo"`, nhóm viết hàm `searchContains(query, limit)` sử dụng phép duyệt trung thứ tự **In-order Traversal** (`left -> root -> right`). Ưu điểm rất hay của duyệt In-order trên BST là danh sách các phường khớp từ khóa trả về cho người dùng **tự động được sắp xếp theo đúng thứ tự bảng chữ cái A–Z** mà không cần tốn thêm bước sắp xếp nào nữa.

---

## 2.4. Giải thích Code Thuật toán MergeSort & Binary Search (`17:30 – 20:00`)

`[Mở file src/main/java/com/dsa/chart/algorithm/DataAlgorithms.java]`

Cuối cùng trong phần của mình là hai thuật toán nền tảng nằm trong lớp `DataAlgorithms.java`: **MergeSort** và **Binary Search**.

`[Cuộn tới hàm mergeSortByArea() và mergeSortWards()]`

Trước hết là thuật toán sắp xếp nâng cao **MergeSort** theo kỹ thuật chia để trị (Divide and Conquer). Nhóm cài đặt hai phiên bản:
1. `mergeSortByArea(Listing[] arr, int left, int right)`: chạy một lần duy nhất lúc nạp file CSV để sắp xếp toàn bộ **49.658 tin đăng** theo diện tích tăng dần.
2. `mergeSortWards(WardStat[] arr, int left, int right, MetricStrategy metric, boolean desc)`: chạy mỗi khi người dùng đổi chỉ số thống kê hoặc đổi chiều tăng/giảm ở chế độ Grouped Bar Chart để xếp hạng 167 phường.

Cơ chế của MergeSort rất rõ ràng: ta tìm điểm giữa `mid = left + (right - left) / 2` (cách viết này tránh tràn số nguyên so với `(left + right) / 2`), đệ quy sắp xếp nửa trái và nửa phải, rồi trộn hai nửa đã có thứ tự vào mảng tạm `temp` trong thời gian tuyến tính trước khi chép ngược về mảng gốc. Lý do nhóm chọn **MergeSort** thay vì QuickSort hay BubbleSort là vì:
- Với gần 50.000 tin đăng, các thuật toán $O(n^2)$ như BubbleSort hay InsertionSort sẽ mất vài giây, còn MergeSort đảm bảo $O(n \log n)$ ở **mọi trường hợp kể cả trường hợp xấu nhất**.
- Trong dữ liệu bất động sản có rất nhiều tin trùng diện tích (ví dụ hàng nghìn căn đều 50 m² hay 100 m²); MergeSort có tính chất **ổn định (stable)** và không bị suy biến về $O(n^2)$ như QuickSort cơ bản khi gặp nhiều giá trị trùng lặp.

`[Cuộn tới hàm lowerBoundArea() và upperBoundArea()]`

Thuật toán thứ hai là **Binary Search** gồm hai hàm `lowerBoundArea` và `upperBoundArea`, hoạt động trực tiếp trên mảng `sortedByArea` đã được MergeSort sắp sẵn lúc khởi động.
Hãy tưởng tượng người dùng đang xem Scatter Plot và phóng to vào các căn nhà có diện tích từ `40 m²` đến `120 m²`. Thay vì duyệt qua toàn bộ 49.658 dòng từ đầu đến cuối mỗi khi con lăn chuột nhúc nhích, `ChartModel.queryScatterData()` gọi:
- `lo = lowerBoundArea(sortedByArea, xMin)` để tìm đúng chỉ số đầu tiên có `area >= 40`.
- `hi = upperBoundArea(sortedByArea, xMax)` để tìm đúng chỉ số đầu tiên có `area > 120`.

Mỗi hàm Binary Search chia đôi không gian tìm kiếm ở mỗi bước, nên với 49.658 phần tử chỉ cần tối đa khoảng **16 phép so sánh** là tìm ra ngay lát cắt `[lo, hi)`. Sau đó vòng lặp chỉ cần duyệt đúng trong khoảng `[lo, hi)` này để kiểm tra giá tiền và loại hình BĐS. Nhờ đó, thao tác Zoom và Pan trên Scatter Plot phản hồi chỉ trong vài mili-giây.

Vừa rồi là toàn bộ phần cài đặt dữ liệu và thuật toán phía Backend Java. Sau đây, mình xin mời bạn `[TÊN TV3]` tiến hành **Live Demo** trực tiếp trên ứng dụng, đồng thời phân tích độ phức tạp Big-O và tổng kết dự án.

---

# PHẦN 3 — THÀNH VIÊN 3 (`20:00 – 30:00` | 10 phút)

## 3.1. Live Demo ứng dụng Interactive Chart (`20:00 – 25:30`)

`[Chuyển sang cửa sổ Terminal tại thư mục dsa-interactive-chart]`

**Thành viên 3:**
Cảm ơn `[TÊN TV2]`. Xin chào thầy và các bạn, mình là `[TÊN TV3]`. Bây giờ mình sẽ chạy trực tiếp ứng dụng từ dòng lệnh để minh họa toàn bộ các tính năng tương tác và xem các cấu trúc dữ liệu Java vừa trình bày hoạt động thực tế ra sao.

`[Gõ lệnh ./run.sh trong Terminal và nhấn Enter; chỉ vào dòng log "Loaded 49658 listings across 167 wards (MergeSort: ~8 ms)"]`

Như thầy và các bạn thấy trên màn hình Terminal, chỉ cần một lệnh `./run.sh`, hệ thống tự biên dịch toàn bộ file Java bằng `javac` và khởi chạy server mà không cần bất kỳ thư viện ngoài nào. Ngay dòng đầu tiên in ra: hệ thống đã nạp xong **49.658 tin đăng** thuộc **167 phường mới** và chạy xong thuật toán **MergeSort** sắp xếp gần 50.000 đối tượng theo diện tích chỉ trong khoảng **8 đến 9 mili-giây**.

`[Mở trình duyệt Chrome/Safari tại địa chỉ http://localhost:8080 ở chế độ toàn màn hình]`

Đây là giao diện chính của ứng dụng **HCMC Real Estate — Interactive Chart**. Nhóm thiết kế giao diện phẳng, nền trắng kiểu công cụ phân tích dữ liệu (giống Matplotlib / Google Charts) với khung trục có vạch chia rõ ràng để dễ đọc khi thuyết trình. Trên thanh công cụ trên cùng có nút chuyển 2 chế độ **Bar Chart** và **Scatter Plot**, cụm nút **Zoom In (+) / Zoom Out (−) / Reset**, nút **Undo / Redo**, **Data Table / Log** và **Export PNG**. Bên trái là danh sách checkbox **Multiple Series**, chọn chỉ số xếp hạng, ô tìm phường dùng **Binary Search Tree**, và khung **Java DSA Benchmark** hiển thị thời gian chạy thực tế của thuật toán Java sau mỗi thao tác.

**Đầu tiên, mình demo chế độ Bar Chart (So sánh các phường mới):**
`[Chỉ chuột vào biểu đồ cột đang hiện 3 series: Nhà riêng (xanh lam), Căn hộ chung cư (cam), Đất (xanh lá)]`
Mặc định khi vừa mở, biểu đồ đang xếp hạng theo **Listing Count** (Số lượng tin đăng) với 3 loại hình lớn nhất là **Nhà riêng** màu xanh lam, **Căn hộ chung cư** màu cam và **Đất** màu xanh lá. Các bạn thấy chiều cao các cột rất cân đối từ `Long Trường`, `Tân Hưng`, `Tăng Nhơn Phú` cho đến `Hiệp Bình`.
`[Rê chuột qua 2–3 cột phường đầu tiên để hiện số trên đầu cột và hộp Tooltip chi tiết]`
Khi mình rê chuột vào bất kỳ phường nào, cột đó nổi sáng lên, hiện giá trị trực tiếp trên đầu cột và hộp Tooltip hiện ngay tổng số tin đăng cùng con số chi tiết của từng loại hình đang bật.

`[Click chọn thêm "Kho, nhà xưởng" và tắt "Đất" ở mục Property types bên trái]`
Bây giờ mình thử bật thêm series **Kho, nhà xưởng** và tắt **Đất** — lập tức các nhóm cột và bảng chú thích (legend) ở góc trên bên phải biểu đồ tự cập nhật theo đúng 3 series mới. Nếu mình thử tắt đến series cuối cùng, hệ thống sẽ giữ lại 1 series để tránh biểu đồ rơi vào trạng thái trống.

`[Đổi dropdown Ranking metric từ "Listing Count (tin)" sang "Avg Price / m² (Triệu/m²)", rồi đổi nút "Order: High to low" sang "Low to high" và chuyển lại "Listing Count"]`
Tiếp theo, mình đổi chỉ số từ `Listing Count` sang **`Avg Price / m²`** — lúc này `ChartMetricFactory` trả về chiến lược `pricePerM2` và `MergeSort` xếp hạng lại toàn bộ 166 phường chỉ trong khoảng **10 đến 13 mili-giây**. Tiện đây các bạn cũng thấy ngay một điểm thực tế rất thú vị của dữ liệu cào thô: ở `Bà Điểm` có vài tin đăng bị người bán gõ thừa số 0 ở giá khiến cột bị kéo vọt lên. Đó cũng là lý do nhóm chọn `Listing Count` làm chỉ số mặc định lúc mở app để biểu đồ dễ nhìn ngay từ đầu, còn phần dữ liệu giá thô vẫn giữ nguyên trung thực để phân tích trong mục Hạn chế. Bây giờ mình chuyển lại `Listing Count` và thử đổi chiều `High to low` sang `Low to high`.

`[Cuộn con lăn chuột lên/xuống trên biểu đồ cột để Zoom In còn ~6 phường, rồi Zoom Out ra ~25 phường; sau đó giữ chuột kéo ngang sang trái/phải để Pan]`
Bây giờ mình thao tác **Zoom In / Zoom Out** bằng con lăn chuột: số lượng phường hiển thị co lại còn 6 phường để đọc rõ từng cột, hoặc mở rộng ra 25–30 phường để nhìn phân bố rộng hơn. Giữ chuột trái và kéo ngang, mình có thể **Pan** mượt mà lướt qua toàn bộ danh sách 167 phường; nhãn phía dưới trục ngang cập nhật liên tục thứ tự các phường đang xem.

**Thứ hai, mình chuyển sang chế độ Scatter Plot (Diện tích vs. Giá bán):**
`[Bấm nút "Scatter Plot" trên thanh điều hướng giữa phía trên]`
Ở chế độ này, mỗi chấm màu là một tin đăng bất động sản: trục ngang là diện tích tính bằng mét vuông, trục dọc là giá bán tính bằng tỷ đồng. Nhìn qua thôi là thấy ngay đặc trưng thị trường TP.HCM: các chấm màu cam của **Căn hộ chung cư** tụ dày ở khoảng `55–85 m²`, giá `2.5–6 tỷ`; chấm xanh lam **Nhà riêng** dốc cao theo diện tích; còn chấm xanh lá của **Đất** trải dài sang các lô diện tích lớn hơn.
`[Rê chuột vào một vài điểm dữ liệu để hiện đường gióng Crosshair, vòng sáng bao quanh điểm và hộp Tooltip]`
Khi di chuột trên Canvas, đường gióng **Crosshair** bám theo con trỏ, tự bắt điểm gần nhất trong bán kính 14 pixel với vòng sáng làm nổi bật điểm đó và hiện đầy đủ tên phường, diện tích, giá bán và đơn giá trên mét vuông.

`[Đưa chuột vào vùng khoảng 80 m² và 6 tỷ, cuộn con lăn chuột phóng to sâu vào vùng 40–120 m² x 2–10 tỷ, sau đó giữ chuột kéo Pan qua phải]`
Bây giờ mình đặt con trỏ chuột ở vùng khoảng `80 m²`, `6 tỷ` rồi cuộn chuột **Zoom In** vào sâu. Các bạn nhìn vào mục **Java DSA runtime** ở góc dưới bên trái: từ gần 50.000 dòng ban đầu, thuật toán **Binary Search** (`lowerBoundArea` / `upperBoundArea`) đã cắt lát nhanh xuống đúng vùng diện tích đang nhìn và thời gian truy vấn chỉ còn khoảng **2 đến 3 mili-giây**.

**Thứ ba, mình demo tìm kiếm phường bằng Binary Search Tree, Undo/Redo, Bảng dữ liệu và Export PNG:**
`[Gõ "Sài" vào ô "Search 167 wards..." -> hiện gợi ý "Sài Gòn" -> click chọn "Sài Gòn"]`
Mình gõ chữ `"Sài"` vào ô tìm kiếm phường — Java duyệt In-order trên `BinarySearchTree` và trả ngay gợi ý `Sài Gòn` kèm số tin đăng. Khi chọn `Sài Gòn`, toàn bộ Scatter Plot lọc tức thì chỉ còn các tin đăng tại Phường Sài Gòn.
`[Bấm nút "All" bên cạnh ô tìm kiếm để bỏ lọc phường]`

`[Bấm nút "Undo" 2–3 lần liên tiếp trên thanh trên cùng, sau đó bấm nút "Redo" 1–2 lần]`
Tiếp theo mình bấm nút **Undo**: trạng thái bộ lọc phường và góc nhìn Zoom trước đó được khôi phục chính xác nhờ `CommandManager` và `undoStack`. Bấm **Redo**, hệ thống lấy lại lệnh từ `redoStack` và áp dụng lại ngay.

`[Bấm nút "Table & Log" trên thanh trên cùng -> xem tab "Ranked Ward Table", sau đó chuyển sang tab "Observer Event Log"]`
Ở khung dữ liệu phía dưới, tab đầu tiên hiển thị Top 30 phường đã xếp hạng bằng **MergeSort** với đầy đủ cột số liệu căn phải gọn gàng. Chuyển sang tab thứ hai là **Observer Event Log** — dữ liệu lấy trực tiếp từ hàng đợi `CustomQueue` trong `AuditLogObserver`, ghi lại đầy đủ lịch sử từng thao tác `SERIES`, `FILTER`, `VIEWPORT`, `UNDO`, `REDO` kèm giờ phút giây thực tế.

`[Bấm nút "Export PNG" màu xanh dương ở góc trên bên phải để tải ảnh biểu đồ về máy]`
Cuối cùng, bấm **Export PNG** sẽ xuất ngay khung hình Canvas hiện tại ra file ảnh `.png` sắc nét.

---

## 3.2. Phân tích Độ phức tạp Big-O & Đánh giá hiệu năng (`25:30 – 28:00`)

`[Chuyển Slide 9: Bảng tổng hợp Time & Space Complexity (Big-O) và kết quả Benchmark thực tế]`

Sau phần demo, mình xin tóm tắt nhanh độ phức tạp tính toán của toàn bộ hệ thống với $n = 49.658$ tin đăng, $w = 167$ phường và $k$ là số tin đăng nằm trong khung Zoom hiện tại:

- Lúc khởi động, nạp CSV, lập bảng băm, dựng BST và chạy **MergeSort** sắp xếp mảng theo diện tích có độ phức tạp thời gian là $O(n \log n)$ và bộ nhớ $O(n + w)$. Thực tế đo trên máy mất **8.1 mili-giây** cho bước MergeSort.
- Ở chế độ **Grouped Bar Chart**, mỗi truy vấn duyệt qua mảng dữ liệu cộng dồn vào `CustomHashTable` tốn $O(n)$ trung bình, rồi dùng `MergeSort` xếp hạng 167 phường tốn $O(w \log w)$. Tổng độ phức tạp là $O(n + w \log w)$ và thời gian chạy thực tế chỉ khoảng **10.6 mili-giây**.
- Ở chế độ **Scatter Plot**, nhờ dùng **Binary Search** tìm biên `[lo, hi)`, độ phức tạp truy vấn giảm xuống còn $O(\log n + k)$. Với 49.658 dòng, tìm 2 đầu mút chỉ tốn tối đa 32 phép so sánh; thực tế đo được chỉ **2.58 mili-giây**.
- Các thao tác quản trị trạng thái gồm **Undo/Redo** trên `CustomStack` và ghi log trên `CustomQueue` đều đạt $O(1)$ tuyệt đối.

`[Chuyển Slide 10: Một lỗi thực tế thú vị đã phát hiện & khắc phục trong quá trình kiểm thử]`

Một kinh nghiệm kiểm thử thực tế rất hay mà nhóm muốn chia sẻ thêm: khi chạy bộ test tự động trên macOS cài đặt vùng ngôn ngữ tiếng Việt (`vi_VN`), hàm `String.format("%.2f", ...)` mặc định của Java đã xuất dấu phẩy thập phân kiểu `8,30` thay vì dấu chấm `8.30`, làm JSON bị lỗi cú pháp khi trình duyệt đọc. Nhóm đã nhanh chóng phát hiện qua script test API, ép chuẩn `Locale.US` cho toàn bộ định dạng số JSON và bổ sung thêm giải mã ký tự Unicode `\uXXXX` trong lớp `SimpleJson` để ứng dụng chạy ổn định trên mọi hệ điều hành Windows lẫn macOS.

---

## 3.3. Minh chứng Git History, Hạn chế, Hướng phát triển & Kết luận (`28:00 – 30:00`)

`[Chuyển Slide 11: Lịch sử Git Commits & Quy trình làm việc nhóm]`
`[Hoặc mở nhanh cửa sổ GitHub / Terminal gõ git log --oneline]`

Về yêu cầu bắt buộc sử dụng **Git**, nhóm tổ chức lịch sử commit rõ ràng theo từng giai đoạn phát triển: từ commit khởi tạo các cấu trúc dữ liệu lõi (`feat(dsa)`), đến backend và dữ liệu đã làm sạch (`feat(backend)`), giao diện Canvas (`feat(ui)`), commit sửa lỗi định dạng JSON (`fix(server)`), rồi đến tài liệu báo cáo và kịch bản (`docs`). Mỗi thành viên làm việc trên phần module phụ trách nên rất dễ đối chiếu và ghép mã nguồn.

`[Chuyển Slide 12: Hạn chế & Hướng phát triển trong tương lai]`

Nhìn nhận thẳng thắn các điểm nhóm thấy còn cấn khi chạy thử, hệ thống hiện có 4 hướng có thể cải tiến thêm trong tương lai:
1. **Xử lý giá trị ngoại lai (Outliers):** Như lúc demo chỉ số `Avg Price / m²` có thấy ở `Bà Điểm`, vài tin đăng bị nhập sai đơn vị kéo lệch giá trung bình cộng. Về sau nhóm có thể bổ sung tính **Trung vị (Median)** hoặc bộ lọc ngoại lai IQR.
2. **Tối ưu kéo thả Scatter ở góc nhìn rất rộng:** Khi zoom ra quá rộng trên `2.000 m²`, mỗi nhịp kéo chuột đều gọi API `/api/chart/scatter` nên trên máy yếu có thể hơi khựng nhẹ; thêm bước debounce và preview tạm trên Canvas sẽ mượt hơn nữa.
3. **Cân bằng cây tìm kiếm & Nhãn trên màn hình hẹp:** Nâng cấp `BinarySearchTree` lên **AVL Tree** để đảm bảo $O(\log w)$ ngay cả khi dữ liệu nạp vào đã sắp sẵn; đồng thời tự động ẩn bớt nhãn trục X khi zoom ra 30–35 phường trên màn hình laptop dưới 1000 px.
4. **Lập chỉ mục không gian 2 chiều:** Hiện Binary Search cắt lát trục X (diện tích) rồi mới lọc trục Y (giá). Nếu mở rộng lên vài triệu bản ghi thì nên dùng **KD-Tree** hoặc **QuadTree**.

`[Chuyển Slide 13: Cảm ơn & Hỏi đáp]`

Tóm lại, qua đồ án **Interactive Chart** này, nhóm mình đã vận dụng trọn vẹn các kiến thức cốt lõi của môn Data Structures and Algorithms vào một bài toán thực tế có quy mô gần 50.000 bản ghi — từ việc làm sạch dữ liệu, tự cài đặt 5 cấu trúc dữ liệu và 2 thuật toán bằng Java thuần, áp dụng 3 Design Patterns, cho tới xây dựng giao diện HTML5 Canvas tương tác mượt mà.

Cảm ơn thầy Trần Thanh Tùng và các bạn đã lắng nghe bài trình bày của nhóm. Nhóm rất mong nhận được những góp ý và câu hỏi từ thầy và các bạn!

---

# PHỤ LỤC HỖ TRỢ QUAY VIDEO & VẤN ĐÁP (KHÔNG ĐỌC TRONG VIDEO)

### Mẹo quay video 30 phút mượt và đúng giờ
1. **Canh mốc giờ:** Đặt đồng hồ bấm giờ kế bên: TV1 chốt ở `10:00`, TV2 chốt ở `20:00`, TV3 chốt ở `29:30–30:00`.
2. **Độ phân giải màn hình:** Khi quay phần mở code Java (TV1, TV2) và Demo trình duyệt (TV3), nên phóng chữ IDE lên `16–18pt` và zoom trình duyệt `100%–110%` để giảng viên đọc rõ trên video.
3. **Chuẩn bị trước khi bấm quay:** Chạy thử `./run.sh` trước 1 lần để chắc chắn cổng `8080` không bị chiếm dụng, rồi tắt (`Ctrl+C`) để TV3 gõ `./run.sh` live trong lúc quay.

### 5 câu hỏi vấn đáp giảng viên hay hỏi nhất (Chuẩn bị sẵn câu trả lời)
1. **Tại sao không dùng `java.util.HashMap`, `Stack`, `LinkedList` có sẵn?**  
   → Vì yêu cầu cốt lõi của môn DSA là hiểu và tự cài đặt cấu trúc dữ liệu bên trong (pointer `head`/`tail`/`top`, Separate Chaining + resize theo Load Factor 0.75, đệ quy BST/MergeSort).
2. **Tại sao dùng MergeSort mà không dùng QuickSort cho 49.658 dòng?**  
   → MergeSort đảm bảo $O(n \log n)$ ngay cả worst-case và có tính **stable**, tránh suy biến $O(n^2)$ khi dữ liệu diện tích/giá nhà có rất nhiều giá trị trùng lặp.
3. **Tại sao `CustomHashTable` cần phép `(key.hashCode() & 0x7fffffff) % capacity`?**  
   → Vì `hashCode()` trong Java trả về số `int` có dấu (có thể âm, thậm chí `Integer.MIN_VALUE`); phép `& 0x7fffffff` xóa bit dấu để chỉ số mảng luôn nằm trong `[0, capacity - 1]`.
4. **Binary Search cắt lát Scatter Plot nhanh hơn quét thường bao nhiêu?**  
   → Với $n = 49.658$, tìm `lowerBound` và `upperBound` chỉ tốn tối đa $2 \times 16 = 32$ phép so sánh ($O(\log n)$); khi zoom sâu vào một khoảng diện tích nhỏ, ta bỏ qua >90% dữ liệu không cần đọc.
5. **Nếu người dùng muốn thêm một loại chỉ số mới (VD: Trung vị giá/m²), phải sửa ở đâu?**  
   → Nhờ **Factory Pattern** (`ChartMetricFactory`), chỉ cần thêm 1 case mới trả về `MetricStrategy` trong `ChartMetricFactory.create()` và 1 `<option>` trên HTML — không cần sửa `MergeSort` hay `CanvasRenderer`.
