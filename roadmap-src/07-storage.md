@@ id: files
sec: storage
title: Đọc/ghi File
week: W03–W04
short: Các loại bộ nhớ của Android, đọc file trong res/raw, ghi/đọc file riêng của app ở internal storage, và Device File Explorer.
tags: file internal external storage raw openfileoutput openfileinput filesdir device file explorer sd card
src: A12 – Files (Example 1–3, Appendix B) | w03/A12-Fonts, Resources, Files and Preferences.pdf
src: W4 Practice – Example 3 | w04-a/W4-Practice01-Example 3.pdf
deep: W03 · Chương 5: Storage | w03/index.html#ch5-storage
deep: W04 · File storage | w04-a/index.html#ch5-file-storage
---
## Các lựa chọn lưu trữ
| Loại | Dùng cho | Ai đọc được |
|---|---|---|
| **App-specific storage** (internal `filesDir`, external `getExternalFilesDir`) | file riêng của app | chỉ app (bị xóa khi gỡ app) |
| **Shared storage** (MediaStore, Downloads) | ảnh, video, tài liệu muốn chia sẻ | mọi app (cần quyền) |
| **Preferences** | cặp key–value nhỏ | chỉ app |
| **Database** (SQLite/Room, Realm) | dữ liệu có cấu trúc | chỉ app |
> Internal storage nhỏ nhưng **riêng tư** — nơi đặt dữ liệu nhạy cảm. External/SD card lớn hơn.

## Ví dụ 1 — Đọc file trong `res/raw`
Tạo thư mục **New → Folder → Raw Resources Folder**, thêm `my_text_file.txt`. File này **chỉ đọc**, đóng gói cùng APK.
```kotlin
fun readRawFile(): String =
    resources.openRawResource(R.raw.my_text_file)
        .bufferedReader()
        .use { it.readText() }        // use { } tự đóng stream
```

:::phone Hiển thị nội dung res/raw/my_text_file.txt
appbar: Raw file
text: Dòng 1: Xin chào từ file raw
text: Dòng 2: File này nằm trong APK
text: Dòng 3: Chỉ đọc, không ghi được
?: `openRawResource` trả về `InputStream`, `readText()` đọc hết thành một chuỗi rồi gán vào TextView.
:::


## Ví dụ 2–3 — Ghi & đọc file của app
```kotlin
private val FILE_NAME = "students.txt"

fun saveStudents(students: List<Student>) {
    openFileOutput(FILE_NAME, MODE_PRIVATE).bufferedWriter().use { w ->
        students.forEach { s -> w.write("${s.id};${s.name};${s.birthday};${s.className};${s.gender}\n") }
    }
}

fun loadStudents(): MutableList<Student> {
    val file = File(filesDir, FILE_NAME)
    if (!file.exists()) return mutableListOf()
    return file.readLines()
        .filter { it.isNotBlank() }
        .map { line ->
            val p = line.split(";")
            Student(p[0].toInt(), p[1], p[2], p[3], p[4])
        }.toMutableList()
}
```

:::console students.txt — mở bằng Device Explorer
1;Nguyễn Văn A;12/03/2004;21CTT1;Nam
2;Trần Thị B;05/11/2004;21CTT2;Nữ
3;Lê Văn C;23/07/2003;21CTT1;Nam
:::

:::pipe Một dòng trong file → một đối tượng
dòng đọc được (`readLines()`) | 1;Nguyễn Văn A;12/03/2004;21CTT1;Nam
`line.split(";")` | 1, Nguyễn Văn A, 12/03/2004, 21CTT1, Nam
`Student(p[0].toInt(), p[1], …)` | Student(id=1 · name=Nguyễn Văn A · className=21CTT1 …)
:::

- `MODE_PRIVATE`: ghi đè; `MODE_APPEND`: ghi tiếp vào cuối.
- File nằm ở `/data/data/<package>/files/students.txt`.
> Đây chính là phần "Save student's information using text file (with your own format)" của **Homework Student Management App**.

