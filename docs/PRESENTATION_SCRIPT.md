# KỊCH BẢN THUYẾT TRÌNH VIDEO 30 PHÚT
## MÔN DATA STRUCTURES AND ALGORITHMS (IT013IU) — ĐỀ TÀI: INTERACTIVE CHART

- **Thời lượng:** 30 phút (chia đều 3 thành viên, mỗi người 10 phút).
- **Cách đọc:** Câu ngắn, từ đơn giản, đọc chậm rãi tự nhiên như đang nói chuyện trực tiếp. Phần nằm trong dấu ngoặc vuông `[...]` là thao tác màn hình hoặc chuyển slide — **không đọc ra tiếng**.

### Bảng chia giờ cho 3 thành viên

| Thành viên | Khung giờ | Thời lượng | Phần trình bày |
| :--- | :---: | :---: | :--- |
| **Thành viên 1** (`[TÊN TV1]`) | `00:00 – 10:00` | 10 phút | Giới thiệu nhóm & bài toán, Luật biểu đồ (Chart Rules), Cấu trúc chương trình, UML & 3 Design Patterns |
| **Thành viên 2** (`[TÊN TV2]`) | `10:00 – 20:00` | 10 phút | Cách làm sạch file CSV, Mở code Java giải thích 5 cấu trúc dữ liệu (`Stack`, `Queue`, `DoublyLinkedList`, `HashTable`, `BST`) & 2 thuật toán (`MergeSort`, `Binary Search`) |
| **Thành viên 3** (`[TÊN TV3]`) | `20:00 – 30:00` | 10 phút | Live Demo đầy đủ trên Safari, Độ phức tạp Big-O & số đo thực tế, Lỗi gặp lúc test, Lịch sử Git, Hạn chế & Kết luận |

---

# PHẦN 1 — THÀNH VIÊN 1 (`00:00 – 10:00` | 10 phút)

## 1.1. Mở đầu & Bài toán nhóm chọn (`00:00 – 02:30`)

`[Mở Slide 1: Trang bìa có tên môn IT013IU, tên đề tài "HCMC Real Estate — Interactive Chart", tên và MSSV 3 thành viên]`

**Thành viên 1:**
Xin chào thầy Trần Thanh Tùng và các bạn. Mình là `[TÊN TV1]`. Nhóm mình có ba thành viên là mình, bạn `[TÊN TV2]` và bạn `[TÊN TV3]`. Hôm nay nhóm mình trình bày đồ án môn Data Structures and Algorithms với đề tài số 4 là **Interactive Chart**, tức là biểu đồ tương tác.

`[Chuyển Slide 2: Giới thiệu bộ dữ liệu nhà đất TP.HCM]`

Thay vì vẽ vài con số giả định nhỏ, nhóm mình làm biểu đồ trên dữ liệu thật của thị trường nhà đất TP.HCM. Từ tháng 7 năm 2025, theo Nghị quyết 1685, TP.HCM mở rộng sáp nhập thêm Bình Dương và Bà Rịa – Vũng Tàu, chia lại thành 168 phường, xã và đặc khu mới. Nhóm mình có file dữ liệu gồm hơn **51.300 tin đăng nhà đất** với 7 loại hình như Nhà phố (`Townhouse`), Chung cư (`Apartment`), Đất (`Land`), Kho xưởng (`Warehouse`), Nhà trọ (`Boarding House`), Khách sạn (`Hotel`) và Văn phòng (`Office`).

Với gần 50.000 dòng dữ liệu như vậy, nếu chỉ vẽ một tấm hình biểu đồ bình thường thì sẽ không đọc được gì cả. 167 cái tên phường sẽ dính chồng lên nhau, còn mấy chục nghìn điểm giá nhà sẽ nằm đè thành một cục. Vì vậy, người dùng cần một **Interactive Chart** để có thể phóng to, thu nhỏ (**Zoom in / Zoom out**), kéo sang vùng khác (**Pan**), bật tắt nhiều nhóm nhà đất cùng lúc (**Multiple Series**), và tìm nhanh một phường mình muốn xem.

`[Chuyển Slide 3: Các yêu cầu nhóm đã làm xong theo Slide 13 tuần 00]`

Bám theo đúng bảng điểm tuần 00 của thầy, nhóm mình đã làm đủ các phần sau:
- Làm đầy đủ tính năng chính: **Zoom in/out**, **Pan**, và **Multiple Series** trên giao diện web trực quan (**GUI**).
- Tự code 100% bằng **Java** toàn bộ 5 cấu trúc dữ liệu (`CustomStack`, `CustomQueue`, `DoublyLinkedList`, `CustomHashTable`, `BinarySearchTree`) và 2 thuật toán (`MergeSort`, `Binary Search`), không dùng thư viện biểu đồ ngoài.
- Áp dụng 3 **Design Patterns** là **Factory**, **Command** và **Observer**, dùng **Git** lưu lịch sử code, và viết phần giao diện bằng **JavaScript + HTML5 Canvas** thuần.

