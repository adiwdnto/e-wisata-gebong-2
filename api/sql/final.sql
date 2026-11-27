-- phpMyAdmin SQL Dump
-- Final standalone dump for ewisata_gebong_memarong; import this file once.
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Nov 03, 2026 at 05:48 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ewisata_gebong_memarong`
--

-- --------------------------------------------------------

--
-- Table structure for table `attractions`
--

CREATE TABLE `attractions` (
  `attraction_id` int NOT NULL,
  `attraction_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('RUMAH_ADAT','BUDAYA','FASILITAS') COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_price` decimal(10,2) DEFAULT '0.00',
  `location` point NOT NULL SRID 4326,
  `area` polygon SRID 4326 DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `attractions`
--

INSERT INTO `attractions` (`attraction_id`, `attraction_name`, `category`, `ticket_price`, `location`, `area`, `created_at`) VALUES
(1, 'Rumah Adat Gebong Memarong', 'RUMAH_ADAT', 10000.00, 0xe61000000101000000cac9896bc5785a40ef28409dfda9fabf, NULL, '2026-11-03 05:43:56');

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `booking_id` int NOT NULL,
  `user_id` int NOT NULL,
  `guide_id` int DEFAULT NULL,
  `visit_date` date NOT NULL,
  `group_size` int NOT NULL,
  `total_amount` decimal(10,2) DEFAULT NULL,
  `payment_status` enum('PENDING','PAID','CANCELLED') COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bookings`
--

INSERT INTO `bookings` (`booking_id`, `user_id`, `guide_id`, `visit_date`, `group_size`, `total_amount`, `payment_status`) VALUES
(1, 4, 1, '2026-11-10', 5, 200000.00, 'PAID'),
(2, 5, 2, '2026-11-15', 3, 165000.00, 'PENDING'),
(3, 4, NULL, '2026-11-20', 2, 20000.00, 'PAID');

-- --------------------------------------------------------

--
-- Table structure for table `guides`
--

