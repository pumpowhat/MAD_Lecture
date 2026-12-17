@@ id: firebase-setup
sec: firebase
title: Kết nối Firebase
week: W07
short: Firebase là gì, gói Spark/Blaze, tạo project trên console, thêm google-services.json và Firebase BoM vào app.
tags: firebase console google-services json bom gradle spark blaze setup sdk
src: A15.2 – Firebase Auth (Price, Add SDK) | w07-b-13Nov/A15.2-Firebase Auth.pdf
src: A15.3 – Connect your App to Firebase | w07-b-13Nov/A15.3-Firebase Realtime Database+Cloud Storage.pdf
---
## Firebase là gì?
Nền tảng **Backend-as-a-Service** của Google: có sẵn đăng nhập (Auth), cơ sở dữ liệu (Realtime Database, Cloud Firestore), lưu file (Cloud Storage), push notification, analytics… → app có backend mà **không phải tự viết server**.

## Giá
| Gói | Mô tả |
|---|---|
| **Spark** (miễn phí) | đủ cho đồ án: giới hạn số người dùng, dung lượng, lượt đọc/ghi mỗi ngày |
| **Blaze** (trả theo dùng) | vượt hạn mức thì trả tiền; cần thẻ |

## Các bước thêm Firebase vào app
1. Vào **console.firebase.google.com** → Add project.
2. Add app → **Android** → nhập đúng `applicationId` (package), có thể thêm SHA-1 (cần cho Google Sign-In).
3. Tải **google-services.json** → đặt vào thư mục `app/`.
4. Thêm plugin & SDK:
```kotlin
// build.gradle.kts (Project)
plugins { id("com.google.gms.google-services") version "4.4.2" apply false }

// build.gradle.kts (Module: app)
plugins { id("com.google.gms.google-services") }
dependencies {
    implementation(platform("com.google.firebase:firebase-bom:33.5.1"))   // BoM quản lý phiên bản
    implementation("com.google.firebase:firebase-auth")
    implementation("com.google.firebase:firebase-database")
    implementation("com.google.firebase:firebase-storage")
}
```

:::tree File nằm ở đâu
MyApp/
  build.gradle.kts  ← plugin google-services (apply false)
  app/
    google-services.json  ← tải từ console, đặt ĐÚNG chỗ này
    build.gradle.kts  ← plugin + Firebase BoM + thư viện
    src/main/…
:::

5. Sync Gradle → chạy app. Hoặc dùng **Tools → Firebase** (Firebase Assistant) trong Android Studio để làm tự động.

> Lấy SHA-1: mở tab Gradle → `app > Tasks > android > signingReport`, hoặc lệnh `./gradlew signingReport`.
! `applicationId` trong Gradle phải **trùng** với package đã đăng ký trên console, nếu không app báo lỗi `No matching client found`.
???
Q: File cấu hình tải từ Firebase console đặt ở đâu?
A: `app/google-services.json`.
Q: Firebase BoM có tác dụng gì?
A: Quản lý phiên bản tương thích cho tất cả thư viện Firebase, nên các dependency không cần ghi version riêng.

@@ id: firebase-auth
sec: firebase
title: Firebase Authentication
week: W07
short: Đăng ký/đăng nhập bằng email-mật khẩu, Google và Facebook; vòng đời người dùng và theo dõi trạng thái đăng nhập.
tags: firebase auth authentication email password google sign in facebook login currentuser signout credential manager
src: A15.2 – Firebase Auth | w07-b-13Nov/A15.2-Firebase Auth.pdf
---
## Firebase Authentication
Cung cấp backend, SDK và UI có sẵn để xác thực người dùng bằng: **email/mật khẩu**, số điện thoại, **Google**, **Facebook**, GitHub, Apple, ẩn danh…
Bật từng phương thức trong console: **Authentication → Sign-in method**.

## Người dùng trong Firebase project
Mỗi user có **UID** duy nhất, email, tên hiển thị, ảnh, danh sách provider đã liên kết. UID là khóa để lưu dữ liệu riêng của user trong Realtime Database (`users/<uid>`).

### Vòng đời người dùng
~ Đăng ký / đăng nhập > Firebase cấp ID token > currentUser khác null > (token tự làm mới) > signOut()