:::phone Dữ liệu sống sót sau khi tắt app solo
== Thêm sinh viên ==
appbar: Sinh viên
item: 👨 | Nguyễn Văn A | 21CTT1
item: 👩 | Trần Thị B | 21CTT2
toast: Đã lưu vào students.txt
?: Sau mỗi lần thêm / sửa / xóa → `saveStudents(students)` ghi lại toàn bộ file.
== Vuốt tắt app ==
space: 40
center: Màn hình chính (app đã bị tắt hẳn)
grid: 4 | 📞 💬 📷 🌐 ⚙️ 🎵 🗺️ 🎓
?: Biến trong RAM mất hết, nhưng file trong `filesDir` vẫn còn.
== Mở lại ==
appbar: Sinh viên
item: 👨 | Nguyễn Văn A | 21CTT1
item: 👩 | Trần Thị B | 21CTT2
?: `onCreate` gọi `loadStudents()` → đọc file → danh sách y như cũ.
:::


## Device File Explorer
Android Studio → **View → Tool Windows → Device Explorer** → `data/data/<package>/files/` để xem, tải về, xóa file do app tạo ra. Rất hữu ích để kiểm tra app đã ghi đúng chưa.

:::tree Device Explorer
data/data/com.example.studentapp/
  files/
    students.txt  ← openFileOutput("students.txt", …)
    students.json  ← bản v2
  shared_prefs/
    login.xml  ← getSharedPreferences("login", …)
  databases/
    customer_db  ← Room (SQLite)
:::


## Ảnh trong bộ nhớ máy (Practice W04)
Đọc ảnh của người dùng nên dùng **Photo Picker** (không cần quyền):
```kotlin
val pick = registerForActivityResult(ActivityResultContracts.PickMultipleVisualMedia()) { uris ->
    adapter.update(uris)            // hiển thị bằng GridView/RecyclerView
}
pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
```
! Định dạng file tự đặt (ví dụ ngăn cách bằng `;`) sẽ vỡ nếu dữ liệu chứa đúng ký tự đó. Cách bền hơn: lưu JSON.
???
Q: File trong `res/raw` có ghi được không?
A: Không — nó là tài nguyên chỉ đọc đóng gói trong APK. Muốn ghi phải dùng `openFileOutput` / `filesDir`.
Q: Gỡ app thì file trong `filesDir` còn không?
A: Không, app-specific storage bị xóa cùng app.

@@ id: prefs
sec: storage
title: SharedPreferences
week: W03
short: Lưu cài đặt và dữ liệu nhỏ dạng key–value: ghi bằng edit/apply, đọc với giá trị mặc định, ví dụ "ghi nhớ đăng nhập".
tags: sharedpreferences preferences key value apply commit settings remember login datastore
src: A12 – Preferences (Example 4) | w03/A12-Fonts, Resources, Files and Preferences.pdf
deep: W03 · Chương 6: SharedPreferences (có playground) | w03/index.html#ch6-sharedprefs
---
## Khi nào dùng?
Dữ liệu **nhỏ, kiểu nguyên thủy**: cài đặt (theme, ngôn ngữ), cờ "đã xem hướng dẫn", tên đăng nhập đã nhớ, điểm cao. **Không** dùng cho danh sách lớn hay dữ liệu có cấu trúc (dùng database).

## Ghi và đọc
```kotlin
val prefs = getSharedPreferences("my_settings", MODE_PRIVATE)

// Ghi
prefs.edit()
    .putString("username", "dung")
    .putBoolean("remember", true)
    .putInt("launchCount", prefs.getInt("launchCount", 0) + 1)
    .apply()                       // apply: ghi bất đồng bộ; commit(): đồng bộ, trả về Boolean

// Đọc — luôn có giá trị mặc định
val name = prefs.getString("username", "") ?: ""
val remember = prefs.getBoolean("remember", false)

// Xóa
prefs.edit().remove("username").apply()
prefs.edit().clear().apply()
```
Hỗ trợ: `String`, `Int`, `Long`, `Float`, `Boolean`, `Set<String>`.

