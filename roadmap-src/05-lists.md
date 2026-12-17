@@ id: listview
sec: lists
title: ListView & ArrayAdapter
week: W04
short: Adapter là "người làm đẹp dữ liệu" — ListView đơn giản (Ví dụ 08.1) và ListView tùy biến với layout riêng (Ví dụ 08.2).
tags: listview arrayadapter adapter custom getview viewholder onitemclick
src: A08 – List-based widgets (p1) | w04-a/A08-UI - List-based widgets (p1).pdf
deep: W04 · Adapter — người làm đẹp dữ liệu | w04-a/index.html#ch1-adapter
deep: W04 · ListView đơn giản | w04-a/index.html#ch2-simple-listview
deep: W04 · Custom ListView (có mô phỏng) | w04-a/index.html#ch3-custom-listview
---
## Adapter — cầu nối dữ liệu và giao diện
List-based widget (ListView, GridView, Spinner, RecyclerView) **không tự biết** cách vẽ dữ liệu. **Adapter** nhận một danh sách dữ liệu và tạo ra một View cho mỗi phần tử.
~ Dữ liệu (List) > Adapter > View cho từng dòng > ListView

## Ví dụ 08.1 — ListView đơn giản
```kotlin
val items = arrayOf("Data-0", "Data-1", "Data-2", "Data-3")
val adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, items)
listView.adapter = adapter

listView.setOnItemClickListener { _, _, position, _ ->
    txtMsg.text = "Bạn chọn: ${items[position]}"
}
```

:::phone simple_list_item_1
== Danh sách ==
appbar: ListView
item: | Data-0
item: | Data-1
item: | Data-2 @2
item: | Data-3
result: Bạn chọn: —
?: ArrayAdapter tạo một TextView cho mỗi phần tử của `items`.
== Chạm Data-2 ==
appbar: ListView
item: | Data-0
item: | Data-1
item: | Data-2
item: | Data-3
result: Bạn chọn: Data-2
?: Listener nhận `position = 2` → `items[2]`.
:::

`android.R.layout.simple_list_item_1` là layout có sẵn chỉ gồm một TextView.

## Ví dụ 08.2 — Custom ListView
Mỗi dòng có ảnh + tên + mô tả → cần **layout dòng riêng** và **adapter riêng**.
```xml
<!-- res/layout/item_student.xml -->
<LinearLayout android:orientation="horizontal" android:padding="8dp" ...>
    <ImageView android:id="@+id/imgAvatar" android:layout_width="48dp" android:layout_height="48dp"/>
    <LinearLayout android:orientation="vertical" android:layout_marginStart="12dp" ...>
        <TextView android:id="@+id/txtName" android:textStyle="bold" .../>
        <TextView android:id="@+id/txtClass" .../>
    </LinearLayout>
</LinearLayout>
```
```kotlin
data class Student(val name: String, val className: String, val avatar: Int)

class StudentAdapter(context: Context, private val data: List<Student>)
    : ArrayAdapter<Student>(context, 0, data) {

    override fun getView(position: Int, convertView: View?, parent: ViewGroup): View {
        val view = convertView ?: LayoutInflater.from(context)
            .inflate(R.layout.item_student, parent, false)          // tái sử dụng view cũ
        val s = data[position]
        view.findViewById<TextView>(R.id.txtName).text = s.name
        view.findViewById<TextView>(R.id.txtClass).text = s.className
        view.findViewById<ImageView>(R.id.imgAvatar).setImageResource(s.avatar)
        return view
    }
}

listView.adapter = StudentAdapter(this, students)
```

:::phone Custom ListView
appbar: Danh sách lớp
item: 👩 | Nguyễn Thị Dung | 21CTT1
item: 👨 | Trần Văn An | 21CTT2
item: 👩 | Lê Thị Bình | 21CTT1
item: 👨 | Phạm Cường | 21CTT3
item: 👩 | Võ Thị Em | 21CTT2
?: Mỗi dòng là một bản `item_student.xml`, được `getView()` điền ảnh + tên + lớp.
:::

