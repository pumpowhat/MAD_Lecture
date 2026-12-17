@@ id: webview
sec: network
title: WebView
week: W06
short: Nhúng trang web vào app — 3 chiến lược (Pure Android / External HTML / Mixed), quyền Internet, loadUrl, HTML nội bộ và các hàm thường dùng.
tags: webview webkit loadurl loaddata webviewclient javascript settings goback html assets mixed mode
src: A11 – Webkit p1 | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A11-User Interfaces - Webkit-p1.pdf
src: A11 – Webkit p2 | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A11-User Interfaces - Webkit-p2.pdf
deep: W06 · WebView: một vùng web trong app | w06-Figma+Web+LocalDB/index.html#webview
---
## 3 chiến lược thiết kế
| Chiến lược | Mô tả | Ưu | Nhược |
|---|---|---|---|
| **Pure Android** | app native dùng SDK | UI giàu, dùng hết phần cứng | phải viết lại cho iOS |
| **Pure External HTML** | web trên server, mở bằng trình duyệt | dễ port nhất | khó dùng tài nguyên máy |
| **Mixed mode** | một phần màn hình là HTML (cục bộ hoặc từ mạng) trong app native | cân bằng | phải quản lý cầu nối |

## WebView là gì?
Một **View** hiển thị trang web bằng engine **WebKit/Chromium**. Không có thanh địa chỉ hay nút điều hướng — bạn tự thêm nếu cần. Làm được: load/reload, back/forward, zoom, chạy JavaScript & CSS, trao đổi dữ liệu với Kotlin qua JavaScript Interface, tìm chữ trong trang…
```xml
<!-- AndroidManifest.xml -->
<uses-permission android:name="android.permission.INTERNET"/>
```

## Ví dụ 1 — Trang web từ URL
```kotlin
val web = findViewById<WebView>(R.id.webView)
web.settings.javaScriptEnabled = true
web.webViewClient = WebViewClient()          // mở link ngay trong WebView, không bật trình duyệt
btnGo.setOnClickListener { web.loadUrl(edtUrl.text.toString()) }

// Back trong lịch sử web trước khi thoát Activity
onBackPressedDispatcher.addCallback(this) {
    if (web.canGoBack()) web.goBack() else finish()
}
```

:::phone Ví dụ 1 khi chạy
== Nhập URL ==
appbar: WebView
inputbtn: https://fit.hcmus.edu.vn | Go @2
?: Bấm **Go** → `web.loadUrl(...)`.
== Trang đã tải ==
appbar: WebView
inputbtn: https://fit.hcmus.edu.vn | Go
h: Khoa CNTT
text: Tin tức · Đào tạo · Tuyển sinh
text: 🔗 Thông báo học vụ @3
?: Nhờ `webViewClient = WebViewClient()` nên trang hiện **ngay trong app**, không bật Chrome.
== Chạm một link ==
appbar: WebView
inputbtn: https://fit.hcmus.edu.vn | Go
h: Thông báo học vụ
text: Lịch thi giữa kỳ…
?: Bấm Back: `canGoBack()` đúng → `goBack()` về trang trước. Hết lịch sử mới `finish()`.
:::


## Ví dụ 2 — Trang HTML trong app
Đặt file vào `app/src/main/assets/` (New → Folder → Assets Folder):
```kotlin
web.loadUrl("file:///android_asset/student_info.html")
```

## Ví dụ 3 — HTML do app tự tạo
```kotlin
val html = """
    <html><body style="font-family:sans-serif">
      <h2>${student.name}</h2><p>Lớp: ${student.className}</p>
    </body></html>
""".trimIndent()
web.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null)
```

:::phone HTML do app tạo ra
appbar: ← Thông tin sinh viên
h: Nguyễn Văn A
text: Lớp: 21CTT1
?: Chuỗi HTML được ghép từ dữ liệu `student` rồi đưa thẳng vào WebView — đúng yêu cầu Homework v3.
:::

