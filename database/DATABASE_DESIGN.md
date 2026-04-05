# Database Design Documentation - Chatbot Saung Vibe

## Overview
Database schema dirancang untuk mendukung aplikasi chatbot dengan fitur user management, conversation management, dan chat limit tracking.

## Entity Relationship Diagram

```
┌─────────────┐
│   users     │
├─────────────┤
│ id (PK)     │
│ username    │
│ password    │
│ email       │
│ role        │
│ is_active   │
└──────┬──────┘
       │
       ├─────────────────────────┬──────────────────────────┐
       │                         │                          │
       ▼                         ▼                          ▼
┌──────────────────┐  ┌────────────────────┐  ┌────────────────────┐
│  chat_limits     │  │  conversations     │  │    messages        │
├──────────────────┤  ├────────────────────┤  ├────────────────────┤
│ id (PK)          │  │ id (PK)            │  │ id (PK)            │
│ user_id (FK)     │  │ user_id (FK)       │  │ conversation_id(FK)│
│ max_conv...      │  │ title              │  │ user_id (FK)       │
│ current_conv...  │  │ is_deleted         │  │ role               │
└──────────────────┘  └────────┬───────────┘  │ content            │
                                │              │ is_typing          │
                                └──────────────┤ created_at         │
                                               └────────────────────┘
```

## Table Descriptions

### 1. **users** - Tabel User Management
Menyimpan data user yang melakukan registrasi/login

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| id | INT | PK, AUTO_INCREMENT | Primary key |
| username | VARCHAR(50) | UNIQUE, NOT NULL | Username unik untuk login |
| password | VARCHAR(255) | NOT NULL | Password terenkripsi (bcrypt) |
| email | VARCHAR(100) | UNIQUE, NOT NULL | Email unik user |
| role | ENUM('admin', 'user') | DEFAULT 'user' | Role user (admin/user) |
| is_active | BOOLEAN | DEFAULT TRUE | Status aktif user |
| created_at | TIMESTAMP | DEFAULT NOW | Waktu pembuatan |
| updated_at | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

**Indexes:**
- `idx_username` - untuk query login berdasarkan username
- `idx_email` - untuk query berdasarkan email
- `idx_role` - untuk filtering user berdasarkan role

---

### 2. **app_settings** - Tabel Konfigurasi Aplikasi
Menyimpan pengaturan aplikasi yang dapat diubah oleh admin

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| id | INT | PK, AUTO_INCREMENT | Primary key |
| setting_key | VARCHAR(100) | UNIQUE, NOT NULL | Kunci setting (misal: default_chat_limit) |
| setting_value | VARCHAR(500) | NOT NULL | Nilai setting |
| description | TEXT | NULL | Deskripsi setting |
| created_at | TIMESTAMP | DEFAULT NOW | Waktu pembuatan |
| updated_at | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

**Contoh data:**
- `default_chat_limit`: 10 (batas default percakapan per user baru)
- `app_name`: Chatbot Saung Vibe

---

### 3. **chat_limits** - Tabel Batas Chat per User
Melacak batas jumlah percakapan yang diizinkan untuk setiap user

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| id | INT | PK, AUTO_INCREMENT | Primary key |
| user_id | INT | FK, UNIQUE, NOT NULL | Referensi ke user |
| max_conversations | INT | DEFAULT 10 | Maksimal percakapan yang diizinkan |
| current_conversations | INT | DEFAULT 0 | Jumlah percakapan saat ini |
| created_at | TIMESTAMP | DEFAULT NOW | Waktu pembuatan |
| updated_at | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

**Relationship:**
- FOREIGN KEY `user_id` references `users(id)` ON DELETE CASCADE

---

### 4. **conversations** - Tabel Percakapan
Menyimpan percakapan/chat session yang dibuat user

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| id | INT | PK, AUTO_INCREMENT | Primary key |
| user_id | INT | FK, NOT NULL | User yang membuat percakapan |
| title | VARCHAR(255) | DEFAULT 'New Chat' | Nama percakapan (bisa direname) |
| is_deleted | BOOLEAN | DEFAULT FALSE | Soft delete flag |
| created_at | TIMESTAMP | DEFAULT NOW | Waktu pembuatan |
| updated_at | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

**Relationship:**
- FOREIGN KEY `user_id` references `users(id)` ON DELETE CASCADE

**Indexes:**
- `idx_user_id` - untuk query percakapan per user
- `idx_created_at` - untuk sorting berdasarkan waktu
- `idx_is_deleted` - untuk filter percakapan yang tidak dihapus

---

### 5. **messages** - Tabel Pesan
Menyimpan setiap pesan dalam percakapan (baik dari user maupun AI)