:::seq ListView xin view từ Adapter khi cuộn
ListView | StudentAdapter | LayoutInflater
ListView -> StudentAdapter: getCount() → 50
ListView -> StudentAdapter: getView(0, convertView = null, …)
StudentAdapter -> LayoutInflater: inflate(item_student) — tạo view mới
# … tương tự với các dòng 1–7 đang thấy trên màn hình
ListView -> StudentAdapter: cuộn xuống: getView(8, convertView = view cũ của dòng 0)
StudentAdapter -> StudentAdapter: chỉ gán lại text và ảnh — không inflate
:::

> `convertView` là view của dòng đã cuộn khỏi màn hình. Tái dùng nó thay vì inflate mới → cuộn mượt, ít tốn bộ nhớ. Muốn nhanh hơn nữa thì lưu các view con vào một **ViewHolder** (gắn bằng `view.tag`) — RecyclerView bắt buộc làm điều này.

## Cập nhật danh sách
```kotlin
students.add(newStudent)
adapter.notifyDataSetChanged()   // báo adapter vẽ lại
```

:::phone Có và không có notifyDataSetChanged()
== Trước khi thêm ==
appbar: Danh sách lớp
item: 👩 | Dung | 21CTT1
item: 👨 | An | 21CTT2
fab: + @2
== Thêm, QUÊN notify ==
appbar: Danh sách lớp
item: 👩 | Dung | 21CTT1
item: 👨 | An | 21CTT2
fab: + @3
?: `students` đã có 3 phần tử nhưng ListView không biết → vẫn vẽ 2 dòng.
== Thêm + notify ==
appbar: Danh sách lớp
item: 👩 | Dung | 21CTT1
item: 👨 | An | 21CTT2
item: 🆕 | Bình | 21CTT1
fab: +
?: `notifyDataSetChanged()` → ListView hỏi lại `getCount()` và vẽ lại.
:::

! Quên `notifyDataSetChanged()` → dữ liệu đã đổi nhưng màn hình vẫn như cũ.
???
Q: Adapter đóng vai trò gì?
A: Chuyển mỗi phần tử dữ liệu thành một View để list-based widget hiển thị.
Q: `convertView` trong `getView()` là gì, vì sao nên dùng lại?
A: Là view của dòng đã cuộn khỏi màn hình; dùng lại để không phải inflate mới cho mỗi dòng, giúp cuộn mượt.
Q: Thêm sinh viên vào list rồi mà ListView không hiện, thiếu gì?
A: Gọi `adapter.notifyDataSetChanged()`.

@@ id: hscroll
sec: lists
title: HorizontalScrollView
week: W04
short: Dải ảnh cuộn ngang thêm view bằng code — Ví dụ 08.7: bấm thumbnail để xem ảnh lớn.
tags: horizontalscrollview scroll gallery thumbnail inflate addview
src: A08 – List-based widgets (p2) - HorizontalScrollView | w04-a/A08-UI - List-based widgets (p2) - HorizontalScrollView.pdf
deep: W04 · HorizontalScrollView (có mô phỏng) | w04-a/index.html#ch4-horizontal-scroll
---
## Khi nào dùng?
Khi có **ít phần tử** (vài chục) muốn xếp ngang và cuộn được — ví dụ dải ảnh thumbnail. Với danh sách dài, dùng RecyclerView ngang để tái sử dụng view.

## Ví dụ 08.7 — Thư viện ảnh
```xml
<HorizontalScrollView android:layout_width="match_parent" android:layout_height="wrap_content">
    <LinearLayout android:id="@+id/viewGroup" android:orientation="horizontal"
        android:layout_width="wrap_content" android:layout_height="wrap_content"/>
</HorizontalScrollView>
<ImageView android:id="@+id/imgSelected" android:layout_width="match_parent"
    android:layout_height="0dp" android:layout_weight="1" android:scaleType="fitCenter"/>
```
```kotlin
val thumbnails = intArrayOf(R.drawable.pic1, R.drawable.pic2, R.drawable.pic3)
val captions = arrayOf("Huế", "Đà Lạt", "Hội An")
val group = findViewById<LinearLayout>(R.id.viewGroup)

thumbnails.forEachIndexed { i, res ->
    val frame = layoutInflater.inflate(R.layout.frame_icon_caption, group, false)
    frame.findViewById<ImageView>(R.id.icon).setImageResource(res)
    frame.findViewById<TextView>(R.id.caption).text = captions[i]
    frame.setOnClickListener {
        findViewById<ImageView>(R.id.imgSelected).setImageResource(res)
    }
    group.addView(frame)        // thêm vào dải ngang
}
```