> Homework v3: "bấm vào (html link) thì mở màn hình thông tin sinh viên bằng html/webview" — chính là ví dụ 2/3.

## Các hàm thường dùng
| Hàm | Tác dụng |
|---|---|
| `loadUrl(url)` / `reload()` / `stopLoading()` | tải / tải lại / dừng |
| `goBack()`, `goForward()`, `canGoBack()` | lịch sử |
| `zoomIn()`, `zoomOut()`, `settings.builtInZoomControls` | phóng to |
| `findAllAsync(text)` | tìm chữ trong trang |
| `evaluateJavascript(js) { result -> }` | chạy JS, nhận kết quả |
| `clearHistory()`, `clearCache(true)` | xóa |
???
Q: Bấm link trong WebView lại mở Chrome, sửa thế nào?
A: Gán `webView.webViewClient = WebViewClient()`.
Q: Load file HTML đặt trong thư mục assets dùng URL nào?
A: `file:///android_asset/ten_file.html`.

@@ id: webview-js
sec: network
title: WebView ↔ JavaScript
week: W06
short: Cầu nối hai chiều: JavaScript gọi hàm Kotlin qua @JavascriptInterface, và Kotlin gọi JavaScript bằng evaluateJavascript.
tags: javascriptinterface addjavascriptinterface evaluatejavascript bridge webview js
src: A11 – Webkit p2 (Example 3–4) | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A11-User Interfaces - Webkit-p2.pdf
src: A11 – Webkit p3 (More example) | w06-Figma+Web+LocalDB/w06-Figma+Web+LocalDB/A11-User Interfaces - Webkit-p3-More example.pdf
deep: W06 · JavaScript ↔ Android: qua một cầu nối | w06-Figma+Web+LocalDB/index.html#bridge
---
## JavaScript → Kotlin
```kotlin
class WebAppInterface(private val context: Context) {
    @JavascriptInterface                                   // bắt buộc, nếu không JS không thấy hàm
    fun showToast(msg: String) {
        Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
    }
    @JavascriptInterface
    fun getStudentName(): String = "Nguyễn Văn A"
}

web.settings.javaScriptEnabled = true
web.addJavascriptInterface(WebAppInterface(this), "Android")   // tên đối tượng bên JS
web.loadUrl("file:///android_asset/page.html")
```
```html
<!-- assets/page.html -->
<button onclick="Android.showToast('Xin chào từ HTML!')">Gọi Android</button>
<script>
  document.title = Android.getStudentName();
</script>
```

:::phone JS gọi Kotlin
== Trang page.html ==
appbar: Nguyễn Văn A
text: (trang HTML trong assets)
button: Gọi Android @2
?: Tiêu đề lấy từ `Android.getStudentName()` — một hàm Kotlin.
== Bấm nút HTML ==
appbar: Nguyễn Văn A
text: (trang HTML trong assets)
button: Gọi Android
toast: Xin chào từ HTML!
?: Đây là Toast **native** của Android, được gọi từ JavaScript.
:::

:::seq Đường đi của một lần bấm
Người dùng | page.html (JS) | WebAppInterface (Kotlin) | Android UI
Người dùng -> page.html (JS): bấm "Gọi Android"
page.html (JS) -> WebAppInterface (Kotlin): Android.showToast('Xin chào từ HTML!')
WebAppInterface (Kotlin) -> Android UI: Toast.makeText(…).show()
:::


## Kotlin → JavaScript
```kotlin
web.evaluateJavascript("document.getElementById('name').innerText = 'Dung'") { result ->
    Log.i("web", "JS trả về: $result")
}
```

:::phone Kotlin sửa nội dung trang
== Trước ==
appbar: WebView
text: Tên: ???
button: (nút Android) Điền tên @2
== Sau evaluateJavascript ==
appbar: WebView
text: Tên: Dung
button: (nút Android) Điền tên
?: Kotlin gửi một đoạn JS vào trang; trang tự đổi `innerText`.
:::

