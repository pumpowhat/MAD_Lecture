@@ id: printing-custom-documents
sec: device-services
title: Printing & Custom Document Printing
week: Mở rộng
short: Từ WebView tới PrintDocumentAdapter: hiểu layout theo khổ giấy, tạo PDF bằng Canvas, chọn PageRange, hủy và đóng tài nguyên.
tags: printing printmanager printdocumentadapter onlayout onwrite printedpdfdocument canvas pagerange pdf cancellation
---
## In tài liệu là một pipeline
Android Print Framework nhận nội dung từ app và đưa người dùng tới giao diện chọn máy in, khổ giấy hoặc lưu PDF. App không nên tự coi kích thước màn hình là kích thước trang in. Với biểu mẫu đơn giản, có thể in HTML; khi cần đặt chính xác header, footer, số trang, dùng custom adapter.

:::seq Ai làm gì trong một lần in?
Người dùng | Print Framework | Adapter
Người dùng -> Print Framework: Chọn In
Print Framework -> Adapter: onLayout(attributes)
Adapter --> Print Framework: Thông tin và số trang
Người dùng -> Print Framework: Đổi khổ giấy / chọn trang
Print Framework -> Adapter: onLayout lại nếu cần
Print Framework -> Adapter: onWrite(pageRanges, destination)
Adapter --> Print Framework: PDF + callback kết thúc
:::

## Cách 1: in HTML từ WebView
Đợi nội dung tải xong, giữ WebView còn sống trong lúc tạo tài liệu. Ví dụ dưới dùng HTML mẫu tin cậy; nếu ghép tên/nội dung người dùng, phải escape HTML.
```kotlin
// Trong Activity; webView đã được khởi tạo và giữ bằng field/binding.
webView.webViewClient = object : WebViewClient() {
    private var started = false
    override fun onPageFinished(view: WebView, url: String?) {
        if (started) return // tránh mở nhiều job trong ví dụ
        started = true
        val manager = getSystemService(Context.PRINT_SERVICE) as PrintManager
        manager.print(
            "Báo cáo sinh viên",
            view.createPrintDocumentAdapter("students"),
            PrintAttributes.Builder().build()
        )
    }
}
webView.loadDataWithBaseURL(
    null, "<html><body><h1>Sinh viên</h1><p>An, Bình</p></body></html>",
    "text/HTML", "UTF-8", null
)
```

## Cách 2: custom adapter và hợp đồng callback
| Callback | Việc của app | Kết thúc bằng |
|---|---|---|
| onLayout | Dựa trên PrintAttributes tính nội dung/trang | onLayoutFinished, Failed hoặc Cancelled |
| onWrite | Vẽ/ghi PDF các trang được yêu cầu vào destination | onWriteFinished, Failed hoặc Cancelled |
| onFinish | Thu dọn tài nguyên của phiên in | Không gọi lại callback write/layout |

`onLayout` có thể được gọi lại khi người dùng đổi khổ giấy. `onWrite` cũng có thể gọi nhiều lần; không giả định mỗi job chỉ ghi một lần. Mọi nhánh cần gọi **đúng một** callback kết thúc tương ứng. Phần render/write nặng nên giao worker và tôn trọng CancellationSignal.

```kotlin
// Trích đoạn render trang sau khi onLayout đã lưu PrintAttributes hợp lệ.
// Đây là lõi vẽ PDF, không phải toàn bộ PrintDocumentAdapter.
fun drawPage(pdf: PrintedPdfDocument, pageIndex: Int, title: String) {
    val page = pdf.startPage(pageIndex) // chỉ số zero-based
    val paint = Paint().apply { textSize = 18f; color = Color.BLACK }
    val bounds = pdf.pageContentRect // vùng sau khi trừ lề
    page.canvas.drawText(title, bounds.left.toFloat(), bounds.top + 24f, paint)
    paint.textSize = 10f
    page.canvas.drawText(
        "Trang ${pageIndex + 1}", bounds.left.toFloat(), bounds.bottom - 12f, paint
    )
    pdf.finishPage(page)
}
// Trong worker của onWrite: kiểm tra cancel trước mỗi trang, chỉ vẽ
// các index nằm trong PageRange yêu cầu; pdf.writeTo(outputStream).
// Luôn đóng stream/document; callback báo đúng các trang đã ghi.
```