:::phone Ví dụ 08.7 khi chạy
== Mở app ==
appbar: Gallery
hscroll: 🏯 Huế | 🌲 Đà Lạt | 🏮 Hội An | 🌊 Nha Trang @2
img: 🏯 | Huế
?: Dải trên cuộn ngang được (vuốt trái/phải). Mỗi ô là một `frame_icon_caption` được `addView`.
== Chạm Đà Lạt ==
appbar: Gallery
hscroll: 🏯 Huế | 🌲 Đà Lạt | 🏮 Hội An | 🌊 Nha Trang
img: 🌲 | Đà Lạt
?: Listener của ô đó gọi `imgSelected.setImageResource(res)`.
:::

> Điểm cần nhớ: HorizontalScrollView chỉ có **một** con trực tiếp (LinearLayout ngang), và các ô được tạo bằng `inflate` + `addView`.
???
Q: Vì sao HorizontalScrollView không phù hợp cho 1000 ảnh?
A: Nó tạo View cho tất cả phần tử cùng lúc, không tái sử dụng → tốn bộ nhớ; nên dùng RecyclerView ngang.

@@ id: recyclerview
sec: lists
title: RecyclerView & CardView
week: W04
short: Danh sách hiện đại bắt buộc ViewHolder — Adapter 3 hàm, LayoutManager linear/grid, click item và item dạng CardView.
tags: recyclerview viewholder adapter layoutmanager linearlayoutmanager gridlayoutmanager cardview onbindviewholder
src: A08 – List-based widgets (p2) – RecyclerView | w04-b/A08-UI - List-based widgets-p2.pdf
src: A08.2 – CardView (bonus) | w04-b/A08.2-UI - List-based widgets-bonus.key.pdf
deep: A08 phần 2 · RecyclerView | w04-b/A08_p2_List_Based_Widgets_Advanced.html#recyclerview
---
## Vì sao RecyclerView?
| | ListView | RecyclerView |
|---|---|---|
| ViewHolder | tùy chọn | **bắt buộc** |
| Kiểu sắp xếp | chỉ dọc | dọc, ngang, lưới, staggered (qua **LayoutManager**) |
| Animation thêm/xóa | không | có sẵn |
| Click item | `setOnItemClickListener` | tự gắn trong ViewHolder |

## 3 thành phần
~ LayoutManager (xếp thế nào) > Adapter (tạo + gán dữ liệu) > ViewHolder (giữ view của một dòng)

## Ví dụ 08.3
```kotlin
class StudentAdapter(
    private var data: List<Student>,
    private val onClick: (Student) -> Unit
) : RecyclerView.Adapter<StudentAdapter.VH>() {

    class VH(view: View) : RecyclerView.ViewHolder(view) {
        val txtName: TextView = view.findViewById(R.id.txtName)
        val txtClass: TextView = view.findViewById(R.id.txtClass)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH =
        VH(LayoutInflater.from(parent.context).inflate(R.layout.item_student, parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val s = data[position]
        holder.txtName.text = s.name
        holder.txtClass.text = s.className
        holder.itemView.setOnClickListener { onClick(s) }
    }

    override fun getItemCount() = data.size

    fun update(newData: List<Student>) { data = newData; notifyDataSetChanged() }
}
```
```kotlin
recyclerView.layoutManager = LinearLayoutManager(this)
recyclerView.adapter = StudentAdapter(students) { s -> openDetail(s) }

// Đổi qua lưới 2 cột (yêu cầu của Homework v2)
recyclerView.layoutManager = GridLayoutManager(this, 2)
```