---

## 1.2. Luật biểu đồ (Chart Rules) & Cách tổ chức chương trình (`02:30 – 05:30`)

`[Chuyển Slide 4: Luật hoạt động của 2 loại biểu đồ]`

Tiếp theo, mình nói về **Chart Rules**, tức là các quy tắc hoạt động của biểu đồ. Ứng dụng có 2 chế độ biểu đồ dùng chung một bộ lọc và một lịch sử Undo/Redo.

Chế độ đầu tiên là **Grouped Bar** dùng để so sánh và xếp hạng các phường. Trục ngang là tên các phường mới, còn trục dọc là chỉ số thống kê bằng tiếng Anh gồm: số tin đăng (`listings`), giá trung bình trên mét vuông (`M VND/m²`), giá trung bình (`B VND`, tức tỷ đồng), và diện tích trung bình (`m²`). Mỗi phường có nhiều cột màu nằm cạnh nhau ứng với từng loại hình nhà đất đang bật. Khi bật từ 2 loại hình trở lên, biểu đồ vẽ thêm một đường màu đen gọi là **`Overall (Rank)`** nối qua các phường, giúp người xem thấy ngay thứ tự xếp hạng tăng dần hay giảm dần của `MergeSort`. Một quy tắc nhỏ là hệ thống luôn giữ ít nhất 1 loại hình được chọn để biểu đồ không bị trống trơn. Khi cuộn chuột để Zoom ở chế độ cột, màn hình sẽ thay đổi số phường hiển thị từ **4 phường** đến **35 phường**, còn giữ chuột kéo ngang thì sẽ lướt qua hết 167 phường.

Chế độ thứ hai là **Scatter Plot**, vẽ từng tin đăng lên mặt phẳng với trục ngang là diện tích (`m²`) và trục dọc là giá bán (`B VND`). Lúc vừa mở, khung nhìn `Viewport` đặt sẵn ở vùng `0 đến 300 m²` và `0 đến 30 B VND` cho dễ xem. Khi cuộn chuột Zoom, biểu đồ phóng to ngay tại chỗ con trỏ chuột đang chỉ, đồng thời chặn không cho diện tích hay giá bị âm. Khi nhìn góc quá rộng có hàng chục nghìn chấm, server sẽ lấy đều tối đa 450 chấm cho mỗi loại hình để kéo thả không bị giật; khi phóng to sâu vào thì hiện ra chi tiết từng tin đăng.

Cả hai biểu đồ đều dùng quy tắc chia số **1–2–5** trong hàm `niceStep()` để vạch chia trên trục luôn tròn đẹp ở mọi mức Zoom.

`[Chuyển Slide 5: Sơ đồ cách Java nói chuyện với HTML5 Canvas]`

Về cách chia hệ thống, nhóm tách làm hai phần rất gọn và không cần cài bất kỳ thư viện ngoài nào:
- **Phần xử lý chính viết bằng Java thuần:** Nhóm dùng `HttpServer` có sẵn trong bộ JDK để mở server nội bộ ở cổng `8080`, kèm lớp `SimpleJson` tự viết khoảng 100 dòng. Toàn bộ phần đọc CSV, cấu trúc dữ liệu, sắp xếp, tìm kiếm và Undo/Redo đều chạy trong Java.
- **Phần giao diện nằm trong thư mục `web/`:** Viết bằng HTML, CSS và JavaScript thuần, vẽ trực tiếp lên thẻ `<canvas>` mà không dùng Chart.js hay thư viện nào khác. Mỗi khi người dùng bấm nút, cuộn chuột hay kéo biểu đồ, JavaScript gửi yêu cầu sang Java, Java chạy thuật toán rồi trả số liệu về cho Canvas vẽ lại.

---

## 1.3. Sơ đồ Class (UML) & 3 Design Patterns (`05:30 – 10:00`)

`[Chuyển Slide 6: Sơ đồ UML tổng thể của project]`

Nhóm chia code Java thành 5 thư mục nhỏ là `dsa`, `algorithm`, `pattern`, `model` và `server`. Trên sơ đồ UML này, lớp `Main` chỉ làm một việc là bật `ChartHttpServer`. `ChartHttpServer` giữ đối tượng trung tâm là `ChartModel`. `ChartModel` giữ mảng tin đăng `sortedByArea`, cây tìm phường `wardTree`, danh sách các loại hình đang bật `activeSeries`, khung nhìn `viewport`, bộ quản lý Undo/Redo `CommandManager`, và danh sách `observers`. Chia như vậy giúp phần nhận mạng tách biệt hoàn toàn với phần thuật toán.

`[Chuyển Slide 7: Sơ đồ UML của 3 Design Patterns]`
`[Mở lần lượt 3 file trong thư mục pattern/: ChartMetricFactory.java, ChartCommands.java, ChartObserver.java]`