:::phone solo Thay đổi khổ giấy và phạm vi in
== A4 ==
appbar: Print preview
h: Báo cáo — A4 dọc
text: onLayout → tính được 3 trang
button: Đổi sang A5 @2
?: Hình điện thoại mô phỏng preview hệ thống, không phải bản PDF thật.
== A5 ==
appbar: Print preview
h: Báo cáo — A5 dọc
text: onLayout lại → 5 trang
button: Chọn trang 2–3 @3
?: Số trang là ví dụ; trong app thật phụ thuộc font, lề và cách ngắt dòng.
== Chọn trang ==
appbar: Print preview
h: Phạm vi: 2–3
text: PageRange: index 1..2
button: Ghi PDF @4
obutton: Hủy @5
?: PageRange API zero-based; số trang người đọc thấy thường bắt đầu bằng 1.
== Hoàn tất ghi ==
appbar: Print preview
result: PDF đã gửi framework
text: onWriteFinished(các trang đã ghi)
?: Hoàn tất ghi dữ liệu không đồng nghĩa máy in vật lý đã in xong.
== Hủy ==
appbar: Print preview
result: onWriteCancelled()
text: Dừng render, đóng tài nguyên
?: Không gọi thêm onWriteFinished cho cùng lần onWrite đã báo hủy.
:::

## Practical: báo cáo sinh viên nhiều trang
1. In HTML mẫu trước, thử Save as PDF và mở file kiểm tra chữ tiếng Việt.
2. Với custom adapter, tạo 50 dòng, tính số dòng/trang theo vùng nội dung; xuống dòng bằng StaticLayout hoặc bộ dàn trang phù hợp, không để drawText vượt lề.
3. Thử A4/A5, dọc/ngang, trang 2–3, hủy giữa chừng và lỗi ghi. Header/footer không đè nội dung.
4. Đối chiếu số trang trong PrintDocumentInfo với PDF thực tế; không luôn trả ALL_PAGES nếu chỉ ghi một phần tài liệu.