## Ví dụ: ghi nhớ đăng nhập
```kotlin
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    setContentView(R.layout.activity_login)
    val prefs = getSharedPreferences("login", MODE_PRIVATE)
    if (prefs.getBoolean("remember", false)) {
        edtUser.setText(prefs.getString("user", ""))
        chkRemember.isChecked = true
    }
    btnLogin.setOnClickListener {
        prefs.edit().putBoolean("remember", chkRemember.isChecked)
            .putString("user", if (chkRemember.isChecked) edtUser.text.toString() else "")
            .apply()
    }
}
```

:::phone Ghi nhớ đăng nhập
== Lần đầu ==
appbar: Đăng nhập
input: Tên đăng nhập | dung
password: Mật khẩu | ••••••••
check: x | Ghi nhớ đăng nhập
button: Đăng nhập @2
?: Bấm Đăng nhập → ghi `remember = true`, `user = "dung"`.
== Tắt app, mở lại ==
appbar: Đăng nhập
input: Tên đăng nhập | dung
password: Mật khẩu |
check: x | Ghi nhớ đăng nhập
button: Đăng nhập
?: `onCreate` đọc `getBoolean("remember", false)` = true → điền sẵn tên và tick ô.
:::

> File được lưu dạng XML ở `/data/data/<package>/shared_prefs/login.xml` — mở bằng Device File Explorer để xem.

:::console shared_prefs/login.xml
<?xml version='1.0' encoding='utf-8' standalone='yes' ?>
<map>
    <boolean name="remember" value="true" />
    <string name="user">dung</string>
</map>
:::

! Không lưu mật khẩu dạng văn bản thuần trong SharedPreferences.
???
Q: Khác nhau giữa `apply()` và `commit()`?
A: `apply()` ghi bất đồng bộ, không trả kết quả; `commit()` ghi đồng bộ và trả về true/false (có thể chặn UI thread).
Q: Đọc một key chưa từng được ghi thì sao?
A: Trả về giá trị mặc định truyền vào (ví dụ `getInt("x", 0)` → 0).

@@ id: json
sec: storage
title: JSON
week: W04
short: Định dạng trao đổi dữ liệu phổ biến nhất — cấu trúc object/array lồng nhau, decode/deserialize bằng kotlinx.serialization.
tags: json kotlinx serialization serializable serialname decodefromstring encodetostring gson parse
src: A13.1 – Local databases: XML and JSON (p1) | w04-b/A13.1-Local databases-xml and json-p1.pdf
deep: W06 · JSON là định dạng, chưa phải database | w06-Figma+Web+LocalDB/index.html#json
---
## JSON gồm 2 cấu trúc
- **Object**: tập cặp `"tên": giá trị` trong `{ }` (như Map / data class).
- **Array**: danh sách có thứ tự trong `[ ]`.
```json
{
  "id": "0001",
  "type": "donut",
  "name": "Cake",
  "image":     { "url": "images/0001.jpg", "width": 200, "height": 200 },
  "thumbnail": { "url": "images/thumbnails/0001.jpg", "width": 32, "height": 32 }
}
```

:::tree Cấu trúc của JSON trên
{ } object
  "id": "0001"
  "type": "donut"
  "name": "Cake"
  "image": { } object lồng  ← sẽ thành PictureInfo
    "url": "images/0001.jpg"
    "width": 200
    "height": 200
  "thumbnail": { } object lồng  ← cũng là PictureInfo
    "url": "images/thumbnails/0001.jpg"
    "width": 32 · "height": 32
:::

JSON nhẹ hơn, dễ đọc hơn XML, độc lập ngôn ngữ — là định dạng trả về của hầu hết REST API.

## Decoding & Deserialization
- **Decoding**: phân tích chuỗi JSON thành cấu trúc dữ liệu nguyên thủy.
- **Deserialization**: biến cấu trúc đó thành **đối tượng Kotlin**. Chiều ngược lại là **serialization**.