Bây giờ mình mở code giải thích 3 **Design Patterns** mà nhóm dùng. Nhóm chỉ dùng đúng những chỗ giúp code ngắn và sạch hơn thật sự.

`[Mở file ChartMetricFactory.java]`

**Mẫu đầu tiên là Factory Pattern** trong file `ChartMetricFactory.java`. Biểu đồ cột có 4 cách tính khác nhau là `count`, `pricePerM2`, `avgPrice` và `avgArea`. Nếu không dùng Factory thì chỗ nào cần lấy số hay lấy đơn vị mình cũng phải viết lại nguyên một đống `if-else`. Ở đây nhóm tạo một interface `MetricStrategy` có 4 hàm ngắn là `key()`, `label()`, `unit()` và `extract(WardStat)`. Khi gọi `ChartMetricFactory.create(key)`, nó sẽ trả ra đúng bộ tính cần dùng. Nhờ vậy, thuật toán `MergeSort` chỉ việc gọi `metric.extract(...)` để so sánh hai phường, không cần biết đang xếp theo giá hay diện tích. Sau này muốn thêm chỉ số thứ 5, chỉ cần thêm đúng một nhánh trong file này là xong.

`[Mở file ChartCommands.java]`

**Mẫu thứ hai là Command Pattern** trong file `ChartCommands.java`, dùng để làm tính năng **Undo và Redo**. Mỗi thao tác của người dùng như bật tắt loại hình (`ToggleSeriesCommand`), đổi bộ lọc (`SetFilterCommand`), hay Zoom/Pan (`SetViewportCommand`) đều được gói thành một đối tượng có hai hàm là `execute()` để chạy và `undo()` để quay lại. Lớp `CommandManager` dùng hai cái `CustomStack` tự viết là `undoStack` và `redoStack`. Lúc chạy một lệnh mới thì đẩy vào `undoStack` và xóa `redoStack`. Lúc bấm Undo thì lấy lệnh trên cùng của `undoStack` ra, gọi hàm `undo()`, rồi đẩy qua `redoStack`. Cách làm này giúp Undo/Redo nhiều bước chạy trong $O(1)$ và rất dễ đọc code.

`[Mở file ChartObserver.java]`

**Mẫu thứ ba là Observer Pattern** trong file `ChartObserver.java`. Nhóm muốn có bảng nhật ký ghi lại mọi thao tác trên biểu đồ theo đúng thứ tự thời gian. Thay vì viết code ghi log rải rác khắp nơi, `ChartModel` chỉ giữ một danh sách các `ChartObserver`. Mỗi lần dữ liệu đổi, `ChartModel` gọi hàm `notifyObservers()`. Lớp `AuditLogObserver` nghe thấy thông báo đó sẽ tự ghi giờ và nội dung sự kiện vào hàng đợi `CustomQueue` tối đa 15 dòng để hiện lên giao diện.

Đó là xong phần kiến trúc và Design Patterns. Tiếp theo mình mời bạn `[TÊN TV2]` nói về phần làm sạch dữ liệu CSV và giải thích chi tiết code DSA bằng Java.

---

# PHẦN 2 — THÀNH VIÊN 2 (`10:00 – 20:00` | 10 phút)

## 2.1. Kiểm tra & Làm sạch file CSV (`10:00 – 12:00`)

`[Chuyển Slide 8: Bảng thống kê 3 lỗi dữ liệu phường mới đã sửa]`

**Thành viên 2:**
Cảm ơn `[TÊN TV1]`. Chào thầy và các bạn, mình là `[TÊN TV2]`. Phần của mình gồm hai ý: cách nhóm sửa sạch file dữ liệu phường mới, và giải thích code của 5 cấu trúc dữ liệu cùng 2 thuật toán trong Java.

Trước khi nạp dữ liệu vào Java, nhóm đối chiếu hai file là `data_public.csv` và `data_public_new_ward.csv` (51.304 dòng) và phát hiện ra 3 lỗi rất dễ làm hỏng biểu đồ:

- **Lỗi 1 là trùng tên phường do gõ dấu Unicode khác nhau:** Có **411 dòng** ở **13 phường** như `An Hội Tây`, `Bảy Hiền`, `Gò Vấp`, `Tân Bình`, `Tân Mỹ`, `Xóm Chiếu` bị tách làm hai chuỗi khác nhau giữa kiểu dấu NFC và NFD. Nhìn mắt thường y hệt nhau nhưng máy tính lại tách thành hai cột riêng trên biểu đồ. Nhóm đã chuyển hết về chuẩn **NFC**.
- **Lỗi 2 là gắn nhầm phường ở 192 dòng:** Nhiều dòng trong cột `Location` ghi tên đường có dính thêm tên một phường khác ở đằng trước, ví dụ `Đường 79, Phường Phước Long B, Phường Long Trường, Quận 9`. File cũ lấy nhầm phường đứng đầu (`Phước Long B`) thay vì phường thật đứng sát Quận (`Long Trường`). Nhóm sửa lại để luôn lấy tên phường đứng cuối sát Quận.
- **Lỗi 3 là 823 dòng có ghi rõ phường cũ TP.HCM nhưng cột phường mới bị bỏ trống:** Đa số là các phường đã sáp nhập từ đợt năm 2021 và 2024 như `Phường 12 Quận 4` (333 dòng), `Phường Bình Khánh Thủ Đức` (65 dòng), hay `Phường 13 Gò Vấp` (50 dòng). Nhóm đối chiếu đúng nghị quyết để điền đủ toàn bộ 48 phường thiếu này.

