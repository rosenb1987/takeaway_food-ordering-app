===========================================
TAKEAWAY FOOD ORDERING WEB APPLICATION
===========================================

Final Year Project - 6COSC023W
Student Name: Rosen Sashkov Bogomilov
Student ID: w1804923
Supervisor: Klaus Draeger
Submission Date: 06/05/2025

-------------------------------------------------
PROJECT OVERVIEW
-------------------------------------------------

This is a fully functional takeaway food ordering web application that allows users to browse a menu, customize pizzas, manage their cart, place orders using PayPal, and track order statuses. The app also includes an Admin Panel for managing orders and menu items, and an Employee interface for updating order statuses.

-------------------------------------------------
FEATURES
-------------------------------------------------
- User registration and login system
- Menu display with topping customization
- Cart management with quantity selection
- PayPal payment integration
- Live order status updates (Ordered → Preparing → Ready for Pickup → Completed)
- Role-based access for Admin and User
- Order history view
- Profile editing
- Admin CRUD for meals and users
- Fully responsive UI using Bootstrap 5

-------------------------------------------------
REQUIREMENTS
-------------------------------------------------
- Node.js (v18 or above recommended)
- MySQL Workbench
- Browser (e.g., Chrome)
- Internet connection (for PayPal sandbox)

-------------------------------------------------
SETUP INSTRUCTIONS
-------------------------------------------------

1. INSTALL DEPENDENCIES
------------------------
- Make sure Node.js and MySQL Workbench are installed on your machine.
- Open terminal in the project folder.
- Run:
  > npm install

2. SET UP MYSQL DATABASE
-------------------------
- Open MySQL Workbench.
- Run the provided SQL script:
  > takeaway_db_export.sql
- This creates the `takeaway_db` database and all required tables with sample data.

3. CONFIGURE DATABASE CONNECTION
--------------------------------
- In `server.js`, update MySQL connection settings if needed:
  host: 'localhost'
  user: 'root'
  password: 'poko1987'
  database: 'takeaway_db'

4. START THE SERVER
--------------------
- In terminal, run:
  > node server.js
- You should see: “Server started on http://localhost:5000”

5. RUN THE APP
---------------
- Open your browser.
- Visit:
  > http://localhost:5000 or open `index.html` in the browser
- The application is now live.

-------------------------------------------------
ADMIN LOGIN (TEST ACCOUNT)
-------------------------------------------------
- Username: admin
- Password: admin123

-------------------------------------------------

USER LOGIN (TEST ACCOUNT)
-------------------------------------------------
- Username: poko1
- Password: poko1

-------------------------------------------------
VIDEO DEMO
-------------------------------------------------
Link to demo video:  https://drive.google.com/file/d/1dndtXpk7XQx1LF16gQEvd-keIjpdeg79/view?usp=sharing

https://universityofwestminster-my.sharepoint.com/:v:/g/personal/w1804923_westminster_ac_uk/ERy6CaEsj1VMrgi-EeHzbeEBdHCILfS4XP47S88UIMdWTw

-------------------------------------------------
NOTES
-------------------------------------------------
- Make sure MySQL server is running before launching the Node.js server.
- The app uses PayPal sandbox — test payments are accepted using a developer PayPal account.

-------------------------------------------------
CONTACT
-------------------------------------------------
For any issues, contact me at: w1804923@my.westminster.ac.uk