:::phone Chỉ đổi LayoutManager
== LinearLayoutManager ==
appbar: Sinh viên | ▦ @2
item: 👩 | Dung | 21CTT1
item: 👨 | An | 21CTT2
item: 👩 | Bình | 21CTT1
item: 👨 | Cường | 21CTT3
?: Bấm nút ▦ trên thanh tiêu đề để đổi kiểu hiển thị.
== GridLayoutManager(2) ==
appbar: Sinh viên | ☰ @3
grid: 2 | 👩 👨 👩 👨 👩 👨
?: Adapter và ViewHolder **giữ nguyên**, chỉ đổi cách xếp.
== StaggeredGridLayoutManager ==
appbar: Sinh viên | ☰ @1
stagger: 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉
?: Ô cao thấp khác nhau, dùng cho đề Midterm.
:::

:::seq RecyclerView tái sử dụng ViewHolder
RecyclerView | StudentAdapter | Kho ViewHolder
RecyclerView -> StudentAdapter: getItemCount() → 100
RecyclerView -> StudentAdapter: onCreateViewHolder() × ~10 (vừa đủ màn hình)
RecyclerView -> StudentAdapter: onBindViewHolder(holder, 0…9)
# người dùng cuộn xuống
RecyclerView -> Kho ViewHolder: dòng 0 ra khỏi màn hình → cất holder vào kho
Kho ViewHolder --> RecyclerView: lấy holder cũ ra cho dòng 10
RecyclerView -> StudentAdapter: onBindViewHolder(holder cũ, 10) — chỉ gán dữ liệu mới
:::


## CardView (bonus)
Bọc layout của item trong `MaterialCardView` để có bo góc và bóng đổ:
```xml
<com.google.android.material.card.MaterialCardView
    android:layout_width="match_parent" android:layout_height="wrap_content"
    android:layout_margin="8dp" app:cardCornerRadius="12dp" app:cardElevation="4dp">
    <LinearLayout android:orientation="vertical" android:padding="12dp" ...>
        <ImageView android:id="@+id/img" android:layout_height="160dp" android:scaleType="centerCrop" .../>
        <TextView android:id="@+id/txtTitle" android:textStyle="bold" .../>
    </LinearLayout>
</com.google.android.material.card.MaterialCardView>
```

:::phone Item dạng CardView
appbar: Địa điểm
card: 🏯 | Đại Nội Huế | Thừa Thiên Huế
card: 🌲 | Hồ Xuân Hương | Đà Lạt
card: 🏮 | Phố cổ | Hội An
?: Bo góc 12dp, bóng đổ 4dp, margin 8dp quanh mỗi thẻ.
:::

> Item có chiều cao ngẫu nhiên (yêu cầu của đề Midterm) → dùng `StaggeredGridLayoutManager(2, StaggeredGridLayoutManager.VERTICAL)`.
???
Q: Ba hàm bắt buộc override của RecyclerView.Adapter là gì?
A: `onCreateViewHolder`, `onBindViewHolder`, `getItemCount`.
Q: Đổi danh sách từ dạng dọc sang lưới cần sửa gì?
A: Chỉ đổi LayoutManager: `GridLayoutManager(context, số_cột)`; adapter giữ nguyên.
Q: Vì sao nên gắn click trong `onBindViewHolder` (hoặc ViewHolder) thay vì trên RecyclerView?
A: RecyclerView không có `setOnItemClickListener`; mỗi item tự xử lý click qua view của nó.

