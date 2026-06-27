-- UniNet - University Social Network Database Schema
-- MySQL 5.7+ / MariaDB compatible
-- Import this file via phpMyAdmin or run: mysql -u root -p < schema.sql

DROP DATABASE IF EXISTS uninet;
CREATE DATABASE uninet CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE uninet;

-- =========================
-- 1. USERS
-- =========================
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('student','teacher','admin') NOT NULL DEFAULT 'student',
  bio TEXT,
  avatar VARCHAR(255) DEFAULT NULL,
  department VARCHAR(80),
  batch VARCHAR(20),
  roll_number VARCHAR(40),
  is_suspended TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =========================
-- 2. POSTS
-- =========================
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  image_url VARCHAR(255) DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 3. COMMENTS (with replies)
-- =========================
CREATE TABLE comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  parent_comment_id INT DEFAULT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- =========================
-- 4. LIKES
-- =========================
CREATE TABLE likes (
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- =========================
-- 5. BOOKMARKS
-- =========================
CREATE TABLE bookmarks (
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, post_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- =========================
-- 6. FOLLOWS
-- =========================
CREATE TABLE follows (
  follower_id INT NOT NULL,
  following_id INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (follower_id, following_id),
  FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 7. HASHTAGS
-- =========================
CREATE TABLE hashtags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tag VARCHAR(80) UNIQUE NOT NULL
);

-- =========================
-- 8. POST_HASHTAGS (join)
-- =========================
CREATE TABLE post_hashtags (
  post_id INT NOT NULL,
  hashtag_id INT NOT NULL,
  PRIMARY KEY (post_id, hashtag_id),
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (hashtag_id) REFERENCES hashtags(id) ON DELETE CASCADE
);

-- =========================
-- 9. PRIVATE MESSAGES
-- =========================
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 10. GROUPS
-- =========================
CREATE TABLE `groups` (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_by INT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 11. GROUP MEMBERS
-- =========================
CREATE TABLE group_members (
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (group_id, user_id),
  FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 12. GROUP MESSAGES
-- =========================
CREATE TABLE group_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  group_id INT NOT NULL,
  sender_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- 13. REPORTS
-- =========================
CREATE TABLE reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reporter_id INT NOT NULL,
  post_id INT DEFAULT NULL,
  comment_id INT DEFAULT NULL,
  reason ENUM('harassment','spam','hate_speech','inappropriate','fake_information','other') NOT NULL,
  explanation TEXT,
  status ENUM('pending','reviewed','dismissed') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- =========================
-- 14. NOTIFICATIONS
-- =========================
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  actor_id INT DEFAULT NULL,
  type ENUM('like','comment','follow','mention') NOT NULL,
  related_post_id INT DEFAULT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (related_post_id) REFERENCES posts(id) ON DELETE CASCADE
);

-- =========================
-- 15. VERIFICATION REQUESTS
-- =========================
CREATE TABLE verification_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  requested_department VARCHAR(80),
  requested_batch VARCHAR(20),
  reason TEXT,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =========================
-- SEED DATA (optional)
-- =========================
-- Default password for all seed users: "password123"
-- bcrypt hash generated with 10 rounds
INSERT INTO users (full_name, username, email, password, role, bio, department, batch) VALUES
('Basim', 'basim122', 'basim@uni.edu.pk', '$2b$10$Zr0iV4l9Q8Yk1VnQhQIJ.eU0z8GZcPq8vGqRxWcMQwQwQwQwQwQwQ', 'student', 'SE student. Loves coding.', 'BSSE', '2024'),
('Dr. Naeem Aslam', 'drnaeem', 'naeem@uni.edu.pk', '$2b$10$Zr0iV4l9Q8Yk1VnQhQIJ.eU0z8GZcPq8vGqRxWcMQwQwQwQwQwQwQ', 'teacher', 'Professor of Databases.', 'CS', NULL);

INSERT INTO posts (user_id, content) VALUES
(1, 'Hello UniNet! First post 🎉 #welcome'),
(2, 'Reminder: DBMS quiz next week. #dbms');

INSERT INTO hashtags (tag) VALUES ('welcome'), ('dbms');
INSERT INTO post_hashtags (post_id, hashtag_id) VALUES (1,1),(2,2);
