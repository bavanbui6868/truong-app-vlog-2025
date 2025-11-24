# PostgreSQL Connection Troubleshooting Guide

## 🚨 Lỗi: Connection to localhost:5432 refused

Lỗi này có nghĩa là PostgreSQL server chưa được khởi động hoặc không chấp nhận kết nối TCP/IP.

## 🔧 Các bước khắc phục:

### Bước 1: Kiểm tra PostgreSQL Service

#### Windows:
```cmd
# Kiểm tra service status
sc query postgresql

# Hoặc sử dụng Services Manager
services.msc
```

#### Linux/Mac:
```bash
# Kiểm tra service status
sudo systemctl status postgresql

# Hoặc
sudo service postgresql status
```

### Bước 2: Khởi động PostgreSQL Service

#### Windows:
```cmd
# Khởi động service
net start postgresql

# Hoặc sử dụng Services Manager
# Tìm "PostgreSQL" và click "Start"
```

#### Linux/Mac:
```bash
# Khởi động service
sudo systemctl start postgresql

# Hoặc
sudo service postgresql start

# Để tự động khởi động khi boot
sudo systemctl enable postgresql
```

### Bước 3: Kiểm tra PostgreSQL đang chạy

```bash
# Kiểm tra process
ps aux | grep postgres

# Kiểm tra port
netstat -an | grep 5432

# Hoặc sử dụng pg_isready
pg_isready -h localhost -p 5432
```

### Bước 4: Kiểm tra PostgreSQL Configuration

#### Tìm file postgresql.conf:
```bash
# Windows (thường ở)
C:\Program Files\PostgreSQL\[version]\data\postgresql.conf

# Linux/Mac
/etc/postgresql/[version]/main/postgresql.conf
# hoặc
/usr/local/var/postgres/postgresql.conf
```

#### Kiểm tra các settings quan trọng:
```conf
# Trong postgresql.conf
listen_addresses = 'localhost'  # hoặc '*'
port = 5432
```

#### Kiểm tra file pg_hba.conf:
```conf
# Trong pg_hba.conf
# Cho phép local connections
local   all             all                                     trust
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

### Bước 5: Restart PostgreSQL

#### Windows:
```cmd
# Stop service
net stop postgresql

# Start service
net start postgresql
```

#### Linux/Mac:
```bash
# Restart service
sudo systemctl restart postgresql

# Hoặc
sudo service postgresql restart
```

## 🛠️ Các giải pháp khác:

### Giải pháp 1: Sử dụng Docker PostgreSQL

Nếu PostgreSQL local gặp vấn đề, có thể sử dụng Docker:

```bash
# Pull PostgreSQL image
docker pull postgres:15

# Chạy PostgreSQL container
docker run --name truong-postgres \
  -e POSTGRES_PASSWORD=admin123 \
  -e POSTGRES_DB=truong-vlog-app-db \
  -p 5432:5432 \
  -d postgres:15

# Kiểm tra container
docker ps

# Connect to container
docker exec -it truong-postgres psql -U postgres -d truong-vlog-app-db
```

### Giải pháp 2: Sử dụng Cloud Database

#### Supabase (Free tier):
1. Truy cập https://supabase.com
2. Tạo project mới
3. Lấy connection string
4. Update `.env.local`:

```env
DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
```

#### Railway:
1. Truy cập https://railway.app
2. Tạo PostgreSQL database
3. Lấy connection string
4. Update `.env.local`

### Giải pháp 3: Sử dụng SQLite (Development)

Nếu chỉ cần development, có thể sử dụng SQLite:

```env
# .env.local
DATABASE_URL="file:./dev.db"
```

## 🔍 Debug Commands:

### Kiểm tra PostgreSQL logs:

#### Windows:
```cmd
# Logs thường ở
C:\Program Files\PostgreSQL\[version]\data\log\
```

#### Linux/Mac:
```bash
# Xem logs
sudo tail -f /var/log/postgresql/postgresql-[version]-main.log

# Hoặc
sudo journalctl -u postgresql -f
```

### Test connection:

```bash
# Test với psql
psql -h localhost -p 5432 -U postgres

# Test với pg_isready
pg_isready -h localhost -p 5432 -U postgres

# Test với telnet
telnet localhost 5432
```

## 📋 Checklist khắc phục:

- [ ] PostgreSQL service đang chạy
- [ ] Port 5432 không bị block bởi firewall
- [ ] PostgreSQL config đúng (listen_addresses, port)
- [ ] pg_hba.conf cho phép local connections
- [ ] User postgres tồn tại và có password
- [ ] Database postgres tồn tại
- [ ] Không có process khác sử dụng port 5432

## 🚀 Quick Fix Commands:

### Windows:
```cmd
# Khởi động PostgreSQL
net start postgresql

# Test connection
psql -h localhost -p 5432 -U postgres -c "SELECT version();"
```

### Linux/Mac:
```bash
# Khởi động PostgreSQL
sudo systemctl start postgresql

# Test connection
psql -h localhost -p 5432 -U postgres -c "SELECT version();"
```

### Docker (Alternative):
```bash
# Chạy PostgreSQL với Docker
docker run --name truong-postgres \
  -e POSTGRES_PASSWORD=admin123 \
  -e POSTGRES_DB=truong-vlog-app-db \
  -p 5432:5432 \
  -d postgres:15

# Test connection
docker exec -it truong-postgres psql -U postgres -d truong-vlog-app-db -c "SELECT version();"
```

## 💡 Tips:

1. **Kiểm tra firewall**: Windows Firewall có thể block port 5432
2. **Kiểm tra antivirus**: Một số antivirus block PostgreSQL
3. **Sử dụng localhost**: Thay vì 127.0.0.1, thử localhost
4. **Kiểm tra port conflict**: Port 5432 có thể bị sử dụng bởi app khác
5. **Restart máy**: Đôi khi restart máy giải quyết được vấn đề

Sau khi khắc phục xong, bạn có thể tiếp tục setup database với DBeaver!