Cuối cùng, nhóm bỏ các dòng bị thiếu phường hoặc có giá/diện tích bằng 0, bỏ bớt các cột mô tả dài không vẽ lên biểu đồ, thu được file gọn `data/hcmc_listings.csv` gồm **49.658 tin đăng sạch** ở **167 phường mới**, nặng chỉ hơn 3 MB nên Java đọc lên rất nhanh.

---

## 2.2. Giải thích Code 4 Cấu trúc dữ liệu: Stack, Queue, DoublyLinkedList & HashTable (`12:00 – 15:00`)

`[Mở thư mục src/main/java/com/dsa/chart/dsa/ trên IDE]`

Bây giờ mình mở từng file trong package `dsa` để giải thích cách nhóm tự cài đặt.

`[Mở file CustomStack.java và CustomQueue.java]`

Đầu tiên là **`CustomStack`** và **`CustomQueue`**.
- `CustomStack` được viết bằng danh sách liên kết đơn, có con trỏ `top` chỉ vào phần tử trên cùng. Khi `push` thì gắn node mới lên đầu `top`, khi `pop` thì lấy dữ liệu ở `top` rồi dời `top` xuống node tiếp theo. Cả `push`, `pop`, `peek` đều mất $O(1)$ và không sợ đầy mảng khi người dùng bấm Undo/Redo nhiều lần.
- `CustomQueue` dùng hai con trỏ `head` ở đầu và `tail` ở cuối. Khi `enqueue` thì nối node mới vào sau `tail`, khi `dequeue` thì lấy node ở `head` ra, cả hai đều chạy trong $O(1)$. Hàng đợi này dùng trong `AuditLogObserver` để giữ 15 dòng log mới nhất: cứ đủ 15 dòng thì bỏ dòng cũ nhất ở đầu rồi thêm dòng mới ở cuối.

`[Mở file DoublyLinkedList.java]`

Thứ ba là **`DoublyLinkedList`**, mỗi node có hai liên kết `prev` và `next` để đi xuôi và đi ngược được. Nhóm cài thêm `Iterable` để các file khác dùng vòng lặp `for-each` cho gọn. Trong hàm `nodeAt(index)`, nếu vị trí cần tìm nằm ở nửa đầu thì chạy từ `head`, còn nằm ở nửa sau thì chạy ngược từ `tail` để bớt nửa số bước đi. Danh sách này lưu các loại hình nhà đất đang bật (`activeSeries`) và danh sách các `observers`.

`[Mở file CustomHashTable.java, cuộn tới indexFor(), put(), get() và resize()]`

Thứ tư là **`CustomHashTable`**, đây là cấu trúc quan trọng nhất khi tổng hợp dữ liệu cho biểu đồ cột.
Nhóm cài theo kiểu **Separate Chaining**: bên trong là mảng các ngăn `buckets`, mỗi ngăn là một danh sách liên kết nhỏ chứa các cặp khóa–giá trị bị trùng vị trí băm.
- Hàm `indexFor` tính vị trí bằng công thức `(key.hashCode() & 0x7fffffff) % capacity`. Nhóm phải thêm `& 0x7fffffff` để xóa dấu âm vì `hashCode()` trong Java có thể ra số âm, nếu chia lấy dư trực tiếp sẽ bị lỗi chỉ số mảng âm.
- Trong hàm `put`, mỗi khi số phần tử vượt quá 75% số ngăn (tức là Load Factor > 0.75), hàm `resize()` tự động nhân đôi kích thước mảng và xếp lại toàn bộ phần tử để tránh bị kẹt quá nhiều phần tử vào cùng một ngăn.
- Nhờ `CustomHashTable`, khi cần gom gần 50.000 tin đăng vào 167 phường trong `ChartModel.queryBarData()`, mình chỉ cần duyệt đúng một vòng qua mảng, mỗi tin gọi `overall.get(item.ward)` mất $O(1)$ trung bình để cộng dồn số tin, tổng giá và tổng diện tích. Nếu không dùng bảng băm mà đi dò từng phường trong mảng bình thường thì sẽ tốn hơn 8 triệu phép so sánh chuỗi cho mỗi lần lọc.

---

## 2.3. Giải thích Code Binary Search Tree (`15:00 – 17:30`)