~ HTML/JS > window.Android.fn() > @JavascriptInterface (Kotlin) > evaluateJavascript() > HTML/JS
! Hàm `@JavascriptInterface` chạy trên **thread nền** của WebView, không phải main thread. Muốn sửa UI phải dùng `runOnUiThread { }`.
! Chỉ bật `addJavascriptInterface` cho nội dung mình tin cậy — trang lạ có thể gọi các hàm này.
???
Q: Thiếu annotation nào thì JS không gọi được hàm Kotlin?
A: `@JavascriptInterface`.
Q: Trong JS gọi hàm thế nào sau khi `addJavascriptInterface(obj, "Android")`?
A: `Android.tenHam(...)` (hoặc `window.Android.tenHam(...)`).

@@ id: rest
sec: network
title: Web Service & REST
week: W07
short: Mô hình client–server, REST và RPC/SOAP, HTTP method GET/POST/PUT/DELETE, URL endpoint, mã trạng thái và JSON response.
tags: webservice rest restful soap rpc http get post put delete endpoint status code api client server
src: A15.1 – Webservices | w07-b-13Nov/A15.1-Webservices2.pdf
deep: Midterm guide · REST | w07-Midterm-Guide.html#k-rest
---
## Web Service là gì?
Một cơ chế để **máy tiêu thụ** (app) gọi chức năng trên **máy cung cấp** (server) qua mạng, độc lập hệ điều hành và ngôn ngữ. Một provider có nhiều **endpoint**. Ví dụ: thời tiết, tỉ giá, tin tức, chứng khoán.

**Lợi ích**: logic viết **một lần** trên server, gọi **nhiều lần** từ client; sửa server không cần cập nhật app; giảm chi phí bảo trì.

**Vì sao app cần?** Dữ liệu quá lớn hoặc thay đổi liên tục (tỉ giá ngay lúc này), hoặc cần sức tính toán vượt khả năng điện thoại (tìm đường đi ngắn nhất).

## REST vs RPC/SOAP
| | REST | RPC / SOAP |
|---|---|---|
| Gắn với | HTTP method + URL | gọi "thủ tục" từ xa |
| Định dạng | thường JSON | thường XML (phong bì SOAP) |
| Độ nặng | nhẹ, đơn giản | nặng, nhiều quy ước |
| Ví dụ | Google Maps API, Unsplash API | SOAP, CORBA, DCOM, Java RMI |

## Giải phẫu một lời gọi REST
```text
https://api.unsplash.com/search/photos?client_id=KEY&page=2&query=cat
└─ transport ┘└──── provider ───┘└── action ──┘└──────── arguments ────────┘
```

:::seq Một lời gọi REST
App (client) | api.unsplash.com
App (client) -> api.unsplash.com: GET /search/photos?query=cat&page=2&client_id=KEY
api.unsplash.com -> api.unsplash.com: kiểm tra client_id, tìm ảnh "cat"
api.unsplash.com --> App (client): 200 OK + JSON { "total": …, "results": [ … ] }
App (client) -> App (client): parse JSON → hiển thị lưới ảnh
:::

:::console Request / response trông như thế này
--> GET https://api.unsplash.com/search/photos?query=cat&page=2&client_id=KEY
<-- 200 OK (312 ms)
{
  "total": 10000,
  "total_pages": 334,
  "results": [
    { "id": "abc123", "width": 4000, "height": 6000,
      "urls": { "small": "https://images.unsplash.com/photo-…&w=400" } },
    …
  ]
}
// số liệu chỉ để minh họa
:::

| HTTP method | Ý nghĩa CRUD | Ví dụ |
|---|---|---|
| `GET` | đọc | `GET /students/5` |
| `POST` | tạo | `POST /students` (body JSON) |
| `PUT` / `PATCH` | cập nhật | `PUT /students/5` |
| `DELETE` | xóa | `DELETE /students/5` |