| Column | Type | Constraints | Deskripsi |
|--------|------|-------------|-----------|
| id | INT | PK, AUTO_INCREMENT | Primary key |
| conversation_id | INT | FK, NOT NULL | Referensi ke conversation |
| user_id | INT | FK, NOT NULL | User yang mengirim pesan |
| role | ENUM('user','assistant') | NOT NULL | Siapa pengirim (user/assistant) |
| content | LONGTEXT | NOT NULL | Isi pesan |
| is_typing | BOOLEAN | DEFAULT FALSE | Typing indicator status |
| created_at | TIMESTAMP | DEFAULT NOW | Waktu pembuatan |
| updated_at | TIMESTAMP | AUTO UPDATE | Waktu update terakhir |

**Relationship:**
- FOREIGN KEY `conversation_id` references `conversations(id)` ON DELETE CASCADE
- FOREIGN KEY `user_id` references `users(id)` ON DELETE CASCADE

**Indexes:**
- `idx_conversation_id` - untuk query pesan dalam satu percakapan
- `idx_user_id` - untuk query pesan dari user tertentu
- `idx_role` - untuk filter pesan dari user atau assistant
- `idx_created_at` - untuk sorting pesan berdasarkan waktu

---

## Key Features Design

### 1. **Login & Register**
- Username dan email harus unik
- Password disimpan dalam bentuk hash (bcrypt)
- Role default untuk user baru adalah 'user'

### 2. **Admin User Pre-creation**
- Admin user dibuat saat inisialisasi database
- Username: 'admin', Password: 'admin123' (harus di-hash sebelum insert)
- Role: 'admin'

### 3. **Chat Limit Management**
- Admin dapat mengatur `default_chat_limit` di tabel `app_settings`
- Setiap user baru mendapat `max_conversations` = nilai dari `default_chat_limit`
- Setiap kali user membuat conversation baru, `current_conversations` bertambah 1
- Setiap kali conversation dihapus, `current_conversations` berkurang 1

### 4. **Conversation Management**
- User dapat membuat multiple conversations
- Conversation dapat direname (update field `title`)
- Conversation dapat dihapus (soft delete dengan set `is_deleted = TRUE`)
- Conversation hanya ditampilkan jika `is_deleted = FALSE`

### 5. **Message Management**
- Setiap message terhubung ke conversation
- Role field menunjukkan apakah pesan dari 'user' atau 'assistant' (AI Gemini)
- `is_typing` digunakan untuk menampilkan typing indicator
- Messages di-cascade delete ketika conversation dihapus

### 6. **Timestamps**
- `created_at` - waktu record dibuat (tidak berubah)
- `updated_at` - waktu record terakhir diupdate (otomatis update)

---

## Constraints & Relationships

1. **Cascade Delete:**
   - Ketika user dihapus → semua conversation, messages, dan chat_limits terhapus otomatis
   - Ketika conversation dihapus → semua messages dalam conversation terhapus otomatis

2. **Unique Constraints:**
   - `users.username` - harus unik
   - `users.email` - harus unik
   - `chat_limits.user_id` - satu user hanya satu record

3. **Foreign Key Constraints:**
   - `chat_limits.user_id` → `users.id`
   - `conversations.user_id` → `users.id`
   - `messages.conversation_id` → `conversations.id`
   - `messages.user_id` → `users.id`

---

## Initial Data

Database diinisialisasi dengan:

1. **Admin User**
   - username: 'admin'
   - password: 'admin123' (di-hash dengan bcrypt)
   - role: 'admin'

2. **App Settings**
   - `default_chat_limit`: 10
   - `app_name`: Chatbot Saung Vibe

3. **Admin Chat Limit**
   - user_id: 1 (admin)
   - max_conversations: 100 (tidak terbatas untuk admin)
   - current_conversations: 0

---

## Query Examples

### Ambil semua percakapan user (non-deleted)
```sql
SELECT * FROM conversations 
WHERE user_id = ? AND is_deleted = FALSE 
ORDER BY created_at DESC;
```

### Ambil semua pesan dalam satu conversation
```sql
SELECT * FROM messages 
WHERE conversation_id = ? 
ORDER BY created_at ASC;
```

### Check apakah user sudah mencapai batas percakapan
```sql
SELECT * FROM chat_limits 
WHERE user_id = ? AND current_conversations < max_conversations;
```

### Update chat limit user ketika conversation baru dibuat
```sql
UPDATE chat_limits 
SET current_conversations = current_conversations + 1 
WHERE user_id = ?;
```

### Rename conversation
```sql
UPDATE conversations 
SET title = ? 
WHERE id = ? AND user_id = ?;
```

### Soft delete conversation
```sql
UPDATE conversations 
SET is_deleted = TRUE 
WHERE id = ? AND user_id = ?;
```