## kotlinx.serialization (cách trong slide)
```kotlin
// build.gradle.kts (Module: app)
plugins { id("org.jetbrains.kotlin.plugin.serialization") }
dependencies { implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.6.3") }
```
```kotlin
@Serializable
data class PictureInfo(val url: String, val width: Int, val height: Int)

@Serializable
data class CakeInfo(
    @SerialName("id") val idCake: String,      // tên trong JSON khác tên property
    val type: String,
    val name: String,
    val image: PictureInfo,
    val thumbnail: PictureInfo
)

val json = Json { ignoreUnknownKeys = true }
val cake: CakeInfo = json.decodeFromString(jsonString)          // JSON → object
val text: String = json.encodeToString(cake)                     // object → JSON
val cakes: List<CakeInfo> = json.decodeFromString(arrayString)   // mảng JSON
```

:::pipe Hai chiều chuyển đổi
chuỗi JSON (String) | {"id":"0001" "type":"donut" "name":"Cake" …}
`json.decodeFromString<CakeInfo>(…)` | CakeInfo(idCake=0001 · name=Cake · image=PictureInfo(…))
`cake.image.width` | 200
`json.encodeToString(cake)` | {"id":"0001" "type":"donut" …} — "idCake" được đổi lại thành "id"
:::


## Lưu danh sách sinh viên bằng JSON (Homework v2)
```kotlin
fun save(list: List<Student>) = File(filesDir, "students.json").writeText(Json.encodeToString(list))
fun load(): List<Student> = File(filesDir, "students.json")
    .takeIf { it.exists() }?.readText()?.let { Json.decodeFromString(it) } ?: emptyList()
```
> Cách khác (dùng trong demo Retrofit của thầy): thư viện **Gson** — `Gson().fromJson(text, CakeInfo::class.java)`.
???
Q: Phân biệt decoding và deserialization?
A: Decoding là phân tích chuỗi thành dữ liệu nguyên thủy giữ nguyên cấu trúc; deserialization là chuyển dữ liệu đó thành đối tượng.
Q: JSON có key `"id"` nhưng muốn property tên `idCake`, làm sao?
A: Dùng `@SerialName("id") val idCake: String`.
Q: API trả thêm trường lạ làm app crash khi parse, sửa thế nào?
A: Tạo `Json { ignoreUnknownKeys = true }`.

@@ id: xml-parse
sec: storage
title: Xử lý XML (SAX & DOM)
week: W06
short: Đọc dữ liệu XML theo hai cách: SAX/XmlPullParser duyệt theo sự kiện, và W3C DOM dựng cả cây trong bộ nhớ.
tags: xml sax dom xmlpullparser w3c parse element tag
src: A13.1 – Local databases: XML and JSON (p2) | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A13.1-Local databases-xml and json-p2.pdf
deep: W06 · XML: từ ký tự đến đối tượng | w06-Figma+Web+LocalDB/index.html#xml
---
## XML Data
XML mô tả dữ liệu bằng **thẻ** lồng nhau, có thuộc tính. Vẫn gặp trong RSS, file cấu hình, dữ liệu GPS (GPX), và chính layout Android.
```xml
<students>
    <student id="1"><name>Nguyễn Văn A</name><class>21CTT1</class></student>
    <student id="2"><name>Trần Thị B</name><class>21CTT2</class></student>
</students>
```

## Hai cách xử lý
| | SAX / XmlPullParser | W3C DOM |
|---|---|---|
| Cách đọc | duyệt **tuần tự**, phát sự kiện START_TAG / TEXT / END_TAG | nạp **cả cây** vào bộ nhớ |
| Bộ nhớ | rất ít | tỉ lệ với kích thước file |
| Truy cập ngẫu nhiên | không | có (`getElementsByTagName`) |
| Hợp với | file lớn, chỉ cần đọc một lần | file nhỏ, cần tìm/sửa nhiều chỗ |

## SAX-style với XmlPullParser
```kotlin
fun parseStudents(input: InputStream): List<Student> {
    val result = mutableListOf<Student>()
    val parser = Xml.newPullParser().apply { setInput(input, null) }
    var id = 0; var name = ""; var cls = ""; var tag = ""
    while (parser.eventType != XmlPullParser.END_DOCUMENT) {
        when (parser.eventType) {
            XmlPullParser.START_TAG -> {
                tag = parser.name
                if (tag == "student") id = parser.getAttributeValue(null, "id").toInt()
            }
            XmlPullParser.TEXT -> when (tag) { "name" -> name = parser.text; "class" -> cls = parser.text }
            XmlPullParser.END_TAG -> { if (parser.name == "student") result += Student(id, name, cls); tag = "" }
        }
        parser.next()
    }
    return result
}
```