`[Mở file BinarySearchTree.java, chỉ vào insertRec(), search() và searchContains()]`

Cấu trúc thứ năm là **`BinarySearchTree`** dùng để lưu danh sách 167 phường cho ô tìm kiếm bên trái màn hình.

Mỗi node giữ khóa là tên phường và giá trị là thống kê `WardStat` của phường đó.
- Lúc mở chương trình, sau khi bảng băm gom xong 167 phường, `ChartModel` chèn hết vào cây bằng hàm `insert()`. Nhóm so sánh tên phường bằng `compareToIgnoreCase` để không phân biệt chữ hoa chữ thường: nhỏ hơn thì đi nhánh trái, lớn hơn thì đi nhánh phải.
- Hàm `search(key)` tìm đúng một phường bằng vòng lặp đi từ gốc xuống, trung bình chỉ mất $O(\log w)$.
- Để làm ô gợi ý khi người dùng gõ vài chữ như `"Sài"` hay `"Thảo"`, nhóm viết hàm `searchContains(query, limit)` duyệt cây theo thứ tự **In-order** (trái → gốc → phải). Cái hay của duyệt In-order trên BST là các phường tìm ra sẽ **tự động xếp sẵn theo thứ tự bảng chữ cái A đến Z**, không cần phải viết thêm bước sắp xếp nữa.

---

## 2.4. Giải thích Code MergeSort & Binary Search (`17:30 – 20:00`)

`[Mở file src/main/java/com/dsa/chart/algorithm/DataAlgorithms.java]`

Cuối phần của mình là hai thuật toán nằm gọn trong file `DataAlgorithms.java`: **MergeSort** và **Binary Search**.

`[Chỉ vào mergeSortByArea() và mergeSortWards()]`

Đầu tiên là **MergeSort** chia để trị. Nhóm viết hai hàm giống nhau về cách chạy:
1. `mergeSortByArea`: chạy một lần lúc khởi động để xếp toàn bộ **49.658 tin đăng** theo diện tích từ nhỏ đến lớn.
2. `mergeSortWards`: chạy mỗi khi người dùng đổi chỉ số hoặc đổi chiều xếp hạng ở biểu đồ cột để xếp 167 phường.

Cách chạy của MergeSort là chia mảng làm hai nửa ở giữa `mid = left + (right - left) / 2`, gọi đệ quy xếp từng nửa rồi trộn hai nửa đã xếp vào mảng tạm `temp`. Tại sao nhóm chọn **MergeSort** thay vì QuickSort dù MergeSort tốn thêm mảng tạm $O(n)$? Vì trong dữ liệu nhà đất có rất nhiều căn trùng diện tích như 50 m², 80 m², 100 m². QuickSort cơ bản gặp nhiều số trùng dễ bị chậm về $O(n^2)$, còn MergeSort luôn giữ chắc $O(n \log n)$ ở mọi trường hợp và giữ nguyên thứ tự gốc khi hai phường bằng điểm nhau.

`[Chỉ vào lowerBoundArea() và upperBoundArea()]`

Thuật toán thứ hai là **Binary Search** gồm hai hàm `lowerBoundArea` và `upperBoundArea`, chạy trên mảng `sortedByArea` đã xếp sẵn từ lúc mở máy.
Khi người dùng chuyển sang Scatter Plot và phóng to vào những căn nhà từ `40 m²` đến `120 m²`, thay vì duyệt hết gần 50.000 dòng từ đầu đến cuối, `ChartModel` gọi:
- `lowerBoundArea(sortedByArea, 40)` để nhảy tới đúng vị trí đầu tiên có diện tích lớn hơn hoặc bằng 40.
- `upperBoundArea(sortedByArea, 120)` để nhảy tới vị trí đầu tiên có diện tích lớn hơn 120.

Mỗi lần tìm nhị phân chia đôi mảng nên với 49.658 dòng chỉ cần tối đa **16 bước so sánh** là cắt ra đúng đoạn `[lo, hi)`. Nhờ bỏ qua hết các tin nằm ngoài khung nhìn, thao tác phóng to và kéo thả trên Scatter Plot chạy rất nhanh.

Đó là toàn bộ phần thuật toán Java. Mình mời bạn `[TÊN TV3]` mở chương trình chạy **Live Demo** và tổng kết phần đánh giá nhé.

---

# PHẦN 3 — THÀNH VIÊN 3 (`20:00 – 30:00` | 10 phút)

## 3.1. Live Demo trên trình duyệt Safari (`20:00 – 25:30`)

`[Mở Terminal ở thư mục dsa-interactive-chart]`

**Thành viên 3:**
Cảm ơn `[TÊN TV2]`. Chào thầy và các bạn, mình là `[TÊN TV3]`. Bây giờ mình sẽ chạy thử chương trình thật và bấm thử toàn bộ các chức năng trên trình duyệt.

