CREATE DATABASE IF NOT EXISTS tiffin_service CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tiffin_service;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meals (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(140) NOT NULL,
  description VARCHAR(500) NOT NULL,
  category ENUM('veg','non-veg','snacks') NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  image_url VARCHAR(1000) NOT NULL DEFAULT '',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  meal_id BIGINT UNSIGNED NOT NULL,
  plan ENUM('daily','weekly','monthly') NOT NULL,
  delivery_address VARCHAR(500) NOT NULL,
  start_date DATE NOT NULL,
  status ENUM('active','paused','cancelled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sub_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_sub_meal FOREIGN KEY (meal_id) REFERENCES meals(id)
);

INSERT INTO meals (name,description,category,price,image_url) VALUES
('Homestyle Veg Thali','Fresh seasonal sabzi, dal, rice, 4 rotis and salad.','veg',149,'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85'),
('Paneer Comfort Bowl','Soft paneer curry with jeera rice, roti and a little something sweet.','veg',179,'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85'),
('Chicken Curry Thali','Slow-cooked chicken curry, rice, 3 rotis and crunchy salad.','non-veg',219,'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85'),
('Egg Masala Meal','Spiced egg masala served with fragrant rice and fresh rotis.','non-veg',189,'https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=900&q=85'),
('Samosa & Chai Box','Two crisp potato samosas with house-made masala chai.','snacks',89,'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85'),
('Evening Bites Box','A rotating mix of pakoras, chutney and a sweet bite.','snacks',119,'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=900&q=85');
