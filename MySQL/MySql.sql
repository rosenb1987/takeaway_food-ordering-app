-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: takeaway_db
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `menu`
--

DROP TABLE IF EXISTS `menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `image` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_menu_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu`
--

LOCK TABLES `menu` WRITE;
/*!40000 ALTER TABLE `menu` DISABLE KEYS */;
INSERT INTO `menu` VALUES (1,'Margherita Pizza','Classic cheese and tomato pizza',11.99,'images/pizza.jpg'),(2,'BBQ Chicken Burger','Grilled chicken with BBQ sauce',9.49,'images/burger.jpg'),(3,'Veggie Pasta','Pasta with fresh vegetables',9.99,'images/pasta.jpg'),(4,'Cheeseburger','Beef burger with melted cheese',10.99,'images/cheeseburger.jpg'),(5,'Chocolate Cake','Rich and moist chocolate cake',7.50,'images/cake.jpg'),(7,'Plain Pizza','Create your own pizza with customizable toppings',12.99,'images/plain.jpg');
/*!40000 ALTER TABLE `menu` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_toppings`
--

DROP TABLE IF EXISTS `menu_toppings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_toppings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menu_id` int NOT NULL,
  `topping_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `menu_id` (`menu_id`),
  KEY `topping_id` (`topping_id`),
  CONSTRAINT `menu_toppings_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`) ON DELETE CASCADE,
  CONSTRAINT `menu_toppings_ibfk_2` FOREIGN KEY (`topping_id`) REFERENCES `toppings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=46 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_toppings`
--

LOCK TABLES `menu_toppings` WRITE;
/*!40000 ALTER TABLE `menu_toppings` DISABLE KEYS */;
INSERT INTO `menu_toppings` VALUES (1,1,1),(2,1,2),(3,1,3),(37,7,1),(38,7,2),(39,7,3),(40,7,4),(41,7,5),(42,7,6),(43,7,7),(44,7,8),(45,7,9);
/*!40000 ALTER TABLE `menu_toppings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_item_toppings`
--

DROP TABLE IF EXISTS `order_item_toppings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_item_toppings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_item_id` int NOT NULL,
  `topping_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_item_id` (`order_item_id`),
  KEY `topping_id` (`topping_id`),
  CONSTRAINT `order_item_toppings_ibfk_1` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_item_toppings_ibfk_2` FOREIGN KEY (`topping_id`) REFERENCES `toppings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=133 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item_toppings`
--

LOCK TABLES `order_item_toppings` WRITE;
/*!40000 ALTER TABLE `order_item_toppings` DISABLE KEYS */;
INSERT INTO `order_item_toppings` VALUES (29,201,1),(30,201,8),(33,202,3),(35,202,5),(36,202,6),(41,203,4),(42,205,1),(43,205,4),(44,205,9),(45,206,1),(46,206,3),(47,210,1),(48,210,2),(49,210,3),(50,211,1),(51,211,2),(63,212,9),(68,212,7),(69,215,1),(70,215,3),(71,215,5),(73,215,5),(74,215,8),(77,222,1),(81,217,5),(83,234,2),(84,234,3),(85,237,1),(86,237,2),(87,237,7),(88,237,8),(89,237,9),(90,234,1),(91,234,2),(92,234,8),(93,238,1),(95,238,8),(96,239,1),(97,240,1),(98,239,8),(99,240,2),(100,245,1),(101,245,3),(102,246,1),(103,246,2),(104,246,3),(105,246,4),(106,247,1),(107,250,1),(108,251,1),(109,251,4),(110,251,6),(111,251,9),(112,252,2),(113,252,4),(114,253,3),(115,259,1),(116,259,5),(117,259,7),(118,259,9),(119,264,1),(120,265,1),(121,266,1),(122,266,2),(123,266,3),(124,267,1),(125,267,2),(126,267,3),(127,267,6),(128,267,7),(129,270,3),(130,274,4),(131,274,5),(132,274,6);
/*!40000 ALTER TABLE `order_item_toppings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int DEFAULT NULL,
  `menu_id` int DEFAULT NULL,
  `quantity` int NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menu` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=276 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,37,2,1,7.49),(2,37,3,1,9.99),(3,37,1,1,8.99),(201,179,1,1,15.24),(202,180,1,1,15.24),(203,181,1,1,15.24),(204,182,3,1,9.99),(205,183,7,1,39.42),(206,183,1,1,39.42),(207,183,3,1,39.42),(208,184,3,3,39.46),(209,184,2,1,39.46),(210,185,1,2,59.46),(211,185,1,2,59.46),(212,186,1,1,55.51),(213,186,2,1,55.51),(214,186,7,1,27.76),(215,187,1,1,23.23),(216,187,2,1,23.23),(217,188,1,1,68.90),(218,188,5,2,137.80),(219,188,4,2,137.80),(220,188,2,2,137.80),(221,188,3,2,137.80),(222,188,7,1,68.90),(223,189,2,1,9.49),(224,190,2,1,9.49),(225,191,2,3,28.47),(226,192,3,1,28.48),(227,192,4,1,28.48),(228,192,5,1,28.48),(229,193,1,6,77.94),(230,194,2,3,28.47),(231,194,3,3,29.97),(232,194,5,3,22.50),(233,194,4,3,32.97),(234,195,1,7,83.93),(235,195,2,2,18.98),(236,195,5,2,15.00),(237,195,7,4,51.96),(238,196,1,3,35.97),(239,197,1,6,85.74),(240,197,7,5,77.45),(241,198,2,1,9.49),(242,198,3,1,9.99),(243,198,4,1,10.99),(244,198,5,1,7.50),(245,198,1,1,13.74),(246,198,7,1,17.04),(247,199,7,1,13.99),(248,200,2,2,18.98),(249,200,3,1,9.99),(250,200,1,1,12.99),(251,200,7,1,17.19),(252,201,7,1,15.29),(253,202,1,1,12.74),(254,203,2,1,9.49),(255,204,7,1,12.99),(256,205,2,1,9.49),(257,206,3,1,9.99),(258,206,5,1,7.50),(259,206,7,1,16.09),(260,207,2,4,37.96),(261,207,3,1,9.99),(262,207,4,4,43.96),(263,207,5,1,7.50),(264,207,1,1,12.99),(265,207,1,1,12.99),(266,207,1,1,15.24),(267,207,7,1,18.44),(268,208,2,1,9.49),(269,208,3,1,9.99),(270,208,1,1,12.74),(271,209,2,1,9.49),(272,209,3,1,9.99),(273,209,5,2,15.00),(274,209,7,1,15.79),(275,210,2,2,18.98);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `total` decimal(10,2) NOT NULL,
  `status` enum('Ordered','Preparing','Ready for Pickup') DEFAULT 'Ordered',
  `order_date` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=211 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,1,7.49,'Ordered','2025-04-26 01:40:07'),(2,11,14.49,'Ordered','2025-04-26 01:41:13'),(3,11,7.49,'Ordered','2025-04-26 01:45:41'),(4,11,7.49,'Ordered','2025-04-26 01:49:37'),(5,1,43.95,'Ordered','2025-04-28 18:45:29'),(6,1,20.98,'Ordered','2025-04-28 18:54:24'),(7,1,16.48,'Ordered','2025-04-28 19:19:14'),(8,1,24.97,'Ordered','2025-04-28 19:39:48'),(9,1,7.49,'Ordered','2025-05-01 12:49:52'),(10,1,7.49,'Ordered','2025-05-01 12:59:27'),(11,1,14.98,'Ordered','2025-05-01 13:02:08'),(12,1,23.97,'Ordered','2025-05-01 13:22:52'),(13,1,7.49,'Ordered','2025-05-01 13:23:33'),(14,1,11.99,'Ordered','2025-05-01 13:28:02'),(15,1,22.47,'Ordered','2025-05-01 13:33:52'),(16,1,4.50,'Ordered','2025-05-01 13:37:24'),(17,1,21.98,'Ordered','2025-05-01 13:45:32'),(18,1,7.49,'Ordered','2025-05-01 13:52:04'),(19,11,40.96,'Ordered','2025-05-01 14:21:24'),(20,11,17.48,'Ordered','2025-05-01 14:24:06'),(21,11,24.97,'Ordered','2025-05-01 16:06:27'),(22,11,22.47,'Ordered','2025-05-01 16:17:46'),(23,11,7.49,'Ordered','2025-05-01 16:43:34'),(24,11,31.46,'Ordered','2025-05-01 16:58:19'),(25,11,37.46,'Ordered','2025-05-02 10:57:12'),(26,11,29.97,'Ordered','2025-05-02 10:57:38'),(27,11,9.99,'Ordered','2025-05-02 10:58:22'),(28,11,52.44,'Ordered','2025-05-02 11:03:39'),(29,11,22.47,'Ordered','2025-05-02 11:15:21'),(30,11,22.47,'Ordered','2025-05-02 11:15:36'),(31,11,13.50,'Ordered','2025-05-02 11:15:58'),(32,11,7.49,'Ordered','2025-05-02 11:17:36'),(33,11,37.45,'Ordered','2025-05-02 11:26:03'),(34,11,22.47,'Ordered','2025-05-02 11:32:40'),(35,11,7.49,'Ordered','2025-05-02 11:32:51'),(36,11,56.93,'Ordered','2025-05-02 11:40:38'),(37,11,26.47,'Ordered','2025-05-02 14:50:07'),(179,28,15.24,'Ready for Pickup','2025-06-23 19:29:39'),(180,28,13.34,'Ready for Pickup','2025-06-23 20:13:11'),(181,28,12.79,'Ordered','2025-06-23 20:34:00'),(182,24,9.99,'Ordered','2025-06-23 20:35:58'),(183,28,39.42,'Ordered','2025-06-25 13:04:16'),(184,24,39.46,'Ordered','2025-06-25 13:24:19'),(185,28,59.46,'Ordered','2025-06-25 13:34:37'),(186,28,143.13,'Ordered','2025-06-25 14:26:11'),(187,28,25.53,'Preparing','2025-06-25 14:43:30'),(188,33,690.50,'Ordered','2025-06-27 13:57:13'),(189,28,9.49,'Ordered','2025-06-27 13:59:02'),(190,24,9.49,'Ordered','2025-06-27 14:19:47'),(191,33,28.47,'Ordered','2025-06-27 14:20:06'),(192,28,85.44,'Ordered','2025-06-27 14:20:47'),(193,28,77.94,'Ordered','2025-06-27 14:25:11'),(194,28,113.91,'Ordered','2025-06-27 14:32:20'),(195,28,181.32,'Ordered','2025-06-27 14:33:16'),(196,28,38.27,'Ordered','2025-06-27 14:35:01'),(197,28,163.19,'Ordered','2025-06-27 14:42:16'),(198,28,68.75,'Preparing','2025-06-27 14:44:19'),(199,28,13.99,'Ready for Pickup','2025-07-01 04:39:22'),(200,28,59.15,'Ready for Pickup','2025-07-02 11:04:14'),(201,28,15.29,'Preparing','2025-07-02 11:16:39'),(202,28,12.74,'Ready for Pickup','2025-07-02 11:27:15'),(203,28,9.49,'Preparing','2025-07-02 11:31:19'),(204,28,12.99,'Ready for Pickup','2025-07-02 11:31:30'),(205,28,9.49,'Preparing','2025-07-02 11:35:27'),(206,28,33.58,'Ordered','2025-07-02 11:35:46'),(207,28,159.07,'Ordered','2025-07-02 14:06:51'),(208,28,32.22,'Ready for Pickup','2025-07-02 14:07:18'),(209,28,50.27,'Ordered','2025-07-02 20:26:14'),(210,28,18.98,'Ordered','2025-07-02 20:31:49');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `toppings`
--

DROP TABLE IF EXISTS `toppings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `toppings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `price` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `toppings`
--

LOCK TABLES `toppings` WRITE;
/*!40000 ALTER TABLE `toppings` DISABLE KEYS */;
INSERT INTO `toppings` VALUES (1,'Extra Cheese',1.00),(2,'Gluten-Free Base',1.50),(3,'Spicy Sauce',0.75),(4,'Mushrooms',0.80),(5,'Onions',0.50),(6,'Chicken',1.50),(7,'Peppers',0.70),(8,'Pepperoni',1.30),(9,'Olives',0.90);
/*!40000 ALTER TABLE `toppings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `role` enum('Admin','Employee','User') DEFAULT 'User',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (2,'employee1','$2b$10$FZqG/pEYXtRxVuOH7YDF6uD7o1N8FtH2bYBr2ZBIwe4S7Bcw1JwQa','employee@example.com','Employee','2025-05-02 13:54:10',NULL,NULL,NULL,NULL),(3,'poko','$2b$10$TKGwEEwZHHqccP1VWPHJvuv/SA8jVENDJMBGwCxgD8sljcuuWxpzy','rosenbogomilov@yahoo.com','User','2025-05-02 15:08:00',NULL,NULL,NULL,NULL),(5,'5555','$2b$10$ez4j6XBYufsCj3mofA6u7u5eBJQKjC8NwJVwf6UVSsoZsS5eJPr6e','rosenbogomilov@yahoo.com','User','2025-05-02 15:08:25',NULL,NULL,NULL,NULL),(7,'1234','$2b$10$hGpVbPXWzV2Xxq9QW4nerOdsq6yqvd2RQ77G3qVRkga5ATq2Yg/gW','wdssfs@sd','User','2025-05-02 15:17:50',NULL,NULL,NULL,NULL),(24,'admin','$2b$10$a3KW50yLbBo4BXG1uep7QO8mTgm4aUeT2.hoqksOZmYb.wMt2oLWq','admin@takeaway.com','Admin','2025-05-03 10:35:30','Admin','User','0000000000','Admin HQ'),(26,'6666','$2b$10$pmSs4/e22VeCYWXqEeuO/eURun2A.vBPGFWkk875D0Uxbcuv6PQXe','assfssfs@sfsf.bg','User','2025-05-03 11:36:19','petur','Ivanov','044788944','6 empire wharf road'),(27,'alek','$2b$10$d1Tc5M92xFAEzKVM7txrX.b.JqTaEp4k2dnmbs3jgQFcMEf8Cdr7i','ewterew@sdsd.bg','User','2025-05-04 10:24:23','alek','ivanov','0888853434','osvobojdenie 9'),(28,'poko1','$2b$10$xvOs1ZsBEhCcoGhfzBfZjuhU9VLwHugWqZYigGIHEfZDxG5imedEC','rosenbogomilov@yahoo.com','User','2025-05-04 11:22:35','Rosen','Bogomilov','0888511358','5 empire wharf road'),(29,'Ivan','$2b$10$OjZjMbR31ygUif4EddcEn.ikn/b3dhyKy2H./tYcZcVJ9ksZ9lyZe','asl@yahoo.com','User','2025-05-04 14:46:58','Ivan','Ivanov','0888444999','Rila 10'),(30,'simo','$2b$10$Uts1zRHlJUoOSqYamnb0Cu1gThNv32BPtmeN/ovGKrgd/KikmWqkW','simo@abv.bg','User','2025-05-05 08:53:07','Simeon','Ivanov','0888522345','Barbukov 4'),(31,'James','$2b$10$hBPUbRH//LJhuYbZE91/AezosXMfcUk6Nfmg0jfYMQDabog81JKTe','james@yahoo.com','User','2025-05-05 17:11:11','James','White','07449399886','7 Wharf road'),(32,'Jimbo','$2b$10$3.wo46f1Zp2UItrscS/Sl.fNxfBuBjUZiOJHtPKxY1wS9ZriN0wg2','Jim@yahoo.com','User','2025-05-05 17:19:15','Jim','Becks','07479399444','Black Mountain 8'),(33,'niki','$2b$10$CuHHuHmLPQKP4QX7aRHTiecQFSwbIgs6j9LDD2MWgFPniJ9x5K1Ha','niki@abv.bg','User','2025-06-27 13:56:07','Niki','Nikolov','07675333444','3 Brandon street');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-07-02 21:40:27