`[Gõ lệnh ./run.sh trong Terminal, nhấn Enter và chỉ vào dòng log "Loaded 49658 listings across 167 wards (MergeSort: ~8 ms)"]`

Chỉ cần gõ đúng một lệnh `./run.sh`, máy tự biên dịch hết code Java và bật server ở cổng `8080`. Dòng thông báo hiện ra ngay lập tức: đã nạp xong **49.658 tin đăng** ở **167 phường mới**, và chạy `MergeSort` xếp gần 50.000 dòng theo diện tích chỉ mất khoảng **8 mili-giây**.

`[Mở Safari tại http://localhost:8080 toàn màn hình]`

Đây là giao diện chính **HCMC Real Estate Chart**. Toàn bộ đơn vị và nhãn đều hiển thị bằng tiếng Anh rõ ràng như `listings`, `M VND/m²`, `B VND` và `m²`. Trên thanh trên cùng có nút chuyển **Grouped Bar** và **Scatter Plot**, cụm nút Zoom `- / Reset / +`, **Undo / Redo**, **Table & Log** và **Export PNG**. Bên trái có danh sách các loại hình nhà đất, chọn chỉ số xếp hạng, ô tìm phường bằng BST, và khung **Java DSA Engine** ở góc dưới hiện thời gian chạy thật của Java sau mỗi lần bấm.

**Đầu tiên, mình thử chế độ Grouped Bar:**
`[Chỉ vào biểu đồ cột đang hiện 3 màu xanh dương (Townhouse), cam (Apartment), xanh lá (Land) cùng đường đen Overall (Rank)]`
Mặc định lúc vừa mở, biểu đồ đang xếp theo **Listing Count** (số tin đăng) cho 3 loại hình lớn nhất là `Townhouse` màu xanh dương, `Apartment` màu cam và `Land` màu xanh lá. Các bạn để ý đường màu đen **`Overall (Rank)`** nối trên đầu các cột: nó đi dốc xuống đều từ `Long Trường`, `Tân Hưng`, `Tăng Nhơn Phú` cho tới `Hiệp Bình`, cho thấy `MergeSort` đang xếp giảm dần theo tổng số tin của từng phường, còn các cột màu bên dưới cho thấy tỷ trọng từng loại nhà.

`[Rê chuột qua 2–3 phường đầu tiên để hiện số trên đầu cột và khung Tooltip nền tối]`
Khi rê chuột vào một phường, giá trị hiện lên ngay trên đầu cột và khung Tooltip hiện đầy đủ số tin tổng cũng như từng loại hình.

`[Tick thêm "Warehouse" màu tím và bỏ tick "Land" màu xanh lá]`
Bây giờ mình bật thêm `Warehouse` (kho xưởng) và tắt `Land` đi. Biểu đồ và chú thích màu góc phải trên cập nhật ngay theo 3 nhóm mới. Nếu mình tắt hết còn đúng 1 nhóm cuối cùng thì hệ thống sẽ giữ lại nhóm đó để biểu đồ không bị trống.

`[Đổi dropdown từ "Listing Count" sang "Average Price / m² (M VND/m²)", chỉ nhanh vào cột Bà Điểm cao vọt lên, rồi đổi lại "Listing Count" và thử nút "Order: High to Low" -> "Low to High"]`
Tiếp theo, mình đổi chỉ số sang **`Average Price / m²`**. Lúc này `ChartMetricFactory` đổi sang cách tính giá trên mét vuông và `MergeSort` xếp lại hết các phường chỉ trong khoảng 10 đến 15 mili-giây. Ở đây các bạn thấy có một chi tiết thật của dữ liệu ngoài đời: tại `Bà Điểm` có vài tin bị người đăng gõ nhầm đơn vị giá quá cao làm kéo cột lên, vì vậy nhóm để mặc định lúc mở là `Listing Count` cho dễ nhìn, còn số liệu giá gốc vẫn giữ nguyên để ghi nhận trung thực trong báo cáo. Mình chuyển lại `Listing Count` và bấm nút `Order` để đảo chiều từ thấp lên cao rồi đảo lại.

`[Cuộn con lăn chuột Zoom In còn 6 phường, Zoom Out ra 24 phường, rồi giữ chuột kéo ngang sang phải để Pan]`
Bây giờ mình cuộn chuột để **Zoom In** vào còn 6 phường cho dễ đọc số, rồi **Zoom Out** ra hơn 20 phường để xem tổng thể. Giữ chuột trái kéo ngang, mình có thể **Pan** lướt qua hết 166 phường một cách rất mượt.

**Thứ hai, mình chuyển sang chế độ Scatter Plot:**
`[Bấm nút "Scatter Plot" ở giữa thanh trên cùng]`
Mỗi chấm màu ở đây là một tin đăng: trục ngang là diện tích (`m²`), trục dọc là giá (`B VND`). Nhìn là thấy ngay bức tranh nhà đất TP.HCM: các chấm cam **Apartment** gom dày quanh mức `55–85 m²`, giá `2.5–6 B VND`; chấm xanh dương **Townhouse** lên dốc theo diện tích; còn chấm xanh lá **Land** trải dài sang các miếng đất lớn hơn.