@@ id: spinner-grid
sec: lists
title: Spinner, GridView & AutoComplete
week: W04
short: Ba widget dùng Adapter: Spinner chọn một giá trị (08.4), GridView lưới ảnh (08.5), AutoCompleteTextView gợi ý khi gõ (08.6).
tags: spinner gridview autocompletetextview dropdown suggestion
src: A08 – List-based widgets (p2) | w04-b/A08-UI - List-based widgets-p2.pdf
deep: A08 phần 2 · Spinner | w04-b/A08_p2_List_Based_Widgets_Advanced.html#spinner
deep: A08 phần 2 · GridView | w04-b/A08_p2_List_Based_Widgets_Advanced.html#gridview
deep: A08 phần 2 · AutoComplete | w04-b/A08_p2_List_Based_Widgets_Advanced.html#autocomplete
---
## Spinner — danh sách thả xuống (Ví dụ 08.4)
```kotlin
val classes = listOf("21CTT1", "21CTT2", "21CTT3")
val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, classes)
adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
spinner.adapter = adapter

spinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
    override fun onItemSelected(p: AdapterView<*>?, v: View?, pos: Int, id: Long) {
        selectedClass = classes[pos]
    }
    override fun onNothingSelected(p: AdapterView<*>?) {}
}
```

:::phone Spinner
== Đóng ==
appbar: Thêm sinh viên
text: Lớp
spinner: 21CTT1 @2
== Chạm để mở ==
appbar: Thêm sinh viên
text: Lớp
spinner: 21CTT1
dropdown: 21CTT1 | 21CTT2 | 21CTT3 @3
?: Danh sách xổ xuống dùng `simple_spinner_dropdown_item`.
== Chọn 21CTT2 ==
appbar: Thêm sinh viên
text: Lớp
spinner: 21CTT2
?: `onItemSelected(pos = 1)` → `selectedClass = "21CTT2"`.
:::


## GridView — lưới (Ví dụ 08.5)
```xml
<GridView android:id="@+id/grid" android:numColumns="3"
    android:horizontalSpacing="4dp" android:verticalSpacing="4dp"
    android:stretchMode="columnWidth"
    android:layout_width="match_parent" android:layout_height="match_parent"/>
```
```kotlin
grid.adapter = ImageAdapter(this, thumbnails)    // adapter riêng trả về ImageView trong getView()
grid.setOnItemClickListener { _, _, pos, _ -> showFullImage(thumbnails[pos]) }
```

:::phone GridView numColumns = 3
appbar: Ảnh
grid: 3 | 🏞️ 🌄 🌅 🏔️ 🌊 🌋 🏝️ 🌉 🗻 🌁 🏜️ 🌃
?: Mỗi ô do `getView()` của ImageAdapter trả về một ImageView.
:::


## AutoCompleteTextView — gợi ý khi gõ (Ví dụ 08.6)
```kotlin
val names = students.map { it.name }
val adapter = ArrayAdapter(this, android.R.layout.simple_dropdown_item_1line, names)
autoComplete.setAdapter(adapter)
autoComplete.threshold = 1                         // gõ 1 ký tự là gợi ý
autoComplete.setOnItemClickListener { _, _, pos, _ ->
    val name = adapter.getItem(pos)
    openStudent(students.first { it.name == name })
}
```

:::phone AutoCompleteTextView
== Gõ "Ng" ==
appbar: Tìm sinh viên
input: Tên | Ng|
dropdown: Nguyễn Thị Dung | Nguyễn Văn Hùng | Ngô Bảo Châu @2
keyboard:
?: `threshold = 1` nên gõ là gợi ý ngay; lọc các tên **bắt đầu bằng** chuỗi đã gõ.
== Chọn gợi ý ==
appbar: ← Nguyễn Thị Dung
big: 👩
h: Nguyễn Thị Dung
muted: 21CTT1 · 15/05/2003
?: `setOnItemClickListener` → `openStudent(...)` mở màn hình chi tiết.
:::

> Cả ba đều dùng chung ý tưởng **Adapter** đã học ở ListView. Homework v2 dùng **cả ba**: Spinner chọn lớp, AutoComplete tìm tên, Grid/Linear để đổi kiểu hiển thị.
???
Q: Spinner cần gọi thêm hàm gì để danh sách thả xuống hiển thị đẹp?
A: `adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)`.
Q: Thuộc tính `threshold` của AutoCompleteTextView là gì?
A: Số ký tự tối thiểu phải gõ trước khi hiện gợi ý.