## Nguồn đọc
[Printing HTML](https://developer.android.com/training/printing/html-docs) hướng dẫn WebView adapter. [Custom documents](https://developer.android.com/training/printing/custom-docs) mô tả đo layout, Canvas và PDF. [PrintDocumentAdapter API](https://developer.android.com/reference/android/print/PrintDocumentAdapter) quy định callback và cancellation.
???
Q: onLayout chỉ chạy một lần khi bấm In?
A: Không. Có thể chạy lại khi PrintAttributes thay đổi; số trang phải được tính lại theo cấu hình mới.
Q: Người dùng chọn trang 2–3 tương ứng PageRange index nào?
A: Index 1..2 vì API đánh số trang từ 0.
Q: onWriteFinished có nghĩa giấy đã ra khỏi máy in?
A: Không. Nó báo app đã ghi tài liệu cho framework; trạng thái job in là bước khác.

@@ id: biometric-authentication
sec: device-services
title: Biometric Authentication
week: Mở rộng
short: Dùng AndroidX BiometricPrompt đúng vòng đời, kiểm tra khả năng thiết bị, phân biệt quét thất bại/lỗi kết thúc và bảo vệ khóa bằng Keystore.
tags: biometric authentication fingerprint face biometricprompt biometricmanager canauthenticate keystore cryptoobject strong credential
---
## App thực sự nhận được gì?
Sinh trắc học dùng để xác thực người dùng trên thiết bị qua UI hệ thống. App nhận kết quả; **không nhận ảnh vân tay hay mẫu khuôn mặt**. Một lần xác thực cục bộ cũng không tự tạo phiên đăng nhập backend và không thay kiểm tra quyền của server.

## Kiểm tra trước khi mở prompt
Cần AndroidX Biometric; thêm permission thường `USE_BIOMETRIC` vào manifest. Ví dụ chọn **BIOMETRIC_STRONG** và nút Hủy; Activity là FragmentActivity/AppCompatActivity. `showMessage()` và `openLocalScreen()` là các hàm UI của app.
```xml
<uses-permission android:name="android.permission.USE_BIOMETRIC" />
```
```kotlin
// Khởi tạo prompt trong onCreate(), không tạo lại mỗi lần chạm nút.
val authenticators = BiometricManager.Authenticators.BIOMETRIC_STRONG
val prompt = BiometricPrompt(
    this, ContextCompat.getMainExecutor(this),
    object : BiometricPrompt.AuthenticationCallback() {
        override fun onAuthenticationSucceeded(
            result: BiometricPrompt.AuthenticationResult
        ) { openLocalScreen() }
        override fun onAuthenticationFailed() {
            showMessage("Chưa nhận diện được, hãy thử lại")
        }
        override fun onAuthenticationError(code: Int, message: CharSequence) {
            showMessage(message.toString())
        }
    }
)
val info = BiometricPrompt.PromptInfo.Builder()
    .setTitle("Mở báo cáo cá nhân")
    .setAllowedAuthenticators(authenticators)
    .setNegativeButtonText("Hủy")
    .build()
// Trong listener của nút mở:
if (BiometricManager.from(this).canAuthenticate(authenticators)
    == BiometricManager.BIOMETRIC_SUCCESS) {
    prompt.authenticate(info)
} else {
    showMessage("Thiết bị chưa sẵn sàng cho xác thực mạnh")
}
```

:::phone solo Các nhánh xác thực
== Kiểm tra ==
appbar: Báo cáo cá nhân
h: canAuthenticate(STRONG)
button: Thiết bị sẵn sàng @2
obutton: Chưa đăng ký sinh trắc @5
?: Ứng dụng thật cần phân biệt không có phần cứng, chưa đăng ký và phần cứng tạm thời không khả dụng.
== Prompt ==
appbar: Xác thực hệ thống
h: Chạm cảm biến
button: Nhận diện sai @3
obutton: Nhận diện đúng @4
?: Đây là hình mô phỏng cho học tập; không đọc cảm biến trên trình duyệt.
== Chưa khớp ==
appbar: Xác thực hệ thống
h: Hãy thử lại
button: Quét lại @2
?: onAuthenticationFailed thường không kết thúc phiên; prompt có thể tiếp tục chờ.
== Thành công ==
appbar: Báo cáo cá nhân
result: Đã xác thực cục bộ
?: onAuthenticationSucceeded cho phép tiếp tục luồng tương ứng. Thao tác nhạy cảm nên gắn với cryptographic operation khi cần.
== Chưa đăng ký ==
appbar: Báo cáo cá nhân
h: Chưa có sinh trắc học
text: Hướng dẫn mở cài đặt đăng ký
?: Không lặp prompt liên tục; cho người dùng lối đi phù hợp với chính sách của app.
:::

## Từ prompt tới bảo vệ dữ liệu
| Mức bảo vệ | Cách hiểu | Giới hạn |
|---|---|---|
| Mở một màn hình | Kiểm tra callback thành công | Một cờ Boolean không mã hóa dữ liệu |
| Keystore + CryptoObject | Gắn xác thực với Cipher/Signature/Mac dùng khóa | Cấu hình loại khóa và authenticator phải tương thích |
| Backend authorization | Kiểm tra phiên và quyền tài nguyên | Không thay thế bằng kết quả local |

Nếu cho phép `DEVICE_CREDENTIAL`, kiểm tra tổ hợp được hỗ trợ trên Android mục tiêu và không đặt negative button cùng chính sách credential fallback. Với khóa yêu cầu xác thực cho mỗi lần dùng, nghiên cứu ví dụ Keystore/CryptoObject riêng; không ghép tùy ý đoạn prompt đơn giản vào luồng mã hóa.

## Practical và bảng kiểm thử
Chạy trên emulator/thiết bị có sinh trắc đã đăng ký. Thử đúng, sai, Hủy, lockout, không có enrollment và xoay màn hình khi prompt đang mở. Chỉ callback thành công mới đi tiếp; lỗi kết thúc cho phép người dùng chủ động thử lại hoặc chọn cách xác thực được hỗ trợ. Không lưu “đã xác thực = true” vĩnh viễn vào SharedPreferences.

## Nguồn đọc
[Android biometric authentication](https://developer.android.com/identity/sign-in/biometric-auth) hướng dẫn capability, authenticators và CryptoObject. [BiometricPrompt API](https://developer.android.com/reference/androidx/biometric/BiometricPrompt) mô tả callback, vòng đời và các trường hợp lỗi.
???
Q: onAuthenticationFailed và onAuthenticationError có giống nhau không?
A: Failed thường là mẫu chưa khớp và có thể thử lại trong phiên; Error báo lỗi kết thúc phiên như hủy, lockout hoặc điều kiện không hợp lệ.
Q: App có nhận được dữ liệu vân tay gốc không?
A: Không. App dùng kết quả từ hệ thống, không nhận mẫu sinh trắc học.
Q: Prompt thành công có tự làm dữ liệu lưu trên máy được mã hóa không?
A: Không. Cần thiết kế lưu trữ và dùng Keystore/CryptoObject phù hợp nếu muốn ràng buộc thao tác mật mã với xác thực.
