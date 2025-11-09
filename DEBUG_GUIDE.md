# Debug Guide - Internal Server Error

## Cara Melihat Error yang Sebenarnya

### 1. **Cek Terminal Server**
   - Buka terminal dimana `npm run dev` berjalan
   - Cari error messages yang muncul (biasanya berwarna merah)
   - Copy error message lengkap

### 2. **Cek Browser Console**
   - Buka browser (Chrome/Firefox)
   - Tekan `F12` untuk membuka Developer Tools
   - Klik tab **Console**
   - Cari error messages yang muncul
   - Klik tab **Network**
   - Cari request yang error (berwarna merah)
   - Klik request tersebut dan lihat tab **Response**

### 3. **Test Endpoints**

   **Health Check:**
   ```
   http://localhost:3000/api/health
   ```
   Seharusnya menampilkan: `{"status":"ok","message":"API is working",...}`

   **Test Prisma:**
   ```
   http://localhost:3000/api/test-prisma
   ```
   Seharusnya menampilkan: `{"success":true,"message":"Prisma client is working",...}`

   **Test NextAuth:**
   ```
   http://localhost:3000/api/auth/signin
   ```
   Seharusnya menampilkan halaman login atau redirect

## Common Errors dan Solusinya

### Error: "Cannot find module '@/generated/prisma/client'"
**Solusi:**
```bash
npx prisma generate
```

### Error: "Database not found" atau "SQLite database error"
**Solusi:**
```bash
npx prisma migrate dev
```

### Error: "NEXTAUTH_SECRET is not set"
**Solusi:**
- Pastikan file `.env` ada di root directory
- Pastikan isi file `.env`:
  ```
  DATABASE_URL="file:./dev.db"
  NEXTAUTH_SECRET="your-secret-key-here"
  NEXTAUTH_URL="http://localhost:3000"
  ```

### Error: "PrismaClient is not a constructor"
**Solusi:**
- Hapus folder `.next`
- Restart development server
```bash
rm -rf .next
npm run dev
```

### Error: "Internal server error" saat login
**Cek:**
1. Apakah database file ada di `prisma/dev.db`?
2. Apakah Prisma client sudah di-generate?
3. Cek console log di terminal untuk error detail

## Langkah Debugging

1. **Stop server** (Ctrl+C)
2. **Clean build:**
   ```bash
   rm -rf .next
   npx prisma generate
   ```
3. **Restart server:**
   ```bash
   npm run dev
   ```
4. **Test endpoints** di browser:
   - `/api/health`
   - `/api/test-prisma`
5. **Cek error logs** di terminal
6. **Cek browser console** untuk client-side errors

## Informasi yang Diperlukan untuk Debugging

Jika masih error, kirimkan:
1. **Error message** dari terminal server (lengkap)
2. **Error message** dari browser console (F12)
3. **Response** dari Network tab (F12 > Network > klik request error)
4. **URL** yang diakses saat error terjadi
5. **Screenshot** error jika ada

## Quick Fixes

```bash
# 1. Clean and rebuild
rm -rf .next
rm -rf node_modules
npm install
npx prisma generate
npx prisma migrate dev

# 2. Restart server
npm run dev

# 3. Test
# Buka http://localhost:3000/api/health
# Buka http://localhost:3000/api/test-prisma
```