`[Rê chuột trên vùng chấm để hiện đường gióng Crosshair, 2 nhãn tọa độ đen chạy theo 2 trục, vòng sáng quanh điểm và Tooltip]`
Khi rê chuột, hai nhãn màu đen chạy dọc theo trục X và trục Y báo đúng tọa độ diện tích và giá, đồng thời tự bắt vào chấm gần nhất để hiện tên phường, diện tích, giá bán và đơn giá trên mét vuông.

`[Đưa chuột tới vùng ~80 m², 5 B VND rồi cuộn chuột Zoom In sâu vào vùng 40–120 m² x 2–10 B VND, sau đó kéo Pan]`
Mình đặt chuột quanh `80 m²` và cuộn **Zoom In** vào sâu. Nhìn sang khung **Java DSA Engine** bên dưới góc trái: nhờ **Binary Search**, Java cắt nhanh xuống đúng lát cắt diện tích đang xem và thời gian xử lý chỉ còn vài mili-giây.

**Thứ ba, mình thử tìm phường BST, Undo/Redo, Bảng dữ liệu và Export PNG:**
`[Gõ "Sài" vào ô "Search 167 wards..." -> chọn "Sài Gòn" -> bấm "All" để bỏ lọc]`
Gõ chữ `"Sài"`, cây **Binary Search Tree** trả ngay gợi ý `Sài Gòn`. Bấm chọn thì biểu đồ lọc chỉ còn tin ở Phường Sài Gòn. Bấm `All` để hiện lại tất cả.

`[Bấm nút "Undo" 2 lần, rồi bấm "Redo" 1 lần]`
Bấm **Undo**, bộ lọc phường và góc nhìn trước đó quay lại ngay nhờ 2 cái `CustomStack` trong `CommandManager`. Bấm **Redo** thì áp dụng lại.

`[Bấm nút "Table & Log" -> xem tab "Ranked Ward Table", rồi bấm sang tab "Observer Event Log"]`
Mở **Table & Log** ở phía dưới, tab đầu tiên là bảng Top 30 phường đã xếp bằng `MergeSort`. Tab thứ hai là **Observer Event Log** lấy từ `CustomQueue` trong `AuditLogObserver`, ghi lại đủ các bước vừa thao tác theo giờ thực tế.

`[Bấm nút "Export PNG" góc phải trên cùng]`
Cuối cùng, bấm **Export PNG** là tải ngay hình biểu đồ hiện tại về máy dưới dạng ảnh `.png`.

---

## 3.2. Độ phức tạp Big-O & Lỗi thực tế lúc làm (`25:30 – 28:00`)

`[Chuyển Slide 9: Bảng Big-O và thời gian chạy đo được]`

Mình tóm tắt nhanh độ phức tạp của toàn bộ chương trình với $n = 49.658$ tin đăng, $w = 167$ phường và $k$ là số tin nằm trong vùng đang Zoom:
- Lúc mở máy, `MergeSort` xếp mảng diện tích mất $O(n \log n)$ thời gian và $O(n)$ bộ nhớ tạm — đo thực tế mất khoảng **8 mili-giây**.
- Khi vẽ biểu đồ cột, gom nhóm bằng `CustomHashTable` tốn $O(n)$ và xếp 167 phường bằng `MergeSort` tốn $O(w \log w)$, tổng là $O(n + w \log w)$ — đo thực tế khoảng **5 đến 11 mili-giây**.
- Khi Zoom/Pan trên Scatter Plot, **Binary Search** tìm hai đầu mút mất $O(\log n)$ (tối đa 32 phép so sánh) cộng với duyệt $k$ phần tử trong khung, tổng là $O(\log n + k)$ — đo thực tế chỉ **2.5 đến 10 mili-giây**.
- Các thao tác **Undo/Redo** trên `CustomStack` và ghi log trên `CustomQueue` đều là $O(1)$.

`[Chuyển Slide 10: Các lỗi thật nhóm gặp lúc test và cách sửa]`

Trong lúc chạy thử, nhóm gặp hai lỗi khá thú vị và đã sửa xong:
- Thứ nhất, trên máy Mac cài vùng tiếng Việt, lệnh `String.format("%.2f")` của Java tự xuất dấu phẩy kiểu `8,30` thay vì dấu chấm `8.30`, làm trình duyệt báo lỗi đọc JSON. Nhóm sửa lại bằng cách ép chuẩn `Locale.US` cho mọi chỗ xuất số JSON và thêm giải mã chữ Unicode `\uXXXX` trong `SimpleJson`.
- Thứ hai, lúc bật nhiều loại hình ở biểu đồ cột và xếp từ thấp đến cao, nhìn từng cột màu lẻ thì có lúc cột sau thấp hơn cột trước vì `MergeSort` xếp theo trung bình tổng của cả phường. Nhóm đã thêm đường **`Overall (Rank)`** nối qua tâm các phường để nhìn một cái là hiểu ngay thứ tự sắp xếp.