## Email & mật khẩu
```kotlin
private val auth = Firebase.auth

fun register(email: String, pass: String) =
    auth.createUserWithEmailAndPassword(email, pass)
        .addOnSuccessListener { toast("Đăng ký thành công: ${it.user?.uid}") }
        .addOnFailureListener { toast("Lỗi: ${it.message}") }       // mật khẩu < 6 ký tự, email đã dùng…

fun login(email: String, pass: String) =
    auth.signInWithEmailAndPassword(email, pass)
        .addOnCompleteListener { task ->
            if (task.isSuccessful) goToHome() else toast(task.exception?.message ?: "Lỗi")
        }

override fun onStart() {
    super.onStart()
    if (auth.currentUser != null) goToHome()          // đã đăng nhập từ trước
}

fun logout() = auth.signOut()
```

:::phone Đăng nhập bằng email
== Màn hình đăng nhập ==
appbar: Đăng nhập
input: Email | dung@gmail.com
password: Mật khẩu | •••
button: Đăng nhập @2
tbutton: Chưa có tài khoản? Đăng ký
== Sai mật khẩu ==
appbar: Đăng nhập
input: Email | dung@gmail.com
password: Mật khẩu | •••
button: Đăng nhập @3
toast: The supplied auth credential is incorrect…
?: `task.isSuccessful = false` → hiện `task.exception?.message`.
== Đăng nhập thành công ==
appbar: Trang chủ | Đăng xuất
big: 🎉
center: Xin chào dung@gmail.com
muted: uid: Xy7kP…q2
?: `goToHome()`. Từ giờ `auth.currentUser` khác null.
== Mở lại app hôm sau ==
appbar: Trang chủ | Đăng xuất
big: 🎉
center: Xin chào dung@gmail.com
?: `onStart()` thấy `currentUser != null` → vào thẳng trang chủ, không cần nhập lại.
:::


## Đăng nhập bằng Google
1. Bật Google provider trong console, thêm **SHA-1** cho app Android, tải lại google-services.json.
2. Lấy **ID token** của Google (Credential Manager / Google Sign-In), rồi đổi sang credential Firebase:
```kotlin
val credential = GoogleAuthProvider.getCredential(googleIdToken, null)
auth.signInWithCredential(credential).addOnSuccessListener { goToHome() }
```

:::seq Đăng nhập Google
App | Google (Credential Manager) | Firebase Auth
App -> Google (Credential Manager): yêu cầu chọn tài khoản
Google (Credential Manager) --> App: googleIdToken
App -> Firebase Auth: signInWithCredential(GoogleAuthProvider.getCredential(token))
Firebase Auth --> App: FirebaseUser (uid, email, displayName, photoUrl)
:::


## Đăng nhập bằng Facebook
1. Tạo app trên **developers.facebook.com**, lấy App ID & App Secret, điền vào Firebase console; dán OAuth redirect URI từ Firebase vào Facebook.
2. Thêm Facebook SDK, `LoginButton`; khi thành công đổi `AccessToken` thành credential:
```kotlin
val credential = FacebookAuthProvider.getCredential(accessToken.token)
auth.signInWithCredential(credential)
```
> Dù đăng nhập cách nào, cuối cùng đều là `signInWithCredential(...)` và nhận về cùng một `FirebaseUser`.
???
Q: Kiểm tra người dùng đã đăng nhập hay chưa bằng gì?
A: `Firebase.auth.currentUser` (khác null là đã đăng nhập).
Q: Đăng nhập Google báo lỗi `DEVELOPER_ERROR` / code 10, nguyên nhân thường gặp?
A: Chưa thêm (hoặc sai) SHA-1 của app vào Firebase console, hoặc chưa tải lại google-services.json.

@@ id: firebase-rtdb
sec: firebase
title: Realtime Database
week: W07
short: CSDL dạng cây JSON đồng bộ thời gian thực — ghi setValue, đọc ValueEventListener, updateChildren, xóa, push danh sách, sắp xếp và lọc.
tags: realtime database firebase getreference setvalue push updatechildren removevalue valueeventlistener childeventlistener orderbychild limittofirst firestore
src: A15.3 – Firebase Realtime Database | w07-b-13Nov/A15.3-Firebase Realtime Database+Cloud Storage.pdf
---
## Realtime Database hay Cloud Firestore?
| | Realtime Database | Cloud Firestore |
|---|---|---|
| Mô hình | **một cây JSON lớn** | collection → document |
| Truy vấn | đơn giản (sắp xếp *hoặc* lọc theo 1 trường) | phức tạp, kết hợp nhiều điều kiện |
| Hợp với | đồng bộ trạng thái nhanh, chat, app nhỏ | app lớn, dữ liệu phức tạp |