:::console Các sự kiện parser lần lượt gặp
START_DOCUMENT
START_TAG  <students>
START_TAG  <student id="1">     → id = 1
START_TAG  <name>
TEXT       "Nguyễn Văn A"       → name = "Nguyễn Văn A"
END_TAG    </name>
START_TAG  <class>
TEXT       "21CTT1"             → cls = "21CTT1"
END_TAG    </class>
END_TAG    </student>           → result += Student(1, "Nguyễn Văn A", "21CTT1")
START_TAG  <student id="2">     → … lặp lại
END_TAG    </students>
END_DOCUMENT                    → thoát vòng while
:::


## W3C DOM
```kotlin
val doc = DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(input)
val nodes = doc.getElementsByTagName("student")
for (i in 0 until nodes.length) {
    val el = nodes.item(i) as Element
    val id = el.getAttribute("id")
    val name = el.getElementsByTagName("name").item(0).textContent
}
```

:::tree DOM: cả cây nằm sẵn trong bộ nhớ
Document
  <students>
    <student id="1">  ← nodes.item(0)
      <name> "Nguyễn Văn A"
      <class> "21CTT1"
    <student id="2">  ← nodes.item(1)
      <name> "Trần Thị B"
      <class> "21CTT2"
:::

> Ví dụ trong slide (tham khảo Victor Matos, Cleveland State University) đọc file XML đặt trong `res/xml/` hoặc `res/raw/`.
???
Q: File XML 200MB nên dùng SAX hay DOM?
A: SAX/XmlPullParser — duyệt tuần tự, không nạp cả cây vào RAM.
Q: Ba sự kiện chính của XmlPullParser?
A: `START_TAG`, `TEXT`, `END_TAG` (cùng START_DOCUMENT / END_DOCUMENT).

@@ id: sqlite-room
sec: storage
title: SQLite & Room
week: W07
short: SQLite là CSDL quan hệ có sẵn trong Android; Room bọc SQLite với Entity, DAO, Database — kiểm tra SQL lúc biên dịch.
tags: sqlite room entity dao database query insert update delete primarykey columninfo ksp kapt livedata flow
src: A13.2 – Local databases: SQLite | w07-a-LocalDB2_13Nov/A13.2-Local databases-Sqlite.pdf
---
## SQLite
- CSDL quan hệ **nhúng**, lưu thành một file trên máy; có sẵn trong Android (`android.database.sqlite`).
- Không cần kết nối như JDBC/ODBC; hỗ trợ đầy đủ SQL: bảng, khóa chính, join, transaction.

## Vì sao dùng Room?
Room là lớp trừu tượng trên SQLite:
- **Kiểm tra SQL lúc biên dịch** — sai tên bảng/cột là báo lỗi build, không crash lúc chạy.
- Bớt code lặp (không phải tự viết cursor, ContentValues).
- **Ánh xạ object** — bảng ↔ class Kotlin bằng annotation.
- Tích hợp **LiveData / Flow** — UI tự cập nhật khi dữ liệu đổi.

## 3 thành phần
~ Entity (bảng) > DAO (truy vấn) > RoomDatabase (điểm truy cập) > Repository / ViewModel

:::stack Các tầng khi dùng Room
Activity / ViewModel | Gọi dao.insert(...), quan sát dao.getAll()
DAO (@Dao) | Interface: @Insert, @Update, @Delete, @Query("SELECT …")
RoomDatabase (@Database) | Tạo DAO, quản lý version và migration
SQLite | File customer_db trong /data/data/<package>/databases/
:::