---

## 3.3. Lịch sử Git, Hạn chế & Kết luận (`28:00 – 30:00`)

`[Chuyển Slide 11: Lịch sử Git commits trên Terminal hoặc GitHub]`

Về yêu cầu dùng **Git**, nhóm chia lịch sử commit rõ theo từng bước: tạo các cấu trúc dữ liệu lõi, làm sạch dữ liệu và viết backend Java, làm giao diện HTML5 Canvas, sửa lỗi định dạng JSON, tinh chỉnh giao diện, rồi viết báo cáo và kịch bản.

`[Chuyển Slide 12: Hạn chế còn lại & hướng làm tốt hơn sau này]`

Nói thẳng những điểm chương trình vẫn còn hạn chế để sau này nhóm cải thiện thêm:
1. **Giá bị lệch do tin đăng gõ sai đơn vị:** Vì đang tính trung bình cộng, vài tin bị nhập thừa số 0 kéo giá trung bình của một số phường lên cao. Sau này có thể thêm tính **Trung vị (Median)** hoặc nút lọc bỏ ngoại lai.
2. **Kéo Scatter ở góc rất rộng:** Khi thu nhỏ ra trên `2.000 m²`, kéo chuột nhanh sẽ gửi nhiều yêu cầu liên tiếp sang server; thêm bước chờ nhẹ (debounce) khi kéo sẽ mượt hơn trên máy yếu.
3. **Cân bằng cây & nhãn trên màn hình nhỏ:** Hiện `BinarySearchTree` chưa tự cân bằng nên sau này có thể nâng lên **AVL Tree**; đồng thời khi mở trên màn hình nhỏ dưới 1000 px với hơn 25 phường, nên ẩn bớt nhãn xen kẽ cho khỏi sát nhau.
4. **Tìm kiếm 2 chiều:** Hiện Binary Search cắt theo trục X trước rồi mới lọc trục Y; nếu dữ liệu lên vài triệu dòng thì nên đổi sang **KD-Tree** hoặc **QuadTree**.

`[Chuyển Slide 13: Cảm ơn & Hỏi đáp]`

Tóm lại, nhóm mình đã hoàn thành xong ứng dụng **Interactive Chart** chạy trên gần 50.000 tin đăng nhà đất TP.HCM, tự cài đặt toàn bộ cấu trúc dữ liệu và thuật toán bằng Java thuần, áp dụng 3 Design Patterns và vẽ trực tiếp trên HTML5 Canvas không dùng thư viện ngoài.

Cảm ơn thầy Trần Thanh Tùng và các bạn đã lắng nghe. Nhóm mình rất mong nhận được câu hỏi và góp ý từ thầy và các bạn!

---

# PHỤ LỤC NHỎ: 5 CÂU HỎI VẤN ĐÁP HAY GẶP (KHÔNG ĐỌC TRONG VIDEO)

1. **Tại sao không dùng sẵn `HashMap`, `Stack`, `LinkedList` của Java?**  
   → Để thực hành đúng yêu cầu môn DSA: tự viết quản lý con trỏ `head`/`tail`/`top`, tự cài bảng băm Separate Chaining với Load Factor 0.75, tự viết đệ quy BST và MergeSort.
2. **Tại sao chọn MergeSort thay vì QuickSort?**  
   → Vì dữ liệu diện tích nhà đất trùng lặp rất nhiều (50 m², 80 m², 100 m²). MergeSort đảm bảo luôn chạy $O(n \log n)$ ngay cả trường hợp xấu nhất và giữ ổn định thứ tự khi bằng nhau.
3. **Tại sao trong `CustomHashTable` phải viết `(key.hashCode() & 0x7fffffff) % capacity`?**  
   → Vì `hashCode()` trong Java có thể ra số âm; phép `& 0x7fffffff` xóa bit dấu âm đi để chỉ số bucket luôn từ `0` đến `capacity - 1`.
4. **Tại sao bật nhiều màu mà có cột màu sau lại thấp hơn cột màu trước khi xếp tăng dần?**  
   → Vì `MergeSort` xếp theo chỉ số tổng **`Overall (Rank)`** của cả phường (chính là đường màu đen nối trên biểu đồ), còn từng cột màu là giá trị riêng của từng loại nhà trong phường đó.
5. **Nếu muốn thêm một chỉ số mới thì phải sửa những file nào?**  
   → Nhờ **Factory Pattern** (`ChartMetricFactory`), chỉ cần thêm 1 nhánh `MetricStrategy` trong `ChartMetricFactory.java` và 1 dòng `<option>` trong `index.html`, không cần sửa `MergeSort` hay `CanvasRenderer`.
