# Panduan Penggunaan - SSO Login System

Panduan lengkap untuk menggunakan aplikasi SSO Login System.

## 🚀 Quick Start

### 1. Login dengan Google

1. Buka aplikasi di browser: `https://yourdomain.com`
2. Klik tombol **"Sign in with Google"**
3. Pilih akun Google Anda
4. Authorize aplikasi untuk mengakses informasi profile
5. Anda akan otomatis redirect ke Dashboard

### 2. Dashboard

Setelah login, Anda akan melihat dashboard dengan:

- **Total Repositories**: Jumlah repository yang telah Anda link
- **Active Repositories**: Repository yang sedang aktif
- **Active Sessions**: Jumlah sesi login aktif
- **Recent Activity**: Aktivitas Anda dalam 7 hari terakhir

### 3. Mengelola Repositories

#### Menambah Repository Baru

1. Klik menu **"Repositories"** di navigation bar
2. Klik tombol **"Add Repository"**
3. Isi form:
   - **Name**: Nama repository (contoh: "My Project")
   - **URL**: URL lengkap repository (contoh: "https://github.com/username/repo")
   - **Description**: Deskripsi singkat (opsional)
4. Klik **"Create"**

#### Edit Repository

1. Di halaman Repositories, klik icon **Edit** (pensil) pada repository yang ingin diubah
2. Update informasi yang diperlukan
3. Klik **"Update"**

#### Mengaktifkan/Menonaktifkan Repository

1. Klik icon **Eye** (mata) pada repository
2. Status akan berubah antara Active dan Inactive
3. Repository inactive tidak akan ditampilkan di statistik

#### Menghapus Repository

1. Klik icon **Delete** (tempat sampah) pada repository
2. Konfirmasi penghapusan
3. Repository akan dihapus permanent

### 4. Mengelola Profile

1. Klik menu **"Profile"** di navigation bar
2. Anda dapat:
   - **Edit Name**: Klik "Edit" untuk mengubah nama Anda
   - **View Sessions**: Lihat semua sesi login aktif
   - **Revoke Session**: Hapus sesi yang tidak dikenali
   - **View Activity**: Lihat log aktivitas Anda

### 5. Logout

1. Klik tombol **"Logout"** di pojok kanan atas
2. Anda akan di-logout dan redirect ke halaman login
3. Semua sesi akan dihapus

## 📱 Fitur-Fitur Detail

### Repository Management

#### Apa itu Repository?
Repository adalah link ke project/repository yang ingin Anda manage dalam aplikasi SSO ini. Anda bisa link repository dari berbagai platform seperti:
- GitHub
- GitLab
- Bitbucket
- Azure DevOps
- atau platform lainnya

#### Status Repository
- **Active**: Repository aktif dan termasuk dalam statistik
- **Inactive**: Repository non-aktif, tidak termasuk dalam statistik