CREATE TABLE `guides` (
  `guide_id` int NOT NULL,
  `user_id` int NOT NULL,
  `specialization` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `daily_rate` decimal(10,2) DEFAULT NULL,
  `status` enum('AVAILABLE','BUSY') COLLATE utf8mb4_unicode_ci DEFAULT 'AVAILABLE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `guides`
--

INSERT INTO `guides` (`guide_id`, `user_id`, `specialization`, `daily_rate`, `status`) VALUES
(1, 2, 'Budaya dan adat Suku Lum', 150000.00, 'AVAILABLE'),
(2, 3, 'Sejarah kampung adat', 150000.00, 'AVAILABLE');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int NOT NULL,
  `full_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone_number` varchar(15) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('VISITOR','GUIDE','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `phone_number`, `role`, `created_at`) VALUES
(1, 'Admin Pengelola', '081200000001', 'ADMIN', '2026-11-03 05:43:14'),
(2, 'Pemandu Contoh 1', '081200000002', 'GUIDE', '2026-11-03 05:43:14'),
(3, 'Pemandu Contoh 2', '081200000003', 'GUIDE', '2026-11-03 05:43:14'),
(4, 'Pengunjung Contoh 1', '081200000004', 'VISITOR', '2026-11-03 05:43:14'),
(5, 'Pengunjung Contoh 2', '081200000005', 'VISITOR', '2026-11-03 05:43:14');

-- --------------------------------------------------------

--
-- Table structure for table `visits`
--

CREATE TABLE `visits` (
  `visit_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `attraction_id` int NOT NULL,
  `visited_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `visitor_count` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `visits`
--

INSERT INTO `visits` (`visit_id`, `booking_id`, `attraction_id`, `visited_at`, `visitor_count`) VALUES
(1, 1, 1, '2026-11-10 02:00:00', 5),
(2, 3, 1, '2026-11-20 07:00:00', 2);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `attractions`
--
ALTER TABLE `attractions`
  ADD PRIMARY KEY (`attraction_id`),
  ADD SPATIAL KEY `idx_attractions_location` (`location`);

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`booking_id`),
  ADD KEY `fk_bookings_user` (`user_id`),
  ADD KEY `fk_bookings_guide` (`guide_id`);

--
-- Indexes for table `guides`
--
ALTER TABLE `guides`
  ADD PRIMARY KEY (`guide_id`),
  ADD KEY `fk_guides_user` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `visits`
--
ALTER TABLE `visits`
  ADD PRIMARY KEY (`visit_id`),
  ADD KEY `fk_visits_booking` (`booking_id`),
  ADD KEY `fk_visits_attraction` (`attraction_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `attractions`
--
ALTER TABLE `attractions`
  MODIFY `attraction_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
  MODIFY `booking_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `guides`
--
ALTER TABLE `guides`
  MODIFY `guide_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `visits`
--
ALTER TABLE `visits`
  MODIFY `visit_id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bookings`
--
ALTER TABLE `bookings`
  ADD CONSTRAINT `fk_bookings_guide` FOREIGN KEY (`guide_id`) REFERENCES `guides` (`guide_id`),
  ADD CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `guides`
--
ALTER TABLE `guides`
  ADD CONSTRAINT `fk_guides_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`);

--
-- Constraints for table `visits`
--
ALTER TABLE `visits`
  ADD CONSTRAINT `fk_visits_attraction` FOREIGN KEY (`attraction_id`) REFERENCES `attractions` (`attraction_id`),
  ADD CONSTRAINT `fk_visits_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`booking_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- Final application schema additions.
-- These statements are part of this dump; do not run a separate upgrade file.

ALTER TABLE users
  ADD COLUMN email VARCHAR(190) NULL UNIQUE AFTER phone_number,
  ADD COLUMN password_hash VARCHAR(255) NULL AFTER email;

ALTER TABLE attractions
  ADD COLUMN description TEXT NULL AFTER attraction_name,
  ADD COLUMN address VARCHAR(255) NULL AFTER description,
  ADD COLUMN image_url VARCHAR(500) NULL AFTER address,
  ADD COLUMN opening_hours VARCHAR(120) NULL AFTER image_url,
  ADD COLUMN is_published TINYINT(1) NOT NULL DEFAULT 1 AFTER opening_hours;

CREATE TABLE tour_packages (
  package_id INT NOT NULL AUTO_INCREMENT,
  package_name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  duration_days SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  price_per_person TINYINT(1) NOT NULL DEFAULT 1,
  max_people SMALLINT UNSIGNED NULL,
  image_url VARCHAR(500) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (package_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE package_attractions (
  package_id INT NOT NULL,
  attraction_id INT NOT NULL,
  display_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (package_id, attraction_id),
  CONSTRAINT fk_package_attractions_package FOREIGN KEY (package_id)
    REFERENCES tour_packages (package_id) ON DELETE CASCADE,
  CONSTRAINT fk_package_attractions_attraction FOREIGN KEY (attraction_id)
    REFERENCES attractions (attraction_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE cultural_events (
  event_id INT NOT NULL AUTO_INCREMENT,
  event_name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  venue VARCHAR(255) NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  ticket_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  image_url VARCHAR(500) NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (event_id),
  KEY idx_cultural_events_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE guide_availability (
  availability_id INT NOT NULL AUTO_INCREMENT,
  guide_id INT NOT NULL,
  available_date DATE NOT NULL,
  start_time TIME NOT NULL DEFAULT '08:00:00',
  end_time TIME NOT NULL DEFAULT '17:00:00',
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (availability_id),
  UNIQUE KEY uq_guide_availability_date (guide_id, available_date),
  CONSTRAINT fk_guide_availability_guide FOREIGN KEY (guide_id)
    REFERENCES guides (guide_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE bookings
  ADD COLUMN booking_type ENUM('VISIT','GUIDE','PACKAGE','EVENT') NOT NULL DEFAULT 'VISIT' AFTER guide_id,
  ADD COLUMN attraction_id INT NULL AFTER booking_type,
  ADD COLUMN package_id INT NULL AFTER attraction_id,
  ADD COLUMN event_id INT NULL AFTER package_id,
  ADD COLUMN notes VARCHAR(1000) NULL AFTER group_size,
  ADD COLUMN payment_method ENUM('CASH','BANK_TRANSFER','ONSITE') NULL AFTER payment_status,
  ADD COLUMN payment_reference VARCHAR(120) NULL AFTER payment_method,
  ADD COLUMN paid_at TIMESTAMP NULL AFTER payment_reference,
  ADD COLUMN created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP AFTER paid_at,
  ADD COLUMN active_guide_date DATE GENERATED ALWAYS AS (
    CASE WHEN guide_id IS NOT NULL AND payment_status <> 'CANCELLED' THEN visit_date ELSE NULL END
  ) STORED AFTER created_at,
  ADD KEY idx_bookings_date_status (visit_date, payment_status),
  ADD UNIQUE KEY uq_bookings_guide_date (guide_id, active_guide_date),
  ADD CONSTRAINT fk_bookings_attraction FOREIGN KEY (attraction_id)
    REFERENCES attractions (attraction_id),
  ADD CONSTRAINT fk_bookings_package FOREIGN KEY (package_id)
    REFERENCES tour_packages (package_id),
  ADD CONSTRAINT fk_bookings_event FOREIGN KEY (event_id)
    REFERENCES cultural_events (event_id);

-- Local/demo credentials only. Change these before exposing the application publicly.
UPDATE users
SET email = 'admin@demo.gebong.local',
    password_hash = '$2b$12$9kIcX.s0J9tC4F7wH9TwL.uz8d5fbzhgt1pG1ao73kGpS2/6WsemW'
WHERE user_id = 1;

UPDATE users
SET email = 'pemandu@demo.gebong.local',
    password_hash = '$2b$12$9kIcX.s0J9tC4F7wH9TwL.uz8d5fbzhgt1pG1ao73kGpS2/6WsemW'
WHERE user_id = 2;

UPDATE users
SET email = 'pengunjung@demo.gebong.local',
    password_hash = '$2b$12$9kIcX.s0J9tC4F7wH9TwL.uz8d5fbzhgt1pG1ao73kGpS2/6WsemW'
WHERE user_id = 4;