Dữ liệu được lưu dạng cây:
```json
{
  "message": "Hello, World!",
  "users": {
    "uid_abc": { "username": "dung", "email": "dung@gmail.com" }
  }
}
```

## Ghi dữ liệu
```kotlin
val db = Firebase.database
db.getReference("message").setValue("Hello, World!")

@IgnoreExtraProperties
data class User(val username: String? = null, val email: String? = null)   // giá trị mặc định → constructor rỗng

fun writeNewUser(userId: String, name: String, email: String) {
    val ref = db.reference
    ref.child("users").child(userId).setValue(User(name, email))     // ghi đè cả nút
    ref.child("users").child(userId).child("username").setValue(name) // chỉ một trường
}
```

:::tree Cây dữ liệu trên Firebase console sau khi chạy
(root)
  message: "Hello, World!"
  users
    uid_abc
      username: "dung"
      email: "dung@gmail.com"
:::

`setValue()` nhận: `String`, `Long`, `Double`, `Boolean`, `Map`, `List`, hoặc object có constructor rỗng.

## Đọc dữ liệu (thời gian thực)
```kotlin
myRef.addValueEventListener(object : ValueEventListener {
    override fun onDataChange(snapshot: DataSnapshot) {      // gọi 1 lần khi gắn + mỗi lần dữ liệu đổi
        val user = snapshot.getValue<User>()
        txtName.text = user?.username
    }
    override fun onCancelled(error: DatabaseError) { Log.w("db", error.toException()) }
})

myRef.get().addOnSuccessListener { snap -> /* đọc một lần */ }
```

:::seq Đồng bộ thời gian thực giữa hai máy
Máy A | Firebase Realtime DB | Máy B
Máy B -> Firebase Realtime DB: addValueEventListener(users/uid_abc)
Firebase Realtime DB --> Máy B: onDataChange — giá trị hiện tại
Máy A -> Firebase Realtime DB: setValue(username = "Dũng")
Firebase Realtime DB --> Máy B: onDataChange → txtName = "Dũng" (không cần tải lại)
:::

:::phone Máy B tự cập nhật
== Trước ==
appbar: Hồ sơ
row: username | dung
row: email | dung@gmail.com
== Máy A vừa sửa tên ==
appbar: Hồ sơ
row: username | Dũng
row: email | dung@gmail.com
?: Không bấm gì cả: listener được gọi lại và UI đổi trong khoảng một giây.
:::


## Cập nhật & xóa
```kotlin
val key = db.reference.child("posts").push().key!!            // push(): tạo khóa duy nhất theo thời gian
val updates = mapOf<String, Any>(
    "/posts/$key" to post.toMap(),
    "/user-posts/$uid/$key" to post.toMap()
)
db.reference.updateChildren(updates)                           // cập nhật nhiều nơi cùng lúc (atomic)

db.reference.child("posts").child(key).removeValue()           // xóa (hoặc setValue(null))
```

:::tree push() tạo khóa theo thời gian, updateChildren ghi hai nơi một lúc
(root)
  posts
    -NxA1b2C3d4E  ← key do push() sinh ra
      title: "Bài 1"
  user-posts
    uid_abc
      -NxA1b2C3d4E  ← cùng key, ghi trong cùng updateChildren
        title: "Bài 1"
:::


## Danh sách: sắp xếp & lọc
```kotlin
val q = db.reference.child("students")
    .orderByChild("className")        // orderByKey(), orderByValue()
    .equalTo("21CTT1")                // startAt(), endAt(), limitToFirst(20), limitToLast(10)

q.addChildEventListener(object : ChildEventListener {
    override fun onChildAdded(s: DataSnapshot, prev: String?)   { /* thêm vào list */ }
    override fun onChildChanged(s: DataSnapshot, prev: String?) { /* sửa */ }
    override fun onChildRemoved(s: DataSnapshot)                { /* xóa */ }
    override fun onChildMoved(s: DataSnapshot, prev: String?)   {}
    override fun onCancelled(e: DatabaseError) {}
})
```

:::pipe Truy vấn trên nút students
`students` | An (21CTT1), Bình (21CTT2), Chi (21CTT1), Dũng (21CTT3)
`.orderByChild("className")` | An (21CTT1), Chi (21CTT1), Bình (21CTT2), Dũng (21CTT3)
`.equalTo("21CTT1")` | An (21CTT1), Chi (21CTT1)
→ `onChildAdded` được gọi | 2 lần (An, Chi)
:::