#### Validasi URL
Sistem akan memvalidasi:
- Format URL harus valid (https://...)
- URL tidak boleh duplicate untuk user yang sama

### Session Management

#### Apa itu Session?
Session adalah sesi login Anda. Setiap kali Anda login dari device/browser berbeda, session baru akan dibuat.

#### Informasi Session
- **Browser**: Browser yang digunakan untuk login
- **IP Address**: IP address saat login
- **Created**: Waktu session dibuat
- **Expires**: Waktu session akan expire (24 jam)

#### Mengelola Session
- Anda bisa melihat semua session aktif di halaman Profile
- Revoke session yang tidak Anda kenali untuk keamanan
- Session akan otomatis expire setelah 24 jam

### Activity Logs

#### Apa yang Dilog?
Sistem mencatat semua aktivitas Anda:
- LOGIN / REGISTER
- CREATE_REPOSITORY
- UPDATE_REPOSITORY
- DELETE_REPOSITORY
- TOGGLE_REPOSITORY
- UPDATE_PROFILE
- REVOKE_SESSION
- LOGOUT

#### Informasi yang Dicatat
- **Action**: Jenis aktivitas
- **IP Address**: IP saat aktivitas dilakukan
- **Date**: Timestamp aktivitas
- **Details**: Detail tambahan (jika ada)

## 🔐 Keamanan & Privacy

### Authentication
- Login menggunakan Google OAuth 2.0
- Tidak ada password yang disimpan
- Token JWT dengan expiry 24 jam
- Session tracking untuk keamanan

### Data Privacy
- Kami hanya menyimpan:
  - Email dan nama dari Google
  - Avatar/profile picture URL
  - Repository links yang Anda tambahkan
  - Activity logs untuk audit

### Best Practices
1. **Logout** setelah menggunakan di shared computer
2. **Revoke session** yang tidak dikenali
3. **Review activity logs** secara berkala
4. **Gunakan HTTPS** saat mengakses aplikasi

## 🎯 Use Cases

### Use Case 1: Personal Project Management
Gunakan aplikasi ini untuk:
- Manage semua personal project Anda
- Track repository dari berbagai platform
- Central dashboard untuk overview project

### Use Case 2: Team Repository Tracking
- Setiap team member login dengan akun Google mereka
- Link repository yang mereka handle
- Monitor aktivitas dan statistics

### Use Case 3: Client Project Organization
- Link semua repository client project
- Organize by active/inactive status
- Quick access ke semua project URLs

## 💡 Tips & Tricks

### 1. Organize Repositories
- Gunakan naming convention yang konsisten
- Tambahkan description yang jelas
- Mark inactive project sebagai inactive

### 2. Security
- Review active sessions regularly
- Logout dari device yang tidak digunakan
- Check activity logs untuk suspicious activity

### 3. Performance
- Aplikasi di-cache untuk performance optimal
- Reload halaman jika data tidak update
- Clear browser cache jika ada masalah

## ❓ FAQ

### Q: Berapa lama session berlangsung?
**A:** Session berlaku selama 24 jam. Setelah itu Anda perlu login ulang.

### Q: Apakah bisa login tanpa Google?
**A:** Saat ini hanya support Google OAuth. Provider lain akan ditambahkan di versi mendatang.

### Q: Berapa banyak repository yang bisa saya tambahkan?
**A:** Tidak ada limit. Anda bisa menambahkan sebanyak yang diperlukan.

### Q: Apakah data saya aman?
**A:** Ya. Kami menggunakan industry-standard security:
- HTTPS encryption
- JWT tokens
- Secure session management
- CSRF protection
- Rate limiting
- Audit logging

### Q: Bagaimana cara menghapus account?
**A:** Saat ini belum ada self-service delete account. Contact support untuk request penghapusan.

### Q: Apakah ada mobile app?
**A:** Belum, tapi web app kami responsive dan bisa diakses via mobile browser.

### Q: Bisa customize tampilan?
**A:** Saat ini belum support theme customization. Feature ini dalam roadmap.

### Q: Support multi-language?
**A:** Saat ini hanya support Bahasa Indonesia dan English. Language lain akan ditambahkan.

## 📞 Getting Help

### Masalah Login
1. Clear browser cache
2. Try incognito/private mode
3. Check Google account status
4. Contact support jika masih bermasalah

### Masalah Repository
1. Verify URL format
2. Check for duplicate URLs
3. Reload halaman
4. Contact support dengan error message

### Report Bug
1. Screenshot error message
2. Describe steps to reproduce
3. Mention browser dan OS
4. Create issue di GitHub atau email support

## 🔄 Changelog & Updates

### v1.0.0 (Current)
- ✅ Google OAuth authentication
- ✅ Repository CRUD operations
- ✅ Session management
- ✅ Activity logging
- ✅ Profile management
- ✅ Dashboard statistics
- ✅ Responsive UI

### Coming Soon
- [ ] Multi-factor authentication
- [ ] Additional OAuth providers
- [ ] Email notifications
- [ ] Export functionality
- [ ] Dark mode
- [ ] Mobile app

---

**Selamat Menggunakan SSO Login System! 🎉**

Jika ada pertanyaan, jangan ragu untuk contact support atau create issue di GitHub.
