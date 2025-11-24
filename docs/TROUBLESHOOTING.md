# Troubleshooting Guide - PowerShell và Prisma Issues

## 🚨 **Vấn đề gặp phải:**

1. **PowerShell execution policy** block yarn commands
2. **Prisma schema error** - thiếu relation field

## 🔧 **Giải pháp:**

### **Giải pháp 1: Sử dụng npm thay vì yarn**

Thay vì yarn, sử dụng npm:

```bash
# Install dependencies với npm
npm install prisma @prisma/client bcryptjs
npm install -D @types/bcryptjs

# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed database
npx prisma db seed
```

### **Giải pháp 2: Enable PowerShell execution policy**

Nếu muốn sử dụng yarn:

```powershell
# Mở PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Sau đó có thể sử dụng yarn
yarn add prisma @prisma/client bcryptjs
```

### **Giải pháp 3: Sử dụng Command Prompt**

Thay vì PowerShell, sử dụng Command Prompt (cmd):

```cmd
# Mở Command Prompt
yarn add prisma @prisma/client bcryptjs
yarn add -D @types/bcryptjs
npx prisma generate
npx prisma db push
npx prisma db seed
```

## 🛠️ **Prisma Schema đã được sửa:**

Tôi đã sửa lỗi trong `prisma/schema.prisma`:
- Xóa `comments Comment[]` khỏi User model
- Comment model không cần relation với User (vì comments có thể từ anonymous users)

## 🚀 **Các lệnh cần chạy (với npm):**

```bash
# 1. Install dependencies
npm install prisma @prisma/client bcryptjs
npm install -D @types/bcryptjs

# 2. Generate Prisma client
npx prisma generate

# 3. Push schema to database
npx prisma db push

# 4. Seed database
npx prisma db seed

# 5. Start application
npm run dev
```

## 🔍 **Verify Setup:**

### **1. Check Prisma Client:**
```bash
npx prisma generate
# Should show: "Generated Prisma Client"
```

### **2. Check Database Schema:**
```bash
npx prisma db push
# Should show: "Database schema is up to date"
```

### **3. Check Seed Data:**
```bash
npx prisma db seed
# Should show: "Database seeded successfully!"
```

### **4. Open Prisma Studio:**
```bash
npx prisma studio
# Should open browser at http://localhost:5555
```

## 📋 **Expected Results:**

- ✅ Prisma client generated
- ✅ Database schema synced
- ✅ Sample data inserted
- ✅ Application starts without errors

## 🛠️ **Alternative Commands:**

Nếu vẫn gặp vấn đề với PowerShell:

### **Sử dụng npx trực tiếp:**
```bash
npx prisma@latest generate
npx prisma@latest db push
npx prisma@latest db seed
```

### **Sử dụng package.json scripts:**
Thêm vào `package.json`:
```json
{
  "scripts": {
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "prisma db seed",
    "db:studio": "prisma studio"
  }
}
```

Sau đó chạy:
```bash
npm run db:generate
npm run db:push
npm run db:seed
npm run db:studio
```

## 🎯 **Quick Fix Commands:**

```bash
# Quick setup với npm
npm install prisma @prisma/client bcryptjs @types/bcryptjs
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

## ✅ **Success Indicators:**

- [ ] Dependencies installed successfully
- [ ] Prisma client generated
- [ ] Database schema synced
- [ ] Sample data inserted
- [ ] Application starts on http://localhost:3000
- [ ] Prisma Studio opens on http://localhost:5555

Thử chạy với npm và cho tôi biết kết quả nhé!