```kotlin
// build.gradle.kts: plugins { id("com.google.devtools.ksp") }
// implementation("androidx.room:room-runtime:2.6.1"); implementation("androidx.room:room-ktx:2.6.1")
// ksp("androidx.room:room-compiler:2.6.1")

@Entity(tableName = "customers")
data class Customer(
    @PrimaryKey(autoGenerate = true) @ColumnInfo(name = "customerId") val id: Int = 0,
    @ColumnInfo(name = "customerName") val name: String,
    val address: String
)

@Dao
interface CustomerDao {
    @Insert suspend fun insert(c: Customer)
    @Update suspend fun update(c: Customer)
    @Delete suspend fun delete(c: Customer)
    @Query("SELECT * FROM customers ORDER BY customerName")
    fun getAll(): Flow<List<Customer>>
    @Query("SELECT * FROM customers WHERE customerName LIKE '%' || :q || '%'")
    suspend fun search(q: String): List<Customer>
}

@Database(entities = [Customer::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun customerDao(): CustomerDao
    companion object {
        @Volatile private var INSTANCE: AppDatabase? = null
        fun get(context: Context): AppDatabase = INSTANCE ?: synchronized(this) {
            INSTANCE ?: Room.databaseBuilder(context.applicationContext,
                AppDatabase::class.java, "customer_db").build().also { INSTANCE = it }
        }
    }
}
```

## Sử dụng
```kotlin
val dao = AppDatabase.get(this).customerDao()
lifecycleScope.launch {
    dao.insert(Customer(name = "Dung", address = "HCMC"))
    dao.getAll().collect { list -> adapter.update(list) }      // tự chạy lại khi bảng thay đổi
}
```

:::seq Một lần thêm khách hàng
Activity | CustomerDao | Room | SQLite
Activity -> CustomerDao: insert(Customer("Dung", "HCMC")) trong coroutine
CustomerDao -> Room: chạy code Room sinh ra lúc build
Room -> SQLite: INSERT INTO customers (customerName, address) VALUES (…)
SQLite --> Room: bảng customers thay đổi
Room --> Activity: Flow getAll() phát list mới → adapter.update(list)
:::

Bảng `customers` lúc này (xem bằng **App Inspection → Database Inspector** trong Android Studio):

| customerId | customerName | address |
|---|---|---|
| 1 | Dung | HCMC |
| 2 | An | Hà Nội |
| 3 | Bình | Đà Nẵng |

| Annotation | Ý nghĩa |
|---|---|
| `@Entity(tableName=…)` | class là một bảng |
| `@PrimaryKey(autoGenerate = true)` | khóa chính tự tăng |
| `@ColumnInfo(name=…)` | đặt tên cột khác tên property |
| `@NonNull` / kiểu không-null | cột không được null |
| `@Ignore` | không lưu property này |
! Room **không cho** truy vấn trên main thread (crash `IllegalStateException`). Dùng hàm `suspend` + coroutine, hoặc trả về `Flow`/`LiveData`.

:::console Logcat — gọi dao trên main thread
E/AndroidRuntime: FATAL EXCEPTION: main
E/AndroidRuntime: java.lang.IllegalStateException: Cannot access database on the main thread since it may potentially lock the UI for a long period of time.
:::

! Đổi cấu trúc Entity mà không tăng `version` + migration → crash khi mở DB. Lúc phát triển có thể dùng `.fallbackToDestructiveMigration()`.
???
Q: Ba thành phần chính của Room là gì?
A: Entity (bảng), DAO (các hàm truy vấn), Database (lớp `RoomDatabase` tạo DAO).
Q: Ưu điểm lớn nhất của Room so với SQLite thuần?
A: Kiểm tra câu SQL ngay lúc biên dịch, ánh xạ object tự động, bớt code lặp, tích hợp LiveData/Flow.
Q: Vì sao gọi `dao.insert()` trong `onClick` bị crash?
A: Room cấm truy vấn trên main thread; phải gọi trong coroutine (`lifecycleScope.launch { }`) với hàm `suspend`.