## Mã trạng thái
| Mã | Ý nghĩa |
|---|---|
| 200 OK / 201 Created | thành công |
| 400 Bad Request | gửi sai dữ liệu |
| 401 Unauthorized / 403 Forbidden | thiếu/sai API key, không có quyền |
| 404 Not Found | sai đường dẫn |
| 429 Too Many Requests | vượt giới hạn gọi (Unsplash: 50 lần/giờ ở bản demo) |
| 500 | lỗi server |

> Thử API trước khi code: dán URL vào trình duyệt hoặc dùng **Postman** để xem JSON trả về, rồi mới viết data class.
! Android cấm gọi mạng trên main thread (`NetworkOnMainThreadException`) — dùng Retrofit với `enqueue` hoặc coroutine.
???
Q: Lấy danh sách ảnh dùng HTTP method nào? Thêm sinh viên mới?
A: `GET` để lấy; `POST` để tạo mới.
Q: API trả mã 401, nguyên nhân thường gặp?
A: Thiếu hoặc sai API key / access token.
Q: Vì sao không đưa tỉ giá ngoại tệ vào code app?
A: Dữ liệu thay đổi liên tục; nên lấy từ web service để luôn mới mà không phải cập nhật app.

@@ id: retrofit
sec: network
title: Retrofit
week: W07
short: Thư viện gọi REST API kiểu khai báo: interface + @GET, Gson converter, Call.enqueue hoặc suspend; interceptor thêm header (đúng demo của thầy).
tags: retrofit okhttp gson converter interface get query path call enqueue callback suspend coroutine interceptor header
src: A15.1 – Webservices | w07-b-13Nov/A15.1-Webservices2.pdf
deep: W06 · Retrofit lấy dữ liệu | w06-Figma+Web+LocalDB/index.html#retrofit
deep: Midterm guide · Retrofit | w07-Midterm-Guide.html#k-retrofit
---
> Code mẫu: **w07-b-13Nov/02. RestAPIDemo-Retrofit.zip** (và `RealmAndRetrofit.zip` ở W06) — mở bằng Android Studio để chạy thử.

## Cài đặt
```kotlin
// build.gradle.kts (Module: app)
implementation("com.squareup.retrofit2:retrofit:2.11.0")
implementation("com.squareup.retrofit2:converter-gson:2.11.0")
implementation("com.squareup.okhttp3:logging-interceptor:4.12.0")
```
Và quyền `INTERNET` trong Manifest.

:::seq Retrofit làm giúp bạn những gì
MainActivity | Retrofit | OkHttp | Server | Gson
MainActivity -> Retrofit: getResources().enqueue(callback)
Retrofit -> OkHttp: dựng request GET …/codingResources
OkHttp -> Server: gửi HTTP trên thread nền
Server --> OkHttp: 200 OK + chuỗi JSON
OkHttp --> Gson: chuyển chuỗi JSON
Gson --> Retrofit: List<ResourceInfo>
Retrofit --> MainActivity: onResponse() trên main thread → adapter.update(list)
:::


## 1. Data class khớp với JSON
```kotlin
data class ResourceInfo(
    val id: String,
    val description: String,
    val url: String,
    val types: List<String>,
    val topics: List<String>,
    val levels: List<String>
)
```

## 2. Interface mô tả API
```kotlin
interface ApiInterface {
    @GET("codingResources")
    fun getResources(): Call<List<ResourceInfo>>

    companion object {
        const val BASE_URL = "https://api.sampleapis.com/codingresources/"   // phải kết thúc bằng "/"
        fun create(): ApiInterface = Retrofit.Builder()
            .baseUrl(BASE_URL)
            .addConverterFactory(GsonConverterFactory.create())    // JSON ↔ object
            .build()
            .create(ApiInterface::class.java)
    }
}
```