! Mặc định **Rules** chặn đọc/ghi. Khi thử nghiệm có thể mở cho người đã đăng nhập: `".read": "auth != null", ".write": "auth != null"`. Đừng để `true` cho mọi người khi nộp bài.
???
Q: `push()` dùng để làm gì?
A: Tạo một nút con với khóa duy nhất (theo thời gian) — dùng khi thêm phần tử vào danh sách.
Q: Data class dùng với `getValue<User>()` cần điều kiện gì?
A: Có constructor không tham số — ví dụ cho mọi property giá trị mặc định.
Q: Khác nhau giữa `addValueEventListener` và `get()`?
A: Listener được gọi mỗi lần dữ liệu thay đổi (thời gian thực); `get()` chỉ đọc một lần.

@@ id: firebase-storage
sec: firebase
title: Cloud Storage
week: W07
short: Lưu file người dùng (ảnh, video) trên Firebase — tham chiếu, upload với putFile, lấy downloadUrl, tải về và xóa.
tags: cloud storage firebase storage upload putfile downloadurl reference image
src: A15.3 – Cloud Storage for Firebase | w07-b-13Nov/A15.3-Firebase Realtime Database+Cloud Storage.pdf
---
## Khi nào dùng Cloud Storage?
Database chỉ nên chứa dữ liệu nhỏ (text, số). **File lớn** (ảnh đại diện, ảnh bài viết, video) lưu ở Cloud Storage; database chỉ lưu **đường dẫn/URL** tới file.
~ Chọn ảnh > putFile lên Storage > lấy downloadUrl > lưu URL vào Realtime Database > hiển thị bằng Coil/Glide

## Upload
```kotlin
val storage = Firebase.storage
val ref = storage.reference.child("avatars/${auth.uid}.jpg")

ref.putFile(imageUri)
    .addOnProgressListener { t -> progress.progress = (100 * t.bytesTransferred / t.totalByteCount).toInt() }
    .continueWithTask { ref.downloadUrl }
    .addOnSuccessListener { url ->
        Firebase.database.reference.child("users/${auth.uid}/avatar").setValue(url.toString())
    }
    .addOnFailureListener { toast("Upload lỗi: ${it.message}") }
```

:::phone Upload ảnh đại diện
== Chọn ảnh ==
appbar: Hồ sơ
img: 🧑 | ảnh vừa chọn từ thư viện
button: Tải lên @2
== Đang upload ==
appbar: Hồ sơ
img: 🧑
progress: 45 | Đang tải lên… 45%
?: `addOnProgressListener` gọi liên tục với `bytesTransferred / totalByteCount`.
== Xong ==
appbar: Hồ sơ
img: 🧑 | avatars/uid_abc.jpg
progress: 100 | Hoàn tất
toast: Đã cập nhật ảnh đại diện
?: `downloadUrl` → lưu URL vào `users/uid_abc/avatar` trong Realtime Database.
:::

:::tree Storage bucket và Database sau khi upload
Cloud Storage
  avatars/
    uid_abc.jpg  ← file ảnh thật (vài trăm KB)
Realtime Database
  users
    uid_abc
      avatar: "https://firebasestorage.googleapis.com/…"  ← chỉ lưu URL
:::


## Download & xóa
```kotlin
ref.downloadUrl.addOnSuccessListener { uri -> imageView.load(uri) }       // Coil

val local = File.createTempFile("avatar", "jpg")
ref.getFile(local).addOnSuccessListener { /* đã tải về máy */ }

ref.delete().addOnSuccessListener { toast("Đã xóa") }
```
> Cấu trúc thư mục gợi ý: `users/<uid>/avatar.jpg`, `posts/<postId>/<tên-file>` — dễ viết Rules "chỉ chủ sở hữu được ghi".
! Storage Rules mặc định cũng chặn truy cập; cần chỉnh `allow read, write: if request.auth != null;` khi thử nghiệm.
???
Q: Vì sao không lưu ảnh trực tiếp vào Realtime Database?
A: Database dành cho dữ liệu JSON nhỏ, đọc/ghi thường xuyên; ảnh lớn làm chậm và tốn hạn mức. Lưu ảnh ở Storage, database chỉ giữ URL.
Q: Lấy URL công khai của file vừa upload bằng gì?
A: `ref.downloadUrl`.