@@ id: realm
sec: storage
title: Realm
week: W06
short: CSDL hướng đối tượng cho mobile — model là RealmObject, mở realm bằng RealmConfiguration, ghi trong writeBlocking, truy vấn bằng query.
tags: realm realmobject realmconfiguration writeblocking copytorealm query find delete offline
src: A13.3 – Local databases: Realm | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A13.3-Local databases-Realm.key.pdf
deep: W06 · Realm: biến object thành dữ liệu bền vững | w06-Figma+Web+LocalDB/index.html#realm
---
## Vì sao Realm?
- **Hướng đối tượng**: lưu thẳng object Kotlin, không cần ORM hay viết SQL.
- **Offline-first**: dữ liệu lưu trên đĩa, app chạy tốt khi mất mạng.
- **Cho mobile**: nhẹ, nhanh, tiết kiệm bộ nhớ và pin; có cho Kotlin, Swift, Java, C#, JS.

## Cài đặt
```kotlin
// build.gradle.kts (Project)
plugins { id("io.realm.kotlin") version "1.16.0" apply false }

// build.gradle.kts (Module: app)
plugins { id("io.realm.kotlin") }
dependencies {
    implementation("io.realm.kotlin:library-base:1.16.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.7.0")
}
```

## Ví dụ 1 (đúng code demo của thầy)
```kotlin
class Person : RealmObject {
    var name: String = "Foo"
    var dog: Dog? = null
}
class Dog : RealmObject {
    var name: String = ""
    var age: Int = 0
}

lateinit var realm: Realm
fun openDatabase() {
    val config = RealmConfiguration.Builder(setOf(Person::class, Dog::class))
        .name("HD_REALM_NAME")          // không đặt thì dùng "default.realm"
        .build()
    realm = Realm.open(config)
    Log.i("hdlog", realm.configuration.path)   // /data/user/0/<package>/files/HD_REALM_NAME
}

fun writePerson() {
    val person = Person().apply { name = "Dung Nguyen"; dog = Dog().apply { name = "Fido"; age = 2 } }
    realm.writeBlocking { copyToRealm(person) }          // mọi thay đổi phải trong transaction
}
```

:::console Logcat (code demo của thầy có thêm Log.i)
I/hdlog: /data/user/0/com.hd.realmdemo/files/HD_REALM_NAME
I/hdlog: Wrote Dung Nguyen
:::

:::tree Dữ liệu trong realm "HD_REALM_NAME"
Person
  name = "Dung Nguyen"
  dog → Dog  ← liên kết object, không cần khóa ngoại
    name = "Fido"
    age = 2
:::


## Truy vấn, sửa, xóa
```kotlin
val all: RealmResults<Person> = realm.query<Person>().find()
val dungs = realm.query<Person>("name BEGINSWITH $0", "Dung").find()
val puppies = realm.query<Dog>("age < $0", 3).find()

realm.writeBlocking {
    query<Person>("name == $0", "Dung Nguyen").first().find()?.dog?.age = 3     // sửa
    delete(query<Dog>("age > $0", 10).find())                                    // xóa
}

// Lắng nghe thay đổi (Flow)
lifecycleScope.launch { realm.query<Person>().asFlow().collect { changes -> adapter.update(changes.list) } }
```

:::console Kết quả các truy vấn (với dữ liệu ở trên)
all.size            → 1
dungs.map { it.name }   → [Dung Nguyen]
puppies.map { it.name } → [Fido]        // age = 2 < 3
// sau khối write: Fido.age = 3, không có Dog nào > 10 tuổi nên không xóa gì
:::

| | Room / SQLite | Realm |
|---|---|---|
| Mô hình | bảng, SQL | object |
| Định nghĩa | Entity + DAO + Database | class kế thừa `RealmObject` |
| Ghi | hàm `@Insert` (suspend) | `realm.write { }` / `writeBlocking { }` |
> Homework v3 cho chọn **SQLite hoặc Realm** để thay file text lưu sinh viên.
???
Q: Mọi thao tác ghi trong Realm phải đặt ở đâu?
A: Trong transaction `realm.write { }` hoặc `realm.writeBlocking { }`.
Q: Mở realm cần khai báo gì trong `RealmConfiguration.Builder`?
A: Tập các class model (schema), ví dụ `setOf(Person::class, Dog::class)`, có thể kèm `.name(...)`.