## 3. Gọi bất đồng bộ với `enqueue`
```kotlin
ApiInterface.create().getResources().enqueue(object : Callback<List<ResourceInfo>> {
    override fun onResponse(call: Call<List<ResourceInfo>>, response: Response<List<ResourceInfo>>) {
        if (response.isSuccessful) {
            val list = response.body().orEmpty()
            adapter.update(list)                      // callback chạy trên main thread
        } else Log.e("api", "HTTP ${response.code()}")
    }
    override fun onFailure(call: Call<List<ResourceInfo>>, t: Throwable) {
        Log.e("api", "Lỗi mạng: ${t.message}")
    }
})
```

:::phone Ba tình huống của enqueue
== Đang tải ==
appbar: Coding Resources
space: 60
center: ⏳ Đang tải…
?: `enqueue` trả về ngay; UI vẫn mượt trong lúc chờ mạng.
== onResponse — thành công ==
appbar: Coding Resources
item: 📘 | Kotlin Docs | Docs · beginner
item: 🎥 | Android Basics | Video · beginner
item: 📗 | Jetpack Compose | Course · intermediate
?: `response.isSuccessful` → `response.body()` là `List<ResourceInfo>` đã được Gson chuyển sẵn.
== onFailure — mất mạng ==
appbar: Coding Resources
space: 60
center: 📡 Không có kết nối
toast: Lỗi mạng: Unable to resolve host
?: Không có Internet hoặc sai tên miền → `onFailure`. (HTTP 404/500 vẫn vào `onResponse`, nhưng `isSuccessful = false`.)
:::


## Tham số & header
```kotlin
interface UnsplashApi {
    @GET("photos")
    suspend fun photos(@Query("page") page: Int, @Query("client_id") key: String): List<Photo>

    @GET("search/photos")
    suspend fun search(@Query("query") q: String, @Query("page") page: Int,
                       @Query("client_id") key: String): SearchResult

    @GET("users/{username}")
    suspend fun user(@Path("username") name: String): User
}

// Thêm header cho mọi request (như HttpHeaderInterceptor trong demo — Imgur cần "Authorization")
val client = OkHttpClient.Builder()
    .addInterceptor { chain ->
        chain.proceed(chain.request().newBuilder().addHeader("Authorization", "Client-ID $KEY").build())
    }
    .addInterceptor(HttpLoggingInterceptor().apply { level = HttpLoggingInterceptor.Level.BODY })
    .build()
```

:::console Logcat của HttpLoggingInterceptor
I/okhttp.OkHttpClient: --> GET https://api.imgur.com/3/account/nlhdung
I/okhttp.OkHttpClient: Authorization: Client-ID <KEY>
I/okhttp.OkHttpClient: --> END GET
I/okhttp.OkHttpClient: <-- 200 https://api.imgur.com/3/account/nlhdung (421ms)
I/okhttp.OkHttpClient: {"data":{"url":"nlhdung", …},"success":true,"status":200}
I/okhttp.OkHttpClient: <-- END HTTP
:::


## Dùng với coroutine (gọn hơn)
```kotlin
class PhotoViewModel : ViewModel() {
    val photos = MutableStateFlow<List<Photo>>(emptyList())
    fun load(page: Int) = viewModelScope.launch {
        try { photos.value = photos.value + api.photos(page, KEY) }
        catch (e: Exception) { /* hiện lỗi */ }
    }
}
```
! Demo của thầy có hàm `getUnsafeHttpClient()` bỏ qua kiểm tra chứng chỉ SSL — chỉ để thử nghiệm, **không dùng trong app thật**.
???
Q: `GsonConverterFactory` làm gì?
A: Tự chuyển JSON trong response thành object Kotlin (và object thành JSON khi gửi body).
Q: `baseUrl` thiếu dấu `/` cuối thì sao?
A: Retrofit ném `IllegalArgumentException: baseUrl must end in /`.
Q: Khác nhau giữa `@Query` và `@Path`?
A: `@Query` thêm `?key=value` vào URL; `@Path` thay vào chỗ `{name}` trong đường dẫn.
